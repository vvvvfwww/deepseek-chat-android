(function () {
  'use strict';

  function init(root) {
    var textCanvas = document.createElement('canvas');
    textCanvas.className = 'ds-text-field';
    textCanvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(textCanvas, root);

    var textCtx = textCanvas.getContext('2d', { alpha: true });
    if (!textCtx) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var glyphs = new Map();
    var pending = [];
    var observed = new WeakMap();
    var clipped = new Set();
    var liveId = null;
    var subscribed = false;
    var dpr = 1;
    var width = 0;
    var height = 0;
    var previous = 0;
    // A small jitter table for the strokes of incoming text only.
    var points = Array.from({length:192}, function (_,i) {
      return {u:Math.random(), v:Math.random(), noise:i*.61803398875%1, alpha:Math.random()};
    });
    function smooth(value) {
      value = Math.max(0, Math.min(1, value));
      return value * value * (3 - 2 * value);
    }

    function resize() {
      dpr = Math.min(3, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      var nextWidth = Math.max(1, Math.round(width * dpr));
      var nextHeight = Math.max(1, Math.round(height * dpr));
      if (textCanvas.width !== nextWidth || textCanvas.height !== nextHeight) {
        textCanvas.width = nextWidth;
        textCanvas.height = nextHeight;
      }
    }

    function sampleGlyph(char, font) {
      var key = font + char;
      if (glyphs.has(key)) return glyphs.get(key);
      var mask = document.createElement('canvas');
      mask.width = mask.height = 56;
      var pen = mask.getContext('2d');
      pen.font = font;
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.fillText(char, 28, 28);
      var pixels = pen.getImageData(0, 0, 56, 56).data;
      var dots = [];
      for (var i = 3; i < pixels.length; i += 4) {
        if (pixels[i] > 84) dots.push([(i >> 2) % 56 - 28, Math.floor(i / 224) - 28]);
      }
      if (glyphs.size >= 192) glyphs.clear();
      glyphs.set(key, dots);
      return dots;
    }

    var replyIndex = 0, actionRow = null;
    function syncActions(now) {
      var last = pending[pending.length - 1];
      var row = last && last.start + 150 > now && last.node.isConnected ?
        last.block.closest('.message-assistant')?.querySelector('.message-actions') : null;
      if (row === actionRow) return;
      if (actionRow) {
        actionRow.style.removeProperty('visibility');
        if (actionRow.isConnected && !reduce.matches && document.documentElement.dataset.motion !== 'off') {
          actionRow.animate([{opacity:0},{opacity:1}], { duration:180 });
        }
      }
      actionRow = row;
      if (row) row.style.visibility = 'hidden';
    }
    // Mark a reply before React commits it, including streams completed in one batch.
    function bindStore() {
      if (subscribed || !window.__dsStore) return;
      subscribed = true;
      window.__dsStore.subscribe(function (state, previousState) {
        if (previousState && previousState.activeId !== state.activeId) {
          liveId = null;
          pending.length = 0;
        }
        if (!state.streamingIds || !state.streamingIds[state.activeId]) return;
        var chat = state.conversations.find(function (c) { return c.id === state.activeId; });
        var targetId = state.streamingIds[state.activeId].messageId;
        var last = chat && (targetId ? chat.messages.find(m => m.id === targetId) : chat.messages[chat.messages.length - 1]);
        if (last && last.role === 'assistant' && liveId !== String(last.id)) {
          liveId = String(last.id);
          replyIndex = 0;
        }
      });
    }

    function queueText(content, now, enabled) {
      var body = content.querySelector('.markdown-body');
      if (!body) return;
      var text = body.textContent;
      var previousText = observed.get(content) || '';
      if (previousText === text) return;
      observed.set(content, text);
      if (!enabled) return;
      if (!text.startsWith(previousText)) {
        let shared = 0;
        while (shared < text.length && text[shared] === previousText[shared]) shared++;
        previousText = text.slice(0, shared);
      }
      var walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
      var offset = 0, node, batch = [];
      while ((node = walker.nextNode())) {
        var start = Math.max(0, previousText.length - offset);
        offset += node.length;
        var block = node.parentElement.closest('p,h1,h2,h3,h4,h5,h6,li');
        if (start >= node.length || !block || node.parentElement.closest('code,pre,table,svg,a,.katex,button')) continue;
        var style = getComputedStyle(node.parentElement);
        var font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
        for (var char of node.data.slice(start)) {
          if (/^[\u3400-\u9fffA-Za-z0-9，。？！、：；]$/.test(char)) {
            batch.push({node:node, block:block, char:char, font:font, offset:start});
          }
          start += char.length;
        }
      }
      var step = Math.min(54, 3200 / Math.max(1,batch.length));
      var last = pending[pending.length-1];
      var next = last ? Math.max(now,last.start+step) : now;
      batch.forEach(function (item, i) {
        item.index = replyIndex++;
        item.start = next + i * step;
        pending.push(item);
      });
      // Keep the first glyphs and sample the rest across the complete output.
      if (pending.length > 500) {
        var tail = pending.slice(4);
        pending = pending.slice(0,4).concat(Array.from({length:496}, (_,i)=>tail[Math.round(i*(tail.length-1)/495)]));
      }
      if (pending.length && pending[pending.length-1].start > now+3800) {
        pending.forEach(function (item,i) { item.start = Math.min(item.start,now+3800*i/pending.length); });
      }
    }

    function updateReply() {
      var content = liveId ? root.querySelector('.message-assistant[data-mid="' + CSS.escape(liveId) + '"] > .message-content') :
        root.querySelector('.main .message-assistant:last-child > .message-content');
      if (!content) return;
      var streaming = content.classList.contains('streaming');
      if (!streaming && (!liveId || content.parentElement.dataset.mid !== liveId)) return;
      var enabled = !reduce.matches && document.documentElement.dataset.motion !== 'off' &&
        !root.querySelector('.sider.open,.settings-transition');
      queueText(content, performance.now(), enabled);
    }

    // Clip the live paragraph at the next glyph without replacing React text nodes.
    function drawWriting(now, viewport, bottom, enabled) {
      if (!enabled) pending.length = 0;
      syncActions(now);
      if (!pending.length && !clipped.size) return;
      var activeBlocks = new Set();
      var range = document.createRange();
      textCtx.save();
      textCtx.beginPath();
      textCtx.rect(viewport.left, viewport.top, viewport.width, Math.max(0, bottom - viewport.top));
      textCtx.clip();
      pending = pending.filter(function (item) {
        var age = now - item.start, node = item.node;
        if (age >= 240 || !node.isConnected || node.data[item.offset] !== item.char) return false;
        var block = item.block;
        if (age < 0 && activeBlocks.has(block)) return true;
        range.setStart(node, item.offset);
        range.setEnd(node, item.offset+1);
        var rect = range.getBoundingClientRect();
        if (!rect.width) return false;
        if (age < 240 && !activeBlocks.has(block)) {
          var box = block.getBoundingClientRect();
          var xCut = Math.max(0,rect.left-box.left)+'px';
          var yCut = Math.max(0,rect.top-box.top-1)+'px';
          var bottomCut = Math.max(0,rect.bottom-box.top+1)+'px';
          block.style.clipPath = 'polygon(0 0,100% 0,100% '+yCut+','+xCut+' '+yCut+','+xCut+' '+bottomCut+',0 '+bottomCut+')';
          activeBlocks.add(block);
        }
        if (age < 0 || rect.bottom < viewport.top || rect.top >= bottom) return true;
        var dots = sampleGlyph(item.char, item.font);
        var x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
        var ink = smooth(age/55) * (1 - smooth((age-138)/102));
        if (age > 125) {
          textCtx.font = item.font;
          textCtx.textAlign = 'center';
          textCtx.textBaseline = 'middle';
          textCtx.globalAlpha = smooth((age-125)/115);
          textCtx.fillText(item.char, x, y);
        }
        for (var j = 0; j < dots.length; j += 2) {
          var seed = points[(item.index*97 + j*13) % points.length];
          var f = smooth((age - 32*seed.noise)/155);
          var sx = x + 8 + 22*seed.u, sy = y + Math.sin(x*.028+seed.u)*8 + (seed.v-.5)*12;
          textCtx.globalAlpha = ink * (.37 + .55 * seed.alpha);
          textCtx.beginPath();
          textCtx.arc(sx+(x+dots[j][0]-sx)*f, sy+(y+dots[j][1]-sy)*f, .68, 0, Math.PI*2);
          textCtx.fill();
        }
        return true;
      });
      textCtx.restore();
      clipped.forEach(function (block) {
        if (!activeBlocks.has(block)) block.style.removeProperty('clip-path');
      });
      clipped = activeBlocks;
    }

    function draw(now) {
      resize();
      if (!width || !height) return;

      var html = document.documentElement;
      var dark = html.dataset.theme === 'dark' || html.dataset.style === 'ink';
      var staticMotion = reduce.matches || html.dataset.motion === 'off';
      var blocked = !!root.querySelector('.sider.open, .sider-mask.show, .settings-transition, .select-topbar, .find-bar') ||
        !!document.querySelector('.ds-br-panel.on, .reading-sheet, .chip-menu, [role="dialog"]');
      var enabled = !blocked && !staticMotion && !document.getElementById('boot');
      var composer = root.querySelector('.chat-input-container');
      var fieldBottom = composer ? composer.getBoundingClientRect().top : height;

      textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      textCtx.clearRect(0, 0, width, height);
      textCtx.fillStyle = dark ? '#f2f2f4' : '#242428';
      var viewportElement = root.querySelector('.messages-container');
      if (!viewportElement) {
        drawWriting(now, null, 0, false);
        return;
      }
      var viewport = viewportElement.getBoundingClientRect();

      drawWriting(now, viewport, Math.min(viewport.bottom, fieldBottom), enabled);
    }

    var scheduled = false;
    function wake() {
      if (scheduled || document.hidden) return;
      scheduled = true;
      requestAnimationFrame(frame);
    }
    function frame(now) {
      scheduled = false;
      if (document.hidden) return;
      if (now - previous < 15) { wake(); return; }

      previous = now;
      bindStore();
      updateReply();
      if (!pending.length && !clipped.size && !actionRow) return;
      draw(now);
      if (pending.length || clipped.size || actionRow) wake();
    }
    window.addEventListener('preferences-restored',wake);
    reduce.addEventListener?.('change',wake);
    new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-style','data-motion']});
    var observer = new MutationObserver(function (records) {
      // Ignore SVG decorations and gestures. Batch streamed text reads into the next frame.
      if (records.every(record=>record.target instanceof SVGElement ||
          record.target.classList?.contains('bot-carrier'))) return;
      wake();
    });
    observer.observe(document.body, {childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['class']});
    document.addEventListener('visibilitychange', wake);
    wake();
  }

  function start() {
    var root = document.getElementById('root');
    if (root) {
      init(root);
      return;
    }
    var observer = new MutationObserver(function () {
      var ready = document.getElementById('root');
      if (!ready) return;
      observer.disconnect();
      init(ready);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
