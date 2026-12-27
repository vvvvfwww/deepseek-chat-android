(function () {
  'use strict';

  function init(root) {
    var canvas = document.createElement('canvas');
    canvas.className = 'ds-particle-field';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, root);

    var textCanvas = document.createElement('canvas');
    textCanvas.className = 'ds-text-field';
    textCanvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(textCanvas, root);

    var ctx = canvas.getContext('2d', { alpha: true });
    var textCtx = textCanvas.getContext('2d', { alpha: true });
    if (!ctx || !textCtx) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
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
    var galaxySeed = 31476;
    function random() {
      galaxySeed = galaxySeed * 16807 % 2147483647;
      return galaxySeed / 2147483647;
    }
    var points = Array.from({ length: 4650 }, function (_, i) {
      var u = random() * 1.24 - .12, field = i < 680, near = i < 80;
      var spread = .044 + .027 * Math.sin(13*u) + .011 * Math.cos(31*u);
      var lane = random() < .68 ? -1 : 1;
      var v = field ? random() : .87 - .58*u - .055*Math.cos(4.8*u) + .014*Math.sin(19*u)
        + lane*(.026 + .014*Math.sin(14*u))
        + Math.sqrt(-2*Math.log(random()))*Math.cos(6.283*random())*(random() < .27 ? .132 : spread);
      return {
        u: u, v: v, noise: (i*.61803398875)%1,
        radius: field ? .44+random()*.22 : .32+random()**2*.28,
        depth: near ? 1 : random()*.53, theta: random()*6.28, speed: .72+random()*2.4,
        alpha: near ? .55+random()*.43 : .17+random()*.48
      };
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
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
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
      var remaining = ink.length;
      points.forEach(function (p) {
        if (!remaining) remaining = ink.length;
        var index = Math.floor(Math.random() * remaining);
        var pixel = ink[index];
        ink[index] = ink[--remaining];
        ink[remaining] = pixel;
        p.ix = (pixel % 120 - 59.5) * 88 / 120;
        p.iy = (Math.floor(pixel / 120) - 59.5) * 88 / 120;
        p.delay = 650 + 3*(p.iy-p.ix) + 140*p.noise;
      });
      launchTime = performance.now();
      boot.firstElementChild.animate([
        { opacity: 0, transform: 'scale(.96)', filter: 'blur(1px)' },
        { opacity: 1, transform: 'scale(1)', filter: 'blur(0)', offset: .44 },
        { opacity: 1, transform: 'scale(1)', offset: .69 },
        { opacity: 0, transform: 'scale(1)' }
      ], { duration: 710 });
    }

    // Integer harmonics keep each path continuous across the 42-second loop.
    function positionGalaxy(p, w, top, bottom, cycle, flow, time) {
      var z = p.depth;
      var local = cycle + .24*Math.sin(2*cycle+p.theta) + .12*Math.cos(3*cycle+13*p.u-9*p.v);
      var theta = p.theta + local*(2+Math.floor(p.noise*3));
      var bend = .52*flow+.48*local+2.6*p.u-1.3*p.v+.22*Math.sin(3*local+6*p.v)+.32*(p.noise-.5);
      var along = (16+20*z)*Math.sin(bend)+7*Math.sin(2*local+4*p.v)+4.5*Math.cos(theta);
      var across = (7+10*z)*Math.cos(bend+.45)+4*Math.sin(3*local-5*p.u)+3.5*Math.sin(theta+2*z)+1.8*Math.sin(5*cycle+2*p.theta);
      p.x = p.u*w + .79*along + .61*across;
      p.y = top + p.v*(bottom-top) - .61*along + .79*across;
      var pulse = (.5+.5*Math.sin(time*p.speed+p.theta+.65*Math.sin(theta*3)))**3;
      return p.alpha*(.68+.72*pulse);
    }

    function illuminate(p, now, light) {
      for (var i=0; i<segments.length; i++) {
        var dx = p.x-segments[i].x, dy = p.y-segments[i].y;
        var along = .79*dx-.61*dy, across = .61*dx+.79*dy;
        var d2 = (along/148)**2+(across/65)**2;
        if (d2 >= 1) continue;
        var power = (1-d2)**2*(.48+.52*p.noise);
        var start = now+Math.abs(along)*1.65+72*p.noise;
        if (!p.spark || now>p.spark+490 || start<p.spark) {
          p.spark = start;
          p.power = power;
        } else p.power = Math.max(p.power, power);
      }
      if (!p.spark) return light;
      var elapsed = now-p.spark;
      if (elapsed>750) { p.spark=0; return light; }
      return light+(1-light)*smooth(elapsed/96)*(1-smooth((elapsed-110)/(440+190*p.depth)))*p.power;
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

    var flight = null, greeting = null, replyIndex = 0, actionRow = null;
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
    function startSend() {
      var duration = [1230, 990, 780][particleRate];
      flight = { start: performance.now(), duration: duration, seeds: null };
      points.forEach(function (p) { p.from = p.strength || 0; });
      if (greeting) {
        var ghost = document.createElement('div');
        ghost.textContent = greeting.text;
        ghost.setAttribute('aria-hidden', 'true');
        Object.assign(ghost.style, { position:'fixed', pointerEvents:'none', textAlign:'center',
          top:greeting.top+'px', left:greeting.left+'px', width:greeting.width+'px',
          color:greeting.color, font:greeting.font, zIndex:2 });
        document.body.appendChild(ghost);
        ghost.animate([{opacity:1},{opacity:0,transform:'translateY(-15%)'}],
          {duration:150,easing:'ease',fill:'both'}).onfinish = function () { ghost.remove(); };
        greeting = null;
      }
    }

    // Mark a reply before React commits it, including streams completed in one batch.
    function bindStore() {
      if (subscribed || !window.__dsStore) return;
      subscribed = true;
      window.__dsStore.subscribe(function (state, previousState) {
        if (previousState && previousState.activeId !== state.activeId) {
          liveId = null;
          flight = null;
          pending.length = 0;
        }
        if (!state.streamingIds || !state.streamingIds[state.activeId]) return;
        var chat = state.conversations.find(function (c) { return c.id === state.activeId; });
        var targetId = state.streamingIds[state.activeId].messageId;
        var last = chat && (targetId ? chat.messages.find(m => m.id === targetId) : chat.messages[chat.messages.length - 1]);
        if (last && last.role === 'assistant' && liveId !== String(last.id)) {
          liveId = String(last.id);
          replyIndex = 0;
          flight = null;
          if (fieldOpacity > 0 && greeting && !reduce.matches && document.documentElement.dataset.motion !== 'off' && !document.documentElement.classList.contains('with-bot')) startSend();
        }
      });
    }

    function queueText(content, now, rate, enabled) {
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
      var step = Math.min([73,54,40][rate], 3200 / Math.max(1,batch.length));
      var last = pending[pending.length-1];
      var next = last ? Math.max(now,last.start+step) : now;
      if (flight) next = Math.max(next, flight.start + flight.duration * .46);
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
        localStorage.getItem('dsh-flow-particles') !== '0' && !root.querySelector('.sider.open,.settings-transition');
      queueText(content, performance.now(), particleRate, enabled);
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
        var bridge = item.index < 4 && flight;
        if (bridge && !flight.seeds) {
          flight.seeds = points.map(function (p) {
            return { dot:p, distance:Math.hypot(p.x-x,p.y-y) };
          }).sort(function (a,b) { return a.distance-b.distance; })
            .slice(0,180).map(function (entry) { return entry.dot; });
        }
        for (var j = 0; j < dots.length; j += 2) {
          var seed = bridge ? flight.seeds[(item.index*43+(j>>1))%180] : points[(item.index*97 + j*13) % points.length];
          var f = smooth((age - 32*seed.noise)/155);
          var sx = x + 8 + 22*seed.u, sy = y + Math.sin(x*.028+seed.u)*8 + (seed.v-.5)*12;
          if (bridge) { sx = seed.x; sy = seed.y; }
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

    // Delegate to the stable root because React replaces the empty conversation.
    var finger = null, segments = [];
    root.addEventListener('pointerdown', function (event) {
      if (!event.isPrimary || event.button !== 0 || finger || reduce.matches ||
          event.target.closest('button, input, textarea, a, [role="button"]')) return;
      var zone = event.target.closest('.main .messages-container');
      if (!zone || !zone.querySelector('.welcome')) return;
      finger = { id:event.pointerId, x:event.clientX, y:event.clientY };
      segments.push({ x:finger.x, y:finger.y });
    }, { passive: true });
    window.addEventListener('pointermove', function (event) {
      if (!finger || event.pointerId !== finger.id) return;
      var dx = event.clientX-finger.x, dy = event.clientY-finger.y;
      var distance = Math.hypot(dx,dy);
      if (distance < 5) return;
      var count = Math.ceil(distance/18);
      for (var i=1; i<=count; i++) segments.push({ x:finger.x+dx*i/count, y:finger.y+dy*i/count });
      finger.x = event.clientX;
      finger.y = event.clientY;
    }, { passive: true });
    function release(event) {
      if (finger && event.pointerId === finger.id) finger = null;
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', function () { finger = null; });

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
      var blocked = !!root.querySelector('.sider.open, .sider-mask.show, .settings-transition, .select-topbar, .find-bar') ||
        !!document.querySelector('.ds-br-panel.on, .reading-sheet, .chip-menu, [role="dialog"]');
      var empty = !!root.querySelector('.main .messages-container .welcome');
      var strength = [0, 1, 1.4][level];
      var enabled = !blocked && level && !staticMotion && !(boot && boot.isConnected);
      if (!empty || !enabled) finger = null;
      if (!enabled) flight = null;
      var age = flight ? (now-flight.start)/flight.duration : 1;
      if (flight && !flight.entered && !empty) {
        flight.entered = true;
        var question = root.querySelector('.message-user');
        if (question) question.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
          {duration:350,easing:'cubic-bezier(.22,.8,.24,1)'});
        var answer = root.querySelector('.message-assistant');
        if (answer) answer.animate([{opacity:0},{opacity:1}],
          {duration:260,delay:flight.duration*.36,fill:'backwards'});
      }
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

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      var fade = document.activeElement && document.activeElement.tagName === 'TEXTAREA' ? .35 : 1;
      var dt = Math.min(64, now - fieldTime);
      fieldTime = now;
      if (blocked || !level || !empty) fieldOpacity = 0;
      else if (staticMotion || boot) fieldOpacity = empty ? 1 : 0;
      else fieldOpacity = Math.max(0, Math.min(1, fieldOpacity + (empty ? dt/800 : -dt/850)));
      var showField = fieldOpacity > 0 || age < 1;
      fade *= smooth(fieldOpacity);
      var topbar = root.querySelector('.main > .topbar:not(.select-topbar)');
      var composer = root.querySelector('.main .chat-input-container');
      var fieldTop = topbar ? topbar.getBoundingClientRect().bottom : 0;
      var fieldBottom = composer ? composer.getBoundingClientRect().top : height;
      var heading = empty ? root.querySelector('.main .welcome h1') : null;
      var headingRect = heading ? heading.getBoundingClientRect() : null;
      if (heading && headingRect.width) {
        var titleStyle = getComputedStyle(heading);
        greeting = { text:heading.textContent, top:headingRect.top, left:headingRect.left,
          width:headingRect.width, color:titleStyle.color, font:titleStyle.font };
      } else if (!empty) greeting = null;
      // A restored conversation must be particle-free by the time its text appears.
      if (!showField) fade = 0;
      var time = phase/.30, cycle = time*2*Math.PI/42;
      var flow = cycle+.16*Math.sin(2*cycle+.8)+.063*Math.sin(3*cycle-.3);
      var dissolve = boot && !blocked && (empty || elapsed < 1210);
      for (var i = 0; (showField || dissolve) && i < points.length; i++) {
        var p = points[i];
        var light = strength*positionGalaxy(p, width, fieldTop, fieldBottom, cycle, flow, time);
        var x = p.x, y = p.y, size = p.radius;
        var mix = dissolve ? smooth((elapsed - p.delay) / 930) : 1;
        var textClear = headingRect ? .035+.965*smooth((Math.abs(y-headingRect.top-headingRect.height/2)-12)/51+
          Math.max(0,Math.abs(x-width/2)-86)/56) : 1;
        var edge = smooth((y-fieldTop)/60)*smooth((fieldBottom-y)/66);
        var opacity = light*edge*textClear;
        if (enabled && empty && (segments.length || p.spark)) {
          opacity = illuminate(p, now, opacity);
          opacity = light*edge*textClear + (opacity-light*edge*textClear)*edge*textClear;
        }
        var stroke = 0;
        if (mix < 1) {
          var curl = Math.sin(Math.PI * mix);
          x += (width / 2 + p.ix - x) * (1 - mix) + curl * (14 * Math.sin(p.theta + mix * 2) + .38 * p.iy);
          y += (height / 2 + p.iy - y) * (1 - mix) + curl * (22 * Math.cos(p.theta - mix * 2) - 20 - .52 * p.ix);
          size += (.64 - size) * (1 - mix);
          stroke = smooth((elapsed - 380) / 180) * (.61 + .28 * p.alpha) * Math.pow(1 - mix, 3);
        }
        if (!showField) stroke *= 1 - smooth((elapsed - 850) / 360);
        p.strength = age < 1 ? p.from * (1 - smooth((age - .13*p.noise)/.87)) :
          Math.min(1, fade * opacity * mix + stroke);
        ctx.globalAlpha = p.strength;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      segments.length = 0;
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
          var previewCount = points.length;
          for (var pi = 0; level > 0 && pi < previewCount; pi+=3) {
            var pp = points[pi];
            previewCtx.globalAlpha = Math.min(1, strength*positionGalaxy(pp, previewWidth, 0, previewHeight, cycle, flow, time));
            previewCtx.beginPath();
            previewCtx.arc(pp.x, pp.y, pp.radius, 0, Math.PI * 2);
            previewCtx.fill();
          }
          previewCtx.globalAlpha = 1;
        }
      }

      textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      textCtx.clearRect(0, 0, width, height);
      textCtx.fillStyle = dark ? '#f2f2f4' : '#242428';
      var viewportElement = root.querySelector('.messages-container');
      if (!viewportElement) {
        drawWriting(now, null, 0, false);
        return;
      }
      var viewport = viewportElement.getBoundingClientRect();

      drawWriting(now, viewport, Math.min(viewport.bottom, fieldBottom), enabled && !empty);
      ctx.globalAlpha = 1;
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

      var dt = Math.min(64, now - previous);
      previous = now;
      if (!reduce.matches && document.documentElement.dataset.motion !== 'off') {
        phase += dt * [0.000144, 0.00030, 0.00052][particleRate];
      }
      draw(now);
      var moving = !reduce.matches && document.documentElement.dataset.motion !== 'off';
      if (boot || pending.length || clipped.size || actionRow || (flight && now-flight.start < flight.duration) ||
          (moving && (fieldOpacity || document.querySelector('.ds-flow-particle-preview')))) wake();
    }
    ['resize','particles-changed','preferences-restored','focusin','focusout'].forEach(type=>window.addEventListener(type,wake));
    reduce.addEventListener?.('change',wake);
    new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-style','data-motion']});
    var observer = new MutationObserver(function () {
      updateReply();
      wake();
    });
    observer.observe(document.body, {childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['class']});
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) finger = null;
      else { previous = 0; wake(); }
    });
    resize();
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
