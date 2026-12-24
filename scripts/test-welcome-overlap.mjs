import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || '../reference/react-source/node_modules/playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE})
try {
  const page=await browser.newPage({viewport:{width:390,height:844}})
  page.setDefaultTimeout(7000)
  await page.goto((process.env.CHAT_PREVIEW_URL||'http://127.0.0.1:8080/')+'?boot=1')
  await page.waitForFunction(()=>document.querySelector('#boot[data-flow]')&&document.querySelector('.ds-particle-field'))
  await page.waitForFunction(()=>document.documentElement.classList.contains('flow-reveal'))
  await page.waitForFunction(()=>!document.querySelector('#boot')&&!document.documentElement.classList.contains('flow-reveal'))
  assert.ok(await page.locator('.welcome h1').isVisible())
  assert.ok(await page.locator('.chat-textarea').isVisible())
  await page.evaluate(()=>{
    const state=window.__dsStore.getState()
    state.addMessage(state.createConversation(),{role:'user',content:'History'})
  })
  await page.waitForFunction(()=>{
    const c=document.querySelector('.ds-particle-field')
    return document.querySelector('.message-user')&&!c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(Boolean)
  })
  console.log('PASS: flow startup, welcome and history')
} finally {await browser.close()}
