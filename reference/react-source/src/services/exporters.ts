/**
 * 导出器：会话 → xlsx / PDF
 *
 * xlsx：用 fileParsers 同款 xlsx mini 包（已有依赖；读是它的老本行，
 *       write({bookType:'xlsx'}) 也能出标准 xlsx —— ZIP 容器 + sheet XML）。
 *       落盘走 nativeSaveFile（APK 原生写 下载/DSH-Go/）或 <a download>。
 * PDF：不引第三方库（jsPDF 对中文要另带 10MB+ 字体，包体积不可接受）。
 *       APK 走 Android 系统打印框架（PrintManager → 系统面板「另存为 PDF」，
 *       中文/emoji/表格全由系统渲染，零依赖、零体积）；网页版 window.print()。
 *       两者都用 global.css 末尾的 @media print 样式裁剪成「只有消息正文」。
 */
import type { ChatMessage, Conversation } from '../types'
import { nativeSaveFile } from './nativeBridge'
import { toast } from '../store/ui'

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

const safeName = (s: string) => s.replace(/[\\/:*?"<>|\n\r]+/g, '_').trim().slice(0, 60) || '对话'

/** Excel 单元格上限 32767 字符，超了会被库截断或损坏文件，这里显式裁剪 */
const cell = (s: string) => {
  const t = (s || '').replace(/\r\n?/g, '\n')
  return t.length > 32000 ? t.slice(0, 32000) + '\n…（内容过长已截断）' : t
}

const fmtTime = (t?: number) =>
  t ? new Date(t).toLocaleString('zh-CN', { hour12: false }) : ''

const who = (m: ChatMessage) => (m.role === 'user' ? '用户' : 'DeepSeek')

/** 从消息 content 里抠出 markdown 表格 → 二维数组；没有表格返回 null */
export function extractMdTables(text: string): string[][][] | null {
  if (!text || text.indexOf('|') < 0) return null
  const tables: string[][][] = []
  let rows: string[][] | null = null
  const splitRow = (line: string): string[] => {
    let s = line.trim()
    if (s.startsWith('|')) s = s.slice(1)
    if (s.endsWith('|')) s = s.slice(0, -1)
    return s.split('|').map(c => c.trim().replace(/^[*_`]+|[*_`]+$/g, ''))
  }
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    // 分隔行 |---|---| 说明上一行是表头
    const isSep = /^\|?[\s:|-]+\|?$/.test(line) && line.indexOf('-') >= 0
    const isRow = /^\|.*\|$/.test(line)
    if (isSep) {
      // 分隔行 |---|---| 属于当前表格，不能当成表格结束——否则数据行会另起一张表
      continue
    }
    if (isRow) {
      if (!rows) { rows = []; tables.push(rows) }
      rows.push(splitRow(line))
    } else {
      rows = null
    }
  }
  return tables.length ? tables : null
}

/** 单会话 → xlsx：Sheet「对话记录」逐条消息 + 每个 markdown 表格各一个 sheet（最多 8 个） */
export async function exportConversationXlsx(conv: Conversation): Promise<void> {
  if (!conv.messages.length) { toast('这个对话还没有内容', 'error'); return }
  const lib = await loadXlsx()
  const wb = lib.utils.book_new()

  const flow: (string | number)[][] = [['#', '角色', '时间', '内容']]
  conv.messages.forEach((m, i) => {
    flow.push([i + 1, who(m), fmtTime(m.createdAt), cell(m.content)])
  })
  lib.utils.book_append_sheet(wb, lib.utils.aoa_to_sheet(flow), '对话记录')

  let n = 0
  outer: for (const m of conv.messages) {
    const tables = extractMdTables(m.content || '')
    if (!tables) continue
    for (const rows of tables) {
      if (n >= 8) break outer
      n++
      lib.utils.book_append_sheet(wb, lib.utils.aoa_to_sheet(rows), `表格${n}`)
    }
  }

  saveBinary(safeName(conv.title) + '.xlsx', lib.write(wb, { bookType: 'xlsx', type: 'array' }))
}

/** 全部会话 → xlsx：Sheet「清单」+ 每个会话一个记录 sheet */
export async function exportAllConversationsXlsx(convs: Conversation[]): Promise<void> {
  const list = convs.filter(c => c.messages.length)
  if (!list.length) { toast('没有可导出的对话', 'error'); return }
  const lib = await loadXlsx()
  const wb = lib.utils.book_new()

  const idx: (string | number)[][] = [['#', '标题', '文件夹', '置顶', '创建时间', '更新时间', '消息数']]
  const used = new Set<string>(['清单'])
  list.forEach((c, i) => {
    idx.push([i + 1, c.title || '未命名', c.folderId || '', c.pinned ? '是' : '',
      fmtTime(c.createdAt), fmtTime(c.updatedAt), c.messages.length])

    let base = (c.title || '未命名').replace(/[\\/?*[\]:]/g, '_').slice(0, 24) || '对话'
    let nm = base
    for (let k = 2; used.has(nm); k++) nm = base.slice(0, 21) + '_' + k
    used.add(nm)

    const rows: (string | number)[][] = [['#', '角色', '时间', '内容']]
    c.messages.forEach((m, j) => rows.push([j + 1, who(m), fmtTime(m.createdAt), cell(m.content)]))
    lib.utils.book_append_sheet(wb, lib.utils.aoa_to_sheet(rows), nm)
  })
  lib.utils.book_append_sheet(wb, lib.utils.aoa_to_sheet(idx), '清单')

  const d = new Date()
  const p2 = (x: number) => String(x).padStart(2, '0')
  const name = `DeepSeekChat-对话-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.xlsx`
  saveBinary(name, lib.write(wb, { bookType: 'xlsx', type: 'array' }))
}

/** xlsx mini 包是 CJS 产物：ESM 下命名空间里真身挂在 default 上（读侧 fileParsers 同款处理） */
async function loadXlsx(): Promise<any> {
  const mod: any = await import('xlsx/dist/xlsx.mini.min.js')
  return mod.default ?? mod
}

/** 二进制落盘：APK 走原生（data: base64 交给 DownloadListener，与 md 导出同通道），网页 <a download> */
function saveBinary(name: string, buf: ArrayBuffer) {
  if (nativeSaveFile(name, XLSX_MIME, buf)) return
  const u8 = new Uint8Array(buf)
  let bin = ''
  const CHUNK = 0x8000
  for (let i = 0; i < u8.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + CHUNK)) as unknown as number[])
  }
  const a = document.createElement('a')
  a.href = 'data:' + XLSX_MIME + ';base64,' + btoa(bin)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  toast('已导出 ' + name)
}

