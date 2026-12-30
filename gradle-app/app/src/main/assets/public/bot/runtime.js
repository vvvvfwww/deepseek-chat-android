import {readLook,character,iconFor,quiet,inkFor} from './look.js'
import {homeGestures} from './touch.js'
import {launch} from './launch.js'

const root=document.documentElement
const moods=['curious','happy','playful','humming','listening','bored','excited','surprised','proud','confused','shy']
const replyMoods=['listening','curious','happy','shy']
const ease=t=>t*t*(3-2*t)
let look=readLook(),actor,slot,flight,oldRect,previous,sequence=0,clock
let hidden=false
let stampKey='',greeting,pendingHome,flightPose
const carrier=document.createElement('div')
const sizeObserver=new ResizeObserver(capture)
let inView=true
const visibility=new IntersectionObserver(entries=>{
  const entry=entries[entries.length-1]
  if(entry.target!==slot||inView===entry.isIntersecting)return
  inView=entry.isIntersecting
  if(!inView){
    clearTimeout(clock)
    actor.bot.setPaused(true)
  }else if(previous)sync({...previous,refresh:true})
})
carrier.className='bot-carrier'
carrier.setAttribute('aria-hidden','true')
const canMove=()=>previous?.empty&&!hidden&&!flight&&carrier.isConnected
const resetHand=homeGestures(carrier,()=>actor?.bot,canMove,name=>pose(name,true),
  ()=>clearTimeout(clock),()=>{if(canMove())clock=setTimeout(idle,1450)})
