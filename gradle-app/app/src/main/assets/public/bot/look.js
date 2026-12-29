import './engine.js'

const paints={
 black:['纯黑','#000000'],gray:['中灰','#808080'],brown:['栗棕','#99562f'],
 red:['朱红','#f32c3d'],orange:['橘橙','#ff700f'],yellow:['琥珀','#ffb000'],
 green:['翠绿','#00b96b'],cyan:['湖青','#00babb'],blue:['亮蓝','#1473ff'],
 violet:['紫罗兰','#8246f5'],magenta:['玫红','#ef3289']
}
const forms={blob:'原形',pebble:'卵石',bean:'豆子',egg:'椭圆',squircle:'圆角方',tablet:'扁方',
 capsule:'胶囊',cylinder:'圆柱',hex:'六边形',gem:'宝石',crystal:'水晶',wedge:'三角',
 shield:'盾牌',dome:'圆顶',arch:'拱门',cloud:'云朵',teardrop:'水滴',leaf:'叶子'}
export const sizes={homeSize:['新会话角色',60,150,5],replySize:['回复头像',80,160,4]}
const initialLook={enabled:true,paint:'black',custom:'#5752ee',form:'blob',soft:8,homeSize:100,replySize:100}
function size(v,key){
  const [,min,max,step]=sizes[key]
  const n=v[key]
  return Number.isInteger(n)&&n>=min&&n<=max&&(n-min)%step===0?n:100
}

export {paints, forms, initialLook}
export const key='ds-bot-look'
const root=document.documentElement
const ns='http://www.w3.org/2000/svg'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export const quiet=()=>reduced.matches||root.dataset.motion==='off'
export function readLook(){
  try{
    const v=JSON.parse(localStorage.getItem(key))
    if(v && (Object.prototype.hasOwnProperty.call(paints,v.paint)||v.paint==='custom') &&
       Object.prototype.hasOwnProperty.call(forms,v.form)&&/^#[0-9a-f]{6}$/i.test(v.custom)&&
       Number.isFinite(v.soft)&&v.soft>=0&&v.soft<=100)
      return {enabled:v.enabled!==false,paint:v.paint,form:v.form,soft:v.soft,custom:v.custom,
        homeSize:size(v,'homeSize'),replySize:size(v,'replySize')}
  }catch{}
  return {...initialLook}
}
export function inkFor(v){
  const dark=root.dataset.theme==='dark'||root.dataset.style==='ink'
  const ink=v.paint==='custom'?v.custom:dark&&v.paint==='black'?'#ffffff':paints[v.paint][1]
  const [r,g,b]=ink.slice(1).match(/../g).map(n=>parseInt(n,16))
  return {ink,eyes:r*.299+g*.587+b*.114>166?'#181922':'#fff'}
}
let uid=0
export function character(){
  const id=++uid
  const botSvg=document.createElementNS(ns,'svg')
  botSvg.setAttribute('aria-hidden','true')
  botSvg.classList.add('chat-bot')
  const bot=new window.GrokCharacter(botSvg,{shape:readLook().form,mode:'hold',state:'curious',loginWrap:true,reduceMotion:quiet()})
  botSvg.querySelector('defs').insertAdjacentHTML('beforeend',
 '<filter id="blend-'+id+'" x="-48%" y="-48%" width="196%" height="196%" color-interpolation-filters="sRGB">'+
 '<feGaussianBlur id="core-'+id+'" in="SourceAlpha" stdDeviation="3.1" result="core"/>'+
 '<feGaussianBlur id="spread-'+id+'" in="SourceAlpha" stdDeviation="12" result="spread"/>'+
 '<feComposite in="core" in2="spread" operator="arithmetic" k2=".62" k3=".38" result="falloff"/>'+
 '<feComponentTransfer in="falloff" result="mask"><feFuncA type="table" tableValues="0 .038 .088 .144 .21 .28 .351 .423 .5 .58 .66 .74 .818 .89 .95 .988 1"/></feComponentTransfer>'+
 '<feFlood id="color-'+id+'" flood-color="#000" result="paint"/>'+
 '<feComposite in="paint" in2="mask" operator="in"/></filter>')

  const core=botSvg.querySelector('#core-'+id),spread=botSvg.querySelector('#spread-'+id)
  let radius=-1,amount=0
  function edge(progress=0){
    const f=Math.max(0,Math.min(1,(progress-.08)/.88))
    const next=amount*(1-f*f*(3-2*f))
    if(radius===next)return
    radius=next
    bot.body.style.filter=radius>.1?'url(#blend-'+id+')':'none'
    core.setAttribute('stdDeviation',(radius*.065).toFixed(2))
    spread.setAttribute('stdDeviation',(radius*.25).toFixed(2))
  }
  function style(v,progress=0){
    const {ink,eyes}=inkFor(v)
    bot.reduceMotion=quiet()
    bot.setInk(ink)
    bot.setEyeColor(eyes)
    botSvg.querySelector('#color-'+id).setAttribute('flood-color',ink)
    if(bot.shapeName!==v.form)bot.setShape(v.form)
    amount=v.soft
    edge(progress)
  }
  style(readLook())
  return {bot,svg:botSvg,edge,style}
}

export function iconFor(v) {
  const {ink,eyes}=inkFor(v)
  const stamp=document.createElementNS(ns,'svg')
  const portrait=new window.GrokCharacter(stamp,{mode:'hold',shape:v.form,inkFlat:ink,eyeColor:eyes,reduceMotion:true,paused:true,sizePx:34})
  portrait.destroy()
  return 'url("data:image/svg+xml,'+encodeURIComponent(stamp.outerHTML)+'")'
}
