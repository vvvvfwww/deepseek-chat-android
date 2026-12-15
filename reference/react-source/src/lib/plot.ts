/**
 * 本地函数图像渲染器。
 *
 * 为什么要有它：让模型手写 SVG 画函数图，动辄两千 token、要等十几秒，而且位置和刻度
 * 经常算错。改成模型只给一份很小的 JSON（函数表达式 + 区间 + 标题），这里用几十行
 * 代码现场画坐标系和曲线：生成快一个数量级，数学上也一定准。
 *
 * ```plot
 * {"title":"y = sin x","x":{"min":-6.5,"max":6.5},"curves":[{"expr":"sin(x)","label":"sin x"}]}
 * ```
 */

export interface PlotCurve {
  expr: string
  label?: string
  color?: string
  /** 虚线 */
  dash?: boolean
}

export interface PlotPoint {
  x: number
  y: number
  label?: string
  color?: string
}

export interface PlotSpec {
  title?: string
  x?: { min?: number; max?: number; label?: string }
  y?: { min?: number; max?: number; label?: string }
  curves?: PlotCurve[]
  points?: PlotPoint[]
  /** 是否画网格（默认画） */
  grid?: boolean
}

const W = 400
const H = 300
const PAD = { top: 30, right: 18, bottom: 34, left: 46 }

let plotSeq = 0

const PALETTE = ['#3964FE', '#E5484D', '#12A594', '#F5A524', '#8E4EC6', '#0E7C86']

const ALLOWED = /^[0-9a-zA-Z_+\-*/^().,\s]*$/

const IDENTS: Record<string, string> = {
  sin: 'Math.sin', cos: 'Math.cos', tan: 'Math.tan',
  asin: 'Math.asin', acos: 'Math.acos', atan: 'Math.atan',
  sinh: 'Math.sinh', cosh: 'Math.cosh', tanh: 'Math.tanh',
  sqrt: 'Math.sqrt', abs: 'Math.abs', exp: 'Math.exp',
  log: 'Math.log', ln: 'Math.log', log2: 'Math.log2', log10: 'Math.log10',
  floor: 'Math.floor', ceil: 'Math.ceil', round: 'Math.round', sign: 'Math.sign',
  pi: 'Math.PI', PI: 'Math.PI', e: 'Math.E', E: 'Math.E',
}

/** 把表达式编译成 x → y 的函数；非法表达式返回 null（不抛错，图里少画一条而已） */
export function compileExpr(expr: string): ((x: number) => number) | null {
  const src = String(expr || '').replace(/\s+/g, ' ')
  if (!src || !ALLOWED.test(src)) return null
  let js = src.replace(/\^/g, '**')
  let bad = false
  js = js.replace(/[A-Za-z_][A-Za-z0-9_]*/g, (id) => {
    if (id === 'x') return 'x'
    const mapped = IDENTS[id]
    if (!mapped) { bad = true; return id }
    // 函数名后面必须跟左括号：log(x) 可以，log 单独出现当变量名不行
    return mapped
  })
  if (bad) return null
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function('x', `"use strict"; return (${js});`) as (x: number) => number
    const probe = fn(0.3183098861)
    if (typeof probe !== 'number') return null
    return fn
  } catch {
    return null
  }
}

/** 坐标轴刻度：取 1 / 2 / 5 × 10^n 的整步长，避免出现 0.3333 这种刻度 */
export function niceTicks(min: number, max: number, target = 6): number[] {
  if (!isFinite(min) || !isFinite(max) || max <= min) return []
  const raw = (max - min) / target
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const norm = raw / mag
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag
  const out: number[] = []
  const start = Math.ceil(min / step) * step
  for (let v = start; v <= max + step * 1e-9; v += step) {
    out.push(Math.abs(v) < step * 1e-9 ? 0 : v)
  }
  return out
}

function fmt(v: number): string {
  if (v === 0) return '0'
  const a = Math.abs(v)
  if (a >= 1000 || a < 0.01) return v.toExponential(1).replace('e+', 'e')
  return String(Math.round(v * 1000) / 1000)
}

function esc(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** 解析模型给的 JSON：容忍尾逗号、markdown 包裹和单引号 */
export function parsePlotSpec(raw: string): PlotSpec | null {
  let s = String(raw || '').trim()
  if (!s) return null
  s = s.replace(/^```[a-z]*\s*/i, '').replace(/```$/, '').trim()
  try {
    const v = JSON.parse(s)
    return v && typeof v === 'object' ? (v as PlotSpec) : null
  } catch {
    try {
      const relaxed = s.replace(/,\s*([}\]])/g, '$1').replace(/'/g, '"')
      const v = JSON.parse(relaxed)
      return v && typeof v === 'object' ? (v as PlotSpec) : null
    } catch {
      return null
    }
  }
}

