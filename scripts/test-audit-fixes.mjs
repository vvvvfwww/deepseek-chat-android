// Regression tests for the audit fixes (math prose, Excel XSS, native streaming, branch tree).
// Start the preview server first. Requires playwright-core and Chromium.
// Optional overrides: CHAT_PREVIEW_URL, PLAYWRIGHT_MODULE, CHROMIUM_EXECUTABLE.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const URL_ = process.env.CHAT_PREVIEW_URL || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });

async function openPage(seed, arg) {
  const page = await browser.newPage({ viewport: { width: 360, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(seed, arg);
  await page.goto(URL_);
  return { page, errors };
}

async function openConversation(page, title) {
  await page.getByTitle('历史对话').click({ timeout: 5000 });
  await page.locator('.sider-item').filter({ hasText: title }).click({ timeout: 5000 });
}

try {
  // 1. Math enhancement must not turn plain parenthesised prose into formulas,
  //    even when the paragraph contains inline code / '=' (old looksTex heuristic).
  {
    const content = [
      String.raw`普通文字（A/B）和 (and/or)，行内 ` + '`x=1`' + String.raw` 与 a=b 也一样。`,
      String.raw`仍然普通：(x/y) 和 (and/or)。`,
      String.raw`真正的公式：\(\sqrt{(a+b)^2}\)`,
    ].join('\n\n');
    const { page, errors } = await openPage(({ content }) => {
      window.DshNative = { getInsets: () => '', setChrome: () => {} };
      localStorage.setItem('deepseek-conversations', JSON.stringify({
        state: { activeId: null, folders: [], conversations: [{ id: 'm1', title: '公式正文回归', createdAt: 1, updatedAt: 2, messages: [
          { id: 'q', role: 'user', content: '测试', createdAt: 1 },
          { id: 'a', role: 'assistant', content, createdAt: 2 },
        ] }] }, version: 0,
      }));
    }, { content });
    await openConversation(page, '公式正文回归');
    const body = page.locator('.markdown-body');
    await body.locator('.ds-katex').first().waitFor({ state: 'visible', timeout: 5000 });
    const r = await body.evaluate(el => ({
      formulas: [...el.querySelectorAll('.katex annotation')].map(n => n.textContent),
      text: el.innerText,
    }));
    assert.deepEqual(r.formulas, [String.raw`\sqrt{(a+b)^2}`]);
    assert.match(r.text, /（A\/B）和 \(and\/or\)/);
    assert.match(r.text, /\(x\/y\)/);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS: plain parentheses stay prose in code/equality paragraphs');
  }

  // 2. Excel preview sheet name must be rendered as text, never HTML.
  {
    const user = '请导出 excel 文件';
    const content = '```excel\n# <img src=x onerror="window.__xss=1">\na,b\n1,2\n```';
    const { page, errors } = await openPage(({ user, content }) => {
      window.DshNative = { getInsets: () => '', setChrome: () => {} };
      localStorage.setItem('deepseek-conversations', JSON.stringify({
        state: { activeId: null, folders: [], conversations: [{ id: 'x1', title: '表格注入回归', createdAt: 1, updatedAt: 2, messages: [
          { id: 'q', role: 'user', content: user, createdAt: 1 },
          { id: 'a', role: 'assistant', content, createdAt: 2 },
        ] }] }, version: 0,
      }));
    }, { user, content });
    await openConversation(page, '表格注入回归');
    const pv = page.locator('.ds-fe-btn.ghost').first();
    await pv.waitFor({ state: 'visible', timeout: 5000 });
    await pv.click();
    await page.locator('#ds-fe-view.on .ds-fe-foot').waitFor({ state: 'visible', timeout: 5000 });
    await page.waitForTimeout(200);
    const r = await page.evaluate(() => ({
      xss: window.__xss,
      imgs: document.querySelectorAll('#ds-fe-view .ds-fe-foot img').length,
      foot: document.querySelector('#ds-fe-view .ds-fe-foot').textContent,
    }));
    assert.equal(r.xss, undefined);
    assert.equal(r.imgs, 0);
    assert.match(r.foot, /<img src=x onerror=/);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS: Excel sheet name is text, no HTML injection');
  }

  // 3. Native streaming with apiKind=responses: URL auto /v1 and Responses SSE parsed.
  {
    const { page, errors } = await openPage(() => {
      window.__nativeCalls = [];
      window.__nativeMode = 'delta';
      const enc = new TextEncoder();
      function chunkBase64(sse) {
        const b = enc.encode(sse);
        let s = '';
        for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
        return btoa(s);
      }
      window.__chunkBase64 = chunkBase64;
      window.DshNative = {
        getInsets: () => '', setChrome: () => {},
        chatStream(url, apiKey, bodyStr, id) {
          window.__nativeCalls.push({ url, apiKey, bodyStr, id });
          setTimeout(() => {
            if (window.__nativeMode === 'delta') {
              window.__stream.chunk(id, window.__chunkBase64(
                'data: {"type":"response.output_text.delta","delta":"你好世界"}\n\n' +
                'data: {"type":"response.completed"}\n\n'));
            } else if (window.__nativeMode === 'length') {
              window.__stream.chunk(id, window.__chunkBase64(
                'data: {"choices":[{"delta":{"content":"部分回答"},"finish_reason":"length"}]}\n\n'));
            }
            window.__stream.done(id);
          }, 40);
        },
        abortChat(id) { window.__nativeAbort = id; },
      };
      localStorage.setItem('deepseek-settings', JSON.stringify({ state: { settings: {
        baseUrl: 'https://example.test', apiKey: 'k', model: 'm', apiKind: 'responses',
        autoTitle: false, profiles: [{ id: 'default', name: '默认', baseUrl: 'https://example.test', apiKey: 'k', model: 'm', apiKind: 'responses', thinking: false }],
        activeProfileId: 'default',
      } }, version: 0 }));
      localStorage.setItem('deepseek-conversations', JSON.stringify({ state: { activeId: 'n1', folders: [], conversations: [
        { id: 'n1', title: '原生流回归', createdAt: 1, updatedAt: 2, messages: [] },
      ] }, version: 0 }));
    });
    await page.locator('.chat-textarea').fill('你好');
    await page.locator('.send-btn').click();
    await page.waitForFunction(() => {
      const s = window.__dsStore.getState();
      const c = s.conversations.find(x => x.id === s.activeId);
      return c && c.messages.some(m => m.content.includes('你好世界'));
    }, null, { timeout: 8000 });
    const r = await page.evaluate(() => ({
      calls: window.__nativeCalls,
      state: window.__dsStore.getState(),
    }));
    assert.equal(r.calls[0].url, 'https://example.test/v1/responses');
    assert.equal(typeof r.calls[0].id, 'number');
    assert.match(r.calls[0].bodyStr, /"input"/);
    const active = r.state.conversations.find(x => x.id === r.state.activeId);
    assert.ok(active && active.messages.some(m => m.content === '你好世界'));
    assert.deepEqual(errors, []);

    // 4. finish_reason=length must warn the user about truncation.
    await page.evaluate(() => { window.__nativeMode = 'length'; });
    await page.locator('.chat-textarea').fill('再来');
    await page.locator('.send-btn').click();
    await page.waitForFunction(() => {
      const s = window.__dsStore.getState();
      const c = s.conversations.find(x => x.id === s.activeId);
      return c && c.messages.some(m => m.content.includes('部分回答'));
    }, null, { timeout: 8000 });
    const last = await page.evaluate(() => {
      const s = window.__dsStore.getState();
      const c = s.conversations.find(x => x.id === s.activeId);
      return c.messages[c.messages.length - 1].content;
    });
    assert.match(last, /部分回答/);
    assert.match(last, /回复因长度限制被截断/);
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS: native Responses SSE, auto /v1 URL and truncation warning');
  }

  // 5. Branch tree: deleting the active branch must stay deleted; deleting a shared node
  //    must remove the active branch, not the main line.
  {
    const msgs = (variant) => variant === 'b0'
      ? [
          { id: 'm1', role: 'user', content: '问题一', createdAt: 1 },
          { id: 'm2', role: 'assistant', content: '回答一', createdAt: 2 },
          { id: 'm3', role: 'user', content: '问题二', createdAt: 3 },
          { id: 'm4', role: 'assistant', content: '回答二', createdAt: 4 },
        ]
      : [
          { id: 'm1', role: 'user', content: '问题一', createdAt: 1 },
          { id: 'm2', role: 'assistant', content: '回答一', createdAt: 2 },
          { id: 'm5', role: 'user', content: '另一问', createdAt: 5 },
          { id: 'm6', role: 'assistant', content: '另一答', createdAt: 6 },
        ];
    async function openBranchPage() {
      const { page, errors } = await openPage(() => {
        window.DshNative = { getInsets: () => '', setChrome: () => {} };
        const b0 = [
          { id: 'm1', role: 'user', content: '问题一', createdAt: 1 },
          { id: 'm2', role: 'assistant', content: '回答一', createdAt: 2 },
          { id: 'm3', role: 'user', content: '问题二', createdAt: 3 },
          { id: 'm4', role: 'assistant', content: '回答二', createdAt: 4 },
        ];
        const b1 = [
          { id: 'm1', role: 'user', content: '问题一', createdAt: 1 },
          { id: 'm2', role: 'assistant', content: '回答一', createdAt: 2 },
          { id: 'm5', role: 'user', content: '另一问', createdAt: 5 },
          { id: 'm6', role: 'assistant', content: '另一答', createdAt: 6 },
        ];
        localStorage.setItem('deepseek-conversations', JSON.stringify({ state: { activeId: 'c1', folders: [], conversations: [
          { id: 'c1', title: '分支删除回归', createdAt: 1, updatedAt: 2, messages: b1 },
        ] }, version: 0 }));
        localStorage.setItem('dsgo-branch:c1', JSON.stringify({ active: 'b1', branches: {
          b0: { id: 'b0', name: '主线', msgs: b0 },
          b1: { id: 'b1', name: '分支', from: 'b0', at: 'r:m1', msgs: b1 },
        } }));
      });
      await page.locator('.chat-textarea').waitFor({ state: 'visible', timeout: 5000 });
      await openConversation(page, '分支删除回归');
      await page.evaluate(() => window.__dsBranch.open());
      return { page, errors };
    }
    async function deleteNode(page, rid) {
      await page.locator(`.ds-br-node[data-id="${rid}"]`).click();
      await page.locator('.ds-br-sheet.on').waitFor({ state: 'visible', timeout: 3000 });
      const del = page.locator('.ds-br-sheet [data-act="del"]');
      await del.click();
      await del.click();
      await page.waitForTimeout(500);
    }
    // 5a: delete a node unique to the active branch
    {
      const { page, errors } = await openBranchPage();
      await deleteNode(page, 'r:m5');
      const r = await page.evaluate(() => ({
        branch: JSON.parse(localStorage.getItem('dsgo-branch:c1')),
        ids: window.__dsStore.getState().conversations[0].messages.map(m => m.id),
      }));
      assert.deepEqual(Object.keys(r.branch.branches), ['b0']);
      assert.equal(r.branch.active, 'b0');
      assert.deepEqual(r.ids, ['m1', 'm2', 'm3', 'm4']);
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS: deleting the active branch stays deleted (no stale write-back)');
    }
    // 5b: delete a shared node while on the branch -> active branch goes, main line stays
    {
      const { page, errors } = await openBranchPage();
      await deleteNode(page, 'r:m1');
      const r = await page.evaluate(() => ({
        branch: JSON.parse(localStorage.getItem('dsgo-branch:c1')),
        ids: window.__dsStore.getState().conversations[0].messages.map(m => m.id),
      }));
      assert.deepEqual(Object.keys(r.branch.branches), ['b0']);
      assert.equal(r.branch.active, 'b0');
      assert.deepEqual(r.ids, ['m1', 'm2', 'm3', 'm4']);
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS: shared-node delete removes the active branch, main line survives');
    }
    void msgs;
  }
  console.log('ALL AUDIT FIX TESTS PASSED');
} finally {
  await browser.close();
}
