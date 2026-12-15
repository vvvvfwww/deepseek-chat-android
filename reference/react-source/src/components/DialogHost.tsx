import { useEffect, useRef, useState } from 'react'
import { useUIStore } from '../store/ui'

/**
 * 应用内对话框宿主：确认框 / 输入框 / 轻提示。
 * 挂在 App 根部，任何地方用 confirmDialog() / promptDialog() / toast() 调用。
 */
export function DialogHost() {
  const dialog = useUIStore(s => s.dialog)
  const close = useUIStore(s => s.closeDialog)
  const toasts = useUIStore(s => s.toasts)
  const dropToast = useUIStore(s => s.dropToast)
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!dialog) return
    if (dialog.kind === 'prompt') {
      setText(dialog.value ?? '')
      // 等挂载后再聚焦，避免移动端键盘抢焦点失败
      const t = setTimeout(() => { inputRef.current?.focus(); inputRef.current?.select() }, 60)
      return () => clearTimeout(t)
    }
    setText('')
    const t = setTimeout(() => confirmRef.current?.focus(), 60)
    return () => clearTimeout(t)
  }, [dialog])

  useEffect(() => {
    if (!dialog) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(dialog.kind === 'confirm' ? false : null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, close])

  const submit = () => {
    if (!dialog) return
    if (dialog.kind === 'confirm') close(true)
    else {
      const v = text.trim()
      if (!v) return
      close(v)
    }
  }

  return (
    <>
      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map(t => (
            <button
              key={t.id}
              className={`toast toast-${t.tone}`}
              onClick={() => dropToast(t.id)}
              type="button"
            >
              {t.text}
            </button>
          ))}
        </div>
      )}
      {dialog && (
        <div className="dialog-backdrop" onClick={() => close(dialog.kind === 'confirm' ? false : null)}>
          <div
            className={`dialog-card${dialog.kind === 'prompt' ? ' has-input' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={dialog.title}
            onClick={e => e.stopPropagation()}
          >
            <div className="dialog-body">
              <div className="dialog-title">{dialog.title}</div>
              {dialog.message && <div className="dialog-message">{dialog.message}</div>}
              {dialog.kind === 'prompt' && (
                <input
                  ref={inputRef}
                  className="dialog-input"
                  value={text}
                  placeholder={dialog.placeholder}
                  maxLength={dialog.maxLength ?? 80}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submit() } }}
                />
              )}
            </div>
            <div className="dialog-actions">
              <button
                type="button"
                className="dialog-btn"
                onClick={() => close(dialog.kind === 'confirm' ? false : null)}
              >
                {dialog.kind === 'confirm' ? (dialog.cancelText || '取消') : '取消'}
              </button>
              <button
                ref={confirmRef}
                type="button"
                className={`dialog-btn primary${dialog.kind === 'confirm' && dialog.danger ? ' danger' : ''}`}
                disabled={dialog.kind === 'prompt' && !text.trim()}
                onClick={submit}
              >
                {dialog.kind === 'confirm' ? (dialog.confirmText || '确定') : (dialog.confirmText || '确定')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
