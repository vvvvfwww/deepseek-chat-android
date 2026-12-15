import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { IconSend, IconStop, IconSparkle, IconGlobe, IconCheck, IconPlus, IconClose, IconFile, IconServer, IconImage, IconFolder, IconQuote } from './icons'
import { useSettingsStore } from '../store/settings'
import { useDraftsStore } from '../store/drafts'
import { putAttachment, deleteAttachments } from '../services/attStore'
import { pickParser } from '../services/fileParsers'
import { THINKING_LEVELS, type ThinkingLevel, type Attachment, type Quote } from '../types'
import { toast } from '../store/ui'
import { nativePickFiles } from '../services/nativeBridge'
import { isOfficialDeepSeek, resolveRequest } from '../services/api'

interface Props {
  onSend: (content: string, attachments: Attachment[]) => void
  /** 流式输出中发送：返回 true 表示已接受（排队/插话），false 表示当前设置下不允许 */
  onSendWhileStreaming?: (content: string, attachments: Attachment[]) => boolean
  onStop: () => void
  streaming: boolean
  disabled?: boolean
  /** 待发送的引用 */
  quote?: Quote | null
  onClearQuote?: () => void
  /** 草稿键：当前会话 id，未建会话时为 '__new__' */
  draftKey: string
}

const uid = () => Math.random().toString(36).slice(2, 10)

/** 图片压到最长边 1024px、JPEG 0.85，避免 base64 撑爆 localStorage */
function downscaleImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const max = 1024
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const w = Math.max(1, Math.round(img.width * scale))
      const h = Math.max(1, Math.round(img.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      canvas.getContext('2d')!.drawImage(img, 0, 0, w, h)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('图片读取失败'))
    }
    img.src = url
  })
}

const isTextFile = (f: File) =>
  f.type.startsWith('text/') ||
  /\.(txt|md|markdown|json|csv|log|js|ts|tsx|jsx|py|java|kt|c|cpp|h|hpp|go|rs|css|html|xml|yml|yaml|sh|toml|ini|sql)$/i.test(f.name)

