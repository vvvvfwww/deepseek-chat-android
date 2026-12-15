import { useEffect, useRef, useState } from 'react'

/**
 * 毛玻璃调参面板（仅网页预览用）。
 *
 * 只在地址栏带 ?tune=1 时由 App 懒加载，APK 里永远不渲染。
 * 三个滑杆实时改写根节点上的 CSS 变量，改完的数值会写进 localStorage，
 * 方便定稿后把数字抄回 theme.css。
 */
type Tune = { alpha: number; blur: number; sat: number }

const KEY = 'deepseek-glass-tune'
const DEFAULTS: Tune = { alpha: 14, blur: 14, sat: 180 }

function read(): Tune {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (raw && typeof raw.alpha === 'number') {
      return {
        alpha: clamp(raw.alpha, 0, 60),
        blur: clamp(raw.blur, 0, 40),
        sat: clamp(raw.sat, 100, 300),
      }
    }
  } catch { /* 坏数据直接用默认值 */ }
  return { ...DEFAULTS }
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.round(v)))
}

function apply(t: Tune) {
  const root = document.documentElement
  root.style.setProperty('--glass-alpha', String(t.alpha / 100))
  root.style.setProperty('--glass-blur', `blur(${t.blur}px) saturate(${t.sat}%)`)
}

export function GlassTuner() {
  const [open, setOpen] = useState(false)
  const [t, setT] = useState<Tune>(read)
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    apply(t)
    localStorage.setItem(KEY, JSON.stringify(t))
  }, [t])

  const set = (patch: Partial<Tune>) => setT(cur => ({ ...cur, ...patch }))

  const copy = async () => {
    const text = `--glass-alpha: ${(t.alpha / 100).toFixed(2)};\n--glass-blur: blur(${t.blur}px) saturate(${t.sat}%);`
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // 剪贴板被拒时退化成选中文本，用户自己复制
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1600)
  }

  if (!open) {
    return (
      <button className="glass-tuner-fab" onClick={() => setOpen(true)} aria-label="打开毛玻璃调参面板">
        玻璃 {t.alpha}% · {t.blur}px
      </button>
    )
  }

  return (
    <div className="glass-tuner" role="dialog" aria-label="毛玻璃调参面板">
      <div className="glass-tuner-head">
        <span className="glass-tuner-title">毛玻璃调参</span>
        <button className="glass-tuner-close" onClick={() => setOpen(false)} aria-label="收起面板">收起</button>
      </div>

      <label className="glass-tuner-row">
        <span>透明度 <b>{t.alpha}%</b></span>
        <input
          type="range" min={0} max={60} step={1} value={t.alpha}
          onChange={e => set({ alpha: Number(e.target.value) })}
          aria-label="透明度"
        />
      </label>

      <label className="glass-tuner-row">
        <span>模糊 <b>{t.blur}px</b></span>
        <input
          type="range" min={0} max={40} step={1} value={t.blur}
          onChange={e => set({ blur: Number(e.target.value) })}
          aria-label="模糊半径"
        />
      </label>

      <label className="glass-tuner-row">
        <span>饱和度 <b>{t.sat}%</b></span>
        <input
          type="range" min={100} max={300} step={5} value={t.sat}
          onChange={e => set({ sat: Number(e.target.value) })}
          aria-label="饱和度"
        />
      </label>

      <div className="glass-tuner-foot">
        <button onClick={copy}>{copied ? '已复制' : '复制数值'}</button>
        <button onClick={() => setT({ ...DEFAULTS })}>重置</button>
      </div>
      <p className="glass-tuner-note">调好后告诉我，或点「复制数值」把结果发我，我写回代码。</p>
    </div>
  )
}
