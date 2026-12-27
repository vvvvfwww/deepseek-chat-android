const prefs = ['ds-reading','dsh-flow-particles','dsh-flow-particle-rate','ds-bot-look']
const branchKey = id => 'dsgo-branch:' + id
const safe = id => typeof id === 'string' && /^[a-zA-Z0-9_-]+$/.test(id) && !(id in Object.prototype)
const select = (obj, keys) => Object.fromEntries(keys.filter(key=>Object.prototype.hasOwnProperty.call(obj,key)).map(key=>[key,obj[key]]))
function settingsForExport(settings, secrets) {
  const config = select(settings, ['activeProfileId','systemPrompt','temperature','maxTokens','scheme','stream','thinkingLevel','webSearch','theme','lang','newChatOnLaunch','enterToSend','autoTitle','streamSendMode','pasteToTxt','styleId','glass','textScale','density','loaderSize','loaderState','loaderSpeed'])
  const profile = p => ({...select(p,['id','name','baseUrl','model','thinking','apiKind']),apiKey:secrets?p.apiKey:''})
  return {...config,...profile(settings),profiles:settings.profiles.map(profile),
    search:{...select(settings.search,['provider','baseUrl','maxResults']),apiKey:secrets?settings.search.apiKey:''}}
}
function messages(chat,tree) {
  return [...chat.messages,...Object.values(tree?.branches||{}).flatMap(branch=>branch.msgs)]
}
export async function exportBackup(state,settings,secrets,getImage) {
  const images=Object.create(null), branches=Object.create(null)
  window.flushBranches?.()
  for(const chat of state.conversations) {
    const tree=JSON.parse(localStorage.getItem(branchKey(chat.id))||'null')
    if(tree) branches[chat.id]=tree
    for(const msg of messages(chat,tree)) for(const file of msg.attachments||[]) {
      if(!file.image || images[file.id]) continue
      images[file.id]=file.dataUrl || await getImage(file.id)
      if(!images[file.id]) throw Error('找不到图片 '+file.name+'，请检查原会话')
    }
  }
  return {app:'deepseek-chat',version:3,exportedAt:new Date().toISOString(),conversations:state.conversations,
    activeId:state.activeId,folders:state.folders,settings:settingsForExport(settings,secrets),images,branches,
    preferences:Object.fromEntries(prefs.map(key=>[key,localStorage.getItem(key)]))}
}
export function inspectBackup(raw) {
  const list=Array.isArray(raw)?raw:raw?.conversations
  if(!Array.isArray(list)||raw.version>3) throw Error('不支持的备份格式')
  const unique=new Map()
  for(const chat of list) {
    if(!safe(chat?.id)||typeof chat.title!=='string'||!Array.isArray(chat.messages)) throw Error('会话格式无效')
    const tree=raw.branches?.[chat.id]
    if(tree && (!safe(tree.active)||!tree.branches?.[tree.active]||Object.entries(tree.branches).some(([id,b])=>!safe(id)||!Array.isArray(b?.msgs)))) throw Error('分支格式无效')
    for(const msg of messages(chat,tree)) {
      if(!safe(msg?.id)||!['user','assistant'].includes(msg.role)||typeof msg.content!=='string'||(msg.attachments!=null&&!Array.isArray(msg.attachments))) throw Error('消息格式无效')
      for(const f of msg.attachments||[]) if(!safe(f?.id)) throw Error('附件格式无效')
    }
    if(!unique.has(chat.id)) unique.set(chat.id,chat)
  }
  if(!unique.size) throw Error('文件里没有找到有效的会话数据')
  return {raw,valid:[...unique.values()],hasSettings:!!raw.settings,images:Object.keys(raw.images||{}).length,restore:false}
}
function restoreConfig(next,current) {
  const match=(a,b)=>a?.baseUrl===b?.baseUrl && a?.provider===b?.provider
  const withKey=(p,old)=>({...p,apiKey:p.apiKey||(match(p,old)?old?.apiKey:'')||''})
  const data=withKey(next,current)
  if(next.search) data.search=withKey(next.search,current.search)
  if(Array.isArray(next.profiles)) data.profiles=next.profiles.filter(p=>safe(p?.id)&&typeof p.baseUrl==='string').map(p=>withKey(p,current.profiles.find(q=>q.id===p.id)))
  if(!data.profiles?.length) delete data.profiles
  return data
}
export async function importBackup(plan,replace,api) {
  const {raw}=plan, state=api.chat.getState()
  const existing=new Set(replace?[]:state.conversations.map(c=>c.id))
  const incoming=plan.valid.filter(c=>!existing.has(c.id))
  if(!incoming.length&&!plan.restore) return 0
  const folders=new Map((replace?[]:state.folders).map(f=>[f.id,f]))
  for(const folder of raw.folders||[]) if(safe(folder?.id)&&typeof folder.name==='string'&&!folders.has(folder.id)) folders.set(folder.id,folder)
  const staged=new Map(), ids=new Map(), trees=new Map()
  const chats=JSON.parse(JSON.stringify(incoming))
  for(const chat of chats) {
    const tree=raw.branches?.[chat.id] && JSON.parse(JSON.stringify(raw.branches[chat.id]))
    if(tree) trees.set(chat.id,tree)
    if(!folders.has(chat.folderId)) chat.folderId=null
    for(const msg of messages(chat,tree)) for(const f of msg.attachments||[]) {
      if(!f.image&&!f.dataUrl) continue
      const data=f.dataUrl||raw.images?.[f.id]
      if(typeof data!=='string'||!data.startsWith('data:image/')) throw Error('备份缺少图片，未更改本地记录')
      if(!ids.has(f.id)) ids.set(f.id,api.id())
      f.id=ids.get(f.id)
      f.image=true
      delete f.dataUrl
      staged.set(f.id,data)
    }
  }
  await api.write(staged)
  const undo=new Map()
  const put=(k,v)=>{
    if(!undo.has(k)) undo.set(k,localStorage.getItem(k))
    if(v==null) localStorage.removeItem(k)
    else localStorage.setItem(k,v)
  }
  try {
    api.flush()
    window.flushBranches?.()
    const latest=api.chat.getState()
    if(!replace&&latest.conversations!==state.conversations) throw Error('会话已变化，请重试导入')
    const next={conversations:replace?chats:[...chats,...latest.conversations],folders:[...folders.values()],
      activeId:replace?(chats.find(c=>c.id===raw.activeId)||chats[0]).id:latest.activeId}
    if(replace) for(const k of Object.keys(localStorage)) if(k.startsWith('dsgo-branch:')) put(k,null)
    for(const [id,tree] of trees) put(branchKey(id),JSON.stringify(tree))
    if(plan.restore) for(const k of prefs) {
      const v=raw.preferences?.[k]
      if(typeof v==='string'&&((k==='ds-reading'||k==='ds-bot-look')?!!JSON.parse(v):/^[012]$/.test(v))) put(k,v)
    }
    put('deepseek-conversations',JSON.stringify({state:next,version:0}))
    if(plan.restore&&raw.settings) api.settings(restoreConfig(raw.settings,api.current()))
    if(replace) api.reset()
    window.__dsBranchSync?.(true)
    api.chat.setState(next)
    api.flush()
    window.__dsBranchSync?.()
    if(replace){
      const previousIds = new Set()
      for (const chat of state.conversations) {
        let tree
        try { tree=JSON.parse(undo.get(branchKey(chat.id))||'null') } catch {}
        for (const msg of messages(chat,tree)) for (const file of msg.attachments||[]) {
          if (file.image&&!staged.has(file.id)) previousIds.add(file.id)
        }
      }
      await api.remove([...previousIds])
    }
    if(plan.restore) window.dispatchEvent(new Event('preferences-restored'))
    return chats.length
  } catch(error) {
    for(const [k] of undo) localStorage.removeItem(k)
    for(const [k,v] of undo) if(v!==null) localStorage.setItem(k,v)
    await api.remove([...staged.keys()])
    throw error
  }
}
