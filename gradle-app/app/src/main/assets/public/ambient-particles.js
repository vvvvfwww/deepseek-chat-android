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

    var ctx = canvas.getContext('2d', { alpha: true });
    var replyCtx = replyCanvas.getContext('2d', { alpha: true });
    if (!ctx || !replyCtx) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var starts = new WeakMap();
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
        band: i % 2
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

    function position(p, w, h, fieldHeight) {
      var u = p.u, v = p.v, theta = p.theta;
      var tx = phase * (.82 + .36 * u) + theta;
      var ty = theta + phase * (1.01 + .42 * u);
      var curve = Math.sin(5 * u + phase + v * .83) * .087 + Math.cos(phase * .62 - 3 * u) * .043;
      var offset = p.band ? curve + u * .17 - .085 : -curve * .72 - u * .14 + .08;
      p.x = (u * 1.08 - .04) * w + 9 * Math.cos(tx) +
        4 * Math.sin(phase * 1.63 + u * 5 + theta) + 2.4 * Math.sin(tx * 2.37 + theta);
      p.y = h * .48 + fieldHeight * (offset + (v - .5) * (.11 + .38 * p.noise) +
        .03 * Math.sin(ty) + .008 * Math.cos(phase * 1.71 - 4 * u + theta) +
        .005 * Math.sin(ty * 2.13 + u * 9));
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
      var messages = blocked || empty || boot ? [] : root.querySelectorAll('.main .message-assistant');
      var marks = [];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      var fieldHeight = Math.min(width * 1.08, height * .65);
      var fade = document.activeElement && document.activeElement.tagName === 'TEXTAREA' ? .35 : 1;
      var showField = empty && !blocked && level > 0;
      // A restored conversation must be particle-free by the time its text appears.
      if (!showField) fade = 0;
      var dissolve = boot && !blocked && (empty || elapsed < 1210);
      for (var i = 0; (showField || dissolve) && i < points.length; i++) {
        var p = points[i];
        position(p, width, height, fieldHeight);
        var x = p.x, y = p.y, size = p.radius;
        var mix = dissolve ? smooth((elapsed - p.delay) / 825) : 1;
        var opacity = strength * p.alpha * (.43 + .57 * Math.sin(p.v * Math.PI)) *
          (.88 + .12 * Math.sin(p.theta + phase));
        var stroke = 0;
        if (mix < 1) {
          var curl = Math.sin(Math.PI * mix);
          x += (width / 2 + p.ix - x) * (1 - mix) + curl * (14 * Math.sin(p.theta + mix * 2) + .38 * p.iy);
          y += (height / 2 + p.iy - y) * (1 - mix) + curl * (22 * Math.cos(p.theta - mix * 2) - 20 - .52 * p.ix);
          size += (.73 - size) * (1 - mix);
          stroke = smooth((elapsed - 380) / 180) * (.61 + .28 * p.alpha) * Math.pow(1 - mix, 3);
        }
        if (!showField) stroke *= 1 - smooth((elapsed - 850) / 360);
        ctx.globalAlpha = fade * opacity * mix + stroke;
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
          var previewHeightField = Math.min(previewWidth * 1.08, previewHeight * 1.12);
          var previewCount = Math.min(880, points.length);
          for (var pi = 0; level > 0 && pi < previewCount; pi++) {
            var pp = points[pi];
            position(pp, previewWidth, previewHeight, previewHeightField);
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
      if (!level || !messages.length) return;
      var viewport = root.querySelector('.messages-container').getBoundingClientRect();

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
      if (document.hidden || now - previous < (boot ? 15 : 32)) return;
      var dt = Math.min(64, now - previous);
      previous = now;
      if (!reduce.matches && document.documentElement.dataset.motion !== 'off') {
        phase += dt * [0.000125, 0.00026, 0.00045][particleRate];
      }
      draw(now);
    }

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
