import { create } from 'zustand'

/**
 * 应用内对话框 / 轻提示。
 *
 * 为什么不直接用 window.confirm / prompt / alert：
 * Android WebView 里没有实现 WebChromeClient.onJsConfirm/onJsPrompt 时，
 * confirm() 恒为 false、prompt() 恒为 null —— 于是「删除对话」「重命名」
 * 在 APK 里是坏的（网页版正常）。这里用应用内原生风格的对话框替掉，
 * 两个平台行为一致，样式也能跟外观风格走。
 */

export interface ConfirmOptions {
  title: string
  message?: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
}

export interface PromptOptions {
  title: string
  message?: string
  value?: string
  placeholder?: string
  confirmText?: string
  maxLength?: number
}

type DialogRequest =
  | ({ kind: 'confirm'; resolve: (v: boolean) => void } & ConfirmOptions)
  | ({ kind: 'prompt'; resolve: (v: string | null) => void } & PromptOptions)

export interface ToastItem {
  id: number
  text: string
  tone: 'info' | 'error'
}

interface UIState {
  dialog: DialogRequest | null
  toasts: ToastItem[]
  openDialog: (req: DialogRequest) => void
  closeDialog: (result: boolean | string | null) => void
  pushToast: (text: string, tone?: 'info' | 'error') => void
  dropToast: (id: number) => void
}

let toastSeq = 0

export const useUIStore = create<UIState>((set, get) => ({
  dialog: null,
  toasts: [],

  openDialog: (req) => {
    // 同一时刻只留一个对话框：旧的按「取消」收尾，避免 Promise 悬挂
    const prev = get().dialog
    if (prev) prev.kind === 'confirm' ? prev.resolve(false) : prev.resolve(null)
    set({ dialog: req })
  },

  closeDialog: (result) => {
    const cur = get().dialog
    set({ dialog: null })
    if (!cur) return
    if (cur.kind === 'confirm') cur.resolve(result === true)
    else cur.resolve(typeof result === 'string' ? result : null)
  },

  pushToast: (text, tone = 'info') => {
    const id = ++toastSeq
    set(s => ({ toasts: [...s.toasts, { id, text, tone }].slice(-3) }))
    setTimeout(() => get().dropToast(id), tone === 'error' ? 4000 : 2200)
  },

  dropToast: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}))

export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return new Promise<boolean>(resolve => {
    useUIStore.getState().openDialog({ kind: 'confirm', ...opts, resolve })
  })
}

export function promptDialog(opts: PromptOptions): Promise<string | null> {
  return new Promise<string | null>(resolve => {
    useUIStore.getState().openDialog({ kind: 'prompt', ...opts, resolve })
  })
}

export function toast(text: string, tone: 'info' | 'error' = 'info') {
  useUIStore.getState().pushToast(text, tone)
}
