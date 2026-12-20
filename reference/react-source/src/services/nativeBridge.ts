import { createSseParserState, feedSseChunk, type SseParserState } from './sse'

// APK（WebView）专用原生桥：由 MainActivity 注入的 DshNative 对象直接发 HTTP 请求，
// 绕开页面源（https://appassets.local）对第三方 API 的 CORS 限制。
// 网页版没有 window.DshNative，自动回落回普通 fetch。

const w = () => window as any

export function isNative(): boolean {
  return !!w().DshNative
}

/* ---------------- getModels：一次性请求 ---------------- */

const modelCbs = new Map<number, { resolve: (list: string[]) => void; reject: (e: Error) => void }>()
let modelsSeq = 0

function installModelsHandler(): void {
  if (w().__dshModelsInstalled) return
  w().__dshModelsInstalled = true
  w().__models = {
    done: (cb: number, payload: string) => {
      const h = modelCbs.get(cb)
      if (!h) return
      modelCbs.delete(cb)
      try {
        const parsed = JSON.parse(payload)
        const list = (parsed.data || parsed.models || [])
          .map((m: any) => (typeof m === 'string' ? m : m?.id))
          .filter(Boolean)
        h.resolve(list)
      } catch (e) {
        h.reject(new Error('接口返回了无法解析的内容'))
      }
    },
    fail: (cb: number, message: string) => {
      const h = modelCbs.get(cb)
      if (!h) return
      modelCbs.delete(cb)
      h.reject(new Error(message || '连接失败'))
    },
  }
}

export function nativeFetchModels(base: string, apiKey: string): Promise<string[]> {
  installModelsHandler()
  const cb = ++modelsSeq
  return new Promise((resolve, reject) => {
    // 原生侧有 15s 连接 / 30s 读取超时，但断网时回调可能永远不回来，
    // 那设置页的「获取模型」会一直转圈。这里兜一层兜底超时。
    const timer = setTimeout(() => {
      if (!modelCbs.has(cb)) return
      modelCbs.delete(cb)
      reject(new Error('获取模型列表超时（40 秒没有响应）'))
    }, 40000)
    modelCbs.set(cb, {
      resolve: (v) => { clearTimeout(timer); resolve(v) },
      reject: (e) => { clearTimeout(timer); reject(e) },
    })
    try {
      w().DshNative.getModels(base, apiKey, cb)
    } catch (e) {
      modelCbs.delete(cb)
      clearTimeout(timer)
      reject(e instanceof Error ? e : new Error(String(e)))
    }
  })
}

/* ---------------- httpPost：一次性 POST（联网搜索等） ---------------- */

const httpCbs = new Map<number, { resolve: (body: string) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>()
let httpSeq = 0

function installHttpHandler(): void {
  if (w().__dshHttpInstalled) return
  w().__dshHttpInstalled = true
  w().__http = {
    done: (cb: number, status: number, payload: string) => {
      const h = httpCbs.get(cb)
      if (!h) return
      httpCbs.delete(cb)
      clearTimeout(h.timer)
      if (status >= 200 && status < 300) h.resolve(payload || '')
      else {
        const slice = (payload || '').slice(0, 160)
        h.reject(new Error(`接口返回 ${status}${slice ? '：' + slice : ''}`))
      }
    },
    fail: (cb: number, message: string) => {
      const h = httpCbs.get(cb)
      if (!h) return
      httpCbs.delete(cb)
      clearTimeout(h.timer)
      h.reject(new Error(message || '连接失败'))
    },
  }
}

/**
 * APK 环境下的一次性 POST（返回整包文本）。
 * 老外壳没有 httpPost 方法时明确失败，调用方据此回落到普通 fetch。
 */
export function nativeHttpPost(
  url: string,
  headers: Record<string, string>,
  bodyStr: string,
  timeoutMs = 45000,
): Promise<string> {
  installHttpHandler()
  const fn = w().DshNative?.httpPost
  if (typeof fn !== 'function') return Promise.reject(new Error('当前 APP 版本不支持后台请求'))
  const cb = ++httpSeq
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      httpCbs.delete(cb)
      reject(new Error('搜索服务超时（45 秒没有响应）'))
    }, timeoutMs)
    httpCbs.set(cb, { resolve, reject, timer })
    try {
      fn.call(w().DshNative, url, JSON.stringify(headers), bodyStr, cb)
    } catch (e) {
      httpCbs.delete(cb)
      clearTimeout(timer)
      reject(e instanceof Error ? e : new Error(String(e)))
    }
  })
}

/* ---------------- chatStream：SSE 流式 ---------------- */

export interface NativeStreamArgs {
  url: string
  apiKey: string
  bodyStr: string
  useResponses?: boolean
  onDelta: (text: string) => void
  onReasoning: (text: string) => void
  onDone: () => void
  onError: (e: Error) => void
  /** 流被中途切断（部分内容已收到但没收到结束标记）：保留内容，提示可续写 */
  onIncomplete?: (reason: string) => void
  signal: AbortSignal
}

type StreamHandle = NativeStreamArgs & {
  stopped: boolean
  sse: SseParserState
  /** 每条流独立的解码器：共用同一个会让并发的两条流互相污染多字节字符 */
  decoder: TextDecoder
  cleanupAbort: () => void
}

const streamCbs = new Map<number, StreamHandle>()
let streamSeq = 0

