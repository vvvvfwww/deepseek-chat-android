import {quiet} from './look.js'

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const axis=()=>({p:0,v:0})
function spring(s,to,k,c,dt){
  // Small integration steps keep a fast drag stable on slower WebViews.
  const n=Math.max(1,Math.ceil(dt*150)),h=dt/n
  for(let i=0;i<n;i++){
    s.v+=((to-s.p)*k-s.v*c)*h
    s.p+=s.v*h
  }
}

export function homeGestures(carrier,getBot,canMove,pose,pauseIdle,resumeIdle){
  const x=axis(),y=axis(),press=axis(),tilt=axis(),nod=axis()
  let draggingLabel=false
  let hand,follow,until=0,typed=-Infinity,aim=0,lastTap=-Infinity,frame=0,tick=0,label
  function ready(){
    return canMove()&&!quiet()&&!document.hidden&&!document.getElementById('boot')
  }
  function reset(){
    cancelAnimationFrame(frame)
    frame=0
    draggingLabel=false
    hand=follow=null
    until=tick=0
    typed=lastTap=-Infinity
    for(const a of [x,y,press,tilt,nod])a.p=a.v=0
    carrier.style.removeProperty('transform')
    delete carrier.dataset.gesture
    label?.style.removeProperty('transform')
    label?.style.removeProperty('opacity')
    label=null
    const bot=getBot()
    if(bot){bot.lidLimit=null;bot.setGazeTarget(null)}
  }
  function wake(){
    if(frame)return
    pauseIdle()
    label=carrier.closest('.welcome')?.querySelector('h1')
    tick=performance.now()
    frame=requestAnimationFrame(update)
  }
  function begin(id,cx,cy){
    if(!ready()||hand)return
    hand={id,cx,cy,start:performance.now(),ax:x.p,ay:y.p,dx:0,dy:0,drag:false}
    follow=null;until=0;typed=-Infinity
    press.v=clamp(press.v+8,2,11)
    if(hand.start-lastTap>=370)pose('curious')
    wake()
  }
  function end(cancel=false){
    if(!hand)return
    const h=hand,now=performance.now(),held=now-h.start>380
    hand=null
    const bot=getBot()
    bot.lidLimit=null
    if(cancel){pose('idle');until=0;return}
    // Repeated taps extend one reaction and feed the existing springs.
    const repeat=!held&&!h.drag&&h.start-lastTap<370
    lastTap=held||h.drag?-Infinity:now
    if(repeat){
      if(bot.state!=='laughing'){
        pose('laughing');bot.bounceOnce()
      }else{
        nod.v=clamp(nod.v-90,-165,110)
      }
    }else if(h.drag)pose('surprised')
    else if(held){pose('happy');nod.v=-160}
    else{
      const box=carrier.parentElement.getBoundingClientRect()
      const left=h.cx<box.left+box.width/2
      pose('playful')
      if(now-bot.winkAt>=320){bot.winkEye=left?0:1;bot.winkAt=now+35}
      bot.winkUntil=now+1500
      tilt.v=clamp(tilt.v+(left?-150:150),-185,185)
      nod.v=clamp(nod.v-145,-175,100)
    }
    until=now+(h.drag?570:860)
    if(bot.hopAt>=0)until=Math.max(until,bot.hopAt+1340)
  }
  function update(now){
    if(!ready()){reset();return}
    const dt=clamp((now-tick)/1000,0,.05)
    tick=now
    const bot=getBot(),box=carrier.parentElement.getBoundingClientRect()
    const size=box.width,cx=box.left+size/2,cy=box.top+size/2
    let tx=0,ty=0,rotation=0,force=0,lx=0,ly=0,state=''
    if(hand){
      const h=hand
      if(h.drag){
        draggingLabel=true
        const zone=carrier.closest('.messages-container').getBoundingClientRect()
        const maxX=Math.max(10,Math.min(box.left-zone.left,zone.right-box.right)-12)
        const range=h.dy>0?Math.min(48,zone.bottom-box.bottom-48):Math.min(112,box.top-zone.top-6)
        const maxY=Math.max(3,range)
        tx=maxX*Math.tanh((h.dx+h.ax)/maxX)
        ty=maxY*Math.tanh((h.dy+h.ay)/maxY)
        rotation=clamp(tx*.105+x.v*.018,-16,16)
        lx=clamp(h.dx/70,-1,1);ly=clamp(h.dy/65,-1,1)
        force=.42;bot.lidLimit=null;state='drag'
      }else{
        const f=clamp((now-h.start-180)/220,0,1),hold=f*f*(3-2*f)
        force=1+.45*hold
        lx=(h.cx-cx)*2/size;ly=(h.cy-cy)*2/size
        rotation=lx*13;bot.lidLimit=1-.94*hold
        state=hold>.5?'hold':'press'
      }
    }else if(now<until){
      state='release';lx=-x.p/66
    }else if(now-typed<1600){
      const reading=now-typed<700
      lx=reading?aim:0;ly=reading?1:-.22
      ty=reading?6:-3;rotation=reading?aim*7:5
      state=reading?'reading':'listening'
      pose(reading?'listening':'curious')
    }else if(follow&&now<follow.until){
      lx=(follow.x-cx)/size;ly=(follow.y-cy)/size
      tx=clamp(lx*6,-8,8);ty=clamp(ly*3,-5,5);rotation=tx*.7
      state='follow';pose('idle')
    }
    spring(x,tx,hand?1250:235,hand?64:18,dt)
    spring(y,ty,hand?1250:235,hand?64:18,dt)
    spring(press,force,420,24,dt);spring(tilt,rotation,270,21,dt);spring(nod,0,250,15,dt)
    const speed=Math.min(1,Math.hypot(x.v,y.v)/670)
    const stretch=1+.104*press.p+.006*nod.p-.052*speed
    if(!state&&[x,y,tilt,press,nod].every(a=>Math.abs(a.p)<.03&&Math.abs(a.v)<1)){
      reset();pose('idle');resumeIdle();return
    }
    carrier.dataset.gesture=state||'settling'
    bot.setGazeTarget(state?{x:cx+x.p+lx*size,y:cy+y.p+ly*size}:null)
    carrier.style.transform='translate3d('+x.p+'px,'+(y.p+nod.p+7*press.p)+'px,0) rotate('+tilt.p+'deg) scale('+stretch+','+1/stretch+')'
    if(label&&draggingLabel){
      // Match the preview: the greeting only yields when the face moves toward it.
      const down=Math.max(0,y.p)
      label.style.transform='translateY('+down*.96+'px)'
      label.style.opacity=1-.52*clamp(down/45,0,1)
    }
    frame=requestAnimationFrame(update)
  }
  carrier.addEventListener('pointerdown',e=>{
    if(!ready()||!e.isPrimary||e.button!==0)return
    e.preventDefault()
    begin(e.pointerId,e.clientX,e.clientY)
    carrier.setPointerCapture(e.pointerId)
  })
  carrier.addEventListener('pointermove',e=>{
    if(hand?.id!==e.pointerId)return
    hand.dx=e.clientX-hand.cx;hand.dy=e.clientY-hand.cy
    if(Math.hypot(hand.dx,hand.dy)>8)hand.drag=true
  })
  carrier.addEventListener('pointerup',e=>{if(hand?.id===e.pointerId)end()})
  carrier.addEventListener('lostpointercapture',e=>{if(hand?.id===e.pointerId)end(true)})
  carrier.oncontextmenu=()=>false
  carrier.onkeydown=e=>{
    if(![' ','Enter'].includes(e.key)||e.repeat)return
    e.preventDefault()
    const r=carrier.getBoundingClientRect()
    begin('key',r.left+r.width/2,r.top+r.height/2)
  }
  carrier.onkeyup=e=>{if(hand?.id==='key'&&[' ','Enter'].includes(e.key))end()}
  carrier.onblur=()=>{if(hand?.id==='key')end(true)}
  function point(e){
    if(hand||!ready()||!e.target.closest('.welcome')||carrier.contains(e.target))return
    follow={x:e.clientX,y:e.clientY,until:performance.now()+820}
    wake()
  }
  for(const type of ['pointerdown','pointermove'])document.addEventListener(type,point,{passive:true})
  function typing(e){
    const input=e.target
    if(!input.matches('.chat-textarea')||!ready()||hand)return
    const now=performance.now()
    const line=input.value.slice(0,input.selectionStart).split('\n').pop()
    const units=Array.from(line).reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.54),0)
    aim=Math.min(1,units*16/Math.max(1,input.clientWidth-18))*1.72-.86
    if(now-typed>625)nod.v=76
    typed=now;until=0;follow=null;wake()
  }
  for(const type of ['focusin','input'])document.addEventListener(type,typing)
  return reset
}
