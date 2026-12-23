(function () {
  'use strict';

  function init(root) {
    var canvas = document.createElement('canvas');
    canvas.className = 'ds-particle-field';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, root);

    var replyCanvas = document.createElement('canvas');
    replyCanvas.className = 'ds-reply-field';
    replyCanvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(replyCanvas, root);

    var textCanvas = document.createElement('canvas');
    textCanvas.className = 'ds-text-field';
    textCanvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(textCanvas, root);

    var ctx = canvas.getContext('2d', { alpha: true });
    var replyCtx = replyCanvas.getContext('2d', { alpha: true });
    var textCtx = textCanvas.getContext('2d', { alpha: true });
    if (!ctx || !replyCtx || !textCtx) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var starts = new WeakMap();
    var glyphs = new Map();
    var pending = [];
    var observed = new WeakMap();
    var clipped = new Set();
    var liveId = null;
    var subscribed = false;
    var fieldOpacity = 0, fieldTime = 0;
    var dpr = 1;
    var width = 0;
    var height = 0;
    var phase = 0;
    var previous = 0;
    var particleRate = 1;
    var points = Array.from({ length: 1950 }, function (_, i) {
      return {
        u: Math.random(),
        v: Math.random(),
        theta: Math.random() * Math.PI * 2,
        radius: 0.31 + Math.random() * 0.64,
        alpha: 0.36 + Math.random() * 0.64,
        noise: Math.random(),
        index: i
      };
    });
    function smooth(value) {
      value = Math.max(0, Math.min(1, value));
      return value * value * (3 - 2 * value);
    }

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      var nextWidth = Math.max(1, Math.round(width * dpr));
      var nextHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      if (replyCanvas.width !== nextWidth || replyCanvas.height !== nextHeight) {
        replyCanvas.width = nextWidth;
        replyCanvas.height = nextHeight;
      }
      if (textCanvas.width !== nextWidth || textCanvas.height !== nextHeight) {
        textCanvas.width = nextWidth;
        textCanvas.height = nextHeight;
      }
    }

    var boot = document.querySelector('#boot[data-flow]');
    var launchTime = 0;
    if (boot) {
      // Sample the strokes of flow-mark.svg without the surrounding white tile.
      var mask = document.createElement('canvas');
      mask.width = mask.height = 120;
      var pen = mask.getContext('2d');
      pen.lineCap = pen.lineJoin = 'round';
      pen.lineWidth = 10;
      pen.stroke(new Path2D('M30 68C21 50 35 30 54 30H79C89 30 94 43 86 50L54 78 M90 52C99 70 85 90 66 90H41C31 90 26 77 34 70L66 42'));
      var data = pen.getImageData(0, 0, 120, 120).data;
      var ink = [];
      for (var n = 0; n < data.length; n += 4) if (data[n + 3] > 127) ink.push(n / 4);
      points.forEach(function (p) {
        var index = Math.floor(Math.random() * ink.length);
        var pixel = ink[index];
        ink[index] = ink[ink.length - 1];
        ink.pop();
        p.ix = (pixel % 120 - 59.5) * 88 / 120;
        p.iy = (Math.floor(pixel / 120) - 59.5) * 88 / 120;
        // Release the strokes diagonally, keeping each dot on its original side.
        p.delay = 775 + 5.6 * p.ix + 2.3 * p.iy + 55 * (p.noise - .5);
        p.u = (p.u + (p.ix < 0 ? 0 : 1)) / 2;
      });
      launchTime = performance.now();
      boot.firstElementChild.animate([
        { opacity: 0, transform: 'scale(.96)', filter: 'blur(1px)' },
        { opacity: 1, transform: 'scale(1)', filter: 'blur(0)', offset: .44 },
        { opacity: 1, transform: 'scale(1)', offset: .69 },
        { opacity: 0, transform: 'scale(1)' }
      ], { duration: 620 });
    }

    function wander(key, time) {
      var i = Math.floor(time), f = time - i;
      function value(n) {
        var h = Math.imul(n ^ key, 0x45d9f3b);
        h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
        return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
      }
      var a = value(i - 1), b = value(i), c = value(i + 1), d = value(i + 2);
      return b + .5 * f * (c - a + f * (2*a - 5*b + 4*c - d + f * (3*(b-c) + d-a)));
    }

    function positionTide(p, w, top, bottom) {
      var time = phase * 2.35;
      var key = Math.imul(p.index + 1, 2654435761);
      var clock = phase * (1.05 + p.noise * 1.35) + p.theta;
      var jitter = wander(key, clock), flutter = wander(key + 2, clock * .91);
      var angle = p.theta + time * (.145 + .195 * p.noise) + .07 * Math.sin(time * .83 + p.theta);
      var radius = .26 + .29 * (p.u - .5) + .049 * Math.sin(3 * angle + time * .51)
        + .017 * Math.cos(2 * angle - time * .73) + .17 * (p.v - .5);
      var diffuse = p.index % 5 === 0;
      p.x = w * (diffuse ? p.u + .082 * jitter : .5 + 1.48 * radius * Math.cos(angle) + .04 * jitter);
      p.y = top + (bottom - top) * (diffuse ? p.v + .065 * flutter :
        .51 + radius * Math.sin(angle) + .09 * Math.sin(2 * angle - time * .43) + .038 * flutter);
      p.depth = .5 + .5 * Math.sin(p.theta + time * .48);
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

    // Mark a reply before React commits it, including streams completed in one batch.
    function bindStore() {
      if (subscribed || !window.__dsStore) return;
      subscribed = true;
      window.__dsStore.subscribe(function (state, previousState) {
        if (previousState && previousState.activeId !== state.activeId) liveId = null;
        if (!state.streamingIds || !state.streamingIds[state.activeId]) return;
        var chat = state.conversations.find(function (c) { return c.id === state.activeId; });
        var last = chat && chat.messages[chat.messages.length - 1];
        if (last && last.role === 'assistant') liveId = String(last.id);
      });
    }

    function queueText(content, now, rate, enabled) {
      var body = content.querySelector('.markdown-body');
      if (!body) return;
      var text = body.textContent;
      var previousText = observed.get(content) || '';
      if (previousText === text) return;
      observed.set(content, text);
      if (!enabled || !text.startsWith(previousText)) return;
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
      var step = Math.min([68,48,35][rate], 1750 / Math.max(1,batch.length));
      var last = pending[pending.length-1];
      var next = last ? Math.max(now,last.start+step) : now;
      batch.forEach(function (item, i) {
        item.start = next + i * step;
        pending.push(item);
      });
      if (pending.length > 500) pending.splice(0,pending.length-500);
      if (pending.length && pending[pending.length-1].start > now+1850) {
        pending.forEach(function (item,i) { item.start = Math.min(item.start,now+1850*i/pending.length); });
      }
    }

    function updateReply() {
      var content = root.querySelector('.main .message-assistant:last-child > .message-content');
      if (!content) return;
      var streaming = content.classList.contains('streaming');
      if (!streaming && (!liveId || content.parentElement.dataset.mid !== liveId)) return;
      var enabled = !reduce.matches && document.documentElement.dataset.motion !== 'off' &&
        localStorage.getItem('dsh-flow-particles') !== '0' && !root.querySelector('.sider.open,.settings-transition');
      queueText(content, performance.now(), particleRate, enabled);
    }

    // Clip the live paragraph at the next glyph without replacing React text nodes.
    function drawWriting(now, viewport, bottom, enabled) {
      if (!enabled) pending.length = 0;
      if (!pending.length && !clipped.size) return;
      var activeBlocks = new Set();
      var range = document.createRange();
      textCtx.save();
      textCtx.beginPath();
      textCtx.rect(viewport.left, viewport.top, viewport.width, Math.max(0, bottom - viewport.top));
      textCtx.clip();
      pending = pending.filter(function (item) {
        var age = now - item.start, node = item.node;
        if (age >= 235 || !node.isConnected || node.data[item.offset] !== item.char) return false;
        var block = item.block;
        if (age < 0 && activeBlocks.has(block)) return true;
        range.setStart(node, item.offset);
        range.setEnd(node, item.offset+1);
        var rect = range.getBoundingClientRect();
        if (!rect.width) return false;
        if (age < 155 && !activeBlocks.has(block)) {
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
        var ink = smooth(age/55) * (1 - smooth((age-138)/97));
        for (var j = 0; j < dots.length; j += 2) {
          var seed = points[(item.offset*97 + j*13) % points.length];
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
      var color = dark ? '#eee' : '#252525';
      var storedLevel = localStorage.getItem('dsh-flow-particles');
      var storedRate = localStorage.getItem('dsh-flow-particle-rate');
      var levelValue = storedLevel === null ? 1 : Number(storedLevel);
      var rateValue = storedRate === null ? 1 : Number(storedRate);
      var level = Number.isFinite(levelValue) ? Math.max(0, Math.min(2, levelValue)) : 1;
      var rate = Number.isFinite(rateValue) ? Math.max(0, Math.min(2, rateValue)) : 1;
      particleRate = rate;
      var staticMotion = reduce.matches || html.dataset.motion === 'off';
      var flowTime = staticMotion ? 0 : now * [0.00072, 0.00125, 0.00185][rate];
      var blocked = !!root.querySelector('.sider.open, .sider-mask.show, .settings-transition, .select-topbar, .find-bar') ||
        !!document.querySelector('.ds-br-panel.on, .reading-sheet, .chip-menu, [role="dialog"]');
      var empty = !!root.querySelector('.main .messages-container .welcome');
      var strength = [0, .62, .94][level];
      var enabled = !blocked && level && !staticMotion && !(boot && boot.isConnected);
      var stream = root.querySelector('.message-assistant .message-content.streaming');
      bindStore();
      updateReply();
      var elapsed = now - launchTime;
      if (boot && (elapsed >= 1210 || staticMotion) && boot.isConnected) {
        html.classList.remove('flow-launching');
        if (!staticMotion) html.classList.add('flow-reveal');
        boot.remove();
      }
      if (boot && (elapsed >= 1880 || staticMotion)) {
        html.classList.remove('flow-reveal');
        boot = null;
      }
      var messages = blocked || empty || (boot && boot.isConnected) ? [] : root.querySelectorAll('.main .message-assistant');
      var marks = [];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      var fade = document.activeElement && document.activeElement.tagName === 'TEXTAREA' ? .35 : 1;
      var dt = Math.min(64, now - fieldTime);
      fieldTime = now;
      if (blocked || !level || (!empty && !stream && !root.querySelector('.send-btn.stop'))) fieldOpacity = 0;
      else if (staticMotion || boot) fieldOpacity = empty ? 1 : 0;
      else fieldOpacity = Math.max(0, Math.min(1, fieldOpacity + (empty ? dt/800 : -dt/850)));
      var showField = fieldOpacity > 0;
      fade *= smooth(fieldOpacity);
      var topbar = root.querySelector('.main > .topbar:not(.select-topbar)');
      var composer = root.querySelector('.main .chat-input-container');
      var fieldTop = topbar ? topbar.getBoundingClientRect().bottom : 0;
      var fieldBottom = composer ? composer.getBoundingClientRect().top : height;
      var heading = empty ? root.querySelector('.main .welcome h1') : null;
      var headingRect = heading ? heading.getBoundingClientRect() : null;
      // A restored conversation must be particle-free by the time its text appears.
      if (!showField) fade = 0;
      var dissolve = boot && !blocked && (empty || elapsed < 1210);
      for (var i = 0; (showField || dissolve) && i < points.length; i++) {
        var p = points[i];
        positionTide(p, width, fieldTop, fieldBottom);
        var x = p.x, y = p.y, size = p.radius * (.86 + .32*p.depth);
        var mix = dissolve ? smooth((elapsed - p.delay) / 825) : 1;
        var opacity = strength * p.alpha * (.43 + .57 * Math.sin(p.v * Math.PI)) *
          (.88 + .12 * Math.sin(p.theta + phase));
        var textClear = headingRect ? .055 + .945 * smooth((Math.abs(y-headingRect.top-headingRect.height/2)-16)/68 +
          Math.max(0,Math.abs(x-width/2)-78)/62) : 1;
        opacity *= smooth((y-fieldTop)/52)*smooth((fieldBottom-y)/62)*(i%5===0 ? .48 : .7+.48*p.depth);
        var stroke = 0;
        if (mix < 1) {
          var curl = Math.sin(Math.PI * mix);
          x += (width / 2 + p.ix - x) * (1 - mix) + curl * (14 * Math.sin(p.theta + mix * 2) + .38 * p.iy);
          y += (height / 2 + p.iy - y) * (1 - mix) + curl * (22 * Math.cos(p.theta - mix * 2) - 20 - .52 * p.ix);
          size += (.73 - size) * (1 - mix);
          stroke = smooth((elapsed - 380) / 180) * (.61 + .28 * p.alpha) * Math.pow(1 - mix, 3);
        }
        if (!showField) stroke *= 1 - smooth((elapsed - 850) / 360);
        ctx.globalAlpha = fade * opacity * mix * textClear + stroke;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      var preview = document.querySelector('.ds-flow-particle-page .ds-flow-particle-preview canvas');
      if (preview) {
        var previewRect = preview.getBoundingClientRect();
        var previewWidth = previewRect.width;
        var previewHeight = previewRect.height;
        var previewDpr = Math.min(2, window.devicePixelRatio || 1);
        var previewPixelWidth = Math.max(1, Math.round(previewWidth * previewDpr));
        var previewPixelHeight = Math.max(1, Math.round(previewHeight * previewDpr));
        if (preview.width !== previewPixelWidth || preview.height !== previewPixelHeight) {
          preview.width = previewPixelWidth;
          preview.height = previewPixelHeight;
        }
        var previewCtx = preview.getContext('2d');
        if (previewCtx) {
          previewCtx.setTransform(previewDpr, 0, 0, previewDpr, 0, 0);
          previewCtx.clearRect(0, 0, previewWidth, previewHeight);
          previewCtx.fillStyle = color;
          var previewCount = Math.min(880, points.length);
          for (var pi = 0; level > 0 && pi < previewCount; pi++) {
            var pp = points[pi];
            positionTide(pp, previewWidth, 0, previewHeight);
            previewCtx.globalAlpha = strength * pp.alpha *
              (.43 + .57 * Math.sin(pp.v * Math.PI)) * (.88 + .12 * Math.sin(pp.theta + phase));
            previewCtx.beginPath();
            previewCtx.arc(pp.x, pp.y, pp.radius, 0, Math.PI * 2);
            previewCtx.fill();
          }
          previewCtx.globalAlpha = 1;
        }
      }

      replyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      replyCtx.clearRect(0, 0, width, height);
      replyCtx.fillStyle = dark ? '#fafafa' : '#171717';
      textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      textCtx.clearRect(0, 0, width, height);
      textCtx.fillStyle = dark ? '#f2f2f4' : '#242428';
      var viewportElement = root.querySelector('.messages-container');
      if (!viewportElement) {
        drawWriting(now, null, 0, false);
        return;
      }
      var viewport = viewportElement.getBoundingClientRect();

      for (var m = 0; m < messages.length; m++) {
        var content = messages[m].querySelector(':scope > .message-content');
        if (!content || content.querySelector('.thinking-indicator, .stopped-hint') ||
            !content.textContent.trim()) continue;
        var rect = content.getBoundingClientRect();
        if (rect.top - 22 < viewport.top || rect.top > viewport.bottom) continue;
        var started = starts.get(content);
        if (started === undefined) {
          started = content.classList.contains('streaming') ? now : now - 1300;
          starts.set(content, started);
        }
        marks.push({ rect: rect, started: started, index: m });
      }

      drawWriting(now, viewport, Math.min(viewport.bottom, fieldBottom), enabled && !empty);
      if (!level || !messages.length) return;
      for (var j = 0; j < marks.length; j++) {
        var mark = marks[j];
        var rect = mark.rect;
        var travel = staticMotion ? 1 : (now - mark.started) / [1250, 970, 760][rate];
        var cx = rect.left + 10;
        var cy = rect.top - 11;
        var base = (mark.index * 11 + 3) % points.length;

        replyCtx.save();
        replyCtx.beginPath();
        replyCtx.rect(viewport.left, viewport.top, viewport.width, viewport.height);
        replyCtx.clip();
        for (var k = 0; k < 22; k++) {
          var q = points[(base + k * 3) % points.length];
          var progress = smooth((travel - q.noise * .22) / .78);
          var radius = Math.sqrt((k + 0.5) / 22);
          var angle = k * 2.399963 + 0.53 * Math.sin(flowTime * (0.56 + 0.26 * q.u) + q.theta);
          var a = radius * Math.cos(angle);
          var b = radius * Math.sin(angle);
          var dx = a + 0.34 * Math.sin(3.6 * b + flowTime * 0.91) +
            0.17 * Math.sin(5 * a - 2 * b - flowTime * 1.31);
          var dy = b + 0.36 * Math.cos(3.8 * dx - flowTime * 0.78) +
            0.16 * Math.sin(4 * b + 2 * a + flowTime * 1.47);
          var warped = Math.hypot(dx, dy);
          var irregular = 1 + 0.12 * Math.sin(4 * angle + flowTime * 0.72) +
            0.08 * Math.cos(7 * angle - flowTime * 0.46);
          var scale = 11.8 * irregular / (1 + 0.52 * warped * warped);
          var depth = Math.sin(3 * dx - 2 * dy + flowTime * 0.84 + q.noise * 2);
          var endX = cx + scale * dx;
          var endY = cy + scale * dy;
          var fromX = cx + 12 * Math.sin(q.theta);
          var fromY = cy + 8 * Math.cos(q.theta);
          var x = fromX + (endX - fromX) * progress +
            Math.sin(Math.PI * progress) * (6 * Math.sin(q.theta + progress * 2) +
              3 * Math.sin(6 * q.v + progress * 4));
          var y = fromY + (endY - fromY) * progress +
            Math.sin(Math.PI * progress) * (5 * Math.cos(q.theta - progress * 3) - 4);

          replyCtx.globalAlpha = [0, 0.86, 1][level] *
            (0.22 + progress * (0.57 + 0.21 * depth));
          replyCtx.beginPath();
          replyCtx.arc(x, y, 0.58 + progress * (0.22 + 0.22 * depth + 0.11 * q.u), 0, Math.PI * 2);
          replyCtx.fill();
        }
        replyCtx.restore();
      }
      ctx.globalAlpha = 1;
      replyCtx.globalAlpha = 1;
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || now - previous < (boot || pending.length ? 15 : 32)) return;
      var dt = Math.min(64, now - previous);
      previous = now;
      if (!reduce.matches && document.documentElement.dataset.motion !== 'off') {
        phase += dt * [0.000144, 0.00030, 0.00052][particleRate];
      }
      draw(now);
    }

    var observer = new MutationObserver(function () {
      updateReply();
      if (pending.length && !document.hidden) draw(performance.now());
    });
    observer.observe(root, {childList:true, characterData:true, subtree:true});
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) previous = 0;
    });
    resize();
    requestAnimationFrame(frame);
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
