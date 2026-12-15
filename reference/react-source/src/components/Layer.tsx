import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDialogFocus } from '../hooks/useDialogFocus'

/**
 * 全屏浮层的统一外壳：portal 到 body、role=dialog、焦点陷阱 + 归还、Escape 关闭、
 * Android 返回键关闭（通过 window.__dshBackHandler，由 App 的 __androidBack 优先询问）。
 * 用法：<Layer onClose={...} className="action-sheet-mask">{children}</Layer>
 */
export function Layer({
  onClose,
  className,
  label,
  children,
  initialFocusRef,
}: {
  onClose: () => void
  className?: string
  label?: string
  children: ReactNode
  initialFocusRef?: React.RefObject<HTMLElement | null>
}) {
  const ref = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useDialogFocus(true, ref, { initialFocus: initialFocusRef, onClose })
  // Android 返回键关闭：挂到 window.__dshBackHandler（App 的 __androidBack 会先问它）。
  // 多个浮层嵌套时后挂的覆盖先挂的，卸载时恢复前一个，形成栈。
  useEffect(() => {
    const w = window as unknown as { __dshBackHandler?: () => boolean }
    const prev = w.__dshBackHandler
    w.__dshBackHandler = () => { onCloseRef.current(); return true }
    return () => { if (w.__dshBackHandler) w.__dshBackHandler = prev }
  }, [])
  return createPortal(
    <div
      ref={ref}
      className={className}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      onClick={onClose}
    >
      {children}
    </div>,
    document.body,
  )
}

/** 把 __dshBackHandler 的安装/恢复单独做成 hook，便于没有 DOM 外壳的场景复用 */
export { useDialogFocus }
