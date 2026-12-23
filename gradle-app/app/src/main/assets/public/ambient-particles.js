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
    root.after(replyCanvas);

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
        radius: 0.35 + Math.random() * 0.74,
        alpha: 0.25 + Math.random() * 0.75,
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
      var strength = [0, 0.27, 0.53][level];
      var messages = document.querySelectorAll('.message-assistant');
      var marks = [];

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (var i = 0; level > 0 && i < points.length; i++) {
        var p = points[i];
        var x = (p.u * 1.08 - 0.04) * width + Math.cos(phase + p.theta) * 6;
        var curve = Math.sin(5 * p.u + phase + p.v * 0.83) * 0.087 +
          Math.cos(phase * 0.62 - 3 * p.u) * 0.043;
        var fieldHeight = Math.min(width * 1.08, height * 0.65);
        var offset = p.band ? curve + p.u * 0.17 - 0.085 : -curve * 0.72 - p.u * 0.14 + 0.08;
        var y = height * 0.48 + fieldHeight *
          (offset + (p.v - 0.5) * (0.11 + 0.38 * p.noise) +
            0.024 * Math.sin(p.theta + phase * 1.2));
        ctx.globalAlpha = strength * p.alpha *
          (0.43 + 0.57 * Math.sin(p.v * Math.PI)) *
          (0.88 + 0.12 * Math.sin(p.theta + phase));
        ctx.beginPath();
        ctx.arc(x, y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      replyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      replyCtx.clearRect(0, 0, width, height);
      replyCtx.fillStyle = dark ? '#fafafa' : '#171717';
      if (!level) return;

      for (var m = 0; m < messages.length; m++) {
        var content = messages[m].querySelector(':scope > .message-content');
        if (!content || content.querySelector('.thinking-indicator, .stopped-hint') ||
            !content.textContent.trim()) continue;

        var rect = content.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > height || rect.top < 92) continue;
        var started = starts.get(content);
        if (started === undefined) {
          started = now;
          starts.set(content, started);
        }
        marks.push({ rect: rect, started: started, index: m });
      }

      for (var j = 0; j < marks.length; j++) {
        var mark = marks[j];
        var rect = mark.rect;
        var progress = staticMotion ? 1 : smooth((now - mark.started - 80) / 760);
        var cx = rect.left + 10;
        var cy = rect.top - 11;
        var base = (mark.index * 11 + 3) % points.length;

        replyCtx.save();
        replyCtx.beginPath();
        replyCtx.rect(Math.max(0, cx - 68), rect.top - 49, 92, 46);
        replyCtx.clip();
        for (var k = 0; k < 34; k++) {
          var q = points[(base + k * 3) % points.length];
          var radius = Math.sqrt((k + 0.5) / 34);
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
          var fromX = cx + (q.u - 0.5) * 112;
          var fromY = rect.top - 5 - q.v * 39;
          var x = fromX + (endX - fromX) * progress +
            Math.sin(Math.PI * progress) * (30 * Math.sin(q.theta + progress * 2) +
              15 * Math.sin(6 * q.v + progress * 4));
          var y = fromY + (endY - fromY) * progress +
            Math.sin(Math.PI * progress) * (24 * Math.cos(q.theta - progress * 3) - 18);

          replyCtx.globalAlpha = [0, 0.72, 1][level] *
            (0.17 + progress * (0.44 + 0.32 * depth));
          replyCtx.beginPath();
          replyCtx.arc(x, y, 0.65 + progress * (0.24 + 0.25 * depth + 0.12 * q.u), 0, Math.PI * 2);
          replyCtx.fill();
        }
        replyCtx.restore();
      }
      ctx.globalAlpha = 1;
      replyCtx.globalAlpha = 1;
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || now - previous < 32) return;
      previous = now;
      if (!reduce.matches && document.documentElement.dataset.motion !== 'off') {
        phase += [0.000125, 0.00026, 0.00045][particleRate];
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
