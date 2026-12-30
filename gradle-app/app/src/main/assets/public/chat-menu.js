import {conversationIcons} from './conversation-icons.js'

export function motionTime(ms){
  const mode=document.documentElement.dataset.motion
  return mode==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches?0:mode==='light'?120:ms
}

// Native back can arrive between a title tap and the double-tap deadline.
let pendingTitle=null
export function cancelTitleTap(){
  if(!pendingTitle)return false
  pendingTitle()
  return true
}

export function createMenus(React,portal){
  const h=React.createElement,Icon=conversationIcons(h)
  function ChatTitle({title,id,onTap,rename}){
    const [open,setOpen]=React.useState(false)
    const [editing,setEditing]=React.useState(false)
    const timer=React.useRef()
    const close=()=>{setOpen(false);setEditing(false)}
    const cancel=React.useCallback(()=>{
      clearTimeout(timer.current)
      timer.current=null
      if(pendingTitle===cancel)pendingTitle=null
    },[])
    React.useEffect(()=>{
      function elsewhere(e){
        if(!e.target.closest('.topbar-title'))cancel()
      }
      document.addEventListener('pointerdown',elsewhere,true)
      document.addEventListener('visibilitychange',cancel)
      document.addEventListener('keydown',cancel)
      window.addEventListener('blur',cancel)
      return ()=>{
        cancel()
        document.removeEventListener('pointerdown',elsewhere,true)
        document.removeEventListener('visibilitychange',cancel)
        document.removeEventListener('keydown',cancel)
        window.removeEventListener('blur',cancel)
      }
    },[id,cancel])
    React.useEffect(()=>{
      if(!open)return
      const prev=window.__dshSubBack
      const back=()=>{close();return true}
      window.__dshSubBack=back
      function escape(e){if(e.key==='Escape')close()}
      document.addEventListener('keydown',escape)
      return ()=>{
        if(window.__dshSubBack===back)window.__dshSubBack=prev
        document.removeEventListener('keydown',escape)
      }
    },[open])
    const click=()=>{
      onTap()
      if(!id)return
      if(timer.current){cancel();return}
      pendingTitle=cancel
      timer.current=setTimeout(()=>{cancel();setOpen(true)},350)
    }
    function row(icon,label,selector){
      const target=document.querySelector(selector)
      if(!target)return null
      return h('button',{className:'action-sheet-item',onClick:()=>{
        close()
        requestAnimationFrame(()=>{if(target.isConnected)target.click()})
      }},h(Icon,{name:icon}),label)
    }
    return h(React.Fragment,null,
      h('button',{className:'topbar-title',onClick:click,'aria-expanded':id?open:undefined,'aria-haspopup':id?'dialog':undefined},
        h('span',null,title),id&&h(Icon,{name:'ChevronDown',size:15})),
      open&&portal(h('div',{className:'action-sheet-mask',onClick:close},
        h('div',{className:'action-sheet',role:'dialog','aria-label':'会话菜单',onClick:e=>e.stopPropagation()},
          h('div',{className:'action-sheet-title'},title),
          editing?h('form',{className:'chat-rename',onSubmit:e=>{
            e.preventDefault()
            const value=e.target.elements.chatName.value.trim()
            if(value){rename(id,value);close()}
          }},h('input',{name:'chatName',defaultValue:title,autoFocus:true,maxLength:100,'aria-label':'会话名称'}),h('button',null,'保存')):
          h(React.Fragment,null,
            row('Search','搜索本次对话','.topbar [title="在当前对话中搜索"]'),
            row('LayoutList','提问目录','.reading-index'),
            row('Layers','会话分支','.ds-br-chip'),
            h('button',{className:'action-sheet-item',onClick:()=>setEditing(true)},h(Icon,{name:'Pencil'}),'重命名')),
          h('button',{className:'action-sheet-cancel',onClick:close},'取消'))),document.body))
  }
  return {ChatTitle,Icon}
}

// Sample the current frame before React detaches the sheet and cancels its CSS animation.
const sheets='.action-sheet-mask,.reading-panel'
const lastFrame=new WeakMap()
function rememberSheet(){
  const overlay=document.querySelector(sheets)
  const panel=overlay?.querySelector('.action-sheet,.reading-sheet')
  if(!panel)return
  lastFrame.set(overlay,{time:performance.now(),offset:getComputedStyle(panel).transform,
    opacity:getComputedStyle(overlay).opacity,scroll:panel.scrollTop})
}
document.addEventListener('click',rememberSheet,true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')rememberSheet()},true)

// Only a single inert exit layer may survive, even on rapid close/reopen.
let leaving
const exiting=new MutationObserver(records=>{
  if(leaving&&document.querySelector(sheets)){
    leaving.remove()
    leaving=null
  }
  const duration=motionTime(380)
  if(!duration)return
  for(const change of records)for(const el of change.removedNodes){
    if(!el.matches?.(sheets)||el.isConnected||el.hasAttribute('aria-hidden'))continue
    const panel=el.querySelector('.action-sheet,.reading-sheet')
    if(!panel||document.querySelector(sheets))continue
    const sample=lastFrame.get(el)
    const from=sample&&performance.now()-sample.time<80?sample:null
    const reading=el.classList.contains('reading-panel')
    leaving?.remove()
    leaving=el
    el.inert=true
    el.setAttribute('aria-hidden','true')
    el.className='leaving-overlay'
    panel.className=reading?'leaving-reading':'leaving-sheet'
    el.style.pointerEvents='none'
    document.body.append(el)
    panel.scrollTop=from?.scroll||0
    const opacity=Number(from?.opacity??1)
    const ms=duration*Math.max(.3,opacity)
    el.animate([{opacity},{opacity:0}],{duration:ms,easing:'ease-out'})
    const dispose=()=>{el.remove();if(leaving===el)leaving=null}
    panel.animate([{transform:from?.offset||'none'},{transform:'translateY(102%)'}],
      {duration:ms,easing:'cubic-bezier(.21,.8,.21,1)'}).finished.then(dispose,dispose)
  }
})
exiting.observe(document.body,{childList:true})

export function useSettingsMotion(React,page){
  const last=React.useRef(page)
  React.useLayoutEffect(()=>{
    const returning=page==='home'
    const panel=document.querySelector('.settings-transition .settings-page')
    if(panel&&page!==last.current&&motionTime(320)){
      const effect=panel.animate([{transform:'translateX('+(returning?-22:22)+'px)',opacity:.45},{transform:'none',opacity:1}],
        {duration:motionTime(320),easing:'cubic-bezier(.22,.8,.24,1)'})
      last.current=page
      return ()=>effect.cancel()
    }
    last.current=page
  },[page])
}
