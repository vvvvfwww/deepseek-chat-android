const particleGroups = [
  ['dsh-flow-particles', '粒子浓度', ['关闭', '轻柔', '清晰']],
  ['dsh-flow-particle-rate', '流动速度', ['缓慢', '标准', '轻快']]
]
const readingGroups = [
  ['tone', '界面配色', { ink:'水墨', sea:'松绿', blue:'海蓝', rose:'豆沙' }],
  ['spacing', '阅读间距', { compact:'紧凑', normal:'标准', airy:'宽松' }],
  ['motion', '界面动效', { full:'完整', light:'轻量', off:'关闭' }]
]
const swatches = { ink:'#73737a', sea:'#347e77', blue:'#496eab', rose:'#a65970' }

function particleValue(key) {
  const value = localStorage.getItem(key)
  return /^[012]$/.test(value) ? value : '1'
}
export function particleSummary() {
  return particleGroups.map(([key,,labels]) => labels[particleValue(key)]).join(' · ')
}

export function createPreferences(React, toast) {
  const h = React.createElement
  const icon = { viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:1.8,
    strokeLinecap:'round', strokeLinejoin:'round', 'aria-hidden':true }
  function ParticleIcon({size}) {
    return h('svg', {...icon,width:size,height:size},
      h('path',{d:'M6 9.5 10.7 11M13.3 11l3.8-4M13 13l3.2 3M10.8 13 7.5 17'}),
      ...[[12,12,1.7],[5,8,1.3],[18,6,1.4],[17,17,1.3],[7,18,1]].map(([cx,cy,r])=>h('circle',{cx,cy,r})))
  }
  function ReadingIcon({size}) {
    return h('svg',{...icon,width:size,height:size},h('path',{d:'M3 5h18M3 12h12M3 19h16'}))
  }
  function PreferencePage({page,header}) {
    const particles = page === 'particles'
    const groups = particles ? particleGroups : readingGroups
    const [prefs,setPrefs] = React.useState(()=>Object.fromEntries(groups.map(([key])=>
      [key,particles ? particleValue(key) : document.documentElement.dataset[key]])))
    function update(key,value) {
      const next = {...prefs,[key]:value}
      try {
        if (particles) localStorage.setItem(key,value)
        else localStorage.setItem('ds-reading',JSON.stringify(next))
      } catch {
        toast('本地存储空间不足，设置未保存','error')
        return
      }
      setPrefs(next)
      window.dispatchEvent(new Event(particles?'particles-changed':'preferences-restored'))
    }
    return h('div',{className:'settings-page '+(particles?'ds-flow-particle-page':'reading-page')},
      h(header,{title:particles?'粒子背景':'阅读与个性化'}),
      h('div',{className:'settings-body'},
        particles ? h('div',{className:'ds-flow-particle-preview','aria-hidden':true},h('canvas')) :
        h('div',{className:'reading-sample'},h('strong',null,'阅读预览'),
          h('p',null,'今天想聊点什么？从一个问题开始，慢慢理清思路。')),
        groups.map(([key,label,choices])=>h('div',{className:'form-group',key},
          h('label',null,label),
          h('div',{className:'ds-flow-choice',role:'group','aria-label':label},
            Object.entries(choices).map(([value,name])=>h('button',{
              key:value,type:'button','aria-pressed':prefs[key]===value,onClick:()=>update(key,value)
            },key==='tone'&&h('i',{className:'tone-swatch',style:{backgroundColor:swatches[value]}}),name)))))))
  }
  return { PreferencePage,ParticleIcon,ReadingIcon }
}
