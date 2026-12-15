/**
 * 一次请求的「时间线痕迹」：只留最近一次，供用量统计/诊断显示。
 * 排查「思考卡住 / 没反应」时，看首包耗时、思考最后更新时间、结束原因就够了。
 */
export interface StreamTrace {
  /** 实际发出去的模型名（可能被思考开关替换成 reasoner） */
  model: string
  /** 实际发出的思考档位参数；null 表示没发 */
  effort: string | null
  /** 是否走原生桥（APK） */
  native: boolean
  apiKind: string
  /** 从发请求到收到第一个字节 */
  firstByteMs: number | null
  /** 第一个思考增量到达时间 */
  firstThinkMs: number | null
  /** 最后一个思考增量到达时间（关键：和结束时间的差值说明「最后 N 秒没有新思考」） */
  lastThinkMs: number | null
  thinkChunks: number
  thinkChars: number
  contentChars: number
  /** done | incomplete | error | abort | unknown */
  end: string
  /** 整个请求总耗时 */
  totalMs: number
}

let last: StreamTrace | null = null

export const setTrace = (t: StreamTrace): void => { last = t }
export const getLastTrace = (): StreamTrace | null => last
export const takeTrace = (): StreamTrace | null => { const t = last; last = null; return t }

/** 一行可读摘要，给「复制诊断」用 */
export function formatTrace(tr: StreamTrace, at: number): string {
  const s = (ms: number | null) => (ms === null ? '—' : (ms / 1000).toFixed(1) + 's')
  return [
    new Date(at).toLocaleString('zh-CN'),
    `模型=${tr.model}`,
    `思考参数=${tr.effort ?? '未发'}`,
    `通道=${tr.native ? '原生' : 'Web'}/${tr.apiKind}`,
    `首包=${s(tr.firstByteMs)}`,
    `思考=${tr.thinkChunks}段/${tr.thinkChars}字（首${s(tr.firstThinkMs)} 末${s(tr.lastThinkMs)}）`,
    `正文=${tr.contentChars}字`,
    `结束=${tr.end}`,
    `总耗时=${s(tr.totalMs)}`,
  ].join(' · ')
}
