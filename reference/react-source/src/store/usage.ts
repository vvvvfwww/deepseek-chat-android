import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** 一次请求的用量记录（全部本地保存，不上传） */
export interface UsageEntry {
  id: string
  /** 结束时间戳 */
  t: number
  model: string
  /** 本轮发送的全部消息字符数 */
  pChars: number
  /** 本轮回复字符数 */
  cChars: number
  /** 估算的输入 token */
  pTok: number
  /** 估算的输出 token */
  cTok: number
  /** 耗时（毫秒） */
  ms: number
  /** 是否正常产出内容（中断/报错为 false） */
  ok: boolean
  /** 实际发出的思考档位参数（没发为 null） */
  effort?: string | null
  /** 从发请求到收到第一个字节 */
  firstByteMs?: number | null
  /** 第一个 / 最后一个思考增量到达时间（诊断「思考卡住」用） */
  firstThinkMs?: number | null
  lastThinkMs?: number | null
  thinkChars?: number
  contentChars?: number
  /** done | incomplete | error | abort */
  end?: string
}

interface UsageState {
  entries: UsageEntry[]
  add: (e: Omit<UsageEntry, 'id'>) => void
  clear: () => void
}

/** 只保留最近 500 条，避免 localStorage 无限膨胀 */
const MAX_ENTRIES = 500

/**
 * token 估算：DeepSeek 的分词器里，一个汉字大致 0.6 token，
 * 一个其他可见字符（英文/数字/符号）大致 0.26 token，代码块会略低。
 * 只用于趋势观察，界面上标注「估算」。
 */
export function estTokens(text: string): number {
  if (!text) return 0
  let cjk = 0
  let other = 0
  for (const ch of text) {
    const c = ch.codePointAt(0) ?? 0
    if (c >= 0x2e80) cjk++
    else if (c !== 10 && c !== 13) other++
  }
  return Math.ceil(cjk * 0.62 + other * 0.26)
}

export const useUsageStore = create<UsageState>()(
  persist(
    set => ({
      entries: [],
      add: e =>
        set(s => ({
          entries: [
            { ...e, id: Math.random().toString(36).slice(2, 10) },
            ...s.entries,
          ].slice(0, MAX_ENTRIES),
        })),
      clear: () => set({ entries: [] }),
    }),
    {
      name: 'deepseek-usage',
      partialize: s => ({ entries: s.entries }),
    }
  )
)

export const recordUsage = (e: Omit<UsageEntry, 'id'>) => useUsageStore.getState().add(e)

/** 某天 0 点的时间戳（本地时区） */
function dayStart(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export interface DayBucket {
  /** 当天 0 点 */
  day: number
  count: number
  pTok: number
  cTok: number
  ms: number
  ok: number
}

/** 最近 days 天（含今天）的按天汇总，最旧在前 */
export function lastDays(entries: UsageEntry[], days: number): DayBucket[] {
  const today = dayStart(Date.now())
  const out: DayBucket[] = []
  for (let i = days - 1; i >= 0; i--) {
    const day = today - i * 86400000
    out.push({ day, count: 0, pTok: 0, cTok: 0, ms: 0, ok: 0 })
  }
  const first = out[0].day
  for (const e of entries) {
    const idx = Math.round((dayStart(e.t) - first) / 86400000)
    if (idx < 0 || idx >= out.length) continue
    const b = out[idx]
    b.count++
    b.pTok += e.pTok
    b.cTok += e.cTok
    b.ms += e.ms
    if (e.ok) b.ok++
  }
  return out
}

export interface UsageTotals {
  count: number
  pTok: number
  cTok: number
  msAvg: number
  okRate: number
}

export function totals(entries: UsageEntry[]): UsageTotals {
  let count = 0
  let pTok = 0
  let cTok = 0
  let ms = 0
  let ok = 0
  for (const e of entries) {
    count++
    pTok += e.pTok
    cTok += e.cTok
    ms += e.ms
    if (e.ok) ok++
  }
  return {
    count,
    pTok,
    cTok,
    msAvg: count ? Math.round(ms / count) : 0,
    okRate: count ? Math.round((ok / count) * 100) : 0,
  }
}
