// Start the README's preview server first. Requires playwright-core and Chromium.
// Optional overrides: CHAT_PREVIEW_URL, PLAYWRIGHT_MODULE, CHROMIUM_EXECUTABLE.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 720 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const inlineCode = String.raw`\(z_1\)`;
  const fencedCode = String.raw`\[\sqrt[n]{z}\]`;
  const content = [
    String.raw`嵌套圆括号：\(\sqrt{(a+b)^2}\)`,
    String.raw`嵌套方括号：\[\sqrt[n]{x_1}+\frac{1}{2}\]`,
    String.raw`P\{X < 15\} = P\!\left\{\frac{X-12}{2} < \frac{15-12}{2}\right\} = P\{Z < 1.5\} = \Phi(1.5) = 0.9332`,
    String.raw`P\{X < 10\} = P\!\left\{Z < \frac{10-12}{2}\right\} = P\{Z < -1\} = \Phi(-1) = 1 - \Phi(1) = 0.1587`,
    String.raw`The probability is \Phi(1.5), so we get 0.9332.`,
    String.raw`\text{Probability} = \Phi(1.5) = 0.9332`,
    '`' + inlineCode + '` ' + String.raw`和公式 \(x_1\)`,
    String.raw`混用 $x^2$ 和 \(y_2\)`,
    '普通括号：[node-js] 和（见下）',
    '```tex\n' + fencedCode + '\n```',
  ].join('\n\n');
  const title = '公式渲染回归';
  await page.addInitScript(({ content, title }) => {
    window.DshNative = { getInsets: () => '', setChrome: () => {} };
    localStorage.setItem('deepseek-conversations', JSON.stringify({
      state: {
        activeId: null, folders: [], conversations: [{
          id: 'test', title, createdAt: 1, updatedAt: 2, messages: [
            { id: 'q', role: 'user', content: '公式测试', createdAt: 1 },
            { id: 'a', role: 'assistant', content, createdAt: 2 },
          ],
        }],
      }, version: 0,
    }));
  }, { content, title });
  await page.goto(process.env.CHAT_PREVIEW_URL || 'http://127.0.0.1:8080/');
  await page.getByTitle('历史对话').click({ timeout: 5000 });
  await page.locator('.sider-item').filter({ hasText: title }).click({ timeout: 5000 });
  const body = page.locator('.markdown-body');
  await body.locator('.ds-katex').first().waitFor({ state: 'visible', timeout: 5000 });
  const result = await body.evaluate(el => {
    const visible = selector => [...el.querySelectorAll(selector)].filter(node => !node.closest('.ds-math-holder'));
    return {
      formulas: visible('.katex annotation').map(node => node.textContent),
      errors: visible('.katex-error').map(node => node.textContent),
      displays: visible('.katex-display').length,
      code: visible('code').map(node => node.textContent.trim()),
      text: el.innerText,
    };
  });
  assert.deepEqual(result.formulas, [
    String.raw`\sqrt{(a+b)^2}`, String.raw`\sqrt[n]{x_1}+\frac{1}{2}`,
    String.raw`P\{X < 15\} = P\!\left\{\frac{X-12}{2} < \frac{15-12}{2}\right\} = P\{Z < 1.5\} = \Phi(1.5) = 0.9332`,
    String.raw`P\{X < 10\} = P\!\left\{Z < \frac{10-12}{2}\right\} = P\{Z < -1\} = \Phi(-1) = 1 - \Phi(1) = 0.1587`,
    String.raw`\text{Probability} = \Phi(1.5) = 0.9332`,
    'x_1', 'x^2', 'y_2',
  ]);
  assert.equal(result.displays, 4);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.code, [inlineCode, fencedCode]);
  assert.match(result.text, /\[node-js\] 和（见下）/);
  assert.match(result.text, /The probability is \\Phi\(1\.5\), so we get 0\.9332\./);
  assert.deepEqual(errors, []);
  console.log('PASS: nested LaTeX, mixed delimiters, code samples and plain text');
} finally {
  await browser.close();
}
