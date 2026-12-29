import {quiet} from './bot/look.js'

// Capture the last visible row before the store appends a user/assistant pair.
export function useSendMotion(React,active,messages){
  const pending=React.useRef(null)
  const motion=React.useRef([])
  React.useLayoutEffect(()=>{
    const job=pending.current
    if(!job)return
    if(active!==job.id){pending.current=null;return}
    const message=messages[job.index]
    if(!message)return
    pending.current=null
    if(message.role!=='user'||quiet()||document.hidden)return
    const row=document.querySelector('.message-user[data-mid="'+CSS.escape(message.id)+'"]')
    if(!row||!row.animate)return
    const list=row.closest('.messages-list')
    const viewport=row.closest('.messages-container')
    const light=document.documentElement.dataset.motion==='light'
    for(const a of motion.current)a.cancel()
    const animations=motion.current=[]
    if(!job.index)list.classList.add('sending-turn')
    if(job.follow)viewport.scrollTop=viewport.scrollHeight
    if(!light&&job.anchor?.isConnected){
      const dy=job.y-job.anchor.getBoundingClientRect().top
      const top=viewport.getBoundingClientRect().top
      if(dy>1&&dy<viewport.clientHeight){
        for(let n=row.previousElementSibling;n;n=n.previousElementSibling){
          if(n.getBoundingClientRect().bottom+dy<top)break
          animations.push(n.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],
            {duration:350,easing:'cubic-bezier(.2,.74,.24,1)'}))
        }
      }
    }
    const bubble=row.querySelector('.msg-attachments')?row:row.querySelector('.user-bubble')||row
    const travel=Math.min(light?12:64,Math.max(0,job.source-bubble.getBoundingClientRect().bottom-4))
    const duration=light?120:390
    const enter=bubble.animate([
      {opacity:0,transform:'translateY('+travel+'px) scale(.94)',transformOrigin:'right bottom',easing:'cubic-bezier(.23,.06,.36,1)'},
      {opacity:1,transform:'translateY('+travel*.78+'px) scale(.98)',transformOrigin:'right bottom',offset:.24,easing:'cubic-bezier(.18,.71,.24,1)'},
      {opacity:1,transform:'none',transformOrigin:'right bottom'}
    ],{duration,fill:'backwards'})
    enter.id='outgoing-bubble'
    animations.push(enter)
    const reply=row.nextElementSibling
    if(reply?.matches('.message-assistant')&&reply.querySelector('.thinking-indicator')){
      reply.classList.add('sending-reply')
      animations.push(reply.animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}],
        {duration:light?90:230,delay:duration*.66,fill:'backwards',easing:'cubic-bezier(.21,.8,.21,1)'}))
    }
    Promise.allSettled(animations.map(a=>a.finished)).then(()=>{
      if(motion.current===animations)motion.current=[]
    })
  },[active,messages])
  return (id,index,follow)=>{
    const composer=document.querySelector('.chat-input-inner')
    if(!composer||quiet()||document.hidden)return
    const anchor=document.querySelector('.messages-list > .message:last-child')
    pending.current={id,index,anchor,y:anchor?.getBoundingClientRect().top,
      source:composer.getBoundingClientRect().top,follow:!index||follow}
  }
}
