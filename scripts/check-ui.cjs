const assert = require('node:assert/strict')
const path = require('node:path')
const { chromium } = require('../reference/react-source/node_modules/playwright')
const assets = path.resolve(__dirname, '../gradle-app/app/src/main/assets/public')

async function check(browser) {
  const page = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 360, height: 740 } })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin !== 'http://localhost') return route.abort()
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
    return route.fulfill({ path: path.join(assets, file) }).catch(() => route.abort())
  })
  await page.goto('http://localhost/')
  await page.locator('#boot').waitFor({ state: 'hidden' })
  await page.locator('.welcome').waitFor()
  const chip = page.locator('.ds-br-chip')
  assert.equal(await chip.count(), 0)
  for (const selector of ['.input-plus', '.send-btn']) {
    const box = await page.locator(selector).boundingBox()
    assert.ok(box.width >= 44 && box.height >= 44)
  }
  await page.evaluate(() => {
    const store = window.__dsStore.getState()
    const id = store.createConversation()
    store.addMessage(id, { role: 'user', content: 'Test' })
    const reply = store.addMessage(id, { role: 'assistant', content: '' })
    store.setStreaming(id, true, new AbortController())
    window.testReply = () => store.appendToMessage(id, reply, 'OK')
    window.finishReply = () => store.setStreaming(id, false)
  })
  await page.locator('.thinking-indicator').waitFor()
  await page.locator('.send-btn.stop').waitFor()
  await page.evaluate(() => window.testReply())
  await page.locator('.message-content.streaming').waitFor()
  await page.evaluate(() => window.finishReply())
  await page.locator('.send-btn.stop').waitFor({ state: 'hidden' })
  await chip.waitFor()
  for (const width of [320, 360, 412]) {
    await page.setViewportSize({ width, height: 680 })
    const boxes = await page.locator('.composer-tools button').evaluateAll(nodes =>
      nodes.map(node => node.getBoundingClientRect().toJSON()))
    assert.equal(boxes.length, 4)
    boxes.forEach((box, i) => {
      assert.ok(box.left >= 0 && box.right <= width && box.width > 0)
      if (i) assert.ok(box.left >= boxes[i - 1].right)
    })
  }
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion })
    await chip.click()
    await page.locator('.ds-br-panel.on').waitFor()
    await page.goBack()
    await page.waitForFunction(() => !document.querySelector('.ds-br-panel.on, html.ds-br-anim, html.ds-br-closing'))
  }
  await page.evaluate(() => window.__dsStore.getState().startFresh())
  await chip.waitFor({ state: 'detached' })
  assert.deepEqual(errors, [])
  console.log('UI checks passed')
}

chromium.launch({ channel: process.env.BROWSER_CHANNEL }).then(async browser => {
  try { await check(browser) } finally { await browser.close() }
}).catch(error => {
  console.error(error)
  process.exitCode = 1
})
