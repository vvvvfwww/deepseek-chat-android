import {key,readLook,initialLook,paints,forms,character,inkFor,quiet,sizes} from './look.js'

function paintLabel(v){
  return v.paint==='black'&&inkFor(v).ink==='#ffffff'?'纯白':paints[v.paint]?.[0]
}

export function appearanceSummary(){
  const v=readLook()
  return v.enabled ? [paintLabel(v)||'自定义',forms[v.form],v.soft+'%'].join(' · ') : '已关闭'
}

export function createAppearance(React,toast){
  const h=React.createElement
  function BotIcon({size}){
    return h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round'},
      h('circle',{cx:12,cy:12,r:9}),h('path',{d:'M9 10v3m6-3v3'}))
  }
  function Appearance({header}){
    const [look,setLook]=React.useState(readLook)
    const [preview,setPreview]=React.useState('homeSize')
    const stage=React.useRef(null),actor=React.useRef(null)
    React.useLayoutEffect(()=>{
      const instance=character()
      actor.current=instance
      stage.current.append(instance.svg)
      instance.bot.setFollowPointer(!quiet())
      return ()=>{instance.bot.destroy();instance.svg.remove();actor.current=null}
    },[])
    React.useLayoutEffect(()=>{actor.current.style(look,preview==='replySize'?1:0)},[look,preview])
    function update(patch){
      setPreview('replySize' in patch&&!('homeSize' in patch)?'replySize':'homeSize')
      const next={...look,...patch}
      try{localStorage.setItem(key,JSON.stringify(next))}
      catch{toast('本地空间不足，无法保存角色外观','error');return}
      setLook(next)
      window.dispatchEvent(new Event('bot-look'))
    }
    const title=(name,value)=>h('div',{className:'look-label'},name,h('output',null,value))
    const dark=document.documentElement.dataset.theme==='dark'||document.documentElement.dataset.style==='ink'
    return h('div',{className:'settings-page bot-settings'},
      h(header,{title:'角色外观'}),
      h('div',{className:'settings-body'},
        h('div',{className:'bot-stage',ref:stage,'data-preview':preview,'aria-hidden':true,onClick:()=>{if(!quiet())actor.current.bot.bounceOnce()}}),
        h('div',{className:'form-toggle-row'},h('span',{className:'form-toggle-title'},'显示会话角色'),
          h('button',{className:'switch'+(look.enabled?' on':''),role:'switch','aria-checked':look.enabled,'aria-label':'显示会话角色',onClick:()=>update({enabled:!look.enabled})},h('span',{className:'switch-dot'}))),
        Object.entries(sizes).map(([id,[name,min,max,step]])=>
          h('div',{key:id,className:'size-control'},
            title(name,look[id]+'%'),
            h('input',{type:'range',min,max,step,value:look[id],'aria-label':name,
              onPointerDown:()=>setPreview(id),onFocus:()=>setPreview(id),
              onChange:e=>update({[id]:Number(e.target.value)})}))),
        title('颜色',paintLabel(look)||look.custom),
        h('div',{className:'bot-paints'},
          Object.entries(paints).map(([id,[label,color]])=>h('button',{key:id,title:dark&&id==='black'?'纯白':label,'aria-pressed':look.paint===id,onClick:()=>update({paint:id})},
            h('i',{style:{background:dark&&id==='black'?'#fff':color}}))),
          h('label',{className:'custom-color','data-on':look.paint==='custom'},h('i',null,'+'),
            h('input',{type:'color','aria-label':'自定义颜色',value:look.custom,onChange:e=>update({paint:'custom',custom:e.target.value})}))),
        title('形状',forms[look.form]),
        h('div',{className:'bot-forms'},Object.entries(forms).map(([id,label])=>
          h('button',{key:id,title:label,'aria-pressed':look.form===id,onClick:()=>update({form:id})},
            h('svg',{width:24,height:24,viewBox:'-15 -15 259 259',fill:'currentColor'},h('path',{d:window.GROK_GEO.shapes[id].path}))))),
        title('内外渐隐',look.soft+'%'),
        h('input',{type:'range',min:0,max:100,'aria-label':'内外渐隐',value:look.soft,onChange:e=>update({soft:Number(e.target.value)})}),
        h('button',{className:'btn-block',onClick:()=>update(initialLook)},'恢复默认外观')))
  }
  return {Appearance,BotIcon}
}
