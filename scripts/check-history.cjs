const assert = require('node:assert/strict')
const {chromium} = require('../reference/react-source/node_modules/playwright')
const path = require('node:path')

async function check(browser, colorScheme, width) {
  const page = await browser.newPage({colorScheme, viewport:{width,height:844}, isMobile:true, hasTouch:true, deviceScaleFactor:2})
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(5500)
  await page.route('**/*',r=>{
    const url=new URL(r.request().url())
    if(url.origin!=='http://localhost')return r.abort()
    return r.fulfill({path:path.resolve(__dirname,'../gradle-app/app/src/main/assets/public',url.pathname==='/'?'index.html':url.pathname.slice(1))})
  })
  await page.goto('http://localhost/')
  await page.locator('#boot').waitFor({state:'hidden'})
  await page.locator('[title="历史对话"]').click()
  await page.locator('.sider-empty').waitFor()
  await page.evaluate(()=>{
    const examples = [
      ['每周阅读计划','从周一到周五，每天安排半小时阅读。',2],
      ['周末骑行路线','沿江出发，经过公园后折返。',0],
      ['旅行照片整理','按日期和地点分组，保留原始照片。',1],
      ['如何提升长文阅读体验','可以先试试增加行距，调整段落之间的留白。',0],
      ['工作周报','本周完成了界面设计和功能测试。',1],
      ['日语学习笔记','这几个词在不同语境中有不同的用法。',2],
      ['新项目的时间安排与关键节点','把准备工作集中在第一周。',1],
      ['参考资料','资料已分类。',3]
    ]
    const conversations=examples.map(([title,content,age],i)=>{
      const date=new Date()
      date.setDate(date.getDate()-age)
      date.setHours(12+i,8+i,0,0)
      return {id:'c'+i,title,updatedAt:+date,createdAt:+date,pinned:i===0,folderId:i===7?'docs':null,
        messages:[{id:'m'+i,role:'user',content:title},{id:'r'+i,role:'assistant',content}]}
    })
    window.__dsStore.setState({conversations,activeId:'c3',folders:[{id:'docs',name:'学习资料'}]})
  })
  await page.locator('.sider-item.active').waitFor()
  await page.waitForTimeout(700)
  if(process.env.HISTORY_PREVIEW) await page.screenshot({path:path.join(process.env.HISTORY_PREVIEW,'history-'+colorScheme+'-'+width+'.png')})
  assert.deepEqual(await page.locator('.group-label').allTextContents(),['置顶','文件夹','今天','昨天','最近 7 天'])
  assert.equal(await page.locator('.sider-group').nth(2).locator('.item-title').first().innerText(),'如何提升长文阅读体验')
  assert.ok(await page.locator('.sider-list').evaluate(el=>el.scrollWidth<=el.clientWidth))
  assert.equal(await page.locator('.history-preview,.history-time').count(),0)
  assert.ok(await page.locator('.item-title').evaluateAll(rows=>rows.every(row=>getComputedStyle(row).whiteSpace==='nowrap')))
  await page.locator('.folder-row').click()
  await page.locator('.history-folder .item-title').waitFor()
  await page.locator('.folder-row').click()
  await page.locator('.sider-search').fill('骑行')
  await page.locator('.sider-hit').first().waitFor()
  await page.locator('.sider-search-clear').click()
  const pinned=page.locator('.sider-item').first()
  await pinned.click({delay:550})
  await page.getByText('取消置顶',{exact:true}).waitFor()
  await page.evaluate(()=>window.__androidBack())
  await page.locator('.action-sheet').waitFor({state:'detached'})
  await page.locator('.sider-item').filter({hasText:'周末骑行'}).click()
  await page.waitForFunction(()=>window.__dsStore.getState().activeId==='c1')
  await page.locator('[title="历史对话"]').click()
  await page.locator('.history-compose').click()
  await page.locator('.welcome').waitFor()
  assert.deepEqual(errors,[])
  await page.close()
  console.log('PASS history',colorScheme,width)
}
;(async()=>{
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL})
  try {
    await check(browser,'light',390)
    await check(browser,'dark',320)
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
