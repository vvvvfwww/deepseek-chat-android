import { exportBackup, inspectBackup, importBackup } from "../backup.js";
import { serializeHistory } from "../history.js";
const queues = /* @__PURE__ */ new Map(), titles = /* @__PURE__ */ new Map();
let epoch = 0;
function enqueue(id, job) {
  if (!queues.has(id)) queues.set(id, []);
  queues.get(id).push(job);
}
function discardQueue(id) {
  queues.delete(id);
  titles.get(id)?.abort();
  titles.delete(id);
}
function resetTasks() {
  epoch++;
  queues.clear();
  for (const controller of titles.values()) controller.abort();
  titles.clear();
  pe.getState().stopStream();
  en.getState().clearAll();
}
function drainQueue(id, send) {
  const queue = queues.get(id);
  if (!queue) return;
  queueMicrotask(() => {
    const state = pe.getState();
    if (queues.get(id) !== queue || state.streamingIds[id] || !state.getConversation(id)) return;
    const job = queue.shift();
    if (!queue.length) queues.delete(id);
    if (job) send.current(job.content, job.attachments, id, job.quote ?? null);
  });
}
function finishTask(id, controller) {
  const state = pe.getState();
  if (state.streamingIds[id] === controller) state.setStreaming(id, false);
}
function checkSignal(signal) {
  if (signal.aborted) throw new DOMException("Stopped", "AbortError");
}
function finishStream(state) {
  if (!state.buffer.trimStart().startsWith("{")) {
    Ls(state, "\n");
    return;
  }
  try {
    const body = JSON.parse(state.buffer);
    if (body.error) throw Error(body.error.message || "模型请求失败");
    const text = body.output?.flatMap((row) => row.content || []).map((block) => block.text || "").join("") || _a(body);
    if (text) {
      state.gotContent = true;
      state.onDelta(text);
    }
    state.sawEnd = true;
    state.truncated = body.choices?.[0]?.finish_reason === "length" || body.status === "incomplete";
  } catch (error) {
    state.stopped = true;
    state.onError(error);
  }
}
const __vite__mapDeps = (i, m = __vite__mapDeps, d = m.f || (m.f = ["./xlsx.mini.min-BjnlKlXF.js", "./react-CC_ZIGTP.js", "./_commonjs-dynamic-modules-TDtrdbi3.js", "./Markdown-ua78U4Oa.js", "./Markdown-DPQKQo2t.css", "./index-FTNp_EDV.js", "./GlassTuner-B9Vsi8yU.js"])) => i.map((i2) => d[i2]);
import { r as or, g as cr, a as lr } from "./react-CC_ZIGTP.js";
(function() {
  const s = document.createElement("link").relList;
  if (s && s.supports && s.supports("modulepreload")) return;
  for (const a of document.querySelectorAll('link[rel="modulepreload"]')) r(a);
  new MutationObserver((a) => {
    for (const i of a) if (i.type === "childList") for (const o of i.addedNodes) o.tagName === "LINK" && o.rel === "modulepreload" && r(o);
  }).observe(document, { childList: true, subtree: true });
  function t(a) {
    const i = {};
    return a.integrity && (i.integrity = a.integrity), a.referrerPolicy && (i.referrerPolicy = a.referrerPolicy), a.crossOrigin === "use-credentials" ? i.credentials = "include" : a.crossOrigin === "anonymous" ? i.credentials = "omit" : i.credentials = "same-origin", i;
  }
  function r(a) {
    if (a.ep) return;
    a.ep = true;
    const i = t(a);
    fetch(a.href, i);
  }
})();
var $n = { exports: {} }, Jt = {};
/**
* @license React
* react-jsx-runtime.production.min.js
*
* Copyright (c) Facebook, Inc. and its affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var ws;
function Qr() {
  if (ws) return Jt;
  ws = 1;
  var n = or(), s = Symbol.for("react.element"), t = Symbol.for("react.fragment"), r = Object.prototype.hasOwnProperty, a = n.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, i = { key: true, ref: true, __self: true, __source: true };
  function o(c, u, m) {
    var f, p = {}, h = null, v = null;
    m !== void 0 && (h = "" + m), u.key !== void 0 && (h = "" + u.key), u.ref !== void 0 && (v = u.ref);
    for (f in u) r.call(u, f) && !i.hasOwnProperty(f) && (p[f] = u[f]);
    if (c && c.defaultProps) for (f in u = c.defaultProps, u) p[f] === void 0 && (p[f] = u[f]);
    return { $$typeof: s, type: c, key: h, ref: v, props: p, _owner: a.current };
  }
  return Jt.Fragment = t, Jt.jsx = o, Jt.jsxs = o, Jt;
}
var Ns;
function Zr() {
  return Ns || (Ns = 1, $n.exports = Qr()), $n.exports;
}
var e = Zr(), x = or();
const bn = cr(x);
var gn = {}, Ms;
function ea() {
  if (Ms) return gn;
  Ms = 1;
  var n = lr();
  return gn.createRoot = n.createRoot, gn.hydrateRoot = n.hydrateRoot, gn;
}
var ta = ea();
const na = cr(ta), sa = "modulepreload", ra = function(n, s) {
  return new URL(n, s).href;
}, Ss = {}, Rt = function(s, t, r) {
  let a = Promise.resolve();
  if (t && t.length > 0) {
    let o = function(f) {
      return Promise.all(f.map((p) => Promise.resolve(p).then((h) => ({ status: "fulfilled", value: h }), (h) => ({ status: "rejected", reason: h }))));
    };
    const c = document.getElementsByTagName("link"), u = document.querySelector("meta[property=csp-nonce]"), m = (u == null ? void 0 : u.nonce) || (u == null ? void 0 : u.getAttribute("nonce"));
    a = o(t.map((f) => {
      if (f = ra(f, r), f in Ss) return;
      Ss[f] = true;
      const p = f.endsWith(".css"), h = p ? '[rel="stylesheet"]' : "";
      if (!!r) for (let L = c.length - 1; L >= 0; L--) {
        const b = c[L];
        if (b.href === f && (!p || b.rel === "stylesheet")) return;
      }
      else if (document.querySelector(`link[href="${f}"]${h}`)) return;
      const y = document.createElement("link");
      if (y.rel = p ? "stylesheet" : sa, p || (y.as = "script"), y.crossOrigin = "", y.href = f, m && y.setAttribute("nonce", m), document.head.appendChild(y), p) return new Promise((L, b) => {
        y.addEventListener("load", L), y.addEventListener("error", () => b(new Error(`Unable to preload CSS for ${f}`)));
      });
    }));
  }
  function i(o) {
    const c = new Event("vite:preloadError", { cancelable: true });
    if (c.payload = o, window.dispatchEvent(c), !c.defaultPrevented) throw o;
  }
  return a.then((o) => {
    for (const c of o || []) c.status === "rejected" && i(c.reason);
    return s().catch(i);
  });
}, ks = (n) => {
  let s;
  const t = /* @__PURE__ */ new Set(), r = (m, f) => {
    const p = typeof m == "function" ? m(s) : m;
    if (!Object.is(p, s)) {
      const h = s;
      s = f ?? (typeof p != "object" || p === null) ? p : Object.assign({}, s, p), t.forEach((v) => v(s, h));
    }
  }, a = () => s, c = { setState: r, getState: a, getInitialState: () => u, subscribe: (m) => (t.add(m), () => t.delete(m)) }, u = s = n(r, a, c);
  return c;
}, aa = ((n) => n ? ks(n) : ks), ia = (n) => n;
function oa(n, s = ia) {
  const t = bn.useSyncExternalStore(n.subscribe, bn.useCallback(() => s(n.getState()), [n, s]), () => s(n.getInitialState()));
  return bn.useDebugValue(t), t;
}
const Cs = (n) => {
  const s = aa(n), t = (r) => oa(s, r);
  return Object.assign(t, s), t;
}, mn = ((n) => n ? Cs(n) : Cs);
function dr(n, s) {
  let t;
  try {
    t = n();
  } catch {
    return;
  }
  return { getItem: (a) => {
    var i;
    const o = (u) => u === null ? null : JSON.parse(u, void 0), c = (i = t.getItem(a)) != null ? i : null;
    return ds(c) ? c.then(o) : o(c);
  }, setItem: (a, i) => t.setItem(a, JSON.stringify(i, void 0)), removeItem: (a) => t.removeItem(a) };
}
const ds = (n) => typeof (n == null ? void 0 : n.then) == "function", ca = (n) => ({ then(s) {
  return s ? us(s)(n) : this;
} }), us = (n) => (s) => {
  try {
    const t = n(s);
    return ds(t) ? t : ca(t);
  } catch (t) {
    return { then(r, a) {
      return a ? us(a)(t) : this;
    } };
  }
}, la = (n, s) => (t, r, a) => {
  let i = { storage: dr(() => window.localStorage), partialize: (b) => b, version: 0, merge: (b, I) => ({ ...I, ...b }), ...s }, o = false, c = 0;
  const u = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set();
  let f = i.storage;
  if (!f) return n((...b) => {
    console.warn(`[zustand persist middleware] Unable to update item '${i.name}', the given storage is currently unavailable.`), t(...b);
  }, r, a);
  const p = () => {
    const b = i.partialize({ ...r() });
    return f.setItem(i.name, { state: b, version: i.version });
  }, h = a.setState;
  a.setState = (...b) => (h(...b), p());
  const v = n((...b) => (t(...b), p()), r, a);
  a.getInitialState = () => v;
  let y;
  const L = () => {
    var b, I;
    if (!f) return;
    const $ = ++c;
    o = false, u.forEach((A) => {
      var z;
      return A((z = r()) != null ? z : v);
    });
    const C = ((I = i.onRehydrateStorage) == null ? void 0 : I.call(i, (b = r()) != null ? b : v)) || void 0;
    return us(f.getItem.bind(f))(i.name).then((A) => {
      if (A) if (typeof A.version == "number" && A.version !== i.version) {
        if (i.migrate) {
          const z = i.migrate(A.state, A.version);
          return ds(z) ? z.then((B) => [true, B]) : [true, z];
        }
        console.error("State loaded from storage couldn't be migrated since no migrate function was provided");
      } else return [false, A.state];
      return [false, void 0];
    }).then((A) => {
      var z;
      if ($ !== c) return;
      const [B, _] = A;
      if (y = i.merge(_, (z = r()) != null ? z : v), t(y, true), B) return p();
    }).then(() => {
      $ === c && (C == null || C(r(), void 0), y = r(), o = true, m.forEach((A) => A(y)));
    }).then(() => {
    }, (A) => {
      $ === c && (C == null || C(void 0, A));
    });
  };
  return a.persist = { setOptions: (b) => {
    i = { ...i, ...b }, b.storage && (f = b.storage);
  }, clearStorage: () => {
    ++c, f == null || f.removeItem(i.name);
  }, getOptions: () => i, rehydrate: () => {
    try {
      return Promise.resolve(L());
    } catch (b) {
      return Promise.reject(b);
    }
  }, hasHydrated: () => o, onHydrate: (b) => (u.add(b), () => {
    u.delete(b);
  }), onFinishHydration: (b) => (m.add(b), () => {
    m.delete(b);
  }) }, i.skipHydration || L(), y || v;
}, Rn = la;
let da = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict", _t = (n = 21) => {
  let s = "", t = crypto.getRandomValues(new Uint8Array(n |= 0));
  for (; n--; ) s += da[t[n] & 63];
  return s;
};
const ua = "dsh-chat-attachments", Cn = "attachments", ha = 1;
let pt = null;
function ma() {
  return pt || (pt = new Promise((n, s) => {
    if (typeof indexedDB > "u") {
      s(new Error("IndexedDB unavailable"));
      return;
    }
    const t = indexedDB.open(ua, ha);
    t.onupgradeneeded = () => {
      const r = t.result;
      r.objectStoreNames.contains(Cn) || r.createObjectStore(Cn);
    }, t.onsuccess = () => {
      const r = t.result;
      r.onversionchange = () => {
        r.close(), pt = null;
      }, n(r);
    }, t.onerror = () => s(t.error ?? new Error("IndexedDB open failed"));
  }), pt.catch(() => {
    pt = null;
  }), pt);
}
async function Pn(n, s) {
  const t = await ma();
  return new Promise((r, a) => {
    let i = false;
    const o = (f) => {
      i || (i = true, a(f instanceof Error ? f : new Error(String(f))));
    }, c = (f) => {
      i || (i = true, r(f));
    };
    let u;
    try {
      u = t.transaction(Cn, n);
    } catch (f) {
      o(f);
      return;
    }
    u.onabort = () => o(u.error ?? new Error("IndexedDB 事务被中止")), u.onerror = () => o(u.error ?? new Error("IndexedDB request failed"));
    const m = s(u.objectStore(Cn));
    u.oncomplete = () => c(m.result), m.onerror = () => o(m.error ?? new Error("IndexedDB request failed"));
  });
}
async function dn(n, s) {
  await Pn("readwrite", (t) => t.put(s, n));
}
async function writeImages(images) {
  if (images.size) await Pn("readwrite", (store) => {
    let last;
    for (const [id, url] of images) last = store.put(url, id);
    return last;
  });
}
async function Dn(n) {
  try {
    const s = await Pn("readonly", (t) => t.get(n));
    return typeof s == "string" ? s : null;
  } catch {
    return null;
  }
}
async function fa(n) {
  const s = await Dn(n);
  return s ? ur(s) : null;
}
function ur(n) {
  try {
    const s = n.indexOf(",");
    if (n.startsWith("data:") && s > 0) {
      const t = n.slice(5, s), r = /;base64$/i.test(t), a = t.split(";")[0] || "application/octet-stream", i = r ? atob(n.slice(s + 1)) : decodeURIComponent(n.slice(s + 1)), o = new Uint8Array(i.length);
      for (let c = 0; c < i.length; c++) o[c] = i.charCodeAt(c);
      return URL.createObjectURL(new Blob([o], { type: a }));
    }
  } catch {
  }
  return null;
}
async function yn(n) {
  if (n.length) for (const s of n) try {
    await Pn("readwrite", (t) => t.delete(s));
  } catch {
  }
}
async function pa() {
  try {
    await Pn("readwrite", (n) => n.clear());
  } catch {
  }
}
async function ga(n) {
  let s = false;
  const t = await Promise.all(n.map(async (r) => {
    var o;
    if (!((o = r.attachments) != null && o.length)) return r;
    let a = false;
    const i = await Promise.all(r.attachments.map(async (c) => {
      if (c.image && !c.dataUrl) {
        const u = await Dn(c.id);
        if (u) return a = true, { ...c, dataUrl: u };
      }
      return c;
    }));
    return a ? (s = true, { ...r, attachments: i }) : r;
  }));
  return s ? t : n;
}
const Es = 2e4, en = mn()(Rn((n) => ({ drafts: {}, saveDraft: (s, t) => {
  const r = t.length > Es ? t.slice(0, Es) : t;
  n((a) => {
    const i = a.drafts[s];
    return i && i.text === r ? {} : { drafts: { ...a.drafts, [s]: { text: r, updatedAt: Date.now() } } };
  });
}, clearAll: () => n((s) => Object.keys(s.drafts).length ? { drafts: {} } : {}), clearDraft: (s) => n((t) => {
  if (!(s in t.drafts)) return {};
  const r = { ...t.drafts };
  return delete r[s], { drafts: r };
}) }), { name: "deepseek-drafts" }));
let xa = 0;
const Mt = mn((n, s) => ({ dialog: null, toasts: [], openDialog: (t) => {
  const r = s().dialog;
  r && (r.kind === "confirm" ? r.resolve(false) : r.resolve(null)), n({ dialog: t });
}, closeDialog: (t) => {
  const r = s().dialog;
  n({ dialog: null }), r && (r.kind === "confirm" ? r.resolve(t === true) : r.resolve(typeof t == "string" ? t : null));
}, pushToast: (t, r = "info") => {
  const a = ++xa;
  n((i) => ({ toasts: [...i.toasts, { id: a, text: t, tone: r }].slice(-3) })), setTimeout(() => s().dropToast(a), r === "error" ? 4e3 : 2200);
}, dropToast: (t) => n((r) => ({ toasts: r.toasts.filter((a) => a.id !== t) })) }));
function st(n) {
  return new Promise((s) => {
    Mt.getState().openDialog({ kind: "confirm", ...n, resolve: s });
  });
}
function xn(n) {
  return new Promise((s) => {
    Mt.getState().openDialog({ kind: "prompt", ...n, resolve: s });
  });
}
function Re(n, s = "info") {
  Mt.getState().pushToast(n, s);
}
const va = 1500;
let it = null, nt = null, rt = null, hr = 0, Is = false, Ts = false;
function ba() {
  if (!Ts) {
    Ts = true;
    try {
      pe.setState({ persistError: true });
    } catch {
    }
  }
  if (!Is) {
    Is = true;
    try {
      Re("本地存储已满，新对话可能保存不下来。请到 设置 → 数据 导出备份后清理旧对话。", "error");
    } catch {
    }
  }
}
function dt() {
  if (nt && (clearTimeout(nt), nt = null), rt !== null && typeof requestIdleCallback < "u" && (cancelIdleCallback(rt), rt = null), !it) return;
  const { name: n, value: s } = it;
  it = null, hr = Date.now();
  try {
    localStorage.setItem(n, serializeHistory(s));
  } catch {
    ba();
  }
}
function ya() {
  if (typeof requestIdleCallback > "u") {
    dt();
    return;
  }
  const n = Date.now() + 1500;
  rt = requestIdleCallback(() => {
    rt = null, dt();
  }, { timeout: n - Date.now() });
}
const ja = { getItem: (n) => localStorage.getItem(n), setItem: (n, s) => {
  if (it = { name: n, value: s }, nt || rt !== null) return;
  const t = Math.max(0, va - (Date.now() - hr));
  nt = setTimeout(() => {
    nt = null, ya();
  }, t);
}, removeItem: (n) => {
  (it == null ? void 0 : it.name) === n && (it = null), nt && (clearTimeout(nt), nt = null), rt !== null && typeof cancelIdleCallback < "u" && (cancelIdleCallback(rt), rt = null), localStorage.removeItem(n);
} };
typeof window < "u" && (window.addEventListener("pagehide", dt), document.addEventListener("visibilitychange", () => {
  document.visibilityState === "hidden" && dt();
}));
function Un(n) {
  const s = [];
  for (const t of n) for (const r of t.attachments ?? []) (r.image || r.dataUrl) && s.push(r.id);
  return s;
}
const pe = mn()(Rn((n, s) => ({ conversations: [], folders: [], activeId: null, streamingIds: {}, persistError: false, clearPersistError: () => n({ persistError: false }), createConversation: () => {
  const t = s().conversations.find((i) => i.id === s().activeId);
  if (t && t.messages.length === 0) return t.id;
  const r = _t(), a = { id: r, title: "新对话", messages: [], createdAt: Date.now(), updatedAt: Date.now() };
  return n((i) => ({ conversations: [a, ...i.conversations], activeId: r })), r;
}, togglePin: (t) => {
  n((r) => ({ conversations: r.conversations.map((a) => a.id === t ? { ...a, pinned: !a.pinned } : a) }));
}, moveToFolder: (t, r) => {
  n((a) => ({ conversations: a.conversations.map((i) => i.id === t ? { ...i, folderId: r } : i) }));
}, addFolder: (t) => {
  const r = _t();
  return n((a) => ({ folders: [...a.folders, { id: r, name: t }] })), r;
}, renameFolder: (t, r) => {
  n((a) => ({ folders: a.folders.map((i) => i.id === t ? { ...i, name: r } : i) }));
}, deleteFolder: (t) => {
  n((r) => ({ folders: r.folders.filter((a) => a.id !== t), conversations: r.conversations.map((a) => a.folderId === t ? { ...a, folderId: null } : a) }));
}, deleteConversation: (t) => {
  const r = s().conversations.find((a) => a.id === t);
  discardQueue(t), s().stopStream(t), r && yn(Un(r.messages)), n((a) => {
    var c;
    const i = a.conversations.filter((u) => u.id !== t), o = a.activeId === t ? ((c = i[0]) == null ? void 0 : c.id) ?? null : a.activeId;
    return { conversations: i, activeId: o };
  });
}, renameConversation: (t, r) => {
  n((a) => ({ conversations: a.conversations.map((i) => i.id === t ? { ...i, title: r, updatedAt: Date.now() } : i) }));
}, branchConversation: async (t, r) => {
  const a = s().conversations.find((p) => p.id === t);
  if (!a) return null;
  const i = a.messages.findIndex((p) => p.id === r);
  if (i < 0) return null;
  const o = _t(), c = a.messages.slice(0, i + 1), u = /* @__PURE__ */ new Map();
  for (const p of c) u.set(p.id, _t());
  const m = [];
  for (const p of c) {
    const h = [];
    for (const v of p.attachments ?? []) {
      if (!(v.image || v.dataUrl)) {
        h.push(v);
        continue;
      }
      const y = _t(), L = v.dataUrl ?? (v.image ? await Dn(v.id) : null);
      L && await dn(y, L), h.push({ ...v, id: y, dataUrl: void 0 });
    }
    m.push({ ...p, id: u.get(p.id), attachments: p.attachments ? h : void 0, quote: p.quote ? { ...p.quote, msgId: u.get(p.quote.msgId) ?? "" } : void 0 });
  }
  const f = { id: o, title: a.title + " · 分支", messages: m, createdAt: Date.now(), updatedAt: Date.now() };
  return n((p) => ({ conversations: [f, ...p.conversations], activeId: o })), o;
}, setActive: (t) => n({ activeId: t }), startFresh: () => n({ activeId: null }), addMessage: (t, r) => {
  const a = _t();
  return n((i) => ({ conversations: i.conversations.map((o) => o.id === t ? { ...o, messages: [...o.messages, { ...r, id: a, createdAt: Date.now() }], updatedAt: Date.now() } : o) })), a;
}, updateMessage: (t, r, a) => {
  n((i) => ({ conversations: i.conversations.map((o) => o.id === t ? { ...o, messages: o.messages.map((c) => c.id === r ? { ...c, ...a } : c) } : o) }));
}, appendToMessage: (t, r, a) => {
  n((i) => ({ conversations: i.conversations.map((o) => o.id === t ? { ...o, updatedAt: Date.now(), messages: o.messages.map((c) => c.id === r ? { ...c, content: c.content + a } : c) } : o) }));
}, appendReasoning: (t, r, a) => {
  n((i) => ({ conversations: i.conversations.map((o) => o.id === t ? { ...o, messages: o.messages.map((c) => c.id === r ? { ...c, reasoning: (c.reasoning ?? "") + a } : c) } : o) }));
}, deleteMessage: (t, r) => {
  const a = s().conversations.find((o) => o.id === t), i = a == null ? void 0 : a.messages.find((o) => o.id === r);
  i && yn(Un([i])), n((o) => ({ conversations: o.conversations.map((c) => c.id === t ? { ...c, messages: c.messages.filter((u) => u.id !== r), updatedAt: Date.now() } : c) }));
}, deleteMessages: (t, r) => {
  const a = s().conversations.find((c) => c.id === t);
  if (!a) return;
  const i = new Set(r), o = a.messages.filter((c) => i.has(c.id));
  o.length && yn(Un(o)), n((c) => ({ conversations: c.conversations.map((u) => u.id === t ? { ...u, messages: u.messages.filter((m) => !i.has(m.id)), updatedAt: Date.now() } : u) }));
}, getConversation: (t) => s().conversations.find((r) => r.id === t), setStreaming: (t, r, a) => n((i) => {
  const o = { ...i.streamingIds };
  return r ? o[t] = a ?? null : delete o[t], { streamingIds: o };
}), stopStream: (t) => {
  var a;
  const { streamingIds: r } = s();
  t ? ((a = r[t]) == null || a.abort(), s().setStreaming(t, false)) : (Object.values(r).forEach((i) => i == null ? void 0 : i.abort()), n({ streamingIds: {} }));
}, clearAll: () => {
  resetTasks();
  pa();
  n({ conversations: [], activeId: null, folders: [], streamingIds: {} });
}, replaceConversations: (t, r) => {
  var a;
  resetTasks(), n({ conversations: t, activeId: t.some((i) => i.id === r) ? r : ((a = t[0]) == null ? void 0 : a.id) ?? null });
}, mergeConversations: (t) => n((r) => {
  const a = new Set(r.conversations.map((o) => o.id)), i = t.filter((o) => !a.has(o.id) && a.add(o.id));
  return i.length ? { conversations: [...i, ...r.conversations] } : {};
}) }), { name: "deepseek-conversations", storage: { ...dr(() => ja), setItem: ja.setItem }, partialize: (n) => ({ conversations: n.conversations, activeId: n.activeId, folders: n.folders }), onRehydrateStorage: () => (n) => {
  if (!n) return;
  let s = false;
  for (const t of n.conversations) for (const r of t.messages) if (r.attachments) for (const a of r.attachments) a.dataUrl && !a.image && dn(a.id, a.dataUrl).then(() => {
    a.image = true;
    delete a.dataUrl;
    pe.setState({});
  }).catch(() => {
    a.image = false;
    ba();
  });
  s && dt();
} }));
window.__dsStore = pe;
const Xt = { bocha: { label: "博查 Bocha", baseUrl: "https://api.bochaai.com" }, tavily: { label: "Tavily", baseUrl: "https://api.tavily.com" } }, Qn = [{ value: "off", label: "无" }, { value: "low", label: "低" }, { value: "medium", label: "中" }, { value: "high", label: "高" }], Rs = [{ id: "minimal", name: "极简白", desc: "白底大留白 · 无边框", bg: "#FFFFFF", card: "#FAFAFA", text: "#111111", accent: "#111111", dark: false, bgDark: "#161616", cardDark: "#1F1F1F", textDark: "#F2F2F2" }, { id: "ink", name: "水墨黑", desc: "深色高对比 · 1px 描边", bg: "#0A0A0B", card: "#151517", text: "#F5F5F7", accent: "#F5F5F7", dark: true, bgDark: "#0A0A0B", cardDark: "#151517", textDark: "#F5F5F7" }], Ps = [{ id: "ink", name: "水墨黑", light: "rgb(41,41,45)", bubble: "rgb(240,240,242)", dark: "rgb(228,228,235)" }], Ds = { search: { provider: "bocha", baseUrl: "https://api.bochaai.com", apiKey: "", maxResults: 5 }, baseUrl: "https://api.deepseek.com", apiKey: "", model: "deepseek-chat", profiles: [{ id: "default", name: "默认", baseUrl: "https://api.deepseek.com", apiKey: "", model: "deepseek-chat", thinking: true, apiKind: "chat" }], activeProfileId: "default", systemPrompt: "", temperature: 0.7, maxTokens: 32768, scheme: "ink", stream: true, thinkingLevel: "off", webSearch: false, theme: "auto", lang: "zh", newChatOnLaunch: true, enterToSend: true, autoTitle: true, streamSendMode: "off", pasteToTxt: 800, apiKind: "chat", loaderState: "working", loaderSize: 32, loaderSpeed: 1, styleId: "minimal", glass: true, textScale: 1, density: "normal" }, wa = () => Math.random().toString(36).slice(2, 10), qn = (n, s) => {
  const t = n.find((r) => r.id === s) ?? n[0];
  return t ? { activeProfileId: t.id, baseUrl: t.baseUrl, apiKey: t.apiKey, model: t.model, apiKind: t.apiKind ?? "chat" } : {};
}, ke = mn()(Rn((n) => ({ settings: Ds, update: (s) => n((t) => ({ settings: { ...t.settings, ...s } })), addProfile: () => n((s) => {
  const t = s.settings, r = t.profiles.find((o) => o.id === t.activeProfileId) ?? t.profiles[0], a = { id: wa(), name: `配置 ${t.profiles.length + 1}`, baseUrl: t.baseUrl, apiKey: t.apiKey, model: t.model, thinking: (r == null ? void 0 : r.thinking) ?? true, apiKind: (r == null ? void 0 : r.apiKind) ?? "chat" }, i = [...t.profiles, a];
  return { settings: { ...t, profiles: i, ...qn(i, a.id) } };
}), updateProfile: (s, t) => n((r) => {
  const a = r.settings, i = s === a.activeProfileId, o = a.profiles.map((u) => u.id === s ? { ...u, ...t } : u), c = i ? { ...a, baseUrl: t.baseUrl ?? a.baseUrl, apiKey: t.apiKey ?? a.apiKey, model: t.model ?? a.model } : a;
  if (i) {
    const u = o.find((m) => m.id === s);
    return { settings: { ...c, profiles: o, baseUrl: u.baseUrl, apiKey: u.apiKey, model: u.model, apiKind: u.apiKind ?? "chat" } };
  }
  return { settings: { ...a, profiles: o } };
}), removeProfile: (s) => n((t) => {
  const r = t.settings;
  if (r.profiles.length <= 1) return {};
  const a = r.profiles.filter((i) => i.id !== s);
  return s === r.activeProfileId ? { settings: { ...r, profiles: a, ...qn(a, a[0].id) } } : { settings: { ...r, profiles: a } };
}), setActiveProfile: (s) => n((t) => {
  const r = t.settings;
  return { settings: { ...r, ...qn(r.profiles, s) } };
}), reset: () => n({ settings: Ds }) }), { name: "deepseek-settings", merge: (n, s) => {
  if (!(n != null && n.settings)) return s;
  const t = n.settings, r = Array.isArray(t.profiles) && t.profiles.length > 0, a = (u) => ({ thinking: true, apiKind: "chat", ...u }), i = r ? t.profiles.map(a) : [a({ id: "default", name: "默认", baseUrl: t.baseUrl || "https://api.deepseek.com", apiKey: t.apiKey || "", model: t.model || "deepseek-chat" })], o = r && t.activeProfileId ? t.activeProfileId : i[0].id, c = i.find((u) => u.id === o) ?? i[0];
  return { ...s, settings: { ...s.settings, ...t, profiles: i, activeProfileId: c.id, baseUrl: c.baseUrl, apiKey: c.apiKey, model: c.model, apiKind: c.apiKind ?? "chat", scheme: "ink", maxTokens: t.maxTokens === 4096 ? 32768 : t.maxTokens || 32768, pasteToTxt: typeof t.pasteToTxt == "number" ? t.pasteToTxt : 800, styleId: typeof t.styleId == "string" && ["minimal", "ink"].includes(t.styleId) ? t.styleId : "minimal", textScale: [1, 1.08, 1.16, 1.3].includes(t.textScale) ? t.textScale : 1, density: ["compact", "normal", "roomy"].includes(t.density) ? t.density : "normal" } };
} })), Ie = () => window;
function Yt() {
  return !!Ie().DshNative;
}
const ot = /* @__PURE__ */ new Map();
let Na = 0;
function Ma() {
  Ie().__dshModelsInstalled || (Ie().__dshModelsInstalled = true, Ie().__models = { done: (n, s) => {
    const t = ot.get(n);
    if (t) {
      ot.delete(n);
      try {
        const r = JSON.parse(s), a = (r.data || r.models || []).map((i) => typeof i == "string" ? i : i == null ? void 0 : i.id).filter(Boolean);
        t.resolve(a);
      } catch {
        t.reject(new Error("接口返回了无法解析的内容"));
      }
    }
  }, fail: (n, s) => {
    const t = ot.get(n);
    t && (ot.delete(n), t.reject(new Error(s || "连接失败")));
  } });
}
function Sa(n, s) {
  Ma();
  const t = ++Na;
  return new Promise((r, a) => {
    const i = setTimeout(() => {
      ot.has(t) && (ot.delete(t), a(new Error("获取模型列表超时（40 秒没有响应）")));
    }, 4e4);
    ot.set(t, { resolve: (o) => {
      clearTimeout(i), r(o);
    }, reject: (o) => {
      clearTimeout(i), a(o);
    } });
    try {
      Ie().DshNative.getModels(n, s, t);
    } catch (o) {
      ot.delete(t), clearTimeout(i), a(o instanceof Error ? o : new Error(String(o)));
    }
  });
}
const St = /* @__PURE__ */ new Map();
let ka = 0;
function Ca() {
  Ie().__dshHttpInstalled || (Ie().__dshHttpInstalled = true, Ie().__http = { done: (n, s, t) => {
    const r = St.get(n);
    if (r) if (St.delete(n), clearTimeout(r.timer), s >= 200 && s < 300) r.resolve(t || "");
    else {
      const a = (t || "").slice(0, 160);
      r.reject(new Error(`接口返回 ${s}${a ? "：" + a : ""}`));
    }
  }, fail: (n, s) => {
    const t = St.get(n);
    t && (St.delete(n), clearTimeout(t.timer), t.reject(new Error(s || "连接失败")));
  } });
}
function Ea(n, s, t, r = 45e3, signal) {
  var o;
  Ca();
  const a = (o = Ie().DshNative) == null ? void 0 : o.httpPost;
  if (typeof a != "function") return Promise.reject(new Error("当前 APP 版本不支持后台请求"));
  const i = ++ka;
  return new Promise((c, u) => {
    const m = setTimeout(() => {
      Ie().DshNative.abortHttp?.(i), St.delete(i), u(new Error("搜索服务超时（45 秒没有响应）"));
    }, r);
    St.set(i, { resolve: c, reject: u, timer: m });
    signal?.addEventListener("abort", () => {
      if (!St.delete(i)) return;
      clearTimeout(m);
      Ie().DshNative.abortHttp?.(i);
      u(new DOMException("Stopped", "AbortError"));
    }, { once: true });
    try {
      a.call(Ie().DshNative, n, JSON.stringify(s), t, i);
    } catch (f) {
      St.delete(i), clearTimeout(m), u(f instanceof Error ? f : new Error(String(f)));
    }
  });
}
const Ia = 45e3, Je = /* @__PURE__ */ new Map();
let Ta = Math.floor(Math.random() * 1e9);
function Ra() {
  Ie().__dshStreamInstalled || (Ie().__dshStreamInstalled = true, Ie().__stream = { chunk: (n, s) => {
    const t = Je.get(n);
    if (!(!t || t.stopped)) {
      mr(t);
      try {
        const r = atob(s), a = new Uint8Array(r.length);
        for (let i = 0; i < r.length; i++) a[i] = r.charCodeAt(i);
        (() => {
          let piece = t.decoder.decode(a, { stream: true });
          if ((t.buffer + piece).trimStart().startsWith("{")) t.buffer += piece;
          else Ls(t, piece);
        })();
      } catch {
      }
    }
  }, done: (n) => {
    var t;
    const s = Je.get(n);
    s && (Je.delete(n), !s.stopped && (Zn(s), s.buffer += s.decoder.decode(), finishStream(s), s.stopped ? void 0 : !s.gotContent ? s.onError(new Error("模型返回了空内容")) : s.truncated ? (t = s.onIncomplete) == null || t.call(s, "回复因长度限制被截断") : s.gotContent && !s.sawEnd ? (t = s.onIncomplete) == null || t.call(s, "连接被提前切断") : s.onDone()));
  }, fail: (n, s) => {
    const t = Je.get(n);
    t && (Je.delete(n), !t.stopped && (Zn(t), t.onError(new Error(s || "连接失败"))));
  } });
}
function Ls(n, s) {
  var r, a;
  n.buffer += s;
  let t;
  const err = (x2) => {
    Zn(n), n.stopped = true, n.onError && n.onError(new Error(x2));
  };
  for (; (t = n.buffer.indexOf("\n")) >= 0; ) {
    const i = n.buffer.slice(0, t).trim();
    if (n.buffer = n.buffer.slice(t + 1), !i.startsWith("data:")) continue;
    const o = i.slice(5).trim();
    if (o === "[DONE]") {
      n.sawEnd = true;
      continue;
    }
    if (o) try {
      const c = JSON.parse(o), u = c == null ? void 0 : c.type;
      if (u === "response.completed") {
        n.sawEnd = true;
        continue;
      }
      if (u === "response.incomplete") {
        n.sawEnd = true;
        const id = c.incomplete_details && c.incomplete_details.reason || c.response && c.response.incomplete_details && c.response.incomplete_details.reason;
        id === "length" && (n.truncated = true);
        continue;
      }
      if (u === "error" || u === "response.failed") {
        err(c.error && c.error.message || c.response && c.response.error && c.response.error.message || "服务端返回错误");
        continue;
      }
      if (u === "response.output_text.delta" && c.delta) {
        n.gotContent = true, n.onDelta(String(c.delta));
        continue;
      }
      if ((u === "response.reasoning_summary_text.delta" || u === "response.reasoning_text.delta" || u === "response.reasoning.delta") && c.delta) {
        n.gotContent = true, n.onReasoning && n.onReasoning(String(c.delta));
        continue;
      }
      if (c.error && !c.choices) {
        err(c.error.message || "服务端返回错误");
        continue;
      }
      const ch = c.choices == null ? void 0 : c.choices[0], m = (ch == null ? void 0 : ch.delta) || {};
      m.reasoning_content && (n.gotContent = true, n.onReasoning && n.onReasoning(String(m.reasoning_content))), m.content && (n.gotContent = true, n.onDelta(String(m.content)));
      const fr2 = ch == null ? void 0 : ch.finish_reason;
      fr2 && (n.sawEnd = true, fr2 === "length" && (n.truncated = true));
    } catch {
    }
  }
}
function mr(n) {
  if (!Ia) return;
  n.idleTimer && clearTimeout(n.idleTimer), n.idleTimer = setTimeout(() => {
    var t, r, a;
    if (n.stopped) return;
    n.stopped = true;
    let s = -1;
    if (Je.forEach((i, o) => {
      i === n && (Je.delete(o), s = o);
    }), n.idleTimer = null, s >= 0) try {
      (r = (t = Ie().DshNative).abortChat) == null || r.call(t, s);
    } catch {
    }
    navigator.vibrate && navigator.vibrate(12), (a = n.onIncomplete) == null || a.call(n, "超过 45 秒没有收到新内容");
  }, Ia);
}
function Zn(n) {
  n.idleTimer && clearTimeout(n.idleTimer), n.idleTimer = null;
}
function Pa(n) {
  mr(n);
}
function Da(n) {
  checkSignal(n.signal);
  Ra();
  const s = ++Ta, t = { ...n, buffer: "", stopped: false, sawEnd: false, gotContent: false, idleTimer: null, decoder: new TextDecoder("utf-8") };
  Je.set(s, t), Pa(t), n.signal.addEventListener("abort", () => {
    var r, a;
    t.stopped = true, Zn(t), Je.delete(s);
    try {
      (a = (r = Ie().DshNative).abortChat) == null || a.call(r, s);
    } catch {
    }
    try {
      n.onAbort && n.onAbort();
    } catch {
    }
  });
  try {
    Ie().DshNative.chatStream(n.url, n.apiKey, n.bodyStr, s);
  } catch (r) {
    Je.delete(s), Zn(t), n.onError(r instanceof Error ? r : new Error(String(r)));
  }
}
function La(n, s) {
  if (!Yt()) return false;
  try {
    return Ie().DshNative.shareText(String(n), String(s)), true;
  } catch {
    return false;
  }
}
function fr(n, s, t) {
  var a;
  if (!Yt()) return false;
  const r = (a = Ie().DshNative) == null ? void 0 : a.saveTextFile;
  if (typeof r != "function") return false;
  try {
    return r.call(Ie().DshNative, String(n), String(s), String(t)), true;
  } catch {
    return false;
  }
}
function As(n) {
  const s = window.DshNative;
  if (!s || typeof s.pickFiles != "function") return false;
  try {
    return s.pickFiles(n), true;
  } catch {
    return false;
  }
}
function Aa(n, s, t) {
  if (!Yt()) return false;
  const r = Ie().DshNative;
  if (!r || typeof r.saveDataUrl != "function") return false;
  try {
    let a = "";
    const i = new Uint8Array(t), o = 32768;
    for (let c = 0; c < i.length; c += o) a += String.fromCharCode.apply(null, Array.from(i.subarray(c, c + o)));
    return r.saveDataUrl("data:" + s + ";base64," + btoa(a), n), true;
  } catch {
    return false;
  }
}
function hs(n) {
  let s = n.trim().replace(/\/+$/, "");
  return s = s.replace(/\/chat\/completions$/i, "").replace(/\/responses$/i, ""), s;
}
function _a(n) {
  var a, i;
  const s = (i = (a = n == null ? void 0 : n.choices) == null ? void 0 : a[0]) == null ? void 0 : i.message;
  if (!s) return "";
  const t = s.content;
  if (typeof t == "string" && t.trim()) return t;
  if (Array.isArray(t)) {
    const o = t.map((c) => typeof c == "string" ? c : (c == null ? void 0 : c.text) ?? "").join("");
    if (o.trim()) return o;
  }
  const r = s.reasoning_content;
  return typeof r == "string" && r.trim() ? r : "";
}
function pr(n) {
  return n.quote ? `【引用 ${n.quote.role === "user" ? "我之前的提问" : "AI 的回复"}】${n.quote.excerpt}

` : "";
}
function za(n) {
  const s = [], t = [pr(n) + n.content];
  for (const a of n.attachments ?? []) if (a.dataUrl) {
    const i = t.join(`
`).trim();
    i && s.push({ type: "text", text: i }), t.length = 0, s.push({ type: "image_url", image_url: { url: a.dataUrl } });
  } else a.text !== void 0 ? t.push(`[附件 ${a.name}${a.truncated ? "（内容较长，已截取前 2 万字）" : ""}]
${a.text}`) : t.push(`[附件 ${a.name}（${(a.size / 1024).toFixed(0)}KB，二进制文件未上传内容）]`);
  const r = t.join(`
`);
  return s.length === 0 ? r : (r.trim() && s.push({ type: "text", text: r }), s);
}
function Oa(n) {
  const s = [], t = [pr(n) + n.content], r = n.role === "assistant" ? "output_text" : "input_text";
  for (const a of n.attachments ?? []) a.dataUrl ? (t.length && (s.push({ type: r, text: t.join(`
`) }), t.length = 0), s.push({ type: "input_image", image_url: a.dataUrl })) : a.text !== void 0 ? t.push(`[附件 ${a.name}${a.truncated ? "（内容较长，已截取前 2 万字）" : ""}]
${a.text}`) : t.push(`[附件 ${a.name}（${(a.size / 1024).toFixed(0)}KB，二进制文件未上传内容）]`);
  return t.length && s.push({ type: r, text: t.join(`
`) }), s;
}
async function Fa(n, s, signal) {
  var c, u;
  const t = Math.max(1, Math.min(10, n.maxResults || 5)), r = hs(n.baseUrl), a = async (m, f, p) => {
    const h = JSON.stringify(p);
    if (Yt()) try {
      return JSON.parse(await Ea(m, f, h, 45e3, signal));
    } catch (y) {
      if (!/不支持后台请求/.test(String((y == null ? void 0 : y.message) || ""))) throw y;
    }
    const v = await fetch(m, { method: "POST", headers: { "Content-Type": "application/json", ...f }, body: h, signal });
    if (!v.ok) throw new Error(`Search API ${v.status}`);
    return v.json();
  };
  if (n.provider === "tavily") return ((await a(`${r}/search`, {}, { api_key: n.apiKey, query: s, max_results: t, search_depth: "basic" })).results || []).slice(0, t).map((f) => ({ title: f.title || "", url: f.url || "", snippet: f.content || "" }));
  const i = await a(`${r}/v1/web-search`, { Authorization: `Bearer ${n.apiKey}` }, { query: s, count: t, summary: true });
  return (((u = (c = i == null ? void 0 : i.data) == null ? void 0 : c.webPages) == null ? void 0 : u.value) || []).slice(0, t).map((m) => ({ title: m.name || "", url: m.url || "", snippet: m.summary || m.snippet || "" }));
}
async function $a(n) {
  var t;
  let s = "";
  try {
    const r = await n.text();
    try {
      const a = JSON.parse(r);
      s = ((t = a == null ? void 0 : a.error) == null ? void 0 : t.message) || (a == null ? void 0 : a.message) || "";
    } catch {
      s = r.slice(0, 120);
    }
  } catch {
  }
  return n.status === 401 || n.status === 403 ? `认证失败（HTTP ${n.status}）${s ? "：" + s : "：API Key 不正确或没有权限"}` : n.status === 404 ? `接口不存在（HTTP 404）：Base URL 路径不对。填到域名即可（如 https://api.deepseek.com），缺 /v1 会自动补${s ? "；" + s : ""}` : n.status === 429 ? `请求太频繁或额度不足（HTTP 429）${s ? "：" + s : ""}` : `请求失败（HTTP ${n.status}）${s ? "：" + s : ""}`;
}
const jn = (n) => /\/v\d+([a-z0-9]*)?$/i.test(n);
async function Kn(n) {
  const s = hs(n.baseUrl);
  if (Yt()) return Sa(s, n.apiKey);
  const t = [`${s}/models`];
  jn(s) || t.push(`${s}/v1/models`);
  let r = null;
  for (const a of t) try {
    const i = await fetch(a, { headers: { Authorization: `Bearer ${n.apiKey}` } });
    if (i.ok) {
      const o = await i.json();
      return (o.data || o.models || []).map((c) => typeof c == "string" ? c : c.id).filter(Boolean);
    }
    if (r = new Error(await $a(i)), r.status = i.status, i.status === 404) continue;
    throw r;
  } catch (i) {
    if (i instanceof TypeError) {
      r = new Error("无法连接：网络不通，或服务端不允许跨域访问（CORS）");
      continue;
    }
    throw i;
  }
  throw r ?? new Error("连接失败：请检查 Base URL 和 API Key");
}
function Ua(n) {
  return /maximum context length|context length|context_length_exceeded|too many tokens|reduce the length|prompt is too long/i.test(n);
}
async function wn(n, s, t, r) {
  if (window.__dsBrFilter) try {
    s = window.__dsBrFilter(s) || s;
  } catch (e2) {
  }
  var q, E, H, O, G, J, V, X, re, ce, Z, ee, ae, ie, le, xe, oe, ue, je, ve, we, fe, Ne, Pe, j;
  const a = hs(n.baseUrl), i = n.apiKind === "responses", o = i ? `${a}/responses` : `${a}/chat/completions`, c = `${jn(a) ? a : a + "/v1"}/${i ? "responses" : "chat/completions"}`;
  s = await ga(s);
  checkSignal(r);
  const u = s.map((S) => ({ role: S.role, content: za(S) })), m = s.map((S) => ({ role: S.role, content: Oa(S) }));
  if (n.systemPrompt && u.unshift({ role: "system", content: n.systemPrompt }), !(n.systemPrompt || "").includes("简短标题") && u.unshift({ role: "system", content: "只有当用户明确要求把内容导出或下载成文件（例如「导出成 Excel」「给我一个 PDF」「下载这份表格」「生成 Excel 文件」）时，才使用 ```excel 或 ```pdf 代码块：```excel 里放 CSV（逗号分隔，第一行表头；多个工作表用单独一行 # 表名 分隔），```pdf 里放 Markdown 正文。其它情况一律不要使用这两种代码块——直接在回复里用普通 Markdown 表格和正文呈现，界面会正常渲染表格；也不要声称无法发送文件。用户要文件时不要输出 data: 链接。代码块里只放最终成品内容本身：绝对不要写思考过程、计划、旁白、自我说明，也不要出现“让我先…”“我应该…”“用户需要…”这类话；不要解释你在做什么，第一行就直接是文档标题或表头。长文档一律分节写：每节一个二级标题，每节不超过 1200 字，节与节之间空一行；不要写大段前言和总结套话。" }), n.webSearch && n.search.apiKey) {
    const S = [...s].reverse().find((l) => l.role === "user");
    if (S) try {
      const l = await Fa(n.search, S.content, r);
      if (l.length > 0) {
        const k = `以下是针对用户问题的联网搜索结果，请结合这些信息回答（不要编造来源）：
` + l.map((d, N) => `${N + 1}. ${d.title}
   ${d.url}
   ${d.snippet}`).join(`
`);
        u.push({ role: "system", content: k }), m.push({ role: "system", content: [{ type: "input_text", text: k }] });
      }
    } catch (l) {
      checkSignal(r);
      Re(`联网搜索失败：${(l == null ? void 0 : l.message) || "未知错误"}（本次按无检索回答）`, "error");
    }
  }
  checkSignal(r);
  const f = n.thinkingLevel !== "off";
  let p = n.model;
  f && p === "deepseek-chat" && (p = "deepseek-reasoner");
  const h = i ? { model: p, instructions: n.systemPrompt || void 0, input: m, temperature: n.temperature, max_output_tokens: n.maxTokens, stream: n.stream } : { model: p, messages: u, temperature: n.temperature, max_tokens: n.maxTokens, stream: n.stream };
  f && p !== "deepseek-reasoner" && (i ? h.reasoning = { effort: n.thinkingLevel } : h.reasoning_effort = n.thinkingLevel), n.webSearch && !i && (h.enable_search = true);
  const v = JSON.stringify(h), y = new AbortController(), L = () => y.abort();
  r.aborted && y.abort(), r.addEventListener("abort", L);
  const b = y.signal, I = 6e4;
  let $ = null, C = false;
  const A = () => {
    $ && clearTimeout($), $ = setTimeout(() => {
      C = true, y.abort();
    }, I);
  }, z = () => {
    $ && (clearTimeout($), $ = null);
  }, B = (S) => fetch(S, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${n.apiKey}` }, body: v, signal: b }), _ = async (S) => {
    A();
    try {
      return await B(S);
    } finally {
      z();
    }
  };
  let D = "";
  if (Yt()) {
    const S = c;
    await new Promise((l, k) => {
      let d = false;
      Da({ url: S, apiKey: n.apiKey, bodyStr: JSON.stringify(h), onDelta: (N) => {
        var w;
        D += N, (w = t.onDelta) == null || w.call(t, N);
      }, onReasoning: (N) => {
        var w;
        return (w = t.onReasoning) == null ? void 0 : w.call(t, N);
      }, onDone: () => {
        var N;
        d = true, (N = t.onDone) == null || N.call(t, D), l();
      }, onIncomplete: (N) => {
        var w;
        d || (d = true, (w = t.onIncomplete) == null || w.call(t, D, N), l());
      }, onError: (N) => {
        var w;
        d || (d = true, (w = t.onError) == null || w.call(t, N), k(N));
      }, onAbort: () => {
        if (!d) {
          d = true;
          const N = new Error("aborted");
          N.name = "AbortError";
          k(N);
        }
      }, signal: r });
    }).catch((l) => {
      throw l;
    }), r.removeEventListener("abort", L);
    return;
  }
  try {
    let S;
    try {
      S = await _(o), S.status === 404 && !jn(a) && (S = await _(c));
    } catch (Y) {
      throw C ? new Error("请求超时：60 秒没有收到服务端响应，请检查网络或 API 地址") : Y;
    }
    if (!S.ok) {
      const Y = await S.text().catch(() => S.statusText);
      let ge = Y;
      try {
        const he = JSON.parse(Y);
        ge = ((q = he == null ? void 0 : he.error) == null ? void 0 : q.message) || (he == null ? void 0 : he.message) || Y;
      } catch {
      }
      throw new Error(`API Error ${S.status}: ${ge}`);
    }
    const l = (S.headers.get("content-type") || "").toLowerCase(), k = l.includes("application/json") && !l.includes("event-stream");
    if (!n.stream || k) {
      const Y = await S.json(), ge = i ? (Y.output ?? []).filter((he) => (he == null ? void 0 : he.type) === "message").flatMap((he) => (he.content ?? []).filter((Ze) => (Ze == null ? void 0 : Ze.type) === "output_text")).map((he) => he.text ?? "").join("") : _a(Y);
      if (!ge) {
        const he = (H = (E = Y == null ? void 0 : Y.choices) == null ? void 0 : E[0]) != null && H.finish_reason ? `模型没有返回正文（finish_reason=${Y.choices[0].finish_reason}）` : "模型返回了空内容";
        throw new Error(he);
      }
      (O = t.onDelta) == null || O.call(t, ge), (G = t.onDone) == null || G.call(t, ge);
      return;
    }
    const d = (J = S.body) == null ? void 0 : J.getReader();
    if (!d) throw new Error("No response body");
    const N = new TextDecoder();
    let w = "", F = false, se = false, K = false, T = null;
    const U = () => {
      T && (clearTimeout(T), T = null);
    }, Q = () => {
      U(), T = setTimeout(() => {
        K = true;
        try {
          d.cancel();
        } catch {
        }
      }, 45e3);
    };
    Q();
    try {
      for (; ; ) {
        let Y;
        try {
          Y = await d.read();
        } catch (Lt) {
          if (b.aborted || K) break;
          throw Lt;
        }
        const { done: ge, value: he } = Y;
        if (ge) break;
        Q(), w += N.decode(he, { stream: true });
        const Ze = w.split(`
`);
        w = Ze.pop() || "";
        for (const Lt of Ze) {
          const Ue = Lt.trim();
          if (!Ue || !Ue.startsWith("data:")) continue;
          const At = Ue.slice(5).trim();
          if (At === "[DONE]") {
            if (F = true, U(), se && t.onIncomplete) {
              t.onIncomplete(D, "回复达到单次长度上限");
              return;
            }
            (V = t.onDone) == null || V.call(t, D);
            return;
          }
          let Se;
          try {
            Se = JSON.parse(At);
          } catch {
            continue;
          }
          if (i) {
            const _e = Se == null ? void 0 : Se.type;
            if (_e === "response.output_text.delta" && typeof Se.delta == "string") D += Se.delta, (X = t.onDelta) == null || X.call(t, Se.delta);
            else if ((_e === "response.reasoning_summary_text.delta" || _e === "response.reasoning_text.delta") && typeof Se.delta == "string") (re = t.onReasoning) == null || re.call(t, Se.delta);
            else {
              if (_e === "error" || _e === "response.error" || _e === "response.failed") throw new Error((Se == null ? void 0 : Se.message) || ((Z = (ce = Se == null ? void 0 : Se.response) == null ? void 0 : ce.error) == null ? void 0 : Z.message) || "Responses API 请求失败");
              if (_e === "response.completed" || _e === "response.incomplete") {
                F = true, U();
                const fn = (ae = (ee = Se == null ? void 0 : Se.response) == null ? void 0 : ee.incomplete_details) == null ? void 0 : ae.reason;
                if (_e === "response.incomplete" && t.onIncomplete) {
                  t.onIncomplete(D, fn === "max_output_tokens" ? "回复达到单次长度上限" : "回复被服务端中断");
                  return;
                }
                (ie = t.onDone) == null || ie.call(t, D);
                return;
              }
            }
            continue;
          }
          const qe = (xe = (le = Se.choices) == null ? void 0 : le[0]) == null ? void 0 : xe.delta;
          qe != null && qe.reasoning_content && ((oe = t.onReasoning) == null || oe.call(t, qe.reasoning_content)), qe != null && qe.content && (D += qe.content, (ue = t.onDelta) == null || ue.call(t, qe.content)), ((ve = (je = Se.choices) == null ? void 0 : je[0]) == null ? void 0 : ve.finish_reason) === "length" && (se = true);
        }
      }
      if (U(), b.aborted || K) {
        K && ((we = t.onIncomplete) == null || we.call(t, D, "超过 45 秒没有收到新内容"));
        return;
      }
      F ? (fe = t.onDone) == null || fe.call(t, D) : t.onIncomplete ? t.onIncomplete(D, K ? "超过 45 秒没有收到新内容" : "连接被提前切断") : (Ne = t.onDone) == null || Ne.call(t, D);
    } finally {
      U();
      try {
        await d.cancel();
      } catch {
      }
      try {
        d.releaseLock();
      } catch {
      }
    }
  } catch (S) {
    if ((S == null ? void 0 : S.name) === "AbortError" || b.aborted) return;
    throw S instanceof TypeError ? ((Pe = t.onError) == null || Pe.call(t, new Error("无法连接（网络错误或服务端不允许跨域 CORS）：" + S.message)), S) : ((j = t.onError) == null || j.call(t, S), S);
  } finally {
    r.removeEventListener("abort", L), z();
  }
}
var Kt = lr();
const ye = (n = 16) => ({ width: n, height: n, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }), qa = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M2 4h12M2 8h12M2 12h12" }) }), jt = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M8 3v10M3 8h10" }) }), gr = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("circle", { cx: "8", cy: "8", r: "2.2" }), e.jsx("path", { d: "M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1" })] }), Ka = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M8 13V3M4 7l4-4 4 4" }) }), Ba = ({ size: n, className: s }) => e.jsx("svg", { width: n, height: n, viewBox: "0 0 16 16", fill: "currentColor", className: s, children: e.jsx("rect", { x: "4", y: "4", width: "8", height: "8", rx: "1.5" }) }), Bn = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("rect", { x: "5.5", y: "5.5", width: "8", height: "8", rx: "1.5" }), e.jsx("path", { d: "M10.5 3.5h-7a1 1 0 0 0-1 1v7" })] }), ct = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M3 8.5l3.5 3.5L13 5" }) }), tn = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M11.5 2.5l2 2L6 12l-2.8.8L4 10z" }) }), nn = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5M6.7 7v3.5M9.3 7v3.5" }) }), Ha = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M13 8a5 5 0 1 1-1.5-3.5M13 2.5V5h-2.5" }) }), Xe = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M4 4l8 8M12 4l-8 8" }) }), xr = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("circle", { cx: "7", cy: "7", r: "4.5" }), e.jsx("path", { d: "M10.5 10.5L14 14" })] }), Ge = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M6 3.5L10.5 8L6 12.5" }) }), vr = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("rect", { x: "2", y: "2.5", width: "12", height: "4.5", rx: "1.2" }), e.jsx("rect", { x: "2", y: "9", width: "12", height: "4.5", rx: "1.2" }), e.jsx("path", { d: "M4.5 4.75h0.01M4.5 11.25h0.01" })] }), Wa = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("path", { d: "M3 4.5h10M3 8h10M3 11.5h10" }), e.jsx("circle", { cx: "6", cy: "4.5", r: "1.4", fill: "var(--bg-base)" }), e.jsx("circle", { cx: "10", cy: "8", r: "1.4", fill: "var(--bg-base)" }), e.jsx("circle", { cx: "5", cy: "11.5", r: "1.4", fill: "var(--bg-base)" })] }), Va = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("circle", { cx: "8", cy: "8", r: "6" }), e.jsx("circle", { cx: "5.8", cy: "6.5", r: "0.8", fill: "currentColor", stroke: "none" }), e.jsx("circle", { cx: "10.2", cy: "6.5", r: "0.8", fill: "currentColor", stroke: "none" }), e.jsx("circle", { cx: "8", cy: "10.5", r: "0.8", fill: "currentColor", stroke: "none" })] }), Ya = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("ellipse", { cx: "8", cy: "3.5", rx: "5.5", ry: "2" }), e.jsx("path", { d: "M2.5 3.5v9c0 1.1 2.5 2 5.5 2s5.5-0.9 5.5-2v-9" }), e.jsx("path", { d: "M2.5 8c0 1.1 2.5 2 5.5 2s5.5-0.9 5.5-2" })] }), Ga = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M8.5 1.5L3.5 9h3.5l-1 5.5 5.5-7.5H8l1.5-5.5z" }) }), br = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M8 1.5L9.6 6.4L14.5 8L9.6 9.6L8 14.5L6.4 9.6L1.5 8L6.4 6.4Z" }) }), yr = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("circle", { cx: "8", cy: "8", r: "5.5" }), e.jsx("path", { d: "M2.5 8h11" }), e.jsx("path", { d: "M8 2.5c1.8 1.6 2.7 3.4 2.7 5.5S9.8 11.9 8 13.5c-1.8-1.6-2.7-3.4-2.7-5.5S6.2 4.1 8 2.5z" })] }), En = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("path", { d: "M9 1.8H4.2c-.7 0-1.2.5-1.2 1.2v10c0 .7.5 1.2 1.2 1.2h7.6c.7 0 1.2-.5 1.2-1.2V5.6L9 1.8z" }), e.jsx("path", { d: "M9 1.8v3.6h3.8" }), e.jsx("path", { d: "M5.5 9h5M5.5 11.3h3.5" })] });
function _s({ size: n = 16, className: s }) {
  return e.jsxs("svg", { width: n, height: n, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: s, children: [e.jsx("circle", { cx: "4", cy: "3.5", r: "1.8" }), e.jsx("circle", { cx: "4", cy: "12.5", r: "1.8" }), e.jsx("circle", { cx: "12", cy: "6.5", r: "1.8" }), e.jsx("path", { d: "M4 5.3v5.4" }), e.jsx("path", { d: "M12 8.3c0 2.5-3.2 2.2-6 3.2" })] });
}
const sn = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M8 1.5v8.5M8 10L4.8 6.8M8 10l3.2-3.2M2 11.5v1.8a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7v-1.8" }) }), Ja = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M8 10V1.5M8 1.5L4.8 4.7M8 1.5l3.2 3.2M2 11.5v1.8a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7v-1.8" }) }), Xa = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M3 5l3.5 3L3 11M8.5 5l3.5 3-3.5 3" }) }), Qa = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("rect", { x: "2", y: "2.5", width: "12", height: "11", rx: "2" }), e.jsx("circle", { cx: "5.8", cy: "6.2", r: "1.1" }), e.jsx("path", { d: "M2.5 11.5l3.2-3 2.3 2.2 2.5-2.6 3 3" })] }), Ft = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M2 4.5c0-.8.7-1.5 1.5-1.5h2.6l1.4 1.6h4.9c.9 0 1.6.7 1.6 1.5v5.4c0 .8-.7 1.5-1.5 1.5h-9C2.7 13 2 12.3 2 11.5v-7z" }) }), Nn = ({ size: n, className: s }) => e.jsx("svg", { ...ye(n), className: s, children: e.jsx("path", { d: "M4.5 3.5h5c1.1 0 2 .9 2 2v3c0 1.1-.9 2-2 2H6.2L4 13V5.5c0-1.1.9-2 2-2h-1.5z", transform: "translate(-1 0)" }) }), Za = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("rect", { x: "2.5", y: "2.5", width: "11", height: "11", rx: "2" }), e.jsx("path", { d: "M5.5 8.2l1.8 1.8 3.4-3.8" })] }), zs = ({ size: n, className: s }) => e.jsxs("svg", { ...ye(n), className: s, children: [e.jsx("path", { d: "M8 2v4.2M5.5 6.2h5M8 6.2V14" }), e.jsx("path", { d: "M5.5 6.2c0 1.2 1.1 2.3 2.5 2.3s2.5-1.1 2.5-2.3" })] }), Os = ({ size: n, className: s }) => e.jsxs("svg", { width: n, height: n, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", className: s, children: [e.jsx("path", { d: "M12 3v12" }), e.jsx("path", { d: "M8 7l4-4 4 4" }), e.jsx("path", { d: "M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" })] }), ei = ({ size: n, className: s }) => e.jsxs("svg", { width: n ?? 16, height: n ?? 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", className: s, "aria-hidden": true, children: [e.jsx("path", { d: "M4 20V10" }), e.jsx("path", { d: "M10 20V4" }), e.jsx("path", { d: "M16 20v-7" }), e.jsx("path", { d: "M22 20H2" })] }), ti = [[10.5, 3.5, 0.169], [11.5, 3.5, 0.179], [12.5, 3.5, 0.169], [16.5, 3.5, 0.188], [3.5, 4.5, 0.159], [4.5, 4.5, 0.18], [5.5, 4.5, 0.192], [6.5, 4.5, 0.198], [7.5, 4.5, 0.198], [8.5, 4.5, 0.194], [9.5, 4.5, 0.198], [10.5, 4.5, 0.2], [11.5, 4.5, 0.198], [16.5, 4.5, 0.2], [17.5, 4.5, 0.187], [18.5, 4.5, 0.159], [23.5, 4.5, 0.171], [2.5, 5.5, 0.17], [3.5, 5.5, 0.199], [4.5, 5.5, 0.2], [5.5, 5.5, 0.2], [6.5, 5.5, 0.2], [7.5, 5.5, 0.2], [8.5, 5.5, 0.2], [9.5, 5.5, 0.2], [10.5, 5.5, 0.2], [11.5, 5.5, 0.199], [12.5, 5.5, 0.159], [16.5, 5.5, 0.2], [17.5, 5.5, 0.2], [18.5, 5.5, 0.199], [19.5, 5.5, 0.16], [20.5, 5.5, 0.165], [21.5, 5.5, 0.177], [22.5, 5.5, 0.189], [23.5, 5.5, 0.192], [1.5, 6.5, 0.166], [2.5, 6.5, 0.2], [3.5, 6.5, 0.2], [4.5, 6.5, 0.2], [5.5, 6.5, 0.2], [6.5, 6.5, 0.2], [7.5, 6.5, 0.2], [8.5, 6.5, 0.2], [9.5, 6.5, 0.2], [10.5, 6.5, 0.2], [11.5, 6.5, 0.2], [12.5, 6.5, 0.198], [13.5, 6.5, 0.167], [16.5, 6.5, 0.194], [17.5, 6.5, 0.2], [18.5, 6.5, 0.2], [19.5, 6.5, 0.195], [20.5, 6.5, 0.2], [21.5, 6.5, 0.2], [22.5, 6.5, 0.2], [23.5, 6.5, 0.18], [1.5, 7.5, 0.196], [2.5, 7.5, 0.2], [3.5, 7.5, 0.2], [4.5, 7.5, 0.2], [5.5, 7.5, 0.2], [6.5, 7.5, 0.2], [7.5, 7.5, 0.2], [8.5, 7.5, 0.2], [9.5, 7.5, 0.2], [10.5, 7.5, 0.2], [11.5, 7.5, 0.2], [12.5, 7.5, 0.2], [13.5, 7.5, 0.2], [14.5, 7.5, 0.169], [16.5, 7.5, 0.169], [17.5, 7.5, 0.2], [18.5, 7.5, 0.2], [19.5, 7.5, 0.2], [20.5, 7.5, 0.2], [21.5, 7.5, 0.2], [22.5, 7.5, 0.197], [23.5, 7.5, 0.157], [0.5, 8.5, 0.173], [1.5, 8.5, 0.2], [2.5, 8.5, 0.2], [3.5, 8.5, 0.2], [4.5, 8.5, 0.2], [5.5, 8.5, 0.2], [6.5, 8.5, 0.2], [7.5, 8.5, 0.2], [8.5, 8.5, 0.2], [9.5, 8.5, 0.2], [10.5, 8.5, 0.2], [11.5, 8.5, 0.2], [12.5, 8.5, 0.2], [13.5, 8.5, 0.2], [14.5, 8.5, 0.199], [15.5, 8.5, 0.168], [17.5, 8.5, 0.17], [18.5, 8.5, 0.2], [19.5, 8.5, 0.2], [20.5, 8.5, 0.2], [21.5, 8.5, 0.19], [22.5, 8.5, 0.16], [0.5, 9.5, 0.188], [1.5, 9.5, 0.192], [2.5, 9.5, 0.171], [3.5, 9.5, 0.171], [4.5, 9.5, 0.181], [5.5, 9.5, 0.195], [6.5, 9.5, 0.2], [7.5, 9.5, 0.2], [8.5, 9.5, 0.2], [9.5, 9.5, 0.2], [10.5, 9.5, 0.2], [11.5, 9.5, 0.2], [12.5, 9.5, 0.2], [13.5, 9.5, 0.2], [14.5, 9.5, 0.2], [15.5, 9.5, 0.2], [16.5, 9.5, 0.176], [17.5, 9.5, 0.167], [18.5, 9.5, 0.2], [19.5, 9.5, 0.2], [20.5, 9.5, 0.159], [0.5, 10.5, 0.196], [1.5, 10.5, 0.181], [6.5, 10.5, 0.167], [7.5, 10.5, 0.194], [8.5, 10.5, 0.2], [9.5, 10.5, 0.2], [10.5, 10.5, 0.2], [11.5, 10.5, 0.2], [12.5, 10.5, 0.182], [13.5, 10.5, 0.16], [14.5, 10.5, 0.188], [15.5, 10.5, 0.2], [16.5, 10.5, 0.2], [17.5, 10.5, 0.2], [18.5, 10.5, 0.2], [19.5, 10.5, 0.199], [0.5, 11.5, 0.198], [1.5, 11.5, 0.188], [8.5, 11.5, 0.185], [9.5, 11.5, 0.2], [10.5, 11.5, 0.2], [11.5, 11.5, 0.2], [12.5, 11.5, 0.188], [13.5, 11.5, 0.18], [15.5, 11.5, 0.193], [16.5, 11.5, 0.2], [17.5, 11.5, 0.2], [18.5, 11.5, 0.2], [19.5, 11.5, 0.193], [0.5, 12.5, 0.194], [1.5, 12.5, 0.198], [9.5, 12.5, 0.184], [10.5, 12.5, 0.2], [11.5, 12.5, 0.2], [12.5, 12.5, 0.2], [13.5, 12.5, 0.188], [15.5, 12.5, 0.165], [16.5, 12.5, 0.2], [17.5, 12.5, 0.2], [18.5, 12.5, 0.2], [19.5, 12.5, 0.18], [0.5, 13.5, 0.185], [1.5, 13.5, 0.2], [2.5, 13.5, 0.168], [10.5, 13.5, 0.191], [11.5, 13.5, 0.2], [12.5, 13.5, 0.2], [13.5, 13.5, 0.2], [14.5, 13.5, 0.186], [15.5, 13.5, 0.187], [16.5, 13.5, 0.2], [17.5, 13.5, 0.2], [18.5, 13.5, 0.2], [19.5, 13.5, 0.163], [0.5, 14.5, 0.171], [1.5, 14.5, 0.2], [2.5, 14.5, 0.191], [10.5, 14.5, 0.16], [11.5, 14.5, 0.199], [12.5, 14.5, 0.2], [13.5, 14.5, 0.2], [14.5, 14.5, 0.2], [15.5, 14.5, 0.2], [16.5, 14.5, 0.2], [17.5, 14.5, 0.2], [18.5, 14.5, 0.19], [1.5, 15.5, 0.196], [2.5, 15.5, 0.2], [3.5, 15.5, 0.173], [11.5, 15.5, 0.176], [12.5, 15.5, 0.2], [13.5, 15.5, 0.2], [14.5, 15.5, 0.2], [15.5, 15.5, 0.2], [16.5, 15.5, 0.2], [17.5, 15.5, 0.199], [18.5, 15.5, 0.16], [1.5, 16.5, 0.171], [2.5, 16.5, 0.2], [3.5, 16.5, 0.199], [4.5, 16.5, 0.167], [7.5, 16.5, 0.158], [8.5, 16.5, 0.195], [9.5, 16.5, 0.17], [12.5, 16.5, 0.188], [13.5, 16.5, 0.2], [14.5, 16.5, 0.2], [15.5, 16.5, 0.2], [16.5, 16.5, 0.199], [17.5, 16.5, 0.167], [2.5, 17.5, 0.185], [3.5, 17.5, 0.2], [4.5, 17.5, 0.199], [5.5, 17.5, 0.175], [8.5, 17.5, 0.191], [9.5, 17.5, 0.2], [10.5, 17.5, 0.183], [13.5, 17.5, 0.194], [14.5, 17.5, 0.2], [15.5, 17.5, 0.2], [16.5, 17.5, 0.193], [17.5, 17.5, 0.163], [3.5, 18.5, 0.186], [4.5, 18.5, 0.2], [5.5, 18.5, 0.2], [6.5, 18.5, 0.194], [7.5, 18.5, 0.185], [8.5, 18.5, 0.198], [9.5, 18.5, 0.2], [10.5, 18.5, 0.2], [11.5, 18.5, 0.19], [12.5, 18.5, 0.165], [13.5, 18.5, 0.162], [14.5, 18.5, 0.194], [15.5, 18.5, 0.2], [16.5, 18.5, 0.2], [17.5, 18.5, 0.2], [18.5, 18.5, 0.19], [4.5, 19.5, 0.175], [5.5, 19.5, 0.198], [6.5, 19.5, 0.2], [7.5, 19.5, 0.2], [8.5, 19.5, 0.2], [9.5, 19.5, 0.2], [10.5, 19.5, 0.2], [11.5, 19.5, 0.2], [12.5, 19.5, 0.2], [13.5, 19.5, 0.196], [14.5, 19.5, 0.167], [15.5, 19.5, 0.163], [16.5, 19.5, 0.171], [17.5, 19.5, 0.171], [18.5, 19.5, 0.161], [6.5, 20.5, 0.172], [7.5, 20.5, 0.186], [8.5, 20.5, 0.194], [9.5, 20.5, 0.196], [10.5, 20.5, 0.193], [11.5, 20.5, 0.186], [12.5, 20.5, 0.172]], ni = [[8.5, 2.5, 0.269], [12.5, 2.5, 0.273], [2.5, 3.5, 0.261], [3.5, 3.5, 0.292], [4.5, 3.5, 0.305], [5.5, 3.5, 0.308], [6.5, 3.5, 0.304], [7.5, 3.5, 0.31], [8.5, 3.5, 0.308], [12.5, 3.5, 0.309], [13.5, 3.5, 0.28], [17.5, 3.5, 0.273], [1.5, 4.5, 0.27], [2.5, 4.5, 0.31], [3.5, 4.5, 0.31], [4.5, 4.5, 0.31], [5.5, 4.5, 0.31], [6.5, 4.5, 0.31], [7.5, 4.5, 0.31], [8.5, 4.5, 0.31], [9.5, 4.5, 0.278], [12.5, 4.5, 0.308], [13.5, 4.5, 0.31], [14.5, 4.5, 0.289], [15.5, 4.5, 0.297], [16.5, 4.5, 0.307], [17.5, 4.5, 0.296], [1.5, 5.5, 0.309], [2.5, 5.5, 0.31], [3.5, 5.5, 0.31], [4.5, 5.5, 0.31], [5.5, 5.5, 0.31], [6.5, 5.5, 0.31], [7.5, 5.5, 0.31], [8.5, 5.5, 0.31], [9.5, 5.5, 0.31], [10.5, 5.5, 0.284], [12.5, 5.5, 0.282], [13.5, 5.5, 0.31], [14.5, 5.5, 0.31], [15.5, 5.5, 0.31], [16.5, 5.5, 0.31], [17.5, 5.5, 0.268], [0.5, 6.5, 0.285], [1.5, 6.5, 0.31], [2.5, 6.5, 0.31], [3.5, 6.5, 0.31], [4.5, 6.5, 0.31], [5.5, 6.5, 0.31], [6.5, 6.5, 0.31], [7.5, 6.5, 0.31], [8.5, 6.5, 0.31], [9.5, 6.5, 0.31], [10.5, 6.5, 0.31], [11.5, 6.5, 0.284], [13.5, 6.5, 0.293], [14.5, 6.5, 0.31], [15.5, 6.5, 0.296], [16.5, 6.5, 0.267], [0.5, 7.5, 0.303], [1.5, 7.5, 0.261], [4.5, 7.5, 0.282], [5.5, 7.5, 0.308], [6.5, 7.5, 0.31], [7.5, 7.5, 0.31], [8.5, 7.5, 0.31], [9.5, 7.5, 0.292], [10.5, 7.5, 0.296], [11.5, 7.5, 0.31], [12.5, 7.5, 0.297], [13.5, 7.5, 0.303], [14.5, 7.5, 0.31], [0.5, 8.5, 0.308], [1.5, 8.5, 0.261], [6.5, 8.5, 0.298], [7.5, 8.5, 0.31], [8.5, 8.5, 0.31], [9.5, 8.5, 0.292], [11.5, 8.5, 0.293], [12.5, 8.5, 0.31], [13.5, 8.5, 0.31], [14.5, 8.5, 0.304], [0.5, 9.5, 0.302], [1.5, 9.5, 0.278], [7.5, 9.5, 0.299], [8.5, 9.5, 0.31], [9.5, 9.5, 0.31], [10.5, 9.5, 0.269], [12.5, 9.5, 0.31], [13.5, 9.5, 0.31], [14.5, 9.5, 0.286], [0.5, 10.5, 0.287], [1.5, 10.5, 0.303], [8.5, 10.5, 0.308], [9.5, 10.5, 0.31], [10.5, 10.5, 0.31], [11.5, 10.5, 0.308], [12.5, 10.5, 0.31], [13.5, 10.5, 0.31], [14.5, 10.5, 0.26], [0.5, 11.5, 0.261], [1.5, 11.5, 0.31], [2.5, 11.5, 0.276], [8.5, 11.5, 0.273], [9.5, 11.5, 0.31], [10.5, 11.5, 0.31], [11.5, 11.5, 0.31], [12.5, 11.5, 0.31], [13.5, 11.5, 0.289], [1.5, 12.5, 0.29], [2.5, 12.5, 0.309], [3.5, 12.5, 0.267], [6.5, 12.5, 0.301], [7.5, 12.5, 0.261], [9.5, 12.5, 0.291], [10.5, 12.5, 0.31], [11.5, 12.5, 0.31], [12.5, 12.5, 0.297], [2.5, 13.5, 0.3], [3.5, 13.5, 0.31], [4.5, 13.5, 0.285], [5.5, 13.5, 0.261], [6.5, 13.5, 0.302], [7.5, 13.5, 0.31], [8.5, 13.5, 0.275], [10.5, 13.5, 0.294], [11.5, 13.5, 0.31], [12.5, 13.5, 0.306], [13.5, 13.5, 0.279], [3.5, 14.5, 0.289], [4.5, 14.5, 0.31], [5.5, 14.5, 0.31], [6.5, 14.5, 0.31], [7.5, 14.5, 0.31], [8.5, 14.5, 0.31], [9.5, 14.5, 0.305], [10.5, 14.5, 0.283], [11.5, 14.5, 0.269], [12.5, 14.5, 0.28], [13.5, 14.5, 0.275], [5.5, 15.5, 0.275], [6.5, 15.5, 0.286], [7.5, 15.5, 0.287], [8.5, 15.5, 0.279]], si = [[4.5, 1.5, 0.32], [1.5, 2.5, 0.353], [2.5, 2.5, 0.36], [3.5, 2.5, 0.36], [4.5, 2.5, 0.359], [5.5, 2.5, 0.308], [7.5, 2.5, 0.357], [8.5, 2.5, 0.33], [9.5, 2.5, 0.341], [0.5, 3.5, 0.338], [1.5, 3.5, 0.354], [2.5, 3.5, 0.36], [3.5, 3.5, 0.36], [4.5, 3.5, 0.36], [5.5, 3.5, 0.36], [6.5, 3.5, 0.314], [7.5, 3.5, 0.34], [8.5, 3.5, 0.346], [0.5, 4.5, 0.335], [3.5, 4.5, 0.345], [4.5, 4.5, 0.36], [5.5, 4.5, 0.326], [6.5, 4.5, 0.348], [7.5, 4.5, 0.358], [0.5, 5.5, 0.346], [4.5, 5.5, 0.348], [5.5, 5.5, 0.351], [6.5, 5.5, 0.334], [7.5, 5.5, 0.358], [0.5, 6.5, 0.323], [1.5, 6.5, 0.32], [5.5, 6.5, 0.358], [6.5, 6.5, 0.36], [7.5, 6.5, 0.322], [1.5, 7.5, 0.341], [2.5, 7.5, 0.328], [3.5, 7.5, 0.342], [4.5, 7.5, 0.333], [5.5, 7.5, 0.322], [6.5, 7.5, 0.358], [7.5, 7.5, 0.319], [2.5, 8.5, 0.313], [3.5, 8.5, 0.333], [4.5, 8.5, 0.332], [5.5, 8.5, 0.309]], ri = (n, s) => {
  const t = s < 26 ? 10 : s < 96 ? 18 : 24, r = t === 10 ? si : t === 18 ? ni : ti;
  return e.jsx("svg", { width: s, height: s, viewBox: `0 0 ${t} ${t}`, fill: "none", "aria-hidden": "true", children: e.jsx("g", { style: { fill: n }, children: r.map(([a, i, o], c) => e.jsx("circle", { cx: a, cy: i, r: o }, c)) }) });
}, jr = ({ size: n = 24, color: s }) => ri(s ?? "var(--accent)", n), Fs = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", wr = (n) => n.replace(/[\\/:*?"<>|\n\r]+/g, "_").trim().slice(0, 60) || "对话", Nr = (n) => {
  const s = (n || "").replace(/\r\n?/g, `
`);
  return s.length > 32e3 ? s.slice(0, 32e3) + `
…（内容过长已截断）` : s;
}, Mn = (n) => n ? new Date(n).toLocaleString("zh-CN", { hour12: false }) : "", Mr = (n) => n.role === "user" ? "用户" : "DeepSeek";
function ai(n) {
  if (!n || n.indexOf("|") < 0) return null;
  const s = [];
  let t = null;
  const r = (a) => {
    let i = a.trim();
    return i.startsWith("|") && (i = i.slice(1)), i.endsWith("|") && (i = i.slice(0, -1)), i.split("|").map((o) => o.trim().replace(/^[*_`]+|[*_`]+$/g, ""));
  };
  for (const a of n.split(`
`)) {
    const i = a.trim(), o = /^\|?[\s:|-]+\|?$/.test(i) && i.indexOf("-") >= 0, c = /^\|.*\|$/.test(i);
    o || (c ? (t || (t = [], s.push(t)), t.push(r(i))) : t = null);
  }
  return s.length ? s : null;
}
async function ii(n) {
  if (!n.messages.length) {
    Re("这个对话还没有内容", "error");
    return;
  }
  const s = await Sr(), t = s.utils.book_new(), r = [["#", "角色", "时间", "内容"]];
  n.messages.forEach((i, o) => {
    r.push([o + 1, Mr(i), Mn(i.createdAt), Nr(i.content)]);
  }), s.utils.book_append_sheet(t, s.utils.aoa_to_sheet(r), "对话记录");
  let a = 0;
  e: for (const i of n.messages) {
    const o = ai(i.content || "");
    if (o) for (const c of o) {
      if (a >= 8) break e;
      a++, s.utils.book_append_sheet(t, s.utils.aoa_to_sheet(c), `表格${a}`);
    }
  }
  kr(wr(n.title) + ".xlsx", s.write(t, { bookType: "xlsx", type: "array" }));
}
async function oi(n) {
  const s = n.filter((m) => m.messages.length);
  if (!s.length) {
    Re("没有可导出的对话", "error");
    return;
  }
  const t = await Sr(), r = t.utils.book_new(), a = [["#", "标题", "文件夹", "置顶", "创建时间", "更新时间", "消息数"]], i = /* @__PURE__ */ new Set(["清单"]);
  s.forEach((m, f) => {
    a.push([f + 1, m.title || "未命名", m.folderId || "", m.pinned ? "是" : "", Mn(m.createdAt), Mn(m.updatedAt), m.messages.length]);
    let p = (m.title || "未命名").replace(/[\\/?*[\]:]/g, "_").slice(0, 24) || "对话", h = p;
    for (let y = 2; i.has(h); y++) h = p.slice(0, 21) + "_" + y;
    i.add(h);
    const v = [["#", "角色", "时间", "内容"]];
    m.messages.forEach((y, L) => v.push([L + 1, Mr(y), Mn(y.createdAt), Nr(y.content)])), t.utils.book_append_sheet(r, t.utils.aoa_to_sheet(v), h);
  }), t.utils.book_append_sheet(r, t.utils.aoa_to_sheet(a), "清单");
  const o = /* @__PURE__ */ new Date(), c = (m) => String(m).padStart(2, "0"), u = `DeepSeekChat-对话-${o.getFullYear()}${c(o.getMonth() + 1)}${c(o.getDate())}-${c(o.getHours())}${c(o.getMinutes())}.xlsx`;
  kr(u, t.write(r, { bookType: "xlsx", type: "array" }));
}
async function Sr() {
  const n = await Rt(() => import("./xlsx.mini.min-BjnlKlXF.js").then((s) => s.x), __vite__mapDeps([0, 1, 2]), import.meta.url);
  return n.default ?? n;
}
function kr(n, s) {
  if (Aa(n, Fs, s)) return;
  const t = new Uint8Array(s);
  let r = "";
  const a = 32768;
  for (let o = 0; o < t.length; o += a) r += String.fromCharCode.apply(null, Array.from(t.subarray(o, o + a)));
  const i = document.createElement("a");
  i.href = "data:" + Fs + ";base64," + btoa(r), i.download = n, document.body.appendChild(i), i.click(), i.remove(), Re("已导出 " + n);
}
async function ci(n) {
  if (!n.messages.length) {
    Re("这个对话还没有内容", "error");
    return;
  }
  const s = wr(n.title), t = document.title;
  document.title = s, window.dispatchEvent(new Event("dsh:print-prepare")), await new Promise((i) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(i, 260))));
  const r = () => {
    document.title = t;
  }, a = window;
  if (a.DshNative && typeof a.DshNative.printPage == "function") {
    try {
      a.DshNative.printPage(), Re("在打印面板里点「另存为 PDF」");
    } catch {
      Re("打印不可用", "error");
    }
    window.setTimeout(r, 1500);
    return;
  }
  window.addEventListener("afterprint", r, { once: true });
  try {
    window.print();
  } catch {
  }
  window.dispatchEvent(new Event("afterprint")), window.setTimeout(r, 1500);
}
function Cr(n) {
  const s = [`# ${n.title}`, ""];
  for (const t of n.messages) {
    const r = t.role === "user" ? "🧑 用户" : "🐋 DeepSeek";
    s.push(`## ${r}`, ""), t.reasoning && s.push("<details><summary>思考过程</summary>", "", "```", t.reasoning, "```", "", "</details>", ""), s.push(t.content || "（空）", "");
    const a = (t.attachments ?? []).filter((i) => !i.image).map((i) => i.name);
    a.length && s.push(`> 附件：${a.join("、")}`, "");
  }
  return s.join(`
`);
}
const li = (n) => n.replace(/[\\/:*?"<>|\n]+/g, "_").slice(0, 50);
async function di(n) {
  const s = Cr(n), t = n.title || "对话";
  if (La(t + ".md", s)) return;
  const r = navigator;
  if (r.share) try {
    await r.share({ title: t, text: s });
    return;
  } catch {
  }
  try {
    await navigator.clipboard.writeText(s), Re("已复制到剪贴板（当前环境不支持分享面板）");
  } catch {
    Re("分享失败：当前环境不支持", "error");
  }
}
function $s(n) {
  const s = Cr(n), t = li(n.title || "对话") + ".md";
  if (fr(t, "text/markdown", s)) return;
  const r = document.createElement("a");
  r.href = "data:text/markdown;charset=utf-8," + encodeURIComponent(s), r.download = t, document.body.appendChild(r), r.click(), r.remove();
}
function Us(n, s) {
  const t = n.toLowerCase().indexOf(s);
  if (t < 0) return n.slice(0, 44);
  const r = Math.max(0, t - 20), a = Math.min(n.length, t + s.length + 20);
  return (r > 0 ? "…" : "") + n.slice(r, a).replace(/\s+/g, " ") + (a < n.length ? "…" : "");
}
function ui(n, s) {
  const t = [];
  for (const r of n) {
    r.title.toLowerCase().includes(s) && t.push({ convId: r.id, convTitle: r.title, msgId: "", snippet: r.messages[0] ? Us(r.messages[0].content || "", s) : "" });
    let a = 0;
    for (const i of r.messages) {
      if (a >= 3) break;
      (i.content || "").toLowerCase().includes(s) && (t.push({ convId: r.id, convTitle: r.title, msgId: i.id, snippet: Us(i.content || "", s) }), a++);
    }
  }
  return t.slice(0, 50);
}
const qs = 450, Ks = 10;
function hi({ open: n, onClose: s, onOpenSettings: t, onJumpToMessage: r }) {
  const [a, i] = x.useState(""), { conversations: o, folders: c, activeId: u, setActive: m, createConversation: f, deleteConversation: p, renameConversation: h, togglePin: v, moveToFolder: y, addFolder: L, renameFolder: b, deleteFolder: I } = pe(), [$, C] = x.useState(/* @__PURE__ */ new Set()), [A, z] = x.useState(null), [B, _] = x.useState(null), [D, q] = x.useState(null), E = x.useRef(null), H = x.useRef({ x: 0, y: 0 }), O = x.useRef(false), G = () => {
    f(), s();
  }, J = (j) => {
    const S = f();
    y(S, j), C((l) => new Set(l).add(j)), s();
  }, V = (j) => {
    m(j), s();
  }, X = async (j) => {
    const S = await xn({ title: "重命名对话", value: j.title, placeholder: "对话标题", confirmText: "保存" });
    S && S.trim() && h(j.id, S.trim());
  }, re = async (j, S) => {
    j.stopPropagation(), await st({ title: "删除对话", message: "删除后无法恢复。", confirmText: "删除", danger: true }) && p(S);
  }, ce = (j, S) => {
    A || B || (H.current = { x: j.clientX, y: j.clientY }, O.current = false, E.current && clearTimeout(E.current), E.current = setTimeout(() => {
      O.current = true, _(S), navigator.vibrate && navigator.vibrate(12);
    }, qs));
  }, Z = (j, S) => {
    D || (H.current = { x: j.clientX, y: j.clientY }, O.current = false, E.current && clearTimeout(E.current), E.current = setTimeout(() => {
      O.current = true, q(S), navigator.vibrate && navigator.vibrate(12);
    }, qs));
  }, ee = (j) => {
    E.current && (Math.abs(j.clientX - H.current.x) > Ks || Math.abs(j.clientY - H.current.y) > Ks) && (clearTimeout(E.current), E.current = null);
  }, ae = () => {
    E.current && (clearTimeout(E.current), E.current = null);
  }, ie = (j) => {
    C((S) => {
      const l = new Set(S);
      return l.has(j) ? l.delete(j) : l.add(j), l;
    });
  }, xe = x.useDeferredValue(a).trim().toLowerCase(), oe = xe.length > 0, ue = x.useMemo(() => oe ? ui(o, xe) : [], [oe, o, xe]), je = oe ? o.filter((j) => j.title.toLowerCase().includes(xe) || j.messages.some((S) => (S.content || "").toLowerCase().includes(xe))) : o, ve = je.filter((j) => j.pinned), we = c.map((j) => ({ folder: j, items: je.filter((S) => S.folderId === j.id && !S.pinned) })).filter((j) => j.items.length > 0 || oe === false), fe = je.filter((j) => !j.pinned && (!j.folderId || !c.some((S) => S.id === j.folderId))), Ne = mi(fe), Pe = (j) => e.jsxs("div", { className: `sider-item ${j.id === u ? "active" : ""}`, onClick: () => {
    if (O.current) {
      O.current = false;
      return;
    }
    V(j.id);
  }, onPointerDown: (S) => ce(S, j), onPointerMove: ee, onPointerUp: ae, onPointerCancel: ae, onContextMenu: (S) => {
    S.preventDefault(), _(j);
  }, children: [j.pinned && e.jsx(zs, { size: 11, className: "item-pin" }), j.folderId && c.some((S) => S.id === j.folderId) && e.jsx(Ft, { size: 11, className: "item-folder-ico" }), e.jsx("span", { className: "item-title", children: j.title }), e.jsxs("span", { className: "item-actions", children: [e.jsx("button", { onClick: (S) => {
    S.stopPropagation(), $s(j);
  }, title: "导出为 Markdown", "aria-label": `导出「${j.title}」为 Markdown`, children: e.jsx(sn, { size: 12 }) }), e.jsx("button", { onClick: (S) => {
    S.stopPropagation(), X(j);
  }, title: "重命名", "aria-label": `重命名「${j.title}」`, children: e.jsx(tn, { size: 12 }) }), e.jsx("button", { onClick: (S) => re(S, j.id), title: "删除", "aria-label": `删除「${j.title}」`, children: e.jsx(Xe, { size: 12 }) })] })] }, j.id);
  return e.jsxs(e.Fragment, { children: [e.jsx("div", { className: `sider-mask ${n ? "show" : ""}`, onClick: s }), e.jsxs("aside", { className: `sider ${n ? "open" : ""}`, "aria-hidden": !n, ...n ? {} : { inert: "" }, children: [e.jsxs("div", { className: "sider-header", children: [e.jsxs("div", { className: "sider-brand", children: [e.jsx("span", { className: "dot", children: e.jsx(jr, { size: 18 }) }), "DeepSeek"] }), e.jsxs("button", { className: "new-chat-btn", onClick: G, children: [e.jsx(jt, { size: 14 }), " 发起新对话"] })] }), e.jsxs("div", { className: "sider-search-wrap", children: [e.jsx(xr, { size: 14 }), e.jsx("input", { className: "sider-search", placeholder: "搜索会话与消息", value: a, onChange: (j) => i(j.target.value) }), a && e.jsx("button", { className: "sider-search-clear", onClick: () => i(""), title: "清空", children: e.jsx(Xe, { size: 12 }) })] }), e.jsx("div", { className: "new-folder-row", children: e.jsxs("button", { onClick: async () => {
    const j = await xn({ title: "新建文件夹", placeholder: "文件夹名称", confirmText: "创建" });
    if (j && j.trim()) {
      const S = L(j.trim());
      C((l) => new Set(l).add(S));
    }
  }, children: [e.jsx(jt, { size: 12 }), " 新建文件夹"] }) }), e.jsxs("div", { className: "sider-list", children: [o.length === 0 && e.jsx("div", { className: "sider-empty", children: "暂无对话" }), o.length > 0 && oe && ue.length === 0 && e.jsx("div", { className: "sider-empty", children: "没有匹配的内容" }), oe && e.jsx("div", { className: "sider-hits", children: ue.map((j, S) => e.jsxs("button", { className: "sider-hit", onClick: () => {
    r && j.msgId ? r(j.convId, j.msgId) : V(j.convId);
  }, children: [e.jsx("span", { className: "hit-title", children: j.convTitle }), j.snippet && e.jsx("span", { className: "hit-snippet", children: j.snippet })] }, j.convId + (j.msgId || "title") + S)) }), !oe && ve.length > 0 && e.jsxs("div", { className: "sider-group", children: [e.jsx("div", { className: "group-label", children: "置顶" }), ve.map(Pe)] }), !oe && we.map(({ folder: j, items: S }) => {
    const l = $.has(j.id);
    return e.jsxs("div", { className: "sider-group", children: [e.jsxs("div", { className: "folder-row", onClick: () => {
      if (O.current) {
        O.current = false;
        return;
      }
      ie(j.id);
    }, onPointerDown: (k) => Z(k, j), onPointerMove: ee, onPointerUp: ae, onPointerCancel: ae, onContextMenu: (k) => {
      k.preventDefault(), q(j);
    }, children: [e.jsx(Ft, { size: 13 }), e.jsx("span", { className: "folder-name", children: j.name }), e.jsx("span", { className: "folder-count", children: S.length }), e.jsx(Ge, { size: 12, className: "folder-chev" + (l ? " open" : "") })] }), l && S.map(Pe), l && e.jsxs("button", { className: "folder-new-row", onClick: () => J(j.id), children: [e.jsx(jt, { size: 12 }), " 在此文件夹新建对话"] })] }, j.id);
  }), !oe && Ne.map((j) => e.jsxs("div", { className: "sider-group", children: [e.jsx("div", { className: "group-label", children: j.label }), j.items.map(Pe)] }, j.label))] }), e.jsx("div", { className: "sider-footer", children: e.jsxs("button", { onClick: t, children: [e.jsx(gr, { size: 14 }), " 设置"] }) })] }), B && Kt.createPortal(e.jsx("div", { className: "action-sheet-mask", onClick: () => _(null), children: e.jsxs("div", { className: "action-sheet", onClick: (j) => j.stopPropagation(), children: [e.jsx("div", { className: "action-sheet-title", children: B.title }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    v(B.id), _(null);
  }, children: [e.jsx(zs, { size: 16 }), e.jsx("span", { children: B.pinned ? "取消置顶" : "置顶" })] }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    z(B), _(null);
  }, children: [e.jsx(Ft, { size: 16 }), e.jsx("span", { children: "移动到文件夹" })] }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    X(B), _(null);
  }, children: [e.jsx(tn, { size: 16 }), e.jsx("span", { children: "重命名" })] }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    $s(B), _(null);
  }, children: [e.jsx(sn, { size: 16 }), e.jsx("span", { children: "导出 Markdown" })] }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    ii(B), _(null);
  }, children: [e.jsx(sn, { size: 16 }), e.jsx("span", { children: "导出 Excel" })] }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    ci(B), _(null);
  }, children: [e.jsx(Os, { size: 16 }), e.jsx("span", { children: "导出 PDF（打印）" })] }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    di(B), _(null);
  }, children: [e.jsx(Os, { size: 16 }), e.jsx("span", { children: "分享 Markdown" })] }), e.jsxs("button", { className: "action-sheet-item danger", onClick: async () => {
    const j = B.id;
    _(null), await st({ title: "删除对话", message: "删除后无法恢复。", confirmText: "删除", danger: true }) && p(j);
  }, children: [e.jsx(Xe, { size: 16 }), e.jsx("span", { children: "删除对话" })] }), e.jsx("button", { className: "action-sheet-cancel", onClick: () => _(null), children: "取消" })] }) }), document.body), A && Kt.createPortal(e.jsx("div", { className: "action-sheet-mask", onClick: () => z(null), children: e.jsxs("div", { className: "action-sheet", onClick: (j) => j.stopPropagation(), children: [e.jsxs("div", { className: "action-sheet-title", children: ["移动「", A.title, "」到…"] }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    y(A.id, null), z(null);
  }, children: [e.jsx(Ft, { size: 16 }), e.jsx("span", { children: "未分组" })] }), c.map((j) => e.jsxs("button", { className: "action-sheet-item" + (A.folderId === j.id ? " current" : ""), onClick: () => {
    y(A.id, j.id), z(null);
  }, children: [e.jsx(Ft, { size: 16 }), e.jsx("span", { children: j.name })] }, j.id)), e.jsxs("button", { className: "action-sheet-item", onClick: async () => {
    const j = A.id;
    z(null);
    const S = await xn({ title: "新建文件夹", placeholder: "文件夹名称", confirmText: "创建" });
    if (S && S.trim()) {
      const l = L(S.trim());
      y(j, l);
    }
  }, children: [e.jsx(jt, { size: 16 }), e.jsx("span", { children: "新建文件夹…" })] }), e.jsx("button", { className: "action-sheet-cancel", onClick: () => z(null), children: "取消" })] }) }), document.body), D && Kt.createPortal(e.jsx("div", { className: "action-sheet-mask", onClick: () => q(null), children: e.jsxs("div", { className: "action-sheet", onClick: (j) => j.stopPropagation(), children: [e.jsx("div", { className: "action-sheet-title", children: D.name }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    const j = D.id;
    q(null), J(j);
  }, children: [e.jsx(jt, { size: 16 }), e.jsx("span", { children: "在此文件夹新建对话" })] }), e.jsxs("button", { className: "action-sheet-item", onClick: async () => {
    const j = D.id, S = D.name;
    q(null);
    const l = await xn({ title: "重命名文件夹", value: S, confirmText: "保存" });
    l && l.trim() && b(j, l.trim());
  }, children: [e.jsx(tn, { size: 16 }), e.jsx("span", { children: "重命名" })] }), e.jsxs("button", { className: "action-sheet-item danger", onClick: async () => {
    const j = D.id, S = D.name;
    q(null), await st({ title: `删除文件夹「${S}」`, message: "里面的对话会退回未分组，不会被删除。", confirmText: "删除", danger: true }) && I(j);
  }, children: [e.jsx(Xe, { size: 16 }), e.jsx("span", { children: "删除文件夹" })] }), e.jsx("button", { className: "action-sheet-cancel", onClick: () => q(null), children: "取消" })] }) }), document.body)] });
}
function mi(n) {
  const s = /* @__PURE__ */ new Date(), t = new Date(s.getFullYear(), s.getMonth(), s.getDate()).getTime(), r = t - 864e5, a = t - 7 * 864e5, i = [{ label: "今天", items: [] }, { label: "昨天", items: [] }, { label: "最近 7 天", items: [] }, { label: "更早", items: [] }];
  for (const o of n) o.updatedAt >= t ? i[0].items.push(o) : o.updatedAt >= r ? i[1].items.push(o) : o.updatedAt >= a ? i[2].items.push(o) : i[3].items.push(o);
  return i.filter((o) => o.items.length > 0);
}
function Hn(n, s, t) {
  return n + (s - n) * t;
}
function Er(n) {
  return n - Math.floor(n);
}
function Wn(n, s) {
  const t = Math.floor(n), r = Math.floor(s);
  let a = n - t, i = s - r;
  a = a * a * (3 - 2 * a), i = i * i * (3 - 2 * i);
  const o = $e(t, r), c = $e(t + 1, r), u = $e(t, r + 1), m = $e(t + 1, r + 1);
  return o + (c - o) * a + (u - o) * i + (o - c - u + m) * a * i;
}
function $e(n, s) {
  const t = Math.sin(n * 12.9898 + s * 78.233) * 43758.5453;
  return t - Math.floor(t);
}
function ms(n, s) {
  const t = Math.PI * (3 - Math.sqrt(5)), r = 1 - 2 * (n + 0.5) / s, a = Math.sqrt(1 - r * r), i = n * t;
  return [a * Math.cos(i), r, a * Math.sin(i)];
}
function fi(n, s) {
  return Math.atan2(Math.sin(n - s), Math.cos(n - s));
}
function Pt(n, s, t, r, a) {
  const i = Math.sin(s), o = Math.cos(s), c = Math.sin(n), u = Math.cos(n);
  return (m, f, p) => {
    const h = m * u + p * c, v = -m * c + p * u, y = f * o - v * i, L = f * i + v * o;
    return [t + h * a, r - y * a, L];
  };
}
function Ir(n, s, t, r) {
  if (!r) {
    const i = Math.round((t ? 1 - n : n) * 255);
    return `rgba(${i},${i},${i},${s})`;
  }
  const a = (i) => Math.round(t ? i * (1 - n) : i + (255 - i) * n);
  return `rgba(${a(r.r)},${a(r.g)},${a(r.b)},${s})`;
}
function pi(n, s, t, r = 0.3, a) {
  for (const i of s) {
    const o = i.a ?? 1, c = Math.min(1, Math.max(0, i.white));
    n.fillStyle = Ir(c, o, t, a), n.beginPath(), n.arc(i.x, i.y, i.r, 0, Math.PI * 2), n.fill();
  }
}
function gi(n, s, t, r) {
  for (const a of s) {
    const i = a.a ?? 1, o = Math.min(1, Math.max(0, a.white));
    n.strokeStyle = Ir(o, i, t, r), n.lineWidth = a.w, n.beginPath(), n.moveTo(a.x1, a.y1), n.lineTo(a.x2, a.y2), n.stroke();
  }
}
function ht(n, s, t = 0.3) {
  const r = [];
  for (const a of n) (a.a ?? 1) < 0.02 || (a.r = Math.max(t, a.r), r.push(a));
  return r.sort((a, i) => a.z - i.z), { dots: r, lines: s.filter((a) => (a.a ?? 1) >= 0.02) };
}
function Tr(n, s, t, r) {
  s.lines.length && gi(n, s.lines, t, r), pi(n, s.dots, t, 0.3, r);
}
function Dt(n, s) {
  return (n / 300) ** s;
}
const xi = [["latRings", "lonDensity"], ["rings", "lonDensity"], ["lanes", "segs"]], vi = ["orbitN", "ghostN", "nodeN", "strandN", "signals"], bi = ["iconD"], yi = ["rBase", "rDepth", "rActive", "rDot", "ghostR", "partR", "partRDepth", "nodeR", "nodeRDepth"];
function Rr(n, s) {
  const t = { ...n }, r = /* @__PURE__ */ new Set(), a = Math.sqrt(s);
  for (const [i, o] of xi) {
    const c = t[i], u = t[o];
    c != null && u != null && !r.has(i) && !r.has(o) && (t[i] = Math.max(2, Math.round(c * a)), t[o] = Math.max(2, Math.round(u * a)), r.add(i), r.add(o));
  }
  for (const i of vi) {
    const o = t[i];
    o != null && o !== 0 && !r.has(i) && (t[i] = Math.max(1, Math.round(o * s)));
  }
  for (const i of bi) {
    const o = t[i];
    o != null && (t[i] = Math.max(0.02, o * s));
  }
  return t;
}
function Pr(n, s) {
  const t = { ...n };
  for (const r of yi) {
    const a = t[r];
    a != null && (t[r] = a * s);
  }
  return t.rSizeMul = (t.rSizeMul ?? 1) * s, t;
}
const ji = { globe: { latRings: 17, lonDensity: 44, rBase: 0.6, rDepth: 1.7, rBoost: 1, inkFar: 0.62, inkSpan: 0.54, rsPow: 0.6, rMin: 0.3 }, orbits: { orbitN: 12, ghostN: 40, ghostR: 0.9, ghostA: 0.5, particles: 3, partR: 1.2, partRDepth: 1.6, rsPow: 0.6, rMin: 0.3 }, rubik: { latRings: 15, lonDensity: 40, moveCount: 14, rBase: 0.6, rDepth: 1.7, rActive: 0.3, inkFar: 0.62, inkSpan: 0.54, rsPow: 0.6, rMin: 0.3 }, wave: { rings: 15, lonDensity: 40, rBase: 0.6, rDepth: 1.7, rsPow: 0.6, rMin: 0.3 }, web: { nodeN: 30, thr: 0.72, signals: 5, nodeR: 1.4, nodeRDepth: 1.8, lineW: 0.8, rsPow: 0.6, rMin: 0.3 }, braid: { strandN: 52, turns: 3, ghostN: 150, rBase: 1.2, rDepth: 1.8, rsPow: 0.6, rMin: 0.3 }, ribbon: { lanes: 5, segs: 88, ghostN: 150, rBase: 1.1, rDepth: 1.7, rsPow: 0.6, rMin: 0.3 }, ring: { lanes: 5, segs: 88, ghostN: 0, faceOn: 1, rBase: 1.1, rDepth: 1.7, rsPow: 0.6, rMin: 0.3 }, morph: { rDot: 0.021, iconD: 1, rMin: 0.25 } }, wi = (n, s, t) => {
  const r = n / 2, a = n / 2, i = n / 2 * 0.76, o = Pt(s * 0.4, 0.3, r, a, 1), c = Dt(n, t.rsPow ?? 0.6), u = [], m = t.ghostN ?? 150;
  for (let h = 0; h < m; h++) {
    const v = ms(h, m), [y, L, b] = o(v[0] * i, v[1] * i, v[2] * i), I = (b / i + 1) / 2;
    u.push({ x: y, y: L, z: b, r: 0.8 * c, white: 0.78, a: 0.1 + 0.22 * I });
  }
  const f = t.strandN ?? 52, p = t.turns ?? 3;
  for (let h = 0; h < 3; h++) {
    const v = h / 3 * 2 * Math.PI;
    for (let y = 0; y < f; y++) {
      const L = (Er(y / f + s * 0.045) * 2 - 1) * 0.96, b = Math.sqrt(Math.max(0, 1 - L * L)), I = Math.min(1, (1 - Math.abs(L)) / 0.1), $ = L * Math.PI * p + v, C = 1 + 0.075 * Math.sin(L * Math.PI * p * 2 + v * 2 + s * 0.8), A = b * i * C, [z, B, _] = o(Math.cos($) * A, L * i * C, Math.sin($) * A), D = (_ / i + 1) / 2;
      u.push({ x: z, y: B, z: _, r: ((t.rBase ?? 1.2) + (t.rDepth ?? 1.8) * D) * c, white: 0.55 - 0.45 * D, a: I * (0.45 + 0.55 * D) });
    }
  }
  return ht(u, [], t.rMin);
};
function Ni(n, s, t, r) {
  const a = 2 * s * t + r, i = n % a, o = new Array(s).fill(0);
  let c = -1;
  if (i < 2 * s * t) {
    const u = Math.floor(i / t), m = (i - u * t) / t, p = 1 - (1 - Math.min(1, m / 0.7)) ** 3;
    if (u < s) {
      for (let h = 0; h < u; h++) o[h] = 1;
      o[u] = p, c = u;
    } else {
      const h = 2 * s - 1 - u;
      for (let v = 0; v < h; v++) o[v] = 1;
      o[h] = 1 - p, c = h;
    }
  }
  return { amount: o, active: c };
}
function Mi(n, s, t) {
  let [r, a, i] = n, o = false;
  for (let c = 0; c < s.length; c++) {
    if (t.amount[c] <= 0) continue;
    const u = s[c], m = u.axis === 0 ? r : u.axis === 1 ? a : i;
    if (m < u.lo || m >= u.hi) continue;
    c === t.active && (o = true);
    const f = u.ang * t.amount[c], p = Math.cos(f), h = Math.sin(f);
    if (u.axis === 0) {
      const v = a * p - i * h;
      i = a * h + i * p, a = v;
    } else if (u.axis === 1) {
      const v = r * p + i * h;
      i = -r * h + i * p, r = v;
    } else {
      const v = r * p - a * h;
      a = r * h + a * p, r = v;
    }
  }
  return [r, a, i, o];
}
function Si(n) {
  const s = [];
  for (let t = 0; t < n; t++) {
    const r = Math.min(2, Math.floor($e(t, 2.3) * 3)), a = -1 + 0.5 * Math.min(3, Math.floor($e(t, 5.9) * 4)), i = $e(t, 7.7) < 0.5 ? 1 : -1;
    s.push({ axis: r, lo: a, hi: a + 0.5, ang: i * Math.PI / 2 });
  }
  return s;
}
const ki = (n, s, t) => {
  const a = n / 2, i = n / 2, o = n / 2 * 0.82, c = 0.4 + 0.06 * Math.sin(s * 0.35), u = Pt(s * 0.5, c, a, i, o), m = s * (0.5 + (1.7 - 0.5) * (t.scanMul ?? 1)), f = Dt(n, t.rsPow ?? 0.6), p = t.dimBase ?? 1, h = [], v = t.latRings ?? 17, y = t.lonDensity ?? 44;
  for (let L = 0; L <= v; L++) {
    const b = -Math.PI / 2 + L / v * Math.PI, I = Math.cos(b), $ = Math.sin(b), C = Math.max(1, Math.round(Math.abs(I) * y));
    for (let A = 0; A < C; A++) {
      const z = A / C * 2 * Math.PI, [B, _, D] = u(I * Math.cos(z), $, I * Math.sin(z)), q = (D + 1) / 2, E = fi(z + s * 0.5, m), H = Math.exp(-(E * E) / 0.18) * Math.max(0, D);
      h.push({ x: B, y: _, z: D, r: ((t.rBase ?? 0.6) + (t.rDepth ?? 1.7) * q + (t.rBoost ?? 1) * H) * f, white: (t.inkFar ?? 0.62) - (t.inkSpan ?? 0.54) * q, a: p + (1 - p) * Math.min(1, H) });
    }
  }
  return ht(h, [], t.rMin);
}, Ci = (n, s, t) => {
  const r = n / 2, a = n / 2, i = n / 2 * 0.82, o = Pt(s * 0.55, 0.35 + 0.1 * Math.sin(s * 0.9), r, a, i), c = Dt(n, t.rsPow ?? 0.6), u = t.moveCount ?? 14, m = Si(u), f = Ni(s, u, 0.42, 1.2), p = [], h = t.latRings ?? 15, v = t.lonDensity ?? 40;
  for (let y = 0; y <= h; y++) {
    const L = -Math.PI / 2 + y / h * Math.PI, b = Math.cos(L), I = Math.sin(L), $ = Math.max(1, Math.round(Math.abs(b) * v));
    for (let C = 0; C < $; C++) {
      const A = C / $ * 2 * Math.PI, [z, B, _, D] = Mi([b * Math.cos(A), I, b * Math.sin(A)], m, f), [q, E, H] = o(z, B, _), O = (H + 1) / 2;
      p.push({ x: q, y: E, z: H, r: ((t.rBase ?? 0.6) + (t.rDepth ?? 1.7) * O + (D ? t.rActive ?? 0.3 : 0)) * c, white: (t.inkFar ?? 0.62) - (t.inkSpan ?? 0.54) * O - (D ? 0.14 : 0) });
    }
  }
  return ht(p, [], t.rMin);
}, Ei = (n, s, t) => {
  const r = n / 2, a = n / 2, i = n / 2 * 0.874, o = Pt(s * 0.18, 0.38, r, a, 1), c = Dt(n, t.rsPow ?? 0.6), u = [], m = t.rings ?? 15, f = t.lonDensity ?? 40;
  for (let p = 0; p <= m; p++) {
    const h = -Math.PI / 2 + p / m * Math.PI, v = Math.cos(h), y = Math.sin(h), L = 0.62 * Math.sin(s * 2.1 - p * 0.52) + 0.38 * Math.sin(s * 1.27 + p * 0.83), b = i * (0.88 + 0.105 * L), I = Math.max(1, Math.round(Math.abs(v) * f));
    for (let $ = 0; $ < I; $++) {
      const C = $ / I * 2 * Math.PI, [A, z, B] = o(v * Math.cos(C) * b, y * b, v * Math.sin(C) * b), _ = (B / i + 1) / 2, D = Math.max(0, L);
      u.push({ x: A, y: z, z: B, r: ((t.rBase ?? 0.6) + (t.rDepth ?? 1.7) * _) * (1 + 0.4 * D) * c, white: 0.66 - 0.56 * _ - 0.1 * D });
    }
  }
  return ht(u, [], t.rMin);
};
function Ii(n) {
  return n * n * (3 - 2 * n);
}
function Dr(n) {
  const s = n.length, t = [];
  let r = 0;
  for (let a = 0; a < s; a++) {
    const i = n[a], o = n[(a + 1) % s], c = Math.hypot(o[0] - i[0], o[1] - i[1]);
    t.push(c), r += c;
  }
  return (a) => {
    let i = a * r, o = 0;
    for (; i > t[o] && o < s - 1; ) i -= t[o], o++;
    const c = n[o], u = n[(o + 1) % s], m = t[o] ? Math.min(1, i / t[o]) : 0;
    return [c[0] + (u[0] - c[0]) * m, c[1] + (u[1] - c[1]) * m];
  };
}
const Ti = (n) => {
  const s = -Math.PI / 2 + n * 2 * Math.PI;
  return [Math.cos(s) * 0.24, Math.sin(s) * 0.24];
}, Ri = Dr([[0, -0.26], [0.24, 0.16], [-0.24, 0.16]]), Pi = Dr([[0, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2], [-0.2, -0.2]]), Vn = [Ti, Ri, Pi];
function Di(n) {
  return Math.max(6, Math.round(34 * n));
}
const es = 1.4, Lr = 0.9, vn = es + Lr, Li = (n, s, t) => {
  const r = Vn.length, a = s % (vn * r), i = t.shape != null && t.shape >= 0 && t.shape < r ? Math.floor(t.shape) : -1, o = i >= 0 ? i : Math.floor(a / vn), c = i >= 0 ? s % vn : a - o * vn, u = i >= 0 ? 0 : c > es ? Ii((c - es) / Lr) : 0, m = t.spread ?? 1, f = Vn[o], p = i >= 0 ? f : Vn[(o + 1) % r], h = 160, v = [];
  for (let _ = 0; _ < h; _++) {
    const D = _ / h, q = f(D), E = p(D);
    v.push([(q[0] + (E[0] - q[0]) * u) * m, (q[1] + (E[1] - q[1]) * u) * m]);
  }
  const y = [];
  let L = 0;
  for (let _ = 0; _ < h; _++) {
    const D = v[_], q = v[(_ + 1) % h], E = Math.hypot(q[0] - D[0], q[1] - D[1]);
    y.push(E), L += E;
  }
  const b = Di(t.iconD ?? 1), I = (t.rDot ?? 0.021) * 1.35 * m, $ = 1 + 0.02 * Math.sin(c * 3.1), C = [], A = n / 2;
  let z = 0, B = 0;
  for (let _ = 0; _ < b; _++) {
    const D = _ / b * L;
    for (; B + y[z] < D && z < h - 1; ) B += y[z], z++;
    const q = v[z], E = v[(z + 1) % h], H = y[z] ? Math.min(1, (D - B) / y[z]) : 0, O = (q[0] + (E[0] - q[0]) * H) * $, G = (q[1] + (E[1] - q[1]) * H) * $;
    C.push({ x: A + O * n, y: A + G * n, z: 0, r: Math.max(0.35, I * n), white: 0.1 });
  }
  return ht(C, [], t.rMin);
}, Ai = (n, s, t) => {
  const r = n / 2, a = n / 2, i = n / 2 * 0.82, o = Pt(s * 0.12, 0.3, r, a, 1), c = Dt(n, t.rsPow ?? 0.6), u = [], m = t.orbitN ?? 12, f = t.ghostN ?? 40, p = t.particles ?? 3;
  for (let h = 0; h < m; h++) {
    const v = $e(h, 1.7), y = $e(h, 5.2), L = $e(h, 8.9), b = i * (0.45 + 0.52 * v), I = v * 2 * Math.PI, $ = Math.acos(2 * y - 1), C = Math.sin($) * Math.cos(I), A = Math.cos($), z = Math.sin($) * Math.sin(I);
    let B = -A, _ = C;
    const D = 0, q = Math.max(1e-6, Math.sqrt(B * B + _ * _));
    B /= q, _ /= q;
    const E = A * D - z * _, H = z * B - C * D, O = C * _ - A * B, G = (0.25 + 0.55 * L) * (L > 0.5 ? 1 : -1);
    for (let J = 0; J < f; J++) {
      const V = J / f * 2 * Math.PI, [X, re, ce] = o((B * Math.cos(V) + E * Math.sin(V)) * b, (_ * Math.cos(V) + H * Math.sin(V)) * b, (D * Math.cos(V) + O * Math.sin(V)) * b), Z = (ce / b + 1) / 2;
      u.push({ x: X, y: re, z: ce, r: (t.ghostR ?? 0.9) * c, white: 0.72, a: (t.ghostA ?? 0.5) * (0.4 + 0.6 * Z) });
    }
    for (let J = 0; J < p; J++) {
      const V = s * G + J / p * 2 * Math.PI + y * 6, [X, re, ce] = o((B * Math.cos(V) + E * Math.sin(V)) * b, (_ * Math.cos(V) + H * Math.sin(V)) * b, (D * Math.cos(V) + O * Math.sin(V)) * b), Z = (ce / b + 1) / 2;
      u.push({ x: X, y: re, z: ce, r: ((t.partR ?? 1.2) + (t.partRDepth ?? 1.6) * Z) * c, white: 0.3 - 0.22 * Z });
    }
  }
  return ht(u, [], t.rMin);
}, Bs = (n, s, t) => {
  const r = n / 2, a = n / 2, i = n / 2 * 0.78, o = t.spin ?? 1, c = 0.3, u = Pt(s * 0.1 * o, c, r, a, 1), m = Dt(n, t.rsPow ?? 0.6), f = [], p = t.ghostN ?? 150;
  for (let O = 0; O < p; O++) {
    const G = ms(O, p), [J, V, X] = u(G[0] * i, G[1] * i, G[2] * i), re = (X / i + 1) / 2;
    f.push({ x: J, y: V, z: X, r: 0.8 * m, white: 0.78, a: 0.1 + 0.22 * re });
  }
  const h = s * 0.24 * o, v = t.faceOn ? -c : 0.55 + 0.3 * Math.sin(s * 0.18) * o, y = Math.cos(h), L = 0, b = Math.sin(h), I = -b * Math.sin(v), $ = Math.cos(v), C = y * Math.sin(v), A = L * C - b * $, z = b * I - y * C, B = y * $ - L * I, _ = 0.23 * (t.wobMul ?? 1), D = t.faceOn ? i / (1 + 0.85 * _) : i, q = t.lanes ?? 5, E = t.segs ?? 88, H = Math.max(1, Math.round(q * (t.bandMul ?? 1)));
  for (let O = 0; O < H; O++) {
    const G = (O - (H - 1) / 2) * 0.075, J = Math.abs(O - (H - 1) / 2) / Math.max(1, (H - 1) / 2);
    for (let V = 0; V < E; V++) {
      const X = V / E * 2 * Math.PI, re = (0.16 * Math.sin(X * 3 - s * 1.7 + O * 0.22) + 0.07 * Math.sin(X * 5 + s * 1.1)) * (t.wobMul ?? 1), ce = t.faceOn ? 1 + re : 1, Z = t.faceOn ? G : G + re, ee = y * Math.cos(X) + I * Math.sin(X) + A * Z, ae = L * Math.cos(X) + $ * Math.sin(X) + z * Z, ie = b * Math.cos(X) + C * Math.sin(X) + B * Z, le = Math.sqrt(ee * ee + ae * ae + ie * ie), xe = D * ce, [oe, ue, je] = u(ee / le * xe, ae / le * xe, ie / le * xe), ve = (je / i + 1) / 2;
      f.push({ x: oe, y: ue, z: je, r: ((t.rBase ?? 1.1) + (t.rDepth ?? 1.7) * ve) * (1 - 0.25 * J) * m, white: 0.52 - 0.44 * ve + 0.18 * J, a: 0.4 + 0.6 * ve });
    }
  }
  return ht(f, [], t.rMin);
}, _i = (n, s, t) => {
  const r = n / 2, a = n / 2, i = n / 2 * 0.8 * (t.spread ?? 1), o = Pt(s * 0.12, 0.32, r, a, i), c = Dt(n, t.rsPow ?? 0.6), u = t.nodeN ?? 30, m = t.thr ?? 0.72, f = t.nodeR ?? 1.4, p = t.nodeRDepth ?? 1.8, h = [];
  for (let b = 0; b < u; b++) {
    const I = ms(b, u), $ = I[0] + 0.3 * (Wn(b * 0.31 + 9, s * 0.24) - 0.5) * 2, C = I[1] + 0.3 * (Wn(b * 0.53 + 27, s * 0.21) - 0.5) * 2, A = I[2] + 0.3 * (Wn(b * 0.77 + 55, s * 0.27) - 0.5) * 2, z = Math.sqrt($ * $ + C * C + A * A);
    h.push([$ / z, C / z, A / z]);
  }
  const v = [], y = [];
  for (let b = 0; b < u; b++) for (let I = b + 1; I < u; I++) {
    const $ = h[b][0] - h[I][0], C = h[b][1] - h[I][1], A = h[b][2] - h[I][2], z = Math.sqrt($ * $ + C * C + A * A);
    if (z >= m) continue;
    const [B, _, D] = o(h[b][0], h[b][1], h[b][2]), [q, E, H] = o(h[I][0], h[I][1], h[I][2]), O = ((D + H) / 2 + 1) / 2;
    v.push({ x1: B, y1: _, x2: q, y2: E, white: 0.42, a: (1 - z / m) * (0.3 + 0.55 * O), w: Math.max(0.6, (t.lineW ?? 0.8) * c) });
  }
  for (let b = 0; b < u; b++) {
    const [I, $, C] = o(h[b][0], h[b][1], h[b][2]), A = (C + 1) / 2, z = 1 + 0.25 * Math.sin(s * 1.4 + b * 2.7);
    y.push({ x: I, y: $, z: C, r: (f + p * A) * z * c, white: 0.55 - 0.45 * A });
  }
  const L = t.signals ?? 5;
  for (let b = 0; b < L; b++) {
    const I = Math.floor(s * 0.55 + b * 7.31), $ = Math.floor($e(I, b * 3.1 + 1.7) * u), C = Math.floor($e(I, b * 5.7 + 4.2) * u);
    if ($ === C) continue;
    const A = Er(s * 0.55 + b * 7.31), z = Hn(h[$][0], h[C][0], A), B = Hn(h[$][1], h[C][1], A), _ = Hn(h[$][2], h[C][2], A), D = Math.max(1e-6, Math.sqrt(z * z + B * B + _ * _)), [q, E, H] = o(z / D, B / D, _ / D), O = (H + 1) / 2;
    y.push({ x: q, y: E, z: H, r: (f * 1.5 + p * O) * c, white: 0.05, a: 0.5 + 0.5 * O });
  }
  return ht(y, v, t.rMin);
}, Ar = { orbits: Ai, globe: ki, rubik: Ci, wave: Ei, web: _i, braid: wi, ribbon: Bs, ring: Bs, morph: Li };
Object.fromEntries(Object.entries(Ar).map(([n, s]) => [n, (t, r, a, i, o) => Tr(t, s(r, a, o), i)]));
const zi = { working: "orbits", searching: "globe", solving: "rubik", listening: "wave", connecting: "web", weaving: "braid", composing: "ribbon", breathing: "ring", shaping: "morph" }, Oi = { orbits: { 64: { speed: 1.885, count: 1, size: 1 }, 32: { speed: 2.9072, count: 0.4251, size: 1.6849 }, 20: { speed: 3.9, count: 0.238, size: 2.4 } }, globe: { 64: { speed: 2.015, count: 0.42, size: 1.15, extra: { scanMul: 4.08, dimBase: 0.45 } }, 32: { speed: 2.3803, count: 0.1839, size: 1.4769, extra: { scanMul: 4.2301, dimBase: 0.45 } }, 20: { speed: 2.665, count: 0.105, size: 1.75, extra: { scanMul: 4.335, dimBase: 0.45 } } }, rubik: { 64: { speed: 1.82, count: 0.35, size: 1.05 }, 32: { speed: 1.8964, count: 0.1537, size: 1.4951 }, 20: { speed: 1.95, count: 0.088, size: 1.9 } }, wave: { 64: { speed: 4.388, count: 0.341, size: 1 }, 32: { speed: 4.1512, count: 0.169, size: 1.3232 }, 20: { speed: 3.998, count: 0.105, size: 1.6 } }, web: { 64: { speed: 3.315, count: 1.35, size: 0.95 }, 32: { speed: 5.0104, count: 0.4942, size: 1.2571 }, 20: { speed: 6.63, count: 0.25, size: 1.52 } }, braid: { 64: { speed: 1.625, count: 0.5, size: 1 }, 32: { speed: 2.2234, count: 0.2056, size: 1.2011 }, 20: { speed: 2.75, count: 0.1125, size: 1.36 } }, ribbon: { 64: { speed: 2.34, count: 0.25, size: 0.85, extra: { spin: 0, bandMul: 3.9, wobMul: 1 } }, 32: { speed: 2.7776, count: 0.0969, size: 0.9766, extra: { spin: 0, bandMul: 4.49, wobMul: 1 } }, 20: { speed: 3.12, count: 0.051, size: 1.073, extra: { spin: 0, bandMul: 4.94, wobMul: 1 } } }, ring: { 64: { speed: 3.24, count: 0.25, size: 0.956, extra: { spin: 0, bandMul: 3.627, wobMul: 0.368 } }, 32: { speed: 3.5517, count: 0.0678, size: 1.31, extra: { spin: 0, bandMul: 3.8265, wobMul: 0.4751 } }, 20: { speed: 3.78, count: 0.028, size: 1.622, extra: { spin: 0, bandMul: 3.968, wobMul: 0.565 } } }, morph: { 64: { speed: 2.405, count: 0.702, size: 0.395, extra: { spread: 1.45 } }, 32: { speed: 2.2057, count: 0.5937, size: 0.6916, extra: { spread: 1.45 } }, 20: { speed: 2.08, count: 0.53, size: 1.011, extra: { spread: 1.45 } } } }, Hs = /* @__PURE__ */ new Map();
function Fi(n, s) {
  const t = `${n}-${s}`, r = Hs.get(t);
  if (r) return r;
  const a = zi[n], i = Oi[a][s];
  let o = { ...ji[a] };
  i.count !== 1 && (o = Rr(o, i.count)), i.size !== 1 && (o = Pr(o, i.size)), i.extra && (o = { ...o, ...i.extra });
  const c = { mode: a, speed: i.speed, opts: o };
  return Hs.set(t, c), c;
}
function $i(n) {
  let s = n;
  for (; s; ) {
    const t = s.getAttribute("data-theme");
    if (t === "dark") return true;
    if (t === "light") return false;
    if (s.classList.contains("dark")) return true;
    if (s.classList.contains("light")) return false;
    s = s.parentElement;
  }
  return null;
}
function Ui() {
  return typeof matchMedia > "u" || matchMedia("(prefers-color-scheme: dark)").matches;
}
function qi(n, s) {
  const [t, r] = x.useState(true);
  return x.useEffect(() => {
    if (n === "dark") {
      r(true);
      return;
    }
    if (n === "light") {
      r(false);
      return;
    }
    const a = () => {
      const u = $i(s.current);
      r(u ?? Ui());
    };
    a();
    const i = typeof matchMedia < "u" ? matchMedia("(prefers-color-scheme: dark)") : null, o = () => a();
    i == null || i.addEventListener("change", o);
    let c = null;
    return typeof MutationObserver < "u" && s.current && (c = new MutationObserver(a), c.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"], subtree: true })), () => {
      i == null || i.removeEventListener("change", o), c == null || c.disconnect();
    };
  }, [n, s]), t;
}
function Ki() {
  const [n, s] = x.useState(false);
  return x.useEffect(() => {
    if (typeof matchMedia > "u") return;
    const t = matchMedia("(prefers-reduced-motion: reduce)");
    s(t.matches);
    const r = (a) => s(a.matches);
    return t.addEventListener("change", r), () => t.removeEventListener("change", r);
  }, []), n;
}
const Fe = Object.freeze({ reach: 160, strength: 11, deform: 19, taper: 1.95, curve: 2.8, falloff: 24, smoothing: 0.3, handover: 0.6, squash: 1.2, blur: 1, fadeMs: 180 });
let We = null, It = null, Bt = null, Ws = 0, _r = 0, rn = false, ts = "", ns = 0;
function Bi(n) {
  if (n === We || (We = n, It = null, Bt = null, rn = false, ns = 0, _r = typeof window < "u" && window.devicePixelRatio || 1, Tt(), !n || typeof Image > "u")) return;
  const s = new Image();
  s.decoding = "async", s.onload = () => {
    We === n && (It = s, Ln());
  }, s.src = n.src;
}
const $t = /* @__PURE__ */ new Set();
let Ht = false, ut = 0, ss = 0, He = Number.NaN, wt = Number.NaN, rs = 0, as = 0, at = 0, Oe = null, Sn = true, an = false;
function Hi(n, s = true) {
  const t = s === true ? {} : s;
  t.sprite && Bi(t.sprite);
  const r = { el: n, opts: { reach: Math.max(1, t.reach ?? Fe.reach), strength: Math.max(0, Math.min(64, t.strength ?? Fe.strength)), deform: Math.max(0, Math.min(32, t.deform ?? Fe.deform)), taper: Math.max(1, Math.min(4, t.taper ?? Fe.taper)), curve: Math.max(1, Math.min(4, t.curve ?? Fe.curve)), falloff: Math.max(2, Math.min(200, t.falloff ?? Fe.falloff)), smoothing: Vs(t.smoothing ?? Fe.smoothing), handover: Vs(t.handover ?? Fe.handover), squash: Math.max(0, Math.min(3, t.squash ?? Fe.squash)), blur: Math.max(0, Math.min(24, t.blur ?? Fe.blur)), fadeMs: Math.max(1, t.fadeMs ?? Fe.fadeMs) } };
  return $t.add(r), Yi(), Ln(), () => {
    $t.delete(r), Oe === r && (Oe = null), $t.size === 0 && queueMicrotask(() => {
      $t.size === 0 && Gi();
    });
  };
}
const Vs = (n) => Math.max(0, Math.min(1, n)), kn = (n) => n.opts, Zt = (n) => typeof window.matchMedia == "function" && window.matchMedia(n).matches;
function Wi() {
  if (rn) return ts || "disabled by a fail-safe";
  if (!We) return "no pointer sprite set";
  if (!It) return "pointer sprite still loading";
  if (Zt("(prefers-reduced-motion: reduce)")) return "prefers-reduced-motion is on";
  if (Zt("(forced-colors: active)")) return "forced colours are active";
  if (!Zt("(pointer: fine)") || !Zt("(hover: hover)")) return "no fine pointer";
  if ((window.devicePixelRatio || 1) !== _r) return "display scale changed since the sprite was set — reload";
  const n = window.visualViewport;
  return n && Math.abs(n.scale - 1) > 1e-3 ? "page is zoomed" : null;
}
function Vi() {
  return Wi() === null;
}
function Yi() {
  Ht || $t.size === 0 || typeof document > "u" || Zt("(pointer: fine)") && (Ht = true, document.addEventListener("pointermove", zr, { passive: true }), document.addEventListener("pointerleave", lt), document.addEventListener("pointercancel", lt), document.addEventListener("keydown", Or, { passive: true }), document.addEventListener("visibilitychange", lt), window.addEventListener("blur", lt));
}
function Gi() {
  Ht && (Ht = false, document.removeEventListener("pointermove", zr), document.removeEventListener("pointerleave", lt), document.removeEventListener("pointercancel", lt), document.removeEventListener("keydown", Or), document.removeEventListener("visibilitychange", lt), window.removeEventListener("blur", lt), ut !== 0 && (cancelAnimationFrame(ut), ut = 0), Oe = null, at = 0, Tt(), Qe && (Qe.remove(), Qe = null, et = null, In = null), kt && (kt.remove(), kt = null));
}
function zr(n) {
  Sn = n.pointerType === "mouse" || n.pointerType === "", an = false, fs++, He = rs = n.clientX, wt = as = n.clientY, hn && (hn = false, on(), cn = 0, ln = 0, Nt = Ut = Number.NaN), Ln();
}
function Or() {
  an = true, Tt();
}
function lt() {
  He = wt = Number.NaN, Ln();
}
function Ln() {
  !Ht || ut !== 0 || (ss = performance.now(), ut = requestAnimationFrame(cs));
}
let Qe = null, et = null, In = null, Wt = false;
const Et = "thinking-orb-gravity-hide";
let kt = null, un = false;
const Ys = /* @__PURE__ */ new WeakMap();
let fs = 0, ps = -1, is = 0, Fr = -1;
function Ji() {
  if (Qe) return true;
  const n = document.createElement("div");
  n.className = "thinking-orb-gravity-cursor", n.setAttribute("aria-hidden", "true"), n.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:2147483001;will-change:transform;display:none";
  const s = document.createElement("canvas");
  s.style.display = "block", n.appendChild(s), document.body.appendChild(n);
  const t = s.getContext("2d");
  return t ? (Qe = n, et = s, In = t, os = 0, true) : (n.remove(), false);
}
function Xi() {
  kt || (kt = document.createElement("style"), kt.textContent = `html.${Et}, html.${Et} * { cursor: none !important; }`, document.head.appendChild(kt));
}
function Qi(n) {
  const s = Ys.get(n);
  if (s) return s;
  const t = document.documentElement, r = t.classList.contains(Et);
  r && t.classList.remove(Et);
  const a = getComputedStyle(n).cursor;
  return r && t.classList.add(Et), Ys.set(n, a), a;
}
function Gs(n, s) {
  const t = document.elementFromPoint(n, s);
  if (!t) return false;
  const r = Qi(t);
  return r !== "auto" && r !== "default" ? (gs(), false) : (un || (Xi(), document.documentElement.classList.add(Et), un = true, ps = fs, Fr = is), true);
}
function gs() {
  un && (document.documentElement.classList.remove(Et), un = false, ps = -1);
}
function on() {
  Qe && Wt && (Qe.style.display = "none", Wt = false);
}
const Zi = 500;
let Js = Number.NEGATIVE_INFINITY, hn = false;
function Tt() {
  hn = false, gs(), on(), cn = 0, ln = 0, Nt = Ut = Number.NaN;
}
const Ct = { cx: 0, cy: 0, r: 0 };
let cn = 0, ln = 0, Nt = Number.NaN, Ut = Number.NaN;
const gt = 48, Xs = 10;
let zt = null, Yn = null, xt = null, vt = null, qt = null, os = 0, Qs = 0, Zs = 0;
function eo(n) {
  if (!It || !We) return null;
  const s = document.createElement("canvas");
  s.width = Math.ceil(We.width * n), s.height = Math.ceil(We.height * n);
  const t = s.getContext("2d", { willReadFrequently: true });
  return t ? (t.scale(n, n), t.drawImage(It, 0, 0, We.width, We.height), t.getImageData(0, 0, s.width, s.height)) : null;
}
function to(n, s, t, r, a, i, o) {
  if (!Bt || !qt) return;
  const c = qt.width, u = qt.height, m = Bt, f = m.width, p = m.height, h = m.data, v = qt.data;
  v.fill(0);
  const y = Math.max(1, Math.hypot(f, p)), L = i - r, b = o - a, I = Math.hypot(L, b) || 1, $ = L / I, C = b / I, A = Math.max(0, Math.floor(t + Math.min(0, n * $) - 3)), z = Math.min(c, Math.ceil(t + f + Math.max(0, n * $) + 3)), B = Math.max(0, Math.floor(t + Math.min(0, n * C) - 3)), _ = Math.min(u, Math.ceil(t + p + Math.max(0, n * C) + 3));
  for (let D = B; D < _; D++) for (let q = A; q < z; q++) {
    const E = (D * c + q) * 4;
    let H = q - t, O = D - t;
    if (n > 0.01) {
      let ae = q, ie = D, le = 0, xe = 0, oe = 0, ue = 1;
      for (let we = 0; we < 7; we++) {
        const fe = Math.hypot(ae - r, ie - a) / y;
        le = n * Math.pow(Math.min(1, fe), s), xe = i - ae, oe = o - ie, ue = Math.hypot(xe, oe) || 1, ae += (q - le * xe / ue - ae) * 0.5, ie += (D - le * oe / ue - ie) * 0.5;
      }
      const je = ae + le * xe / ue - q, ve = ie + le * oe / ue - D;
      if (je * je + ve * ve > 2.25) {
        v[E] = v[E + 1] = v[E + 2] = v[E + 3] = 0;
        continue;
      }
      H = ae - t, O = ie - t;
    }
    const G = Math.floor(H), J = Math.floor(O);
    if (G < -1 || J < -1 || G >= f || J >= p) {
      v[E] = v[E + 1] = v[E + 2] = v[E + 3] = 0;
      continue;
    }
    const V = H - G, X = O - J;
    let re = 0, ce = 0, Z = 0, ee = 0;
    for (let ae = 0; ae < 4; ae++) {
      const ie = G + (ae & 1), le = J + (ae >> 1);
      if (ie < 0 || le < 0 || ie >= f || le >= p) continue;
      const xe = (ae & 1 ? V : 1 - V) * (ae >> 1 ? X : 1 - X), oe = (le * f + ie) * 4, ue = xe * h[oe + 3];
      re += h[oe] * ue, ce += h[oe + 1] * ue, Z += h[oe + 2] * ue, ee += ue;
    }
    ee > 0 ? (v[E] = re / ee, v[E + 1] = ce / ee, v[E + 2] = Z / ee, v[E + 3] = ee) : v[E] = v[E + 1] = v[E + 2] = v[E + 3] = 0;
  }
}
function er(n, s, t) {
  if (!In || !et || !Qe || !We || !It) return;
  const r = We, a = kn(n), i = Math.min(3, window.devicePixelRatio || 1);
  if (zt || (zt = document.createElement("canvas"), Yn = zt.getContext("2d")), xt || (xt = document.createElement("canvas"), vt = xt.getContext("2d")), !Yn || !vt || ((!Bt || Ws !== i) && (Bt = eo(i), Ws = i), !Bt)) return;
  if (i !== os || r.width !== Qs || r.height !== Zs) {
    os = i, Qs = r.width, Zs = r.height;
    const X = Math.ceil((r.width + 2 * gt) * i), re = Math.ceil((r.height + 2 * gt) * i);
    et.width = zt.width = xt.width = X, et.height = zt.height = xt.height = re, et.style.width = `${r.width + 2 * gt}px`, et.style.height = `${r.height + 2 * gt}px`, qt = vt.createImageData(X, re);
  }
  const o = et.width, c = et.height, u = Math.pow(s, a.curve), m = 1 - Math.exp(-t / (0.012 + a.smoothing * 0.14));
  cn += (a.strength * u - cn) * m, ln += (a.deform * u - ln) * m;
  let f = cn * i, p = ln * i;
  if (Number.isNaN(Nt)) Nt = Ct.cx, Ut = Ct.cy;
  else {
    const X = 1 - Math.exp(-t / (0.05 + a.handover * 0.6));
    Nt += (Ct.cx - Nt) * X, Ut += (Ct.cy - Ut) * X;
  }
  const h = gt * i, v = h + r.hotX * i, y = h + r.hotY * i, L = v + (Nt - rs) * i, b = y + (Ut - as) * i, I = Math.hypot(L - v, b - y) || 1, $ = (L - v) / I, C = (b - y) / I, A = a.falloff * i;
  if (a.squash > 0) {
    const X = Math.hypot(r.width * 0.5 - r.hotX, r.height - r.hotY) || 1, re = (r.width * 0.5 - r.hotX) / X, ce = (r.height - r.hotY) / X, Z = Math.max(0, -($ * re + C * ce)), ee = 1 + a.squash * Z;
    f *= ee, p *= ee;
  }
  const z = Math.ceil(Math.max(p, 1)) + 4, B = Math.floor(Math.min(h, h + $ * f) - z), _ = Math.floor(Math.min(h, h + C * f) - z), D = Math.ceil(Math.max(h, h + $ * f) + r.width * i + z), q = Math.ceil(Math.max(h, h + C * f) + r.height * i + z), E = Math.max(0, B), H = Math.max(0, _), O = Math.min(o, D) - E, G = Math.min(c, q) - H;
  p > 0.01 ? (to(p, a.taper, h, v, y, L, b), vt.putImageData(qt, 0, 0, E, H, O, G)) : (vt.setTransform(1, 0, 0, 1, 0, 0), vt.clearRect(0, 0, o, c), vt.drawImage(It, h, h, r.width * i, r.height * i));
  const J = In, V = Yn;
  if (J.setTransform(1, 0, 0, 1, 0, 0), J.clearRect(0, 0, o, c), J.globalAlpha = 1, J.globalCompositeOperation = "source-over", J.drawImage(xt, 0, 0), f > 0.5) {
    const X = h + r.width * i * 0.42, re = h + r.height * i * 0.5, ce = A / 2, Z = V.createLinearGradient(X - $ * ce, re - C * ce, X + $ * ce, re + C * ce);
    Z.addColorStop(0, "rgba(0,0,0,0)"), Z.addColorStop(1, "rgba(0,0,0,1)");
    for (let ee = Xs; ee >= 1; ee--) {
      const ae = ee / Xs;
      V.setTransform(1, 0, 0, 1, 0, 0), V.globalCompositeOperation = "source-over", V.globalAlpha = 1, V.clearRect(E, H, O, G), V.drawImage(xt, E, H, O, G, E + $ * f * ae, H + C * f * ae, O, G), V.globalCompositeOperation = "destination-in", V.fillStyle = Z, V.fillRect(E, H, O, G), J.globalCompositeOperation = "destination-over", J.globalAlpha = Math.pow(1 - ae, 1.6) * 0.9, a.blur > 0 && (J.filter = `blur(${(a.blur * Math.sqrt(ae) * i).toFixed(2)}px)`), J.drawImage(zt, E, H, O, G, E, H, O, G);
    }
    J.filter = "none", J.globalAlpha = 1, J.globalCompositeOperation = "source-over";
  }
  Qe.style.transform = `translate3d(${(rs - r.hotX - gt).toFixed(2)}px,${(as - r.hotY - gt).toFixed(2)}px,0)`, Wt || (Qe.style.display = "", Wt = true);
}
function cs(n) {
  if (ut = 0, !Ht) return;
  const s = performance.now();
  try {
    no(n);
  } catch (r) {
    rn = true, ts = `disabled after an error (${r instanceof Error ? r.message : String(r)})`, Tt(), Oe = null, typeof console < "u" && console.warn("thinking-orbs: gravity disabled after error", r);
    return;
  }
  const t = performance.now() - s;
  t > 12 ? ++ns >= 30 && !rn && (rn = true, ts = `disabled after slow frames (~${Math.round(t)}ms each)`, Tt()) : ns = 0;
}
function no(n) {
  const s = Math.min(0.05, Math.max(1e-3, (n - ss) / 1e3));
  ss = n, is++;
  let t = null, r = 0;
  if (!Number.isNaN(He) && Vi()) {
    let c = Number.POSITIVE_INFINITY;
    for (const u of $t) {
      if (!u.el.isConnected) continue;
      const m = u.el.getBoundingClientRect();
      if (m.width <= 0) continue;
      const f = m.left + m.width / 2, p = m.top + m.height / 2, h = Math.min(m.width, m.height) / 2, v = kn(u).reach;
      if (He < f - h - v || He > f + h + v || wt < p - h - v || wt > p + h + v) continue;
      const y = Math.hypot(He - f, wt - p) - h;
      y <= v && y < c && (c = y, t = u, Ct.cx = f, Ct.cy = p, Ct.r = h);
    }
    if (t) {
      const u = 1 - Math.max(0, c) / kn(t).reach;
      r = u * u * (3 - 2 * u), Js = n;
    }
  }
  const a = Oe ?? t, i = a ? kn(a).fadeMs : Fe.fadeMs, o = 1 - Math.exp(-(s * 1e3) / (i / 3));
  if (at += (r - at) * o, t && t !== Oe && (Oe = t), !t && at < 2e-3) {
    if (at = 0, Oe && un && !hn && Sn && !an && !Number.isNaN(He)) {
      if (n - Js < Zi) {
        Gs(He, wt) ? er(Oe, 0, s) : on(), ut = requestAnimationFrame(cs);
        return;
      }
      if (Wt) {
        gs(), hn = true, Oe = null;
        return;
      }
    }
    Oe = null, Tt();
    return;
  }
  Oe && (at > 2e-3 && Sn && !an && !Number.isNaN(He) && Ji() && Gs(He, wt) ? ps === fs && is - Fr < 2 && !Wt ? on() : er(Oe, at, s) : at > 2e-3 && !Number.isNaN(He) && Sn && !an ? on() : Tt(), ut = requestAnimationFrame(cs));
}
function so(n) {
  if (!n) return;
  const s = n.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (s) {
    let r = s[1];
    r.length === 3 && (r = r.replace(/./g, (i) => i + i));
    const a = parseInt(r, 16);
    return { r: a >> 16 & 255, g: a >> 8 & 255, b: a & 255 };
  }
  const t = n.trim().match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (t) return { r: Number(t[1]), g: Number(t[2]), b: Number(t[3]) };
}
const ro = { working: "Working…", searching: "Searching…", solving: "Solving…", listening: "Listening…", connecting: "Connecting…", weaving: "Weaving…", composing: "Composing…", breathing: "Thinking…", shaping: "Shaping…" };
function $r({ state: n = "working", size: s = 64, theme: t = "auto", speed: r = 1, paused: a = false, color: i, dots: o = 1, dotSize: c = 1, opts: u, frame: m, gravity: f, style: p, "aria-label": h, ...v }) {
  const y = x.useRef(null), L = u ? JSON.stringify(u) : "", b = qi(t, y), I = f ? JSON.stringify(f) : "";
  x.useEffect(() => {
    const C = y.current;
    if (!(!C || !f)) return Hi(C, f === true ? true : f);
  }, [I]);
  const $ = Ki();
  return x.useEffect(() => {
    const C = y.current;
    if (!C) return;
    const A = Math.min(2, typeof devicePixelRatio < "u" && devicePixelRatio || 1);
    C.width = Math.round(s * A), C.height = Math.round(s * A);
    const z = C.getContext("2d");
    if (!z) return;
    const { mode: B, speed: _, opts: D } = Fi(n, s);
    let q = o !== 1 ? Rr(D, Math.max(0.1, o)) : D;
    c !== 1 && (q = Pr(q, Math.max(0.1, c))), u && (q = { ...q, ...u });
    const E = m ?? Ar[B], H = so(i), O = _ * r, G = (ie) => {
      z.setTransform(A, 0, 0, A, 0, 0), z.clearRect(0, 0, s, s), Tr(z, E(s, ie, q), b, H);
    };
    if ($) {
      G(0.6);
      return;
    }
    let J = 0, V = false;
    const X = () => {
      G(performance.now() / 1e3 * O), V && (J = requestAnimationFrame(X));
    }, re = () => {
      V || a || (V = true, J = requestAnimationFrame(X));
    }, ce = () => {
      V = false, cancelAnimationFrame(J);
    };
    G(performance.now() / 1e3 * O);
    let Z = true;
    const ee = typeof IntersectionObserver < "u" ? new IntersectionObserver(([ie]) => {
      Z = ie.isIntersecting, Z && document.visibilityState !== "hidden" ? re() : ce();
    }) : null;
    ee == null || ee.observe(C);
    const ae = () => {
      document.visibilityState === "hidden" ? ce() : Z && re();
    };
    return document.addEventListener("visibilitychange", ae), ee || re(), () => {
      ce(), ee == null || ee.disconnect(), document.removeEventListener("visibilitychange", ae);
    };
  }, [n, s, b, r, a, $, i, o, c, L, m]), e.jsx("canvas", { ref: y, role: "img", "aria-label": h ?? ro[n], style: { width: s, height: s, display: "block", ...p }, ...v });
}
const ao = 500;
function tr(n) {
  if (!n) return 0;
  let s = 0, t = 0;
  for (const r of n) {
    const a = r.codePointAt(0) ?? 0;
    a >= 11904 ? s++ : a !== 10 && a !== 13 && t++;
  }
  return Math.ceil(s * 0.62 + t * 0.26);
}
const ls = mn()(Rn((n) => ({ entries: [], add: (s) => n((t) => ({ entries: [{ ...s, id: Math.random().toString(36).slice(2, 10) }, ...t.entries].slice(0, ao) })), clear: () => n({ entries: [] }) }), { name: "deepseek-usage", partialize: (n) => ({ entries: n.entries }) })), io = (n) => ls.getState().add(n);
function nr(n) {
  const s = new Date(n);
  return s.setHours(0, 0, 0, 0), s.getTime();
}
function oo(n, s) {
  const t = nr(Date.now()), r = [];
  for (let i = s - 1; i >= 0; i--) {
    const o = t - i * 864e5;
    r.push({ day: o, count: 0, pTok: 0, cTok: 0, ms: 0, ok: 0 });
  }
  const a = r[0].day;
  for (const i of n) {
    const o = Math.round((nr(i.t) - a) / 864e5);
    if (o < 0 || o >= r.length) continue;
    const c = r[o];
    c.count++, c.pTok += i.pTok, c.cTok += i.cTok, c.ms += i.ms, i.ok && c.ok++;
  }
  return r;
}
function co(n) {
  let s = 0, t = 0, r = 0, a = 0, i = 0;
  for (const o of n) s++, t += o.pTok, r += o.cTok, a += o.ms, o.ok && i++;
  return { count: s, pTok: t, cTok: r, msAvg: s ? Math.round(a / s) : 0, okRate: s ? Math.round(i / s * 100) : 0 };
}
function bt({ options: n, value: s, onChange: t, label: r, compact: a }) {
  const i = Math.max(0, n.findIndex((m) => m.value === s)), o = x.useRef(null), [c, u] = x.useState(false);
  return x.useEffect(() => {
    const m = requestAnimationFrame(() => u(true));
    return () => cancelAnimationFrame(m);
  }, []), e.jsxs("div", { ref: o, className: "seg-tabs" + (a ? " compact" : "") + (c ? " ready" : ""), style: { "--seg-count": n.length, "--seg-index": i }, role: "radiogroup", "aria-label": r, children: [e.jsx("span", { className: "seg-indicator", "aria-hidden": "true" }), n.map((m) => {
    const f = m.value === s;
    return e.jsx("button", { type: "button", role: "radio", "aria-checked": f, tabIndex: f ? 0 : -1, className: "seg-item" + (f ? " on" : ""), onClick: () => t(m.value), onKeyDown: (p) => {
      var y, L;
      if (p.key !== "ArrowLeft" && p.key !== "ArrowRight") return;
      p.preventDefault();
      const h = (i + (p.key === "ArrowRight" ? 1 : -1) + n.length) % n.length;
      t(n[h].value);
      const v = (y = o.current) == null ? void 0 : y.querySelectorAll(".seg-item");
      (L = v == null ? void 0 : v[h]) == null || L.focus();
    }, children: m.label }, String(m.value));
  })] });
}
const Gn = [{ id: "working", name: "运转", desc: "粒子沿倾斜轨道绕球旋转，通用等待" }, { id: "searching", name: "搜索", desc: "扫描线掠过点阵地球，适合联网查资料" }, { id: "solving", name: "推演", desc: "点阵打乱再复位，适合深度推理" }, { id: "listening", name: "聆听", desc: "波形滚过纬线环，适合语音/等待输入" }, { id: "connecting", name: "连线", desc: "节点逐步连成网络，适合连接服务" }, { id: "weaving", name: "编织", desc: "三股链绕球编织，节奏舒缓" }, { id: "composing", name: "撰写", desc: "多带丝带波动，适合写长回复" }, { id: "breathing", name: "呼吸", desc: "圆环缓慢变形，最安静低调" }, { id: "shaping", name: "塑形", desc: "轮廓在圆、三角、方之间渐变" }], sr = [{ value: 0.5, label: "慢（0.5×）" }, { value: 1, label: "标准（1×）" }, { value: 1.5, label: "快（1.5×）" }], lo = { auto: "跟随系统", light: "浅色", dark: "深色" }, Qt = (n) => n >= 1e4 ? (n / 1e3).toFixed(1) + "k" : String(n);
function uo({ onClose: n }) {
  const { settings: s, update: t, addProfile: r, updateProfile: a, removeProfile: i, setActiveProfile: o } = ke(), c = ls((l) => l.entries), u = pe((l) => l.clearAll), m = pe((l) => l.replaceConversations), f = pe((l) => l.mergeConversations), [p, h] = x.useState("home");
  x.useEffect(() => (window.__dshSubBack = () => p !== "home" ? (h("home"), true) : false, () => {
    delete window.__dshSubBack;
  }), [p]);
  const [v, y] = x.useState("idle"), [L, b] = x.useState(null), [I, $] = x.useState(null), [C, A] = x.useState({}), [z, B] = x.useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches), _ = s.theme === "dark" || s.theme === "auto" && z;
  x.useEffect(() => {
    var d;
    const l = window.matchMedia("(prefers-color-scheme: dark)"), k = () => B(l.matches);
    return (d = l.addEventListener) == null || d.call(l, "change", k), () => {
      var N;
      return (N = l.removeEventListener) == null ? void 0 : N.call(l, "change", k);
    };
  }, []);
  const D = x.useMemo(() => s.styleId === "ink" || s.theme === "dark" ? "dark" : s.theme === "light" ? "light" : typeof window < "u" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", [s.theme, s.styleId]), q = (l) => A((k) => ({ ...k, [l]: !k[l] })), [E, H] = x.useState(null), [O, G] = x.useState(""), [J, V] = x.useState(false), [X, re] = x.useState(false), ce = x.useRef(null), applyImport = async (replace) => {
    if (X) return;
    re(true);
    try {
      const count = await importBackup(E, replace, { chat: pe, settings: Z, current: () => ke.getState().settings, flush: dt, reset: resetTasks, id: _t, write: writeImages, remove: yn });
      H(null);
      G("已导入 " + count + " 个会话");
    } catch (error) {
      Re("导入失败：" + error.message, "error");
    } finally {
      re(false);
    }
  }, Z = (l) => {
    if (!l || typeof l != "object") return;
    const k = ke.getState().settings, d = { ...k }, N = ["baseUrl", "apiKey", "model", "systemPrompt", "activeProfileId", "apiKind", "density"];
    for (const F of N) typeof l[F] == "string" && (d[F] = l[F]);
    const w = (F, se, K) => typeof F == "string" && se.includes(F) ? F : K;
    d.theme = w(l.theme, ["light", "dark", "auto"], "auto"), d.lang = w(l.lang, ["zh", "en"], "zh"), d.thinkingLevel = w(l.thinkingLevel, Qn.map((F) => F.value), "off"), d.scheme = w(l.scheme, Ps.map((F) => F.id), "ink"), d.styleId = w(l.styleId, Rs.map((F) => F.id), "minimal"), d.loaderState = w(l.loaderState, Gn.map((F) => F.id), "working"), d.streamSendMode = w(l.streamSendMode, ["off", "queue", "interject"], "off"), d.loaderSize = l.loaderSize === 20 || l.loaderSize === 64 ? l.loaderSize : 32;
    for (const F of ["temperature", "maxTokens", "pasteToTxt", "loaderSpeed", "textScale"]) typeof l[F] == "number" && isFinite(l[F]) && (d[F] = l[F]);
    d.temperature = Math.min(2, Math.max(0, Number(d.temperature) || 0)), d.maxTokens = Math.min(2e5, Math.max(1, Math.round(Number(d.maxTokens) || 16384)));
    for (const F of ["stream", "webSearch", "newChatOnLaunch", "enterToSend", "autoTitle", "glass"]) typeof l[F] == "boolean" && (d[F] = l[F]);
    Array.isArray(l.profiles) && l.profiles.length && (d.profiles = l.profiles.filter((F) => F && typeof F.id == "string" && typeof F.baseUrl == "string")), l.search && typeof l.search == "object" && (d.search = { ...k.search, ...l.search }), ke.setState({ settings: d });
  }, [ee, ae] = x.useState(null), [ie, le] = x.useState({}), [xe, oe] = x.useState(null), [ue, je] = x.useState({}), [ve, we] = x.useState({}), fe = async (l) => {
    const k = s.profiles.find((d) => d.id === l);
    if (k) {
      oe(l), we((d) => ({ ...d, [l]: "" }));
      try {
        const d = { ...s, baseUrl: k.baseUrl, apiKey: k.apiKey, model: k.model }, N = await Kn(d);
        le((w) => ({ ...w, [l]: N })), N.length === 0 && we((w) => ({ ...w, [l]: "接口未返回任何模型" }));
      } catch (d) {
        we((N) => ({ ...N, [l]: (d == null ? void 0 : d.message) || "获取失败，请检查地址和 Key" }));
      } finally {
        oe(null);
      }
    }
  }, Ne = async () => {
    y("testing");
    try {
      const l = s.profiles.find((k) => k.id === s.activeProfileId) ?? s;
      await Kn({ ...s, baseUrl: l.baseUrl, apiKey: l.apiKey, model: l.model }), y("ok");
    } catch {
      y("fail");
    }
  }, Pe = async (l) => {
    const k = s.profiles.find((d) => d.id === l);
    if (k) {
      je((d) => ({ ...d, [l]: "testing" }));
      try {
        await Kn({ ...s, baseUrl: k.baseUrl, apiKey: k.apiKey, model: k.model }), je((d) => ({ ...d, [l]: "ok" }));
      } catch {
        je((d) => ({ ...d, [l]: "fail" }));
      }
    }
  }, j = () => {
    var l, k, d, N;
    return e.jsxs(e.Fragment, { children: [e.jsxs("header", { className: "settings-header", children: [e.jsx("button", { className: "icon-btn", onClick: n, title: "返回", children: e.jsx(Xe, { size: 18 }) }), e.jsx("h2", { children: "设置" })] }), e.jsx("div", { className: "settings-body", children: [e.jsxs("div", { className: "settings-section", children: [e.jsx("div", { className: "settings-section-title", children: "模型与对话" }), e.jsxs("div", { className: "settings-list", children: [e.jsxs("button", { className: "settings-item", onClick: () => h("model"), children: [e.jsx("span", { className: "settings-item-icon", children: e.jsx(vr, { size: 16 }) }), e.jsxs("span", { className: "settings-item-text", children: [e.jsx("span", { className: "settings-item-title", children: "模型接入" }), e.jsx("span", { className: "settings-item-sub", children: s.baseUrl.replace(/^https?:\/\//, "") })] }), e.jsx(Ge, { size: 15, className: "settings-item-arrow" })] }), e.jsxs("button", { className: "settings-item", onClick: () => h("search"), children: [e.jsx("span", { className: "settings-item-icon", children: e.jsx(yr, { size: 16 }) }), e.jsxs("span", { className: "settings-item-text", children: [e.jsx("span", { className: "settings-item-title", children: "联网搜索" }), e.jsxs("span", { className: "settings-item-sub", children: [((l = Xt[s.search.provider]) == null ? void 0 : l.label) ?? "未配置", s.search.apiKey ? " · 已配置" : " · 未配置 Key"] })] }), e.jsx(Ge, { size: 15, className: "settings-item-arrow" })] }), e.jsxs("button", { className: "settings-item", onClick: () => h("params"), children: [e.jsx("span", { className: "settings-item-icon", children: e.jsx(Wa, { size: 16 }) }), e.jsxs("span", { className: "settings-item-text", children: [e.jsx("span", { className: "settings-item-title", children: "对话参数" }), e.jsxs("span", { className: "settings-item-sub", children: ["温度 ", s.temperature, " · 最大 ", s.maxTokens] })] }), e.jsx(Ge, { size: 15, className: "settings-item-arrow" })] })] })] }), e.jsxs("div", { className: "settings-section", children: [e.jsx("div", { className: "settings-section-title", children: "外观与动效" }), e.jsxs("div", { className: "settings-list", children: [e.jsxs("button", { className: "settings-item", onClick: () => h("general"), children: [e.jsx("span", { className: "settings-item-icon", children: e.jsx(Va, { size: 16 }) }), e.jsxs("span", { className: "settings-item-text", children: [e.jsx("span", { className: "settings-item-title", "data-entry": "appearance", children: "外观" }), e.jsxs("span", { className: "settings-item-sub", children: [((k = Ps.find((w) => w.id === s.scheme)) == null ? void 0 : k.name) ?? "水墨黑", " · ", lo[s.theme] ?? s.theme] })] }), e.jsx(Ge, { size: 15, className: "settings-item-arrow" })] })] })] }), e.jsxs("div", { className: "settings-section", children: [e.jsx("div", { className: "settings-section-title", children: "使用与数据" }), e.jsxs("div", { className: "settings-list", children: [e.jsxs("button", { className: "settings-item", onClick: () => h("usage"), children: [e.jsx("span", { className: "settings-item-icon", children: e.jsx(Ga, { size: 16 }) }), e.jsxs("span", { className: "settings-item-text", children: [e.jsx("span", { className: "settings-item-title", children: "使用设置" }), e.jsx("span", { className: "settings-item-sub", children: "打开新对话 · Enter 发送 · 自动命名" })] }), e.jsx(Ge, { size: 15, className: "settings-item-arrow" })] }), e.jsxs("button", { className: "settings-item", onClick: () => h("stats"), children: [e.jsx("span", { className: "settings-item-icon", children: e.jsx(ei, { size: 16 }) }), e.jsxs("span", { className: "settings-item-text", children: [e.jsx("span", { className: "settings-item-title", children: "用量统计" }), e.jsxs("span", { className: "settings-item-sub", children: ["本地记录 · 今日 ", c.filter((w) => new Date(w.t).toDateString() === (/* @__PURE__ */ new Date()).toDateString()).length, " 次请求"] })] }), e.jsx(Ge, { size: 15, className: "settings-item-arrow" })] }), e.jsxs("button", { className: "settings-item", onClick: () => h("data"), children: [e.jsx("span", { className: "settings-item-icon", children: e.jsx(Ya, { size: 16 }) }), e.jsxs("span", { className: "settings-item-text", children: [e.jsx("span", { className: "settings-item-title", children: "数据管理" }), e.jsx("span", { className: "settings-item-sub", children: "清除所有对话" })] }), e.jsx(Ge, { size: 15, className: "settings-item-arrow" })] })] })] })] })] });
  }, S = ({ title: l }) => e.jsxs("header", { className: "settings-header", children: [e.jsx("button", { className: "icon-btn", onClick: () => h("home"), title: "返回设置", children: e.jsx(Xe, { size: 18 }) }), e.jsx("h2", { children: l })] });
  if (p === "search") {
    const l = s.search, k = [{ value: "bocha", label: Xt.bocha.label }, { value: "tavily", label: Xt.tavily.label }];
    return e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "联网搜索" }), e.jsxs("div", { className: "settings-body", children: [e.jsx("p", { className: "settings-note", children: "开启「联网搜索」后，提问时会先调用搜索接口取回结果，再交给模型结合回答。" }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "搜索服务" }), e.jsx("select", { value: l.provider, onChange: (d) => {
      const N = d.target.value;
      t({ search: { ...l, provider: N, baseUrl: Xt[N].baseUrl } });
    }, children: k.map((d) => e.jsx("option", { value: d.value, children: d.label }, d.value)) })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "API Base URL" }), e.jsx("input", { type: "text", value: l.baseUrl, onChange: (d) => t({ search: { ...l, baseUrl: d.target.value } }), placeholder: Xt[l.provider].baseUrl })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "API Key" }), e.jsxs("div", { className: "input-with-btn", children: [e.jsx("input", { type: C.search ? "text" : "password", value: l.apiKey, onChange: (d) => t({ search: { ...l, apiKey: d.target.value } }), placeholder: "搜索服务的 API Key" }), e.jsx("button", { className: "input-btn", onClick: () => q("search"), children: C.search ? "隐藏" : "显示" })] })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "每次取回结果数" }), e.jsx("input", { type: "number", min: 1, max: 10, value: l.maxResults, onChange: (d) => t({ search: { ...l, maxResults: Math.max(1, Math.min(10, Number(d.target.value) || 5)) } }) })] })] })] });
  }
  if (p === "model") return e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "模型接入" }), e.jsxs("div", { className: "settings-body", children: [e.jsx("p", { className: "settings-note", children: "可以保存多套配置，点选任意一套作为当前使用的模型接入。" }), s.profiles.map((l) => {
    var N;
    const k = l.id === s.activeProfileId, d = ee === l.id;
    return e.jsxs("div", { className: "profile-card" + (k ? " active" : "") + (d ? " open" : ""), children: [e.jsxs("div", { className: "profile-card-head", onClick: () => ae(d ? null : l.id), children: [e.jsx("button", { className: "profile-radio" + (k ? " on" : ""), onClick: (w) => {
      w.stopPropagation(), o(l.id);
    }, title: k ? "使用中" : "设为当前", children: k && e.jsx("span", { className: "profile-radio-dot" }) }), e.jsxs("span", { className: "profile-head-main", children: [e.jsx("span", { className: "profile-head-name", children: l.name || "未命名配置" }), e.jsxs("span", { className: "profile-head-model", children: [l.model || "未设置模型", l.thinking ? " · 思考" : ""] })] }), k && e.jsx("span", { className: "profile-badge", children: "使用中" }), s.profiles.length > 1 && e.jsx("button", { className: "profile-del", onClick: async (w) => {
      w.stopPropagation(), await st({ title: "删除配置", message: `删除「${l.name}」后不可恢复。`, confirmText: "删除", danger: true }) && i(l.id);
    }, title: "删除此配置", children: e.jsx(nn, { size: 14 }) }), e.jsx(Ge, { size: 15, className: "profile-chevron" + (d ? " open" : "") })] }), d && e.jsxs("div", { className: "profile-card-body", children: [e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "配置名称" }), e.jsx("input", { type: "text", value: l.name, onChange: (w) => a(l.id, { name: w.target.value }), placeholder: "配置名称" })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "API Base URL" }), e.jsx("input", { type: "text", value: l.baseUrl, onChange: (w) => a(l.id, { baseUrl: w.target.value }), placeholder: "https://api.deepseek.com" })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "API Key" }), e.jsxs("div", { className: "input-with-btn", children: [e.jsx("input", { type: C[l.id] ? "text" : "password", value: l.apiKey, onChange: (w) => a(l.id, { apiKey: w.target.value }), placeholder: "sk-..." }), e.jsx("button", { className: "input-btn", onClick: () => q(l.id), children: C[l.id] ? "隐藏" : "显示" })] })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "模型" }), e.jsxs("div", { className: "input-with-btn", children: [e.jsx("input", { type: "text", value: l.model, onChange: (w) => a(l.id, { model: w.target.value }), placeholder: "deepseek-chat" }), e.jsx("button", { className: "input-btn", onClick: () => {
      const w = ie[l.id];
      w && w.length > 0 ? le((F) => ({ ...F, [l.id]: [] })) : fe(l.id);
    }, disabled: xe === l.id, title: "从接口拉取可用模型", children: xe === l.id ? "获取中…" : (N = ie[l.id]) != null && N.length ? "收起" : "获取模型" })] }), ve[l.id] && e.jsx("div", { className: "form-error", children: ve[l.id] }), ie[l.id] && ie[l.id].length > 0 && e.jsx("div", { className: "model-picker", children: ie[l.id].map((w) => e.jsx("button", { className: "model-option" + (l.model === w ? " current" : ""), onClick: () => {
      a(l.id, { model: w }), le((F) => ({ ...F, [l.id]: [] }));
    }, children: w }, w)) })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "接口协议" }), e.jsxs("select", { value: l.apiKind ?? "chat", onChange: (w) => a(l.id, { apiKind: w.target.value }), children: [e.jsx("option", { value: "chat", children: "对话补全（/chat/completions）" }), e.jsx("option", { value: "responses", children: "Responses（/responses）" })] })] }), e.jsxs("div", { className: "form-toggle-row", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "思考类型模型" }), e.jsx("span", { className: "form-toggle-hint", children: "开启后输入框显示「思考」选项（无/低/中/高）" })] }), e.jsx("button", { className: "switch" + (l.thinking ? " on" : ""), onClick: () => a(l.id, { thinking: !l.thinking }), role: "switch", "aria-checked": l.thinking, "aria-label": "思考类型模型", children: e.jsx("span", { className: "switch-dot" }) })] }), e.jsx("div", { className: "profile-test-row", children: e.jsx("button", { className: "btn-secondary", onClick: () => Pe(l.id), disabled: ue[l.id] === "testing", children: ue[l.id] === "testing" ? "测试中…" : ue[l.id] === "ok" ? "连接正常" : ue[l.id] === "fail" ? "连接失败，请检查" : "测试连接" }) })] })] }, l.id);
  }), e.jsx("button", { className: "profile-add", onClick: r, children: "+ 新建配置" }), e.jsx("div", { className: "settings-actions", children: e.jsx("button", { className: "btn-secondary", onClick: Ne, disabled: v === "testing", children: v === "testing" ? "测试中…" : v === "ok" ? "连接正常" : v === "fail" ? "连接失败，请检查" : "测试连接（当前配置）" }) })] })] });
  if (p === "params") {
    const l = (k, d, N, w, F, se, K, T) => e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: T }), e.jsx("input", { type: "number", inputMode: "decimal", min: String(F), max: String(se), step: K, value: N ?? d, onChange: (U) => {
      const Q = U.target.value;
      if (w(Q), Q.trim() === "") return;
      const Y = Number(Q);
      if (!Number.isFinite(Y)) return;
      const ge = Math.min(se, Math.max(F, k === "maxTokens" ? Math.round(Y) : Y));
      t({ [k]: ge });
    }, onBlur: () => w(null) })] });
    return e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "对话参数" }), e.jsxs("div", { className: "settings-body", children: [e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "系统提示词" }), e.jsx("textarea", { value: s.systemPrompt, onChange: (k) => t({ systemPrompt: k.target.value }), placeholder: "你是一个乐于助人的 AI 助手...", rows: 4 })] }), e.jsxs("div", { className: "form-row", children: [l("temperature", String(s.temperature), L, b, 0, 2, "0.1", "温度 (Temperature)"), l("maxTokens", String(s.maxTokens), I, $, 1, 2e5, "256", "最大 Token")] }), e.jsx("p", { className: "settings-note", children: "温度越高回答越随机，越低越稳定；最大 Token 限制单次回复长度。" })] })] });
  }
  if (p === "usage") {
    const l = (k, d) => t({ [k]: d });
    return e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "使用设置" }), e.jsxs("div", { className: "settings-body", children: [e.jsxs("div", { className: "form-toggle-row", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "打开应用时开始新对话" }), e.jsx("span", { className: "form-toggle-hint", children: "每次打开应用都从新的空白对话开始" })] }), e.jsx("button", { className: "switch" + (s.newChatOnLaunch ? " on" : ""), onClick: () => l("newChatOnLaunch", !s.newChatOnLaunch), role: "switch", "aria-checked": s.newChatOnLaunch, "aria-label": "打开应用时开始新对话", children: e.jsx("span", { className: "switch-dot" }) })] }), e.jsxs("div", { className: "form-toggle-row", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "Enter 键发送" }), e.jsx("span", { className: "form-toggle-hint", children: "关闭后按 Ctrl+Enter 发送，Enter 换行" })] }), e.jsx("button", { className: "switch" + (s.enterToSend ? " on" : ""), onClick: () => l("enterToSend", !s.enterToSend), role: "switch", "aria-checked": s.enterToSend, "aria-label": "Enter 键发送", children: e.jsx("span", { className: "switch-dot" }) })] }), e.jsxs("div", { className: "form-toggle-row", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "自动为新对话命名" }), e.jsx("span", { className: "form-toggle-hint", children: "发送第一条消息后用内容前 30 字作标题" })] }), e.jsx("button", { className: "switch" + (s.autoTitle ? " on" : ""), onClick: () => l("autoTitle", !s.autoTitle), role: "switch", "aria-checked": s.autoTitle, "aria-label": "自动为新对话命名", children: e.jsx("span", { className: "switch-dot" }) })] }), e.jsxs("div", { className: "form-toggle-row stacked", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "流式中发送消息" }), e.jsx("span", { className: "form-toggle-hint", children: "回复正在生成时，允许发消息的方式" })] }), e.jsx(bt, { label: "流式中发送消息的方式", options: [{ value: "off", label: "关闭" }, { value: "queue", label: "排队" }, { value: "interject", label: "插话" }], value: s.streamSendMode, onChange: (k) => t({ streamSendMode: k }) })] }), e.jsxs("div", { className: "form-toggle-row stacked", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "长文本自动转附件" }), e.jsx("span", { className: "form-toggle-hint", children: "粘贴超过设定字数的文本时，自动转为 txt 附件发送" })] }), e.jsx(bt, { label: "长文本自动转附件的字数阈值", options: [{ value: 0, label: "关闭" }, { value: 300, label: "300 字" }, { value: 800, label: "800 字" }, { value: 2e3, label: "2000 字" }], value: s.pasteToTxt, onChange: (k) => t({ pasteToTxt: k }) })] })] })] });
  }
  if (p === "loader") {
    const l = [{ value: 20, label: "20 · 紧凑" }, { value: 32, label: "32 · 标准" }, { value: 64, label: "64 · 大" }];
    return e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "加载动画" }), e.jsxs("div", { className: "settings-body", children: [e.jsx("p", { className: "settings-note", children: "生成内容等待时显示的动画。选择后立即生效，下一条回复的等待中即可看到。" }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "动画样式" }), e.jsx("div", { className: "loader-list", children: Gn.map((k) => e.jsxs("button", { className: "loader-row" + (s.loaderState === k.id ? " on" : ""), onClick: () => t({ loaderState: k.id }), role: "radio", "aria-checked": s.loaderState === k.id, children: [e.jsx("span", { className: "loader-preview", children: s.loaderState === k.id ? e.jsx($r, { state: k.id, size: 20, theme: D }) : e.jsx("span", { className: "loader-dot", "aria-hidden": "true" }) }), e.jsxs("span", { className: "loader-text", children: [e.jsx("span", { className: "loader-name", children: k.name }), e.jsx("span", { className: "loader-desc", children: k.desc })] }), s.loaderState === k.id && e.jsx(ct, { size: 14, className: "loader-check" })] }, k.id)) })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "尺寸" }), e.jsx(bt, { label: "加载动画尺寸", options: l.map((k) => ({ value: k.value, label: k.label })), value: s.loaderSize, onChange: (k) => t({ loaderSize: k }) })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "速度" }), e.jsx(bt, { label: "加载动画速度", options: sr.map((k) => ({ value: k.value, label: k.label })), value: s.loaderSpeed, onChange: (k) => t({ loaderSpeed: k }) })] }), e.jsx("p", { className: "settings-note", children: "尺寸三档（20 / 32 / 64）是动画库调校好的档位；速度为倍速，叠加在所选档位的默认节奏上。" })] })] });
  }
  if (p === "general") return e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "外观" }), e.jsxs("div", { className: "settings-body", children: [e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "界面风格" }), e.jsx("div", { className: "style-grid", children: Rs.map((l) => e.jsxs("button", { className: `style-card ${s.styleId === l.id ? "on" : ""}`, onClick: () => t({ styleId: l.id }), "aria-pressed": s.styleId === l.id, children: [e.jsxs("span", { className: "style-preview", style: { background: _ ? l.bgDark : l.bg, borderColor: _ ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.05)" }, children: [e.jsx("span", { className: "sp-bar", style: { background: _ ? l.cardDark : l.card } }), e.jsxs("span", { className: "sp-card", style: { background: _ ? l.cardDark : l.card }, children: [e.jsx("i", { style: { background: _ ? l.textDark : l.text, opacity: 0.8 } }), e.jsx("i", { style: { background: _ ? l.textDark : l.text, opacity: 0.3 } })] }), e.jsx("span", { className: "sp-bubble", style: { background: "var(--accent)" } })] }), e.jsxs("span", { className: "style-meta", children: [e.jsxs("span", { className: "style-name", children: [l.name, s.styleId === l.id && e.jsx(ct, { size: 12 })] }), e.jsx("span", { className: "style-desc", children: l.desc })] })] }, l.id)) })] }), e.jsxs("div", { className: "form-toggle-row", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "毛玻璃效果" }), e.jsx("span", { className: "form-toggle-hint", children: "输入框和工具按钮用半透明底 + 背景模糊；关闭后是纯色底" })] }), e.jsx("button", { className: "switch" + (s.glass !== false ? " on" : ""), onClick: () => t({ glass: s.glass === false }), role: "switch", "aria-checked": s.glass !== false, "aria-label": "毛玻璃效果", children: e.jsx("span", { className: "switch-dot" }) })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "正文字号" }), e.jsx(bt, { label: "正文字号", compact: true, options: [{ value: 1, label: "小" }, { value: 1.08, label: "标准" }, { value: 1.16, label: "大" }, { value: 1.3, label: "特大" }], value: s.textScale ?? 1, onChange: (l) => t({ textScale: Number(l) }) }), e.jsx("p", { className: "settings-note", style: { marginTop: 8 }, children: "只影响对话正文，界面其它部分不变" })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "消息间距" }), e.jsx(bt, { label: "消息间距", compact: true, options: [{ value: "compact", label: "紧凑" }, { value: "normal", label: "标准" }, { value: "roomy", label: "宽松" }], value: s.density ?? "normal", onChange: (l) => t({ density: l }) })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "主题" }), e.jsx(bt, { label: "主题", options: [{ value: "auto", label: "跟随系统" }, { value: "light", label: "浅色" }, { value: "dark", label: "深色" }], value: s.theme, onChange: (l) => t({ theme: l }) })] })] })] });
  if (p === "stats") {
    const l = oo(c, 7), k = l[l.length - 1], d = co(c), N = Math.max(1, ...l.map((w) => w.pTok + w.cTok));
    return e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "用量统计" }), e.jsxs("div", { className: "settings-body", children: [e.jsx("p", { className: "settings-note", children: "记录只存在本机、不上传。token 是按字符估算的近似值，用来看趋势。" }), e.jsxs("div", { className: "usage-cards", children: [e.jsxs("div", { className: "usage-card", children: [e.jsx("span", { className: "usage-card-num", children: Qt(k.pTok + k.cTok) }), e.jsx("span", { className: "usage-card-label", children: "今日 token" })] }), e.jsxs("div", { className: "usage-card", children: [e.jsx("span", { className: "usage-card-num", children: k.count }), e.jsx("span", { className: "usage-card-label", children: "今日请求" })] }), e.jsxs("div", { className: "usage-card", children: [e.jsx("span", { className: "usage-card-num", children: d.count ? (d.msAvg / 1e3).toFixed(1) + "s" : "—" }), e.jsx("span", { className: "usage-card-label", children: "平均耗时" })] })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "最近 7 天" }), e.jsx("div", { className: "usage-chart", children: l.map((w) => {
      const F = Math.round((w.pTok + w.cTok) / N * 100), se = new Date(w.day);
      return e.jsxs("div", { className: "usage-bar-col", title: `${se.getMonth() + 1}/${se.getDate()} · ${w.count} 次 · 约 ${w.pTok + w.cTok} tok`, children: [e.jsx("div", { className: "usage-bar", style: { height: `${w.count ? Math.max(F, 6) : 0}%` } }), e.jsx("span", { className: "usage-bar-label", children: se.getDate() })] }, w.day);
    }) })] }), e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "累计" }), e.jsxs("p", { className: "settings-note", children: ["共 ", d.count, " 次请求 · 输入约 ", Qt(d.pTok), " tok · 输出约 ", Qt(d.cTok), " tok", d.count ? ` · 成功率 ${d.okRate}%` : ""] })] }), c.length > 0 && e.jsxs("div", { className: "form-group", children: [e.jsx("label", { children: "最近记录" }), e.jsx("div", { className: "usage-list", children: c.slice(0, 8).map((w) => e.jsxs("div", { className: "usage-row", children: [e.jsx("span", { className: "usage-row-time", children: new Date(w.t).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) }), e.jsx("span", { className: "usage-row-model", children: w.model }), e.jsxs("span", { className: "usage-row-tok", children: ["↑", Qt(w.pTok), " ↓", Qt(w.cTok)] }), e.jsxs("span", { className: "usage-row-ms", children: [(w.ms / 1e3).toFixed(1), "s"] })] }, w.id)) })] }), e.jsx("button", { className: "btn-danger usage-clear", onClick: async () => {
      await st({ title: "清空用量记录", message: "只清除本机的用量统计，不影响对话记录。", confirmText: "清空", danger: true }) && (ls.getState().clear(), Re("用量记录已清空"));
    }, children: "清空用量记录" })] })] });
  }
  return p === "data" ? e.jsxs("div", { className: "settings-page", children: [e.jsx(S, { title: "数据管理" }), e.jsxs("div", { className: "settings-body", children: [e.jsx("p", { className: "settings-note", children: "备份包含全部对话记录和设置，导入同一份备份可恢复或迁移到其他设备。文件里含有 API Key 时请妥善保管，不要转发给别人。" }), e.jsxs("div", { className: "form-toggle-row", children: [e.jsxs("span", { className: "form-toggle-text", children: [e.jsx("span", { className: "form-toggle-title", children: "导出包含 API Key" }), e.jsx("span", { className: "form-toggle-hint", children: "关闭后导出的备份不含任何 Key，只能恢复对话记录" })] }), e.jsx("button", { className: "switch" + (J ? " on" : ""), onClick: () => V((l) => !l), role: "switch", "aria-checked": J, "aria-label": "导出包含 API Key", children: e.jsx("span", { className: "switch-dot" }) })] }), e.jsxs("button", { className: "btn-block btn-primary", disabled: X, onClick: async () => {
    if (!X) {
      re(true);
      try {
        const l = pe.getState(), k = ke.getState().settings, F = await exportBackup(l, k, J, Dn), w = F.images, se = JSON.stringify(F, null, 2), K = /* @__PURE__ */ new Date(), T = (Y) => String(Y).padStart(2, "0"), U = `DeepSeekChat-备份-${K.getFullYear()}${T(K.getMonth() + 1)}${T(K.getDate())}-${T(K.getHours())}${T(K.getMinutes())}.json`;
        if (!fr(U, "application/json", se)) {
          const Y = "data:application/json;base64," + btoa(unescape(encodeURIComponent(se))), ge = document.createElement("a");
          ge.href = Y, ge.download = U, document.body.appendChild(ge), ge.click(), ge.remove();
        }
        const Q = Object.keys(w).length;
        G(`已开始导出（${l.conversations.length} 个会话${Q ? `、${Q} 张图片` : ""}${J ? "" : "，不含 API Key"}）`);
      } catch (l) {
        G(""), Re(`导出失败：${(l == null ? void 0 : l.message) || "未知错误"}`, "error");
      } finally {
        re(false);
      }
    }
  }, children: [e.jsx(sn, { size: 16 }), " ", X ? "正在导出…" : "导出全部会话"] }), e.jsxs("button", { className: "btn-block", onClick: () => {
    oi(pe.getState().conversations);
  }, children: [e.jsx(sn, { size: 16 }), " 导出全部对话为 Excel"] }), e.jsx("p", { className: "settings-note", children: "Excel 按会话分表：一张「清单」列出全部对话，每个对话一张表；PDF 在对话长按菜单里， 打印面板中选「另存为 PDF」。" }), e.jsxs("button", { className: "btn-block", onClick: () => {
    var l;
    return (l = ce.current) == null ? void 0 : l.click();
  }, children: [e.jsx(Ja, { size: 16 }), " 导入备份文件"] }), e.jsx("input", { ref: ce, type: "file", accept: ".json,application/json", className: "visually-hidden", tabIndex: -1, "aria-hidden": "true", onChange: async (l) => {
    var d;
    const k = (d = l.target.files) == null ? void 0 : d[0];
    if (k) {
      G(""), H(null);
      try {
        H(inspectBackup(JSON.parse(await k.text())));
      } catch (N) {
        G("读取失败：" + ((N == null ? void 0 : N.message) || "不是有效的 JSON 文件"));
      }
      l.target.value = "";
    }
  } }), E && e.jsxs("div", { className: "import-panel", children: [e.jsxs("p", { className: "settings-note", children: ["读到 ", E.valid.length, " 个会话", E.hasSettings ? "（含设置）" : "", E.images ? `、${E.images} 张图片` : "", "。选择导入方式："] }), E.hasSettings && e.jsxs("label", { children: [e.jsx("input", { type: "checkbox", checked: E.restore, onChange: (event) => H({ ...E, restore: event.target.checked }) }), " 同时恢复设置"] }), e.jsxs("div", { className: "import-btn-row", children: [e.jsx("button", { className: "btn-block btn-primary", disabled: X, onClick: () => applyImport(false), children: "合并导入（保留现有会话）" }), e.jsx("button", { className: "btn-block", disabled: X, onClick: async () => {
    if (await st({ title: "覆盖导入", message: "将替换现有全部会话和文件夹，无法撤销。", confirmText: "覆盖", danger: true })) await applyImport(true);
  }, children: "覆盖导入（替换现有全部）" }), e.jsx("button", { className: "btn-block", onClick: () => H(null), children: "取消" })] })] }), O && e.jsx("p", { className: "import-msg-ok", children: O }), e.jsx("p", { className: "settings-note", children: "清除后所有本地对话记录将永久删除，无法恢复。" }), e.jsx("button", { className: "btn-danger", onClick: async () => {
    await st({ title: "清除所有对话", message: "所有本地对话记录将永久删除，无法恢复。", confirmText: "清除", danger: true }) && (u(), h("home"));
  }, children: "清除所有对话" })] })] }) : e.jsx("div", { className: "settings-page", children: e.jsx(j, {}) });
}
async function ho(n) {
  const s = n ?? "";
  if (!s) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) return await navigator.clipboard.writeText(s), true;
  } catch {
  }
  try {
    const t = document.createElement("textarea");
    t.value = s, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.top = "0", t.style.left = "0", t.style.width = "1px", t.style.height = "1px", t.style.padding = "0", t.style.border = "none", t.style.opacity = "0", t.style.pointerEvents = "none", document.body.appendChild(t);
    const r = document.getSelection(), a = r && r.rangeCount > 0 ? r.getRangeAt(0) : null;
    t.select(), t.setSelectionRange(0, s.length);
    const i = document.execCommand("copy");
    return document.body.removeChild(t), r && (r.removeAllRanges(), a && r.addRange(a)), !!i;
  } catch {
    return false;
  }
}
const Jn = x.lazy(() => Rt(() => import("./Markdown-ua78U4Oa.js"), __vite__mapDeps([3, 1, 4]), import.meta.url)), mo = 450, rr = 10, fo = x.memo(function({ message: s, onRegenerate: t, onEdit: r, onDelete: a, onBranch: i, onContinue: o, onQuote: c, onStartSelect: u, onJumpTo: m, selecting: f, selected: p, onToggleSelect: h, isLast: v, streaming: y, findState: L }) {
  var F, se, K;
  const [b, I] = x.useState(false), [$, C] = x.useState(false), A = ke((T) => T.settings.loaderState), z = ke((T) => T.settings.loaderSize), B = ke((T) => T.settings.loaderSpeed), _ = ke((T) => T.settings.theme), D = ke((T) => T.settings.styleId), q = x.useMemo(() => D === "ink" || _ === "dark" ? "dark" : _ === "light" ? "light" : typeof window < "u" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", [_, D]), [E, H] = x.useState(s.content), [O, G] = x.useState(false), [J, V] = x.useState(""), X = x.useRef(0), re = x.useRef(null);
  x.useEffect(() => {
    if (!y) return;
    const T = Date.now(), U = T - X.current;
    U >= 350 ? (X.current = T, V(s.content)) : re.current == null && (re.current = setTimeout(() => {
      re.current = null, X.current = Date.now(), V(s.content);
    }, 350 - U));
  }, [s.content, y]), x.useEffect(() => () => {
    re.current && clearTimeout(re.current);
  }, []);
  const [ce, Z] = x.useState(0);
  x.useEffect(() => {
    if (!y || s.content) return;
    Z(0);
    const T = setInterval(() => Z((U) => U + 1), 1e3);
    return () => clearInterval(T);
  }, [y, s.content]);
  const [ee, ae] = x.useState({}), ie = x.useRef([]), [le, xe] = x.useState(null), oe = x.useRef(null), ue = x.useRef({ x: 0, y: 0 }), je = x.useRef(false);
  x.useEffect(() => {
    let T = true;
    const Q = (s.attachments ?? []).filter((Y) => Y.image && !ee[Y.id]);
    if (Q.length !== 0) return (async () => {
      const Y = {};
      for (const ge of Q) {
        let he = ge.dataUrl ? ur(ge.dataUrl) : null;
        if (he || (he = await fa(ge.id)), !T) {
          he && URL.revokeObjectURL(he);
          return;
        }
        he && (Y[ge.id] = he, ie.current.push(he));
      }
      Object.keys(Y).length && ae((ge) => ({ ...ge, ...Y }));
    })(), () => {
      T = false;
    };
  }, [s.attachments, ee]), x.useEffect(() => {
    const T = ie.current;
    return () => {
      for (const U of T) URL.revokeObjectURL(U);
    };
  }, []);
  const ve = () => {
    oe.current && (clearTimeout(oe.current), oe.current = null);
  }, we = (T) => {
    f || b || (je.current = false, ue.current = { x: T.clientX, y: T.clientY }, ve(), oe.current = setTimeout(() => {
      je.current = true, C(true), navigator.vibrate && navigator.vibrate(12);
    }, mo));
  }, fe = (T) => {
    if (!oe.current) return;
    const U = Math.abs(T.clientX - ue.current.x), Q = Math.abs(T.clientY - ue.current.y);
    (U > rr || Q > rr) && ve();
  }, Ne = () => ve(), Pe = (T) => ee[T.id], j = async () => {
    if (!await ho(s.content)) {
      Re("复制失败，请长按选择文本手动复制", "error");
      return;
    }
    G(true), setTimeout(() => G(false), 1500);
  };
  x.useEffect(() => {
    b || H(s.content);
  }, [s.content, b]);
  const S = () => {
    r == null || r(s.id, E), I(false);
  }, l = () => {
    f && (h == null || h(s.id));
  }, k = () => e.jsxs(e.Fragment, { children: [e.jsx("button", { onClick: () => {
    H(s.content), I(true);
  }, title: "编辑", "aria-label": "编辑", children: e.jsx(tn, { size: 14 }) }), e.jsx("button", { onClick: j, title: O ? "已复制" : "复制", "aria-label": "复制", children: O ? e.jsx(ct, { size: 14 }) : e.jsx(Bn, { size: 14 }) }), c && e.jsx("button", { onClick: () => c(s.id), title: "引用这条提问", "aria-label": "引用", children: e.jsx(Nn, { size: 14 }) }), a && e.jsx("button", { onClick: () => a(s.id), title: "删除", "aria-label": "删除", children: e.jsx(nn, { size: 14 }) })] }), d = ((F = s.quote) == null ? void 0 : F.msgId) || "", N = s.quote ? d ? e.jsxs("button", { type: "button", className: "quote-banner", onClick: () => m == null ? void 0 : m(d), title: "跳转到原消息", children: [e.jsx("span", { className: "quote-bar" }), e.jsx("span", { className: "quote-text", children: s.quote.excerpt })] }) : e.jsxs("div", { className: "quote-banner", children: [e.jsx("span", { className: "quote-bar" }), e.jsx("span", { className: "quote-text", children: s.quote.excerpt })] }) : null, w = $ ? Kt.createPortal(e.jsx("div", { className: "action-sheet-mask", onClick: () => C(false), children: e.jsxs("div", { className: "action-sheet", onClick: (T) => T.stopPropagation(), children: [e.jsx("div", { className: "action-sheet-title", children: s.role === "user" ? "我的提问" : "AI 回复" }), e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    C(false), j();
  }, children: [e.jsx(Bn, { size: 16 }), e.jsx("span", { children: "复制" })] }), c && e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    C(false), c(s.id);
  }, children: [e.jsx(Nn, { size: 16 }), e.jsx("span", { children: "引用" })] }), u && e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    C(false), u(s.id);
  }, children: [e.jsx(Za, { size: 16 }), e.jsx("span", { children: "多选" })] }), s.role === "user" && r && e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    C(false), I(true);
  }, children: [e.jsx(tn, { size: 16 }), e.jsx("span", { children: "编辑" })] }), s.role === "assistant" && i && e.jsxs("button", { className: "action-sheet-item", onClick: () => {
    C(false), i(s.id);
  }, children: [e.jsx(_s, { size: 16 }), e.jsx("span", { children: "开新分支" })] }), a && e.jsxs("button", { className: "action-sheet-item danger", onClick: () => {
    C(false), a(s.id);
  }, children: [e.jsx(nn, { size: 16 }), e.jsx("span", { children: "删除" })] }), e.jsx("button", { className: "action-sheet-cancel", onClick: () => C(false), children: "取消" })] }) }), document.body) : null;
  return s.role === "user" ? e.jsxs("div", { className: "message message-user" + (f ? " selecting" : "") + (p ? " selected" : "") + (L ? " find-" + L : ""), "data-mid": s.id, onPointerDown: we, onPointerMove: fe, onPointerUp: Ne, onPointerCancel: Ne, onClick: l, children: [f && e.jsx("span", { className: "msg-check" + (p ? " on" : ""), children: p ? e.jsx(ct, { size: 12 }) : null }), b || N || s.content ? e.jsxs("div", { className: "message-content user-bubble", children: [N, b ? e.jsxs("div", { className: "edit-area", onClick: (T) => T.stopPropagation(), children: [e.jsx("textarea", { value: E, onChange: (T) => H(T.target.value), className: "edit-textarea", autoFocus: true }), e.jsxs("div", { className: "edit-actions", children: [e.jsx("button", { onClick: () => I(false), children: "取消" }), e.jsx("button", { className: "primary", onClick: S, children: "保存并重新生成" })] })] }) : s.content ? e.jsx("div", { className: "user-text", children: s.content }) : null] }) : null, (((se = s.attachments) == null ? void 0 : se.length) ?? 0) > 0 && e.jsx("div", { className: "msg-attachments", children: s.attachments.map((T) => {
    const U = Pe(T);
    return U ? e.jsx("button", { type: "button", className: "msg-attach-img-wrap", onClick: (Q) => {
      Q.stopPropagation(), xe(U);
    }, title: "查看大图", children: e.jsx("img", { src: U, className: "msg-attach-img", alt: T.name, loading: "lazy", decoding: "async" }) }, T.id) : e.jsxs("span", { className: "msg-attach-file", children: [e.jsx(En, { size: 12 }), T.name] }, T.id);
  }) }), le && Kt.createPortal(e.jsx("div", { className: "img-viewer-mask", onClick: () => xe(null), children: e.jsx("img", { className: "img-viewer-img", src: le, alt: "", onClick: (T) => T.stopPropagation() }) }), document.body), !b && !f && e.jsx("div", { className: "message-actions", children: k() }), w] }) : e.jsxs("div", { className: "message message-assistant" + (f ? " selecting" : "") + (p ? " selected" : "") + (L ? " find-" + L : ""), "data-mid": s.id, onPointerDown: we, onPointerMove: fe, onPointerUp: Ne, onPointerCancel: Ne, onClick: l, children: [f && e.jsx("span", { className: "msg-check" + (p ? " on" : ""), children: p ? e.jsx(ct, { size: 12 }) : null }), N, s.reasoning && e.jsxs("details", { className: "reasoning-block", children: [e.jsxs("summary", { children: [e.jsx("span", { className: "chev", children: "▶" }), "思考过程"] }), e.jsx("div", { className: "reasoning-content", children: e.jsx(x.Suspense, { fallback: e.jsx("div", { className: "md-loading" }), children: y ? e.jsx("div", { className: "markdown-body md-plain", children: s.reasoning }) : e.jsx(Jn, { content: s.reasoning }) }) })] }), (((K = s.attachments) == null ? void 0 : K.length) ?? 0) > 0 && e.jsx("div", { className: "msg-attachments", children: s.attachments.map((T) => {
    const U = Pe(T);
    return U ? e.jsx("button", { type: "button", className: "msg-attach-img-wrap", onClick: (Q) => {
      Q.stopPropagation(), xe(U);
    }, title: "查看大图", children: e.jsx("img", { src: U, className: "msg-attach-img", alt: T.name, loading: "lazy", decoding: "async" }) }, T.id) : e.jsxs("span", { className: "msg-attach-file", children: [e.jsx(En, { size: 12 }), T.name] }, T.id);
  }) }), e.jsx("div", { className: "message-content" + (y && s.content ? " streaming" : ""), children: s.content ? e.jsx(x.Suspense, { fallback: e.jsx("div", { className: "md-loading" }), children: y ? e.jsx(Jn, { content: J, fast: true }) : e.jsx(Jn, { content: s.content }) }) : y ? e.jsxs("div", { className: "thinking-indicator", children: [e.jsx($r, { state: A, size: z, theme: q, speed: B }), e.jsxs("span", { children: ["思考中…", ce >= 10 && e.jsxs("span", { className: "wait-hint", children: ["（已等待 ", ce, " 秒，可点停止按钮中断）"] })] })] }) : e.jsx("span", { className: "stopped-hint", children: "已停止生成" }) }), s.content && !f && e.jsxs("div", { className: "message-actions", children: [e.jsx("button", { onClick: j, title: O ? "已复制" : "复制", "aria-label": "复制", className: O ? "copied" : "", children: O ? e.jsx(ct, { size: 14 }) : e.jsx(Bn, { size: 14 }) }), c && e.jsx("button", { onClick: () => c(s.id), title: "引用这条回复", "aria-label": "引用", children: e.jsx(Nn, { size: 14 }) }), v && t && e.jsx("button", { onClick: () => t(s.id), title: "重新生成", "aria-label": "重新生成", children: e.jsx(Ha, { size: 14 }) }), v && !y && o && e.jsx("button", { onClick: () => o(s.id), title: "继续生成", "aria-label": "继续生成", children: e.jsx(Xa, { size: 14 }) }), i && e.jsx("button", { onClick: () => i(s.id), title: "从这条回复开新分支（保留以上全部上文）", "aria-label": "分支", children: e.jsx(_s, { size: 14 }) }), a && e.jsx("button", { onClick: () => a(s.id), title: "删除", "aria-label": "删除", children: e.jsx(nn, { size: 14 }) })] }), w] });
}), po = "" + new URL("pdf.worker.min-CIqJB0yW.mjs", import.meta.url).href, Vt = 2e4;
function An(n) {
  return n.length <= Vt ? { text: n, truncated: false } : { text: n.slice(0, Vt), truncated: true };
}
async function go(n) {
  var i;
  const s = await Rt(() => import("./pdf-AVAxhmeW.js"), [], import.meta.url);
  s.GlobalWorkerOptions.workerSrc = po;
  const t = await n.arrayBuffer(), r = s.getDocument({ data: new Uint8Array(t) }), a = await r.promise;
  try {
    const o = [];
    let c = 0;
    for (let u = 1; u <= a.numPages; u++) {
      const f = await (await a.getPage(u)).getTextContent();
      let p = null, h = "";
      for (const v of f.items) {
        if (!v.str) continue;
        const y = ((i = v.transform) == null ? void 0 : i[5]) ?? null;
        if (p !== null && y !== null && Math.abs(y - p) > 2 && (c += h.length, o.push(h), h = ""), h += v.str, p = y, c > Vt + 2e3) break;
      }
      if (h && (c += h.length, o.push(h)), o.push(""), c > Vt + 2e3) break;
    }
    return An(o.join(`
`));
  } finally {
    try {
      await r.destroy();
    } catch {
    }
  }
}
async function xo(n) {
  const s = await Rt(() => import("./xlsx.mini.min-BjnlKlXF.js").then((i) => i.x), __vite__mapDeps([0, 1, 2]), import.meta.url), t = await n.arrayBuffer(), r = s.read(t, { type: "array", cellDates: true, cellNF: false, cellText: false }), a = [];
  for (const i of r.SheetNames) {
    const o = r.Sheets[i];
    if (!o) continue;
    const c = s.utils.sheet_to_json(o, { header: 1, defval: "", blankrows: false });
    if (c.length === 0) continue;
    a.push(`## ${i}
`);
    const u = (m) => "| " + m.map((f) => String(f ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ")).join(" | ") + " |";
    a.push(u(c[0])), a.push("|" + c[0].map(() => " --- ").join("|") + "|");
    for (const m of c.slice(1)) a.push(u(m));
    if (a.push(""), a.join(`
`).length > Vt + 2e3) break;
  }
  return An(a.join(`
`).trim());
}
async function vo(n) {
  const s = await Rt(() => import("./index-FTNp_EDV.js").then((a) => a.i), __vite__mapDeps([5, 1, 2]), import.meta.url), t = await n.arrayBuffer(), r = await s.extractRawText({ arrayBuffer: t });
  return An(r.value.trim());
}
async function bo(n) {
  const { unzip: s, strFromU8: t } = await Rt(async () => {
    const { unzip: h, strFromU8: v } = await import("./browser-B1xon3vW.js");
    return { unzip: h, strFromU8: v };
  }, [], import.meta.url), r = new Uint8Array(await n.arrayBuffer()), a = /\.(txt|md|markdown|csv|json|log|xml|yml|yaml|html|js|ts|py|sql|ini|toml)$/i, i = 200 * 1024, o = 2 * 1024 * 1024, c = [];
  let u = o;
  const m = await new Promise((h, v) => {
    s(r, { filter: (y) => !y.name || y.name.endsWith("/") || (c.push(y.name), !a.test(y.name)) || y.originalSize > i || y.originalSize > u ? false : (u -= y.originalSize, true) }, (y, L) => y ? v(y) : h(L));
  }), f = c, p = [`压缩包共 ${f.length} 个文件：`, ...f.slice(0, 100).map((h) => `- ${h}`), ""];
  for (const h of f) {
    const v = m[h];
    if (v && (p.push(`### ${h}
`), p.push(t(v).slice(0, 8e3)), p.push(""), p.join(`
`).length > Vt + 2e3)) break;
  }
  return An(p.join(`
`).trim());
}
function yo(n) {
  const s = n.toLowerCase();
  return s.endsWith(".pdf") ? go : s.endsWith(".xlsx") || s.endsWith(".xls") ? xo : s.endsWith(".docx") ? vo : s.endsWith(".zip") ? bo : null;
}
const yt = () => Math.random().toString(36).slice(2, 10);
function jo(n) {
  return new Promise((s, t) => {
    const r = new Image(), a = URL.createObjectURL(n);
    r.onload = () => {
      const o = Math.min(1, 1024 / Math.max(r.width, r.height)), c = Math.max(1, Math.round(r.width * o)), u = Math.max(1, Math.round(r.height * o)), m = document.createElement("canvas");
      m.width = c, m.height = u, m.getContext("2d").drawImage(r, 0, 0, c, u), URL.revokeObjectURL(a), s(m.toDataURL("image/jpeg", 0.85));
    }, r.onerror = () => {
      URL.revokeObjectURL(a), t(new Error("图片读取失败"));
    }, r.src = a;
  });
}
const wo = (n) => n.type.startsWith("text/") || /\.(txt|md|markdown|json|csv|log|js|ts|tsx|jsx|py|java|kt|c|cpp|h|hpp|go|rs|css|html|xml|yml|yaml|sh|toml|ini|sql)$/i.test(n.name);
function No({ onSend: n, onSendWhileStreaming: s, onStop: t, streaming: r, disabled: a, quote: i, onClearQuote: o, draftKey: c }) {
  var k;
  const [u, m] = x.useState(""), [f, p] = x.useState([]), [h, v] = x.useState(false), [y, L] = x.useState(false), [b, I] = x.useState(null), [$, C] = x.useState([]), A = x.useRef(null), z = x.useRef(null), B = x.useRef(null), _ = x.useRef(null), D = x.useRef(null), q = x.useRef(null), [E, H] = x.useState(false), { settings: O, update: G, setActiveProfile: J } = ke(), V = O.profiles.find((d) => d.id === O.activeProfileId), X = (V == null ? void 0 : V.thinking) ?? true, re = en((d) => d.saveDraft), ce = en((d) => d.clearDraft), Z = x.useRef(null), ee = x.useRef(c), ae = x.useRef(u);
  ae.current = u;
  const ie = x.useRef(0);
  x.useEffect(() => {
    if (ee.current !== c) {
      Z.current && (clearTimeout(Z.current), Z.current = null);
      const N = ae.current;
      N.trim() ? re(ee.current, N) : ce(ee.current), ee.current = c, ie.current++, p([]), C([]), H(false);
    }
    const d = en.getState().drafts[c];
    m((d == null ? void 0 : d.text) ?? "");
  }, [c]);
  const le = (d) => {
    m(d), Z.current && clearTimeout(Z.current), Z.current = setTimeout(() => {
      d.trim() ? re(c, d) : ce(c);
    }, 400);
  };
  x.useEffect(() => {
    if (A.current) {
      A.current.style.height = "auto";
      const d = Math.min(A.current.scrollHeight, 200);
      A.current.style.height = d + "px";
      const N = A.current.closest(".chat-input-wrapper");
      N && N.classList.toggle("multiline", d > 40);
    }
  }, [u]);
  const xe = x.useRef(null);
  x.useEffect(() => {
    const d = xe.current;
    if (!d) return;
    const N = () => document.documentElement.style.setProperty("--composer-h", Math.round(d.offsetHeight) + "px");
    N();
    const w = new ResizeObserver(N);
    return w.observe(d), () => w.disconnect();
  }, []), x.useEffect(() => {
    const d = (N) => {
      h && z.current && !z.current.contains(N.target) && v(false), y && B.current && !B.current.contains(N.target) && L(false), E && q.current && !q.current.contains(N.target) && H(false);
    };
    if (!(!h && !y && !E)) return document.addEventListener("click", d), () => document.removeEventListener("click", d);
  }, [h, y, E]);
  const oe = () => {
    const d = u.trim();
    if (!(!d && f.length === 0)) {
      if (!O.apiKey) {
        if (Z.current) clearTimeout(Z.current);
        re(c, u);
        Re("请先在设置中配置 API Key", "error");
        return;
      }
      if ($.length) {
        Re("附件仍在解析");
        return;
      }
      if (Z.current && (clearTimeout(Z.current), Z.current = null), ce(c), r) {
        (s == null ? void 0 : s(d, f)) ?? false ? (m(""), p([])) : (Re("正在生成回复。可在设置 → 使用设置里打开「生成中发送」", "info"), d && re(c, d));
        return;
      }
      a || (n(d, f), m(""), p([]));
    }
  }, ue = ke((d) => d.settings.enterToSend), je = (d) => {
    if (d.key !== "Enter" || d.nativeEvent.isComposing) return;
    (ue ? !d.shiftKey : d.ctrlKey || d.metaKey) && (d.preventDefault(), oe());
  }, ve = async (d) => {
    if (!d || d.length === 0) return;
    const N = ie.current, w = [], F = Array.from(d), se = Math.max(0, 6 - f.length);
    F.length > se && Re(se === 0 ? "一条消息最多 6 个附件" : `最多 6 个附件，已忽略 ${F.length - se} 个`, "error");
    for (const K of F.slice(0, se)) {
      if (N !== ie.current) return;
      if (K.size > 20 * 1024 * 1024) {
        Re(`「${K.name}」超过 20MB，未添加`, "error");
        continue;
      }
      if (K.type.startsWith("image/")) {
        try {
          const U = yt(), Q = await jo(K);
          await dn(U, Q), w.push({ id: U, name: K.name, size: K.size, dataUrl: Q, image: true });
        } catch {
          Re(`「${K.name}」读取失败，未添加`, "error");
        }
        continue;
      }
      const T = yo(K.name);
      if (T) {
        C((U) => [...U, K.name]);
        try {
          const { text: U, truncated: Q } = await T(K);
          w.push({ id: yt(), name: K.name, size: K.size, text: U, truncated: Q, parseError: U.trim() ? void 0 : "没有提取到文字（可能是扫描件或空文件）" });
        } catch (U) {
          w.push({ id: yt(), name: K.name, size: K.size, text: "", parseError: "解析失败：" + (U instanceof Error ? U.message : String(U)) });
        } finally {
          C((U) => U.filter((Q) => Q !== K.name));
        }
      } else if (K.name.toLowerCase().endsWith(".doc")) w.push({ id: yt(), name: K.name, size: K.size, text: "", parseError: "旧版 .doc 不支持，请另存为 .docx" });
      else if (wo(K)) {
        const U = K.size > 204800 ? K.slice(0, 204800) : K;
        let Q = "";
        try {
          Q = await U.text();
        } catch {
          Q = "";
        }
        const Y = Q.slice(0, 2e4);
        w.push({ id: yt(), name: K.name, size: K.size, text: Y, truncated: K.size > 200 * 1024 || Q.length > 2e4, parseError: Y.trim() ? void 0 : "读不出文字内容（可能是二进制或空文件）" });
      } else w.push({ id: yt(), name: K.name, size: K.size });
    }
    N === ie.current && (p((K) => [...K, ...w].slice(0, 6)), _.current && (_.current.value = ""), D.current && (D.current.value = ""));
  }, we = x.useRef(ve);
  we.current = ve, x.useEffect(() => {
    const d = window;
    let N = {};
    const w = (F) => {
      const se = [];
      for (const K of F) try {
        const T = atob(K.b64), U = new Uint8Array(T.length);
        for (let Q = 0; Q < T.length; Q++) U[Q] = T.charCodeAt(Q);
        se.push(new File([U], K.name || "附件", { type: K.mime || "application/octet-stream" }));
      } catch {
      }
      return se;
    };
    return d.__pick = { done: (F) => {
      if (!F || !F.length) return;
      const se = w(F);
      se.length && we.current(se);
    }, chunk: (F, se, K, T, U) => {
      const Q = String(F);
      N[Q] || (N[Q] = { name: se || "附件", mime: K || "application/octet-stream", parts: [] }), N[Q].parts[T] = U || "";
    }, end: (F) => {
      const K = Object.keys(N).sort((U, Q) => Number(U) - Number(Q)).map((U) => ({ name: N[U].name, mime: N[U].mime, b64: N[U].parts.join("") }));
      N = {}, F && Re(typeof F === "string" ? F : `最多 6 个附件，已忽略 ${F} 个`, "error");
      const T = w(K);
      T.length && we.current(T);
    }, fail: (F) => {
      N = {}, Re(F || "读取失败", "error");
    } }, () => {
      delete d.__pick;
    };
  }, []);
  const fe = (d) => {
    yn([d]), p((N) => N.filter((w) => w.id !== d));
  }, Ne = (d) => {
    var se;
    const N = O.pasteToTxt;
    if (!N || N <= 0) return;
    const w = ((se = d.clipboardData) == null ? void 0 : se.getData("text/plain")) ?? "";
    if (w.trim().length < N) return;
    d.preventDefault();
    const F = { id: yt(), name: `粘贴文本 ${w.length} 字.txt`, size: new Blob([w]).size, text: w.slice(0, 2e4), truncated: w.length > 2e4 };
    p((K) => [...K, F].slice(0, 6));
  }, Pe = () => {
    b && (p((d) => d.map((N) => N.id === b.id ? { ...N, text: b.draft, size: new Blob([b.draft]).size } : N)), I(null));
  }, j = (d) => {
    r || (G({ thinkingLevel: d }), v(false));
  }, S = ((k = Qn.find((d) => d.value === O.thinkingLevel)) == null ? void 0 : k.label) ?? "无", l = (!!u.trim() || f.length > 0) && !a && (!r || !!s);
  return e.jsxs("div", { className: "chat-input-container", ref: xe, children: [e.jsxs("div", { className: "chat-input-inner", children: [e.jsxs("div", { className: "chat-input-wrapper" + (f.length > 0 ? " has-attach" : "") + (i ? " has-quote" : ""), children: [(f.length > 0 || $.length > 0) && e.jsxs("div", { className: "attach-row", children: [$.map((d) => e.jsxs("div", { className: "attach-chip parsing", children: [e.jsx("span", { className: "attach-file-icon", children: e.jsx(En, { size: 13 }) }), e.jsx("span", { className: "attach-name", children: d }), e.jsx("span", { className: "attach-badge", children: "解析中…" })] }, "p-" + d)), f.map((d) => e.jsxs("div", { className: "attach-chip" + (d.text !== void 0 ? " can-edit" : "") + (d.parseError ? " attach-error" : ""), title: d.parseError ?? (d.text !== void 0 ? "点击查看/编辑文本" : void 0), onClick: d.text ? () => I({ id: d.id, draft: d.text ?? "" }) : void 0, children: [d.dataUrl ? e.jsx("img", { src: d.dataUrl, className: "attach-thumb", alt: d.name }) : e.jsx("span", { className: "attach-file-icon", children: e.jsx(En, { size: 13 }) }), e.jsx("span", { className: "attach-name", title: d.name, children: d.name }), d.parseError && e.jsx("span", { className: "attach-badge error", children: d.parseError }), !d.parseError && d.truncated && e.jsx("span", { className: "attach-badge", children: "已截取前 2 万字" }), e.jsx("button", { className: "attach-remove", onClick: (N) => {
    N.stopPropagation(), fe(d.id);
  }, title: "移除", "aria-label": `移除附件 ${d.name}`, children: e.jsx(Xe, { size: 11 }) })] }, d.id))] }), i && e.jsx("div", { className: "quote-chip-row", children: e.jsxs("span", { className: "quote-chip", children: [e.jsx(Nn, { size: 12, className: "quote-chip-ico" }), e.jsx("span", { className: "quote-chip-text", children: i.excerpt }), e.jsx("button", { className: "quote-chip-x", onClick: o, title: "取消引用", children: e.jsx(Xe, { size: 11 }) })] }) }), e.jsxs("div", { className: "chat-input-row", children: [e.jsxs("div", { className: "attach-menu-wrap", ref: q, children: [e.jsx("button", { className: "input-plus" + (E ? " open" : ""), onClick: () => !r && H((d) => !d), disabled: r, title: "添加图片或文件", "aria-label": "添加图片或文件", children: e.jsx(jt, { size: 18 }) }), E && e.jsxs("div", { className: "attach-menu", children: [e.jsxs("button", { className: "attach-menu-item", onClick: () => {
    var d;
    H(false), !As("image") && ((d = D.current) == null || d.click());
  }, children: [e.jsx(Qa, { size: 15 }), e.jsx("span", { children: "图片" }), e.jsx("span", { className: "attach-menu-hint", children: "打开相册" })] }), e.jsxs("button", { className: "attach-menu-item", onClick: () => {
    var d;
    H(false), !As("file") && ((d = _.current) == null || d.click());
  }, children: [e.jsx(Ft, { size: 15 }), e.jsx("span", { children: "文件" }), e.jsx("span", { className: "attach-menu-hint", children: "PDF / Excel / ZIP" })] })] })] }), e.jsx("input", { ref: D, type: "file", multiple: true, accept: "image/*", className: "visually-hidden", onChange: (d) => ve(d.target.files), tabIndex: -1, "aria-hidden": "true" }), e.jsx("input", { ref: _, type: "file", multiple: true, accept: ".pdf,.xlsx,.xls,.docx,.doc,.zip,.txt,.md,.markdown,.csv,.json,.log,text/*", className: "visually-hidden", onChange: (d) => ve(d.target.files), tabIndex: -1, "aria-hidden": "true" }), e.jsx("textarea", { ref: A, value: u, onChange: (d) => le(d.target.value), onKeyDown: je, onPaste: Ne, placeholder: "发送消息", className: "chat-textarea", rows: 1, disabled: a }), r && !(s && (u.trim() || f.length > 0)) ? e.jsx("button", { className: "send-btn stop", onClick: t, title: "停止生成", "aria-label": "停止生成", children: e.jsx(Ba, { size: 14 }) }) : e.jsx("button", { className: "send-btn", onClick: oe, disabled: !l, title: r ? "发送（当前回复生成中）" : "发送", "aria-label": r ? "发送（当前回复生成中）" : "发送", children: e.jsx(Ka, { size: 15 }) })] })] }), e.jsxs("div", { className: "composer-tools", children: [X && e.jsxs("div", { className: "chip-wrap", ref: z, children: [e.jsxs("button", { className: `tool-chip${O.thinkingLevel !== "off" ? " on" : ""}`, onClick: () => !r && v((d) => !d), disabled: r, title: "思考模式", children: [e.jsx(br, { size: 13 }), "思考：", S] }), h && e.jsx("div", { className: "chip-menu", children: Qn.map((d) => e.jsxs("button", { className: "chip-menu-item" + (O.thinkingLevel === d.value ? " current" : ""), onClick: () => j(d.value), children: [e.jsx("span", { children: d.label }), O.thinkingLevel === d.value && e.jsx(ct, { size: 13 })] }, d.value)) })] }), e.jsxs("button", { className: `tool-chip${O.webSearch ? " on" : ""}`, onClick: () => !r && G({ webSearch: !O.webSearch }), disabled: r, title: "联网搜索", children: [e.jsx(yr, { size: 13 }), "联网搜索"] }), e.jsxs("div", { className: "chip-wrap", ref: B, children: [e.jsxs("button", { className: `tool-chip${O.profiles.length > 1, ""}`, onClick: () => !r && L((d) => !d), disabled: r, title: "切换模型配置", children: [e.jsx(vr, { size: 13 }), e.jsx("span", { className: "chip-text", children: (V == null ? void 0 : V.name) ?? "默认" })] }), y && e.jsx("div", { className: "chip-menu profile-chip-menu", children: O.profiles.map((d) => e.jsxs("button", { className: "chip-menu-item" + (d.id === O.activeProfileId ? " current" : ""), onClick: () => {
    r || (J(d.id), L(false));
  }, children: [e.jsxs("span", { className: "chip-menu-label", children: [e.jsx("span", { className: "chip-menu-name", children: d.name }), e.jsx("small", { children: d.model })] }), d.id === O.activeProfileId && e.jsx(ct, { size: 13 })] }, d.id)) })] })] })] }), b && Kt.createPortal(e.jsx("div", { className: "attach-editor-mask", onClick: () => I(null), children: e.jsxs("div", { className: "attach-editor", onClick: (d) => d.stopPropagation(), children: [e.jsxs("div", { className: "attach-editor-head", children: [e.jsx("span", { children: "查看 / 编辑文本" }), e.jsx("button", { className: "ae-close", onClick: () => I(null), title: "关闭", children: e.jsx(Xe, { size: 14 }) })] }), e.jsx("textarea", { className: "attach-editor-text", value: b.draft, onChange: (d) => I({ ...b, draft: d.target.value }), spellCheck: false, autoFocus: true }), e.jsxs("div", { className: "attach-editor-actions", children: [e.jsxs("span", { className: "attach-editor-count", children: [b.draft.length, " 字"] }), e.jsx("button", { className: "ae-btn", onClick: () => I(null), children: "取消" }), e.jsx("button", { className: "ae-btn primary", onClick: Pe, children: "保存" })] })] }) }), document.body)] });
}
function Mo() {
  const n = Mt((m) => m.dialog), s = Mt((m) => m.closeDialog), t = Mt((m) => m.toasts), r = Mt((m) => m.dropToast), [a, i] = x.useState(""), o = x.useRef(null), c = x.useRef(null);
  x.useEffect(() => {
    if (!n) return;
    if (n.kind === "prompt") {
      i(n.value ?? "");
      const f = setTimeout(() => {
        var p, h;
        (p = o.current) == null || p.focus(), (h = o.current) == null || h.select();
      }, 60);
      return () => clearTimeout(f);
    }
    i("");
    const m = setTimeout(() => {
      var f;
      return (f = c.current) == null ? void 0 : f.focus();
    }, 60);
    return () => clearTimeout(m);
  }, [n]), x.useEffect(() => {
    if (!n) return;
    const m = (f) => {
      f.key === "Escape" && (f.preventDefault(), s(n.kind === "confirm" ? false : null));
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [n, s]);
  const u = () => {
    if (n) if (n.kind === "confirm") s(true);
    else {
      const m = a.trim();
      if (!m) return;
      s(m);
    }
  };
  return e.jsxs(e.Fragment, { children: [t.length > 0 && e.jsx("div", { className: "toast-stack", role: "status", "aria-live": "polite", children: t.map((m) => e.jsx("button", { className: `toast toast-${m.tone}`, onClick: () => r(m.id), type: "button", children: m.text }, m.id)) }), n && e.jsx("div", { className: "dialog-backdrop", onClick: () => s(n.kind === "confirm" ? false : null), children: e.jsxs("div", { className: `dialog-card${n.kind === "prompt" ? " has-input" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": n.title, onClick: (m) => m.stopPropagation(), children: [e.jsxs("div", { className: "dialog-body", children: [e.jsx("div", { className: "dialog-title", children: n.title }), n.message && e.jsx("div", { className: "dialog-message", children: n.message }), n.kind === "prompt" && e.jsx("input", { ref: o, className: "dialog-input", value: a, placeholder: n.placeholder, maxLength: n.maxLength ?? 80, onChange: (m) => i(m.target.value), onKeyDown: (m) => {
    m.key === "Enter" && (m.preventDefault(), u());
  } })] }), e.jsxs("div", { className: "dialog-actions", children: [e.jsx("button", { type: "button", className: "dialog-btn", onClick: () => s(n.kind === "confirm" ? false : null), children: n.kind === "confirm" && n.cancelText || "取消" }), e.jsx("button", { ref: c, type: "button", className: `dialog-btn primary${n.kind === "confirm" && n.danger ? " danger" : ""}`, disabled: n.kind === "prompt" && !a.trim(), onClick: u, children: (n.kind === "confirm", n.confirmText || "确定") })] })] }) })] });
}
const So = x.lazy(() => Rt(() => import("./GlassTuner-B9Vsi8yU.js"), __vite__mapDeps([6, 1]), import.meta.url).then((n) => ({ default: n.GlassTuner }))), ko = typeof location < "u" && new URLSearchParams(location.search).has("tune"), Ur = [{ id: "conservative", label: "保守", hint: "只衔接鲸鱼的位置、大小和颜色" }, { id: "normal", label: "正常", hint: "鲸鱼归位与标题、背景统一编排" }, { id: "bold", label: "激进", hint: "点阵聚合，再沿轻微弧线归位" }], qr = typeof window < "u" && !!window.DshNative, Co = typeof location < "u" && !qr ? new URLSearchParams(location.search).get("launch") : null;
var ar;
const Tn = (ar = Ur.find((n) => n.id === Co)) == null ? void 0 : ar.id, Kr = [{ id: "paper", label: "纸白", hint: "暖白纸面、墨色文字与细分隔线" }, { id: "graphite", label: "石墨", hint: "中性深灰、清晰边界与浅色主按钮" }, { id: "sage", label: "苔绿", hint: "低饱和灰绿与安静的分层表面" }, { id: "clay", label: "陶土", hint: "暖灰底色与克制的大地色强调" }], Eo = typeof location < "u" && !qr ? new URLSearchParams(location.search).get("look") : null;
var ir;
const tt = (ir = Kr.find((n) => n.id === Eo)) == null ? void 0 : ir.id;
function Xn(n, s) {
  const generation = epoch;
  let t = "", r = "", a = null;
  const i = () => {
    a && (clearTimeout(a), a = null);
    const c = t, u = r;
    t = "", r = "";
    if (generation !== epoch) return;
    const m = pe.getState();
    u && m.appendReasoning(n, s, u), c && m.appendToMessage(n, s, c);
  }, o = () => {
    a || (a = setTimeout(i, 50));
  };
  return { append: (c) => {
    t += c, o();
  }, appendReasoning: (c) => {
    r += c, o();
  }, flush: i };
}
function Ot(n) {
  const s = String((n == null ? void 0 : n.message) || n || "未知错误");
  return Ua(s) ? "这段对话已经超过模型上下文窗口，无法继续发送。可以删除前面的一些旧消息，或新建一个对话继续聊。" : s;
}
async function Io(n, s, t) {
  const r = ke.getState().settings;
  const controller = new AbortController();
  titles.get(s)?.abort();
  titles.set(s, controller);
  if (!r.apiKey) {
    t();
    return;
  }
  try {
    const a = { ...r, systemPrompt: "为对话起一个简短标题（不超过 20 字），直接输出标题本身，不要引号、句号或任何解释。", webSearch: false, thinkingLevel: "off", stream: false, maxTokens: 30, temperature: 0.3 };
    let i = "";
    await wn(a, [{ id: "t1", role: "user", content: n.slice(0, 1e3), createdAt: Date.now() }], { onDelta: (o) => {
      i += o;
    } }, controller.signal), checkSignal(controller.signal), i = i.trim().replace(/^["“『「]+|["”』」]+$/g, "").slice(0, 30), i ? pe.getState().renameConversation(s, i.replace(/\n/g, " ")) : t();
  } catch {
    if (!controller.signal.aborted) t();
  } finally {
    if (titles.get(s) === controller) titles.delete(s);
  }
}
function To() {
  const { conversations: n, activeId: s, streamingIds: t, folders: r, setActive: a, startFresh: i, createConversation: o, addMessage: c, updateMessage: u, appendToMessage: m, appendReasoning: f, setStreaming: p, stopStream: h, renameConversation: v, branchConversation: y, deleteMessages: L, persistError: b } = pe(), { settings: I } = ke(), [$, C] = x.useState(false), [A, z] = x.useState(false), B = x.useCallback(() => {
    z(true), setTimeout(() => {
      ee(false), z(false);
    }, 160);
  }, []), [_, D] = x.useState(false), [q, E] = x.useState(null), [H, O] = x.useState(false), [G, J] = x.useState(/* @__PURE__ */ new Set()), V = x.useRef({ n: 0, t: 0 }), X = x.useRef(0), re = x.useCallback(() => {
    const g = T.current;
    se.current = true, U.current = performance.now(), g && g.scrollTo({ top: g.scrollHeight, behavior: "smooth" });
  }, []), ce = () => {
    const g = Date.now();
    if (g - X.current < 350) {
      X.current = 0, V.current.n = 0, re();
      return;
    }
    X.current = g;
    const M = V.current;
    M.n = g - M.t < 1500 ? M.n + 1 : 1, M.t = g, M.n >= 5 && (M.n = 0, D((R) => !R));
  }, [Z, ee] = x.useState(false), ae = x.useRef(null);
  x.useLayoutEffect(() => {
    const g = window.visualViewport, M = document.documentElement;
    let R = M.clientHeight, P = g ? Math.round(g.height) : window.innerHeight, W = 0;
    const te = (be) => {
      P = Math.max(P, be), M.classList.toggle("kbd-open", be < P - 80);
    }, ne = () => {
      const be = ae.current;
      be && be.style.getPropertyValue("--welcome-lift") && be.style.setProperty("--welcome-lift", "0px");
    };
    let de = -1, Ae = 0, Ve = -1, Ke = 0, Le = 0, mt = 0;
    const Ye = 240, me = (be) => 1 - Math.pow(1 - be, 3), Me = (be) => {
      M.style.setProperty("--app-h", Math.round(be) + "px"), te(Math.round(be)), ne();
    }, Te = (be) => {
      const Ee = Math.min(1, (be - Ke) / Ye);
      de = Ae + (Ve - Ae) * me(Ee), Me(de), Le = Ee < 1 ? requestAnimationFrame(Te) : 0;
    }, De = (be, Ee) => {
      const ze = performance.now(), pn = Ee && Ve >= 0 && ze - mt < 100;
      if (Ee && (mt = ze), de < 0 || pn || be === Ve) {
        de = be, Ve = be, Le && (cancelAnimationFrame(Le), Le = 0), Me(be);
        return;
      }
      Le && (cancelAnimationFrame(Le), Le = 0), Ae = de, Ve = be, Ke = ze, Le = requestAnimationFrame(Te);
    }, Ce = (be, Ee, ze) => {
      const pn = window.devicePixelRatio || 1, Gr = Math.max(0, be) / pn, ys = Math.max(Math.max(0, Ee), Math.max(0, ze)) / pn, Jr = window.innerHeight, Xr = Math.round(Jr - ys), Fn = window, js = Fn.__insetsStats ?? (Fn.__insetsStats = { count: 0, last: "" });
      js.count++, js.last = `${be}/${Ee}/${ze} @${Math.round(performance.now())}ms`, M.classList.add("insets-native"), M.style.setProperty("--bar-top", Gr + "px"), M.style.setProperty("--bar-bottom", ys + "px"), De(Xr, true);
      return true;
    };
    window.__insets = Ce;
    const Be = window.DshNative;
    if (Be && typeof Be.getInsets == "function") {
      const be = () => {
        let Ee = "";
        try {
          Ee = Be.getInsets();
        } catch {
        }
        const ze = Ee.split(",").map(Number);
        return Ee && ze.length === 3 && ze.every(Number.isFinite) ? (Ce(ze[0], ze[1], ze[2]), true) : false;
      };
      if (!be()) {
        let Ee = 0;
        const ze = setInterval(() => {
          Ee++, (be() || Ee > 40) && clearInterval(ze);
        }, 100);
      }
    }
    const ft = () => {
      M.classList.contains("insets-native") || (cancelAnimationFrame(W), W = requestAnimationFrame(() => {
        const be = M.clientHeight, Ee = g ? Math.round(g.height) : window.innerHeight;
        be !== R ? (R = be, M.classList.remove("vv-tracked"), M.style.removeProperty("--app-h"), M.classList.add("vv-native"), te(Ee), ne()) : g && Ee !== R ? (M.classList.remove("vv-native"), M.classList.add("vv-tracked"), De(Ee, false)) : (te(Ee), ne());
      }));
    };
    return ft(), g && (g.addEventListener("resize", ft), g.addEventListener("scroll", ft)), window.addEventListener("resize", ft), () => {
      cancelAnimationFrame(W), Le && cancelAnimationFrame(Le), g && (g.removeEventListener("resize", ft), g.removeEventListener("scroll", ft)), window.removeEventListener("resize", ft), delete window.__insets;
    };
  }, []), x.useEffect(() => (window.__androidBack = () => {
    const g = window.__dshSubBack;
    return typeof g == "function" && g() ? "1" : Z ? (ee(false), "1") : $ ? (C(false), "1") : "0";
  }, () => {
    delete window.__androidBack;
  }), [Z, $]);
  const [ie, le] = x.useState(null), xe = x.useRef(null), oe = 60, [ue, je] = x.useState(oe), ve = x.useRef(null);
  x.useEffect(() => {
    je(oe);
  }, [s]), x.useEffect(() => {
    const g = ve.current, M = T.current;
    !g || !M || (ve.current = null, requestAnimationFrame(() => {
      M.scrollTop = g.top + (M.scrollHeight - g.height);
    }));
  }, [ue]);
  const we = n.find((g) => g.id === s), fe = (we == null ? void 0 : we.messages) ?? [], [Ne, Pe] = x.useState(false), [j, S] = x.useState(""), [l, k] = x.useState(0), d = x.useMemo(() => {
    const g = j.trim().toLowerCase();
    return !Ne || !g ? [] : fe.filter((M) => (M.content || "").toLowerCase().includes(g) || (M.reasoning || "").toLowerCase().includes(g)).map((M) => M.id);
  }, [Ne, j, fe]), N = d.length ? d[Math.min(l, d.length - 1)] : null;
  x.useEffect(() => {
    k(0);
  }, [j]), x.useEffect(() => {
    Ne || (S(""), k(0));
  }, [Ne]), x.useEffect(() => {
    if (!Ne || !N) return;
    const g = fe.findIndex((P) => P.id === N);
    if (g < 0) return;
    const M = fe.length - g;
    je((P) => P >= M ? P : M);
    const R = setTimeout(() => {
      var W;
      const P = (W = T.current) == null ? void 0 : W.querySelector(`[data-mid="${N}"]`);
      P == null || P.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 80);
    return () => clearTimeout(R);
  }, [Ne, N, fe]);
  const w = x.useCallback((g) => {
    k((M) => {
      const R = d.length;
      return R ? (M + g + R) % R : 0;
    });
  }, [d.length]), F = fe.length > 0 && G.size === fe.length, se = x.useRef(true), K = x.useRef(0), T = x.useRef(null), U = x.useRef(0), Q = x.useRef(() => {
  }), Y = !!s && !!t[s], ge = x.useRef(Y);
  ge.current = Y, x.useEffect(() => {
    const g = T.current;
    if (!g) return;
    const M = () => g.scrollHeight - g.scrollTop - g.clientHeight, R = () => U.current;
    let P = 0;
    const W = () => {
      se.current = false, P = performance.now();
    }, te = () => {
      performance.now() - R() < 80 || performance.now() - P < 120 || M() < 24 && (se.current = true);
    }, ne = (Ye) => {
      (Ye.deltaY < 0 && g.scrollTop > 0 || M() > 60) && W();
    };
    let de = 0;
    const Ae = (Ye) => {
      var me;
      de = ((me = Ye.touches[0]) == null ? void 0 : me.clientY) ?? 0, P = performance.now();
    }, Ve = (Ye) => {
      var Me;
      const me = ((Me = Ye.touches[0]) == null ? void 0 : Me.clientY) ?? 0;
      (Math.abs(me - de) > 3 && g.scrollTop > 0 || me > de && g.scrollTop > 0) && W(), de = me;
    }, Ke = () => {
      P = performance.now(), M() < 24 && (se.current = true);
    };
    g.addEventListener("scroll", te, { passive: true }), g.addEventListener("wheel", ne, { passive: true }), g.addEventListener("touchstart", Ae, { passive: true }), g.addEventListener("touchmove", Ve, { passive: true }), g.addEventListener("touchend", Ke, { passive: true });
    const Le = () => {
      U.current = performance.now(), g.scrollTo({ top: g.scrollHeight, behavior: "auto" });
    };
    Q.current = Le;
    const mt = setInterval(() => {
      se.current && ge.current && Q.current();
    }, 200);
    return window.__scrollCleanup = () => clearInterval(mt), window.__scrollDebug = () => ({ top: Math.round(g.scrollTop), h: Math.round(g.scrollHeight), ch: g.clientHeight, gap: Math.round(M()), stick: se.current }), () => {
      g.removeEventListener("scroll", te), g.removeEventListener("wheel", ne), g.removeEventListener("touchstart", Ae), g.removeEventListener("touchmove", Ve), g.removeEventListener("touchend", Ke), clearInterval(mt), delete window.__scrollDebug, delete window.__scrollCleanup;
    };
  }, []), x.useEffect(() => {
    !T.current || !se.current || (cancelAnimationFrame(K.current), K.current = requestAnimationFrame(() => {
      Q.current(), K.current = requestAnimationFrame(() => {
        Q.current();
      });
    }));
  }, [fe, s]), x.useEffect(() => {
    var P;
    const g = document.documentElement, M = window.matchMedia("(prefers-color-scheme: dark)"), R = () => {
      var ne, de;
      const W = I.theme === "auto" ? M.matches ? "dark" : "light" : I.theme, te = tt ? tt === "graphite" : W === "dark" || I.styleId === "ink";
      g.setAttribute("data-theme", tt ? te ? "dark" : "light" : W), g.style.colorScheme = te ? "dark" : "light", g.setAttribute("data-style", tt ? "minimal" : I.styleId || "minimal"), g.setAttribute("data-glass", tt || I.glass === false ? "off" : "on"), g.setAttribute("data-scheme", tt || I.scheme || "ink"), g.style.setProperty("--msg-scale", String(I.textScale ?? 1)), g.style.setProperty("--msg-density", I.density === "compact" ? "0.62" : I.density === "roomy" ? "1.45" : "1"), g.setAttribute("data-density", I.density || "normal");
      try {
        const Ae = (function() {
          var b2 = getComputedStyle(g).getPropertyValue("--bg-base").trim() || "#ffffff", d2 = g.getAttribute("data-theme") === "dark", c2 = [255, 255, 255];
          if (b2.indexOf("rgb") === 0) {
            var m2 = b2.match(/[0-9.]+/g);
            if (m2) c2 = [+m2[0], +m2[1], +m2[2]];
          } else if (b2.charAt(0) === "#") {
            var h2 = b2.length === 4 ? b2.slice(1).split("").map(function(x2) {
              return x2 + x2;
            }).join("") : b2.slice(1);
            c2 = [parseInt(h2.slice(0, 2), 16), parseInt(h2.slice(2, 4), 16), parseInt(h2.slice(4, 6), 16)];
          }
          var w2 = d2 ? 0.35 : 0.055, wc = d2 ? [0, 0, 0] : [20, 24, 34], o2 = c2.map(function(v2, i2) {
            return Math.round(v2 * (1 - w2) + wc[i2] * w2);
          });
          return "#" + o2.map(function(x2) {
            return (x2 < 16 ? "0" : "") + x2.toString(16);
          }).join("");
        })();
        (de = (ne = window.DshNative) == null ? void 0 : ne.setChrome) == null || de.call(ne, te, Ae);
      } catch {
      }
    };
    return R(), (P = M.addEventListener) == null || P.call(M, "change", R), () => {
      var W;
      return (W = M.removeEventListener) == null ? void 0 : W.call(M, "change", R);
    };
  }, [I.theme, I.scheme, I.styleId, I.glass, I.textScale, I.density]), x.useEffect(() => {
    let g = false;
    const M = () => {
      g || requestAnimationFrame(() => requestAnimationFrame(() => {
        if (g) return;
        const W = window.__bootDone;
        typeof W == "function" && W();
      }));
    }, R = () => ke.persist.hasHydrated() && pe.persist.hasHydrated();
    if (R()) return M(), () => {
      g = true;
    };
    const P = [ke.persist.onFinishHydration(() => {
      R() && M();
    }), pe.persist.onFinishHydration(() => {
      R() && M();
    })];
    return () => {
      g = true, P.forEach((W) => W());
    };
  }, []), x.useEffect(() => {
    let g = false;
    const M = () => {
      g || ke.getState().settings.newChatOnLaunch && i();
    }, R = () => ke.persist.hasHydrated() && pe.persist.hasHydrated();
    if (R()) {
      M();
      return;
    }
    const P = [ke.persist.onFinishHydration(() => {
      R() && M();
    }), pe.persist.onFinishHydration(() => {
      R() && M();
    })];
    return () => {
      g = true, P.forEach((W) => W());
    };
  }, []);
  const he = () => s && we ? s : o(), Lt = x.useRef(async () => {
  }), Ue = x.useCallback((g, M) => (...R) => {
    try {
      const P = M(...R);
      P && typeof P.catch == "function" && P.catch((W) => {
        (W == null ? void 0 : W.name) !== "AbortError" && (console.error("[dsh] " + g, W), le(Ot(W)));
      });
    } catch (P) {
      if ((P == null ? void 0 : P.name) === "AbortError") return;
      console.error("[dsh] " + g, P), le(Ot(P));
    }
  }, []), At = (id) => drainQueue(id, Lt), Se = async (g, M, R, quote = q) => {
    var Ye;
    if (!I.apiKey) {
      le("请先在设置中配置 API Key"), ee(true);
      return;
    }
    le(null);
    const P = R ?? he(), W = M == null ? void 0 : M.map((me) => me.image && me.dataUrl ? { ...me, dataUrl: void 0 } : me);
    c(P, { role: "user", content: g, attachments: W, quote: quote ?? void 0 }), !R && E(null);
    const te = c(P, { role: "assistant", content: "" }), ne = new AbortController();
    p(P, true, ne);
    const de = pe.getState().getConversation(P);
    if (!de) {
      p(P, false);
      return;
    }
    const Ae = de.messages.filter((me) => me.role === "user").length === 1, Ve = performance.now(), Ke = Xn(P, te);
    let Le = false;
    const mt = () => Le ? false : (Le = true, true);
    try {
      await wn(I, de.messages.filter((me) => me.id !== te), { onDelta: Ke.append, onReasoning: Ke.appendReasoning, onIncomplete: (me, Me) => {
        var Ce;
        Ke.flush();
        const Te = (Ce = pe.getState().conversations.find((Be) => Be.id === P)) == null ? void 0 : Ce.messages.find((Be) => Be.id === te), De = (Te == null ? void 0 : Te.content) || me;
        u(P, te, { content: De + `

> ⚠️ ` + Me + "，回复可能不完整。可长按这条消息选择「继续生成」。" });
      }, onError: (me) => {
        var Ce;
        Ke.flush(), mt();
        const Me = Ot(me);
        le(Me);
        const Te = (Ce = pe.getState().conversations.find((Be) => Be.id === P)) == null ? void 0 : Ce.messages.find((Be) => Be.id === te), De = (Te == null ? void 0 : Te.content) || "";
        u(P, te, { content: De ? De + `

> ⚠️ 连接中断（` + Me + "），以上为已收到的部分内容。可长按这条消息选择「继续生成」。" : "错误：" + Me });
      } }, ne.signal);
    } catch (me) {
      if ((me == null ? void 0 : me.name) !== "AbortError" && !ne.signal.aborted && !Le) {
        const Me = Ot(me);
        le(Me);
        const Te = (Ye = pe.getState().conversations.find((Ce) => Ce.id === P)) == null ? void 0 : Ye.messages.find((Ce) => Ce.id === te), De = (Te == null ? void 0 : Te.content) || "";
        u(P, te, { content: De ? De + `

> ⚠️ ` + Me + "，以上为已收到的部分内容。可长按这条消息选择「继续生成」。" : "错误：" + Me });
      }
    } finally {
      Ke.flush();
      finishTask(P, ne);
      dt();
      try {
        const me = pe.getState().conversations.find((Ce) => Ce.id === P), Me = me == null ? void 0 : me.messages.find((Ce) => Ce.id === te), Te = de.messages.filter((Ce) => Ce.id !== te).map((Ce) => Ce.content || "").join(`
`), De = (Me == null ? void 0 : Me.content) || "";
        io({ t: Date.now(), model: I.model, pChars: Te.length, cChars: De.length, pTok: tr(Te), cTok: tr(De), ms: Math.round(performance.now() - Ve), ok: De.length > 0 && !De.startsWith("错误：") });
      } catch {
      }
      At(P);
    }
    if (Ae && I.autoTitle && !ne.signal.aborted) {
      const me = pe.getState().getConversation(P), Me = me == null ? void 0 : me.messages.find((De) => De.role === "user"), Te = () => {
        Me && v(P, Me.content.slice(0, 30).replace(/\n/g, " "));
      };
      Me && Io(Me.content, P, Te);
    }
  };
  Lt.current = Se;
  const qe = x.useCallback((g, M) => {
    const R = ke.getState().settings.streamSendMode;
    if (R === "off") return false;
    const P = pe.getState(), W = P.activeId;
    return !W || !P.streamingIds[W] ? false : (enqueue(W, { content: g, attachments: M, quote: q }), R === "interject" && P.stopStream(W), E(null), true);
  }, [q]), _e = x.useCallback(async (g) => {
    le(null);
    const M = pe.getState(), R = M.conversations.find((ne) => ne.id === M.activeId);
    if (!R || M.streamingIds[R.id]) return;
    const P = R.messages.findIndex((ne) => ne.id === g);
    if (P < 0 || R.messages[P].role !== "assistant") return;
    const old = R.messages[P];
    let accepted = false;
    const W = new AbortController();
    W.messageId = g;
    W.epoch = epoch;
    M.setStreaming(R.id, true, W);
    const te = Xn(R.id, g);
    try {
      await wn(ke.getState().settings, R.messages.slice(0, P), { onDelta: (part) => {
        if (!accepted) {
          accepted = true;
          M.updateMessage(R.id, g, { content: "", reasoning: W.thought });
        }
        te.append(part);
      }, onReasoning: (part) => {
        if (accepted) te.appendReasoning(part);
        else W.thought = (W.thought || "") + part;
      }, onIncomplete: (ne, de) => {
        te.flush();
        pe.getState().updateMessage(R.id, g, { content: (ne || old.content) + `

> ⚠️ ` + de + "，回复可能不完整。" });
      } }, W.signal);
    } catch (ne) {
      if ((ne == null ? void 0 : ne.name) !== "AbortError" && !W.signal.aborted) {
        te.flush();
        const de = Ot(ne);
        le(de), pe.getState().updateMessage(R.id, g, old);
      }
    } finally {
      te.flush();
      if (W.signal.aborted && accepted && W.epoch === epoch) M.updateMessage(R.id, g, old);
      finishTask(R.id, W);
      dt();
      At(R.id);
    }
  }, []), fn = x.useCallback(async (g) => {
    le(null);
    const M = pe.getState(), R = M.conversations.find((de) => de.id === M.activeId);
    if (!R || M.streamingIds[R.id]) return;
    const P = R.messages.findIndex((de) => de.id === g);
    if (P < 0) return;
    const W = R.messages[P];
    if (W.role !== "assistant" || !W.content) return;
    const te = new AbortController();
    te.messageId = g;
    M.setStreaming(R.id, true, te);
    const ne = Xn(R.id, g);
    try {
      await wn(ke.getState().settings, R.messages.slice(0, P + 1), { onDelta: ne.append, onReasoning: ne.appendReasoning, onIncomplete: (_2, why) => {
        ne.append("\n\n> " + why);
        ne.flush();
      } }, te.signal);
    } catch (de) {
      (de == null ? void 0 : de.name) !== "AbortError" && !te.signal.aborted && le(Ot(de));
    } finally {
      ne.flush();
      finishTask(R.id, te);
      dt();
      At(R.id);
    }
  }, []), xs = x.useCallback(async (g) => {
    const M = pe.getState(), R = M.conversations.find((W) => W.id === M.activeId);
    if (!R || M.streamingIds[R.id]) return;
    await M.branchConversation(R.id, g) && C(false);
  }, []), vs = x.useCallback(async (g, M) => {
    const R = pe.getState(), P = R.conversations.find((ne) => ne.id === R.activeId);
    if (!P || R.streamingIds[P.id]) return;
    const W = P.messages.findIndex((ne) => ne.id === g);
    if (W < 0) return;
    R.updateMessage(P.id, g, { content: M });
    const te = P.messages[W + 1];
    (te == null ? void 0 : te.role) === "assistant" && _e(te.id);
  }, [_e]), bs = x.useCallback((g) => {
    const M = pe.getState(), R = M.conversations.find((de) => de.id === M.activeId);
    if (!R) return;
    const P = R.messages.findIndex((de) => de.id === g);
    if (P < 0) return;
    const W = R.messages[P], te = R.messages[P + 1], ne = W.role === "user" && (te == null ? void 0 : te.role) === "assistant";
    (async () => {
      if (!await st({ title: "删除消息", message: ne ? "会同时删除这条消息和它的回复，不可恢复。" : "删除后不可恢复。", confirmText: "删除", danger: true })) return;
      const Ae = pe.getState();
      Ae.streamingIds[R.id] && Ae.stopStream(R.id), Ae.deleteMessage(R.id, g), ne && Ae.deleteMessage(R.id, te.id);
    })();
  }, []), Br = x.useCallback((g) => {
    const M = pe.getState(), R = M.conversations.find((ne) => ne.id === M.activeId), P = R == null ? void 0 : R.messages.find((ne) => ne.id === g);
    if (!R || !P) return;
    const W = P.content.trim();
    if (!W) return;
    const te = W.length > 500 ? W.slice(0, 500) + "…" : W;
    E({ msgId: P.id, role: P.role, excerpt: te.replace(/\s+/g, " ") });
  }, []), Hr = x.useCallback((g) => {
    O(true), J(/* @__PURE__ */ new Set([g]));
  }, []), Wr = x.useCallback((g) => {
    J((M) => {
      const R = new Set(M);
      return R.has(g) ? R.delete(g) : R.add(g), R;
    });
  }, []), _n = x.useCallback(() => {
    O(false), J(/* @__PURE__ */ new Set());
  }, []), Vr = x.useCallback(async () => {
    const g = pe.getState(), M = g.conversations.find((W) => W.id === g.activeId);
    if (!M || g.streamingIds[M.id] || G.size === 0 || !await st({ title: `删除选中的 ${G.size} 条消息`, message: "删除后无法恢复。勾选提问时会连带删除它后面的回复。", confirmText: "删除", danger: true })) return;
    const P = new Set(G);
    for (let W = 0; W < M.messages.length; W++) {
      const te = M.messages[W];
      if (P.has(te.id) && te.role === "user") {
        const ne = M.messages[W + 1];
        (ne == null ? void 0 : ne.role) === "assistant" && P.add(ne.id);
      }
    }
    L(M.id, [...P]), _n();
  }, [G, L, _n]), Gt = x.useMemo(() => ({ regenerate: Ue("regenerate", _e), continue: Ue("continue", fn), edit: Ue("edit", vs), del: Ue("delete", bs), branch: Ue("branch", xs) }), [Ue, _e, fn, vs, bs, xs]);
  x.useEffect(() => {
    const g = () => {
      je(Number.MAX_SAFE_INTEGER), document.documentElement.classList.add("printing"), requestAnimationFrame(() => {
        document.querySelectorAll("details").forEach((R) => {
          R.open = true;
        });
      });
      const M = () => {
        document.documentElement.classList.remove("printing"), window.removeEventListener("afterprint", M);
      };
      window.addEventListener("afterprint", M), setTimeout(M, 3e3);
    };
    return window.addEventListener("dsh:print-prepare", g), () => window.removeEventListener("dsh:print-prepare", g);
  }, []);
  const zn = x.useRef(null), On = x.useCallback((g) => {
    se.current = false, document.querySelector(`[data-mid="${g}"]`) || je(Number.MAX_SAFE_INTEGER), requestAnimationFrame(() => {
      const M = document.querySelector(`[data-mid="${g}"]`);
      M && (M.scrollIntoView({ block: "center", behavior: "smooth" }), M.classList.add("msg-flash"), zn.current && clearTimeout(zn.current), zn.current = setTimeout(() => M.classList.remove("msg-flash"), 1400));
    });
  }, []), Yr = x.useCallback((g, M) => {
    a(g), C(false), setTimeout(() => On(M), 120);
  }, [a, On]);
  return e.jsxs("div", { className: "app", children: [e.jsx(Mo, {}), e.jsx(hi, { open: $, onClose: () => C(false), onOpenSettings: () => {
    C(false), ee(true);
  }, onJumpToMessage: Yr }), _ && e.jsx(Lo, {}), ko && e.jsx(x.Suspense, { fallback: null, children: e.jsx(So, {}) }), (Tn || tt) && e.jsx(Ro, { inSettings: Z }), Z ? e.jsx("div", { className: "settings-transition" + (A ? " closing" : ""), children: e.jsx(uo, { onClose: B }) }) : e.jsxs("main", { className: "main", children: [H ? e.jsxs("header", { className: "topbar select-topbar", children: [e.jsx("button", { className: "icon-btn", onClick: _n, title: "取消", children: e.jsx(Xe, { size: 18 }) }), e.jsxs("div", { className: "topbar-title", children: ["已选 ", G.size, " 条"] }), e.jsx("button", { className: "select-all-btn", onClick: () => J(F ? /* @__PURE__ */ new Set() : new Set(fe.map((g) => g.id))), disabled: fe.length === 0, children: F ? "取消全选" : "全选" }), e.jsxs("button", { className: "select-del-btn", onClick: Vr, disabled: G.size === 0, children: [e.jsx(nn, { size: 15 }), "删除"] })] }) : e.jsxs("header", { className: "topbar", children: [e.jsx("button", { className: "icon-btn", onClick: () => C(true), title: "历史对话", children: e.jsx(qa, { size: 18 }) }), e.jsx("div", { className: "topbar-title", onClick: ce, children: (we == null ? void 0 : we.title) ?? "DeepSeek" }), fe.length > 0 && e.jsx("button", { className: "icon-btn" + (Ne ? " on" : ""), onClick: () => Pe((g) => !g), title: "在当前对话中搜索", "aria-pressed": Ne, children: e.jsx(xr, { size: 18 }) }), e.jsx("button", { className: "icon-btn", onClick: () => o(), title: "新对话", children: e.jsx(jt, { size: 18 }) })] }), Ne && e.jsxs("div", { className: "find-bar", children: [e.jsx("input", { className: "find-input", autoFocus: true, value: j, placeholder: "在当前对话中搜索", "aria-label": "在当前对话中搜索", onChange: (g) => S(g.target.value), onKeyDown: (g) => {
    g.key === "Enter" ? (g.preventDefault(), w(g.shiftKey ? -1 : 1)) : g.key === "Escape" && (g.preventDefault(), Pe(false));
  } }), e.jsx("span", { className: "find-count", "aria-live": "polite", children: j.trim() ? d.length ? `${Math.min(l + 1, d.length)}/${d.length}` : "0/0" : "" }), e.jsx("button", { className: "find-btn", onClick: () => w(-1), disabled: !d.length, "aria-label": "上一个", children: "↑" }), e.jsx("button", { className: "find-btn", onClick: () => w(1), disabled: !d.length, "aria-label": "下一个", children: "↓" }), e.jsx("button", { className: "find-btn", onClick: () => Pe(false), "aria-label": "关闭搜索", children: "✕" })] }), e.jsxs("div", { className: "messages-container", ref: T, children: [fe.length === 0 || Tn ? e.jsxs("div", { className: "welcome", ref: ae, children: [e.jsx("div", { className: "welcome-logo", onClick: ce, children: e.jsx(jr, { size: 84 }) }), e.jsx("h1", { children: "今天想聊点什么？" }), e.jsx("p", { className: "welcome-sub", children: "问我任何问题，或者把文字丢给我整理" }), !I.apiKey && e.jsxs("button", { className: "setup-btn", onClick: () => ee(true), children: [e.jsx(gr, { size: 15 }), "配置 API Key 开始使用"] })] }) : e.jsxs("div", { className: "messages-list" + (fe.length > 30 ? " long" : ""), role: "log", "aria-live": "polite", "aria-relevant": "additions text", "aria-label": "对话消息", "aria-busy": !!s && !!t[s], children: [ue < fe.length && e.jsxs("button", { className: "load-earlier-btn", onClick: () => {
    const g = T.current;
    g && (ve.current = { top: g.scrollTop, height: g.scrollHeight }), je((M) => M + oe);
  }, children: ["加载更早的消息（还有 ", fe.length - ue, " 条）"] }), fe.slice(Math.max(0, fe.length - ue)).map((g, M) => e.jsx(fo, { message: g, isLast: M === Math.min(ue, fe.length) - 1, findState: Ne && j.trim() && d.includes(g.id) ? g.id === N ? "active" : "hit" : void 0, streaming: !!s && !!t[s] && M === Math.min(ue, fe.length) - 1 && g.role === "assistant", onRegenerate: g.role === "assistant" ? Gt.regenerate : void 0, onContinue: g.role === "assistant" ? Gt.continue : void 0, onEdit: g.role === "user" ? Gt.edit : void 0, onDelete: Gt.del, onBranch: g.role === "assistant" ? Gt.branch : void 0, onQuote: Br, onJumpTo: On, onStartSelect: Hr, selecting: H, selected: G.has(g.id), onToggleSelect: Wr }, g.id))] }), ie && e.jsx("div", { className: "error-banner", role: "alert", "aria-live": "assertive", children: ie }), b && e.jsxs("div", { className: "error-banner persist-banner", role: "alert", children: [e.jsx("span", { children: "本地存储已满，新对话可能存不下来。" }), e.jsx("button", { onClick: () => ee(true), children: "去导出备份" })] }), e.jsx("div", { ref: xe })] }), e.jsx(No, { onSend: Ue("send", Se), onSendWhileStreaming: qe, onStop: () => h(s ?? void 0), streaming: !!s && !!t[s], disabled: false, quote: q, onClearQuote: () => E(null), draftKey: s ?? "__new__" })] })] });
}
function Ro({ inSettings: n }) {
  return e.jsxs("div", { className: `preview-dock${n ? " is-settings" : ""}`, children: [Tn && e.jsx(Po, { current: Tn }), tt && e.jsx(Do, { current: tt })] });
}
function Po({ current: n }) {
  const s = (t) => {
    const r = new URL(location.href);
    r.searchParams.set("launch", t), r.searchParams.delete("hold"), r.searchParams.delete("t"), location.assign(r);
  };
  return e.jsxs("nav", { className: "launch-preview-bar", "aria-label": "启动过渡方案预览", children: [e.jsx("span", { className: "launch-preview-label", children: "启动" }), e.jsx("div", { className: "launch-preview-options", children: Ur.map((t) => e.jsx("button", { type: "button", className: t.id === n ? "on" : "", "aria-current": t.id === n ? "page" : void 0, title: t.hint, onClick: () => s(t.id), children: t.label }, t.id)) }), e.jsx("button", { type: "button", className: "launch-preview-replay", title: "重新播放当前方案", "aria-label": "重新播放当前方案", onClick: () => location.reload(), children: "↻" })] });
}
function Do({ current: n }) {
  const s = (t) => {
    const r = new URL(location.href);
    r.searchParams.set("look", t), r.searchParams.delete("hold"), r.searchParams.delete("t"), location.assign(r);
  };
  return e.jsxs("nav", { className: "launch-preview-bar appearance-preview-bar", "aria-label": "主题外观方案预览", children: [e.jsx("span", { className: "launch-preview-label", children: "外观" }), e.jsx("div", { className: "launch-preview-options", children: Kr.map((t) => e.jsxs("button", { type: "button", className: t.id === n ? "on" : "", "aria-current": t.id === n ? "page" : void 0, title: t.hint, onClick: () => s(t.id), children: [e.jsx("span", { className: `look-swatch ${t.id}`, "aria-hidden": "true" }), t.label] }, t.id)) })] });
}
function Lo() {
  const [n, s] = x.useState("");
  return x.useEffect(() => {
    const t = () => {
      var f, p, h;
      const a = document.documentElement, i = getComputedStyle(a), o = (f = document.querySelector(".topbar")) == null ? void 0 : f.getBoundingClientRect(), c = (p = document.querySelector(".chat-input-container")) == null ? void 0 : p.getBoundingClientRect(), u = window.visualViewport, m = window.__insetsStats;
      s([`classes: ${a.className || "(none)"}`, `app-h: ${i.getPropertyValue("--app-h").trim() || "-"}  bar-top: ${i.getPropertyValue("--bar-top").trim() || "-"}`, `composer-h: ${i.getPropertyValue("--composer-h").trim() || "-"}  lift: ${i.getPropertyValue("--welcome-lift").trim() || "-"}`, `inner: ${window.innerWidth}x${window.innerHeight}  doc: ${a.clientWidth}x${a.clientHeight}`, `vv: ${u ? Math.round(u.height) + "@" + Math.round(u.offsetTop) : "none"}`, `scroll: winY=${Math.round(window.scrollY)} mcY=${Math.round(((h = document.querySelector(".messages-container")) == null ? void 0 : h.scrollTop) || 0)}`, `topbar: ${o ? Math.round(o.top) + "," + Math.round(o.height) : "MISSING"}`, `composer: ${c ? Math.round(c.top) + "~" + Math.round(c.bottom) : "MISSING"}`, `insets calls: ${m ? m.count + "  last " + m.last : "0"}`, `build: 1.3.7  native bridge: ${window.DshNative ? "yes" : "no"}`].join(`
`));
    };
    t();
    const r = setInterval(t, 300);
    return () => clearInterval(r);
  }, []), e.jsx("pre", { className: "dbg-panel", onClick: () => {
    var t;
    return (t = navigator.clipboard) == null ? void 0 : t.writeText(n).catch(() => {
    });
  }, children: n });
}
na.createRoot(document.getElementById("root")).render(e.jsx(bn.StrictMode, { children: e.jsx(To, {}) }));
export { ho as c, e as j, x as r, Re as t };
