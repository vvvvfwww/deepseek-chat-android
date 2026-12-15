import { useEffect, useMemo, useRef, useState } from 'react'
import { useSettingsStore } from '../store/settings'
import { useChatStore } from '../store/chat'
import { fetchModels } from '../services/api'
import { IconBolt, IconChart, IconCheck, IconChevronRight, IconClose, IconDatabase, IconDownload, IconEdit, IconGlobe, IconPalette, IconPlus, IconServer, IconSliders, IconSparkle, IconTrash, IconUpload } from './icons'
import { SEARCH_DEFAULTS, SCHEMES, STYLES, THINKING_LEVELS, type SearchProvider, type LoaderState, type LoaderSize } from '../types'
import { ThinkingOrb } from 'thinking-orbs'
import { confirmDialog, toast } from '../store/ui'
import { useUsageStore, lastDays, totals } from '../store/usage'
import { getAttachment, putAttachment } from '../services/attStore'
import { SegTabs } from './SegTabs'
import { DRAW_STYLES } from '../services/drawStyle'
import { nativeSaveTextFile } from '../services/nativeBridge'
import { exportAllConversationsXlsx } from '../services/exporters'
import { copyText } from '../services/clipboard'
import type { UsageEntry } from '../store/usage'

/** thinking-orbs 九种动画：id + 中文名 + 一句适用说明 */
const LOADER_STATES: { id: LoaderState; name: string; desc: string }[] = [
  { id: 'working', name: '运转', desc: '粒子沿倾斜轨道绕球旋转，通用等待' },
  { id: 'searching', name: '搜索', desc: '扫描线掠过点阵地球，适合联网查资料' },
  { id: 'solving', name: '推演', desc: '点阵打乱再复位，适合深度推理' },
  { id: 'listening', name: '聆听', desc: '波形滚过纬线环，适合语音/等待输入' },
  { id: 'connecting', name: '连线', desc: '节点逐步连成网络，适合连接服务' },
  { id: 'weaving', name: '编织', desc: '三股链绕球编织，节奏舒缓' },
  { id: 'composing', name: '撰写', desc: '多带丝带波动，适合写长回复' },
  { id: 'breathing', name: '呼吸', desc: '圆环缓慢变形，最安静低调' },
  { id: 'shaping', name: '塑形', desc: '轮廓在圆、三角、方之间渐变' },
]
/** 速度三档（库的 speed 是倍数，叠加在每档预设速度上） */
const LOADER_SPEEDS: { value: number; label: string }[] = [
  { value: 0.5, label: '慢（0.5×）' },
  { value: 1, label: '标准（1×）' },
  { value: 1.5, label: '快（1.5×）' },
]

interface Props {
  onClose: () => void
}

type View = 'home' | 'model' | 'params' | 'general' | 'data' | 'search' | 'usage' | 'loader' | 'stats'

/** 把一条用量记录翻成可粘贴的诊断文本（发给别人排查时用） */
function traceTextOf(e: UsageEntry): string {
  const s = (ms: number | null | undefined) => (ms == null ? '—' : (ms / 1000).toFixed(1) + 's')
  return [
    new Date(e.t).toLocaleString('zh-CN'),
    `模型=${e.model}`,
    `effort=${e.effort || '未发'}`,
    `首包=${s(e.firstByteMs)}`,
    `思考=${e.thinkChars ?? 0}字（首${s(e.firstThinkMs)} 末${s(e.lastThinkMs)}）`,
    `正文=${e.contentChars ?? 0}字`,
    `结束=${e.end ?? '—'}`,
    `总耗时=${s(e.ms)}`,
  ].join(' · ')
}

const latestTraceText = (entries: UsageEntry[]): string => (entries[0] ? traceTextOf(entries[0]) : '')

const THEME_LABEL: Record<string, string> = {
  auto: '跟随系统',
  light: '浅色',
  dark: '深色',
}

/** 大数字压缩显示：12345 → 12.3k */
const fmtNum = (n: number): string => (n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(n))

