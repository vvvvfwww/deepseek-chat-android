import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useChatStore, flushChatPersistNow } from './store/chat'
import { useSettingsStore } from './store/settings'
import { streamChat, isContextOverflow, resolveRequest } from './services/api'
import { takeTrace } from './services/trace'
import { Sider } from './components/Sider'
import { WhaleLogo } from './components/WhaleLogo'
import { SettingsPage } from './components/SettingsPage'
import { MessageItem } from './components/MessageItem'
import { ChatInput } from './components/ChatInput'
import { DialogHost } from './components/DialogHost'
import { IconMenu, IconPlus, IconGear, IconClose, IconTrash, IconSearch } from './components/icons'
import { confirmDialog } from './store/ui'
import { recordUsage, estTokens } from './store/usage'
import type { Attachment, Quote } from './types'

// 毛玻璃调参面板只在网页预览（地址带 ?tune=1）时按需加载，APK 里永远不会拉这个 chunk
const GlassTuner = lazy(() => import('./components/GlassTuner').then(m => ({ default: m.GlassTuner })))
const TUNE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('tune')

type LaunchVariant = 'conservative' | 'normal' | 'bold'
const LAUNCH_OPTIONS: { id: LaunchVariant; label: string; hint: string }[] = [
  { id: 'conservative', label: '保守', hint: '只衔接鲸鱼的位置、大小和颜色' },
  { id: 'normal', label: '正常', hint: '鲸鱼归位与标题、背景统一编排' },
  { id: 'bold', label: '激进', hint: '点阵聚合，再沿轻微弧线归位' },
]
// 原生壳（APK）里 MainActivity 会注入 window.DshNative。
// 预览条只属于网页版调试：即使壳里加载的地址被带上 ?launch=/?look=，
// 也绝不能在正式 App 里出现「启动 / 外观」这种开发用的开关。
const IS_NATIVE_SHELL = typeof window !== 'undefined' && !!(window as any).DshNative
const launchParam = typeof location !== 'undefined' && !IS_NATIVE_SHELL
  ? new URLSearchParams(location.search).get('launch')
  : null
const LAUNCH = LAUNCH_OPTIONS.find(option => option.id === launchParam)?.id

type LookVariant = 'paper' | 'graphite' | 'sage' | 'clay'
const LOOK_OPTIONS: { id: LookVariant; label: string; hint: string }[] = [
  { id: 'paper', label: '纸白', hint: '暖白纸面、墨色文字与细分隔线' },
  { id: 'graphite', label: '石墨', hint: '中性深灰、清晰边界与浅色主按钮' },
  { id: 'sage', label: '苔绿', hint: '低饱和灰绿与安静的分层表面' },
  { id: 'clay', label: '陶土', hint: '暖灰底色与克制的大地色强调' },
]
const lookParam = typeof location !== 'undefined' && !IS_NATIVE_SHELL
  ? new URLSearchParams(location.search).get('look')
  : null
const LOOK = LOOK_OPTIONS.find(option => option.id === lookParam)?.id

/**
 * 流式渲染降频：SSE 每个 token 直接 appendToMessage 会触发整条消息的
 * Markdown 重渲染。这里把增量攒在缓冲里，约 50ms 批量提交一次（结束/出错必须 flush）。
 */
function makeBufferedAppender(convId: string, msgId: string) {
  let buf = ''
  let rbuf = ''
  let timer: ReturnType<typeof setTimeout> | null = null
  const flush = () => {
    if (timer) { clearTimeout(timer); timer = null }
    const c = buf; const r = rbuf
    buf = ''; rbuf = ''
    const st = useChatStore.getState()
    if (r) st.appendReasoning(convId, msgId, r)
    if (c) st.appendToMessage(convId, msgId, c)
  }
  const schedule = () => {
    if (timer) return
    timer = setTimeout(flush, 50)
  }
  return {
    append: (t: string) => { buf += t; schedule() },
    appendReasoning: (t: string) => { rbuf += t; schedule() },
    flush,
  }
}

/** 把异常翻成人话：上下文超限单独给建议，其余走接口层已中文化的 message */
function describeError(err: any): string {
  const raw = String(err?.message || err || '未知错误')
  if (isContextOverflow(raw)) {
    return '这段对话已经超过模型上下文窗口，无法继续发送。可以删除前面的一些旧消息，或新建一个对话继续聊。'
  }
  return raw
}

/** 模型给对话起标题：小请求（非流式、关思考/联网），失败回退截断标题 */
async function generateTitle(userContent: string, convId: string, fallback: () => void) {
  const settings = useSettingsStore.getState().settings
  if (!settings.apiKey) { fallback(); return }
  try {
    const titleSettings = {
      ...settings,
      systemPrompt: '为对话起一个简短标题（不超过 20 字），直接输出标题本身，不要引号、句号或任何解释。',
      webSearch: false,
      thinkingLevel: 'off' as const,
      stream: false,
      maxTokens: 30,
      temperature: 0.3,
    }
    let title = ''
    await streamChat(
      titleSettings,
      [
        { id: 't1', role: 'user', content: userContent.slice(0, 1000), createdAt: Date.now() },
      ],
      {
        onDelta: (t) => { title += t },
      },
      new AbortController().signal
    )
    title = title.trim().replace(/^["“『「]+|["”』」]+$/g, '').slice(0, 30)
    if (title) useChatStore.getState().renameConversation(convId, title.replace(/\n/g, ' '))
    else fallback()
  } catch {
    fallback()
  }
}

