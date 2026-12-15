import { useState, useEffect, useRef, useMemo, lazy, Suspense, memo } from 'react'
import { createPortal } from 'react-dom'
import {
  IconCopy, IconCheck, IconEdit, IconTrash, IconRefresh, IconFile, IconBranch, IconContinue, IconQuote, IconCheckSquare,
} from './icons'
import { ThinkingOrb } from 'thinking-orbs'
import { useSettingsStore } from '../store/settings'
import { getAttachmentObjectUrl, dataUrlToObjectUrl } from '../services/attStore'
import { copyText } from '../services/clipboard'
import { toast } from '../store/ui'
import type { ChatMessage } from '../types'

// markdown/katex/highlight 渲染栈懒加载：首屏不拉这 600KB，第一条回复时才加载
const Markdown = lazy(() => import('./Markdown'))

interface Props {
  message: ChatMessage
  onRegenerate?: (id: string) => void
  onEdit?: (id: string, content: string) => void
  onDelete?: (id: string) => void
  onBranch?: (id: string) => void
  onContinue?: (id: string) => void
  /** 引用这条消息 */
  onQuote?: (id: string) => void
  /** 进入多选模式并选中这条 */
  onStartSelect?: (id: string) => void
  /** 跳转到被引用的原消息 */
  onJumpTo?: (id: string) => void
  /** 多选模式 */
  selecting?: boolean
  selected?: boolean
  onToggleSelect?: (id: string) => void
  isLast?: boolean
  streaming?: boolean
  /** 会话内搜索：hit=命中 / active=当前命中 */
  findState?: 'hit' | 'active'
}

/** 长按判定：450ms 内不移动超过 10px */
const LONG_PRESS_MS = 450
const MOVE_TOLERANCE = 10