export function SettingsPage({ onClose }: Props) {
  const { settings, update, addProfile, updateProfile, removeProfile, setActiveProfile } = useSettingsStore()
  const usageEntries = useUsageStore(st => st.entries)
  const clearAll = useChatStore(s => s.clearAll)
  const replaceConversations = useChatStore(s => s.replaceConversations)
  const mergeConversations = useChatStore(s => s.mergeConversations)
  const [view, setView] = useState<View>('home')
  // 系统返回键：设置子页先返回到设置首页
  useEffect(() => {
    ;(window as any).__dshSubBack = (): boolean => {
      if (view !== 'home') { setView('home'); return true }
      return false
    }
    return () => { delete (window as any).__dshSubBack }
  }, [view])


  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'ok' | 'fail'>('idle')
  // 数字输入框的「正在输入中」原文：允许清空/半截小数，失焦时归位
  const [tempDraft, setTempDraft] = useState<string | null>(null)
  const [tokensDraft, setTokensDraft] = useState<string | null>(null)
  // 每个 API Key 输入框各自控制显隐：keyedReveal 存已点开的框（'search' 或 profile id）
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({})
  const [sysDark, setSysDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  // 预览块要跟着「当前实际深浅色」换配色：深色主题下显示该风格的深色版，而不是一片白
  const previewDark = settings.theme === 'dark' || (settings.theme === 'auto' && sysDark)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSysDark(mq.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  // 加载动画要跟当前明暗一致（原来硬写 light，深色下几乎看不见）；墨黑风格强制深色。
  const orbTheme = useMemo<'light' | 'dark'>(() => {
    if (settings.styleId === 'ink' || settings.theme === 'dark') return 'dark'
    if (settings.theme === 'light') return 'light'
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light'
  }, [settings.theme, settings.styleId])
  const reveal = (key: string) => setRevealedKeys(v => ({ ...v, [key]: !v[key] }))
  const [importInfo, setImportInfo] = useState<{ valid: any[]; hasSettings: boolean; fileSettings: any; images: number } | null>(null)
  const [importMsg, setImportMsg] = useState('')
  const [exportWithKey, setExportWithKey] = useState(false) // 默认不导出密钥，避免备份文件外泄凭据
  const [exporting, setExporting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // 导入设置：只接受已知字段，合并到当前设置，避免带进脏数据
  const applyImportedSettings = (raw: any) => {
    if (!raw || typeof raw !== 'object') return
    const cur = useSettingsStore.getState().settings
    const next: any = { ...cur }
    const strKeys = ['baseUrl', 'apiKey', 'model', 'systemPrompt', 'activeProfileId']
    for (const k of strKeys) if (typeof raw[k] === 'string') next[k] = raw[k]
    // 枚举字段必须命中白名单，否则样式变量会指向不存在的值
    const oneOf = <T extends string>(v: any, allowed: readonly string[], fallback: T): T =>
      (typeof v === 'string' && allowed.includes(v) ? v : fallback) as T
    next.theme = oneOf(raw.theme, ['light', 'dark', 'auto'], 'auto')
    next.lang = oneOf(raw.lang, ['zh', 'en'], 'zh')
    next.thinkingLevel = oneOf(raw.thinkingLevel, THINKING_LEVELS.map(l => l.value), 'off')
    next.scheme = oneOf(raw.scheme, SCHEMES.map(x => x.id), 'ink')
    next.styleId = oneOf(raw.styleId, STYLES.map(x => x.id), 'minimal')
    next.loaderState = oneOf(raw.loaderState, LOADER_STATES.map(x => x.id), 'working')
    next.streamSendMode = oneOf(raw.streamSendMode, ['off', 'queue', 'interject'], 'off')
    next.loaderSize = raw.loaderSize === 20 || raw.loaderSize === 64 ? raw.loaderSize : 32
    for (const k of ['temperature', 'maxTokens', 'pasteToTxt', 'loaderSpeed']) {
      if (typeof raw[k] === 'number' && isFinite(raw[k])) next[k] = raw[k]
    }
    next.temperature = Math.min(2, Math.max(0, Number(next.temperature) || 0))
    next.maxTokens = Math.min(200000, Math.max(1, Math.round(Number(next.maxTokens) || 16384)))
    for (const k of ['stream', 'webSearch', 'newChatOnLaunch', 'enterToSend', 'autoTitle', 'glass']) if (typeof raw[k] === 'boolean') next[k] = raw[k]
    if (Array.isArray(raw.profiles) && raw.profiles.length) {
      next.profiles = raw.profiles.filter((p: any) => p && typeof p.id === 'string' && typeof p.baseUrl === 'string')
    }
    if (raw.search && typeof raw.search === 'object') {
      next.search = { ...cur.search, ...raw.search }
    }
    useSettingsStore.setState({ settings: next })
  }
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [modelLists, setModelLists] = useState<Record<string, string[]>>({})
  const [fetchingId, setFetchingId] = useState<string | null>(null)
  const [testProfStatus, setTestProfStatus] = useState<Record<string, 'testing' | 'ok' | 'fail'>>({})
  const [fetchErr, setFetchErr] = useState<Record<string, string>>({})

  const handleFetchModels = async (pid: string) => {
    const prof = settings.profiles.find(x => x.id === pid)
    if (!prof) return
    setFetchingId(pid)
    setFetchErr(prev => ({ ...prev, [pid]: '' }))
    try {
      const probe = { ...settings, baseUrl: prof.baseUrl, apiKey: prof.apiKey, model: prof.model }
      const list = await fetchModels(probe)
      setModelLists(prev => ({ ...prev, [pid]: list }))
      if (list.length === 0) setFetchErr(prev => ({ ...prev, [pid]: '接口未返回任何模型' }))
    } catch (e: any) {
      setFetchErr(prev => ({ ...prev, [pid]: e?.message || '获取失败，请检查地址和 Key' }))
    } finally {
      setFetchingId(null)
    }
  }

  const handleTest = async () => {
    setTestStatus('testing')
    try {
      const active = settings.profiles.find(x => x.id === settings.activeProfileId) ?? settings
      await fetchModels({ ...settings, baseUrl: active.baseUrl, apiKey: active.apiKey, model: active.model })
      setTestStatus('ok')
    } catch {
      setTestStatus('fail')
    }
  }

  // 单独测试某张配置卡（不必先切换成当前配置）
  const handleTestProfile = async (pid: string) => {
    const prof = settings.profiles.find(x => x.id === pid)
    if (!prof) return
    setTestProfStatus(prev => ({ ...prev, [pid]: 'testing' }))
    try {
      await fetchModels({ ...settings, baseUrl: prof.baseUrl, apiKey: prof.apiKey, model: prof.model })
      setTestProfStatus(prev => ({ ...prev, [pid]: 'ok' }))
    } catch {
      setTestProfStatus(prev => ({ ...prev, [pid]: 'fail' }))
    }
  }

  const HomeView = () => (
    <>
      <header className="settings-header">
        <button className="icon-btn" onClick={onClose} title="返回">
          <IconClose size={18} />
        </button>
        <h2>设置</h2>
      </header>
      <div className="settings-body">
        <div className="settings-list">
          <button className="settings-item" onClick={() => setView('model')}>
            <span className="settings-item-icon"><IconServer size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">模型接入</span>
              <span className="settings-item-sub">{settings.baseUrl.replace(/^https?:\/\//, '')}</span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>

          <button className="settings-item" onClick={() => setView('search')}>
            <span className="settings-item-icon"><IconGlobe size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">联网搜索</span>
              <span className="settings-item-sub">
                {SEARCH_DEFAULTS[settings.search.provider]?.label ?? '未配置'}
                {settings.search.apiKey ? ' · 已配置' : ' · 未配置 Key'}
              </span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>

          <button className="settings-item" onClick={() => setView('params')}>
            <span className="settings-item-icon"><IconSliders size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">对话参数</span>
              <span className="settings-item-sub">温度 {settings.temperature} · 最大 {settings.maxTokens}</span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>

          <button className="settings-item" onClick={() => setView('general')}>
            <span className="settings-item-icon"><IconPalette size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">外观</span>
              <span className="settings-item-sub">{SCHEMES.find(s => s.id === settings.scheme)?.name ?? '水墨黑'} · {THEME_LABEL[settings.theme] ?? settings.theme}</span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>

          <button className="settings-item" onClick={() => setView('loader')}>
            <span className="settings-item-icon"><IconSparkle size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">加载动画</span>
              <span className="settings-item-sub">{LOADER_STATES.find(l => l.id === settings.loaderState)?.name ?? '运转'} · {settings.loaderSize}px · {LOADER_SPEEDS.find(v => v.value === settings.loaderSpeed)?.label ?? '标准'}</span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>

          <button className="settings-item" onClick={() => setView('usage')}>
            <span className="settings-item-icon"><IconBolt size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">使用设置</span>
              <span className="settings-item-sub">打开新对话 · Enter 发送 · 自动命名</span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>
          <button className="settings-item" onClick={() => setView('stats')}>
            <span className="settings-item-icon"><IconChart size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">用量统计</span>
              <span className="settings-item-sub">本地记录 · 今日 {usageEntries.filter(e => new Date(e.t).toDateString() === new Date().toDateString()).length} 次请求</span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>
          <button className="settings-item" onClick={() => setView('data')}>
            <span className="settings-item-icon"><IconDatabase size={16} /></span>
            <span className="settings-item-text">
              <span className="settings-item-title">数据管理</span>
              <span className="settings-item-sub">清除所有对话</span>
            </span>
            <IconChevronRight size={15} className="settings-item-arrow" />
          </button>
        </div>
      </div>
    </>
  )

  const SubHeader = ({ title }: { title: string }) => (
    <header className="settings-header">
      <button className="icon-btn" onClick={() => setView('home')} title="返回设置">
        <IconClose size={18} />
      </button>
      <h2>{title}</h2>
    </header>
  )

  if (view === 'search') {
    const sc = settings.search
    const providers: { value: SearchProvider; label: string }[] = [
      { value: 'bocha', label: SEARCH_DEFAULTS.bocha.label },
      { value: 'tavily', label: SEARCH_DEFAULTS.tavily.label },
    ]
    return (
      <div className="settings-page">
        <SubHeader title="联网搜索" />
        <div className="settings-body">
          <p className="settings-note">开启「联网搜索」后，提问时会先调用搜索接口取回结果，再交给模型结合回答。</p>
          <div className="form-group">
            <label>搜索服务</label>
            <select
              value={sc.provider}
              onChange={e => {
                const provider = e.target.value as SearchProvider
                update({ search: { ...sc, provider, baseUrl: SEARCH_DEFAULTS[provider].baseUrl } })
              }}
            >
              {providers.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>API Base URL</label>
            <input
              type="text"
              value={sc.baseUrl}
              onChange={e => update({ search: { ...sc, baseUrl: e.target.value } })}
              placeholder={SEARCH_DEFAULTS[sc.provider].baseUrl}
            />
          </div>
          <div className="form-group">
            <label>API Key</label>
            <div className="input-with-btn">
              <input
                type={revealedKeys.search ? 'text' : 'password'}
                value={sc.apiKey}
                onChange={e => update({ search: { ...sc, apiKey: e.target.value } })}
                placeholder="搜索服务的 API Key"
              />
              <button className="input-btn" onClick={() => reveal('search')}>
                {revealedKeys.search ? '隐藏' : '显示'}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>每次取回结果数</label>
            <input
              type="number"
              min={1}
              max={10}
              value={sc.maxResults}
              onChange={e => update({ search: { ...sc, maxResults: Math.max(1, Math.min(10, Number(e.target.value) || 5)) } })}
            />
          </div>
        </div>
      </div>
    )
  }

  if (view === 'model') {
    return (
      <div className="settings-page">
        <SubHeader title="模型接入" />
        <div className="settings-body">
          <p className="settings-note">可以保存多套配置，点选任意一套作为当前使用的模型接入。</p>
          {settings.profiles.map(p => {
            const active = p.id === settings.activeProfileId
            const open = expandedId === p.id
            return (
              <div key={p.id} className={'profile-card' + (active ? ' active' : '') + (open ? ' open' : '')}>
                <div
                  className="profile-card-head"
                  onClick={() => setExpandedId(open ? null : p.id)}
                >
                  <button
                    className={'profile-radio' + (active ? ' on' : '')}
                    onClick={e => {
                      e.stopPropagation()
                      setActiveProfile(p.id)
                    }}
                    title={active ? '使用中' : '设为当前'}
                  >
                    {active && <span className="profile-radio-dot" />}
                  </button>
                  <span className="profile-head-main">
                    <span className="profile-head-name">{p.name || '未命名配置'}</span>
                    <span className="profile-head-model">
                      {p.model || '未设置模型'}
                      {p.thinking ? ' · 思考' : ''}
                    </span>
                  </span>
                  {active && <span className="profile-badge">使用中</span>}
                  {settings.profiles.length > 1 && (
                    <button
                      className="profile-del"
                      onClick={async e => {
                        e.stopPropagation()
                        const ok = await confirmDialog({
                          title: '删除配置',
                          message: `删除「${p.name}」后不可恢复。`,
                          confirmText: '删除',
                          danger: true,
                        })
                        if (ok) removeProfile(p.id)
                      }}
                      title="删除此配置"
                    >
                      <IconTrash size={14} />
                    </button>
                  )}
                  <IconChevronRight size={15} className={'profile-chevron' + (open ? ' open' : '')} />
                </div>
                {open && (
                  <div className="profile-card-body">
                    <div className="form-group">
                      <label>配置名称</label>
                      <input
                        type="text"
                        value={p.name}
                        onChange={e => updateProfile(p.id, { name: e.target.value })}
                        placeholder="配置名称"
                      />
                    </div>
                    <div className="form-group">
                      <label>API Base URL</label>
                      <input
                        type="text"
                        value={p.baseUrl}
                        onChange={e => updateProfile(p.id, { baseUrl: e.target.value })}
                        placeholder="https://api.deepseek.com"
                      />
                    </div>
                    <div className="form-group">
                      <label>API Key</label>
                      <div className="input-with-btn">
                        <input
                          type={revealedKeys[p.id] ? 'text' : 'password'}
                          value={p.apiKey}
                          onChange={e => updateProfile(p.id, { apiKey: e.target.value })}
                          placeholder="sk-..."
                        />
                        <button className="input-btn" onClick={() => reveal(p.id)}>
                          {revealedKeys[p.id] ? '隐藏' : '显示'}
                        </button>
                      </div>
                    </div>
                    <div className="form-group">
                      <label>模型</label>
                      <div className="input-with-btn">
                        <input
                          type="text"
                          value={p.model}
                          onChange={e => updateProfile(p.id, { model: e.target.value })}
                          placeholder="deepseek-chat"
                        />
                        <button
                          className="input-btn"
                          onClick={() => {
                            const list = modelLists[p.id]
                            // 注意：空数组也是 truthy，必须看 length，否则拉取失败后按钮卡在「收起」
                            if (list && list.length > 0) setModelLists(prev => ({ ...prev, [p.id]: [] }))
                            else void handleFetchModels(p.id)
                          }}
                          disabled={fetchingId === p.id}
                          title="从接口拉取可用模型"
                        >
                          {fetchingId === p.id ? '获取中…' : (modelLists[p.id]?.length ? '收起' : '获取模型')}
                        </button>
                      </div>
                      {fetchErr[p.id] && <div className="form-error">{fetchErr[p.id]}</div>}
                      {modelLists[p.id] && modelLists[p.id].length > 0 && (
                        <div className="model-picker">
                          {modelLists[p.id].map(m => (
                            <button
                              key={m}
                              className={'model-option' + (p.model === m ? ' current' : '')}
                              onClick={() => {
                                updateProfile(p.id, { model: m })
                                setModelLists(prev => ({ ...prev, [p.id]: [] }))
                              }}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="form-group">
                      <label>接口协议</label>
                      <select
                        value={p.apiKind ?? 'chat'}
                        onChange={e => updateProfile(p.id, { apiKind: e.target.value as 'chat' | 'responses' })}
                      >
                        <option value="chat">对话补全（/chat/completions）</option>
                        <option value="responses">Responses（/responses）</option>
                      </select>
                    </div>
                    <div className="form-toggle-row">
                      <span className="form-toggle-text">
                        <span className="form-toggle-title">思考类型模型</span>
                        <span className="form-toggle-hint">开启后输入框显示「思考」选项（无/低/中/高）</span>
                      </span>
                      <button
                        className={'switch' + (p.thinking ? ' on' : '')}
                        onClick={() => updateProfile(p.id, { thinking: !p.thinking })}
                        role="switch"
                        aria-checked={p.thinking}
                        aria-label="思考类型模型"
                      >
                        <span className="switch-dot" />
                      </button>
                    </div>
                    <div className="profile-test-row">
                      <button
                        className="btn-secondary"
                        onClick={() => handleTestProfile(p.id)}
                        disabled={testProfStatus[p.id] === 'testing'}
                      >
                        {testProfStatus[p.id] === 'testing' ? '测试中…'
                          : testProfStatus[p.id] === 'ok' ? '连接正常'
                          : testProfStatus[p.id] === 'fail' ? '连接失败，请检查'
                          : '测试连接'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          <button className="profile-add" onClick={addProfile}>+ 新建配置</button>
          <div className="settings-actions">
            <button
              className="btn-secondary"
              onClick={handleTest}
              disabled={testStatus === 'testing'}
            >
              {testStatus === 'testing' ? '测试中…' : testStatus === 'ok' ? '连接正常' : testStatus === 'fail' ? '连接失败，请检查' : '测试连接（当前配置）'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (view === 'params') {
    const numField = (
      key: 'temperature' | 'maxTokens',
      value: string,
      draft: string | null,
      setDraft: (v: string | null) => void,
      min: number,
      max: number,
      step: string,
      label: string,
    ) => (
      <div className="form-group">
        <label>{label}</label>
        <input
          type="number"
          inputMode="decimal"
          min={String(min)}
          max={String(max)}
          step={step}
          value={draft ?? value}
          onChange={e => {
            const raw = e.target.value
            setDraft(raw)
            // 空串 / 半截小数（"0."）先不写库，避免把 NaN 存进设置再发进请求体
            if (raw.trim() === '') return
            const n = Number(raw)
            if (!Number.isFinite(n)) return
            const clamped = Math.min(max, Math.max(min, key === 'maxTokens' ? Math.round(n) : n))
            update({ [key]: clamped } as any)
          }}
          onBlur={() => setDraft(null)}
        />
      </div>
    )
    return (
      <div className="settings-page">
        <SubHeader title="对话参数" />
        <div className="settings-body">
          <div className="form-group">
            <label>系统提示词</label>
            <textarea
              value={settings.systemPrompt}
              onChange={e => update({ systemPrompt: e.target.value })}
              placeholder="你是一个乐于助人的 AI 助手..."
              rows={4}
            />
          </div>
          <div className="form-row">
            {numField('temperature', String(settings.temperature), tempDraft, setTempDraft, 0, 2, '0.1', '温度 (Temperature)')}
            {numField('maxTokens', String(settings.maxTokens), tokensDraft, setTokensDraft, 1, 200000, '256', '最大 Token')}
          </div>
          <div className="form-toggle-row stacked">
            <span className="form-toggle-text">
              <span className="form-toggle-title">画图规范</span>
              <span className="form-toggle-hint">
                {DRAW_STYLES.find(d => d.id === (settings.drawStyle ?? 'concise'))?.desc ?? ''}
                · 决定模型画函数图和 SVG 时遵守的规范，新消息生效
              </span>
            </span>
            <SegTabs
              label="画图规范"
              options={DRAW_STYLES.map(d => ({ value: d.id, label: d.label }))}
              value={settings.drawStyle ?? 'concise'}
              onChange={v => update({ drawStyle: v })}
            />
          </div>
          <p className="settings-note">温度越高回答越随机，越低越稳定；最大 Token 限制单次回复长度。</p>
        </div>
      </div>
    )
  }

  if (view === 'usage') {
    const toggle = (key: 'newChatOnLaunch' | 'enterToSend' | 'autoTitle', on: boolean) =>
      update({ [key]: on } as any)
    return (
      <div className="settings-page">
        <SubHeader title="使用设置" />
        <div className="settings-body">
          <div className="form-toggle-row">
            <span className="form-toggle-text">
              <span className="form-toggle-title">打开应用时开始新对话</span>
              <span className="form-toggle-hint">每次打开应用都从新的空白对话开始</span>
            </span>
            <button
              className={'switch' + (settings.newChatOnLaunch ? ' on' : '')}
              onClick={() => toggle('newChatOnLaunch', !settings.newChatOnLaunch)}
              role="switch" aria-checked={settings.newChatOnLaunch} aria-label="打开应用时开始新对话"
            >
              <span className="switch-dot" />
            </button>
          </div>
          <div className="form-toggle-row">
            <span className="form-toggle-text">
              <span className="form-toggle-title">Enter 键发送</span>
              <span className="form-toggle-hint">关闭后按 Ctrl+Enter 发送，Enter 换行</span>
            </span>
            <button
              className={'switch' + (settings.enterToSend ? ' on' : '')}
              onClick={() => toggle('enterToSend', !settings.enterToSend)}
              role="switch" aria-checked={settings.enterToSend} aria-label="Enter 键发送"
            >
              <span className="switch-dot" />
            </button>
          </div>
          <div className="form-toggle-row">
            <span className="form-toggle-text">
              <span className="form-toggle-title">自动为新对话命名</span>
              <span className="form-toggle-hint">发送第一条消息后用内容前 30 字作标题</span>
            </span>
            <button
              className={'switch' + (settings.autoTitle ? ' on' : '')}
              onClick={() => toggle('autoTitle', !settings.autoTitle)}
              role="switch" aria-checked={settings.autoTitle} aria-label="自动为新对话命名"
            >
              <span className="switch-dot" />
            </button>
          </div>
          <div className="form-toggle-row stacked">
            <span className="form-toggle-text">
              <span className="form-toggle-title">流式中发送消息</span>
              <span className="form-toggle-hint">回复正在生成时，允许发消息的方式</span>
            </span>
            <SegTabs
              label="流式中发送消息的方式"
              options={[
                { value: 'off', label: '关闭' },
                { value: 'queue', label: '排队' },
                { value: 'interject', label: '插话' },
              ]}
              value={settings.streamSendMode}
              onChange={v => update({ streamSendMode: v })}
            />
          </div>
          <div className="form-toggle-row stacked">
            <span className="form-toggle-text">
              <span className="form-toggle-title">长文本自动转附件</span>
              <span className="form-toggle-hint">粘贴超过设定字数的文本时，自动转为 txt 附件发送</span>
            </span>
            <SegTabs
              label="长文本自动转附件的字数阈值"
              options={[
                { value: 0, label: '关闭' },
                { value: 300, label: '300 字' },
                { value: 800, label: '800 字' },
                { value: 2000, label: '2000 字' },
              ]}
              value={settings.pasteToTxt}
              onChange={v => update({ pasteToTxt: v })}
            />
          </div>
        </div>
      </div>
    )
  }

  if (view === 'loader') {
    const sizeOptions: { value: LoaderSize; label: string }[] = [
      { value: 20, label: '20 · 紧凑' },
      { value: 32, label: '32 · 标准' },
      { value: 64, label: '64 · 大' },
    ]
    return (
      <div className="settings-page">
        <SubHeader title="加载动画" />
        <div className="settings-body">
          <p className="settings-note">生成内容等待时显示的动画。选择后立即生效，下一条回复的等待中即可看到。</p>
          <div className="form-group">
            <label>动画样式</label>
            <div className="loader-list">
              {LOADER_STATES.map(l => (
                <button
                  key={l.id}
                  className={'loader-row' + (settings.loaderState === l.id ? ' on' : '')}
                  onClick={() => update({ loaderState: l.id })}
                  role="radio" aria-checked={settings.loaderState === l.id}
                >
                  <span className="loader-preview">
                    {settings.loaderState === l.id
                      ? <ThinkingOrb state={l.id} size={20} theme={orbTheme} />
                      : <span className="loader-dot" aria-hidden="true" />}
                  </span>
                  <span className="loader-text">
                    <span className="loader-name">{l.name}</span>
                    <span className="loader-desc">{l.desc}</span>
                  </span>
                  {settings.loaderState === l.id && <IconCheck size={14} className="loader-check" />}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>尺寸</label>
            <SegTabs
              label="加载动画尺寸"
              options={sizeOptions.map(o => ({ value: o.value, label: o.label }))}
              value={settings.loaderSize}
              onChange={v => update({ loaderSize: v })}
            />
          </div>
          <div className="form-group">
            <label>速度</label>
            <SegTabs
              label="加载动画速度"
              options={LOADER_SPEEDS.map(o => ({ value: o.value, label: o.label }))}
              value={settings.loaderSpeed}
              onChange={v => update({ loaderSpeed: v })}
            />
          </div>
          <p className="settings-note">尺寸三档（20 / 32 / 64）是动画库调校好的档位；速度为倍速，叠加在所选档位的默认节奏上。</p>
        </div>
      </div>
    )
  }

  if (view === 'general') {
    return (
      <div className="settings-page">
        <SubHeader title="外观" />
        <div className="settings-body">
          <div className="form-group">
            <label>界面风格</label>
            <div className="style-grid">
              {STYLES.map(st => (
                <button
                  key={st.id}
                  className={`style-card ${settings.styleId === st.id ? 'on' : ''}`}
                  onClick={() => update({ styleId: st.id })}
                  aria-pressed={settings.styleId === st.id}
                >
                  <span
                    className="style-preview"
                    style={{
                      background: previewDark ? st.bgDark : st.bg,
                      // 深色下浅色卡的描边要能看出来
                      borderColor: previewDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.05)',
                    }}
                  >
                    <span className="sp-bar" style={{ background: previewDark ? st.cardDark : st.card }} />
                    <span className="sp-card" style={{ background: previewDark ? st.cardDark : st.card }}>
                      <i style={{ background: previewDark ? st.textDark : st.text, opacity: 0.8 }} />
                      <i style={{ background: previewDark ? st.textDark : st.text, opacity: 0.3 }} />
                    </span>
                    {/* 强调色来自当前「预设外观」方案，预览里用真实变量，避免预览色和实际不符 */}
                    <span className="sp-bubble" style={{ background: 'var(--accent)' }} />
                  </span>
                  <span className="style-meta">
                    <span className="style-name">
                      {st.name}
                      {settings.styleId === st.id && <IconCheck size={12} />}
                    </span>
                    <span className="style-desc">{st.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="form-toggle-row">
            <span className="form-toggle-text">
              <span className="form-toggle-title">毛玻璃效果</span>
              <span className="form-toggle-hint">输入框和工具按钮用半透明底 + 背景模糊；关闭后是纯色底</span>
            </span>
            <button
              className={'switch' + (settings.glass !== false ? ' on' : '')}
              onClick={() => update({ glass: settings.glass === false })}
              role="switch" aria-checked={settings.glass !== false} aria-label="毛玻璃效果"
            >
              <span className="switch-dot" />
            </button>
          </div>
          <div className="form-group">
            <label>正文字号</label>
            <SegTabs
              label="正文字号"
              compact
              options={[
                { value: 1, label: '小' },
                { value: 1.08, label: '标准' },
                { value: 1.16, label: '大' },
                { value: 1.3, label: '特大' },
              ]}
              value={settings.textScale ?? 1}
              onChange={v => update({ textScale: Number(v) })}
            />
            <p className="settings-note" style={{ marginTop: 8 }}>只影响对话正文，界面其它部分不变</p>
          </div>
          <div className="form-group">
            <label>消息间距</label>
            <SegTabs
              label="消息间距"
              compact
              options={[
                { value: 'compact', label: '紧凑' },
                { value: 'normal', label: '标准' },
                { value: 'roomy', label: '宽松' },
              ]}
              value={settings.density ?? 'normal'}
              onChange={v => update({ density: v as 'compact' | 'normal' | 'roomy' })}
            />
          </div>
          <div className="form-group">
            <label>主题</label>
            <SegTabs
              label="主题"
              options={[
                { value: 'auto', label: '跟随系统' },
                { value: 'light', label: '浅色' },
                { value: 'dark', label: '深色' },
              ]}
              value={settings.theme}
              onChange={v => update({ theme: v as any })}
            />
          </div>
          {/* 预设外观（配色）已收敛为单一水墨黑，不再提供选择器（用户 m05368） */}
        </div>
      </div>
    )
  }

  if (view === 'stats') {
    const days = lastDays(usageEntries, 7)
    const today = days[days.length - 1]
    const all = totals(usageEntries)
    const maxTok = Math.max(1, ...days.map(d => d.pTok + d.cTok))
    return (
      <div className="settings-page">
        <SubHeader title="用量统计" />
        <div className="settings-body">
          <p className="settings-note">记录只存在本机、不上传。token 是按字符估算的近似值，用来看趋势。</p>
          <div className="usage-cards">
            <div className="usage-card">
              <span className="usage-card-num">{fmtNum(today.pTok + today.cTok)}</span>
              <span className="usage-card-label">今日 token</span>
            </div>
            <div className="usage-card">
              <span className="usage-card-num">{today.count}</span>
              <span className="usage-card-label">今日请求</span>
            </div>
            <div className="usage-card">
              <span className="usage-card-num">{all.count ? (all.msAvg / 1000).toFixed(1) + 's' : '—'}</span>
              <span className="usage-card-label">平均耗时</span>
            </div>
          </div>
          <div className="form-group">
            <label>最近 7 天</label>
            <div className="usage-chart">
              {days.map(d => {
                const h = Math.round(((d.pTok + d.cTok) / maxTok) * 100)
                const label = new Date(d.day)
                return (
                  <div
                    className="usage-bar-col"
                    key={d.day}
                    title={`${label.getMonth() + 1}/${label.getDate()} · ${d.count} 次 · 约 ${d.pTok + d.cTok} tok`}
                  >
                    <div className="usage-bar" style={{ height: `${d.count ? Math.max(h, 6) : 0}%` }} />
                    <span className="usage-bar-label">{label.getDate()}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="form-group">
            <label>累计</label>
            <p className="settings-note">
              共 {all.count} 次请求 · 输入约 {fmtNum(all.pTok)} tok · 输出约 {fmtNum(all.cTok)} tok
              {all.count ? ` · 成功率 ${all.okRate}%` : ''}
            </p>
          </div>
          {usageEntries.length > 0 && (
            <div className="form-group">
              <label>最近记录</label>
              <div className="usage-list">
                {usageEntries.slice(0, 8).map(e => (
                  <div className="usage-item" key={e.id}>
                    <div className="usage-row">
                      <span className="usage-row-time">
                        {new Date(e.t).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="usage-row-model">{e.model}</span>
                      <span className="usage-row-tok">↑{fmtNum(e.pTok)} ↓{fmtNum(e.cTok)}</span>
                      <span className="usage-row-ms">{(e.ms / 1000).toFixed(1)}s</span>
                    </div>
                    {e.firstByteMs != null && (
                      <div className="usage-row-extra">
                        首包 {(e.firstByteMs / 1000).toFixed(1)}s
                        {e.thinkChars ? ` · 思考 ${e.thinkChars} 字` : ''}
                        {e.firstThinkMs != null ? `（首 ${(e.firstThinkMs / 1000).toFixed(1)}s` : ''}
                        {e.lastThinkMs != null ? ` 末 ${(e.lastThinkMs / 1000).toFixed(1)}s）` : ''}
                        {e.contentChars ? ` · 正文 ${e.contentChars} 字` : ''}
                        {e.effort ? ` · effort=${e.effort}` : ' · 未发 effort'}
                        {e.end && e.end !== 'done' ? ` · ${e.end}` : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="form-group">
            <label>为什么会慢 / 卡住</label>
            <p className="settings-note">
              首包 = 从发出请求到收到第一个字节；思考「末」= 最后一次思考增量到达的时刻。
              如果「末」离总耗时很近、思考字数却不再涨，说明是服务端在思考阶段停了；
              如果「末」很早、总耗时很长，多半是界面在长文本上重排。
            </p>
            <button
              className="btn-secondary usage-copy"
              onClick={async () => {
                const t = latestTraceText(usageEntries)
                if (!t) { toast('还没有可复制的诊断记录'); return }
                const ok = await copyText(t)
                toast(ok ? '诊断已复制' : '复制失败，请长按选择')
              }}
            >
              复制最近一次的请求诊断
            </button>
          </div>
          <button
            className="btn-danger usage-clear"
            onClick={async () => {
              const ok = await confirmDialog({
                title: '清空用量记录',
                message: '只清除本机的用量统计，不影响对话记录。',
                confirmText: '清空',
                danger: true,
              })
              if (ok) {
                useUsageStore.getState().clear()
                toast('用量记录已清空')
              }
            }}
          >
            清空用量记录
          </button>
        </div>
      </div>
    )
  }

  if (view === 'data') {
    return (
      <div className="settings-page">
        <SubHeader title="数据管理" />
        <div className="settings-body">
          <p className="settings-note">
            备份包含全部对话记录和设置，导入同一份备份可恢复或迁移到其他设备。文件里含有 API Key 时请妥善保管，不要转发给别人。
          </p>
          <div className="form-toggle-row">
            <span className="form-toggle-text">
              <span className="form-toggle-title">导出包含 API Key</span>
              <span className="form-toggle-hint">关闭后导出的备份不含任何 Key，只能恢复对话记录</span>
            </span>
            <button
              className={'switch' + (exportWithKey ? ' on' : '')}
              onClick={() => setExportWithKey(v => !v)}
              role="switch" aria-checked={exportWithKey} aria-label="导出包含 API Key"
            >
              <span className="switch-dot" />
            </button>
          </div>
          <button
            className="btn-block btn-primary"
            disabled={exporting}
            onClick={async () => {
              if (exporting) return
              setExporting(true)
              try {
              const st = useChatStore.getState()
              const cur = useSettingsStore.getState().settings
              // 可选不含 Key：导出的备份用于分享/备份时避免泄露密钥
              const exportedSettings = exportWithKey ? cur : {
                ...cur,
                apiKey: '',
                profiles: (cur.profiles ?? []).map((p: any) => ({ ...p, apiKey: '' })),
              }
              // 图片附件本体在 IndexedDB 里（localStorage 只留 id），必须一起导出，
              // 否则换设备/清数据后导入回来图片全是空占位。
              const ids = new Set<string>()
              for (const c of st.conversations) {
                for (const m of c.messages) {
                  for (const a of m.attachments ?? []) {
                    if (a.image && a.id) ids.add(a.id)
                  }
                }
              }
              const images: Record<string, string> = {}
              for (const id of ids) {
                const d = await getAttachment(id)
                if (d) images[id] = d
              }
              const backup = {
                app: 'deepseek-chat', version: 2, exportedAt: new Date().toISOString(),
                conversations: st.conversations, activeId: st.activeId, settings: exportedSettings,
                images,
              }
              const json = JSON.stringify(backup, null, 2)
              const d = new Date()
              const pad = (n: number) => String(n).padStart(2, '0')
              const name = `DeepSeekChat-备份-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`
              // APK 里直接交给原生落盘（备份含图片 base64，data: URL 有长度上限）；
              // 网页版仍用 data: URL + <a download>。
              if (!nativeSaveTextFile(name, 'application/json', json)) {
                const url = 'data:application/json;base64,' + btoa(unescape(encodeURIComponent(json)))
                const a = document.createElement('a')
                a.href = url
                a.download = name
                document.body.appendChild(a)
                a.click()
                a.remove()
              }
              const imgCount = Object.keys(images).length
              setImportMsg(`已开始导出（${st.conversations.length} 个会话${imgCount ? `、${imgCount} 张图片` : ''}${exportWithKey ? '' : '，不含 API Key'}）`)
              } catch (e: any) {
                // 读 IndexedDB / 序列化 / btoa 都可能失败，不能让它静默吞掉
                setImportMsg('')
                toast(`导出失败：${e?.message || '未知错误'}`, 'error')
              } finally {
                setExporting(false)
              }
            }}
          >
            <IconDownload size={16} /> {exporting ? '正在导出…' : '导出全部会话'}
          </button>
          <button
            className="btn-block"
            onClick={() => { void exportAllConversationsXlsx(useChatStore.getState().conversations) }}
          >
            <IconDownload size={16} /> 导出全部对话为 Excel
          </button>
          <p className="settings-note">
            Excel 按会话分表：一张「清单」列出全部对话，每个对话一张表；PDF 在对话长按菜单里，
            打印面板中选「另存为 PDF」。
          </p>
          <button className="btn-block" onClick={() => fileRef.current?.click()}>
            <IconUpload size={16} /> 导入备份文件
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="visually-hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              setImportMsg('')
              setImportInfo(null)
              try {
                const parsed = JSON.parse(await f.text())
                // 备份里的图片本体（v2）与老备份里的内联 dataUrl（v1）都写回 IndexedDB，
                // 否则导入后图片消息只剩文件名占位。
                const imgMap: Record<string, string> =
                  parsed && typeof parsed.images === 'object' && parsed.images ? parsed.images : {}
                let restored = 0
                for (const [id, dataUrl] of Object.entries(imgMap)) {
                  if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
                    await putAttachment(id, dataUrl)
                    restored++
                  }
                }
                const list: any[] = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.conversations) ? parsed.conversations : [])
                const valid = list
                  .filter(c => c && typeof c.id === 'string' && typeof c.title === 'string' && Array.isArray(c.messages))
                  .map(c => ({
                    ...c,
                    messages: c.messages
                      .filter((m: any) => m && typeof m.id === 'string' && (m.role === 'user' || m.role === 'assistant'))
                      .map((m: any) => ({
                        ...m,
                        // v1 老备份把 dataUrl 直接塞在附件里：搬进 IndexedDB 并从会话记录里剥掉，
                        // 避免又撑爆 localStorage 配额
                        attachments: m.attachments?.map((a: any) => {
                          if (a?.dataUrl && a?.id) { void putAttachment(a.id, a.dataUrl); restored++ }
                          const { dataUrl, ...rest } = a ?? {}
                          return a?.image ? { ...rest, image: true } : rest
                        }),
                      })),
                  }))
                  .filter(c => c.messages.length > 0)
                if (valid.length === 0) {
                  setImportMsg('文件里没有找到有效的会话数据')
                } else {
                  setImportInfo({ valid, hasSettings: !!parsed?.settings && typeof parsed.settings === 'object', fileSettings: parsed?.settings, images: restored })
                }
              } catch (err: any) {
                setImportMsg('读取失败：' + (err?.message || '不是有效的 JSON 文件'))
              }
              e.target.value = ''
            }}
          />
          {importInfo && (
            <div className="import-panel">
              <p className="settings-note">
                读到 {importInfo.valid.length} 个会话{importInfo.hasSettings ? '（含设置）' : ''}{importInfo.images ? `、${importInfo.images} 张图片` : ''}。选择导入方式：
              </p>
              <div className="import-btn-row">
                <button
                  className="btn-block btn-primary"
                  onClick={() => {
                    mergeConversations(importInfo.valid)
                    if (importInfo.hasSettings) applyImportedSettings(importInfo.fileSettings)
                    setImportInfo(null)
                    setImportMsg('已合并导入 ' + importInfo.valid.length + ' 个会话')
                  }}
                >
                  合并导入（保留现有会话）
                </button>
                <button
                  className="btn-block"
                  onClick={async () => {
                    const ok = await confirmDialog({
                      title: '覆盖导入',
                      message: '这会替换掉手机里现有的全部会话，无法撤销。',
                      confirmText: '覆盖',
                      danger: true,
                    })
                    if (!ok) return
                    replaceConversations(importInfo.valid, importInfo.valid[0]?.id ?? null)
                    if (importInfo.hasSettings) applyImportedSettings(importInfo.fileSettings)
                    setImportInfo(null)
                    setImportMsg('已覆盖导入 ' + importInfo.valid.length + ' 个会话')
                  }}
                >
                  覆盖导入（替换现有全部）
                </button>
                <button className="btn-block" onClick={() => setImportInfo(null)}>取消</button>
              </div>
            </div>
          )}
          {importMsg && <p className="import-msg-ok">{importMsg}</p>}
          <p className="settings-note">清除后所有本地对话记录将永久删除，无法恢复。</p>
          <button
            className="btn-danger"
            onClick={async () => {
              const ok = await confirmDialog({
                title: '清除所有对话',
                message: '所有本地对话记录将永久删除，无法恢复。',
                confirmText: '清除',
                danger: true,
              })
              if (ok) {
                clearAll()
                setView('home')
              }
            }}
          >
            清除所有对话
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="settings-page">
      <HomeView />
    </div>
  )
}