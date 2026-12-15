/**
 * 图片附件存储：IndexedDB。
 * 图片 dataURL 只进这里，不再塞 localStorage（~5MB 配额，长会话多图必爆）。
 * localStorage 的会话记录里只保留附件元信息（id/name/size/image 标记），
 * 渲染与发送时按 id 异步取回 dataURL。
 */
const DB_NAME = 'dsh-chat-attachments'
const STORE = 'attachments'
const VERSION = 1

let dbPromise: Promise<IDBDatabase> | null = null

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(DB_NAME, VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    req.onsuccess = () => {
      const db = req.result
      // 另一个标签页/升级过程要加版本时，必须让出连接，否则对方会一直阻塞
      db.onversionchange = () => { db.close(); dbPromise = null }
      resolve(db)
    }
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'))
  })
  dbPromise.catch(() => { dbPromise = null })
  return dbPromise
}

/**
 * 一次事务。
 * 除了监听 request 的 error，还必须监听事务自身的 abort：
 * 事务被整体中止（配额超限、页面被回收）时，request 的 onerror 不一定会触发，
 * 少这一条会让 Promise 永远 pending，调用方就卡在那条 await 上再也醒不过来。
 */
async function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDB()
  return new Promise<T>((resolve, reject) => {
    let settled = false
    const fail = (e: unknown) => {
      if (settled) return
      settled = true
      reject(e instanceof Error ? e : new Error(String(e)))
    }
    const done = (v: T) => {
      if (settled) return
      settled = true
      resolve(v)
    }
    let t: IDBTransaction
    try {
      t = db.transaction(STORE, mode)
    } catch (e) {
      fail(e)
      return
    }
    t.onabort = () => fail(t.error ?? new Error('IndexedDB 事务被中止'))
    t.onerror = () => fail(t.error ?? new Error('IndexedDB request failed'))
    const req = run(t.objectStore(STORE))
    req.onsuccess = () => done(req.result)
    req.onerror = () => fail(req.error ?? new Error('IndexedDB request failed'))
  })
}

/** 保存图片 dataURL（幂等，同 id 覆盖） */
export async function putAttachment(id: string, dataUrl: string): Promise<void> {
  try {
    await tx('readwrite', s => s.put(dataUrl, id))
  } catch {
    // 存储失败不阻塞聊天：内存里仍有 dataUrl，本次会话仍可用
  }
}

/** 读取图片 dataURL；不存在返回 null */
export async function getAttachment(id: string): Promise<string | null> {
  try {
    const v = await tx<string | undefined>('readonly', s => s.get(id) as IDBRequest<string | undefined>)
    return typeof v === 'string' ? v : null
  } catch {
    return null
  }
}

/**
 * 读取图片并转成 blob: URL（供 <img> 渲染）。
 * blob URL 只占一个句柄，浏览器按需解码；data: URL 会把整串 base64 常驻内存。
 * 用完必须 URL.revokeObjectURL 释放。
 */
export async function getAttachmentObjectUrl(id: string): Promise<string | null> {
  const dataUrl = await getAttachment(id)
  if (!dataUrl) return null
  return dataUrlToObjectUrl(dataUrl)
}

/** data: URL → blob: URL；转换失败返回 null */
export function dataUrlToObjectUrl(dataUrl: string): string | null {
  try {
    const comma = dataUrl.indexOf(',')
    if (dataUrl.startsWith('data:') && comma > 0) {
      const meta = dataUrl.slice(5, comma)
      const isBase64 = /;base64$/i.test(meta)
      const mime = meta.split(';')[0] || 'application/octet-stream'
      const bin = isBase64
        ? atob(dataUrl.slice(comma + 1))
        : decodeURIComponent(dataUrl.slice(comma + 1))
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      return URL.createObjectURL(new Blob([bytes], { type: mime }))
    }
  } catch {
    // 走下面兜底
  }
  return null
}

/** 批量删除（删消息/会话时清孤儿图片） */
export async function deleteAttachments(ids: string[]): Promise<void> {
  if (!ids.length) return
  for (const id of ids) {
    try {
      await tx('readwrite', s => s.delete(id) as unknown as IDBRequest<undefined>)
    } catch {
      // 尽力而为
    }
  }
}

export async function clearAttachments(): Promise<void> {
  try {
    await tx('readwrite', s => s.clear() as unknown as IDBRequest<undefined>)
  } catch {
    // 尽力而为
  }
}

/**
 * 发送前重建消息里的图片 dataURL：
 * localStorage 里不存 dataURL，历史消息（含图片）需要全量重发时从这里补齐。
 * 不修改 store 里的对象（返回浅拷贝）。
 */
export async function rehydrateAttachments(messages: import('../types').ChatMessage[]): Promise<import('../types').ChatMessage[]> {
  let changed = false
  const out = await Promise.all(messages.map(async m => {
    if (!m.attachments?.length) return m
    let mChanged = false
    const atts = await Promise.all(m.attachments.map(async a => {
      if (a.image && !a.dataUrl) {
        const d = await getAttachment(a.id)
        if (d) { mChanged = true; return { ...a, dataUrl: d } }
      }
      return a
    }))
    if (!mChanged) return m
    changed = true
    return { ...m, attachments: atts }
  }))
  return changed ? out : messages
}
