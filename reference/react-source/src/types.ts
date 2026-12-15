import type { DrawStyle } from './services/drawStyle'
export type Role = 'system' | 'user' | 'assistant'

export interface Attachment {
  id: string
  name: string
  size: number
  /** 图片：downscale 后的 dataURL；文本文件：读取到的文字内容 */
  dataUrl?: string
  text?: string
  /** 图片附件标记：dataURL 存在 IndexedDB 里，持久化后据此异步取回 */
  image?: boolean
  /** 文件解析结果被截断（超出 2 万字） */
  truncated?: boolean
  /** 解析失败的提示文字（有值时表示该附件没能提取出文字） */
  parseError?: string
}

/** 引用回复：把某条历史消息的一小段作为上下文带进新提问 */
export interface Quote {
  /** 被引用的消息 id（仅用于气泡里点按跳回，跨会话/已删除时不跳） */
  msgId: string
  role: Role
  /** 截断后的原文摘要 */
  excerpt: string
}

export interface ChatMessage {
  id: string
  role: Role
  content: string
  reasoning?: string
  createdAt: number
  attachments?: Attachment[]
  quote?: Quote
}

/** 侧栏会话文件夹 */
export interface Folder {
  id: string
  name: string
}

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
  model?: string
  /** 置顶会话永远排在最上面 */
  pinned?: boolean
  /** 所属文件夹 id；空表示未分组 */
  folderId?: string | null
}


export interface ModelProfile {
  id: string
  name: string
  baseUrl: string
  apiKey: string
  model: string
  /** 该模型是思考类型（支持推理/思考）时，聊天输入框才显示思考模式选项 */
  thinking: boolean
  /** 接口协议：chat=OpenAI 对话补全 /chat/completions（默认），responses=OpenAI Responses /responses */
  apiKind?: 'chat' | 'responses'
}

export type ThinkingLevel = 'off' | 'low' | 'medium' | 'high'

export type SearchProvider = 'bocha' | 'tavily'

export interface SearchConfig {
  provider: SearchProvider
  baseUrl: string
  apiKey: string
  maxResults: number
}

export const SEARCH_DEFAULTS: Record<SearchProvider, { label: string; baseUrl: string }> = {
  bocha: { label: '博查 Bocha', baseUrl: 'https://api.bochaai.com' },
  tavily: { label: 'Tavily', baseUrl: 'https://api.tavily.com' },
}

