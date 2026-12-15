// 文件解析服务：PDF / Excel / Word(.docx) / zip —— 全部懒加载，不进首屏 chunk
const MAX_CHARS = 20000

/** 截断到 MAX_CHARS，返回 { text, truncated } */
function cap(text: string): { text: string; truncated: boolean } {
  if (text.length <= MAX_CHARS) return { text, truncated: false }
  return { text: text.slice(0, MAX_CHARS), truncated: true }
}

/** PDF：逐页提取文字（文字版 PDF；扫描件提不出） */
// Vite 把 worker 打成独立 URL 资源
// eslint-disable-next-line @typescript-eslint/no-explicit-any
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

export async function parsePdf(file: File): Promise<{ text: string; truncated: boolean }> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const buf = await file.arrayBuffer()
  // destroy() 在 loadingTask 上，不在 document 上
  const task = pdfjs.getDocument({ data: new Uint8Array(buf) })
  const doc = await task.promise
  try {
  const parts: string[] = []
  let total = 0
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const tc = await page.getTextContent()
    // 按原文顺序拼接（pdfjs 已按排版序返回 items）
    let lastY: number | null = null
    let line = ''
    for (const item of tc.items as Array<{ str?: string; transform?: number[] }>) {
      if (!item.str) continue
      const y = item.transform?.[5] ?? null
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 2) {
        // 先累计长度再清空（原来顺序反了，total 永远是 0，截断保护形同虚设）
        total += line.length
        parts.push(line)
        line = ''
      }
      line += item.str
      lastY = y
      if (total > MAX_CHARS + 2000) break
    }
    if (line) { total += line.length; parts.push(line) }
    parts.push('') // 页间空行
    if (total > MAX_CHARS + 2000) break
  }
  return cap(parts.join('\n'))
  } finally {
    // pdfjs 会持有 worker 与页面资源，不 destroy 会一直挂在内存里
    try { await task.destroy() } catch { /* 忽略 */ }
  }
}

/** Excel/CSV：每个 sheet 转 Markdown 表格 */
export async function parseExcel(file: File): Promise<{ text: string; truncated: boolean }> {
  // xlsx mini 版（不带 ODS/公式回写等），chunk 体积 429K → ~250K，读取 xlsx/csv 能力不变
  const XLSX = await import('xlsx/dist/xlsx.mini.min.js')
  const buf = await file.arrayBuffer()
  const wb = XLSX.read(buf, { type: 'array', cellDates: true, cellNF: false, cellText: false })
  const out: string[] = []
  for (const name of wb.SheetNames) {
    const ws = wb.Sheets[name]
    if (!ws) continue
    const rows: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', blankrows: false })
    if (rows.length === 0) continue
    out.push(`## ${name}\n`)
    // Markdown 表格：第一行做表头
    const toRow = (r: unknown[]) => '| ' + r.map(c => String(c ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ') + ' |'
    out.push(toRow(rows[0]))
    out.push('|' + rows[0].map(() => ' --- ').join('|') + '|')
    for (const r of rows.slice(1)) out.push(toRow(r))
    out.push('')
    if (out.join('\n').length > MAX_CHARS + 2000) break
  }
  return cap(out.join('\n').trim())
}

/** Word .docx → 纯文本 */
export async function parseDocx(file: File): Promise<{ text: string; truncated: boolean }> {
  const mammoth = await import('mammoth')
  const buf = await file.arrayBuffer()
  const res = await mammoth.extractRawText({ arrayBuffer: buf })
  return cap(res.value.trim())
}

/** zip：列出文件清单，小文本文件(.txt/.md/.csv/.json/.log)解出内容拼接 */
export async function parseZip(file: File): Promise<{ text: string; truncated: boolean }> {
  const { unzip, strFromU8 } = await import('fflate')
  const buf = new Uint8Array(await file.arrayBuffer())
  const TEXT_RE = /\.(txt|md|markdown|csv|json|log|xml|yml|yaml|html|js|ts|py|sql|ini|toml)$/i
  const ENTRY_CAP = 200 * 1024     // 单个文件解压上限
  const TOTAL_CAP = 2 * 1024 * 1024 // 整包解压总预算（防压缩炸弹）
  const allNames: string[] = []
  let budget = TOTAL_CAP
  // 关键：在解压阶段就过滤，而不是先整体 unzip 再挑。
  // 否则一个 1KB 的压缩炸弹能把浏览器内存撑爆（原来就是这么写的）。
  const entries = await new Promise<Record<string, Uint8Array>>((resolve, reject) => {
    unzip(buf, {
      filter: (f) => {
        if (!f.name || f.name.endsWith('/')) return false
        allNames.push(f.name)
        if (!TEXT_RE.test(f.name)) return false
        if (f.originalSize > ENTRY_CAP) return false
        if (f.originalSize > budget) return false
        budget -= f.originalSize
        return true
      },
    }, (err, data) => (err ? reject(err) : resolve(data)))
  })
  const names = allNames
  const out: string[] = [`压缩包共 ${names.length} 个文件：`, ...names.slice(0, 100).map(n => `- ${n}`), '']
  for (const name of names) {
    const data = entries[name]
    if (!data) continue // 被 filter 挡掉（非文本 / 太大 / 超预算）
    out.push(`### ${name}\n`)
    out.push(strFromU8(data).slice(0, 8000))
    out.push('')
    if (out.join('\n').length > MAX_CHARS + 2000) break
  }
  return cap(out.join('\n').trim())
}

export type FileParser = (file: File) => Promise<{ text: string; truncated: boolean }>

/** 按文件名分派解析器；不支持返回 null */
export function pickParser(name: string): FileParser | null {
  const n = name.toLowerCase()
  if (n.endsWith('.pdf')) return parsePdf
  if (n.endsWith('.xlsx') || n.endsWith('.xls')) return parseExcel
  if (n.endsWith('.docx')) return parseDocx
  if (n.endsWith('.zip')) return parseZip
  return null
}
