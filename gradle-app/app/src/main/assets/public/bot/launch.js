import {quiet} from './look.js'

function ease(t){
  const p=Math.max(0,Math.min(1,t))
  return p*p*(3-2*p)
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
  const icon=boot.querySelector('img')
  const caption=boot.querySelector('span')
  const start=performance.now()
  const {bot}=actor
  const effects=[]
  let frame
  function finish(){
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange',finish)
    boot.remove()
    effects.forEach(effect=>effect.cancel())
    bot.iconMix=bot.openingBlink=0
    if(carrier.parentElement===home){
      carrier.style.removeProperty('transform')
      actor.edge(0)
    }
  }
  boot.addEventListener('pointerdown',finish,{once:true})
  document.addEventListener('visibilitychange',finish)
  const reveal=(node,y,delay,duration)=>{
    if(node)effects.push(node.animate([{opacity:0,translate:'0 '+y+'px'},{opacity:1,translate:'0 0'}],
      {delay,duration,easing:'ease-in-out',fill:'backwards'}))
  }
  reveal(title,6,970,360)
  reveal(document.querySelector('.main .topbar'),-7,760,430)
  reveal(document.querySelector('.chat-input-container'),14,760,430)
  boot.dataset.stage='opening'
  function step(now){
    const t=Math.max(0,now-start)
    if(t>=1330||!boot.isConnected||!home.isConnected||carrier.parentElement!==home||carrier.hidden||quiet()){
      finish();return
    }
    const target=home.getBoundingClientRect()
    const w=innerWidth,h=innerHeight
    const open=ease((t-325)/580),grow=ease((t-345)/790)
    const press=ease((t-160)/165)*(1-ease((t-325)/245))
    const half=44-3*press
    const dx=(w/2-target.left-target.width/2)*(1-grow)
    const dy=(h/2-target.top-target.height/2)*(1-grow)-6*Math.sin(grow*Math.PI)
    const size=(64-5*press)*(1-grow)+target.width*grow+5*Math.sin(Math.PI*grow)
    plate.style.clipPath='inset('+(h/2-half)*(1-open)+'px '+(w/2-half)*(1-open)+'px round '+(24+42*Math.sin(Math.PI*open))*(1-open)+'px)'
    caption.style.opacity=1-ease((t-175)/145)
    const scale=size/64
    icon.style.transform='translate('+((target.left+target.width/2-w/2)*grow)+'px,'+((target.top+target.height/2-h/2)*grow-6*Math.sin(grow*Math.PI))+'px) scale('+scale+')'
    boot.style.opacity=1-ease((t-445)/235)
    bot.iconMix=1-ease((t-630)/500)
    bot.openingBlink=Math.pow(Math.max(0,1-Math.abs((t-801)/153)),1.3)
    actor.edge(1-grow)
    carrier.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+(size/(target.width||120))+')'
    frame=requestAnimationFrame(step)
  }
  step(start)
}