export const MessageItem = memo(function MessageItem({
  message, onRegenerate, onEdit, onDelete, onBranch, onContinue, onQuote, onStartSelect, onJumpTo,
  selecting, selected, onToggleSelect, isLast, streaming, findState,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  // 加载动画：设置里选的动画 / 尺寸 / 速度，改完即时生效
  const loaderState = useSettingsStore(s => s.settings.loaderState)
  const loaderSize = useSettingsStore(s => s.settings.loaderSize)
  const loaderSpeed = useSettingsStore(s => s.settings.loaderSpeed)
  const themeMode = useSettingsStore(s => s.settings.theme)
  const styleId = useSettingsStore(s => s.settings.styleId)
  const orbTheme = useMemo<'light' | 'dark'>(() => {
    if (styleId === 'ink' || themeMode === 'dark') return 'dark'
    if (themeMode === 'light') return 'light'
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark' : 'light'
  }, [themeMode, styleId])
  const [editContent, setEditContent] = useState(message.content)
  const [copied, setCopied] = useState(false)
  // 流式实时 Markdown：每 350ms 把已到内容喂给 Markdown 一次（带 fast 降级），
  // 表格/标题/加粗边流边渲染，不用等全部输出完。
  const [mdLive, setMdLive] = useState('')
  const mdRenderAt = useRef(0)
  const mdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (!streaming) return
    const now = Date.now()
    const since = now - mdRenderAt.current
    if (since >= 350) {
      mdRenderAt.current = now
      setMdLive(message.content)
    } else if (mdTimer.current == null) {
      mdTimer.current = setTimeout(() => {
        mdTimer.current = null
        mdRenderAt.current = Date.now()
        setMdLive(message.content)
      }, 350 - since)
    }
  }, [message.content, streaming])
  useEffect(() => () => { if (mdTimer.current) clearTimeout(mdTimer.current) }, [])
  // 等待计时：超过 10 秒还没收到正文就显示已等待秒数，卡住时不再「毫无反应」
  const [waitSec, setWaitSec] = useState(0)
  useEffect(() => {
    if (!streaming || message.content) return
    setWaitSec(0)
    const t = setInterval(() => setWaitSec(v => v + 1), 1000)
    return () => clearInterval(t)
  }, [streaming, message.content])
  // 图片附件：持久化时只留 id，渲染前从 IndexedDB 取回并转成 blob: URL
  // （blob URL 比 data URL 省内存，卸载时统一 revoke）
  const [attUrls, setAttUrls] = useState<Record<string, string>>({})
  const objectUrlsRef = useRef<string[]>([])
  const [preview, setPreview] = useState<string | null>(null)

  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pressStart = useRef({ x: 0, y: 0 })
  const longPressed = useRef(false)

  useEffect(() => {
    let alive = true
    const atts = message.attachments ?? []
    const need = atts.filter(a => a.image && !attUrls[a.id])
    if (need.length === 0) return
    void (async () => {
      const add: Record<string, string> = {}
      for (const a of need) {
        let url = a.dataUrl ? dataUrlToObjectUrl(a.dataUrl) : null
        if (!url) url = await getAttachmentObjectUrl(a.id)
        if (!alive) { if (url) URL.revokeObjectURL(url); return }
        if (url) { add[a.id] = url; objectUrlsRef.current.push(url) }
      }
      if (Object.keys(add).length) setAttUrls(prev => ({ ...prev, ...add }))
    })()
    return () => { alive = false }
  }, [message.attachments, attUrls])

  // 组件卸载时释放所有 blob URL
  useEffect(() => {
    const created = objectUrlsRef.current
    return () => { for (const u of created) URL.revokeObjectURL(u) }
  }, [])

  const cancelPress = () => {
    if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null }
  }

  /** 触屏/鼠标长按：打开操作菜单（多选模式下不弹） */
  const onPointerDown = (e: React.PointerEvent) => {
    if (selecting || editing) return
    longPressed.current = false
    pressStart.current = { x: e.clientX, y: e.clientY }
    cancelPress()
    pressTimer.current = setTimeout(() => {
      longPressed.current = true
      setSheetOpen(true)
      if (navigator.vibrate) navigator.vibrate(12)
    }, LONG_PRESS_MS)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pressTimer.current) return
    const dx = Math.abs(e.clientX - pressStart.current.x)
    const dy = Math.abs(e.clientY - pressStart.current.y)
    if (dx > MOVE_TOLERANCE || dy > MOVE_TOLERANCE) cancelPress()
  }
  const onPointerUp = () => cancelPress()

  const attachUrl = (a: { id: string; dataUrl?: string; image?: boolean }) => attUrls[a.id]

  const handleCopy = async () => {
    const ok = await copyText(message.content)
    if (!ok) { toast('复制失败，请长按选择文本手动复制', 'error'); return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // 编辑态进入时用当前内容（消息可能在流式/重新生成后变化，初值会过期）
  useEffect(() => { if (!editing) setEditContent(message.content) }, [message.content, editing])

  const handleEditSave = () => {
    onEdit?.(message.id, editContent)
    setEditing(false)
  }

  /** 多选模式下点任意位置 = 勾选 */
  const handleBubbleClick = () => {
    if (!selecting) return
    onToggleSelect?.(message.id)
  }

  const userActions = () => (
    <>
      <button
        onClick={() => { setEditContent(message.content); setEditing(true) }}
        title="编辑" aria-label="编辑"
      ><IconEdit size={14} /></button>
      <button onClick={handleCopy} title={copied ? '已复制' : '复制'} aria-label="复制">
        {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
      </button>
      {onQuote && (
        <button onClick={() => onQuote(message.id)} title="引用这条提问" aria-label="引用">
          <IconQuote size={14} />
        </button>
      )}
      {onDelete && <button onClick={() => onDelete(message.id)} title="删除" aria-label="删除"><IconTrash size={14} /></button>}
    </>
  )

  // 分支/导入后引用的原消息可能不在本会话里（msgId 为空），这时不能渲染成可按的按钮，
  // 否则点了没反应。降级成纯文本。
  const quoteTarget = message.quote?.msgId || ''
  const quoteBanner = message.quote ? (
    quoteTarget ? (
      <button
        type="button"
        className="quote-banner"
        onClick={() => onJumpTo?.(quoteTarget)}
        title="跳转到原消息"
      >
        <span className="quote-bar" />
        <span className="quote-text">{message.quote.excerpt}</span>
      </button>
    ) : (
      <div className="quote-banner">
        <span className="quote-bar" />
        <span className="quote-text">{message.quote.excerpt}</span>
      </div>
    )
  ) : null

  /** 长按操作菜单 */
  const sheet = sheetOpen ? createPortal(
    <div className="action-sheet-mask" onClick={() => setSheetOpen(false)}>
      <div className="action-sheet" onClick={e => e.stopPropagation()}>
        <div className="action-sheet-title">{message.role === 'user' ? '我的提问' : 'AI 回复'}</div>
        <button className="action-sheet-item" onClick={() => { setSheetOpen(false); void handleCopy() }}>
          <IconCopy size={16} /><span>复制</span>
        </button>
        {onQuote && (
          <button className="action-sheet-item" onClick={() => { setSheetOpen(false); onQuote(message.id) }}>
            <IconQuote size={16} /><span>引用</span>
          </button>
        )}
        {onStartSelect && (
          <button className="action-sheet-item" onClick={() => { setSheetOpen(false); onStartSelect(message.id) }}>
            <IconCheckSquare size={16} /><span>多选</span>
          </button>
        )}
        {message.role === 'user' && onEdit && (
          <button className="action-sheet-item" onClick={() => { setSheetOpen(false); setEditing(true) }}>
            <IconEdit size={16} /><span>编辑</span>
          </button>
        )}
        {message.role === 'assistant' && onBranch && (
          <button className="action-sheet-item" onClick={() => { setSheetOpen(false); onBranch(message.id) }}>
            <IconBranch size={16} /><span>开新分支</span>
          </button>
        )}
        {onDelete && (
          <button className="action-sheet-item danger" onClick={() => { setSheetOpen(false); onDelete(message.id) }}>
            <IconTrash size={16} /><span>删除</span>
          </button>
        )}
        <button className="action-sheet-cancel" onClick={() => setSheetOpen(false)}>取消</button>
      </div>
    </div>,
    document.body
  ) : null

  if (message.role === 'user') {
    return (
      <div
        className={'message message-user' + (selecting ? ' selecting' : '') + (selected ? ' selected' : '') + (findState ? ' find-' + findState : '')}
        data-mid={message.id}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={handleBubbleClick}
      >
        {selecting && (
          <span className={'msg-check' + (selected ? ' on' : '')}>{selected ? <IconCheck size={12} /> : null}</span>
        )}
        <div className="message-content user-bubble">
          {quoteBanner}
          {(message.attachments?.length ?? 0) > 0 && (
            <div className="msg-attachments">
              {message.attachments!.map(a => {
                const url = attachUrl(a)
                return url ? (
                  <button
                    key={a.id}
                    type="button"
                    className="msg-attach-img-wrap"
                    onClick={(e) => { e.stopPropagation(); setPreview(url) }}
                    title="查看大图"
                  >
                    <img src={url} className="msg-attach-img" alt={a.name} loading="lazy" decoding="async" />
                  </button>
                ) : (
                  <span key={a.id} className="msg-attach-file">
                    <IconFile size={12} />
                    {a.name}
                  </span>
                )
              })}
            </div>
          )}
          {editing ? (
            <div className="edit-area" onClick={e => e.stopPropagation()}>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="edit-textarea"
                autoFocus
              />
              <div className="edit-actions">
                <button onClick={() => setEditing(false)}>取消</button>
                <button className="primary" onClick={handleEditSave}>保存并重新生成</button>
              </div>
            </div>
          ) : (
            message.content ? <div className="user-text">{message.content}</div> : null
          )}
        </div>
        {preview && createPortal(
          <div className="img-viewer-mask" onClick={() => setPreview(null)}>
            <img className="img-viewer-img" src={preview} alt="" onClick={e => e.stopPropagation()} />
          </div>,
          document.body,
        )}
        {!editing && !selecting && (
          <div className="message-actions">{userActions()}</div>
        )}
        {sheet}
      </div>
    )
  }

  return (
    <div
      className={'message message-assistant' + (selecting ? ' selecting' : '') + (selected ? ' selected' : '') + (findState ? ' find-' + findState : '')}
      data-mid={message.id}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={handleBubbleClick}
    >
      {selecting && (
        <span className={'msg-check' + (selected ? ' on' : '')}>{selected ? <IconCheck size={12} /> : null}</span>
      )}
      {quoteBanner}
      {message.reasoning && (
        <details className="reasoning-block">
          <summary>
            <span className="chev">▶</span>
            思考过程
          </summary>
          <div className="reasoning-content">
            {/* 思考过程同样支持 Markdown（模型常在其中写公式/代码/列表） */}
            <Suspense fallback={<div className="md-loading" />}>
              {streaming ? (
                <div className="markdown-body md-plain">{message.reasoning}</div>
              ) : (
                <Markdown content={message.reasoning} />
              )}
            </Suspense>
          </div>
        </details>
      )}
      {(message.attachments?.length ?? 0) > 0 && (
            <div className="msg-attachments">
              {message.attachments!.map(a => {
                const url = attachUrl(a)
                return url ? (
                  <button
                    key={a.id}
                    type="button"
                    className="msg-attach-img-wrap"
                    onClick={(e) => { e.stopPropagation(); setPreview(url) }}
                    title="查看大图"
                  >
                    <img src={url} className="msg-attach-img" alt={a.name} loading="lazy" decoding="async" />
                  </button>
                ) : (
                  <span key={a.id} className="msg-attach-file">
                    <IconFile size={12} />
                    {a.name}
                  </span>
                )
              })}
            </div>
          )}
      <div className={"message-content" + (streaming && message.content ? " streaming" : "")}>
        {message.content ? (
          <Suspense fallback={<div className="md-loading" />}>
            {/* 流式期间同样跑 Markdown（fast 降级：跳过 KaTeX 和代码高亮），
                但渲染节流到 350ms 一次：既不是纯文本（表格/标题/加重要实时可见），
                也不会 50ms 全量重 parse 把主线程占满。 */}
            {streaming ? (
              <Markdown content={mdLive} fast />
            ) : (
              <Markdown content={message.content} />
            )}
          </Suspense>
        ) : streaming ? (
          <div className="thinking-indicator">
            <ThinkingOrb state={loaderState} size={loaderSize} theme={orbTheme} speed={loaderSpeed} />
            <span>
              思考中…
              {waitSec >= 10 && <span className="wait-hint">（已等待 {waitSec} 秒，可点停止按钮中断）</span>}
            </span>
          </div>
        ) : (
          <span className="stopped-hint">已停止生成</span>
        )}
      </div>
      {message.content && !selecting && (
        <div className="message-actions">
          <button onClick={handleCopy} title={copied ? '已复制' : '复制'} aria-label="复制" className={copied ? 'copied' : ''}>
            {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
          </button>
          {onQuote && (
            <button onClick={() => onQuote(message.id)} title="引用这条回复" aria-label="引用">
              <IconQuote size={14} />
            </button>
          )}
          {isLast && onRegenerate && (
            <button onClick={() => onRegenerate(message.id)} title="重新生成" aria-label="重新生成">
              <IconRefresh size={14} />
            </button>
          )}
          {isLast && !streaming && onContinue && (
            <button onClick={() => onContinue(message.id)} title="继续生成" aria-label="继续生成">
              <IconContinue size={14} />
            </button>
          )}
          {onBranch && (
            <button onClick={() => onBranch(message.id)} title="从这条回复开新分支（保留以上全部上文）" aria-label="分支">
              <IconBranch size={14} />
            </button>
          )}
          {onDelete && (
            <button onClick={() => onDelete(message.id)} title="删除" aria-label="删除">
              <IconTrash size={14} />
            </button>
          )}
        </div>
      )}
      {sheet}
    </div>
  )
})
