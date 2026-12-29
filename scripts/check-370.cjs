const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("../reference/react-source/node_modules/playwright");
const root = path.resolve(__dirname, "../gradle-app/app/src/main/assets/public");
async function exercise(browser, mode) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.setDefaultTimeout(6e3);
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (u.origin !== "http://localhost") return r.abort();
    return r.fulfill({ path: path.join(root, u.pathname === "/" ? "index.html" : u.pathname.slice(1)) }).catch(() => r.abort());
  });
  await page.addInitScript((mode2) => {
    const profile = { id: "default", name: "fixture", apiKey: mode2 === "draft" ? "" : "test-model", baseUrl: "https://example.test", model: "m" };
    localStorage.setItem("deepseek-settings", JSON.stringify({ state: { settings: { ...profile, profiles: [profile], activeProfileId: "default", stream: false, autoTitle: false, streamSendMode: "queue", webSearch: mode2 === "search", search: { apiKey: "test-search", provider: "bocha", baseUrl: "https://example.test" } } }, version: 0 }));
    window.calls = [];
    window.DshNative = {
      getInsets() {
        return "";
      },
      setChrome() {
      },
      abortChat() {
      },
      abortHttp() {
        window.stopped = true;
      },
      chatStream(url, key, body, id) {
        calls.push({ id, body: JSON.parse(body) });
      },
      httpPost(url, h, b, id) {
        window.finishSearch = () => window.__http.done(id, 200, "{}");
      },
      saveTextFile(n, m, s) {
        window.backup = JSON.parse(s);
      }
    };
  }, mode);
  await page.goto("http://localhost/");
  await page.locator("#boot").waitFor({ state: "hidden" });
  const send = async (text) => {
    await page.locator(".chat-textarea").fill(text);
    await page.locator(".send-btn").click();
    await page.waitForTimeout(120);
  };
  if (mode === "motion") {
    await page.evaluate(() => {
      window.bubbles=[]
      const animate=Element.prototype.animate
      Element.prototype.animate=function(frames,options){
        const effect=animate.call(this,frames,options)
        if(this.matches('.user-bubble'))window.bubbles.push(effect)
        return effect
      }
    })
    for(let i=0;i<5;i++){
      await send('Turn '+i)
      await page.waitForFunction(i=>window.bubbles.length===i+1,i)
      const [id,duration,offset]=await page.evaluate(()=>{
        const a=window.bubbles.at(-1)
        return [a.id,a.effect.getTiming().duration,a.effect.getKeyframes()[0].transform]
      })
      assert.equal(id,'outgoing-bubble')
      assert.equal(duration,390)
      assert.match(offset,/translateY\([1-9]/)
      await page.evaluate(()=>{
        const id=calls.at(-1).id
        window.__stream.chunk(id,btoa(JSON.stringify({choices:[{message:{content:'Long reply. '.repeat(14)}}]})))
        window.__stream.done(id)
      })
      await page.waitForTimeout(520)
    }
    assert.ok(await page.locator('.messages-container').evaluate(el=>el.scrollTop>0))
    await page.emulateMedia({reducedMotion:'reduce'})
    await send('Quiet')
    assert.equal(await page.evaluate(()=>window.bubbles.length),5)
    assert.deepEqual(errors,[])
    await page.close()
    console.log('PASS first, follow-up, scrolling and quiet sends')
    return
  }
  await send("A1");
  if (mode === "draft") {
    assert.equal(await page.locator(".chat-textarea").inputValue(), "A1");
  } else if (mode === "search") {
    await page.locator(".send-btn.stop").click();
    await page.evaluate(() => finishSearch());
    await page.waitForTimeout(200);
    assert.deepEqual(await page.evaluate(() => [stopped, calls.length]), [true, 0]);
  } else {
    await send("A2");
    await page.locator('[title="新对话"]').first().click();
    await send("B1");
    await page.evaluate(() => window.__stream.done(calls[1].id));
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => calls.length), 2);
    assert.ok((await page.locator("body").innerText()).includes("空内容"));
    await page.evaluate(() => {
      const id = calls[0].id;
      window.__stream.chunk(id, btoa(JSON.stringify({ choices: [{ message: { content: "Reply" } }] })));
      window.__stream.done(id);
    });
    await page.waitForFunction(() => calls.length === 3);
    assert.deepEqual(await page.evaluate(() => [calls[2].body.messages.at(-1).content, calls[0].body.stream, calls[2].body.messages.at(-2).content]), ["A2", false, "Reply"]);
    await page.evaluate(() => {
      window.__stream.done(calls[2].id);
      window.__dsStore.getState().addFolder("folder");
    });
    await page.waitForTimeout(1e3);
    const idle = await page.evaluate(async () => {
      const proto = CanvasRenderingContext2D.prototype, clear = proto.clearRect;
      let count = 0;
      proto.clearRect = function(...args) {
        if (this.canvas.className.includes("ds-")) count++;
        return clear.apply(this, args);
      };
      await new Promise((r) => setTimeout(r, 500));
      proto.clearRect = clear;
      return count;
    });
    assert.ok(idle < 6, "idle clears " + idle);
    await page.locator('[title="历史对话"]').click();
    await page.getByText("设置", { exact: true }).first().click();
    await page.locator(".bot-entry").click();
    await page.evaluate(() => window.__androidBack());
    await page.getByText("数据管理", { exact: true }).click();
    const toggle = page.locator('[aria-label="导出包含 API Key"]');
    if (await toggle.getAttribute("aria-checked") === "true") await toggle.click();
    await page.getByText("导出全部会话", { exact: true }).click();
    await page.waitForFunction(() => window.backup);
    const data = await page.evaluate(() => window.backup);
    assert.equal(data.folders.length, 1);
    assert.doesNotMatch(JSON.stringify(data), /test-search|test-model/);
    const demo = { id: "sample", title: "test", messages: [{ id: "one", role: "user", content: "demo", attachments: [{ id: "photo", image: true }] }] };
    const file = { name: "test.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ ...data, conversations: [demo, demo], images: { photo: "data:image/png;base64," + Buffer.from("test").toString("base64") } })) };
    const choose = () => page.locator("input[type=file]").setInputFiles(file);
    await choose();
    await page.getByText("取消", { exact: true }).last().click();
    const photoCount = () => page.evaluate(() => new Promise((resolve) => {
      const request = indexedDB.open("dsh-chat-attachments", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("attachments");
      request.onsuccess = () => {
        const count = request.result.transaction("attachments").objectStore("attachments").count();
        count.onsuccess = () => resolve(count.result);
      };
    }));
    assert.equal(await photoCount(), 0);
    for (const n of [1, 0]) {
      await choose();
      await page.getByText("合并导入（保留现有会话）").click();
      await page.getByText("已导入 " + n + " 个会话").waitFor();
      assert.equal(await photoCount(), 1);
    }
    assert.equal(await page.evaluate(() => window.__dsStore.getState().conversations.length), 3);
    const exportAgain = page.getByText("导出全部会话", { exact: true });
    await page.evaluate(() => {
      window.backup = null;
    });
    await exportAgain.click();
    await page.waitForFunction(() => window.backup?.conversations.length === 3);
    const snapshot = await page.evaluate(() => window.backup);
    assert.equal(Object.keys(snapshot.images).length, 1);
    await page.locator("input[type=file]").setInputFiles({ ...file, buffer: Buffer.from(JSON.stringify(snapshot)) });
    await page.getByText("覆盖导入（替换现有全部）").click();
    await page.getByText("覆盖", { exact: true }).last().click();
    await page.getByText("已导入 3 个会话").waitFor();
    assert.equal(await photoCount(), 1);
    await page.reload();
    await page.waitForFunction(() => window.__dsStore?.getState().conversations.length === 3);
    assert.ok(await page.evaluate(() => {
      const s = window.__dsStore.getState(), c = new AbortController();
      s.setStreaming("sample", true, c);
      s.clearAll();
      return c.signal.aborted && !Object.keys(window.__dsStore.getState().streamingIds).length;
    }));
    console.log("Idle canvas clears per 500 ms", idle);
  }
  assert.deepEqual(errors, []);
  await page.close();
  console.log("PASS", mode);
}
;
(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    for (const mode of ["draft", "search", "queue", "motion"]) await exercise(browser, mode);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
