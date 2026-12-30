const {chromium}=require('../reference/react-source/node_modules/playwright')
const assert=require('node:assert/strict')

async function check(browser,colorScheme){
  const page=await browser.newPage({viewport:{width:320,height:700},isMobile:true,hasTouch:true,colorScheme})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(4000)
  await page.goto(process.env.CHAT_PREVIEW_URL)
  await page.locator('.chat-textarea').fill('draft')
  await page.evaluate(()=>{
    const store=window.__dsStore.getState(),id=store.createConversation()
    store.addMessage(id,{role:'user',content:'Test question'})
    store.addMessage(id,{role:'assistant',content:'A long reply with a URL https://example.test/'+'a'.repeat(90)})
    store.renameConversation(id,'会话标题'.repeat(30))
  })
  await page.locator('.reply-face .bot-carrier').waitFor()
  await page.locator('.chat-textarea').fill('draft')
  await page.evaluate(()=>document.documentElement.style.setProperty('--msg-scale','1.3'))
  for(const width of [320,360,412]){
    await page.setViewportSize({width,height:700})
    await page.waitForTimeout(200)
    const result=await page.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const buttons=[...document.querySelectorAll('.topbar .icon-btn,.message-actions button,.input-plus,.send-btn,.tool-chip')].filter(n=>n.offsetWidth)
      const misses=[]
      for(const button of buttons){
        const box=button.getBoundingClientRect()
        const x=box.x+box.width/2,y=box.y+box.height/2
        for(const [dx,dy] of [[0,0],[0,-21],[0,21],[21,0],[-21,0]]){
          const center=button.matches('.input-plus')?x-2:button.matches('.send-btn')?x+2:x
          if(document.elementFromPoint(center+dx,y+dy)?.closest('button')!==button)misses.push([button.title,dx,dy])
        }
      }
      function luminance(rgb){
        const channels=rgb.match(/[\d.]+/g).slice(0,3).map(c=>Number(c)/255)
        return channels.reduce((sum,c,i)=>sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4),0)
      }
      const fg=luminance(getComputedStyle(q('.chat-textarea'),'::placeholder').color)
      const bg=luminance(getComputedStyle(q('.chat-input-inner')).backgroundColor)
      const overflow=['.messages-container','.main','.composer-tools'].filter(s=>q(s).scrollWidth>q(s).clientWidth+1)
      return {misses,overflow,contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)}
    })
    assert.deepEqual(result.misses,[],JSON.stringify({width,colorScheme,result}))
    assert.deepEqual(result.overflow,[])
    assert.ok(result.contrast>=4.5)
    console.log('PASS',colorScheme,width,'touch points, 130% type, placeholder contrast',result.contrast.toFixed(2))
  }
  assert.deepEqual(errors,[])
  await page.close()
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL})
  try{for(const scheme of ['light','dark'])await check(browser,scheme)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
