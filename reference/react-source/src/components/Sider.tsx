import { useState, useRef, useMemo, useDeferredValue } from 'react'
import { createPortal } from 'react-dom'
import { confirmDialog, promptDialog, toast } from '../store/ui'
import { nativeSaveTextFile } from '../services/nativeBridge'
import { useChatStore } from '../store/chat'
import { IconPlus, IconGear, IconEdit, IconClose, IconSearch, IconDownload, IconPin, IconFolder, IconChevronRight, IconShare } from './icons'
import { WhaleLogo } from './WhaleLogo'
import { nativeShareText } from '../services/nativeBridge'
import { exportConversationXlsx, exportConversationPdf } from '../services/exporters'
import type { Conversation, Folder } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  onOpenSettings: () => void
  /** 搜索结果点击：跳到某会话的某条消息 */
  onJumpToMessage?: (convId: string, msgId: string) => void
}

/** 单条会话导出为 Markdown 文本 */
function convToMarkdown(conv: Conversation): string {
  const lines: string[] = [`# ${conv.title}`, '']
  for (const m of conv.messages) {
    const who = m.role === 'user' ? '🧑 用户' : '🐋 DeepSeek'
    lines.push(`## ${who}`, '')
    if (m.reasoning) lines.push('<details><summary>思考过程</summary>', '', '```', m.reasoning, '```', '', '</details>', '')
    lines.push(m.content || '（空）', '')
    const files = (m.attachments ?? []).filter(a => !a.image).map(a => a.name)
    if (files.length) lines.push(`> 附件：${files.join('、')}`, '')
  }
  return lines.join('\n')
}

