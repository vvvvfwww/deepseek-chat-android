import { useEffect, useRef, type RefObject } from 'react'

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * 弹层焦点管理：打开时记住触发元素并把焦点移进弹层，Tab/Shift+Tab 在弹层内循环，
 * 关闭时把焦点还给触发元素，背景设为 inert（屏幕阅读器/键盘都碰不到后面的内容）。
 */
export function useDialogFocus(
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  opts?: { initialFocus?: RefObject<HTMLElement | null>; onClose: () => void },
): { opener: React.RefObject<HTMLElement | null> } {
  const opener = useRef<HTMLElement | null>(null)
  const onCloseRef = useRef(opts?.onClose)
  onCloseRef.current = opts?.onClose

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    if (prev && prev !== document.body) opener.current = prev
    const root = ref.current
    // 背景 inert：老 WebView 不支持就跳过（只影响 a11y，不影响功能）
    const inerted: Element[] = []
    document.querySelectorAll('#root > *').forEach(el => {
      if (root && el.contains(root)) return
      if (el instanceof HTMLElement && !el.hasAttribute('inert')) { el.setAttribute('inert', ''); inerted.push(el) }
    })
    const t = setTimeout(() => {
      const target = opts?.initialFocus?.current ?? root?.querySelector<HTMLElement>(FOCUSABLE)
      ;(target ?? root)?.focus?.()
    }, 30)

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !root) return
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => el.offsetParent !== null || el === document.activeElement)
      if (items.length === 0) { e.preventDefault(); return }
      const first = items[0], last = items[items.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (e.shiftKey && (active === first || !root.contains(active))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (active === last || !root.contains(active))) { e.preventDefault(); first.focus() }
    }
    const onEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCloseRef.current?.() } }
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('keydown', onEscape, true)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('keydown', onEscape, true)
      inerted.forEach(el => el.removeAttribute('inert'))
      // 焦点还给打开前的元素（原来不归还，外接键盘/读屏用户会「迷路」）
      const back = opener.current
      opener.current = null
      if (back && back.isConnected) requestAnimationFrame(() => back.focus({ preventScroll: true }))
    }
  }, [open, ref]) // eslint-disable-line react-hooks/exhaustive-deps

  return { opener }
}
