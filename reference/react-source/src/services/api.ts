import type { ChatMessage, SearchConfig, Settings } from '../types'
import { isNative, nativeFetchModels, nativeChatStream, nativeHttpPost } from './nativeBridge'
import { setTrace, type StreamTrace } from './trace'
import { toast } from '../store/ui'
import { rehydrateAttachments } from './attStore'
import { buildDrawHint } from './drawStyle'

export interface StreamCallbacks {
  onDelta?: (content: string) => void
  onReasoning?: (content: string) => void
  onDone?: (full: string) => void
  onError?: (err: Error) => void
  /** 流被中途切断（收到部分内容但没收到结束标记，或长时间没有新数据）。
   *  与 onError 不同：内容保留不清空，只提示可以「继续生成」续写。 */
  onIncomplete?: (full: string, reason: string) => void
}

function normalizeBaseUrl(url: string): string {
  let u = url.trim().replace(/\/+$/, '')
  // 用户常把整段 endpoint 粘进 Base URL：剥掉，避免拼成 .../chat/completions/chat/completions
  u = u.replace(/\/chat\/completions$/i, '').replace(/\/responses$/i, '')
  return u
}

/** 非流式响应里取正文：content 为空时回退 reasoning_content（思考模型可能只给思考） */
function pickMessageText(data: any): string {
  const msg = data?.choices?.[0]?.message
  if (!msg) return ''
  const c = msg.content
  if (typeof c === 'string' && c.trim()) return c
  // 多模态数组格式：[{type:'text',text:'…'}]
  if (Array.isArray(c)) {
    const joined = c
      .map((p: any) => (typeof p === 'string' ? p : p?.text ?? ''))
      .join('')
    if (joined.trim()) return joined
  }
  const r = msg.reasoning_content
  if (typeof r === 'string' && r.trim()) return r
  return ''
}

/** 引用前缀：拼在被引用消息的角色说明里 */
function quotePrefix(m: ChatMessage): string {
  if (!m.quote) return ''
  const who = m.quote.role === 'user' ? '我之前的提问' : 'AI 的回复'
  return `【引用 ${who}】${m.quote.excerpt}\n\n`
}

/** 把一条消息构造成 API 的 content：图片附件转 image_url，文本附件并入文本 */
function buildContent(m: ChatMessage): string | Array<{ type: string; text?: string; image_url?: { url: string } }> {
  const parts: Array<{ type: string; text?: string; image_url?: { url: string } }> = []
  const textParts: string[] = [quotePrefix(m) + m.content]

  for (const a of m.attachments ?? []) {
    if (a.dataUrl) {
      const joined = textParts.join('\n').trim()
      if (joined) parts.push({ type: 'text', text: joined })
      textParts.length = 0
      parts.push({ type: 'image_url', image_url: { url: a.dataUrl } })
    } else if (a.text !== undefined) {
      textParts.push(`[附件 ${a.name}${a.truncated ? '（内容较长，已截取前 2 万字）' : ''}]\n${a.text}`)
    } else {
      textParts.push(`[附件 ${a.name}（${(a.size / 1024).toFixed(0)}KB，二进制文件未上传内容）]`)
    }
  }
  // 没有图片：纯文本附件直接并进正文（DeepSeek 等接口用字符串 content 最稳）
  const tail = textParts.join('\n')
  if (parts.length === 0) return tail
  if (tail.trim()) parts.push({ type: 'text', text: tail })
  return parts
}

export interface SearchResult {
  title: string
  url: string
  snippet: string
}