export function App() {
  const {
    conversations, activeId, streamingIds, folders,
    setActive, startFresh, createConversation, addMessage,
    updateMessage, appendToMessage, appendReasoning, setStreaming, stopStream,
    renameConversation, branchConversation, deleteMessages,
    persistError,
  } = useChatStore()
  const { settings } = useSettingsStore()

  const [siderOpen, setSiderOpen] = useState(false)
  // 设置页关闭转场：先播滑出动画（160ms）再卸载
  const [settingsClosing, setSettingsClosing] = useState(false)
  const closeSettings = useCallback(() => {
    setSettingsClosing(true)
    setTimeout(() => { setSettingsOpen(false); setSettingsClosing(false) }, 160)
  }, [])
  const [dbg, setDbg] = useState(false)
  // 引用待发送的消息
  const [quote, setQuote] = useState<Quote | null>(null)
  // 多选删除
  const [selecting, setSelecting] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const tapRef = useRef({ n: 0, t: 0 })
  // 顶栏标题：双击回到底部（看历史时一键回到最新消息），连点 5 次仍开调试面板
  const lastTitleTapRef = useRef(0)
  const scrollToLatest = useCallback(() => {
    const el = containerRef.current
    scrollStickRef.current = true
    lastSelfScrollRef.current = performance.now()
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [])
  const tapDbg = () => {
    const now = Date.now()
    // 双击（350ms 内两次）→ 回到最新消息，不参与调试计数
    if (now - lastTitleTapRef.current < 350) {
      lastTitleTapRef.current = 0
      tapRef.current.n = 0
      scrollToLatest()
      return
    }
    lastTitleTapRef.current = now
    const st = tapRef.current
    st.n = now - st.t < 1500 ? st.n + 1 : 1
    st.t = now
    if (st.n >= 5) { st.n = 0; setDbg(v => !v) }
  }
  const [settingsOpen, setSettingsOpen] = useState(false)

  const welcomeRef = useRef<HTMLDivElement>(null)

  // 欢迎页居中：完全交给 CSS（justify-content: safe center，见 global.css .welcome），
  // 不用 JS 量高度算 padding——量高度依赖挂载时序/焦点状态/晚到的布局，
  // 在真机 WebView 上多次出现偏移量算不出（图标文字顶在最上方）的问题。

  // 软键盘：优先让系统自己调整布局（Android adjustResize / interactive-widget=resizes-content），
  // 这样输入框与输入法动画逐帧同源、天然贴合，无需任何 CSS 过渡；
  // 只有布局视口不变的平台（如 iOS Safari）才回落到 JS 跟随视觉视口高度。
  // useLayoutEffect：insets 在首帧绘制前应用，避免冷启动先画全屏再缩回去的跳动
  useLayoutEffect(() => {
    const vv = window.visualViewport
    const docEl = document.documentElement
    let layoutH = docEl.clientHeight
    let fullH = vv ? Math.round(vv.height) : window.innerHeight
    let raf = 0

    const syncKbd = (h: number) => {
      fullH = Math.max(fullH, h)
      docEl.classList.toggle('kbd-open', h < fullH - 80)
    }

    // 欢迎页上移量：随键盘升起从第一帧就连续上移（保持可用区里居中），
    // 同时保证内容永不被输入框遮住。只算位移，不做淡入/缩放等其他效果。
    // CSS 居中后，欢迎块随容器收缩（键盘弹出）自动重新居中，无需 JS 位移；
    // 这里只负责把可能残留的 lift 变量归零
    const syncWelcomeLift = () => {
      const el = welcomeRef.current
      if (!el) return
      if (el.style.getPropertyValue('--welcome-lift')) el.style.setProperty('--welcome-lift', '0px')
    }

    // APK（Android 11+）：原生每帧把输入法动画进度推过来。
    // 部分机型/输入法只推一次终值（表现为瞬间跳变），所以 JS 侧再加一层缓动：
    // 原生真的在逐帧推（事件间隔 <100ms）→ 直接贴合，零延迟；
    // 只有一次终值 → 用 240ms easeOutCubic 补齐，保证任何设备上都看得到滑动动画。
    let curH = -1
    let fromH = 0
    let toH = -1
    let tweenStart = 0
    let tweenRaf = 0
    let lastNative = 0
    const TWEEN_MS = 240
    const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3)
    const renderH = (h: number) => {
      docEl.style.setProperty('--app-h', Math.round(h) + 'px')
      syncKbd(Math.round(h))
      syncWelcomeLift()
    }
    const tickTween = (ts: number) => {
      const p = Math.min(1, (ts - tweenStart) / TWEEN_MS)
      curH = fromH + (toH - fromH) * easeOutCubic(p)
      renderH(curH)
      tweenRaf = p < 1 ? requestAnimationFrame(tickTween) : 0
    }
    // 统一的高度目标入口：流式原生帧直接贴合；单步终值用 240ms 缓动补齐
    const setHeightTarget = (h: number, fromNative: boolean) => {
      const now = performance.now()
      const streaming = fromNative && toH >= 0 && now - lastNative < 100
      if (fromNative) lastNative = now
      if (curH < 0 || streaming || h === toH) {
        curH = h; toH = h
        if (tweenRaf) { cancelAnimationFrame(tweenRaf); tweenRaf = 0 }
        renderH(h)
        return
      }
      if (tweenRaf) { cancelAnimationFrame(tweenRaf); tweenRaf = 0 }
      fromH = curH; toH = h; tweenStart = now
      tweenRaf = requestAnimationFrame(tickTween)
    }
    const applyInsets = (topPx: number, imePx: number, navPx: number) => {
      const dpr = window.devicePixelRatio || 1
      const top = Math.max(0, topPx) / dpr
      const bottom = Math.max(Math.max(0, imePx), Math.max(0, navPx)) / dpr
      const vh = window.innerHeight
      const h = Math.round(vh - bottom)
      // 诊断统计（点击鲸鱼 5 次可看）
      const w = window as unknown as Record<string, unknown>
      const st = (w.__insetsStats ??= { count: 0, last: '' }) as { count: number; last: string }
      st.count++
      st.last = `${topPx}/${imePx}/${navPx} @${Math.round(performance.now())}ms`
      docEl.classList.add('insets-native')
      docEl.style.setProperty('--bar-top', top + 'px')
      docEl.style.setProperty('--bar-bottom', bottom + 'px')
      setHeightTarget(h, true)
    }
    ;(window as unknown as { __insets?: typeof applyInsets }).__insets = applyInsets

    // APK 冷启动兜底：原生推送可能全部落在 JS 就绪之前，改为页面主动拉取。
    // DshNative.getInsets() 返回 "top,ime,nav"（物理像素），未就绪返回空串；轮询直到拿到为止。
    const native = (window as unknown as { DshNative?: { getInsets?: () => string } }).DshNative
    if (native && typeof native.getInsets === 'function') {
      const tryOnce = (): boolean => {
        let raw = ''
        try { raw = native.getInsets!() } catch { /* ignore */ }
        const parts = raw.split(',').map(Number)
        if (raw && parts.length === 3 && parts.every(Number.isFinite)) {
          applyInsets(parts[0], parts[1], parts[2])
          return true
        }
        return false
      }
      if (!tryOnce()) {
        // 极少数情况下首帧时 insets 还没就绪，再轮询兜底
        let tries = 0
        const pull = setInterval(() => {
          tries++
          if (tryOnce() || tries > 40) clearInterval(pull)
        }, 100)
      }
    }

    const onResize = () => {
      // 原生逐帧驱动时（insets-native），高度只由 __insets 决定，忽略视口事件
      if (docEl.classList.contains('insets-native')) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const lh = docEl.clientHeight
        const vh = vv ? Math.round(vv.height) : window.innerHeight
        if (lh !== layoutH) {
          // 布局视口随窗口变化：系统在驱动，交给它，且不能有任何过渡
          layoutH = lh
          docEl.classList.remove('vv-tracked')
          docEl.style.removeProperty('--app-h')
          docEl.classList.add('vv-native')
          syncKbd(vh)
          syncWelcomeLift()
        } else if (vv && vh !== layoutH) {
          // 仅视觉视口变化：由 JS 平滑跟随（同样补一层缓动，避免瞬间跳变）
          docEl.classList.remove('vv-native')
          docEl.classList.add('vv-tracked')
          setHeightTarget(vh, false)
        } else {
          // 首次挂载/高度未变：补一次初始状态（--welcome-lift 归零等）
          syncKbd(vh)
          syncWelcomeLift()
        }
      })
    }

    onResize()
    if (vv) {
      vv.addEventListener('resize', onResize)
      vv.addEventListener('scroll', onResize)
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      if (tweenRaf) cancelAnimationFrame(tweenRaf)
      if (vv) {
        vv.removeEventListener('resize', onResize)
        vv.removeEventListener('scroll', onResize)
      }
      window.removeEventListener('resize', onResize)
      delete (window as unknown as { __insets?: unknown }).__insets
    }
  }, [])

  // 系统返回键（APK WebView）两级返回：设置子页→设置首页→抽屉→退出
  useEffect(() => {
    ;(window as any).__androidBack = (): string => {
      const sub = (window as any).__dshSubBack
      if (typeof sub === 'function' && sub()) return '1'
      if (settingsOpen) { setSettingsOpen(false); return '1' }
      if (siderOpen) { setSiderOpen(false); return '1' }
      return '0'
    }
    return () => { delete (window as any).__androidBack }
  }, [settingsOpen, siderOpen])

  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 长会话分页渲染：先只渲染最近 PAGE_SIZE 条，翻到顶再逐步加载更早的
  const PAGE_SIZE = 60
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  // 记录「加载更早消息」前的滚动状态，渲染后把位置锚回去，避免跳底
  const loadMoreAnchorRef = useRef<{ top: number; height: number } | null>(null)
  // 切会话 / 消息变少时重置分页
  useEffect(() => { setVisibleCount(PAGE_SIZE) }, [activeId])
  // 加载更早消息后把滚动位置锚回去（否则列表一次性变长会跳到别处）
  useEffect(() => {
    const a = loadMoreAnchorRef.current
    const el = containerRef.current
    if (!a || !el) return
    loadMoreAnchorRef.current = null
    requestAnimationFrame(() => {
      el.scrollTop = a.top + (el.scrollHeight - a.height)
    })
  }, [visibleCount])

  const activeConv = conversations.find(c => c.id === activeId)
  const messages = activeConv?.messages ?? []

  // 会话内搜索（用户选的功能）：只在当前对话里找，命中消息滚动到中间并高亮
  const [findOpen, setFindOpen] = useState(false)
  const [findQuery, setFindQuery] = useState('')
  const [findIdx, setFindIdx] = useState(0)
  const findHits = useMemo(() => {
    const q = findQuery.trim().toLowerCase()
    if (!findOpen || !q) return [] as string[]
    return messages
      .filter(m => (m.content || '').toLowerCase().includes(q) || (m.reasoning || '').toLowerCase().includes(q))
      .map(m => m.id)
  }, [findOpen, findQuery, messages])
  const currentHitId = findHits.length ? findHits[Math.min(findIdx, findHits.length - 1)] : null
  // 换关键词回到第一条命中
  useEffect(() => { setFindIdx(0) }, [findQuery])
  // 关闭搜索时清空
  useEffect(() => {
    if (!findOpen) { setFindQuery(''); setFindIdx(0) }
  }, [findOpen])
  // 跳到命中：先把分页展开到能看见这条，再滚动到视口中间
  useEffect(() => {
    if (!findOpen || !currentHitId) return
    const pos = messages.findIndex(m => m.id === currentHitId)
    if (pos < 0) return
    const need = messages.length - pos
    setVisibleCount(v => (v >= need ? v : need))
    const timer = setTimeout(() => {
      const el = containerRef.current?.querySelector(`[data-mid="${currentHitId}"]`)
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 80)
    return () => clearTimeout(timer)
  }, [findOpen, currentHitId, messages])
  const stepFind = useCallback((dir: 1 | -1) => {
    setFindIdx(i => {
      const n = findHits.length
      if (!n) return 0
      return (i + dir + n) % n
    })
  }, [findHits.length])
  // 全选态：只在真正全选时为真（分页只影响渲染，选择集是全部消息）
  const allSelected = messages.length > 0 && selected.size === messages.length

  // 自动滚动到底：流式期间每个增量都会触发本 effect，如果用 smooth 滚动，
  // 每个字都重启一次动画、目标还在不停移动 → 页面上下抽搐。
  // 所以流式期间一律瞬时贴底；只有用户本来就在底部附近才贴（往上翻阅时不打扰）。
  const scrollStickRef = useRef(true)
  const scrollRafRef = useRef(0)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const lastSelfScrollRef = useRef(0)
  const doFollowRef = useRef<() => void>(() => {})
  // 定时吸底只在流式输出期间启用：空闲时它会把「往上翻历史」的滚动一路拽回底部，
  // 表现为手指拖动不跟手、页面卡住不动
  const streamingActive = !!activeId && !!streamingIds[activeId]
  const streamingRef = useRef(streamingActive)
  streamingRef.current = streamingActive

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    // 滞回判定：距底 >120px 视为翻阅历史（停止贴底），回到 <60px 才恢复贴底。
    // 用 scroll+wheel+touchmove 三种事件覆盖：scroll 负责惯性滚动后的状态更新，
    // wheel/touchmove 负责在拖动过程中即时脱离贴底。
    const gap = () => el.scrollHeight - el.scrollTop - el.clientHeight
    // 贴底判定只用「用户手势意图」解除，不用 scroll 事件的 gap 判断——
    // 程序化贴底后 scroll 事件是异步派发的，派发间隙新 token 可能已把内容撑高，
    // 那一刻 gap>120 会误判成用户翻阅 → 跟随中断（抽搐/停更的根源）。
    // 我们自己的贴底 scrollTo 产生的 scroll 事件是异步派发的，可能晚于用户的
    // wheel/touch 手势处理（把刚解除的贴底又设回去）。给自滚动打时间戳，
    // 80ms 内的 scroll 事件一律忽略，只认用户自己的滚动来恢复贴底。
    const lastSelfScroll = () => lastSelfScrollRef.current
    // 用户最后一次手势的时间：手势后 500ms 内不重新贴底，否则拖动刚有位移就被拽回
    let gestureAt = 0
    const release = () => {
      scrollStickRef.current = false
      gestureAt = performance.now()
    }
    const onScroll = () => {
      if (performance.now() - lastSelfScroll() < 80) return
      // 手指还在拖（touchmove 每帧刷新 gestureAt）时绝不重新贴底；
      // 手松开、滑到距底 24px 以内则视为回到最新消息，恢复贴底
      if (performance.now() - gestureAt < 120) return
      if (gap() < 24) scrollStickRef.current = true
    }
    // wheel：任何方向的用户滚动都算接管，向上翻历史尤其要立刻解除贴底
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0 && el.scrollTop > 0) release()
      else if (gap() > 60) release()
    }
    let lastTouchY = 0
    const onTouchStart = (e: TouchEvent) => {
      lastTouchY = e.touches[0]?.clientY ?? 0
      gestureAt = performance.now()
    }
    // 触屏：手指往下拖 = 内容上移 = 看历史，只要动了就解除贴底。
    // 旧逻辑只在「手指往上」或 gap>120 时解除，而定时吸底会不停把 gap 清零，
    // 导致永远解不掉 → 拖不动。
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0
      if (Math.abs(y - lastTouchY) > 3 && el.scrollTop > 0) release()
      else if (y > lastTouchY && el.scrollTop > 0) release()
      lastTouchY = y
    }
    // 手松开时已经滑到底部（距底 <24px）→ 恢复贴底，新内容继续跟随
    const onTouchEnd = () => {
      gestureAt = performance.now()
      if (gap() < 24) scrollStickRef.current = true
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: true })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    // 兜底跟随：流式期间每 200ms 吸一次底，吞掉 rAF 与布局更新的时序缝隙
    const doFollow = () => {
      lastSelfScrollRef.current = performance.now()
      el.scrollTo({ top: el.scrollHeight, behavior: 'auto' })
    }
    doFollowRef.current = doFollow
    const followTimer = setInterval(() => {
      // 只在流式输出时兜底吸底；空闲时绝不主动改 scrollTop（会与用户拖动抢滚动位置）
      if (scrollStickRef.current && streamingRef.current) doFollowRef.current()
    }, 200)
    ;(window as any).__scrollCleanup = () => clearInterval(followTimer)
    ;(window as any).__scrollDebug = () => ({ top: Math.round(el.scrollTop), h: Math.round(el.scrollHeight), ch: el.clientHeight, gap: Math.round(gap()), stick: scrollStickRef.current })
    return () => {
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      clearInterval(followTimer)
      delete (window as any).__scrollDebug
      delete (window as any).__scrollCleanup
    }
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el || !scrollStickRef.current) return
    cancelAnimationFrame(scrollRafRef.current)
    // 双 rAF：连续两帧都贴底，吞掉「rAF 读取布局后、绘制前又到新 token」的间隙
    scrollRafRef.current = requestAnimationFrame(() => {
      doFollowRef.current()
      scrollRafRef.current = requestAnimationFrame(() => {
        doFollowRef.current()
      })
    })
  }, [messages, activeId])

  useEffect(() => {
    const root = document.documentElement
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const theme = settings.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : settings.theme
      // ink 风格自带深色令牌，与「浅色主题」无关：状态栏图标 / colorScheme / 滚动条
      // 都要按实际渲染出来的深浅走，否则深色图标会画在近黑底色上（等于看不见）
      // 外观预览是固定、非持久化的主题，不读取也不覆盖用户保存的深浅色设置。
      const dark = LOOK ? LOOK === 'graphite' : (theme === 'dark' || settings.styleId === 'ink')
      root.setAttribute('data-theme', LOOK ? (dark ? 'dark' : 'light') : theme)
      root.style.colorScheme = dark ? 'dark' : 'light'
      root.setAttribute('data-style', LOOK ? 'minimal' : (settings.styleId || 'minimal'))
      // 四套新外观用实底和细边界，不沿用旧主题的毛玻璃染色。
      root.setAttribute('data-glass', LOOK ? 'off' : (settings.glass === false ? 'off' : 'on'))
      root.setAttribute('data-scheme', LOOK || settings.scheme || 'ink')
      // 正文字号与消息间距（用户选的功能）：只写 CSS 变量，样式表里统一消费
      root.style.setProperty('--msg-scale', String(settings.textScale ?? 1))
      root.style.setProperty(
        '--msg-density',
        settings.density === 'compact' ? '0.62' : settings.density === 'roomy' ? '1.45' : '1'
      )
      root.setAttribute('data-density', settings.density || 'normal')
      // APK 外壳（状态栏/导航栏）跟着应用内主题走，而不是只跟系统深浅色：
      // 否则系统浅色 + 应用深色时，顶部会出现一条浅色断层。
      try {
        const bg = getComputedStyle(root).getPropertyValue('--bg-base').trim()
        ;(window as any).DshNative?.setChrome?.(dark, bg)
      } catch { /* 网页版没有这个桥 */ }
    }
    apply()
    // 跟随系统时，系统切深浅色要立刻生效（原来只在设置项变化时才重算）
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [settings.theme, settings.scheme, settings.styleId, settings.glass, settings.textScale, settings.density])

  // 启动幕（index.html 内联的点阵小球）撤除：等两个 persist store 水合完、
  // 主题属性都挂上后再揭幕，避免露出「默认样式→用户样式」的闪变。
  useEffect(() => {
    let cancelled = false
    const reveal = () => {
      if (cancelled) return
      // 两帧：第一帧让 data-theme/--bg-base 生效，第二帧确保已绘制
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (cancelled) return
        const done = (window as any).__bootDone
        if (typeof done === 'function') done()
      }))
    }
    const ready = () =>
      useSettingsStore.persist.hasHydrated() && useChatStore.persist.hasHydrated()
    if (ready()) { reveal(); return () => { cancelled = true } }
    const unsubs = [
      useSettingsStore.persist.onFinishHydration(() => { if (ready()) reveal() }),
      useChatStore.persist.onFinishHydration(() => { if (ready()) reveal() }),
    ]
    return () => { cancelled = true; unsubs.forEach(u => u()) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 每次打开应用时自动开始新对话（可在使用设置中关闭）
  // 等两个 persist store 都水合完成后再读设置，避免拿到默认值
  useEffect(() => {
    let cancelled = false
    const finish = () => {
      if (cancelled) return
      if (useSettingsStore.getState().settings.newChatOnLaunch) startFresh()
    }
    const ready = () =>
      useSettingsStore.persist.hasHydrated() && useChatStore.persist.hasHydrated()
    if (ready()) {
      finish()
      return
    }
    const unsubs = [
      useSettingsStore.persist.onFinishHydration(() => { if (ready()) finish() }),
      useChatStore.persist.onFinishHydration(() => { if (ready()) finish() }),
    ]
    return () => { cancelled = true; unsubs.forEach(u => u()) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const ensureConversation = () => {
    if (activeId && activeConv) return activeId
    return createConversation()
  }

  // 流式中「排队/插话」待发送的消息：插话先打断，排队等当前回复结束；
  // 两者都由 handleSend 的 finally 统一取出继续发送（支持连续排多条）
  const pendingSendsRef = useRef<{ content: string; attachments?: Attachment[]; convId: string }[]>([])
  const handleSendRef = useRef<(content: string, attachments?: Attachment[], convId?: string) => Promise<void>>(async () => {})

  /** 异步动作统一兜底：任何漏网的 rejection 都变成可见错误，而不是 unhandled rejection。 */
  const guard = useCallback(
    <A extends any[]>(label: string, fn: (...args: A) => Promise<unknown> | unknown) =>
      (...args: A) => {
        try {
          const r = fn(...args)
          if (r && typeof (r as any).catch === 'function') {
            ;(r as any).catch((e: any) => {
              if (e?.name === 'AbortError') return
              console.error('[dsh] ' + label, e)
              setError(describeError(e))
            })
          }
        } catch (e: any) {
          if (e?.name === 'AbortError') return
          console.error('[dsh] ' + label, e)
          setError(describeError(e))
        }
      },
    []
  )

  /** 取出队列里的下一条排队消息接着发（所有 return 路径都要走到，否则队列永久卡死） */
  const drainPendingSend = () => {
    const pending = pendingSendsRef.current.shift()
    if (pending) setTimeout(() => void handleSendRef.current(pending.content, pending.attachments, pending.convId), 0)
  }

  const handleSend = async (content: string, attachments?: Attachment[], convIdOverride?: string) => {
    if (!settings.apiKey) {
      setError('请先在设置中配置 API Key')
      setSettingsOpen(true)
      // 排队中的后续消息不能因为这条发不出去就全部作废
      drainPendingSend()
      return
    }
    // 排队/插话的消息必须回到它自己所属的会话：不能重新读 activeId，
    // 否则用户在等回复期间切了会话，这条消息会落进另一个对话里。
    setError(null)
    const convId = convIdOverride ?? ensureConversation()
    // 图片 dataUrl 已在 ChatInput 写入 IndexedDB；store 里只留 id/image 标记，
    // 避免 base64 常驻内存与持久化（渲染时从 IDB 取回）
    const storedAtts = attachments?.map(a =>
      a.image && a.dataUrl ? { ...a, dataUrl: undefined } : a
    )
    const userMsgId = addMessage(convId, {
      role: 'user',
      content,
      attachments: storedAtts,
      quote: quote ?? undefined,
    })
    setQuote(null)
    const assistantMsgId = addMessage(convId, { role: 'assistant', content: '' })

    const controller = new AbortController()
    setStreaming(convId, true, controller)

    const conv = useChatStore.getState().getConversation(convId)
    if (!conv) {
      // 会话在排队期间被删掉了：清掉幽灵的「生成中」标记，并继续发后面的排队消息
      setStreaming(convId, false)
      drainPendingSend()
      return
    }

    const isFirst = conv.messages.filter(m => m.role === 'user').length === 1
    const usageStart = performance.now()
    const appender = makeBufferedAppender(convId, assistantMsgId)
    let settled = false
    const settleOnce = () => { if (settled) return false; settled = true; return true }

    try {
      await streamChat(
        settings,
        conv.messages.filter(m => m.id !== assistantMsgId),
        {
          onDelta: appender.append,
          onReasoning: appender.appendReasoning,
          onIncomplete: (full, reason) => {
            // 先把缓冲里剩下的增量落盘，再写提示——否则 flush 发生在 updateMessage
            // 之后，尾巴会追加到提示文字后面，把消息写坏。
            appender.flush()
            const cur = useChatStore.getState()
              .conversations.find(c => c.id === convId)?.messages.find(m => m.id === assistantMsgId)
            const body = cur?.content || full
            updateMessage(convId, assistantMsgId, {
              content: body + '\n\n> ⚠️ ' + reason + '，回复可能不完整。可长按这条消息选择「继续生成」。',
            })
          },
          onError: (err) => {
            // 流式过程中断：保留已收到的内容（原来会整条覆盖成「错误：xxx」，把回答抹掉）
            appender.flush()
            settleOnce()
            const friendlyOnError = describeError(err)
            setError(friendlyOnError)
            const cur = useChatStore.getState()
              .conversations.find(c => c.id === convId)?.messages.find(m => m.id === assistantMsgId)
            const body = cur?.content || ''
            updateMessage(convId, assistantMsgId, {
              content: body
                ? body + '\n\n> ⚠️ 连接中断（' + friendlyOnError + '），以上为已收到的部分内容。可长按这条消息选择「继续生成」。'
                : '错误：' + friendlyOnError,
            })
          },
        },
        controller.signal
      )
    } catch (err: any) {
      if (err?.name !== 'AbortError' && !controller.signal.aborted && !settled) {
        const friendly = describeError(err)
        setError(friendly)
        const cur = useChatStore.getState()
          .conversations.find(c => c.id === convId)?.messages.find(m => m.id === assistantMsgId)
        const body = cur?.content || ''
        updateMessage(convId, assistantMsgId, {
          content: body
            ? body + '\n\n> ⚠️ ' + friendly + '，以上为已收到的部分内容。可长按这条消息选择「继续生成」。'
            : '错误：' + friendly,
        })
      }
    } finally {
      appender.flush()
      setStreaming(convId, false)
      flushChatPersistNow()
      // 用量记账（本地、估算值）：失败绝不影响聊天主流程
      try {
        const finalConv = useChatStore.getState().conversations.find(c => c.id === convId)
        const answer = finalConv?.messages.find(m => m.id === assistantMsgId)
        const promptText = conv.messages
          .filter(m => m.id !== assistantMsgId)
          .map(m => m.content || '')
          .join('\n')
        const answerText = answer?.content || ''
        const tr = takeTrace()
        recordUsage({
          t: Date.now(),
          // 记实际发出去的模型（开思考时是 reasoner），否则统计里对不上
          model: tr?.model ?? resolveRequest(settings).model,
          pChars: promptText.length,
          cChars: answerText.length,
          pTok: estTokens(promptText),
          cTok: estTokens(answerText),
          ms: Math.round(performance.now() - usageStart),
          ok: answerText.length > 0 && !answerText.startsWith('错误：'),
          effort: tr?.effort ?? null,
          firstByteMs: tr?.firstByteMs ?? null,
          firstThinkMs: tr?.firstThinkMs ?? null,
          lastThinkMs: tr?.lastThinkMs ?? null,
          thinkChars: tr?.thinkChars ?? 0,
          contentChars: tr?.contentChars ?? 0,
          end: tr?.end ?? 'unknown',
        })
      } catch { /* ignore */ }
      // 排队/插话的消息：当前回复落定后接着发送（逐条）
      drainPendingSend()
    }

    if (isFirst && settings.autoTitle) {
      const updated = useChatStore.getState().getConversation(convId)
      const firstUser = updated?.messages.find(m => m.role === 'user')
      const fallbackTitle = () => {
        if (firstUser) renameConversation(convId, firstUser.content.slice(0, 30).replace(/\n/g, ' '))
      }
      if (firstUser) void generateTitle(firstUser.content, convId, fallbackTitle)
    }
  }
  handleSendRef.current = handleSend

  // 流式输出中发送：排队 = 等当前回复结束自动发；插话 = 先打断再立即发
  const handleSendDuringStream = useCallback((content: string, attachments?: Attachment[]): boolean => {
    const mode = useSettingsStore.getState().settings.streamSendMode
    if (mode === 'off') return false
    const st = useChatStore.getState()
    const convId = st.activeId
    if (!convId || !st.streamingIds[convId]) return false
    pendingSendsRef.current.push({ content, attachments, convId })
    if (mode === 'interject') st.stopStream(convId)
    return true
  }, [])

  // 消息操作回调用 getState 读取最新状态 + useCallback 固定引用，
  // 配合 MessageItem 的 memo：流式输出时只有正在变化的那条消息重渲染。
  const handleRegenerate = useCallback(async (messageId: string) => {
    setError(null)
    const st = useChatStore.getState()
    const conv = st.conversations.find(c => c.id === st.activeId)
    if (!conv || st.streamingIds[conv.id]) return
    const idx = conv.messages.findIndex(m => m.id === messageId)
    if (idx < 0) return
    if (conv.messages[idx].role !== 'assistant') return
    st.updateMessage(conv.id, messageId, { content: '', reasoning: undefined })
    const controller = new AbortController()
    st.setStreaming(conv.id, true, controller)
    const appender = makeBufferedAppender(conv.id, messageId)
    try {
      await streamChat(
        useSettingsStore.getState().settings,
        conv.messages.slice(0, idx),
        {
          onDelta: appender.append,
          onReasoning: appender.appendReasoning,
          onIncomplete: (full, reason) => {
            appender.flush()
            useChatStore.getState().updateMessage(conv.id, messageId, {
              content: full + '\n\n> ⚠️ ' + reason + '，回复可能不完整。',
            })
          },
        },
        controller.signal
      )
    } catch (err: any) {
      if (err?.name !== 'AbortError' && !controller.signal.aborted) {
        appender.flush()
        const msg = describeError(err)
        setError(msg)
        useChatStore.getState().updateMessage(conv.id, messageId, { content: '错误：' + msg })
      }
    } finally {
      appender.flush()
      useChatStore.getState().setStreaming(conv.id, false)
      flushChatPersistNow()
    }
  }, [])

  // 继续生成：最后一条 assistant 消息因停止/长度截断而不完整时，
  // 把它作为尾部 assistant 消息原样续写（API 侧继续补全）。
  const handleContinue = useCallback(async (messageId: string) => {
    setError(null)
    const st = useChatStore.getState()
    const conv = st.conversations.find(c => c.id === st.activeId)
    if (!conv || st.streamingIds[conv.id]) return
    const idx = conv.messages.findIndex(m => m.id === messageId)
    if (idx < 0) return
    const target = conv.messages[idx]
    if (target.role !== 'assistant' || !target.content) return
    const controller = new AbortController()
    st.setStreaming(conv.id, true, controller)
    const appender = makeBufferedAppender(conv.id, messageId)
    try {
      await streamChat(
        useSettingsStore.getState().settings,
        // 全量上文 + 半截的 assistant 消息作为尾巴，模型自然接续补写
        conv.messages.slice(0, idx + 1),
        {
          onDelta: appender.append,
          onReasoning: appender.appendReasoning,
        },
        controller.signal
      )
    } catch (err: any) {
      if (err?.name !== 'AbortError' && !controller.signal.aborted) {
        setError(describeError(err))
      }
    } finally {
      appender.flush()
      useChatStore.getState().setStreaming(conv.id, false)
      flushChatPersistNow()
    }
  }, [])

  // 从某条消息开分支：新会话带上截至该消息的全部上文
  const handleBranch = useCallback(async (messageId: string) => {
    const st = useChatStore.getState()
    const conv = st.conversations.find(c => c.id === st.activeId)
    if (!conv || st.streamingIds[conv.id]) return
    // 分支要把图片附件一并搬到新 id 下（异步读 IndexedDB），所以是 Promise
    const id = await st.branchConversation(conv.id, messageId)
    if (id) setSiderOpen(false)
  }, [])

  const handleEdit = useCallback(async (messageId: string, newContent: string) => {
    const st = useChatStore.getState()
    const conv = st.conversations.find(c => c.id === st.activeId)
    if (!conv || st.streamingIds[conv.id]) return
    const idx = conv.messages.findIndex(m => m.id === messageId)
    if (idx < 0) return
    st.updateMessage(conv.id, messageId, { content: newContent })
    const next = conv.messages[idx + 1]
    if (next?.role === 'assistant') {
      void handleRegenerate(next.id)
    }
  }, [handleRegenerate])

  const handleDeleteMessage = useCallback((messageId: string) => {
    const st = useChatStore.getState()
    const conv = st.conversations.find(c => c.id === st.activeId)
    if (!conv) return
    const idx = conv.messages.findIndex(m => m.id === messageId)
    if (idx < 0) return
    const target = conv.messages[idx]
    const next = conv.messages[idx + 1]
    const withReply = target.role === 'user' && next?.role === 'assistant'
    void (async () => {
      const ok = await confirmDialog({
        title: '删除消息',
        message: withReply ? '会同时删除这条消息和它的回复，不可恢复。' : '删除后不可恢复。',
        confirmText: '删除',
        danger: true,
      })
      if (!ok) return
      const cur = useChatStore.getState()
      // 流式中删除会让正在写入的流失去目标，先停流再删（原来静默 return，点了没反应）
      if (cur.streamingIds[conv.id]) cur.stopStream(conv.id)
      cur.deleteMessage(conv.id, messageId)
      if (withReply) cur.deleteMessage(conv.id, next.id)
    })()
  }, [])

  // ---------- 引用 ----------
  const handleQuote = useCallback((messageId: string) => {
    const st = useChatStore.getState()
    const conv = st.conversations.find(c => c.id === st.activeId)
    const msg = conv?.messages.find(m => m.id === messageId)
    if (!conv || !msg) return
    const raw = msg.content.trim()
    if (!raw) return
    const excerpt = raw.length > 500 ? raw.slice(0, 500) + '…' : raw
    setQuote({ msgId: msg.id, role: msg.role, excerpt: excerpt.replace(/\s+/g, ' ') })
  }, [])

  // ---------- 多选删除 ----------
  const handleStartSelect = useCallback((messageId: string) => {
    setSelecting(true)
    setSelected(new Set([messageId]))
  }, [])

  const handleToggleSelect = useCallback((messageId: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(messageId)) next.delete(messageId)
      else next.add(messageId)
      return next
    })
  }, [])

  const exitSelect = useCallback(() => {
    setSelecting(false)
    setSelected(new Set())
  }, [])

  /** 批量删除：勾中的用户消息会连带删掉紧跟其后的配对回复 */
  const handleDeleteSelected = useCallback(async () => {
    const st = useChatStore.getState()
    const conv = st.conversations.find(c => c.id === st.activeId)
    if (!conv || st.streamingIds[conv.id] || selected.size === 0) return
    const ok = await confirmDialog({
      title: `删除选中的 ${selected.size} 条消息`,
      message: '删除后无法恢复。勾选提问时会连带删除它后面的回复。',
      confirmText: '删除',
      danger: true,
    })
    if (!ok) return
    const ids = new Set(selected)
    for (let i = 0; i < conv.messages.length; i++) {
      const m = conv.messages[i]
      if (ids.has(m.id) && m.role === 'user') {
        const next = conv.messages[i + 1]
        if (next?.role === 'assistant') ids.add(next.id)
      }
    }
    deleteMessages(conv.id, [...ids])
    exitSelect()
  }, [selected, deleteMessages, exitSelect])

  /**
   * guard('x', fn) 每次渲染都会返回一个新函数 → 传给 memo(MessageItem) 会击穿记忆化，
   * 流式时整个列表每帧全量重渲染。这里只算一次，稳定引用。
   */
  const guarded = useMemo(
    () => ({
      regenerate: guard('regenerate', handleRegenerate),
      continue: guard('continue', handleContinue),
      edit: guard('edit', handleEdit),
      del: guard('delete', handleDeleteMessage),
      branch: guard('branch', handleBranch),
    }),
    [guard, handleRegenerate, handleContinue, handleEdit, handleDeleteMessage, handleBranch],
  )

  // ---------- 打印 / 导出 PDF：展开分页与折叠块（否则只打印已渲染的那页） ----------
  useEffect(() => {
    const onPrepare = () => {
      setVisibleCount(Number.MAX_SAFE_INTEGER)
      document.documentElement.classList.add('printing')
      // 思考过程等 <details> 默认折叠，打印时全部展开
      requestAnimationFrame(() => {
        document.querySelectorAll('details').forEach(d => { (d as HTMLDetailsElement).open = true })
      })
      const cleanup = () => {
        document.documentElement.classList.remove('printing')
        window.removeEventListener('afterprint', cleanup)
      }
      window.addEventListener('afterprint', cleanup)
      // 不触发 afterprint 时的兜底（原生打印面板是系统弹窗，超时就收敛）
      setTimeout(cleanup, 3000)
    }
    window.addEventListener('dsh:print-prepare', onPrepare)
    return () => window.removeEventListener('dsh:print-prepare', onPrepare)
  }, [])

  // ---------- 跳转到消息（搜索结果 / 引用条） ----------
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const jumpToMessage = useCallback((msgId: string) => {
    scrollStickRef.current = false
    // 分页渲染下目标消息可能还没渲染：先把分页放开到全部再定位
    if (!document.querySelector(`[data-mid="${msgId}"]`)) {
      setVisibleCount(Number.MAX_SAFE_INTEGER)
    }
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-mid="${msgId}"]`) as HTMLElement | null
      if (!el) return
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el.classList.add('msg-flash')
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
      flashTimerRef.current = setTimeout(() => el.classList.remove('msg-flash'), 1400)
    })
  }, [])

  /** 从侧栏搜索结果跳转：切会话 → 关抽屉 → 滚到那条消息 */
  const jumpFromSider = useCallback((convId: string, msgId: string) => {
    setActive(convId)
    setSiderOpen(false)
    // 等消息列表渲染完成后再定位
    setTimeout(() => jumpToMessage(msgId), 120)
  }, [setActive, jumpToMessage])

  return (
    <div className="app">
      <DialogHost />
      <Sider
        open={siderOpen}
        onClose={() => setSiderOpen(false)}
        onOpenSettings={() => { setSiderOpen(false); setSettingsOpen(true) }}
        onJumpToMessage={jumpFromSider}
      />
      {dbg && <DebugPanel />}
      {TUNE && <Suspense fallback={null}><GlassTuner /></Suspense>}
      {(LAUNCH || LOOK) && <PreviewDock inSettings={settingsOpen} />}
      {settingsOpen ? (
        <div className={'settings-transition' + (settingsClosing ? ' closing' : '')}>
          <SettingsPage onClose={closeSettings} />
        </div>
      ) : (
      <main className="main">
        {selecting ? (
          <header className="topbar select-topbar">
            <button className="icon-btn" onClick={exitSelect} title="取消">
              <IconClose size={18} />
            </button>
            <div className="topbar-title">已选 {selected.size} 条</div>
            <button
              className="select-all-btn"
              onClick={() => setSelected(allSelected ? new Set<string>() : new Set(messages.map(m => m.id)))}
              disabled={messages.length === 0}
            >
              {allSelected ? '取消全选' : '全选'}
            </button>
            <button
              className="select-del-btn"
              onClick={handleDeleteSelected}
              disabled={selected.size === 0}
            >
              <IconTrash size={15} />
              删除
            </button>
          </header>
        ) : (
        <header className="topbar">
          <button className="icon-btn" onClick={() => setSiderOpen(true)} title="历史对话">
            <IconMenu size={18} />
          </button>
          <div className="topbar-title" onClick={tapDbg}>{activeConv?.title ?? 'DeepSeek'}</div>
          {messages.length > 0 && (
            <button
              className={'icon-btn' + (findOpen ? ' on' : '')}
              onClick={() => setFindOpen(o => !o)}
              title="在当前对话中搜索"
              aria-pressed={findOpen}
            >
              <IconSearch size={18} />
            </button>
          )}
          <button className="icon-btn" onClick={() => createConversation()} title="新对话">
            <IconPlus size={18} />
          </button>
        </header>
        )}

        {findOpen && (
          <div className="find-bar">
            <input
              className="find-input"
              autoFocus
              value={findQuery}
              placeholder="在当前对话中搜索"
              aria-label="在当前对话中搜索"
              onChange={e => setFindQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') { e.preventDefault(); stepFind(e.shiftKey ? -1 : 1) }
                else if (e.key === 'Escape') { e.preventDefault(); setFindOpen(false) }
              }}
            />
            <span className="find-count" aria-live="polite">
              {findQuery.trim() ? (findHits.length ? `${Math.min(findIdx + 1, findHits.length)}/${findHits.length}` : '0/0') : ''}
            </span>
            <button className="find-btn" onClick={() => stepFind(-1)} disabled={!findHits.length} aria-label="上一个">↑</button>
            <button className="find-btn" onClick={() => stepFind(1)} disabled={!findHits.length} aria-label="下一个">↓</button>
            <button className="find-btn" onClick={() => setFindOpen(false)} aria-label="关闭搜索">✕</button>
          </div>
        )}

        <div className="messages-container" ref={containerRef}>
          {(messages.length === 0 || LAUNCH) ? (
            <div className="welcome" ref={welcomeRef}>
              <div className="welcome-logo" onClick={tapDbg}><WhaleLogo size={84} /></div>
              <h1>今天想聊点什么？</h1>
              <p className="welcome-sub">问我任何问题，或者把文字丢给我整理</p>
              {!settings.apiKey && (
                <button className="setup-btn" onClick={() => setSettingsOpen(true)}>
                  <IconGear size={15} />
                  配置 API Key 开始使用
                </button>
              )}
            </div>
          ) : (
            <div
              className={'messages-list' + (messages.length > 30 ? ' long' : '')}
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="对话消息"
              /* 流式时每个字符都会触发播报，屏读器会被刷屏：生成期间标 busy，播报暂停 */
              aria-busy={!!activeId && !!streamingIds[activeId]}
            >
              {visibleCount < messages.length && (
                <button
                  className="load-earlier-btn"
                  onClick={() => {
                    const el = containerRef.current
                    if (el) loadMoreAnchorRef.current = { top: el.scrollTop, height: el.scrollHeight }
                    setVisibleCount(v => v + PAGE_SIZE)
                  }}
                >
                  加载更早的消息（还有 {messages.length - visibleCount} 条）
                </button>
              )}
              {messages.slice(Math.max(0, messages.length - visibleCount)).map((msg, i) => (
                <MessageItem
                  key={msg.id}
                  message={msg}
                  isLast={i === Math.min(visibleCount, messages.length) - 1}
                  findState={
                    findOpen && findQuery.trim() && findHits.includes(msg.id)
                      ? msg.id === currentHitId ? 'active' : 'hit'
                      : undefined
                  }
                  streaming={!!activeId && !!streamingIds[activeId] && i === Math.min(visibleCount, messages.length) - 1 && msg.role === 'assistant'}
                  onRegenerate={msg.role === 'assistant' ? guarded.regenerate : undefined}
                  onContinue={msg.role === 'assistant' ? guarded.continue : undefined}
                  onEdit={msg.role === 'user' ? guarded.edit : undefined}
                  onDelete={guarded.del}
                  onBranch={msg.role === 'assistant' ? guarded.branch : undefined}
                  onQuote={handleQuote}
                  onJumpTo={jumpToMessage}
                  onStartSelect={handleStartSelect}
                  selecting={selecting}
                  selected={selected.has(msg.id)}
                  onToggleSelect={handleToggleSelect}
                />
              ))}
            </div>
          )}
          {error && (
            <div className="error-banner" role="alert" aria-live="assertive">{error}</div>
          )}
          {persistError && (
            <div className="error-banner persist-banner" role="alert">
              <span>本地存储已满，新对话可能存不下来。</span>
              <button onClick={() => setSettingsOpen(true)}>去导出备份</button>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <ChatInput
          onSend={guard('send', handleSend)}
          onSendWhileStreaming={handleSendDuringStream}
          onStop={() => stopStream(activeId ?? undefined)}
          streaming={!!activeId && !!streamingIds[activeId]}
          disabled={false}
          quote={quote}
          onClearQuote={() => setQuote(null)}
          draftKey={activeId ?? '__new__'}
        />
      </main>
      )}
    </div>
  )
}

function PreviewDock({ inSettings }: { inSettings: boolean }) {
  return (
    <div className={`preview-dock${inSettings ? ' is-settings' : ''}`}>
      {LAUNCH && <LaunchPreviewBar current={LAUNCH} />}
      {LOOK && <AppearancePreviewBar current={LOOK} />}
    </div>
  )
}

function LaunchPreviewBar({ current }: { current: LaunchVariant }) {
  const open = (variant: LaunchVariant) => {
    const url = new URL(location.href)
    url.searchParams.set('launch', variant)
    url.searchParams.delete('hold')
    url.searchParams.delete('t')
    location.assign(url)
  }
  return (
    <nav className="launch-preview-bar" aria-label="启动过渡方案预览">
      <span className="launch-preview-label">启动</span>
      <div className="launch-preview-options">
        {LAUNCH_OPTIONS.map(option => (
          <button
            key={option.id}
            type="button"
            className={option.id === current ? 'on' : ''}
            aria-current={option.id === current ? 'page' : undefined}
            title={option.hint}
            onClick={() => open(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="launch-preview-replay"
        title="重新播放当前方案"
        aria-label="重新播放当前方案"
        onClick={() => location.reload()}
      >
        ↻
      </button>
    </nav>
  )
}

function AppearancePreviewBar({ current }: { current: LookVariant }) {
  const open = (look: LookVariant) => {
    const url = new URL(location.href)
    url.searchParams.set('look', look)
    url.searchParams.delete('hold')
    url.searchParams.delete('t')
    location.assign(url)
  }
  return (
    <nav className="launch-preview-bar appearance-preview-bar" aria-label="主题外观方案预览">
      <span className="launch-preview-label">外观</span>
      <div className="launch-preview-options">
        {LOOK_OPTIONS.map(option => (
          <button
            key={option.id}
            type="button"
            className={option.id === current ? 'on' : ''}
            aria-current={option.id === current ? 'page' : undefined}
            title={option.hint}
            onClick={() => open(option.id)}
          >
            <span className={`look-swatch ${option.id}`} aria-hidden="true" />
            {option.label}
          </button>
        ))}
      </div>
    </nav>
  )
}

function DebugPanel() {
  const [info, setInfo] = useState('')
  useEffect(() => {
    const tick = () => {
      const d = document.documentElement
      const cs = getComputedStyle(d)
      const tb = document.querySelector('.topbar')?.getBoundingClientRect()
      const cm = document.querySelector('.chat-input-container')?.getBoundingClientRect()
      const vv = window.visualViewport
      const st = (window as unknown as Record<string, unknown>).__insetsStats as
        { count: number; last: string } | undefined
      setInfo([
        `classes: ${d.className || '(none)'}`,
        `app-h: ${cs.getPropertyValue('--app-h').trim() || '-'}  bar-top: ${cs.getPropertyValue('--bar-top').trim() || '-'}`,
        `composer-h: ${cs.getPropertyValue('--composer-h').trim() || '-'}  lift: ${cs.getPropertyValue('--welcome-lift').trim() || '-'}`,
        `inner: ${window.innerWidth}x${window.innerHeight}  doc: ${d.clientWidth}x${d.clientHeight}`,
        `vv: ${vv ? Math.round(vv.height) + '@' + Math.round(vv.offsetTop) : 'none'}`,
        `scroll: winY=${Math.round(window.scrollY)} mcY=${Math.round(document.querySelector('.messages-container')?.scrollTop || 0)}`,
        `topbar: ${tb ? Math.round(tb.top) + ',' + Math.round(tb.height) : 'MISSING'}`,
        `composer: ${cm ? Math.round(cm.top) + '~' + Math.round(cm.bottom) : 'MISSING'}`,
        `insets calls: ${st ? st.count + '  last ' + st.last : '0'}`,
        `build: 1.3.7  native bridge: ${(window as unknown as Record<string, unknown>).DshNative ? 'yes' : 'no'}`,
      ].join('\n'))
    }
    tick()
    const id = setInterval(tick, 300)
    return () => clearInterval(id)
  }, [])
  return (
    <pre
      className="dbg-panel"
      onClick={() => navigator.clipboard?.writeText(info).catch(() => {})}
    >{info}</pre>
  )
}
