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
    if (file === 'ambient-particles.js') {
      // Inspect local touch response separately from the underlying drift, only in this test page.
      const js = require('node:fs').readFileSync(path.join(assets, file), 'utf8')
      return route.fulfill({ contentType: 'application/javascript',
        body: js.replace('var points = Array.from', 'var points = window.testPoints = Array.from') })
    }
    return route.fulfill({ path: path.join(assets, file) }).catch(() => route.abort())
  })
  await page.goto('http://localhost/?boot=1')
  await page.waitForFunction(() => {
    const c = document.querySelector('.ds-particle-field')
    if (!c || !document.querySelector('#boot[data-flow]')) return false
    const ink = c.getContext('2d').getImageData(c.width / 2 - 32, c.height / 2 - 32, 64, 64).data
    return ink.some((v, i) => i % 4 === 3 && v > 130)
  })
  await page.locator('#boot').waitFor({ state: 'hidden' })
  await page.locator('.welcome').waitFor()
  await page.waitForFunction(() => document.body.classList.contains('flow-empty'))
  const newChat = await page.locator('.topbar [title="新对话"]').boundingBox()
  assert.ok(newChat.x > 290)
  assert.equal((await page.locator('.welcome h1').innerText()).trim(), '今天聊点什么？')
  await page.locator('.home-face .chat-bot').waitFor()
  await page.waitForFunction(() => !document.documentElement.classList.contains('flow-reveal'))
  const particleSpread = await page.evaluate(() => {
    const canvas = document.querySelector('.ds-particle-field')
    const rect = document.querySelector('.messages-container').getBoundingClientRect()
    const dpr = canvas.width / innerWidth
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    const bands = [[.1, .28], [.55, .82]].map(([start, end]) => {
      const low = (rect.top + rect.height * start) * dpr
      const high = (rect.top + rect.height * end) * dpr
      let count = 0
      for (let y = Math.floor(low); y < Math.min(canvas.height, high); y += 2) {
        for (let x = 0; x < canvas.width; x += 4) {
          if (pixels[(y * canvas.width + x) * 4 + 3] > 0) count++
        }
      }
      return count
    })
    return bands
  })
  const session = await page.context().newCDPSession(page)
  const touch = (type, x) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: x == null ? [] : [{ x, y: 410 }]
  })
  await touch('touchStart', 140)
  await page.waitForFunction(() => window.testPoints.some(p => p.spark && p.power > .1))
  assert.equal(await page.evaluate(() => window.testPoints.length), 4650)
  await touch('touchMove', 205)
  await page.waitForFunction(() => window.testPoints.some(p => p.spark && p.power > .2 && p.x > 210))
  assert.ok(await page.evaluate(() => window.testPoints.every(p => Math.abs(p.y - 410) < 150 || !p.spark)))
  await touch('touchEnd')
  await page.waitForFunction(() => window.testPoints.every(p => !p.spark))
  assert.ok(await page.evaluate(() => window.testPoints.every(p => p.radius <= .66 && Number.isFinite(p.x+p.y))))
  await session.detach()
  assert.ok(particleSpread.every(count => count > 20), JSON.stringify(particleSpread))
  assert.deepEqual(await page.locator('.topbar:not(.select-topbar) button').evaluateAll(
    buttons => buttons.map(button => button.title)), ['历史对话', '新对话'])
  const composerLayout = await page.evaluate(() => {
    const text = document.querySelector('.chat-textarea').getBoundingClientRect()
    const attach = document.querySelector('.input-plus').getBoundingClientRect()
    const send = document.querySelector('.send-btn').getBoundingClientRect()
    return { textTop: text.top, attachTop: attach.top, sendTop: send.top, width: document.documentElement.scrollWidth }
  })
  assert.ok(composerLayout.attachTop > composerLayout.textTop + 20)
  assert.ok(composerLayout.sendTop > composerLayout.textTop + 20)
  assert.ok(composerLayout.width <= 360)
  await page.waitForFunction(() => !document.documentElement.classList.contains('flow-launching'))
  const composer = page.locator('.chat-input-inner')
  const backdrop = await page.locator('.chat-input-container').evaluate(el => {
    const mask = getComputedStyle(el, '::before')
    return [mask.backgroundColor, mask.backgroundImage, getComputedStyle(document.body).backgroundColor]
  })
  assert.deepEqual(backdrop, ['rgb(255, 255, 255)', 'none', 'rgb(255, 255, 255)'])
  assert.equal(await composer.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(239, 239, 239)')
  await composer.locator('textarea').focus()
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.chat-input-inner')).backgroundColor === 'rgb(245, 245, 245)')
  assert.equal(await composer.evaluate(el => getComputedStyle(el).borderTopWidth), '0px')
  assert.equal(await page.locator('[title="切换模型配置"]:visible').count(), 0)
  await composer.locator('textarea').blur()
  await page.locator('[title="历史对话"]').click()
  await page.locator('.sider-footer button').first().click()
  await page.locator('.settings-page').waitFor()
  await page.locator('.ds-flow-particle-entry').waitFor()
  assert.deepEqual(await page.locator('.settings-section-title').allTextContents(),
    ['模型与对话', '外观与动效', '使用与数据'])
  assert.deepEqual(await page.locator('.settings-section').nth(1).locator('.settings-item-title').allTextContents(),
    ['外观', '角色外观', '粒子背景', '阅读与个性化'])
  assert.deepEqual(await page.locator('.settings-section').nth(1).locator('.settings-item').evaluateAll(items =>
    items.map(item => ({ title: item.querySelector('.settings-item-title').textContent, order: Number(getComputedStyle(item).order) }))
      .sort((a, b) => a.order - b.order).map(item => item.title)),
    ['外观', '角色外观', '粒子背景', '阅读与个性化'])
  assert.match(await page.locator('.settings-section').nth(1).locator('.settings-item').first().innerText(),/极简白/)
  await page.locator('.bot-entry').click()
  await page.locator('.bot-stage .chat-bot').waitFor()
  assert.equal(await page.locator('.bot-forms button').count(),18)
  assert.equal(await page.locator('.bot-paints button').count(),11)
  await page.locator('.bot-forms [title="云朵"]').click()
  await page.locator('.bot-paints [title="亮蓝"]').click()
  await page.locator('.bot-settings input[type=range]').fill('67')
  await page.locator('.bot-settings [role=switch]').click()
  await page.locator('.bot-settings .settings-header button').click()
  await page.getByText('模型接入', { exact: true }).first().click()
  await page.locator('.profile-card .profile-radio').first().waitFor()
  await page.locator('.settings-page .settings-header button').first().click()
  const headerStyle = el => [el.offsetLeft, getComputedStyle(el).fontSize]
  const settingsTitle = await page.locator('.settings-header h2').first().evaluate(headerStyle)
  await page.locator('.ds-flow-particle-entry').click()
  await page.waitForFunction(() => !document.querySelector('.ds-flow-particle-page').getAnimations().some(a => a.playState === 'running'))
  assert.deepEqual(await page.locator('.ds-flow-particle-page h2').evaluate(headerStyle), settingsTitle)
  await page.locator('.ds-flow-particle-page').waitFor()
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.ds-flow-particle-preview canvas')
    if (!canvas) return false
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) return true
    return false
  })
  const particleChoice = page.locator('.ds-flow-particle-page .ds-flow-choice').first()
  await particleChoice.getByRole('button', { name: '关闭' }).click()
  assert.equal(await page.evaluate(() => localStorage.getItem('dsh-flow-particles')), '0')
  await particleChoice.getByRole('button', { name: '轻柔' }).click()
  assert.equal(await page.evaluate(() => localStorage.getItem('dsh-flow-particles')), '1')
  await page.locator('.ds-flow-particle-page .settings-header button').click()
  await page.locator('.settings-page .settings-header .icon-btn').first().click()
  await page.locator('.settings-page').waitFor({ state: 'detached' })
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.ds-particle-field')
    if (!canvas) return false
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) return true
    return false
  })
  assert.equal(await page.locator('.ds-reply-field').count(), 0)
  const chip = page.locator('.ds-br-chip')
  assert.equal(await chip.count(), 0)
  await page.locator('.welcome').evaluate(async el => {
    await Promise.all(el.getAnimations({ subtree: true })
      .filter(a => Number.isFinite(a.effect.getComputedTiming().endTime))
      .map(a => a.finished.catch(() => {})))
  })
  const search = page.locator('.composer-tools [title="联网搜索"]')
  await search.click()
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.composer-tools .tool-chip.on')).backgroundColor === 'rgb(220, 220, 223)')
  await search.click()
  for (const selector of ['.input-plus', '.send-btn']) {
    const box = await page.locator(selector).boundingBox()
    assert.equal(box.width, 36)
    assert.equal(box.height, 36)
    const circle = await page.locator(selector).evaluate(el => {
      const style = getComputedStyle(el)
      return el.offsetWidth - 2 * parseFloat(style.borderLeftWidth)
    })
    assert.equal(circle, 36)
  }
  const positions = await page.evaluate(async () => {
    const frames = []
    for (const bottom of [0, 10, 52, 124, 192, 232, 250, 232, 192, 124, 52, 10, 0]) {
      window.__insets(0, bottom * devicePixelRatio, 0)
      await new Promise(requestAnimationFrame)
      frames.push(document.querySelector('.chat-input-container').getBoundingClientRect().top)
    }
    return frames
  })
  assert.ok(positions[0] - positions[6] > 115)
  // Exit native inset mode before testing browser viewport resizes.
  await page.reload()
  await page.locator('#boot').waitFor({ state: 'hidden' })
  await page.locator('.welcome').waitFor()
  await page.waitForFunction(() => window.testPoints.some(p => p.strength > .1))
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('ds-bot-look'))),
    {enabled:false,paint:'blue',custom:'#5752ee',form:'cloud',soft:67})
  await page.evaluate(() => {
    const store = window.__dsStore.getState()
    const id = store.createConversation()
    store.addMessage(id, { role: 'user', content: 'Test' })
    const reply = store.addMessage(id, { role: 'assistant', content: '' })
    store.setStreaming(id, true, new AbortController())
    window.testReply = (text = '星光穿过夜空') => store.appendToMessage(id, reply, text)
    window.finishReply = () => store.setStreaming(id, false)
  })
  await page.locator('.thinking-indicator').waitFor()
  await page.locator('.send-btn.stop').waitFor()
  await page.evaluate(() => window.testReply())
  await page.waitForFunction(() =>
    document.querySelector('.message-assistant .message-content')?.textContent?.includes('星光穿过夜空'))
  const ink = () => page.waitForFunction(() => {
    const canvas = document.querySelector('.ds-text-field')
    if (!document.querySelector('.markdown-body p')?.style.clipPath) return false
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    return pixels.some((value, i) => i % 4 === 3 && value > 50)
  })
  await ink()
  assert.ok(await page.evaluate(() => window.testPoints.some(p => p.from > 0 && p.strength > 0 && p.strength < p.from)))
  await page.waitForFunction(() => !document.querySelector('.markdown-body p')?.style.clipPath)
  await page.evaluate(() => window.testReply('，落在窗台。'))
  await ink()
  assert.ok(await page.evaluate(() => getComputedStyle(document.querySelector('.markdown-body p')).clipPath.includes('polygon')))
  await page.evaluate(() => window.finishReply())
  await page.locator('.send-btn.stop').waitFor({ state: 'hidden' })
  await page.waitForFunction(() => !document.querySelector('.markdown-body p')?.style.clipPath)
  assert.equal(await page.locator('.message-assistant .markdown-body').innerText(), '星光穿过夜空，落在窗台。')
  assert.equal(await page.locator('.ds-reply-field').count(), 0)
  await chip.waitFor()
  const assertClear = selector => page.waitForFunction(sel => {
    const c = document.querySelector(sel)
    const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    return !pixels.some((v, i) => i % 4 === 3 && v)
  }, selector)
  await assertClear('.ds-text-field')
  await assertClear('.ds-particle-field')
  await page.locator('[title="历史对话"]').click()
  await page.locator('.sider.open').waitFor()
  await assertClear('.ds-particle-field')
  await page.locator('.sider-mask.show').click({ position: { x: 350, y: 200 } })
  await page.locator('.sider.open').waitFor({ state: 'detached' })
  for (const width of [320, 360, 412]) {
    await page.setViewportSize({ width, height: 680 })
    const boxes = await page.locator('.composer-tools button:visible').evaluateAll(nodes =>
      nodes.map(node => node.getBoundingClientRect().toJSON()))
    assert.equal(boxes.length, 3)
    const attach = await page.locator('.input-plus').boundingBox()
    const gap = boxes[0].left - attach.x - attach.width
    assert.ok(gap >= 0 && gap <= 10, JSON.stringify({width, gap}))
    const title = await page.locator('.topbar-title').boundingBox()
    const searchButton = await page.locator('.topbar [title="在当前对话中搜索"]').boundingBox()
    assert.ok(title.x + title.width <= searchButton.x)
    const send = await page.locator('.send-btn').boundingBox()
    for (const box of [...boxes, send]) {
      assert.ok(Math.abs(box.y + box.height / 2 - attach.y - attach.height / 2) <= 1)
    }
    assert.ok(boxes.at(-1).right <= send.x, JSON.stringify({width, boxes, send}))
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
  await page.locator('[title="历史对话"]').click()
  await page.getByText('设置', { exact: true }).first().click()
  await page.locator('.reading-settings').click()
  for (const value of ['松绿', '宽松', '轻量']) {
    await page.locator('.reading-page').getByText(value, { exact: true }).click()
  }
  await page.reload()
  await page.locator('#boot').waitFor({ state: 'hidden' })
  assert.equal(await page.locator('html[data-tone=sea][data-spacing=airy][data-motion=light]').count(), 1)
  await page.evaluate(() => {
    const store = window.__dsStore.getState()
    const id = store.createConversation()
    for (let i = 0; i < 100; i++) {
      store.addMessage(id, { role: i % 2 ? 'assistant' : 'user', content: 'Test ' + i })
    }
  })
  await page.locator('.reading-index').click()
  await page.locator('.reading-sheet input').fill('Test 0')
  await page.locator('.question').click()
  await page.waitForFunction(() => {
    const first = document.querySelector('.message-user')
    return first?.innerText === 'Test 0' && first.getBoundingClientRect().top >= 0 &&
      first.getBoundingClientRect().bottom < innerHeight
  })
  await page.evaluate(() => {
    const store = window.__dsStore.getState()
    store.renameConversation(store.activeId, 'Pinned example')
    store.togglePin(store.activeId)
    const id = store.createConversation()
    store.addMessage(id, {role: 'user', content: 'Hello'})
    store.renameConversation(id, 'Long title '.repeat(12))
  })
  await page.locator('[title="历史对话"]').click()
  await page.getByText('置顶', { exact: true }).first().waitFor()
  const title = page.locator('.sider-item.active .item-title')
  assert.equal(await title.evaluate(el => getComputedStyle(el).webkitLineClamp), '2')
  await page.locator('.sider-search').fill('Pinned')
  await page.locator('.sider-list').getByText('Pinned example', { exact: true }).first().waitFor()
  await page.locator('.sider-search-clear').click()
  await title.waitFor()
  assert.deepEqual(errors, [])
  console.log('UI checks passed')
}

chromium.launch({ channel: process.env.BROWSER_CHANNEL }).then(async browser => {
  try { await check(browser) } finally { await browser.close() }
}).catch(error => {
  console.error(error)
  process.exitCode = 1
})
