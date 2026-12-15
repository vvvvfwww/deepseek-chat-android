// 体积优化：KaTeX 只保留 woff2 字体（现代 WebView/浏览器都支持），
// 删掉 CSS 里作为回退的 woff/ttf，dist 里可省约 1MB。
import { readdirSync, statSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'

const dir = join(process.cwd(), 'dist', 'assets')
let removed = 0
let saved = 0
for (const f of readdirSync(dir)) {
  if (/^KaTeX_.*\.(ttf|woff)$/.test(f)) {
    const p = join(dir, f)
    saved += statSync(p).size
    unlinkSync(p)
    removed++
  }
}
console.log(`prune-katex: removed ${removed} files, saved ${(saved / 1024).toFixed(0)} KB`)
