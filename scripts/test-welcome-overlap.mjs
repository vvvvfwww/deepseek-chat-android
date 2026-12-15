// Start the static preview server first. Verifies the welcome text/input entrance
// overlaps ongoing particle motion, and the particle whale hands off to the static
// whale without both being visible at the same time.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const variant = process.env.LAUNCH_VARIANT || 'bold';
  const base = process.env.CHAT_PREVIEW_URL || 'http://127.0.0.1:8301/';
  await page.goto(base + '?launch=' + encodeURIComponent(variant) + '&boot=1');
  await page.waitForFunction(() => window.__launchHandoff && document.querySelector('.welcome > h1'), null, { timeout: 10000 });

  const sample = () => page.evaluate(() => {
    const style = selector => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { opacity: Number(cs.opacity), visibility: cs.visibility, transform: cs.transform };
    };
    const logo = style('.welcome-logo');
    const logoMark = style('.welcome-logo svg');
    const logoVisible = !!logo && !!logoMark && logoMark.visibility !== 'hidden'
      && logo.opacity > 0.05 && logoMark.opacity > 0.05;
    return {
      title: style('.welcome > h1'),
      subtitle: style('.welcome .welcome-sub'),
      logo,
      logoVisible,
      input: style('.chat-input-container'),
      bootBackground: getComputedStyle(document.querySelector('#boot')).backgroundColor,
      canvasOpacity: Number(getComputedStyle(document.querySelector('#boot-cvs')).opacity),
      bootPresent: !!document.querySelector('#boot'),
    };
  });

  const sampleAfter = async (marker, offsetMs) => {
    await page.waitForFunction(name => window.__launchHandoff && window.__launchHandoff[name] > 0, marker, { timeout: 5000 });
    const markerTime = await page.evaluate(name => window.__launchHandoff[name], marker);
    const current = await page.evaluate(() => performance.now());
    const delay = Math.max(0, markerTime + offsetMs - current);
    if (delay) await page.waitForTimeout(delay);
    return sample();
  };

  const duringText = await sampleAfter('textStartedAt', 150);
  assert.ok(duringText.subtitle.opacity > 0.1,
    `welcome subtitle should be visible while particles gather: ${JSON.stringify(duringText)}`);
  assert.ok(duringText.input.opacity > 0.1,
    `input should be visible while particles gather: ${JSON.stringify(duringText)}`);
  assert.equal(duringText.bootBackground, 'rgba(0, 0, 0, 0)', 'boot backdrop must be transparent during overlap');
  assert.ok(duringText.canvasOpacity > 0.9, 'particle canvas should remain visible while text begins');
  assert.equal(duringText.logoVisible, false, `static whale must stay hidden while particle whale is shown: ${JSON.stringify(duringText)}`);

  // React 重渲染可能替换 SVG 节点并丢掉它的内联 style：隐藏必须挂在根节点上。
  await page.evaluate(() => {
    const holder = document.querySelector('.welcome-logo');
    const svg = holder.querySelector('svg');
    const fresh = svg.cloneNode(true);
    fresh.style.visibility = '';
    svg.replaceWith(fresh);
  });
  const afterReplace = await sample();
  assert.equal(afterReplace.logoVisible, false,
    `static whale must stay hidden even after the svg node is replaced: ${JSON.stringify(afterReplace)}`);

  const nearLandTime = await page.evaluate(() => window.__launchHandoff.startedAt + window.__launchHandoff.duration - 60);
  const nearLandDelay = nearLandTime - await page.evaluate(() => performance.now());
  if (nearLandDelay > 0) await page.waitForTimeout(nearLandDelay);
  const nearLand = await sample();
  if (nearLand.bootPresent) {
    assert.equal(nearLand.logoVisible, false, `no second whale before the particle handoff: ${JSON.stringify(nearLand)}`);
    assert.ok(nearLand.canvasOpacity > 0.9, 'particle whale should still be the only visible whale before handoff');
  }

  await page.waitForFunction(() => !document.querySelector('#boot'), null, { timeout: 5000 });
  const finished = await page.evaluate(() => ({
    titleOpacity: Number(getComputedStyle(document.querySelector('.welcome > h1')).opacity),
    logoOpacity: Number(getComputedStyle(document.querySelector('.welcome-logo')).opacity),
    logoVisibility: getComputedStyle(document.querySelector('.welcome-logo svg')).visibility,
    inputOpacity: Number(getComputedStyle(document.querySelector('.chat-input-container')).opacity),
  }));
  assert.equal(finished.titleOpacity, 1);
  assert.equal(finished.logoOpacity, 1);
  assert.equal(finished.logoVisibility, 'visible');
  assert.equal(finished.inputOpacity, 1);
  assert.deepEqual(errors, []);
  console.log(`PASS: ${variant} text/input overlap and single-whale handoff`);
} finally {
  await browser.close();
}
