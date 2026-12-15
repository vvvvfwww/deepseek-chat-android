import { create } from 'zustand'
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware'
import { nanoid } from 'nanoid'
import type { Attachment, ChatMessage, Conversation, Folder } from '../types'
import { putAttachment, getAttachment, deleteAttachments, clearAttachments } from '../services/attStore'
import { useDraftsStore } from './drafts'
import { toast } from './ui'

interface ChatStore {
  conversations: Conversation[]
  folders: Folder[]
  activeId: string | null
  // 每个会话独立的流式状态：convId -> AbortController
  streamingIds: Record<string, AbortController | null>

  createConversation: () => string
  branchConversation: (sourceId: string, messageId: string) => Promise<string | null>
  deleteConversation: (id: string) => void
  renameConversation: (id: string, title: string) => void
  setActive: (id: string) => void
  startFresh: () => void
  togglePin: (id: string) => void
  moveToFolder: (id: string, folderId: string | null) => void
  addFolder: (name: string) => string
  renameFolder: (id: string, name: string) => void
  deleteFolder: (id: string) => void
  addMessage: (convId: string, msg: Omit<ChatMessage, 'id' | 'createdAt'>) => string
  updateMessage: (convId: string, msgId: string, partial: Partial<ChatMessage>) => void
  appendToMessage: (convId: string, msgId: string, delta: string) => void
  appendReasoning: (convId: string, msgId: string, delta: string) => void
  deleteMessage: (convId: string, msgId: string) => void
  deleteMessages: (convId: string, msgIds: string[]) => void
  getConversation: (id: string) => Conversation | undefined
  /** 本地存储写不进去（配额满）：界面上要常驻提示，不能装作保存成功 */
  persistError: boolean
  clearPersistError: () => void
  setStreaming: (convId: string, v: boolean, controller?: AbortController | null) => void
  stopStream: (convId?: string) => void
  clearAll: () => void
  replaceConversations: (convs: Conversation[], activeId: string | null) => void
  mergeConversations: (convs: Conversation[]) => void
}

/**
 * 写盘节流：流式输出时每个 token 都会 set()，zustand persist 默认每次同步
 * JSON.stringify 全量会话并写 localStorage → 长对话时主线程抖动。
 * 这里限流为「最多每 1.5s 写一次」（尾沿），到期后再压到浏览器空闲帧
 * （requestIdleCallback，超时上限 1.5s），页面隐藏/退出前强制 flush。
 */
const WRITE_INTERVAL = 1500
let pendingWrite: { name: string; value: string } | null = null
let writeTimer: ReturnType<typeof setTimeout> | null = null
let idleId: number | null = null
let lastWrite = 0

let quotaWarned = false
let persistErrorSet = false

/** 落盘失败（配额满/隐私模式）：明确告知用户，不能静默丢弃 */
function onPersistFailed(): void {
  // 置一个持久标记，界面顶部常驻提示条，直到用户导出备份并清理。
  // 只设一次：setState 本身又会触发一次落盘，避免失败 → setState → 失败 的死循环。
  if (!persistErrorSet) {
    persistErrorSet = true
    try { useChatStore.setState({ persistError: true }) } catch { /* 忽略 */ }
  }
  if (quotaWarned) return
  quotaWarned = true
  try {
    toast('本地存储已满，新对话可能保存不下来。请到 设置 → 数据 导出备份后清理旧对话。', 'error')
  } catch { /* 忽略 */ }
}

function flushChatPersist() {
  if (writeTimer) { clearTimeout(writeTimer); writeTimer = null }
  if (idleId !== null && typeof requestIdleCallback !== 'undefined') { cancelIdleCallback(idleId); idleId = null }
  if (!pendingWrite) return
  const { name, value } = pendingWrite
  pendingWrite = null
  lastWrite = Date.now()
  try {
    localStorage.setItem(name, value)
  } catch {
    onPersistFailed()
  }
}

/** 到期后若浏览器支持 idle 回调，再压到空闲帧写盘，进一步避开交互/动画 */
function scheduleIdleFlush() {
  if (typeof requestIdleCallback === 'undefined') { flushChatPersist(); return }
  const deadline = Date.now() + 1500 // 最多再等 1.5s，保证不无限拖延
  idleId = requestIdleCallback(() => {
    idleId = null
    flushChatPersist()
  }, { timeout: deadline - Date.now() })
}

const throttledStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name),
  setItem: (name, value) => {
    pendingWrite = { name, value }
    if (writeTimer || idleId !== null) return
    const wait = Math.max(0, WRITE_INTERVAL - (Date.now() - lastWrite))
    writeTimer = setTimeout(() => { writeTimer = null; scheduleIdleFlush() }, wait)
  },
  removeItem: (name) => {
    if (pendingWrite?.name === name) pendingWrite = null
    if (writeTimer) { clearTimeout(writeTimer); writeTimer = null }
    if (idleId !== null && typeof cancelIdleCallback !== 'undefined') { cancelIdleCallback(idleId); idleId = null }
    localStorage.removeItem(name)
  },
}

