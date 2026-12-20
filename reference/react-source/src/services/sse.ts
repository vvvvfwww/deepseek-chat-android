export interface SseEventCallbacks {
  onDelta?: (text: string) => void
  onReasoning?: (text: string) => void
  onError?: (err: Error) => void
}

export interface SseParserState {
  buffer: string
  sawEnd: boolean
  truncated: boolean
  incompleteReason: string | null
  gotContent: boolean
}

export function createSseParserState(): SseParserState {
  return {
    buffer: '',
    sawEnd: false,
    truncated: false,
    incompleteReason: null,
    gotContent: false,
  }
}

/**
 * 统一解析 OpenAI Chat Completions 与 Responses 协议的 SSE 行流。
 * 供浏览器 fetch 与 Android 原生桥接流式路径共用，避免两套解析逻辑分叉。
 */
export function feedSseChunk(
  state: SseParserState,
  chunk: string,
  useResponses: boolean,
  callbacks: SseEventCallbacks,
): { done: boolean } {
  state.buffer += chunk
  let idx: number
  while ((idx = state.buffer.indexOf('\n')) >= 0) {
    const line = state.buffer.slice(0, idx).trim()
    state.buffer = state.buffer.slice(idx + 1)
    if (!line || !line.startsWith('data:')) continue
    const dataStr = line.slice(5).trim()
    if (dataStr === '[DONE]') {
      state.sawEnd = true
      return { done: true }
    }
    if (!dataStr) continue
    let data: any
    try {
      data = JSON.parse(dataStr)
    } catch {
      continue
    }
    if (useResponses) {
      const t = data?.type
      if (t === 'response.output_text.delta' && typeof data.delta === 'string') {
        state.gotContent = true
        callbacks.onDelta?.(data.delta)
      } else if (
        (t === 'response.reasoning_summary_text.delta' || t === 'response.reasoning_text.delta') &&
        typeof data.delta === 'string'
      ) {
        state.gotContent = true
        callbacks.onReasoning?.(data.delta)
      } else if (t === 'error' || t === 'response.error' || t === 'response.failed') {
        callbacks.onError?.(new Error(data?.message || data?.response?.error?.message || 'Responses API 请求失败'))
        return { done: true }
      } else if (t === 'response.completed' || t === 'response.incomplete') {
        state.sawEnd = true
        if (t === 'response.incomplete') {
          state.truncated = true
          const reason = data?.response?.incomplete_details?.reason
          state.incompleteReason = reason === 'max_output_tokens' ? '回复达到单次长度上限' : '回复被服务端中断'
        }
        return { done: true }
      }
      continue
    }
    const choice = data?.choices?.[0]
    const delta = choice?.delta
    if (delta?.reasoning_content) {
      state.gotContent = true
      callbacks.onReasoning?.(String(delta.reasoning_content))
    }
    if (delta?.content) {
      state.gotContent = true
      callbacks.onDelta?.(String(delta.content))
    }
    if (choice?.finish_reason === 'length') {
      state.truncated = true
      state.incompleteReason = '回复达到单次长度上限'
    }
  }
  return { done: false }
}