export function ChatInput({ onSend, onSendWhileStreaming, onStop, streaming, disabled, quote, onClearQuote, draftKey }: Props) {
  const [input, setInput] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [thinkMenuOpen, setThinkMenuOpen] = useState(false)
  const [modelMenuOpen, setModelMenuOpen] = useState(false)
  const [editAtt, setEditAtt] = useState<{ id: string; draft: string } | null>(null)
  const [parsingNames, setParsingNames] = useState<string[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const thinkRef = useRef<HTMLDivElement>(null)
  const modelRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const imageRef = useRef<HTMLInputElement>(null)
  const attachMenuRef = useRef<HTMLDivElement>(null)
  const [attachMenuOpen, setAttachMenuOpen] = useState(false)
  const { settings, update, setActiveProfile } = useSettingsStore()

  const activeProfile = settings.profiles.find(p => p.id === settings.activeProfileId)
  const modelCanThink = activeProfile?.thinking ?? true
  // 官方 DeepSeek 只有「思考 / 不思考」两态：低/中/高 都会切换到 deepseek-reasoner，
  // 服务端不接受档位参数，摆出四个档位只会让人以为能调速。第三方才保留四档。
  const officialDeepSeek = isOfficialDeepSeek(settings)
  const thinkNote = resolveRequest(settings).note
  const thinkOptions: { value: ThinkingLevel; label: string }[] = officialDeepSeek
    ? [
        { value: 'off', label: '不思考' },
        { value: 'high', label: '思考' },
      ]
    : THINKING_LEVELS

  // ---------- 离线草稿 ----------
  const saveDraft = useDraftsStore(s => s.saveDraft)
  const clearDraft = useDraftsStore(s => s.clearDraft)
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // 切换会话：载入对应草稿（初始挂载也走这里）
  const prevDraftKey = useRef(draftKey)
  const inputLive = useRef(input)
  inputLive.current = input
  // 附件解析是异步的：切会话后回来的结果不能再落到新会话里
  const attachGen = useRef(0)
  useEffect(() => {
    if (prevDraftKey.current !== draftKey) {
      // 切走前把还在 400ms 防抖窗口里的输入写回旧草稿，否则刚打的字直接消失
      if (draftTimer.current) { clearTimeout(draftTimer.current); draftTimer.current = null }
      const pendingText = inputLive.current
      if (pendingText.trim()) saveDraft(prevDraftKey.current, pendingText)
      else clearDraft(prevDraftKey.current)
      prevDraftKey.current = draftKey
      // 附件不跟会话走：否则在 A 里挑好的图片会被发进 B
      attachGen.current++
      setAttachments([])
      setParsingNames([])
      setAttachMenuOpen(false)
    }
    const draft = useDraftsStore.getState().drafts[draftKey]
    setInput(draft?.text ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey])

  /** 输入变化：防抖写草稿 */
  const onInputChange = (text: string) => {
    setInput(text)
    if (draftTimer.current) clearTimeout(draftTimer.current)
    draftTimer.current = setTimeout(() => {
      if (text.trim()) saveDraft(draftKey, text)
      else clearDraft(draftKey)
    }, 400)
  }

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const h = Math.min(textareaRef.current.scrollHeight, 200)
      textareaRef.current.style.height = h + 'px'
      // 多行（>1 行）时切换为 24px 大圆角，按钮贴左下/右下角
      const wrap = textareaRef.current.closest('.chat-input-wrapper')
      if (wrap) wrap.classList.toggle('multiline', h > 40)
    }
  }, [input])

  // 输入栏悬浮在消息区之上：把自身高度暴露给 CSS（--composer-h），
  // 供消息列表底部留出可滚动的空间、欢迎页正确居中
  const containerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const setH = () =>
      document.documentElement.style.setProperty('--composer-h', Math.round(el.offsetHeight) + 'px')
    setH()
    const ro = new ResizeObserver(setH)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 点击菜单外部关闭
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (thinkMenuOpen && thinkRef.current && !thinkRef.current.contains(e.target as Node)) setThinkMenuOpen(false)
      if (modelMenuOpen && modelRef.current && !modelRef.current.contains(e.target as Node)) setModelMenuOpen(false)
      if (attachMenuOpen && attachMenuRef.current && !attachMenuRef.current.contains(e.target as Node)) setAttachMenuOpen(false)
    }
    if (!thinkMenuOpen && !modelMenuOpen && !attachMenuOpen) return
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [thinkMenuOpen, modelMenuOpen, attachMenuOpen])

  const handleSend = () => {
    const content = input.trim()
    if (!content && attachments.length === 0) return
    if (draftTimer.current) { clearTimeout(draftTimer.current); draftTimer.current = null }
    clearDraft(draftKey)
    if (streaming) {
      // 流式中：设置开启时走插话/排队。没被接受（模式=不允许）时保留输入，
      // 绝不能先清空再被忽略——那样用户刚打的字和附件就凭空消失了。
      const accepted = onSendWhileStreaming?.(content, attachments) ?? false
      if (accepted) {
        setInput('')
        setAttachments([])
      } else {
        toast('正在生成回复。可在设置 → 使用设置里打开「生成中发送」', 'info')
        // 草稿收回来：刚才为了发送已经清掉了，这里补回
        if (content) saveDraft(draftKey, content)
      }
      return
    }
    if (disabled) return
    onSend(content, attachments)
    setInput('')
    setAttachments([])
  }

  const enterToSend = useSettingsStore(s => s.settings.enterToSend)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    const shouldSend = enterToSend ? !e.shiftKey : (e.ctrlKey || e.metaKey)
    if (shouldSend) {
      e.preventDefault()
      handleSend()
    }
  }

  const addFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return
    // 附件归属的会话代号：中途切会话则整批丢弃，别把 A 的文件塞进 B
    const gen = attachGen.current
    const next: Attachment[] = []
    const all = Array.from(files)
    const room = Math.max(0, 6 - attachments.length)
    if (all.length > room) {
      toast(room === 0 ? '一条消息最多 6 个附件' : `最多 6 个附件，已忽略 ${all.length - room} 个`, 'error')
    }
    for (const f of all.slice(0, room)) {
      if (gen !== attachGen.current) return
      if (f.size > 20 * 1024 * 1024) {
        toast(`「${f.name}」超过 20MB，未添加`, 'error')
        continue
      }
      if (f.type.startsWith('image/')) {
        try {
          const id = uid()
          const dataUrl = await downscaleImage(f)
          // 图片本体存 IndexedDB（localStorage 只留 id + image 标记），组件内仍留 dataUrl 做缩略图预览
          void putAttachment(id, dataUrl)
          next.push({ id, name: f.name, size: f.size, dataUrl, image: true })
        } catch {
          toast(`「${f.name}」读取失败，未添加`, 'error')
        }
        continue
      }
      const parser = pickParser(f.name)
      if (parser) {
        // PDF / Excel / Word / zip：懒加载解析库，提取文字塞进 text 字段
        setParsingNames(prev => [...prev, f.name])
        try {
          const { text, truncated } = await parser(f)
          next.push({
            id: uid(),
            name: f.name,
            size: f.size,
            text,
            truncated,
            parseError: text.trim() ? undefined : '没有提取到文字（可能是扫描件或空文件）',
          })
        } catch (e) {
          next.push({
            id: uid(),
            name: f.name,
            size: f.size,
            text: '',
            parseError: '解析失败：' + (e instanceof Error ? e.message : String(e)),
          })
        } finally {
          setParsingNames(prev => prev.filter(n => n !== f.name))
        }
      } else if (f.name.toLowerCase().endsWith('.doc')) {
        next.push({ id: uid(), name: f.name, size: f.size, text: '', parseError: '旧版 .doc 不支持，请另存为 .docx' })
      } else if (isTextFile(f)) {
        // 只读前 200KB（20MB 的日志直接 text() 会把 WebView 内存打满），
        // 但绝不能静默变成空字符串——否则芯片看着正常、模型收不到任何内容
        const slice = f.size > 200 * 1024 ? f.slice(0, 200 * 1024) : f
        let raw = ''
        try {
          raw = await slice.text()
        } catch {
          raw = ''
        }
        const text = raw.slice(0, 20000)
        next.push({
          id: uid(), name: f.name, size: f.size, text,
          truncated: f.size > 200 * 1024 || raw.length > 20000,
          parseError: text.trim() ? undefined : '读不出文字内容（可能是二进制或空文件）',
        })
      } else {
        next.push({ id: uid(), name: f.name, size: f.size })
      }
    }
    if (gen !== attachGen.current) return
    setAttachments(prev => [...prev, ...next].slice(0, 6))
    if (fileRef.current) fileRef.current.value = ''
    if (imageRef.current) imageRef.current.value = ''
  }

  // APK：原生选择器结果回灌（window.__pick 由 MainActivity 调用）
  const addFilesRef = useRef(addFiles)
  addFilesRef.current = addFiles
  useEffect(() => {
    const w = window as any
    // 分块收件箱：原生侧把每个文件切成小块逐个 evalJs 送进来
    // （一个调用里塞全部文件的 base64，文件一多就超过 WebView 单次脚本体积，整包被丢弃）
    type Bag = { name: string; mime: string; parts: string[] }
    let bag: Record<string, Bag> = {}
    const toFiles = (items: Array<{ name: string; mime: string; b64: string }>) => {
      const files: File[] = []
      for (const it of items) {
        try {
          const bin = atob(it.b64)
          const bytes = new Uint8Array(bin.length)
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
          files.push(new File([bytes], it.name || '附件', { type: it.mime || 'application/octet-stream' }))
        } catch { /* 单个损坏文件跳过 */ }
      }
      return files
    }
    // 无条件安装：真机里 DshNative 在页面脚本前注入，测试/时序异常时晚到也能工作
    w.__pick = {
      // 老壳协议：一次送全部
      done: (items: Array<{ name: string; mime: string; b64: string }>) => {
        if (!items || !items.length) return
        const files = toFiles(items)
        if (files.length) void addFilesRef.current(files)
      },
      // 新壳协议：chunk 逐块累积 → end 拼回文件
      chunk: (idx: number, name: string, mime: string, seq: number, part: string) => {
        const k = String(idx)
        if (!bag[k]) bag[k] = { name: name || '附件', mime: mime || 'application/octet-stream', parts: [] }
        bag[k].parts[seq] = part || ''
      },
      end: (skipped?: number) => {
        const keys = Object.keys(bag).sort((a, b) => Number(a) - Number(b))
        const items = keys.map(k => ({ name: bag[k].name, mime: bag[k].mime, b64: bag[k].parts.join('') }))
        bag = {}
        if (skipped && skipped > 0) toast(`最多 6 个附件，已忽略 ${skipped} 个`, 'error')
        const files = toFiles(items)
        if (files.length) void addFilesRef.current(files)
      },
      fail: (msg: string) => { bag = {}; toast(msg || '读取失败', 'error') },
    }
    return () => { delete w.__pick }
  }, [])

  const removeAttachment = (id: string) => {
    // 尚未发送的图片附件：IndexedDB 里的记录一并删掉
    void deleteAttachments([id])
    setAttachments(prev => prev.filter(a => a.id !== id))
  }

  /** 粘贴超长文本时自动转为 txt 附件（阈值可在设置里调，0 = 关闭） */
  const handlePaste = (e: React.ClipboardEvent) => {
    const limit = settings.pasteToTxt
    if (!limit || limit <= 0) return
    const text = e.clipboardData?.getData('text/plain') ?? ''
    if (text.trim().length < limit) return
    e.preventDefault()
    const att: Attachment = {
      id: uid(),
      name: `粘贴文本 ${text.length} 字.txt`,
      size: new Blob([text]).size,
      text: text.slice(0, 20000),
      truncated: text.length > 20000,
    }
    setAttachments(prev => [...prev, att].slice(0, 6))
  }

  const saveEditAtt = () => {
    if (!editAtt) return
    setAttachments(prev => prev.map(a => (
      a.id === editAtt.id
        ? { ...a, text: editAtt.draft, size: new Blob([editAtt.draft]).size }
        : a
    )))
    setEditAtt(null)
  }

  const setThinkingLevel = (level: ThinkingLevel) => {
    if (streaming) return
    update({ thinkingLevel: level })
    setThinkMenuOpen(false)
  }

  const levelLabel = officialDeepSeek
    ? (settings.thinkingLevel === 'off' ? '无' : '开')
    : (THINKING_LEVELS.find(l => l.value === settings.thinkingLevel)?.label ?? '无')
  const canSend = (!!input.trim() || attachments.length > 0) && !disabled && (!streaming || !!onSendWhileStreaming)

  return (
    <div className="chat-input-container" ref={containerRef}>
      <div className="chat-input-inner">
        <div className={'chat-input-wrapper' + (attachments.length > 0 ? ' has-attach' : '') + (quote ? ' has-quote' : '')}>
          {(attachments.length > 0 || parsingNames.length > 0) && (
            <div className="attach-row">
              {parsingNames.map(n => (
                <div key={'p-' + n} className="attach-chip parsing">
                  <span className="attach-file-icon"><IconFile size={13} /></span>
                  <span className="attach-name">{n}</span>
                  <span className="attach-badge">解析中…</span>
                </div>
              ))}
              {attachments.map(a => (
                <div
                  key={a.id}
                  className={'attach-chip' + (a.text !== undefined ? ' can-edit' : '') + (a.parseError ? ' attach-error' : '')}
                  title={a.parseError ?? (a.text !== undefined ? '点击查看/编辑文本' : undefined)}
                  onClick={a.text ? () => setEditAtt({ id: a.id, draft: a.text ?? '' }) : undefined}
                >
                  {a.dataUrl ? (
                    <img src={a.dataUrl} className="attach-thumb" alt={a.name} />
                  ) : (
                    <span className="attach-file-icon"><IconFile size={13} /></span>
                  )}
                  <span className="attach-name" title={a.name}>{a.name}</span>
                  {a.parseError && <span className="attach-badge error">{a.parseError}</span>}
                  {!a.parseError && a.truncated && <span className="attach-badge">已截取前 2 万字</span>}
                  <button
                    className="attach-remove"
                    onClick={(e) => { e.stopPropagation(); removeAttachment(a.id) }}
                    title="移除"
                    aria-label={`移除附件 ${a.name}`}
                  >
                    <IconClose size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {quote && (
            <div className="quote-chip-row">
              <span className="quote-chip">
                <IconQuote size={12} className="quote-chip-ico" />
                <span className="quote-chip-text">{quote.excerpt}</span>
                <button className="quote-chip-x" onClick={onClearQuote} title="取消引用">
                  <IconClose size={11} />
                </button>
              </span>
            </div>
          )}
          <div className="chat-input-row">
            <div className="attach-menu-wrap" ref={attachMenuRef}>
              <button
                className={'input-plus' + (attachMenuOpen ? ' open' : '')}
                onClick={() => !streaming && setAttachMenuOpen(v => !v)}
                disabled={streaming}
                title="添加图片或文件"
                aria-label="添加图片或文件"
              >
                <IconPlus size={18} />
              </button>
              {attachMenuOpen && (
                <div className="attach-menu">
                  <button
                    className="attach-menu-item"
                    onClick={() => { setAttachMenuOpen(false); if (nativePickFiles('image')) return; imageRef.current?.click() }}
                  >
                    <IconImage size={15} />
                    <span>图片</span>
                    <span className="attach-menu-hint">打开相册</span>
                  </button>
                  <button
                    className="attach-menu-item"
                    onClick={() => { setAttachMenuOpen(false); if (nativePickFiles('file')) return; fileRef.current?.click() }}
                  >
                    <IconFolder size={15} />
                    <span>文件</span>
                    <span className="attach-menu-hint">PDF / Excel / ZIP</span>
                  </button>
                </div>
              )}
            </div>
            <input
              ref={imageRef}
              type="file"
              multiple
              accept="image/*"
              className="visually-hidden"
              onChange={e => addFiles(e.target.files)}
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".pdf,.xlsx,.xls,.docx,.doc,.zip,.txt,.md,.markdown,.csv,.json,.log,text/*"
              className="visually-hidden"
              onChange={e => addFiles(e.target.files)}
              tabIndex={-1}
              aria-hidden="true"
            />
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder="发送消息"
              className="chat-textarea"
              rows={1}
              disabled={disabled}
            />
            {streaming && !(onSendWhileStreaming && (input.trim() || attachments.length > 0)) ? (
              <button className="send-btn stop" onClick={onStop} title="停止生成" aria-label="停止生成">
                <IconStop size={14} />
              </button>
            ) : (
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={!canSend}
                title={streaming ? '发送（当前回复生成中）' : '发送'}
                aria-label={streaming ? '发送（当前回复生成中）' : '发送'}
              >
                <IconSend size={15} />
              </button>
            )}
          </div>
        </div>
        <div className="composer-tools">
          {modelCanThink && (
            <div className="chip-wrap" ref={thinkRef}>
              <button
                className={`tool-chip${settings.thinkingLevel !== 'off' ? ' on' : ''}`}
                onClick={() => !streaming && setThinkMenuOpen(v => !v)}
                disabled={streaming}
                title="思考模式"
              >
                <IconSparkle size={13} />
                思考：{levelLabel}
              </button>
              {thinkMenuOpen && (
                <div className="chip-menu">
                  {thinkOptions.map(l => (
                    <button
                      key={l.value}
                      className={'chip-menu-item' + (settings.thinkingLevel === l.value ? ' current' : '')}
                      onClick={() => setThinkingLevel(l.value)}
                    >
                      <span>{l.label}</span>
                      {settings.thinkingLevel === l.value && <IconCheck size={13} />}
                    </button>
                  ))}
                  {thinkNote && <div className="chip-menu-hint">{thinkNote}</div>}
                </div>
              )}
            </div>
          )}
          <button
            className={`tool-chip${settings.webSearch ? ' on' : ''}`}
            onClick={() => !streaming && update({ webSearch: !settings.webSearch })}
            disabled={streaming}
            title="联网搜索"
          >
            <IconGlobe size={13} />
            联网搜索
          </button>
          <div className="chip-wrap" ref={modelRef}>
            <button
              className={`tool-chip${settings.profiles.length > 1 ? '' : ''}`}
              onClick={() => !streaming && setModelMenuOpen(v => !v)}
              disabled={streaming}
              title="切换模型配置"
            >
              <IconServer size={13} />
              <span className="chip-text">{activeProfile?.name ?? '默认'}</span>
            </button>
            {modelMenuOpen && (
              <div className="chip-menu profile-chip-menu">
                {settings.profiles.map(p => (
                  <button
                    key={p.id}
                    className={'chip-menu-item' + (p.id === settings.activeProfileId ? ' current' : '')}
                    onClick={() => {
                      if (streaming) return
                      setActiveProfile(p.id)
                      setModelMenuOpen(false)
                    }}
                  >
                    <span className="chip-menu-label">
                      <span className="chip-menu-name">{p.name}</span>
                      <small>{p.model}</small>
                    </span>
                    {p.id === settings.activeProfileId && <IconCheck size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {editAtt && createPortal(
        <div className="attach-editor-mask" onClick={() => setEditAtt(null)}>
          <div className="attach-editor" onClick={e => e.stopPropagation()}>
            <div className="attach-editor-head">
              <span>查看 / 编辑文本</span>
              <button className="ae-close" onClick={() => setEditAtt(null)} title="关闭">
                <IconClose size={14} />
              </button>
            </div>
            <textarea
              className="attach-editor-text"
              value={editAtt.draft}
              onChange={e => setEditAtt({ ...editAtt, draft: e.target.value })}
              spellCheck={false}
              autoFocus
            />
            <div className="attach-editor-actions">
              <span className="attach-editor-count">{editAtt.draft.length} 字</span>
              <button className="ae-btn" onClick={() => setEditAtt(null)}>取消</button>
              <button className="ae-btn primary" onClick={saveEditAtt}>保存</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
