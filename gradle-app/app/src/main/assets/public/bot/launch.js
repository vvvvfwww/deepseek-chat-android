import {quiet} from './look.js'

function ease(t){
  const p=Math.max(0,Math.min(1,t))
  return p*p*p*(10+p*(-15+6*p))
}

// The icon and the live SVG have the same center and ink diameter at handoff.
export function launch(carrier,actor){
  const boot=document.getElementById('boot')
  if(!boot)return
  if(quiet()||document.hidden){boot.remove();return}
  if(!actor){
    boot.animate([{opacity:1},{opacity:0}],{duration:240}).onfinish=()=>boot.remove()
    return
  }
  const home=carrier.parentElement
  const title=home.closest('.welcome').querySelector('h1')
  const plate=boot.querySelector('#boot-plate')
  const icon=boot.querySelector('#boot-face')
  const eyes=boot.querySelector('#boot-eyes')
  const start=performance.now()
  const {bot}=actor
  const effects=[]
  const short=document.documentElement.dataset.motion==='light'
  const speed=short?3:1
  bot.setState('idle',{resetEyes:true})
  bot.blinkQueue.length=0
  bot.blinkUntil=start+2520
  bot.gazeUntil=start+2070
  bot.eyeUntil=start+2920
  bot.iconMix=1
  let frame
  function finish(){
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange',finish)
    boot.remove()
    effects.forEach(effect=>effect.cancel())
    bot.iconMix=bot.openingBlink=0
    bot.eyeEls.forEach(eye=>eye.style.removeProperty('opacity'))
    if(carrier.parentElement===home){
      carrier.style.removeProperty('transform')
      actor.edge(0)
    }
  }
  boot.addEventListener('pointerdown',finish,{once:true})
  document.addEventListener('visibilitychange',finish)
  const reveal=(node,y,delay,duration)=>{
    if(node)effects.push(node.animate([{opacity:0,translate:'0 '+y+'px'},{opacity:1,translate:'0 0'}],
      {delay:delay/speed,duration:duration/speed,easing:'ease-in-out',fill:'backwards'}))
  }
  reveal(title,7,990,552)
  reveal(document.querySelector('.main .topbar'),-7,742,630)
  reveal(document.querySelector('.chat-input-container'),14,742,630)
  boot.dataset.stage='opening'
  function step(now){
    const t=Math.max(0,(now-start)*speed)
    if(t>=1620||!boot.isConnected||!home.isConnected||carrier.parentElement!==home||carrier.hidden||quiet()){
      finish();return
    }
    const target=home.getBoundingClientRect()
    const w=innerWidth,h=innerHeight
    const open=ease((t-225)/730),grow=ease((t-242)/1030)
    const rise=ease((t-282)/1050)
    const press=ease((t-55)/237)*(1-ease((t-292)/322))
    const half=44-1.9*press
    const lift=ease((t-378)/690)*(1-ease((t-1068)/470))
    const offset=1.8*press-2.7*lift
    const x=target.left+target.width/2-w/2,y=target.top+target.height/2-h/2
    const size=64+(target.width-64)*grow-2.6*press+1.25*lift
    const reach=Math.sin(Math.PI*rise)
    const aspect=1+.021*press-.021*reach+.013*lift
    const rotate=-3*reach+1.2*lift
    const transform=scale=>' rotate('+rotate+'deg) scale('+scale*aspect+','+scale/aspect+')'
    plate.style.clipPath='inset('+(h/2-half)*(1-open)+'px '+(w/2-half)*(1-open)+'px round '+(24+66*Math.sin(Math.PI*open))*(1-open)+'px)'
    // Both faces blink together. Only one pair of eyes is visible on either side.
    const blink=ease((t-575)/160)*(1-ease((t-790)/205))
    eyes.setAttribute('transform','translate(0 49) scale(1 '+(1-.96*blink)+') translate(0 -49)')
    eyes.style.opacity=1-ease((t-700)/38)
    bot.eyeEls.forEach(eye=>eye.style.opacity=ease((t-765)/50))
    icon.style.transform='translate('+(x*rise)+'px,'+(y*rise+offset)+'px)'+transform(size/64)
    boot.style.opacity=1-ease((t-667)/180)
    bot.iconMix=1-ease((t-458)/876)
    bot.openingBlink=.96*blink
    actor.edge(1-ease((t-500)/890))
    carrier.style.transform='translate3d('+(x*(rise-1))+'px,'+(y*(rise-1)+offset)+'px,0)'+transform(size/(target.width||120))
    frame=requestAnimationFrame(step)
  }
  step(start)
}