export const THINKING_LEVELS: { value: ThinkingLevel; label: string }[] = [
  { value: 'off', label: '无' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
]

/* 配色只留水墨黑（用户 m05368「取消外观里面的所有颜色只保留水墨黑」）：
   其余品牌色/彩色方案已删除，主色恒为黑（浅色）或近白（深色）。 */
export type SchemeId = 'ink'

/** 整体视觉风格（与配色方案 scheme 正交）：决定圆角、分隔方式、材质、阴影、字体 */
/* 风格只留两套：极简白（浅色）与水墨黑（深色）——用户 m05368 要求取消其余彩色外观 */
export type StyleId = 'minimal' | 'ink'

export interface StyleMeta {
  id: StyleId
  name: string
  desc: string
  /** 预览色（浅色主题下）：页面底色 / 卡片色 / 文字色 / 强调色 */
  bg: string
  card: string
  text: string
  accent: string
  /** 该风格本身是深色底（墨黑：不随主题变化） */
  dark: boolean
  /** 预览色（深色主题下）：跟随实际深色配色，避免深色下预览块仍是一片白 */
  bgDark: string
  cardDark: string
  textDark: string
}

export const STYLES: StyleMeta[] = [
  { id: 'minimal', name: '极简白', desc: '白底大留白 · 无边框', bg: '#FFFFFF', card: '#FAFAFA', text: '#111111', accent: '#111111', dark: false, bgDark: '#161616', cardDark: '#1F1F1F', textDark: '#F2F2F2' },
  { id: 'ink', name: '水墨黑', desc: '深色高对比 · 1px 描边', bg: '#0A0A0B', card: '#151517', text: '#F5F5F7', accent: '#F5F5F7', dark: true, bgDark: '#0A0A0B', cardDark: '#151517', textDark: '#F5F5F7' },
]

/** 预设外观（浅色主色 / 浅色气泡 / 深色主色） */
export const SCHEMES: { id: SchemeId; name: string; light: string; bubble: string; dark: string }[] = [
  { id: 'ink', name: '水墨黑', light: 'rgb(41,41,45)', bubble: 'rgb(240,240,242)', dark: 'rgb(228,228,235)' },
]

export type LoaderState =
  | 'working' | 'searching' | 'solving' | 'listening' | 'connecting'
  | 'weaving' | 'composing' | 'breathing' | 'shaping'
export type LoaderSize = 20 | 32 | 64

export interface Settings {
  search: SearchConfig
  baseUrl: string
  apiKey: string
  model: string
  profiles: ModelProfile[]
  activeProfileId: string
  systemPrompt: string
  temperature: number
  maxTokens: number
  scheme: SchemeId
  stream: boolean
  thinkingLevel: ThinkingLevel
  /** 画图规范预设：简洁 / 讲解 / 示意图 */
  drawStyle?: DrawStyle
  webSearch: boolean
  theme: 'light' | 'dark' | 'auto'
  lang: 'zh' | 'en'
  newChatOnLaunch: boolean
  enterToSend: boolean
  autoTitle: boolean
  /** 流式输出中发送新消息的方式：off=不允许 / queue=排队（当前回复结束后自动发送）/ interject=插话（打断当前回复立即发送） */
  streamSendMode: 'off' | 'queue' | 'interject'
  /** 粘贴长文本自动转为 txt 附件的字数阈值（0 = 关闭） */
  pasteToTxt: number
  /** 当前生效配置的接口协议（激活配置时同步；聊天请求读取） */
  apiKind: 'chat' | 'responses'
  /** 生成中的加载动画（thinking-orbs 的 9 种状态之一） */
  loaderState: LoaderState
  /** 加载动画尺寸：库只调校了 20 / 32 / 64 三档 */
  loaderSize: LoaderSize
  /** 加载动画速度倍数（叠加在每档预设速度上） */
  loaderSpeed: number
  /** 整体视觉风格 */
  styleId: StyleId
  /** 毛玻璃材质：输入框与工具按钮用半透明底 + 背景模糊（关闭后为纯色底） */
  glass: boolean
  /** 对话正文字号缩放（1 = 标准；只影响消息正文，不影响界面其他部分） */
  textScale: number
  /** 消息间距：compact 紧凑 / normal 标准 / roomy 宽松 */
  density: 'compact' | 'normal' | 'roomy'
}

export const DEFAULT_SETTINGS: Settings = {
  search: { provider: 'bocha', baseUrl: 'https://api.bochaai.com', apiKey: '', maxResults: 5 },
  baseUrl: 'https://api.deepseek.com',
  apiKey: '',
  model: 'deepseek-chat',
  profiles: [
    { id: 'default', name: '默认', baseUrl: 'https://api.deepseek.com', apiKey: '', model: 'deepseek-chat', thinking: true, apiKind: 'chat' },
  ],
  activeProfileId: 'default',
  systemPrompt: '',
  temperature: 0.7,
  maxTokens: 16384,
  scheme: 'ink',
  stream: true,
  thinkingLevel: 'off',
  drawStyle: 'concise',
  webSearch: false,
  theme: 'auto',
  lang: 'zh',
  newChatOnLaunch: true,
  enterToSend: true,
  autoTitle: true,
  streamSendMode: 'off',
  pasteToTxt: 800,
  apiKind: 'chat',
  loaderState: 'working',
  loaderSize: 32,
  loaderSpeed: 1,
  styleId: 'minimal',
  glass: true,
  textScale: 1,
  density: 'normal',
}
