import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || '../reference/react-source/node_modules/playwright')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE})
try {
  const page=await browser.newPage({viewport:{width:390,height:844}})
  page.setDefaultTimeout(7000)
  await page.addInitScript(()=>{
    window.DshNative={splashReady(){window.readyForSplash=true}}
  })
  await page.goto((process.env.CHAT_PREVIEW_URL||'http://127.0.0.1:8080/')+'?boot=1')
  await page.waitForFunction(()=>window.readyForSplash)
  await page.waitForTimeout(400)
  assert.equal(await page.locator('#boot').getAttribute('data-stage'),null)
  await page.evaluate(()=>window.__startBotIntro())
  await page.locator('#boot[data-stage=opening]').waitFor()
  assert.equal(await page.locator('#boot-plate').count(),0)
  await page.waitForFunction(()=>['.main .topbar','.chat-input-container'].every(selector=>{
    const alpha=Number(getComputedStyle(document.querySelector(selector)).opacity)
    return alpha>0 && alpha<1
  }) && document.querySelector('#boot[data-stage=opening]'))
  await page.locator('#boot').waitFor({state:'detached'})
  const face=await page.locator('.home-face').boundingBox()
  const heading=await page.locator('.welcome h1').boundingBox()
  assert.ok(heading.y>=face.y+face.height && heading.y<face.y+face.height+16)
  assert.ok(await page.locator('.welcome h1').isVisible())
  assert.ok(await page.locator('.chat-textarea').isVisible())
  await page.evaluate(()=>{
    const state=window.__dsStore.getState()
    state.addMessage(state.createConversation(),{role:'user',content:'History'})
  })
  await page.locator('.message-user').waitFor()
  assert.equal(await page.locator('.ds-particle-field,.home-face').count(),0)
  console.log('PASS: Bot startup, welcome and history')
} finally {await browser.close()}