/** Responses 协议的内容块：assistant 用 output_text，其余用 input_text */
function buildResponsesContent(m: ChatMessage): Array<{ type: string; text?: string; image_url?: string }> {
  const parts: Array<{ type: string; text?: string; image_url?: string }> = []
  const textParts: string[] = [quotePrefix(m) + m.content]
  const outType = m.role === 'assistant' ? 'output_text' : 'input_text'
  for (const a of m.attachments ?? []) {
    if (a.dataUrl) {
      if (textParts.length) {
        parts.push({ type: outType, text: textParts.join('\n') })
        textParts.length = 0
      }
      parts.push({ type: 'input_image', image_url: a.dataUrl })
    } else if (a.text !== undefined) {
      textParts.push(`[附件 ${a.name}${a.truncated ? '（内容较长，已截取前 2 万字）' : ''}]\n${a.text}`)
    } else {
      textParts.push(`[附件 ${a.name}（${(a.size / 1024).toFixed(0)}KB，二进制文件未上传内容）]`)
    }
  }
  if (textParts.length) parts.push({ type: outType, text: textParts.join('\n') })
  return parts
}

/** 调用搜索服务，返回规范化结果 */
export async function webSearch(cfg: SearchConfig, query: string): Promise<SearchResult[]> {
  const maxResults = Math.max(1, Math.min(10, cfg.maxResults || 5))
  const base = normalizeBaseUrl(cfg.baseUrl)

  /**
   * APK 里页面的 origin 是 https://appassets.local，直接 fetch 第三方接口会被 CORS 拦掉，
   * 所以原生环境一律走 DshNative.httpPost；老外壳没有这个方法时回落普通 fetch。
   */
  const postJson = async (url: string, headers: Record<string, string>, body: any): Promise<any> => {
    const bodyStr = JSON.stringify(body)

    if (isNative()) {
      try {
        return JSON.parse(await nativeHttpPost(url, headers, bodyStr))
      } catch (e: any) {
        if (!/不支持后台请求/.test(String(e?.message || ''))) throw e
      }
    }
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: bodyStr,
    })
    if (!res.ok) throw new Error(`Search API ${res.status}`)
    return res.json()
  }

  if (cfg.provider === 'tavily') {
    const data = await postJson(`${base}/search`, {}, {
      api_key: cfg.apiKey,
      query,
      max_results: maxResults,
      search_depth: 'basic',
    })
    return (data.results || []).slice(0, maxResults).map((r: any) => ({
      title: r.title || '',
      url: r.url || '',
      snippet: r.content || '',
    }))
  }
  // 博查 Bocha（默认）
  const data = await postJson(`${base}/v1/web-search`, { Authorization: `Bearer ${cfg.apiKey}` }, {
    query,
    count: maxResults,
    summary: true,
  })
  const pages = data?.data?.webPages?.value || []
  return pages.slice(0, maxResults).map((r: any) => ({
    title: r.name || '',
    url: r.url || '',
    snippet: r.summary || r.snippet || '',
  }))
}

interface HttpError extends Error {
  status?: number
}

async function describeHttpError(res: Response): Promise<string> {
  let detail = ''
  try {
    const text = await res.text()
    try {
      const json = JSON.parse(text)
      detail = json?.error?.message || json?.message || ''
    } catch {
      detail = text.slice(0, 120)
    }
  } catch {
    // 忽略读取失败
  }
  if (res.status === 401 || res.status === 403) {
    return `认证失败（HTTP ${res.status}）${detail ? '：' + detail : '：API Key 不正确或没有权限'}`
  }
  if (res.status === 404) {
    return `接口不存在（HTTP 404）：Base URL 路径不对。填到域名即可（如 https://api.deepseek.com），缺 /v1 会自动补${detail ? '；' + detail : ''}`
  }
  if (res.status === 429) {
    return `请求太频繁或额度不足（HTTP 429）${detail ? '：' + detail : ''}`
  }
  return `请求失败（HTTP ${res.status}）${detail ? '：' + detail : ''}`
}

/** Base URL 末尾是否已经带 /v1 之类的版本号 */
const hasVersionPath = (base: string) => /\/v\d+([a-z0-9]*)?$/i.test(base)

/**
 * 拉取可用模型。很多服务商的 /models 在 /v1 下面，
 * 先试 Base URL 原样，404 再自动补 /v1，避免用户地址少写一段就判定失败。
 */
