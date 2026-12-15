import { memo, useState, useEffect, useRef, useCallback, type SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import { parsePlotSpec, buildPlotSvg } from '../lib/plot'
// 只注册常用语言子集（替代默认 ~35 语言的 common 包），缩小 chunk
import hljsJavascript from 'highlight.js/lib/languages/javascript'
import hljsTypescript from 'highlight.js/lib/languages/typescript'
import hljsPython from 'highlight.js/lib/languages/python'
import hljsJava from 'highlight.js/lib/languages/java'
import hljsC from 'highlight.js/lib/languages/c'
import hljsCpp from 'highlight.js/lib/languages/cpp'
import hljsCsharp from 'highlight.js/lib/languages/csharp'
import hljsGo from 'highlight.js/lib/languages/go'
import hljsRust from 'highlight.js/lib/languages/rust'
import hljsPhp from 'highlight.js/lib/languages/php'
import hljsRuby from 'highlight.js/lib/languages/ruby'
import hljsSwift from 'highlight.js/lib/languages/swift'
import hljsKotlin from 'highlight.js/lib/languages/kotlin'
import hljsSql from 'highlight.js/lib/languages/sql'
import hljsBash from 'highlight.js/lib/languages/bash'
import hljsJson from 'highlight.js/lib/languages/json'
import hljsYaml from 'highlight.js/lib/languages/yaml'
import hljsXml from 'highlight.js/lib/languages/xml'
import hljsCss from 'highlight.js/lib/languages/css'
import hljsMarkdown from 'highlight.js/lib/languages/markdown'
import hljsDockerfile from 'highlight.js/lib/languages/dockerfile'
import hljsDiff from 'highlight.js/lib/languages/diff'
import hljsIni from 'highlight.js/lib/languages/ini'
import 'highlight.js/styles/github-dark.css'
import { copyText } from '../services/clipboard'
import { toast } from '../store/ui'
import 'katex/dist/katex.min.css'

const HL_LANGS: Record<string, any> = {
  javascript: hljsJavascript, typescript: hljsTypescript, python: hljsPython,
  java: hljsJava, c: hljsC, cpp: hljsCpp, csharp: hljsCsharp, go: hljsGo,
  rust: hljsRust, php: hljsPhp, ruby: hljsRuby, swift: hljsSwift,
  kotlin: hljsKotlin, sql: hljsSql, bash: hljsBash, json: hljsJson,
  yaml: hljsYaml, xml: hljsXml, css: hljsCss, markdown: hljsMarkdown,
  dockerfile: hljsDockerfile, diff: hljsDiff, ini: hljsIni,
}

function toText(node: any): string {
  if (node == null || node === false) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(toText).join('')
  if (typeof node === 'object' && node.props) return toText(node.props.children)
  return ''
}

/**
 * 清洗 SVG 源码后直接内联进 DOM（而不是塞进 <img src="data:...">）。
 * 手机 WebView 里 data: SVG 常因缺 xmlns / 编码问题解码失败（显示成裂图），
 * 内联进 HTML 则按 HTML 解析规则容错，且天然是矢量、可直接用 CSS 缩放。
 * 内联意味着源码会进入文档，所以要先去掉脚本、事件属性等可执行内容。
 */
function sanitizeSvg(svg: string): string {
  let out = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:href|xlink:href)\s*=\s*("\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '')
  // 内联时缺 xmlns 浏览器也能画，但补上后「复制 SVG」导出的文件才合法
  if (!/xmlns\s*=/.test(out)) out = out.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')
  // 没有 viewBox 但有像素宽高时补一个：否则 CSS 的 width:100% 只按固有尺寸缩放，
  // 模型把 width 写成百分比 / 只写一边时图形会被拉伸，看上去就是「错位」
  const head = /<svg\b[^>]*>/i.exec(out)?.[0] ?? ''
  if (head && !/viewBox\s*=/i.test(head)) {
    const num = (name: string) => {
      const m = new RegExp(name + '\\s*=\\s*"\\s*(\\d+(?:\\.\\d+)?)(?:px)?\\s*"', 'i').exec(head)
      return m ? Number(m[1]) : 0
    }
    const w = num('width'), h = num('height')
    if (w > 0 && h > 0) {
      out = out.replace(head, head.replace(/<svg\b/i, `<svg viewBox="0 0 ${w} ${h}"`))
    }
  }
  return out.trim()
}

/**
 * 判断 svg 代码块该怎么显示：
 * none    → 还是代码（模型没用 svg，或代码块刚开还没写出 <svg>）
 * partial → 流式过程中还缺 </svg>：也当图渲染，边收边画
 * done    → 完整图形
 * 早期版本在 partial 阶段显示高亮代码块，2KB 的 SVG 每 50ms 重排重高亮一次，
 * 手机上就是明显的「卡着不动」，所以一开始画就切到图形。
 */
function svgState(lang: string, code: string): 'none' | 'partial' | 'done' {
  if (lang.toLowerCase() !== 'svg') return 'none'
  if (!/<svg[\s>]/i.test(code)) return 'none'
  return /<\/svg>/i.test(code) ? 'done' : 'partial'
}

/** 未闭合的源码截到最后一个完整的标签，避免把半截属性喂给解析器 */
function clipToLastTag(svg: string): string {
  const i = svg.lastIndexOf('>')
  return i >= 0 ? svg.slice(0, i + 1) : ''
}

/**
 * 很多模型用 LaTeX 的 \[ ... \] / \( ... \) 写公式，remark-math 只认 $$ 和 $，
 * 不转换的话公式会原样显示成「[ N_{CD}=-20\text{kN} ]」这样的乱码。
 * 代码块内部不动，免得改坏代码里的反斜杠。
 */
function normalizeMath(src: string): string {
  if (!src || (!src.includes('\\[') && !src.includes('\\('))) return src
  const out: string[] = []
  let inFence = false
  let buf = ''
  const flush = () => {
    if (!buf) return
    out.push(
      buf
        .replace(/\\\[([\s\S]+?)\\\]/g, (_m, x) => `\n$$\n${String(x).trim()}\n$$\n`)
        .replace(/\\\(([\s\S]+?)\\\)/g, (_m, x) => `$${String(x).trim()}$`),
    )
    buf = ''
  }
  for (const line of src.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { flush(); inFence = !inFence; out.push(line); continue }
    if (inFence) out.push(line)
    else buf += (buf ? '\n' : '') + line
  }
  flush()
  return out.join('\n')
}

function CodeBlock({ children, className, ...props }: any) {
  const [copied, setCopied] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const lang = /language-(\w+)/.exec(className || '')?.[1] ?? ''
  
  const handleCopy = async () => {
    // 从 React 子树里取出纯文本：代码块可能被 rehype-highlight 拆成多层 span，
    // 走 props.node.children[0].children[0].value 会拿到空串。
    const code = toText(children) || props?.node?.children?.[0]?.children?.[0]?.value || ''
    const ok = await copyText(code)
    if (!ok) { toast('复制失败，请长按选择代码手动复制', 'error'); return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const svgSource = toText(children)

  // ```plot：模型只给一份小 JSON（函数表达式 + 区间），这里现场生成坐标系和曲线。
  // 比让模型手写 SVG 快一个数量级，而且刻度、采样点一定是准的。
  if (lang.toLowerCase() === 'plot') {
    const spec = parsePlotSpec(svgSource)
    // JSON 还没写完（流式中）就先占位，别闪一下源码
    const pending = !spec && !/\}\s*$/.test(svgSource.trim())
    if (spec || pending) {
      const markup = spec ? sanitizeSvg(buildPlotSvg(spec)) : ''
      return (
        <>
          <div className="svg-block">
            <div className="code-block-header">
              <span className="code-lang">函数图{pending && <em className="svg-drawing">生成中…</em>}</span>
              <button
                className="code-copy-btn"
                onClick={async () => {
                  // 复制完整 <svg>：只给内部元素的话，粘进文件打不开
                  const ok = await copyText(markup)
                  if (!ok) { toast('复制失败，请长按选择手动复制', 'error'); return }
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                }}
              >
                {copied ? '已复制' : '复制'}
              </button>
            </div>
            <button
              type="button"
              className="svg-render-btn"
              aria-label="全屏查看图表"
              onClick={() => spec && setFullscreen(true)}
            >
              <span
                className={spec ? 'svg-render' : 'svg-render svg-render-pending'}
                dangerouslySetInnerHTML={{ __html: markup }}
              />
            </button>
          </div>
          {fullscreen && createPortal(
            <div className="svg-lightbox" role="dialog" aria-label="图表预览" onClick={() => setFullscreen(false)}>
              <div className="svg-lightbox-svg" dangerouslySetInnerHTML={{ __html: markup }} />
              <span className="svg-lightbox-hint">点击关闭</span>
            </div>,
            document.body,
          )}
        </>
      )
    }
  }

  const state = svgState(lang, svgSource)
  const renderAsSvg = state !== 'none'
  // 先清洗再判断宽高比：sanitizeSvg 会给缺 viewBox 的图补上，按源码算会漏掉这类超宽图
  const svgMarkup = renderAsSvg
    ? sanitizeSvg(state === 'partial' ? clipToLastTag(svgSource) : svgSource)
    : ''
  // viewBox 特别宽的图（泳道图、受力图、时间轴）等比缩到气泡宽度会小到看不清，
  // 这类改成固定高度 + 横向滚动，保持可读
  const ratio = (() => {
    const vb = /viewBox\s*=\s*"([^"]+)"/i.exec(svgMarkup)?.[1]
    if (!vb) return 0
    const p = vb.trim().split(/[\s,]+/).map(Number)
    return p.length === 4 && p[2] > 0 && p[3] > 0 ? p[2] / p[3] : 0
  })()
  const wide = ratio > 2.2
  return renderAsSvg ? (
    <>
      <div className="svg-block">
        <div className="code-block-header">
          <span className="code-lang">svg 图形{state === 'partial' && <em className="svg-drawing">绘制中…</em>}</span>
          <button className="code-copy-btn" onClick={handleCopy}>
            {copied ? '已复制' : '复制 SVG'}
          </button>
        </div>
        <button
          type="button"
          className="svg-render-btn"
          aria-label="全屏查看图形"
          onClick={() => state === 'done' && setFullscreen(true)}
        >
          <span className={`svg-render${wide ? ' wide' : ''}`} dangerouslySetInnerHTML={{ __html: svgMarkup }} />
        </button>
      </div>
      {fullscreen && createPortal(
        // 挂到 body：消息气泡内可能有 transform/filter，会把 position:fixed 的参照系改成气泡本身
        <div className="svg-lightbox" role="dialog" aria-label="SVG 图形预览" onClick={() => setFullscreen(false)}>
          <div className="svg-lightbox-svg" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
          <span className="svg-lightbox-hint">点击关闭</span>
        </div>,
        document.body,
      )}
    </>
  ) : (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="code-lang">{lang}</span>
        <button className="code-copy-btn" onClick={handleCopy}>
          {copied ? '已复制' : '复制'}
        </button>
      </div>
      <pre><code className={className} {...props}>{children}</code></pre>
    </div>
  )
}