/**
 * 导出 PDF：打印面板里选「另存为 PDF」。
 * 先让 App 把分页展开、思考过程都打开（dsh:print-prepare），再调系统打印，
 * 否则只打印到当前已渲染的那一页（分页 60 条）。
 */
export async function exportConversationPdf(conv: Conversation): Promise<void> {
  if (!conv.messages.length) { toast('这个对话还没有内容', 'error'); return }
  const title = safeName(conv.title)
  const prevTitle = document.title
  // 打印面板默认用它当文件名
  document.title = title
  window.dispatchEvent(new Event('dsh:print-prepare'))
  // 两帧 + 一小段：等 React 把全部消息渲染进 DOM
  await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 260))))

  const restore = () => { document.title = prevTitle }
  const w = window as any
  if (w.DshNative && typeof w.DshNative.printPage === 'function') {
    try {
      w.DshNative.printPage()
      toast('在打印面板里点「另存为 PDF」')
    } catch {
      toast('打印不可用', 'error')
    }
    window.setTimeout(restore, 1500)
    return
  }
  // 网页版：window.print() 在主流浏览器里会阻塞到打印面板关闭，
  // 返回后补发一次 afterprint，让 App 立刻收起 .printing 与展开的分页
  window.addEventListener('afterprint', restore, { once: true })
  try { window.print() } catch { /* WebView 里没有 print 实现 */ }
  window.dispatchEvent(new Event('afterprint'))
  window.setTimeout(restore, 1500)
}