export async function fetchModels(settings: Settings): Promise<string[]> {
  const base = normalizeBaseUrl(settings.baseUrl)
  // APK 里由原生网络层直接请求，绕开 CORS（网页版自动走下面的 fetch）
  if (isNative()) return nativeFetchModels(base, settings.apiKey)
  const urls = [`${base}/models`]
  if (!hasVersionPath(base)) urls.push(`${base}/v1/models`)

  let lastErr: Error | null = null
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: { Authorization: `Bearer ${settings.apiKey}` } })
      if (res.ok) {
        const data = await res.json()
        return ((data.data || data.models || []) as any[]).map(m => (typeof m === 'string' ? m : m.id)).filter(Boolean)
      }
      lastErr = new Error(await describeHttpError(res)) as HttpError
      ;(lastErr as HttpError).status = res.status
      if (res.status === 404) continue // 试下一个路径
      throw lastErr
    } catch (e: any) {
      if (e instanceof TypeError) {
        lastErr = new Error('无法连接：网络不通，或服务端不允许跨域访问（CORS）')
        continue
      }
      throw e
    }
  }
  throw lastErr ?? new Error('连接失败：请检查 Base URL 和 API Key')
}

// 上下文窗口超长的报错统一换成可操作提示（官方 App 也是全量重发，超长只能清理历史）
export function isContextOverflow(message: string): boolean {
  return /maximum context length|context length|context_length_exceeded|too many tokens|reduce the length|prompt is too long/i.test(message)
}

const OFFICIAL_DEEPSEEK = /(^|\.)deepseek\.com/i

/** 当前配置是不是官方 DeepSeek 端点（官方 reasoner 不接受思考档位参数） */
export function isOfficialDeepSeek(settings: Settings): boolean {
  return OFFICIAL_DEEPSEEK.test(settings.baseUrl || '')
}

/**
 * 真正会发出去的「模型 + 思考档位」。UI 必须用这个函数显示，
 * 否则会出现「界面写着高，实际没发任何参数」的误导。
 *
 * 官方 DeepSeek：思考只能靠换模型（deepseek-chat → deepseek-reasoner），
 * 官方不支持 reasoning_effort，所以低/中/高 三个档位等价，一律不发 effort。
 */
export function resolveRequest(settings: Settings): {
  model: string
  effort: string | null
  /** 一句话说明当前档位为什么没区别，空串表示正常 */
  note: string
} {
  const think = settings.thinkingLevel !== 'off'
  let model = settings.model
  let effort: string | null = think ? settings.thinkingLevel : null
  if (think && model === 'deepseek-chat') {
    model = 'deepseek-reasoner'
    effort = null
  }
  if (model === 'deepseek-reasoner') effort = null
  let note = ''
  if (think && model === 'deepseek-reasoner') {
    note = '思考会切到 deepseek-reasoner，长度由模型定，没有档位'
  } else if (think && !isOfficialDeepSeek(settings)) {
    note = `会把 effort=${settings.thinkingLevel} 发给服务端；多数中转会忽略`
  }
  return { model, effort, note }
}