const safeName = (s: string) => s.replace(/[\\/:*?"<>|\n]+/g, '_').slice(0, 50)

/** 分享会话 Markdown：APK 走系统分享面板，网页版走 navigator.share，都没有就复制 */
async function shareMd(conv: Conversation) {
  const md = convToMarkdown(conv)
  const title = conv.title || '对话'
  if (nativeShareText(title + '.md', md)) return
  const nav = navigator as any
  if (nav.share) {
    try {
      await nav.share({ title, text: md })
      return
    } catch { /* 用户取消或系统不支持，落到复制 */ }
  }
  try {
    await navigator.clipboard.writeText(md)
    toast('已复制到剪贴板（当前环境不支持分享面板）')
  } catch {
    toast('分享失败：当前环境不支持', 'error')
  }
}

/** data: URL + a[download] 触发下载；APK 里原生 DownloadListener 按 mimetype 命名 .md */
function downloadMd(conv: Conversation) {
  const md = convToMarkdown(conv)
  const name = safeName(conv.title || '对话') + '.md'
  // APK 里走原生落盘（长对话的 data: URL 会很长）；网页版仍用 <a download>
  if (nativeSaveTextFile(name, 'text/markdown', md)) return
  const a = document.createElement('a')
  a.href = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(md)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** 命中片段：关键词前后各 ~20 字 */
function makeSnippet(text: string, q: string): string {
  const idx = text.toLowerCase().indexOf(q)
  if (idx < 0) return text.slice(0, 44)
  const start = Math.max(0, idx - 20)
  const end = Math.min(text.length, idx + q.length + 20)
  return (start > 0 ? '…' : '') + text.slice(start, end).replace(/\s+/g, ' ') + (end < text.length ? '…' : '')
}

interface Hit {
  convId: string
  convTitle: string
  msgId: string
  snippet: string
}

/** 全局搜索：标题 + 消息内容；每个会话最多取前 3 条命中 */
function searchHits(conversations: Conversation[], q: string): Hit[] {
  const hits: Hit[] = []
  for (const c of conversations) {
    if (c.title.toLowerCase().includes(q)) {
      hits.push({ convId: c.id, convTitle: c.title, msgId: '', snippet: c.messages[0] ? makeSnippet(c.messages[0].content || '', q) : '' })
    }
    let n = 0
    for (const m of c.messages) {
      if (n >= 3) break
      const text = (m.content || '').toLowerCase()
      if (text.includes(q)) {
        hits.push({ convId: c.id, convTitle: c.title, msgId: m.id, snippet: makeSnippet(m.content || '', q) })
        n++
      }
    }
  }
  return hits.slice(0, 50)
}

const LONG_PRESS_MS = 450
const MOVE_TOLERANCE = 10

export function Sider({ open, onClose, onOpenSettings, onJumpToMessage }: Props) {
  const [query, setQuery] = useState('')
  const {
    conversations, folders, activeId, setActive, createConversation,
    deleteConversation, renameConversation, togglePin, moveToFolder,
    addFolder, renameFolder, deleteFolder,
  } = useChatStore()
  const [openFolders, setOpenFolders] = useState<Set<string>>(new Set())
  const [folderPick, setFolderPick] = useState<Conversation | null>(null)
  const [convSheet, setConvSheet] = useState<Conversation | null>(null)
  const [folderSheet, setFolderSheet] = useState<Folder | null>(null)
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pressStart = useRef({ x: 0, y: 0 })
  // 长按已经弹出菜单：随后的 click 必须吞掉，否则「长按 = 切会话 + 关抽屉」
  const longPressed = useRef(false)

  const handleNew = () => {
    createConversation()
    onClose()
  }

  /** 在指定文件夹里发起新会话：新建（或沿用当前空白会话）后移进文件夹 */
  const handleNewInFolder = (fid: string) => {
    const id = createConversation()
    moveToFolder(id, fid)
    setOpenFolders(prev => new Set(prev).add(fid))
    onClose()
  }

  const handleSelect = (id: string) => {
    setActive(id)
    onClose()
  }

  const handleRename = async (conv: Conversation) => {
    const title = await promptDialog({
      title: '重命名对话',
      value: conv.title,
      placeholder: '对话标题',
      confirmText: '保存',
    })
    if (title && title.trim()) renameConversation(conv.id, title.trim())
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    const ok = await confirmDialog({
      title: '删除对话',
      message: '删除后无法恢复。',
      confirmText: '删除',
      danger: true,
    })
    if (ok) deleteConversation(id)
  }

  /** 长按会话行 → 操作菜单 */
  const onRowPointerDown = (e: React.PointerEvent, conv: Conversation) => {
    if (folderPick || convSheet) return
    pressStart.current = { x: e.clientX, y: e.clientY }
    longPressed.current = false
    if (pressTimer.current) clearTimeout(pressTimer.current)
    pressTimer.current = setTimeout(() => {
      longPressed.current = true
      setConvSheet(conv)
      if (navigator.vibrate) navigator.vibrate(12)
    }, LONG_PRESS_MS)
  }
  /** 长按文件夹行 → 文件夹菜单（重命名/删除/在此新建对话）。
   *  手机上没有鼠标右键，contextmenu 在部分 WebView 不触发，必须自己实现长按。 */
  const onFolderPointerDown = (e: React.PointerEvent, folder: Folder) => {
    if (folderSheet) return
    pressStart.current = { x: e.clientX, y: e.clientY }
    longPressed.current = false
    if (pressTimer.current) clearTimeout(pressTimer.current)
    pressTimer.current = setTimeout(() => {
      longPressed.current = true
      setFolderSheet(folder)
      if (navigator.vibrate) navigator.vibrate(12)
    }, LONG_PRESS_MS)
  }

  const onRowPointerMove = (e: React.PointerEvent) => {
    if (!pressTimer.current) return
    if (Math.abs(e.clientX - pressStart.current.x) > MOVE_TOLERANCE ||
        Math.abs(e.clientY - pressStart.current.y) > MOVE_TOLERANCE) {
      clearTimeout(pressTimer.current)
      pressTimer.current = null
    }
  }
  const cancelPress = () => {
    if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null }
  }

  const toggleFolder = (id: string) => {
    setOpenFolders(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // 搜索是 O(全部消息字符数) 的扫描：输入框用即时值，过滤用低优先级副本，
  // 这样长历史下打字也不会卡输入（React 会把渲染让给输入）。
  const deferredQuery = useDeferredValue(query)
  const q = deferredQuery.trim().toLowerCase()
  const searching = q.length > 0
  const hits = useMemo(() => (searching ? searchHits(conversations, q) : []), [searching, conversations, q])

  const filtered = searching
    ? conversations.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some(m => (m.content || '').toLowerCase().includes(q)))
    : conversations

  // 置顶永远在最前（搜索时折叠为分组列表展示）
  const pinned = filtered.filter(c => c.pinned)
  // 文件夹里各放什么（置顶的不重复出现在文件夹里）
  const folderGroups = folders.map(f => ({
    folder: f,
    items: filtered.filter(c => c.folderId === f.id && !c.pinned),
  })).filter(g => g.items.length > 0 || searching === false) // 搜索时空文件夹不显示
  // 未分组：按日期分组
  const loose = filtered.filter(c => !c.pinned && (!c.folderId || !folders.some(f => f.id === c.folderId)))
  const groups = groupByDate(loose)

  const convRow = (conv: Conversation) => (
    <div
      key={conv.id}
      className={`sider-item ${conv.id === activeId ? 'active' : ''}`}
      onClick={() => {
        if (longPressed.current) { longPressed.current = false; return }
        handleSelect(conv.id)
      }}
      onPointerDown={(e) => onRowPointerDown(e, conv)}
      onPointerMove={onRowPointerMove}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
      onContextMenu={(e) => { e.preventDefault(); setConvSheet(conv) }}
    >
      {conv.pinned && <IconPin size={11} className="item-pin" />}
      {conv.folderId && folders.some(f => f.id === conv.folderId) && <IconFolder size={11} className="item-folder-ico" />}
      <span className="item-title">{conv.title}</span>
      <span className="item-actions">
        <button onClick={(e) => { e.stopPropagation(); downloadMd(conv) }} title="导出为 Markdown" aria-label={`导出「${conv.title}」为 Markdown`}><IconDownload size={12} /></button>
        <button onClick={(e) => { e.stopPropagation(); handleRename(conv) }} title="重命名" aria-label={`重命名「${conv.title}」`}><IconEdit size={12} /></button>
        <button onClick={(e) => handleDelete(e, conv.id)} title="删除" aria-label={`删除「${conv.title}」`}><IconClose size={12} /></button>
      </span>
    </div>
  )

  return (
    <>
      <div className={`sider-mask ${open ? 'show' : ''}`} onClick={onClose} />
      <aside
        className={`sider ${open ? 'open' : ''}`}
        aria-hidden={!open}
        /* inert 让关闭态的侧栏整棵不可聚焦、不可点，也读不到 */
        {...(!open ? ({ inert: '' } as any) : {})}
      >
        <div className="sider-header">
          <div className="sider-brand">
            <span className="dot"><WhaleLogo size={18} /></span>
            DeepSeek
          </div>
          <button className="new-chat-btn" onClick={handleNew}>
            <IconPlus size={14} /> 发起新对话
          </button>
        </div>
        <div className="sider-search-wrap">
          <IconSearch size={14} />
          <input
            className="sider-search"
            placeholder="搜索会话与消息"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="sider-search-clear" onClick={() => setQuery('')} title="清空">
              <IconClose size={12} />
            </button>
          )}
        </div>
        <div className="new-folder-row">
          <button
            onClick={async () => {
              const name = await promptDialog({ title: '新建文件夹', placeholder: '文件夹名称', confirmText: '创建' })
              if (name && name.trim()) {
                const fid = addFolder(name.trim())
                setOpenFolders(prev => new Set(prev).add(fid))
              }
            }}
          >
            <IconPlus size={12} /> 新建文件夹
          </button>
        </div>
        <div className="sider-list">
          {conversations.length === 0 && (
            <div className="sider-empty">暂无对话</div>
          )}
          {conversations.length > 0 && searching && hits.length === 0 && (
            <div className="sider-empty">没有匹配的内容</div>
          )}

          {/* 搜索模式：命中片段列表，点击跳到那条消息 */}
          {searching && (
            <div className="sider-hits">
              {hits.map((h, i) => (
                <button
                  key={h.convId + (h.msgId || 'title') + i}
                  className="sider-hit"
                  onClick={() => {
                    if (onJumpToMessage && h.msgId) onJumpToMessage(h.convId, h.msgId)
                    else handleSelect(h.convId)
                  }}
                >
                  <span className="hit-title">{h.convTitle}</span>
                  {h.snippet && <span className="hit-snippet">{h.snippet}</span>}
                </button>
              ))}
            </div>
          )}

          {!searching && pinned.length > 0 && (
            <div className="sider-group">
              <div className="group-label">置顶</div>
              {pinned.map(convRow)}
            </div>
          )}

          {!searching && folderGroups.map(({ folder, items }) => {
            const isOpen = openFolders.has(folder.id)
            return (
              <div key={folder.id} className="sider-group">
                <div
                  className="folder-row"
                  onClick={() => {
                    if (longPressed.current) { longPressed.current = false; return }
                    toggleFolder(folder.id)
                  }}
                  onPointerDown={(e) => onFolderPointerDown(e, folder)}
                  onPointerMove={onRowPointerMove}
                  onPointerUp={cancelPress}
                  onPointerCancel={cancelPress}
                  onContextMenu={(e) => { e.preventDefault(); setFolderSheet(folder) }}
                >
                  <IconFolder size={13} />
                  <span className="folder-name">{folder.name}</span>
                  <span className="folder-count">{items.length}</span>
                  <IconChevronRight size={12} className={'folder-chev' + (isOpen ? ' open' : '')} />
                </div>
                {isOpen && items.map(convRow)}
                {isOpen && (
                  <button className="folder-new-row" onClick={() => handleNewInFolder(folder.id)}>
                    <IconPlus size={12} /> 在此文件夹新建对话
                  </button>
                )}
              </div>
            )
          })}

          {!searching && groups.map(group => (
            <div key={group.label} className="sider-group">
              <div className="group-label">{group.label}</div>
              {group.items.map(convRow)}
            </div>
          ))}

        </div>
        <div className="sider-footer">
          <button onClick={onOpenSettings}><IconGear size={14} /> 设置</button>
        </div>
      </aside>

      {/* 会话长按操作菜单 */}
      {convSheet && createPortal(
        <div className="action-sheet-mask" onClick={() => setConvSheet(null)}>
          <div className="action-sheet" onClick={e => e.stopPropagation()}>
            <div className="action-sheet-title">{convSheet.title}</div>
            <button className="action-sheet-item" onClick={() => { togglePin(convSheet.id); setConvSheet(null) }}>
              <IconPin size={16} /><span>{convSheet.pinned ? '取消置顶' : '置顶'}</span>
            </button>
            <button className="action-sheet-item" onClick={() => { setFolderPick(convSheet); setConvSheet(null) }}>
              <IconFolder size={16} /><span>移动到文件夹</span>
            </button>
            <button className="action-sheet-item" onClick={() => { handleRename(convSheet); setConvSheet(null) }}>
              <IconEdit size={16} /><span>重命名</span>
            </button>
            <button className="action-sheet-item" onClick={() => { downloadMd(convSheet); setConvSheet(null) }}>
              <IconDownload size={16} /><span>导出 Markdown</span>
            </button>
            <button className="action-sheet-item" onClick={() => { void exportConversationXlsx(convSheet); setConvSheet(null) }}>
              <IconDownload size={16} /><span>导出 Excel</span>
            </button>
            <button className="action-sheet-item" onClick={() => { void exportConversationPdf(convSheet); setConvSheet(null) }}>
              <IconShare size={16} /><span>导出 PDF（打印）</span>
            </button>
            <button className="action-sheet-item" onClick={() => { void shareMd(convSheet); setConvSheet(null) }}>
              <IconShare size={16} /><span>分享 Markdown</span>
            </button>
            <button className="action-sheet-item danger" onClick={async () => {
              const id = convSheet.id
              setConvSheet(null)
              const ok = await confirmDialog({ title: '删除对话', message: '删除后无法恢复。', confirmText: '删除', danger: true })
              if (ok) deleteConversation(id)
            }}>
              <IconClose size={16} /><span>删除对话</span>
            </button>
            <button className="action-sheet-cancel" onClick={() => setConvSheet(null)}>取消</button>
          </div>
        </div>,
        document.body
      )}

      {/* 文件夹选择（第二级） */}
      {folderPick && createPortal(
        <div className="action-sheet-mask" onClick={() => setFolderPick(null)}>
          <div className="action-sheet" onClick={e => e.stopPropagation()}>
            <div className="action-sheet-title">移动「{folderPick.title}」到…</div>
            <button className="action-sheet-item" onClick={() => { moveToFolder(folderPick.id, null); setFolderPick(null) }}>
              <IconFolder size={16} /><span>未分组</span>
            </button>
            {folders.map(f => (
              <button
                key={f.id}
                className={'action-sheet-item' + (folderPick.folderId === f.id ? ' current' : '')}
                onClick={() => { moveToFolder(folderPick.id, f.id); setFolderPick(null) }}
              >
                <IconFolder size={16} /><span>{f.name}</span>
              </button>
            ))}
            <button className="action-sheet-item" onClick={async () => {
              const convId = folderPick.id
              setFolderPick(null)
              const name = await promptDialog({ title: '新建文件夹', placeholder: '文件夹名称', confirmText: '创建' })
              if (name && name.trim()) {
                const fid = addFolder(name.trim())
                moveToFolder(convId, fid)
              }
            }}>
              <IconPlus size={16} /><span>新建文件夹…</span>
            </button>
            <button className="action-sheet-cancel" onClick={() => setFolderPick(null)}>取消</button>
          </div>
        </div>,
        document.body
      )}

      {/* 文件夹长按操作菜单 */}
      {folderSheet && createPortal(
        <div className="action-sheet-mask" onClick={() => setFolderSheet(null)}>
          <div className="action-sheet" onClick={e => e.stopPropagation()}>
            <div className="action-sheet-title">{folderSheet.name}</div>
            <button className="action-sheet-item" onClick={() => {
              const fid = folderSheet.id
              setFolderSheet(null)
              handleNewInFolder(fid)
            }}>
              <IconPlus size={16} /><span>在此文件夹新建对话</span>
            </button>
            <button className="action-sheet-item" onClick={async () => {
              const fid = folderSheet.id
              const oldName = folderSheet.name
              setFolderSheet(null)
              const name = await promptDialog({ title: '重命名文件夹', value: oldName, confirmText: '保存' })
              if (name && name.trim()) renameFolder(fid, name.trim())
            }}>
              <IconEdit size={16} /><span>重命名</span>
            </button>
            <button className="action-sheet-item danger" onClick={async () => {
              const fid = folderSheet.id
              const name = folderSheet.name
              setFolderSheet(null)
              const ok = await confirmDialog({
                title: `删除文件夹「${name}」`,
                message: '里面的对话会退回未分组，不会被删除。',
                confirmText: '删除',
                danger: true,
              })
              if (ok) deleteFolder(fid)
            }}>
              <IconClose size={16} /><span>删除文件夹</span>
            </button>
            <button className="action-sheet-cancel" onClick={() => setFolderSheet(null)}>取消</button>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

function groupByDate(convs: Conversation[]) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterday = today - 86400000
  const week = today - 7 * 86400000

  const groups: { label: string; items: Conversation[] }[] = [
    { label: '今天', items: [] },
    { label: '昨天', items: [] },
    { label: '最近 7 天', items: [] },
    { label: '更早', items: [] },
  ]

  for (const conv of convs) {
    if (conv.updatedAt >= today) groups[0].items.push(conv)
    else if (conv.updatedAt >= yesterday) groups[1].items.push(conv)
    else if (conv.updatedAt >= week) groups[2].items.push(conv)
    else groups[3].items.push(conv)
  }

  return groups.filter(g => g.items.length > 0)
}
