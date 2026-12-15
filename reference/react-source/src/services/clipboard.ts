// 复制到剪贴板。
// 为什么不用 navigator.clipboard 一句话搞定：
//   1. APK 里的页面源是 https://appassets.local，不算安全上下文，clipboard API 会直接抛；
//   2. 即使用 API 也可能因为没有用户手势/权限被拒；
// 所以失败后回落到 textarea + execCommand('copy')，并如实返回是否成功——
// 调用方必须先知道结果再显示「已复制」，不能无条件当成功。

export async function copyText(text: string): Promise<boolean> {
  const value = text ?? ''
  if (!value) return false

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // 落到下面的兜底
  }

  try {
    const ta = document.createElement('textarea')
    ta.value = value
    ta.setAttribute('readonly', '')
    // 不能用 display:none / visibility:hidden —— 那样选不中，复制的是空串
    ta.style.position = 'fixed'
    ta.style.top = '0'
    ta.style.left = '0'
    ta.style.width = '1px'
    ta.style.height = '1px'
    ta.style.padding = '0'
    ta.style.border = 'none'
    ta.style.opacity = '0'
    ta.style.pointerEvents = 'none'
    document.body.appendChild(ta)

    const sel = document.getSelection()
    const prevRange = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null
    ta.select()
    ta.setSelectionRange(0, value.length)
    const ok = document.execCommand('copy')

    document.body.removeChild(ta)
    if (sel) {
      sel.removeAllRanges()
      if (prevRange) sel.addRange(prevRange)
    }
    return !!ok
  } catch {
    return false
  }
}