function installStreamHandler(): void {
  if (w().__dshStreamInstalled) return
  w().__dshStreamInstalled = true
  w().__stream = {
    // Java 按 8KB 原始字节 base64 回推；可能切断多字节字符，用 stream 解码器处理
    chunk: (cb: number, b64: string) => {
      const h = streamCbs.get(cb)
      if (!h || h.stopped) return
      try {
        const bin = atob(b64)
        const bytes = new Uint8Array(bin.length)
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
        const text = h.decoder.decode(bytes, { stream: true })
        let streamErr: Error | null = null
        const res = feedSseChunk(h.sse, text, !!h.useResponses, {
          onDelta: h.onDelta,
          onReasoning: h.onReasoning,
          onError: (e) => { streamErr = e },
        })
        if (streamErr) {
          h.stopped = true
          streamCbs.delete(cb)
          h.cleanupAbort()
          try { w().DshNative?.abortChat?.(cb) } catch { /* 忽略 */ }
          h.onError(streamErr)
          return
        }
        if (res.done && h.sse.truncated) {
          h.stopped = true
          streamCbs.delete(cb)
          h.cleanupAbort()
          try { w().DshNative?.abortChat?.(cb) } catch { /* 忽略 */ }
          h.onIncomplete?.(h.sse.incompleteReason || '回复达到单次长度上限')
        }
      } catch { /* 解码失败忽略该块 */ }
    },
    done: (cb: number) => {
      const h = streamCbs.get(cb)
      if (!h) return
      streamCbs.delete(cb)
      h.cleanupAbort()
      if (h.stopped) return
      feedSseChunk(h.sse, h.decoder.decode(), !!h.useResponses, {
        onDelta: h.onDelta,
        onReasoning: h.onReasoning,
      })
      if (h.sse.truncated && h.onIncomplete) {
        h.onIncomplete(h.sse.incompleteReason || '回复达到单次长度上限')
      } else if (h.sse.gotContent && !h.sse.sawEnd) {
        // 读到 EOF 但从没收到 [DONE] / response.completed：对端半关闭（代理超时切断），
        // 内容停在一半。保留已收到的内容，走 onIncomplete 提示续写。
        h.onIncomplete?.('连接被提前切断')
      } else {
        h.onDone()
      }
    },
    fail: (cb: number, message: string) => {
      const h = streamCbs.get(cb)
      if (!h) return
      streamCbs.delete(cb)
      h.cleanupAbort()
      if (h.stopped) return
      h.onError(new Error(message || '连接失败'))
    },
  }
}

export function nativeChatStream(args: NativeStreamArgs): void {
  installStreamHandler()
  const cb = ++streamSeq
  const onAbort = () => {
    h.stopped = true
    streamCbs.delete(cb)
    h.cleanupAbort()
    try { w().DshNative.abortChat?.(cb) } catch { /* 忽略 */ }
  }
  const h: StreamHandle = {
    ...args,
    sse: createSseParserState(),
    stopped: false,
    decoder: new TextDecoder('utf-8'),
    cleanupAbort: () => args.signal.removeEventListener('abort', onAbort),
  }
  streamCbs.set(cb, h)
  args.signal.addEventListener('abort', onAbort)
  try {
    w().DshNative.chatStream(args.url, args.apiKey, args.bodyStr, cb)
  } catch (e) {
    streamCbs.delete(cb)
    h.cleanupAbort()
    args.onError(e instanceof Error ? e : new Error(String(e)))
  }
}
/* ---------------- 系统分享（Android ACTION_SEND） ---------------- */

/**
 * 用系统分享面板把文本发到微信/QQ/邮件等。网页版没有这个桥，
 * 调用方自行回落到 navigator.share / 复制。
 */
export function nativeShareText(subject: string, text: string): boolean {
  if (!isNative()) return false
  try {
    w().DshNative.shareText(String(subject), String(text))
    return true
  } catch {
    return false
  }
}

/* ---------------- 文本文件导出（备份 / Markdown） ---------------- */

/**
 * 把文本直接交给原生写进 下载/DSH-Go/。
 * 备份里带图片 base64，走 data: URL 有长度上限，这条通道不受限。
 * 返回 false 表示不是 APK 环境，调用方回落到 <a download>。
 */
export function nativeSaveTextFile(name: string, mime: string, content: string): boolean {
  if (!isNative()) return false
  // 老版本 APK 外壳没有这个方法：必须回落到 <a download>，不能装作导出成功
  const fn = w().DshNative?.saveTextFile
  if (typeof fn !== 'function') return false
  try {
    fn.call(w().DshNative, String(name), String(mime), String(content))
    return true
  } catch {
    return false
  }
}

/** APK 原生选图/选文件（绕开 WebView 的 onShowFileChooser）：
 *  返回 true 表示已交给原生处理，结果经 window.__pick 回调送回。 */
export function nativePickFiles(kind: 'image' | 'file'): boolean {
  const d = (window as any).DshNative
  if (!d || typeof d.pickFiles !== 'function') return false
  try { d.pickFiles(kind); return true } catch { return false }
}

/* ---------------- 二进制文件导出（xlsx 等） ---------------- */

/**
 * 把二进制直接交给原生写进 下载/DSH-Go/（base64 经 data: URL 通道）。
 * 返回 false 表示不是 APK 环境或外壳太老，调用方回落到 <a download>。
 */
export function nativeSaveFile(name: string, mime: string, buf: ArrayBuffer): boolean {
  if (!isNative()) return false
  const d = w().DshNative
  if (!d || typeof d.saveDataUrl !== 'function') return false
  try {
    let bin = ''
    const u8 = new Uint8Array(buf)
    const CHUNK = 0x8000
    for (let i = 0; i < u8.length; i += CHUNK) {
      bin += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + CHUNK)) as unknown as number[])
    }
    d.saveDataUrl('data:' + mime + ';base64,' + btoa(bin), name)
    return true
  } catch {
    return false
  }
}