window.addEventListener('chat-ready',()=>{
  launch(carrier,canMove()?actor:null)
},{once:true})
function paint(){
  look=readLook()
  root.classList.toggle('with-bot',look.enabled)
  root.style.setProperty('--bot-scale',String(look.homeSize/100))
  root.style.setProperty('--reply-size',look.replySize/4+'px')
  const {ink}=inkFor(look)
  const key=look.form+ink
  if(look.enabled&&key!==stampKey){
    root.style.setProperty('--bot-ink',ink)
    root.style.setProperty('--bot-stamp',iconFor(look))
    stampKey=key
  }
  if(actor)actor.style(look,slot?.classList.contains('reply-face')?1:0)
  if(previous)sync({...previous,refresh:true})
}
function stopFlight(){
  greeting?.cancel()
  greeting=null
  document.querySelector('.bot-farewell')?.remove()
  if(flight)cancelAnimationFrame(flight)
  flight=null
  flightPose=null
  carrier.removeAttribute('style')
  carrier.classList.remove('in-flight')
}
function capture(){
  if(carrier.isConnected&&!hidden){
    const rect=carrier.getBoundingClientRect()
    if(rect.width)oldRect=rect
  }
}
function move(next,travel){
  const home=next.classList.contains('home-face')
  const interrupted=flightPose
  const source=oldRect
  oldRect=null
  stopFlight()
  visibility.disconnect()
  inView=true
  slot?.classList.remove('live-face')
  slot=next
  next.classList.add('live-face')
  function dock(){
    stopFlight()
    next.append(carrier)
    actor.edge(home?0:1)
    actor.bot.setFollowPointer(false)
    if(home){
      carrier.removeAttribute('aria-hidden')
      carrier.setAttribute('role','button')
      carrier.setAttribute('aria-label','和角色打招呼')
      carrier.tabIndex=0
    }else{
      visibility.observe(next)
      carrier.setAttribute('aria-hidden','true')
      for(const key of ['role','aria-label','tabindex'])carrier.removeAttribute(key)
    }
    sizeObserver.disconnect()
    sizeObserver.observe(next)
    capture()
  }
  if(!source||!travel||quiet()||hidden){dock();return}
  const zone=document.querySelector('.messages-container').getBoundingClientRect()
  const bottom=document.querySelector('.chat-input-container')?.getBoundingClientRect().top||zone.bottom
  // A quick reversal starts at the actual painted pose, not its rotated bounding box.
  const startX=interrupted?.x??source.left+source.width/2
  const startY=interrupted?.y??Math.max(zone.top+18,Math.min(bottom-18,source.top+source.height/2))
  const startSize=interrupted?.size??source.width
  const startEdge=interrupted?.edge??(home?1:0)
  const distance=interrupted?Math.max(.12,Math.abs((home?0:1)-startEdge)):1
  const now=performance.now()
  document.body.append(carrier)
  const duration=root.dataset.motion==='light'?120:(home?910:805)*Math.sqrt(distance)
  const fade=Math.min(300,duration)
  if(home){
    greeting=next.closest('.welcome')?.querySelector('h1')?.animate(
      [{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],
      {duration:fade,delay:duration-fade,fill:'backwards',easing:'ease-out'})
  }else if(!interrupted){
    const welcome=document.createElement('span')
    welcome.className='bot-farewell'
    welcome.textContent='今天聊点什么？'
    welcome.style.top=(source.bottom+10)+'px'
    document.body.append(welcome)
    welcome.animate([{opacity:1},{opacity:0,transform:'translateY(-7px)'}],{duration:Math.min(duration,200),fill:'forwards'}).onfinish=()=>welcome.remove()
  }
  carrier.classList.add('in-flight')
  function step(time){
    if(!next.isConnected||hidden||quiet()||document.hidden){dock();return}
    const rect=next.getBoundingClientRect()
    const t=Math.min(1,Math.max(0,(time-now)/duration)),f=ease(t),bend=Math.sin(Math.PI*f)*distance
    if(t===1){dock();return}
    const x=startX+(rect.left+rect.width/2-startX)*f+bend*innerWidth*(home?.09:-.075)
    const y=startY+(rect.top+rect.height/2-startY)*f+30*bend
    const size=(startSize+(rect.width-startSize)*f)*(1+.045*bend)
    const angle=(interrupted?.angle??0)*(1-f)+bend*(home?14:-19)
    const edge=startEdge+((home?0:1)-startEdge)*f
    flightPose={x,y,size,angle,edge}
    carrier.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+(size/152)+')'
    actor.edge(edge)
    flight=requestAnimationFrame(step)
  }
  step(now)
}
function pose(name,gesture=false){
  if(actor.bot.state!==name)actor.bot.setState(name,{resetEyes:false,gesture})
  carrier.dataset.pose=name
}
function idle(){
  if(quiet()||hidden||document.hidden)return
  const choices=moods.filter(m=>m!==actor.bot.state)
  const next=actor.bot.state==='idle'?choices[Math.floor(Math.random()*choices.length)]:'idle'
  pose(next)
  if(next==='playful'||next==='happy')actor.bot.bounceOnce()
  clock=setTimeout(idle,next==='idle'?640:1600+Math.random()*1650)
}
function restAtReply(){
  pose('idle')
  if(quiet()){
    clock=setTimeout(()=>actor.bot.setPaused(true),460)
    return
  }
  // Keep the small avatar expressive without bouncing beside the text.
  function glance(){
    if(!inView||hidden||document.hidden||quiet()||previous.stream||previous.empty)return
    const resting=actor.bot.state==='idle'
    pose(resting?replyMoods[Math.floor(Math.random()*replyMoods.length)]:'idle')
    clock=setTimeout(glance,resting?1700:2500+Math.random()*1800)
  }
  clock=setTimeout(glance,2400)
}
function sync(state){
  const prior=previous
  previous=state
  hidden=state.blocked||!look.enabled
  const next=state.empty?document.querySelector('.welcome .home-face'):
    state.id&&document.querySelector('.message-assistant[data-mid="'+CSS.escape(state.id)+'"] .reply-face')
  if(!flight&&(hidden||slot!==next||state.refresh))resetHand()
  if(!next||!look.enabled){
    visibility.disconnect()
    // Keep the departure point through extra renders before the first reply mounts.
    if(prior?.empty&&!state.empty&&oldRect)pendingHome={active:state.active,rect:oldRect}
    if(hidden||state.empty||pendingHome?.active!==state.active)pendingHome=null
    oldRect=null
    clearTimeout(clock);stopFlight();sizeObserver.disconnect();carrier.remove();slot?.classList.remove('live-face');slot=null
    actor?.bot.setPaused(true)
    return
  }
  if(!actor){actor=character();carrier.append(actor.svg)}
  const home=state.empty
  const changed=slot!==next
  const departing=!home&&pendingHome?.active===state.active&&pendingHome?.rect
  if(departing)oldRect=departing
  pendingHome=null
  const cross=changed&&oldRect&&prior&&!hidden&&!quiet()&&!document.getElementById('boot')&&(prior.empty!==home||!!departing)
  const wasLive=prior?.id===state.id&&prior?.stream
  if(changed)move(next,cross)
  carrier.classList.toggle('in-flight',!!flight)
  carrier.hidden=hidden
  if(hidden)document.querySelector('.bot-farewell')?.remove()
  const ended=wasLive&&!state.stream&&state.hasText&&!state.error&&!prior.stream.signal?.aborted
  if(!changed&&!state.refresh&&prior?.blocked===state.blocked&&prior?.stream===state.stream&&prior?.hasText===state.hasText)return
  const paused=hidden||document.hidden||!inView
  actor.bot.setPaused(paused)
  clearTimeout(clock)
  const token=++sequence
  const after=(ms,fn)=>{clock=setTimeout(()=>{if(token===sequence)fn()},ms)}
  if(paused)return
  if(home){
    pose(cross?'playful':'curious')
    if(cross)after(root.dataset.motion==='light'?120:900,()=>{pose('curious');if(!quiet()&&root.dataset.motion==='full')actor.bot.bounceOnce();after(1500,idle)})
    else after(document.getElementById('boot')?3300:1500,idle)
  }else if(state.stream){
    if(state.hasText)pose('writing')
    else {
      pose(cross?'excited':state.web?'searching':'working')
      after(cross?(root.dataset.motion==='light'?120:780):10,()=>{pose(state.web?'searching':'working');after(950,()=>pose('thinking'))})
    }
  }else if(ended&&!quiet()){
    pose('celebrate')
    after(1200,()=>{pose('happy');after(950,restAtReply)})
  }else{
    restAtReply()
  }
}
export function useCharacter(React,active,messages,stream,blocked,web){
  const last=messages[messages.length-1]
  const msg=stream?.messageId?messages.find(m=>m.id===stream.messageId):last
  const id=msg?.role==='assistant'?msg.id:null
  const hasText=!!msg?.content
  const error=msg?.content?.startsWith('错误：')
  const empty=!messages.length
  React.useLayoutEffect(()=>{
    sync({active,id,empty,stream,blocked,web,hasText,error})
    return capture
  },[active,id,empty,stream,blocked,web,hasText,error])
}
paint()
window.addEventListener('bot-look',paint)
window.addEventListener('preferences-restored',paint)
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',paint)
document.addEventListener('scroll',e=>{if(e.target===slot?.closest('.messages-container'))capture()},true)
new MutationObserver(paint).observe(root,{attributes:true,attributeFilter:['data-theme','data-style','data-motion']})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(!flight)resetHand();actor?.bot.setPaused(true);clearTimeout(clock)}
  else if(previous)sync({...previous,refresh:true})
})