export const Markdown = memo(function Markdown({ content, fast }: { content: string; fast?: boolean }) {
  const bodyRef = useRef<HTMLDivElement>(null)

  // 给「内容比容器宽」的表格加 .scrollable（显示右侧渐隐 + 常显全屏按钮）
  // 用 ResizeObserver 跟随容器/内容尺寸变化；无 RO 的环境退回只算一次
  const syncScrollable = useCallback(() => {
    const body = bodyRef.current
    if (!body) return
    body.querySelectorAll<HTMLElement>('.md-table-wrap').forEach((w) => {
      w.classList.toggle('scrollable', w.scrollWidth > w.clientWidth + 1)
    })
  }, [])
  useEffect(() => {
    syncScrollable()
    const body = bodyRef.current
    if (!body || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(syncScrollable)
    ro.observe(body)
    body.querySelectorAll('.md-table-wrap').forEach((w) => ro.observe(w))
    return () => ro.disconnect()
  }, [content, syncScrollable])

  return (
    <div className="markdown-body" ref={bodyRef}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={fast
          // fast = 流式渲染：跳过 KaTeX 和代码高亮（最重的两步），
          // 表格/标题/列表/加粗仍由 remarkGfm 实时渲染；结束后全量渲染会补上。
          ? []
          : [rehypeKatex, [rehypeHighlight, { detect: true, ignoreMissing: true, languages: HL_LANGS }]]}
        components={{
          code({ className, children, ...props }: any) {
            const isBlock = /language-/.test(className || '') || String(children).includes('\n')
            if (isBlock) {
              return <CodeBlock className={className} {...props}>{children}</CodeBlock>
            }
            return <code className="inline-code" {...props}>{children}</code>
          },
          a({ href, children, ...props }: any) {
            return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
          },
          table({ children }: any) {
            // 表格包一层横向滚动容器：display:block 的旧写法会破坏表格布局
            // 双击表格 / 点右上角按钮 → 全屏查看（.full 由 CSS 控制铺满 + 不折行）
            const toggle = (e: SyntheticEvent<HTMLElement>) => {
              e.stopPropagation()
              const wrap = e.currentTarget.closest('.md-table-wrap')
              if (!wrap) return
              wrap.classList.toggle('full')
              const btn = wrap.querySelector('.md-table-toggle')
              if (btn) btn.setAttribute('aria-label', wrap.classList.contains('full') ? '退出全屏' : '全屏查看')
            }
            return (
              <div className="md-table-wrap" onDoubleClick={toggle}>
                <table>{children}</table>
                <button type="button" className="md-table-toggle" aria-label="全屏查看" onClick={toggle} />
              </div>
            )
          },
        }}
      >
        {normalizeMath(content)}
      </ReactMarkdown>
    </div>
  )
})

// 供懒加载 dynamic import 使用
export default Markdown
