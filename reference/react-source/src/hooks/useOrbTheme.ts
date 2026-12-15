import { useMemo, useSyncExternalStore } from 'react'

const DARK_QUERY = '(prefers-color-scheme: dark)'
let mql: MediaQueryList | null = null
const listeners = new Set<() => void>()

function getMql(): MediaQueryList | null {
  if (typeof window === 'undefined' || !window.matchMedia) return null
  if (!mql) {
    mql = window.matchMedia(DARK_QUERY)
    mql.addEventListener('change', () => listeners.forEach(l => l()))
  }
  return mql
}
function subscribe(cb: () => void): () => void {
  listeners.add(cb)
  getMql()
  return () => { listeners.delete(cb) }
}
function getSnapshot(): boolean {
  const m = getMql()
  return m ? m.matches : false
}

/** 系统「深色」偏好（响应式）：auto 主题下加载球配色跟随系统切换 */
export function useSystemDark(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

/** 加载球用哪种配色：ink 风格或深色主题一律 dark；auto 跟随系统（订阅变化） */
export function useOrbTheme(themeMode: string, styleId: string): 'light' | 'dark' {
  const sysDark = useSystemDark()
  return useMemo<'light' | 'dark'>(() => {
    if (styleId === 'ink' || themeMode === 'dark') return 'dark'
    if (themeMode === 'light') return 'light'
    return sysDark ? 'dark' : 'light'
  }, [themeMode, styleId, sysDark])
}
