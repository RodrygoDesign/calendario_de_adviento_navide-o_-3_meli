/* ==========================================================================
   EFECTOS VISUALES
   - Snow: copos de nieve muy ligeros en un único <canvas>.
   - burst: pequeña explosión de corazones y destellos (al abrir / reclamar).
   - GoldRain: lluvia dorada para la pantalla de Navidad.
   Todo respeta prefers-reduced-motion y se pausa cuando no es visible.
   ========================================================================== */
(function () {
  'use strict';

  var UI = window.AdventUI;
  var I = window.AdventIcons;

  /* --------------------------------- Nieve -------------------------------- */
  var Snow = (function () {
    var canvas, ctx, flakes = [], raf = 0, w = 0, h = 0, last = 0;
    var enabled = false, paused = false;

    /* Tres tipos: punto (la mayoría), cristal de seis puntas que gira y
       copo grande desenfocado en primer plano (da profundidad). */
    function makeFlake(randomY) {
      var roll = Math.random();
      var kind = roll < 0.12 ? 'crystal' : roll < 0.19 ? 'bokeh' : 'dot';
      var f = {
        kind: kind,
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -12,
        r: 0.6 + Math.random() * 1.8,
        vy: 0.22 + Math.random() * 0.5,
        vx: (Math.random() - 0.5) * 0.18,
        ph: Math.random() * Math.PI * 2,
        a: 0.18 + Math.random() * 0.45,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.02,
      };
      if (kind === 'crystal') { f.r = 3 + Math.random() * 3.2; f.a = 0.35 + Math.random() * 0.35; f.vy = 0.35 + Math.random() * 0.4; }
      if (kind === 'bokeh') { f.r = 5 + Math.random() * 6; f.a = 0.06 + Math.random() * 0.08; f.vy = 0.7 + Math.random() * 0.6; }
      return f;
    }

    function drawCrystal(f) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.beginPath();
      for (var k = 0; k < 6; k++) {
        var a = (Math.PI / 3) * k;
        var cx = Math.cos(a), sy = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cx * f.r, sy * f.r);
        // ramitas
        var bx = cx * f.r * 0.55, by = sy * f.r * 0.55, br = f.r * 0.32;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.7) * br, by + Math.sin(a + 0.7) * br);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.7) * br, by + Math.sin(a - 0.7) * br);
      }
      ctx.stroke();
      ctx.restore();
    }

    function resize() {
      if (!canvas) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(80, Math.max(30, (w * h) / 13000)));
      flakes = [];
      for (var i = 0; i < count; i++) flakes.push(makeFlake(true));
    }

    function frame(t) {
      var dt = last ? Math.min((t - last) / 16.67, 3) : 1;
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.ph += 0.012 * dt;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.ph) * 0.22) * dt;
        f.rot += f.vr * dt;
        if (f.y > h + 12) { flakes[i] = makeFlake(false); continue; }
        if (f.x < -12) f.x = w + 12;
        if (f.x > w + 12) f.x = -12;
        ctx.globalAlpha = f.a;
        if (f.kind === 'crystal') { drawCrystal(f); continue; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        if (f.kind === 'bokeh') {
          ctx.globalAlpha = f.a * 1.6;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    }

    function paint() {
      ctx.fillStyle = '#FFF8F0';
      ctx.strokeStyle = '#FFF8F0';
      ctx.lineWidth = 0.9;
      ctx.lineCap = 'round';
    }

    function run() {
      if (!enabled || paused || document.hidden || raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    function halt() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    return {
      init: function (el, on) {
        canvas = el;
        if (!canvas || !canvas.getContext) return;
        ctx = canvas.getContext('2d');
        enabled = !!on && !UI.reducedMotion();
        if (!enabled) { canvas.style.display = 'none'; return; }
        resize();
        paint();
        var t;
        window.addEventListener('resize', function () {
          clearTimeout(t);
          t = setTimeout(function () { resize(); paint(); }, 200);
        });
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) halt(); else run();
        });
        run();
      },
      pause: function () { paused = true; halt(); },
      resume: function () { paused = false; run(); },
    };
  })();

  /* ------------------------ Explosión de corazones ------------------------ */
  function burst(x, y, opts) {
    if (UI.reducedMotion()) return;
    opts = opts || {};
    var count = opts.count || 14;
    var layer = document.createElement('div');
    layer.className = 'burst';
    layer.style.left = x + 'px';
    layer.style.top = y + 'px';
    var html = '';
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      var dist = (opts.spread || 70) * (0.6 + Math.random() * 0.7);
      var tx = Math.cos(angle) * dist;
      var ty = Math.sin(angle) * dist - 20;
      var size = 8 + Math.random() * 10;
      var isHeart = Math.random() < 0.45;
      var color = ['#E8D4AA', '#D9A6B0', '#FFF8F0', '#C9A06F'][i % 4];
      html += '<span class="burst__p" style="--tx:' + tx.toFixed(1) + 'px;--ty:' + ty.toFixed(1) + 'px;--s:' + size.toFixed(1) +
        'px;--r:' + Math.round(Math.random() * 120 - 60) + 'deg;--delay:' + Math.round(Math.random() * 120) + 'ms;color:' + color + '">' +
        I.get(isHeart ? 'heartFill' : 'sparkle') + '</span>';
    }
    layer.innerHTML = html;
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 1600);
  }

  function burstFrom(el, opts) {
    if (!el || !el.getBoundingClientRect) return;
    var r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, opts);
  }

  /* ------------------------------ Lluvia dorada ---------------------------- */
  function GoldRain(canvas) {
    this.canvas = canvas;
    this.ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    this.parts = [];
    this.raf = 0;
    this.last = 0;
    this.intensity = 1;
    this._frame = this.frame.bind(this);
    this._resize = this.resize.bind(this);
  }
  GoldRain.prototype.resize = function () {
    var c = this.canvas;
    if (!c) return;
    var r = c.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = r.width;
    this.h = r.height;
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  GoldRain.prototype.spawn = function (randomY) {
    return {
      x: Math.random() * this.w,
      y: randomY ? Math.random() * this.h : -10,
      s: 1 + Math.random() * 2.6,
      vy: 0.5 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.3,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.06,
      tw: Math.random() * Math.PI * 2,
      kind: Math.random() < 0.25 ? 'star' : 'dot',
      hue: Math.random() < 0.7 ? '232,212,170' : (Math.random() < 0.5 ? '255,248,240' : '217,166,176'),
    };
  };
  GoldRain.prototype.start = function () {
    if (!this.ctx || UI.reducedMotion() || this.raf) return;
    this.resize();
    window.addEventListener('resize', this._resize);
    var n = Math.round(Math.min(90, Math.max(36, (this.w * this.h) / 9000)));
    this.parts = [];
    for (var i = 0; i < n; i++) this.parts.push(this.spawn(true));
    this.raf = requestAnimationFrame(this._frame);
  };
  GoldRain.prototype.frame = function (t) {
    var dt = this.last ? Math.min((t - this.last) / 16.67, 3) : 1;
    this.last = t;
    var ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    for (var i = 0; i < this.parts.length; i++) {
      var p = this.parts[i];
      p.y += p.vy * dt * this.intensity;
      p.x += p.vx * dt;
      p.rot += p.vr * dt;
      p.tw += 0.05 * dt;
      if (p.y > this.h + 10) { this.parts[i] = this.spawn(false); continue; }
      var alpha = 0.35 + Math.sin(p.tw) * 0.3;
      ctx.fillStyle = 'rgba(' + p.hue + ',' + Math.max(0.08, alpha).toFixed(2) + ')';
      if (p.kind === 'star') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        var s = p.s * 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    this.raf = requestAnimationFrame(this._frame);
  };
  GoldRain.prototype.stop = function () {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.last = 0;
    window.removeEventListener('resize', this._resize);
    if (this.ctx) this.ctx.clearRect(0, 0, this.w || 0, this.h || 0);
  };

  /* ------------------------------ Máquina de escribir ---------------------- */
  function typewriter(el, text, speed) {
    return new Promise(function (resolve) {
      if (!el) return resolve();
      if (UI.reducedMotion()) { el.textContent = text; return resolve(); }
      el.textContent = '';
      el.classList.add('is-typing');
      var chars = Array.from(text);
      var i = 0;
      (function step() {
        if (!el.isConnected) return resolve();
        el.textContent += chars[i];
        i++;
        if (i < chars.length) {
          var ch = chars[i - 1];
          setTimeout(step, ch === '.' || ch === ',' ? (speed || 60) * 4 : (speed || 60));
        } else {
          el.classList.remove('is-typing');
          resolve();
        }
      })();
    });
  }

  /* ------------------------------ Contador animado ------------------------- */
  function countUp(el, to, ms) {
    if (!el) return;
    if (UI.reducedMotion() || to <= 0) { el.textContent = String(to); return; }
    var start = null;
    var dur = ms || 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(to * eased));
      if (p < 1 && el.isConnected) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  window.AdventFX = {
    Snow: Snow,
    burst: burst,
    burstFrom: burstFrom,
    GoldRain: GoldRain,
    typewriter: typewriter,
    countUp: countUp,
  };
})();