export async function streamChat(
  settings: Settings,
  messages: ChatMessage[],
  callbacks: StreamCallbacks,
  signal: AbortSignal
): Promise<void> {
  const base = normalizeBaseUrl(settings.baseUrl)
  const useResponses = settings.apiKind === 'responses'
  const url = useResponses ? `${base}/responses` : `${base}/chat/completions`
  // Base URL 少写 /v1 时重试用的地址（Responses 与对话补全各自动补）
  const retryUrl = `${hasVersionPath(base) ? base : base + '/v1'}/${useResponses ? 'responses' : 'chat/completions'}`
  // 图片附件的 dataURL 存在 IndexedDB，持久化后的消息里只有 id：发送前补齐（浅拷贝，不改 store）
  messages = await rehydrateAttachments(messages)
  const apiMessages: any[] = messages.map(m => ({
    role: m.role,
    content: buildContent(m),
  }))
  // Responses 协议：system prompt 走 instructions，对话走 input 数组
  const responsesInput: any[] = messages.map(m => ({ role: m.role, content: buildResponsesContent(m) }))

  // 绘图能力提示与用户自定义提示词合并发送
  const systemContent = [settings.systemPrompt, buildDrawHint(settings.drawStyle)].filter(Boolean).join('\n\n')
  if (systemContent) {
    apiMessages.unshift({ role: 'system', content: systemContent })
  }

  // 联网搜索：把检索结果作为上下文注入到最后一个用户消息前
  if (settings.webSearch && settings.search.apiKey) {
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (lastUser) {
      try {
        const results = await webSearch(settings.search, lastUser.content)
        if (results.length > 0) {
          const searchText =
            '以下是针对用户问题的联网搜索结果，请结合这些信息回答（不要编造来源）：\n' +
            results.map((r, i) => `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.snippet}`).join('\n')
          apiMessages.push({ role: 'system', content: searchText })
          responsesInput.push({ role: 'system', content: [{ type: 'input_text', text: searchText }] })
        }
      } catch (e: any) {
        // 搜索失败不阻塞对话，但不能静默：用户以为联网生效了，实际没检索到内容
        toast(`联网搜索失败：${e?.message || '未知错误'}（本次按无检索回答）`, 'error')
      }
    }
  }

  const { model, effort } = resolveRequest(settings)
  const think = settings.thinkingLevel !== 'off'

  const body: any = useResponses
    ? {
        model,
        instructions: systemContent || undefined,
        input: responsesInput,
        temperature: settings.temperature,
        max_output_tokens: settings.maxTokens,
        stream: settings.stream,
      }
    : {
        model,
        messages: apiMessages,
        temperature: settings.temperature,
        max_tokens: settings.maxTokens,
        stream: settings.stream,
      }
  // 思考档位：chat 走 reasoning_effort，Responses 走 reasoning.effort
  if (effort) {
    if (useResponses) body.reasoning = { effort }
    else body.reasoning_effort = effort
  }
  // 联网搜索：走 enable_search 扩展（服务端支持才生效）
  if (settings.webSearch && !useResponses) body.enable_search = true

  const bodyStr = JSON.stringify(body)

  // ---- 时间线埋点：首包 / 思考最后更新 / 结束原因（排查「思考卡住」用）----
  const t0 = performance.now()
  const tr: StreamTrace = {
    model, effort, native: isNative(), apiKind: settings.apiKind ?? 'chat',
    firstByteMs: null, firstThinkMs: null, lastThinkMs: null,
    thinkChunks: 0, thinkChars: 0, contentChars: 0, end: 'unknown', totalMs: 0,
  }
  const markByte = () => { if (tr.firstByteMs === null) tr.firstByteMs = Math.round(performance.now() - t0) }
  const emitDelta = (t: string) => {
    markByte(); tr.contentChars += t.length
    callbacks.onDelta?.(t)
  }
  const emitReason = (t: string) => {
    markByte()
    tr.thinkChunks++; tr.thinkChars += t.length
    const now = Math.round(performance.now() - t0)
    if (tr.firstThinkMs === null) tr.firstThinkMs = now
    tr.lastThinkMs = now
    callbacks.onReasoning?.(t)
  }
  const done = (fullText: string) => { tr.end = 'done'; tr.totalMs = Math.round(performance.now() - t0); setTrace({ ...tr }); callbacks.onDone?.(fullText) }
  const incomplete = (fullText: string, reason: string) => { tr.end = 'incomplete'; tr.totalMs = Math.round(performance.now() - t0); setTrace({ ...tr }); callbacks.onIncomplete?.(fullText, reason) }
  const fail = (e: any) => { tr.end = 'error'; tr.totalMs = Math.round(performance.now() - t0); setTrace({ ...tr }); callbacks.onError?.(e) }

  // 首包超时：连接挂起时 fetch 会永远 pending（没有空闲看门狗兜底），
  // 用户看到的就是「一直卡着没反应」。用内部 controller 把外部 signal 与
  // 60 秒首包计时合并：超时直接断开并给出明确错误，而不是无限等待。
  const ctl = new AbortController()
  const abortAll = () => ctl.abort()
  if (signal.aborted) ctl.abort()
  signal.addEventListener('abort', abortAll)
  const sig = ctl.signal
  const FIRST_BYTE_TIMEOUT = 60_000
  let firstByteTimer: ReturnType<typeof setTimeout> | null = null
  let firstByteTimedOut = false
  const armFirstByte = () => {
    if (firstByteTimer) clearTimeout(firstByteTimer)
    firstByteTimer = setTimeout(() => { firstByteTimedOut = true; ctl.abort() }, FIRST_BYTE_TIMEOUT)
  }
  const disarmFirstByte = () => {
    if (firstByteTimer) { clearTimeout(firstByteTimer); firstByteTimer = null }
  }
  const doFetch = (u: string) =>
    fetch(u, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: bodyStr,
      signal: sig,
    })
  const fetchFirstByte = async (u: string) => {
    armFirstByte()
    try { return await doFetch(u) }
    finally { disarmFirstByte() }
  }

  let full = ''

  // APK 里走原生桥：Android HttpURLConnection 直接流式读取 SSE，不受 CORS 限制。
  // 原生路径始终以 stream:true 请求（WebView 里不需要非流式模式）。
  if (isNative()) {
    // Responses 在原生路径上直接请求带 /v1 的地址（原生层的 404 重试只认 chat 路径）
    const nativeUrl = useResponses && !hasVersionPath(base) ? retryUrl : url
    await new Promise<void>((resolve, reject) => {
      let settled = false
      nativeChatStream({
        url: nativeUrl,
        apiKey: settings.apiKey,
        bodyStr: JSON.stringify({ ...body, stream: true }),
        onDelta: (t) => { full += t; emitDelta(t) },
        onReasoning: (t) => emitReason(t),
        onDone: () => { settled = true; done(full); resolve() },
        onIncomplete: (reason) => {
          if (settled) return
          settled = true
          // 内容保留：不走 onError（会覆盖气泡），只提示可续写
          incomplete(full, reason)
          resolve()
        },
        onError: (e) => {
          if (settled) return
          settled = true
          fail(e)
          reject(e)
        },
        signal,
      })
    }).catch((e) => { throw e })
    signal.removeEventListener('abort', abortAll)
    return
  }

  try {
    let res: Response
    try {
      res = await fetchFirstByte(url)
      // Base URL 少写 /v1 是最常见配置错误：聊天 404 时自动补 /v1 重试一次
      if (res.status === 404 && !hasVersionPath(base)) res = await fetchFirstByte(retryUrl)
    } catch (e: any) {
      if (firstByteTimedOut) {
        throw new Error('请求超时：60 秒没有收到服务端响应，请检查网络或 API 地址')
      }
      throw e
    }

    if (!res.ok) {
      const raw = await res.text().catch(() => res.statusText)
      let message = raw
      try {
        const parsed = JSON.parse(raw)
        message = parsed?.error?.message || parsed?.message || raw
      } catch { /* 非 JSON 错误体 */ }
      throw new Error(`API Error ${res.status}: ${message}`)
    }

    // 有些中转/兼容后端忽略 stream:true，直接回一整个 application/json。
    // 这时不能按 SSE 逐行解析（一行 data: 都没有 → 内容全丢 → 空回复）。
    const ctype = (res.headers.get('content-type') || '').toLowerCase()
    const looksJson = ctype.includes('application/json') && !ctype.includes('event-stream')

    if (!settings.stream || looksJson) {
      const data = await res.json()
      const content = useResponses
        ? ((data.output ?? []) as any[])
            .filter(it => it?.type === 'message')
            .flatMap(it => (it.content ?? []).filter((c: any) => c?.type === 'output_text'))
            .map((c: any) => c.text ?? '')
            .join('')
        : pickMessageText(data)
      if (!content) {
        // content 为空但可能有 reasoning（思考模型只回了思考内容），或后端真给了空
        const why = data?.choices?.[0]?.finish_reason
          ? `模型没有返回正文（finish_reason=${data.choices[0].finish_reason}）`
          : '模型返回了空内容'
        throw new Error(why)
      }
      emitDelta(content)
      done(content)
      return
    }

    const reader = res.body?.getReader()
    if (!reader) throw new Error('No response body')

    const decoder = new TextDecoder()
    let buffer = ''
    let sawEnd = false
    let truncated = false

    try {
    while (true) {
      let read: ReadableStreamReadResult<Uint8Array>
      try {
        read = await reader.read()
      } catch (readErr: any) {
        // 主动停止时，底层流会以 TypeError: network error 结束读取，
        // 这属于预期内终止，不能当成网络故障往上抛。
        if (sig.aborted) break
        throw readErr
      }
      const { done, value } = read
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data:')) continue
        const dataStr = trimmed.slice(5).trim()
        if (dataStr === '[DONE]') {
          sawEnd = true
          // 达到单次输出上限时内容是被硬截断的：交给 onIncomplete 提示「继续生成」
          if (truncated && callbacks.onIncomplete) {
            incomplete(full, '回复达到单次长度上限')
            return
          }
          callbacks.onDone?.(full)
          return
        }
        let data: any
        try {
          data = JSON.parse(dataStr)
        } catch {
          continue
        }
        if (useResponses) {
          const t = data?.type
          if (t === 'response.output_text.delta' && typeof data.delta === 'string') {
            full += data.delta
            emitDelta(data.delta)
          } else if (
            (t === 'response.reasoning_summary_text.delta' || t === 'response.reasoning_text.delta') &&
            typeof data.delta === 'string'
          ) {
            emitReason(data.delta)
          } else if (t === 'error' || t === 'response.error' || t === 'response.failed') {
            throw new Error(data?.message || data?.response?.error?.message || 'Responses API 请求失败')
          } else if (t === 'response.completed' || t === 'response.incomplete') {
            sawEnd = true
              const reason = data?.response?.incomplete_details?.reason
            if (t === 'response.incomplete' && callbacks.onIncomplete) {
              callbacks.onIncomplete(full, reason === 'max_output_tokens' ? '回复达到单次长度上限' : '回复被服务端中断')
              return
            }
            callbacks.onDone?.(full)
            return
          }
          continue
        }
        const delta = data.choices?.[0]?.delta
        if (delta?.reasoning_content) {
          emitReason(String(delta.reasoning_content))
        }
        if (delta?.content) {
          full += delta.content
          emitDelta(String(delta.content))
        }
        if (data.choices?.[0]?.finish_reason === 'length') truncated = true
      }
    }

    // 用户主动停止：不要给消息追加「连接被提前切断」的提示
    if (sig.aborted) return
    if (sawEnd) {
      done(full)
    } else if (callbacks.onIncomplete) {
      // 读到 EOF 但没收到结束标记：对端半关闭（代理超时切断），保留内容并提示续写
      incomplete(full, '连接被提前切断')
    } else {
      done(full)
    }
    } finally {
      try { await reader.cancel() } catch { /* 已经结束或已断开：忽略 */ }
      try { reader.releaseLock() } catch { /* 忽略 */ }
    }
  } catch (err: any) {
    if (err?.name === 'AbortError' || sig.aborted) return
    if (err instanceof TypeError) {
      fail(new Error('无法连接（网络错误或服务端不允许跨域 CORS）：' + err.message))
      throw err
    }
    fail(err)
    throw err
  } finally {
    signal.removeEventListener('abort', abortAll)
    disarmFirstByte()
    // 兜底：任何路径退出都要留下痕迹（含用户中止）
    if (tr.end === 'unknown') {
      tr.end = sig.aborted ? 'abort' : 'done'
      tr.totalMs = Math.round(performance.now() - t0)
      setTrace({ ...tr })
    }
  }
}