if (typeof window !== 'undefined') {
  // 页面隐藏/关闭前落盘，避免最后不到 800ms 的增量丢失
  window.addEventListener('pagehide', flushChatPersist)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushChatPersist()
  })
}

/** 流式结束后立即落盘（供 App 在 setStreaming(false) 后调用）：跳过空闲帧排队，直接写 */
export { flushChatPersist as flushChatPersistNow, flushChatPersist }

/** 会话里所有图片附件的 id（删除时清 IndexedDB） */
function attachmentIdsOf(messages: ChatMessage[]): string[] {
  const ids: string[] = []
  for (const m of messages) for (const a of m.attachments ?? []) if (a.image || a.dataUrl) ids.push(a.id)
  return ids
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      folders: [],
      activeId: null,
      streamingIds: {},
      persistError: false,
      clearPersistError: () => set({ persistError: false }),

      createConversation: () => {
        // 已经在空白新会话里再点「新对话」时，直接沿用当前会话，不再重复新建
        const cur = get().conversations.find(c => c.id === get().activeId)
        if (cur && cur.messages.length === 0) return cur.id
        const id = nanoid()
        const conv: Conversation = {
          id,
          title: '新对话',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        set(s => ({ conversations: [conv, ...s.conversations], activeId: id }))
        return id
      },

      togglePin: (id) => {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === id ? { ...c, pinned: !c.pinned } : c
          ),
        }))
      },

      moveToFolder: (id, folderId) => {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === id ? { ...c, folderId } : c
          ),
        }))
      },

      addFolder: (name) => {
        const id = nanoid()
        set(s => ({ folders: [...s.folders, { id, name }] }))
        return id
      },

      renameFolder: (id, name) => {
        set(s => ({ folders: s.folders.map(f => (f.id === id ? { ...f, name } : f)) }))
      },

      // 删除文件夹：里面的会话退回未分组，不删除会话本身
      deleteFolder: (id) => {
        set(s => ({
          folders: s.folders.filter(f => f.id !== id),
          conversations: s.conversations.map(c =>
            c.folderId === id ? { ...c, folderId: null } : c
          ),
        }))
      },

      deleteConversation: (id) => {
        const conv = get().conversations.find(c => c.id === id)
        get().stopStream(id)
        if (conv) void deleteAttachments(attachmentIdsOf(conv.messages))
        set(s => {
          const conversations = s.conversations.filter(c => c.id !== id)
          const activeId = s.activeId === id ? (conversations[0]?.id ?? null) : s.activeId
          return { conversations, activeId }
        })
      },

      renameConversation: (id, title) => {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === id ? { ...c, title, updatedAt: Date.now() } : c
          ),
        }))
      },

      // 从某条消息处开分支：新会话包含截至该消息（含）的全部上文
      branchConversation: async (sourceId, messageId) => {
        const src = get().conversations.find(c => c.id === sourceId)
        if (!src) return null
        const idx = src.messages.findIndex(m => m.id === messageId)
        if (idx < 0) return null
        const id = nanoid()
        const slice = src.messages.slice(0, idx + 1)
        // 旧 id → 新 id：复制出来的消息里若有引用，指向也要一起搬到分支里
        const idMap = new Map<string, string>()
        for (const m of slice) idMap.set(m.id, nanoid())
        const messages: ChatMessage[] = []
        for (const m of slice) {
          const atts: Attachment[] = []
          for (const a of m.attachments ?? []) {
            if (!(a.image || a.dataUrl)) { atts.push(a); continue }
            // 附件 id 一并重生成，避免分支与原会话共享 IndexedDB 里的图片记录（删除时误清）。
            // 历史消息的 dataUrl 已被剥掉、只剩 id，必须先从 IndexedDB 取回再写到新 id 下，
            // 否则分支里的图片全是空占位。
            const nid = nanoid()
            const d = a.dataUrl ?? (a.image ? await getAttachment(a.id) : null)
            if (d) await putAttachment(nid, d)
            atts.push({ ...a, id: nid, dataUrl: undefined })
          }
          messages.push({
            ...m,
            id: idMap.get(m.id)!,
            attachments: m.attachments ? atts : undefined,
            quote: m.quote ? { ...m.quote, msgId: idMap.get(m.quote.msgId) ?? '' } : undefined,
          })
        }
        const conv: Conversation = {
          id,
          title: src.title + ' · 分支',
          messages,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        }
        set(s => ({ conversations: [conv, ...s.conversations], activeId: id }))
        return id
      },

      setActive: (id) => set({ activeId: id }),
      startFresh: () => set({ activeId: null }),

      addMessage: (convId, msg) => {
        const msgId = nanoid()
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === convId
              ? {
                  ...c,
                  messages: [...c.messages, { ...msg, id: msgId, createdAt: Date.now() }],
                  updatedAt: Date.now(),
                }
              : c
          ),
        }))
        return msgId
      },

      updateMessage: (convId, msgId, partial) => {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map(m =>
                    m.id === msgId ? { ...m, ...partial } : m
                  ),
                }
              : c
          ),
        }))
      },

      appendToMessage: (convId, msgId, delta) => {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === convId
              ? {
                  ...c,
                  updatedAt: Date.now(),
                  messages: c.messages.map(m =>
                    m.id === msgId ? { ...m, content: m.content + delta } : m
                  ),
                }
              : c
          ),
        }))
      },

      appendReasoning: (convId, msgId, delta) => {
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === convId
              ? {
                  ...c,
                  messages: c.messages.map(m =>
                    m.id === msgId
                      ? { ...m, reasoning: (m.reasoning ?? '') + delta }
                      : m
                  ),
                }
              : c
          ),
        }))
      },

      deleteMessage: (convId, msgId) => {
        const conv = get().conversations.find(c => c.id === convId)
        const target = conv?.messages.find(m => m.id === msgId)
        if (target) void deleteAttachments(attachmentIdsOf([target]))
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === convId
              ? { ...c, messages: c.messages.filter(m => m.id !== msgId), updatedAt: Date.now() }
              : c
          ),
        }))
      },

      // 批量删除：一次 set 完成，附件一次性清理
      deleteMessages: (convId, msgIds) => {
        const conv = get().conversations.find(c => c.id === convId)
        if (!conv) return
        const ids = new Set(msgIds)
        const removed = conv.messages.filter(m => ids.has(m.id))
        if (removed.length) void deleteAttachments(attachmentIdsOf(removed))
        set(s => ({
          conversations: s.conversations.map(c =>
            c.id === convId
              ? { ...c, messages: c.messages.filter(m => !ids.has(m.id)), updatedAt: Date.now() }
              : c
          ),
        }))
      },

      getConversation: (id) => get().conversations.find(c => c.id === id),

      setStreaming: (convId, v, controller) =>
        set(s => {
          const streamingIds = { ...s.streamingIds }
          if (v) streamingIds[convId] = controller ?? null
          else delete streamingIds[convId]
          return { streamingIds }
        }),

      stopStream: (convId) => {
        const { streamingIds } = get()
        if (convId) {
          streamingIds[convId]?.abort()
          get().setStreaming(convId, false)
        } else {
          Object.values(streamingIds).forEach(c => c?.abort())
          set({ streamingIds: {} })
        }
      },

      clearAll: () => {
        void clearAttachments()
        useDraftsStore.getState().clearAll()
        set({ conversations: [], activeId: null })
      },

      // 导入备份：覆盖模式（替换全部）
      replaceConversations: (convs, activeId) => {
        // 旧会话的草稿已经无处可去，一并清掉，避免 localStorage 里越积越多
        useDraftsStore.getState().clearAll()
        set({ conversations: convs, activeId: convs.some(c => c.id === activeId) ? activeId : (convs[0]?.id ?? null) })
      },

      // 导入备份：合并模式（同 id 已存在则跳过，导入的排在前面）
      mergeConversations: (convs) => set(s => {
        const existing = new Set(s.conversations.map(c => c.id))
        const added = convs.filter(c => !existing.has(c.id))
        return added.length ? { conversations: [...added, ...s.conversations] } : {}
      }),
    }),
    {
      name: 'deepseek-conversations',
      storage: createJSONStorage(() => throttledStorage),
      partialize: (state) => ({
        // 图片 dataURL 不进 localStorage：大且撑爆 5MB 配额，改存 IndexedDB（只留 image 标记 + id）
        conversations: state.conversations.map(c => ({
          ...c,
          messages: c.messages.map(m => ({
            ...m,
            attachments: m.attachments?.map(({ dataUrl, ...rest }) => rest),
          })),
        })),
        activeId: state.activeId,
        folders: state.folders,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return
        // 旧版数据迁移：localStorage 里带 dataUrl 的附件写入 IndexedDB 并标记 image:true
        // 注意：不在这里 set()（会触发新一轮持久化竞态），只做写入 + 手动 flush
        let migrated = false
        for (const conv of state.conversations) {
          for (const msg of conv.messages) {
            if (!msg.attachments) continue
            for (const a of msg.attachments) {
              if (a.dataUrl && !a.image) {
                ;(a as any).image = true
                void putAttachment(a.id, a.dataUrl)
                delete a.dataUrl
                migrated = true
              }
            }
          }
        }
        if (migrated) flushChatPersist()
      },
    }
  )
)
