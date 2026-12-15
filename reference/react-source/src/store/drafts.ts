import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Draft {
  text: string
  updatedAt: number
}

interface DraftsStore {
  /** key: convId 或 '__new__'（尚未建会话的欢迎页输入） */
  drafts: Record<string, Draft>
  saveDraft: (key: string, text: string) => void
  clearDraft: (key: string) => void
  clearAll: () => void
}

/** 单条草稿上限：超长截断（与附件文本阈值一致） */
const MAX_LEN = 20000

export const NEW_CHAT_KEY = '__new__'

export const useDraftsStore = create<DraftsStore>()(
  persist(
    (set) => ({
      drafts: {},
      saveDraft: (key, text) => {
        const t = text.length > MAX_LEN ? text.slice(0, MAX_LEN) : text
        set(s => {
          const prev = s.drafts[key]
          // 没变化不写（减少 persist 序列化）
          if (prev && prev.text === t) return {}
          const drafts = { ...s.drafts, [key]: { text: t, updatedAt: Date.now() } }
          return { drafts }
        })
      },
      clearAll: () => set(s => (Object.keys(s.drafts).length ? { drafts: {} } : {})),
      clearDraft: (key) => set(s => {
        if (!(key in s.drafts)) return {}
        const drafts = { ...s.drafts }
        delete drafts[key]
        return { drafts }
      }),
    }),
    { name: 'deepseek-drafts' }
  )
)
