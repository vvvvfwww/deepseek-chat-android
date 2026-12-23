(function () {
  'use strict';

  function init(root) {
    var canvas = document.createElement('canvas');
    canvas.className = 'ds-particle-field';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, root);

    var ctx = canvas.getContext('2d', { alpha: true });
    var replyCanvas = document.createElement('canvas');
    replyCanvas.className = 'ds-reply-field';
    replyCanvas.setAttribute('aria-hidden', 'true');
    root.after(replyCanvas);
    var replyCtx = replyCanvas.getContext('2d', { alpha: true });
    if (!ctx || !replyCtx) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var starts = new WeakMap();
    var dpr = 1;
    var width = 0;
    var height = 0;
    var phase = 0;
    var previous = 0;
    var initialUntil = performance.now() + 1800;
    var points = [];
    var fieldCount = 72;
    var replyCount = 22;

    for (var i = 0; i < fieldCount; i++) {
      var seed = (i + 1) * 2.399963;
      points.push({
        x: (Math.sin(seed * 1.37) + 1) / 2,
        y: (Math.sin(seed * 2.13 + 1.7) + 1) / 2,
        size: 0.65 + (i % 4) * 0.16,
        alpha: 0.35 + (i % 7) * 0.075,
        phase: seed
      });
    }

    function smooth(value) {
      value = Math.max(0, Math.min(1, value));
      return value * value * (3 - 2 * value);
    }

    function resize() {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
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
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      var html = document.documentElement;
      var dark = html.dataset.theme === 'dark' || html.dataset.style === 'ink';
      var color = dark ? '246,246,247' : '38,38,38';
      var welcome = !!document.querySelector('.welcome');
      var settings = !!document.querySelector('.settings-page');
      var savedLevel = localStorage.getItem('dsh-flow-particles');
      var savedRate = localStorage.getItem('dsh-flow-particle-rate');
      var level = savedLevel === null ? 1 : Number(savedLevel);
      var rate = savedRate === null ? 1 : Number(savedRate);
      if (!Number.isFinite(level)) level = 1;
      if (!Number.isFinite(rate)) rate = 1;
      var strength = settings ? 0.018 : welcome ? 0.12 : 0.045;
      strength *= [0, 1, 1.65][Math.max(0, Math.min(2, level))];
      var staticMotion = reduce.matches || html.dataset.motion === 'off';
      var time = staticMotion ? 0 : now * [0.00009, 0.00014, 0.00022][Math.max(0, Math.min(2, rate))];

      ctx.fillStyle = 'rgb(' + color + ')';
      replyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      replyCtx.clearRect(0, 0, width, height);
      replyCtx.fillStyle = 'rgb(' + color + ')';
      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        var x = p.x * width + Math.sin(time + p.phase) * 5;
        var y = height * (0.31 + p.y * 0.61) +
          Math.sin(time * 0.82 + p.phase * 1.7) * 8 +
          Math.cos(time * 0.54 + p.phase) * 3;
        ctx.globalAlpha = strength * p.alpha;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      var messages = document.querySelectorAll('.message-assistant');
      if (!level) messages = [];
      for (var m = 0; m < messages.length; m++) {
        var content = messages[m].querySelector(':scope > .message-content');
        if (!content || content.querySelector('.thinking-indicator, .stopped-hint')) continue;
        if (!content.textContent.trim()) continue;

        var rect = content.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > height) continue;
        var started = starts.get(content);
        if (started === undefined) {
          started = now < initialUntil ? now - 900 : now;
          starts.set(content, started);
        }
        var progress = staticMotion ? 1 : smooth((now - started - 80) / 760);
        if (rect.top < 92) continue;
        var cx = rect.left + 10;
        var cy = rect.top - 11;
        var base = (m * 11 + 3) % fieldCount;

        replyCtx.save();
        replyCtx.beginPath();
        replyCtx.rect(Math.max(0, cx - 68), rect.top - 49, 92, 46);
        replyCtx.clip();
        for (var k = 0; k < replyCount; k++) {
          var q = points[(base + k * 3) % points.length];
          var radius = Math.sqrt((k + 0.5) / replyCount);
          var angle = k * 2.399963 + Math.sin(time * 2 + q.phase) * 0.28;
          var a = radius * Math.cos(angle);
          var b = radius * Math.sin(angle);
          var dx = a + 0.22 * Math.sin(b * 3.4 + time * 1.1 + q.phase);
          var dy = b + 0.2 * Math.sin(dx * 3.1 - time * 0.9 + q.phase * 0.7);
          var endX = cx + dx * (8.5 + 1.4 * Math.sin(time + q.phase));
          var endY = cy + dy * (7.2 + 1.1 * Math.cos(time * 0.8 + q.phase));
          var fromX = cx + (q.x - 0.5) * 112;
          var fromY = rect.top - 5 - q.y * 39;
          var x = fromX + (endX - fromX) * progress +
            Math.sin(Math.PI * progress) * Math.sin(q.phase + time) * 20;
          var y = fromY + (endY - fromY) * progress -
            Math.sin(Math.PI * progress) * (10 + 8 * Math.cos(q.phase));

          replyCtx.globalAlpha = (0.34 + 0.32 * progress) *
            (0.55 + 0.45 * Math.sin(q.phase + time * 1.8));
          replyCtx.beginPath();
          replyCtx.arc(x, y, 0.9 + q.size * 0.55, 0, Math.PI * 2);
          replyCtx.fill();
        }
        replyCtx.restore();
      }
      ctx.globalAlpha = 1;
      replyCtx.globalAlpha = 1;
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || now - previous < 40) return;
      previous = now;
      if (!reduce.matches && document.documentElement.dataset.motion !== 'off') {
        phase += 0.001;
      }
      draw(now + phase);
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
