import { conversationIcons } from './conversation-icons.js'

function timestamp(chat) {
  return Number(chat.updatedAt || chat.createdAt) || 0
}

function recency(date) {
  const now = new Date()
  const start = days => new Date(now.getFullYear(), now.getMonth(), now.getDate()-days).getTime()
  return date >= start(0) ? '今天' : date >= start(1) ? '昨天' : date >= start(6) ? '最近 7 天' : '更早'
}

function timeLabel(chat) {
  const value = timestamp(chat)
  if (!value) return ''
  const d = new Date(value)
  const pad = n => String(n).padStart(2,'0')
  if (recency(value) === '今天') return pad(d.getHours()) + ':' + pad(d.getMinutes())
  return (d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + '/') +
    (d.getMonth()+1) + '/' + d.getDate()
}

function preview(chat) {
  const msgs = chat.messages
  for (let i=msgs.length-1; i>=0; i--) {
    const msg = msgs[i]
    const text = (msg.content || '').slice(0,220)
      .replace(/!?\[([^\]]+)\]\([^)]+\)/g,'$1')
      .replace(/^[#>\s*-]+|\*\*|`+/g,'').replace(/\s+/g,' ').trim()
    if (text && text !== chat.title) return text
    if (msg.attachments?.length) return msg.attachments[0].name || '附件'
  }
  return ''
}

function groupChats(chats,folders) {
  const pinned = []
  const byFolder = new Map(folders.map(f=>[f.id,[]]))
  const groups = new Map()
  for (const chat of chats) {
    if (chat.pinned) pinned.push(chat)
    else if (byFolder.has(chat.folderId)) byFolder.get(chat.folderId).push(chat)
    else {
      const label = recency(timestamp(chat))
      if (!groups.has(label)) groups.set(label,[])
      groups.get(label).push(chat)
    }
  }
  return {pinned,byFolder,groups}
}

export function createHistory(React,search) {
  const h = React.createElement
  const Icon = conversationIcons(h)
  const icon = (name,size,className)=>h(Icon,{name,size,className})
  const action = (name,label,onClick,className)=>h('button',{
    type:'button',className,title:label,'aria-label':label,onClick
  },icon(name,21))

  function History({chats,folders,active,expanded,select,openChatMenu,openFolderMenu,addChat,addFolder,
    toggleFolder,addInFolder,settings,jump,press,pressFolder,move,end,held,theme,styleId,update}) {
    const dark=styleId==='ink'||theme==='dark'||(theme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches)
    const [query,setQuery] = React.useState('')
    const term = React.useDeferredValue(query).trim().toLowerCase()
    const ordered = React.useMemo(()=>[...chats].sort((a,b)=>timestamp(b)-timestamp(a)),[chats])
    const results = React.useMemo(()=>term ? search(ordered,term) : [],[ordered,term])
    const {pinned,byFolder,groups} = React.useMemo(()=>groupChats(ordered,folders),[ordered,folders])
    const input = React.useRef(null)
    const gestures = (item,start,menu,activate)=>({
      onPointerDown:event=>start(event,item),onPointerMove:move,onPointerUp:end,onPointerCancel:end,
      onContextMenu:event=>{event.preventDefault();end();menu(item)},
      onClick:event=>{
        if (!held.current || event.detail===0) activate(item.id)
        held.current=false
      }
    })
    function row(chat) {
      return h('div',{className:'history-entry',key:chat.id},
        h('button',{type:'button',title:chat.title,
        className:'sider-item'+(chat.id===active?' active':''),
        'aria-current':chat.id===active?'true':undefined,
        ...gestures(chat,press,openChatMenu,select)},
        h('span',{className:'history-line'},
          h('span',{className:'item-title'},chat.title || '新对话'))),
        chat.id===active&&action('Ellipsis','会话操作',()=>openChatMenu(chat),'history-more'))
    }
    const group = (label,items)=>h('section',{key:label,className:'sider-group'},
      h('h3',{className:'group-label'},label),
      items.map(row))
    function folder(f) {
      const items = byFolder.get(f.id)
      const open = expanded.has(f.id)
      return h('div',{key:f.id,className:'history-folder'},
        h('button',{type:'button',className:'folder-row','aria-expanded':open,
          ...gestures(f,pressFolder,openFolderMenu,toggleFolder)},
          icon('Folder',20),h('span',{className:'folder-name'},f.name),
          h('span',{className:'folder-count'},items.length),icon('ChevronRight',16,'history-chevron')),
        open && items.map(row),
        open && h('button',{type:'button',className:'folder-new-row',onClick:()=>addInFolder(f.id)},
          icon('SquarePen',16),'在此文件夹新建对话'))
    }
    function hit(result) {
      return h('button',{className:'sider-hit',type:'button',key:JSON.stringify([result.convId,result.msgId]),
        onClick:()=>jump && result.msgId ? jump(result.convId,result.msgId) : select(result.convId)},
        h('span',{className:'hit-title'},result.convTitle),
        result.snippet && h('span',{className:'hit-snippet'},result.snippet))
    }
    const empty = (name,label)=>h('div',{className:'sider-empty',role:'status'},icon(name,34),label)
    return h(React.Fragment,null,
      h('header',{className:'history-header'},h('img',{src:'./bot/wink.svg',width:34,height:34,alt:''}),h('h2',null,'DeepSeek'),
        action('FolderPlus','新建文件夹',addFolder,'history-tool'),
        action('SquarePen','新建对话',addChat,'history-tool history-compose')),
      h('div',{className:'sider-search-wrap'},icon('Search',17),
        h('input',{className:'sider-search',ref:input,'aria-label':'搜索会话与消息',
          placeholder:'搜索会话',value:query,onChange:event=>setQuery(event.target.value)}),
        query && action('X','清空搜索',()=>{setQuery('');input.current?.focus()},'sider-search-clear')),
      h('div',{className:'sider-list',key:term?'hits':'list'},term ?
        (results.length ? h('div',{className:'sider-hits'},results.map(hit)) : empty('SearchX','没有匹配的内容')) :
        h(React.Fragment,null,
          pinned.length>0 && group('置顶',pinned),
          folders.length>0 && h('section',{className:'sider-group'},h('h3',{className:'group-label'},'文件夹'),folders.map(folder)),
          !chats.length && !folders.length && empty('MessagesSquare','暂无对话'),
          [...groups].map(([label,items])=>group(label,items)))),
      h('footer',{className:'sider-footer'},h('button',{type:'button',onClick:settings},
        icon('Settings',20),h('span',null,'设置')),
        action(dark?'Sun':'Moon','切换明暗',()=>update({theme:dark?'light':'dark',styleId:dark?'minimal':styleId}),'history-theme')))
  }
  // Preserve scroll and search state, but skip list updates during background streaming.
  return React.memo(History,(before,after)=>!before.open && !after.open)
}