/** 生成 SVG 字符串（调用方负责按不可信内容清洗/内联） */
export function buildPlotSvg(spec: PlotSpec): string {
  const curves = (spec.curves || []).slice(0, 6)
  const points = (spec.points || []).slice(0, 40)

  const xMin = Number.isFinite(spec.x?.min) ? Number(spec.x!.min) : -10
  const xMax = Number.isFinite(spec.x?.max) ? Number(spec.x!.max) : 10
  let x0 = Math.min(xMin, xMax)
  let x1 = Math.max(xMin, xMax)
  // x 区间退化（min == max，模型偶尔写 {"min":5,"max":5}）会让 sx() 除以 0，
  // 整张图坐标全变 NaN；给一个 ±1 的最小跨度
  if (!(x1 - x0 > 1e-12)) { x0 -= 1; x1 += 1 }

  const fns = curves.map(c => compileExpr(c.expr)).filter(Boolean) as ((x: number) => number)[]
  const SAMPLES = 320
  const ys: number[] = []
  const series: (number | null)[][] = fns.map((fn) => {
    const row: (number | null)[] = []
    for (let i = 0; i <= SAMPLES; i++) {
      const x = x0 + ((x1 - x0) * i) / SAMPLES
      let y: number
      try { y = fn(x) } catch { y = NaN }
      const ok = Number.isFinite(y)
      if (ok) ys.push(y)
      row.push(ok ? y : null)
    }
    return row
  })
  const pts = points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y))
  pts.forEach(p => { ys.push(Number(p.y)) })

  let yLo = Number.isFinite(spec.y?.min) ? Number(spec.y!.min) : NaN
  let yHi = Number.isFinite(spec.y?.max) ? Number(spec.y!.max) : NaN
  if (!Number.isFinite(yLo) || !Number.isFinite(yHi)) {
    // 去掉离群点（tan 的渐近线会把范围撑爆），用分位数取范围
    const sorted = ys.filter(v => Number.isFinite(v)).sort((a, b) => a - b)
    if (sorted.length) {
      const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))]
      let lo = Number.isFinite(yLo) ? yLo : q(0.02)
      let hi = Number.isFinite(yHi) ? yHi : q(0.98)
      if (hi - lo < 1e-6) { lo -= 1; hi += 1 }
      const pad = (hi - lo) * 0.08
      if (!Number.isFinite(spec.y?.min)) yLo = lo - pad
      if (!Number.isFinite(spec.y?.max)) yHi = hi + pad
    } else {
      yLo = -1; yHi = 1
    }
  }
  if (yHi <= yLo) { const m = (yHi + yLo) / 2; yLo = m - 1; yHi = m + 1 }

  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const sx = (x: number) => PAD.left + ((x - x0) / (x1 - x0)) * plotW
  const sy = (y: number) => PAD.top + plotH - ((y - yLo) / (yHi - yLo)) * plotH

  const parts: string[] = []
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`)
  // 曲线/点只允许画在图区内：函数超出 y 范围（如 y=x^2 配 y:[0,4]）时
  // 线条不会越过坐标轴压到刻度文字上——这类溢出最容易被看成「错位」
  const clipId = `plot-clip-${++plotSeq}`
  parts.push(`<defs><clipPath id="${clipId}"><rect x="${PAD.left}" y="${PAD.top}" width="${plotW}" height="${plotH}"/></clipPath></defs>`)

  const showGrid = spec.grid !== false
  const xt = niceTicks(x0, x1, 6)
  const yt = niceTicks(yLo, yHi, 5)

  if (showGrid) {
    for (const t of xt) {
      parts.push(`<line x1="${sx(t).toFixed(1)}" y1="${PAD.top}" x2="${sx(t).toFixed(1)}" y2="${PAD.top + plotH}" stroke="#eef1f6" stroke-width="1"/>`)
    }
    for (const t of yt) {
      parts.push(`<line x1="${PAD.left}" y1="${sy(t).toFixed(1)}" x2="${PAD.left + plotW}" y2="${sy(t).toFixed(1)}" stroke="#eef1f6" stroke-width="1"/>`)
    }
  }

  // 坐标轴：范围包含 0 时画在 0 处，否则贴边
  const ax = yLo <= 0 && yHi >= 0 ? sy(0) : (yLo > 0 ? PAD.top + plotH : PAD.top)
  const ay = x0 <= 0 && x1 >= 0 ? sx(0) : (x0 > 0 ? PAD.left : PAD.left + plotW)
  parts.push(`<line x1="${PAD.left}" y1="${ax.toFixed(1)}" x2="${PAD.left + plotW}" y2="${ax.toFixed(1)}" stroke="#3a4152" stroke-width="1.4"/>`)
  parts.push(`<line x1="${ay.toFixed(1)}" y1="${PAD.top}" x2="${ay.toFixed(1)}" y2="${PAD.top + plotH}" stroke="#3a4152" stroke-width="1.4"/>`)

  for (const t of xt) {
    const px = sx(t)
    parts.push(`<line x1="${px.toFixed(1)}" y1="${(ax - 3).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(ax + 3).toFixed(1)}" stroke="#3a4152" stroke-width="1.2"/>`)
    parts.push(`<text x="${px.toFixed(1)}" y="${(ax + 15).toFixed(1)}" font-size="10" fill="#6b7280" text-anchor="middle" font-family="system-ui, sans-serif">${esc(fmt(t))}</text>`)
  }
  for (const t of yt) {
    const py = sy(t)
    parts.push(`<line x1="${(ay - 3).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(ay + 3).toFixed(1)}" y2="${py.toFixed(1)}" stroke="#3a4152" stroke-width="1.2"/>`)
    parts.push(`<text x="${(PAD.left - 6).toFixed(1)}" y="${(py + 3.5).toFixed(1)}" font-size="10" fill="#6b7280" text-anchor="end" font-family="system-ui, sans-serif">${esc(fmt(t))}</text>`)
  }

  // 曲线：遇到 NaN/Infinity 断开，避免竖直连线
  const body: string[] = []
  series.forEach((row, ci) => {
    const color = curves[ci]?.color || PALETTE[ci % PALETTE.length]
    const dash = curves[ci]?.dash ? ' stroke-dasharray="5 4"' : ''
    let d = ''
    let pen = false
    row.forEach((y, i) => {
      if (y == null) { pen = false; return }
      const px = sx(x0 + ((x1 - x0) * i) / SAMPLES)
      const py = sy(Math.max(yLo - 1, Math.min(yHi + 1, y)))
      d += `${pen ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`
      pen = true
    })
    if (d) {
      body.push(`<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"${dash}/>`)
    }
  })

  pts.forEach((p, i) => {
    const color = p.color || PALETTE[(i + 2) % PALETTE.length]
    // 模型给的点常常落在区间外：夹到绘图区内，否则点和标签会被裁掉、什么也看不到
    const px = sx(Math.min(x1, Math.max(x0, Number(p.x))))
    const py = sy(Math.min(yHi, Math.max(yLo, Number(p.y))))
    body.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.4" fill="${esc(color)}"/>`)
    if (p.label) {
      body.push(`<text x="${(px + 6).toFixed(1)}" y="${(py - 6).toFixed(1)}" font-size="10" fill="#4b5563" font-family="system-ui, sans-serif">${esc(p.label)}</text>`)
    }
  })

  if (body.length) parts.push(`<g clip-path="url(#${clipId})">${body.join('')}</g>`)

  if (spec.title) {
    parts.push(`<text x="${PAD.left}" y="18" font-size="13" font-weight="600" fill="#1f2733" font-family="system-ui, sans-serif">${esc(spec.title)}</text>`)
  }

  // 图例（两条以上曲线才画，单条用标题就够了）
  const labeled = curves.filter(c => c.label)
  if (labeled.length > 1) {
    labeled.slice(0, 4).forEach((c, i) => {
      const cy = PAD.top + 10 + i * 15
      const color = c.color || PALETTE[curves.indexOf(c) % PALETTE.length]
      parts.push(`<line x1="${W - 96}" y1="${cy}" x2="${W - 78}" y2="${cy}" stroke="${esc(color)}" stroke-width="2.2"/>`)
      parts.push(`<text x="${W - 72}" y="${cy + 3.5}" font-size="10" fill="#4b5563" font-family="system-ui, sans-serif">${esc(c.label || '')}</text>`)
    })
  }

  if (spec.x?.label) {
    parts.push(`<text x="${PAD.left + plotW}" y="${H - 4}" font-size="10" fill="#6b7280" text-anchor="end" font-family="system-ui, sans-serif">${esc(spec.x.label)}</text>`)
  }
  if (spec.y?.label) {
    parts.push(`<text x="12" y="${PAD.top + 10}" font-size="10" fill="#6b7280" font-family="system-ui, sans-serif">${esc(spec.y.label)}</text>`)
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${parts.join('')}</svg>`
}
