/* ==========================================================================
   GILDSPINE — Stay Gold
   js/gild-fx.js  ·  Процедурные Canvas-анимации (автономный скрипт)

   1. КИМАТИКА (music.html): золотой песок собирается в фигуры Хладни — баннер
      перед списком треков. Тап / клик — новая частота и новый узор, палец / курсор
      отталкивают песчинки.
   2. ASCII «Signal Space» (символы « .:-=+*#%@✦»):
        • ASCII-Око Матрицы / Ядра с золотой радужкой — вверху окна Секретного
          Терминала (js/terminal.js): следит за курсором / пальцем и моргает;
        • вращающаяся ASCII-роза с шипами — в шапке about.html / media.html.
   3. EMBER ASH: восходящие золотые искры и угли на фоне <footer> на всех страницах.

   Производительность: без shadowBlur вообще; на телефонах меньше частиц, DPR ≤ 1.5,
   ограничение 30 кадров/с для ASCII и углей; каждая анимация работает, только пока
   видна на экране и вкладка активна. prefers-reduced-motion — статичный кадр.

   Подключение (на любых страницах):  <script src="js/gild-fx.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildFX) return;

  var doc = document;
  var html = doc.documentElement;

  var IS_MOBILE = window.innerWidth < 768 || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var DPR = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2);
  var MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  /* ------------------------------------------------------------------------
     УТИЛИТЫ
     ------------------------------------------------------------------------ */
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function lang() {
    try {
      var s = window.localStorage.getItem('gildspine-lang');
      if (s === 'ru' || s === 'en') return s;
    } catch (e) { /* localStorage недоступен */ }
    try {
      var api = window.GildspineI18n;
      if (api && typeof api.getLang === 'function') {
        var l = api.getLang();
        if (l === 'ru' || l === 'en') return l;
      }
    } catch (e) { /* дальше */ }
    return (html.getAttribute('lang') || '').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ru';
  }

  var TXT = {
    ru: { chl: 'КИМАТИКА · коснитесь, чтобы сменить частоту', chlAria: 'Интерактивная киматика: золотой песок складывается в фигуры Хладни', rose: 'ASCII-роза с шипами' },
    en: { chl: 'CYMATICS · tap to change the frequency', chlAria: 'Interactive cymatics: golden sand forms Chladni figures', rose: 'ASCII rose with thorns' }
  };
  function t(k) { return (TXT[lang()] || TXT.ru)[k] || k; }

  function pageKey() {
    var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return file.replace(/\.html?$/, '') || 'index';
  }

  function firstMatch(sels) {
    for (var i = 0; i < sels.length; i++) {
      var n = doc.querySelector(sels[i]);
      if (n) return n;
    }
    return null;
  }

  // canvas под размер контейнера (в CSS-пикселях рисуем через setTransform)
  function fit(canvas, host, dpr) {
    var d = dpr || DPR;
    var w = Math.max(1, host.clientWidth);
    var h = Math.max(1, host.clientHeight);
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function watchSize(host, cb) {
    var timer = 0;
    function fire() { window.clearTimeout(timer); timer = window.setTimeout(cb, 120); }
    if (typeof window.ResizeObserver === 'function') new window.ResizeObserver(fire).observe(host);
    else window.addEventListener('resize', fire);
  }

  /* Цикл анимации: работает только пока блок виден, вкладка активна и не вызван stop() */
  function runner(target, step, fps) {
    var raf = 0;
    var last = 0;
    var on = false;
    var inView = true;
    var vis = !doc.hidden;
    var off = false;
    var minI = fps ? 1000 / fps - 2 : 0;

    function frame(now) {
      if (!on) return;
      raf = window.requestAnimationFrame(frame);
      var dt = now - last;
      if (dt < minI) return;
      last = now;
      step(Math.min(dt / 1000, 0.05), now / 1000);
    }
    function sync() {
      var should = inView && vis && !off;
      if (should && !on) { on = true; last = performance.now(); raf = window.requestAnimationFrame(frame); }
      else if (!should && on) { on = false; window.cancelAnimationFrame(raf); }
    }
    if (typeof window.IntersectionObserver === 'function') {
      new window.IntersectionObserver(function (e) { inView = e[0].isIntersecting; sync(); }, { threshold: 0 }).observe(target);
    }
    doc.addEventListener('visibilitychange', function () { vis = !doc.hidden; sync(); });
    return {
      start: function () { off = false; sync(); },
      stop: function () { off = true; sync(); }
    };
  }

  /* ------------------------------------------------------------------------
     СТИЛИ
     ------------------------------------------------------------------------ */
  var CSS = [
    /* киматика */
    '.gfx-chl{width:100%;max-width:1100px;margin:1.6rem auto 2rem;padding:0 clamp(.8rem,3vw,1.5rem);box-sizing:border-box}',
    '.gfx-chl__box{position:relative;overflow:hidden;height:clamp(250px,38vw,390px);border-radius:16px;cursor:pointer;touch-action:pan-y;',
    'background:radial-gradient(70% 90% at 50% 50%,#14111a,#0a0a0f);border:1px solid rgba(201,162,39,.4);',
    'box-shadow:0 14px 40px rgba(0,0,0,.5),inset 0 0 60px rgba(0,0,0,.6);-webkit-tap-highlight-color:transparent}',
    '.gfx-chl__box canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '.gfx-chl__box::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 100% at 50% 50%,transparent 55%,rgba(10,10,15,.7))}',
    ".gfx-chl__cap{position:absolute;left:.8rem;bottom:.7rem;z-index:2;max-width:calc(100% - 1.6rem);padding:.35rem .7rem;pointer-events:none;border-radius:999px;",
    "font:500 .66rem/1.4 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;color:#e6c457;background:rgba(10,10,15,.72);border:1px solid rgba(201,162,39,.3)}",

    /* ASCII-око в окне терминала */
    '.gfx-eye{position:relative;z-index:2;flex:0 0 auto;height:clamp(84px,16vh,138px);border-bottom:1px solid rgba(201,162,39,.22);pointer-events:none;',
    'background:radial-gradient(60% 100% at 50% 50%,rgba(123,44,191,.14),transparent 75%)}',
    '.gfx-eye canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '@media (max-height:600px){.gfx-eye{display:none}}',

    /* ASCII-роза в шапке */
    '.gfx-rose{position:relative;width:min(100%,440px);height:clamp(150px,26vw,214px);margin:0 auto 1rem;pointer-events:none}',
    '.gfx-rose canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',

    /* угли и пепел в футере */
    '.gfx-ember-host{isolation:isolate}',
    '.gfx-ember{position:absolute;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block}',
    '@media print{.gfx-chl,.gfx-eye,.gfx-rose,.gfx-ember{display:none!important}}'
  ].join('');

  var styled = false;
  function injectStyle() {
    if (styled) return;
    styled = true;
    var s = doc.createElement('style');
    s.id = 'gfx-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     1. КИМАТИКА: фигуры Хладни из золотого песка (music.html)
        F(x, y) = cos(nπx)·cos(mπy) − cos(mπx)·cos(nπy); песок стекает к линиям F = 0
     ========================================================================== */
  var PAIRS = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 7], [2, 7], [4, 7], [5, 6], [5, 8], [4, 9], [6, 7], [3, 8], [5, 7]];

  function initChladni() {
    injectStyle();

    var list = firstMatch(['#track-list', '#tracks', '.track-list', '.tracks-list', '.tracks', '#music-list', '.music-list', '#tracks-grid', '.tracks-grid']);
    var sec = el('section', 'gfx-chl');
    var box = el('div', 'gfx-chl__box');
    var canvas = doc.createElement('canvas');
    canvas.setAttribute('role', 'img');
    var cap = el('div', 'gfx-chl__cap');
    box.appendChild(canvas);
    box.appendChild(cap);
    sec.appendChild(box);

    if (list && list.parentNode) {
      list.parentNode.insertBefore(sec, list);                 // баннер — прямо перед списком треков
    } else {
      var host = firstMatch(['.page-hero', '.music-hero', '.hero', 'main > section:first-of-type']);
      var anchor = host && host.closest ? (host.closest('section') || host) : host;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
      else (doc.querySelector('main') || doc.body).appendChild(sec);
    }

    var N = IS_MOBILE ? 800 : 1500;
    var G0 = Math.round(N * 0.62);   // золотой песок
    var G1 = Math.round(N * 0.96);   // тёмный песок; остальное — искры
    var X = new Float32Array(N);
    var Y = new Float32Array(N);
    var VX = new Float32Array(N);
    var VY = new Float32Array(N);
    var W = 1;
    var H = 1;
    var ctx = null;
    var mode = Math.floor(Math.random() * PAIRS.length);
    var n = 3;
    var m = 7;
    var eta = 0.0002;
    var energy = 0;
    var idle = 0;
    var ptr = { x: 0, y: 0, on: false };
    var rect = null;
    var down = null;

    function label() {
      var f = Math.round(36 * Math.sqrt(n * n + m * m));
      cap.textContent = '◈ ' + f + ' Hz · n' + n + '·m' + m + '  //  ' + t('chl');
      canvas.setAttribute('aria-label', t('chlAria'));
    }

    function setMode(idx) {
      mode = idx;
      n = PAIRS[mode][0];
      m = PAIRS[mode][1];
      eta = 0.16 / Math.pow(Math.PI * (n + m), 2);
      label();
    }

    function seed() {
      var A = W / H;
      for (var i = 0; i < N; i++) {
        X[i] = (Math.random() - 0.5) * A;
        Y[i] = Math.random() - 0.5;
        VX[i] = 0;
        VY[i] = 0;
      }
    }

    // один шаг динамики: спуск к узловым линиям + дрожание, пропорциональное амплитуде волны
    function stepSand(dt, calm) {
      var k = dt * 60;
      var hx = W / H / 2;
      var pin = Math.PI * n;
      var pim = Math.PI * m;
      var R = 0.17;
      var R2 = R * R;
      energy *= Math.exp(-dt / 1.25);
      var jE = calm ? 0 : energy * 0.022;
      var jF = calm ? 0 : 0.0016;
      for (var i = 0; i < N; i++) {
        var x = X[i];
        var y = Y[i];
        var cnx = Math.cos(pin * x);
        var snx = Math.sin(pin * x);
        var cmx = Math.cos(pim * x);
        var smx = Math.sin(pim * x);
        var cny = Math.cos(pin * y);
        var sny = Math.sin(pin * y);
        var cmy = Math.cos(pim * y);
        var smy = Math.sin(pim * y);
        var F = cnx * cmy - cmx * cny;
        var Fx = -pin * snx * cmy + pim * smx * cny;
        var Fy = -pim * cnx * smy + pin * cmx * sny;
        var vx = VX[i] * 0.8 - F * Fx * eta * k;
        var vy = VY[i] * 0.8 - F * Fy * eta * k;
        var j = ((F < 0 ? -F : F) * jF + jE) * k;
        vx += (Math.random() - 0.5) * j;
        vy += (Math.random() - 0.5) * j;
        if (ptr.on) {                                   // волны от пальца / курсора отталкивают песок
          var dx = x - ptr.x;
          var dy = y - ptr.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 1e-8) {
            var d = Math.sqrt(d2);
            var f = (1 - d / R);
            f = f * f * 0.012 * k;
            vx += dx / d * f;
            vy += dy / d * f;
          }
        }
        vx = clamp(vx, -0.04, 0.04);
        vy = clamp(vy, -0.04, 0.04);
        x += vx;
        y += vy;
        if (x < -hx) { x = -hx; vx = -vx * 0.4; } else if (x > hx) { x = hx; vx = -vx * 0.4; }
        if (y < -0.5) { y = -0.5; vy = -vy * 0.4; } else if (y > 0.5) { y = 0.5; vy = -vy * 0.4; }
        X[i] = x;
        Y[i] = y;
        VX[i] = vx;
        VY[i] = vy;
      }
    }

    function draw(clearFull) {
      ctx.fillStyle = clearFull ? '#0a0a0f' : 'rgba(10,10,15,0.3)';   // лёгкий шлейф при движении
      ctx.fillRect(0, 0, W, H);
      var s = IS_MOBILE ? 1.7 : 2;
      var cx = W / 2;
      var cy = H / 2;
      var i;
      ctx.fillStyle = '#c9a227';
      for (i = 0; i < G0; i++) ctx.fillRect(cx + X[i] * H, cy + Y[i] * H, s, s);
      ctx.fillStyle = '#4a3c1c';
      for (i = G0; i < G1; i++) ctx.fillRect(cx + X[i] * H, cy + Y[i] * H, s, s);
      ctx.fillStyle = '#fff6d6';
      for (i = G1; i < N; i++) ctx.fillRect(cx + X[i] * H, cy + Y[i] * H, s * 0.9, s * 0.9);
    }

    function settleStatic() {                           // для prefers-reduced-motion: сразу готовый узор
      seed();
      for (var i = 0; i < 260; i++) stepSand(1 / 60, true);
      draw(true);
    }

    function change(ox, oy) {
      var next = mode;
      while (next === mode) next = Math.floor(Math.random() * PAIRS.length);
      setMode(next);
      idle = 0;
      if (reduced()) { settleStatic(); return; }
      energy = 1;                                       // песок рассыпается и перестраивается
      for (var i = 0; i < N; i++) {
        var dx = X[i] - ox;
        var dy = Y[i] - oy;
        var d = Math.sqrt(dx * dx + dy * dy) + 0.02;
        var f = 0.03 * (0.4 + Math.random());
        VX[i] += dx / d * f;
        VY[i] += dy / d * f;
      }
    }

    function resize() {
      var st = fit(canvas, box, Math.min(DPR, 1.5));
      ctx = st.ctx;
      W = st.w;
      H = st.h;
      rect = null;
      if (reduced()) settleStatic();
      else { ctx.fillStyle = '#0a0a0f'; ctx.fillRect(0, 0, W, H); }
    }

    function toLocal(e) {
      if (!rect) rect = box.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left - W / 2) / H,
        y: (e.clientY - rect.top - H / 2) / H
      };
    }

    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      rect = box.getBoundingClientRect();
      var p = toLocal(e);
      down = { x: e.clientX, y: e.clientY, t: performance.now(), lx: p.x, ly: p.y };
      ptr.on = true;
      ptr.x = p.x;
      ptr.y = p.y;
      idle = 0;
    });
    box.addEventListener('pointermove', function (e) {
      var p = toLocal(e);
      ptr.x = p.x;
      ptr.y = p.y;
      ptr.on = e.pointerType === 'mouse' || e.buttons > 0 || !!down;
      idle = 0;
    });
    box.addEventListener('pointerup', function (e) {
      ptr.on = false;
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10 && performance.now() - down.t < 450) change(down.lx, down.ly);
      down = null;
    });
    box.addEventListener('pointercancel', function () { ptr.on = false; down = null; });
    box.addEventListener('pointerleave', function () { ptr.on = false; });
    window.addEventListener('scroll', function () { rect = null; }, { passive: true });

    setMode(mode);
    resize();
    seed();
    watchSize(box, function () { var a = W; resize(); if (a !== W) seed(); });
    doc.addEventListener('gildspine:languagechange', label);

    if (reduced()) { settleStatic(); return; }

    var run = runner(box, function (dt) {
      idle += dt;
      if (idle > 14) change(0, 0);                      // сама меняет узор, если никто не трогает
      stepSand(dt, false);
      draw(false);
    }, IS_MOBILE ? 45 : 60);
    run.start();
  }

  /* ==========================================================================
     2. ASCII-ДВИЖОК «Signal Space»: сетка символов в четырёх цветовых слоях
        слой 0 — багровый, 1 — тусклое золото, 2 — золото, 3 — тёплый белый
     ========================================================================== */
  var RAMP = ' .:-=+*#%@';
  var TIER_COL = ['rgba(139,0,0,.62)', 'rgba(170,138,50,.78)', '#c9a227', '#fff6d6'];

  function ascii(canvas, host, fs) {
    var A = { canvas: canvas, host: host, ctx: null, w: 1, h: 1, cols: 1, rows: 1, cw: 7, lh: 13, ch: null, tr: null, stars: [], font: '' };

    A.resize = function () {
      var st = fit(canvas, host, Math.min(DPR, 1.5));
      A.ctx = st.ctx;
      A.w = st.w;
      A.h = st.h;
      A.font = '500 ' + fs + 'px ' + MONO;
      A.ctx.font = A.font;
      A.cw = A.ctx.measureText('M').width || fs * 0.6;
      A.lh = Math.round(fs * 1.12);
      A.cols = Math.max(1, Math.floor(A.w / A.cw));
      A.rows = Math.max(1, Math.floor(A.h / A.lh));
      A.ch = new Uint8Array(A.cols * A.rows);
      A.tr = new Uint8Array(A.cols * A.rows);
      A.sp = new Array(A.cols + 2).join(' ');
    };

    A.clear = function () {
      A.ch.fill(0);
      A.tr.fill(0);
      A.stars.length = 0;
    };

    // b — яркость 0..1; ≥ 0.985 превращается в «✦»
    A.put = function (c, r, b, tier) {
      if (c < 0 || r < 0 || c >= A.cols || r >= A.rows) return;
      var i = r * A.cols + c;
      if (b >= 0.985) { A.stars.push(c, r); A.ch[i] = 0; return; }
      var idx = Math.round(clamp(b, 0, 1) * (RAMP.length - 1));
      if (idx <= 0) return;
      A.ch[i] = idx;
      A.tr[i] = tier;
    };

    A.draw = function (glow) {
      var ctx = A.ctx;
      ctx.clearRect(0, 0, A.w, A.h);
      ctx.font = A.font;
      ctx.textBaseline = 'top';
      for (var tier = 0; tier < 4; tier++) {
        ctx.fillStyle = TIER_COL[tier];
        for (var r = 0; r < A.rows; r++) {
          var s = '';
          var last = -1;
          var base = r * A.cols;
          for (var c = 0; c < A.cols; c++) {
            var k = A.ch[base + c];
            if (k && A.tr[base + c] === tier) {
              s += A.sp.substr(0, c - last - 1) + RAMP.charAt(k);
              last = c;
            }
          }
          if (!s) continue;
          if (tier === 3 && glow) {                     // мягкое «свечение» без shadowBlur
            ctx.globalAlpha = 0.22;
            ctx.fillText(s, -1, r * A.lh);
            ctx.fillText(s, 1, r * A.lh);
            ctx.globalAlpha = 1;
          }
          ctx.fillText(s, 0, r * A.lh);
        }
      }
      ctx.fillStyle = TIER_COL[3];
      for (var q = 0; q < A.stars.length; q += 2) ctx.fillText('✦', A.stars[q] * A.cw, A.stars[q + 1] * A.lh);
    };

    A.resize();
    return A;
  }

  /* ---------- ASCII-Око Матрицы / Ядра в окне терминала ---------- */
  function initTerminalEye() {
    var attached = false;
    var gaze = { x: 0.5, y: 0.5 };
    window.addEventListener('pointermove', function (e) {
      gaze.x = e.clientX / Math.max(1, window.innerWidth);
      gaze.y = e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });

    function attach(overlay) {
      if (attached) return;
      var win = overlay.querySelector('.tm-window');
      var log = overlay.querySelector('.tm-log');
      if (!win || !log) return;
      attached = true;
      injectStyle();

      var wrap = el('div', 'gfx-eye');
      wrap.setAttribute('aria-hidden', 'true');
      var cv = doc.createElement('canvas');
      wrap.appendChild(cv);
      win.insertBefore(wrap, log);                      // в верхней части окна терминала

      var A = ascii(cv, wrap, IS_MOBILE ? 10 : 12);
      var look = { x: 0, y: 0 };
      var open = 1;
      var blinking = false;
      var blinkT = 0;
      var nextBlink = 2 + Math.random() * 3;
      var rc = null;

      function render(dt, time) {
        if (!rc || A.w !== wrap.clientWidth) rc = wrap.getBoundingClientRect();
        var tx = clamp((gaze.x * window.innerWidth - (rc.left + rc.width / 2)) / (window.innerWidth * 0.45), -1, 1);
        var ty = clamp((gaze.y * window.innerHeight - (rc.top + rc.height / 2)) / (window.innerHeight * 0.45), -1, 1);
        var k = 1 - Math.exp(-dt * 8);
        look.x += (tx - look.x) * k;
        look.y += (ty - look.y) * k;

        nextBlink -= dt;
        if (!blinking && nextBlink <= 0) { blinking = true; blinkT = 0; nextBlink = 2.5 + Math.random() * 3.5; }
        if (blinking) {
          blinkT += dt / 0.22;
          open = blinkT < 0.5 ? 1 - blinkT * 2 : (blinkT - 0.5) * 2;
          if (blinkT >= 1) { blinking = false; open = 1; }
        }

        A.clear();
        var cx = A.w / 2;
        var cy = A.h / 2;
        var a = Math.min(A.w * 0.4, 230);
        var bMax = A.h * 0.44;
        var b = bMax * (0.12 + 0.88 * open);
        var R = bMax * 0.66;
        var pupil = R * 0.34 * (0.92 + 0.1 * Math.sin(time * 1.7));
        var ix = cx + look.x * a * 0.3;
        var iy = cy + look.y * bMax * 0.42;
        var hlx = ix - R * 0.3;
        var hly = iy - R * 0.3;

        for (var r = 0; r < A.rows; r++) {
          var Y = (r + 0.5) * A.lh;
          for (var c = 0; c < A.cols; c++) {
            var X = (c + 0.5) * A.cw;
            var nx = (X - cx) / a;
            var done = false;
            if (nx > -1.03 && nx < 1.03) {
              var hy = b * Math.pow(Math.max(0, 1 - nx * nx), 0.65);
              var dy = Y - cy;
              var ady = dy < 0 ? -dy : dy;
              if (Math.abs(ady - hy) < A.lh * 0.8) {      // кромка век
                A.put(c, r, 0.8, 3);
                done = true;
              } else if (ady < hy) {
                var ddx = X - ix;
                var ddy = Y - iy;
                var d = Math.sqrt(ddx * ddx + ddy * ddy);
                if (d < R) {
                  if (d < pupil) {
                    if (Math.abs(X - hlx) < A.cw * 0.6 && Math.abs(Y - hly) < A.lh * 0.6) A.put(c, r, 1, 3);   // блик
                  } else {
                    var rr = d / R;
                    var fib = 0.5 + 0.5 * Math.sin(Math.atan2(ddy, ddx) * 14 + rr * 5 - time * 0.8);        // волокна радужки
                    var br = 0.45 + 0.42 * fib * (1 - 0.35 * rr);
                    if (rr > 0.88) br *= 0.6;
                    A.put(c, r, br, br > 0.76 ? 3 : 2);
                  }
                } else {
                  A.put(c, r, 0.14 + 0.05 * Math.sin(X * 0.2 + time), 1);                                      // белок
                }
                done = true;
              }
            }
            if (!done) {                                   // фон: слабые цифровые волны
              var w = Math.sin(c * 0.4 + time * 1.4 + Math.sin(r * 0.7 + time * 0.9) * 1.6);
              if (w > 0.86) A.put(c, r, 0.28 + (w - 0.86) * 2, 0);
            }
          }
        }
        A.draw(!IS_MOBILE);
      }

      watchSize(wrap, function () { A.resize(); rc = null; });
      var run = runner(wrap, render, IS_MOBILE ? 30 : 45);

      function sync() {
        if (overlay.classList.contains('is-open')) {
          rc = null;
          if (reduced()) { render(0, 0); return; }
          run.start();
        } else {
          run.stop();
        }
      }
      if (typeof window.MutationObserver === 'function') {
        new window.MutationObserver(sync).observe(overlay, { attributes: true, attributeFilter: ['class'] });
      }
      sync();
    }

    var existing = doc.querySelector('.tm-overlay');
    if (existing) { attach(existing); return; }
    if (typeof window.MutationObserver !== 'function') return;
    var mo = new window.MutationObserver(function () {
      var ov = doc.querySelector('.tm-overlay');
      if (ov) { mo.disconnect(); attach(ov); }
    });
    mo.observe(doc.body, { childList: true });
  }

  /* ---------- ASCII-роза с шипами (about.html / media.html) ---------- */
  function buildRose() {
    var pts = [];
    var NU = IS_MOBILE ? 24 : 40;
    var NT = IS_MOBILE ? 38 : 64;
    var iu;
    var it;
    var u;
    var th;

    // бутон: «бокал» из витых лепестков; кромка сворачивается к центру
    for (iu = 0; iu < NU; iu++) {
      u = iu / (NU - 1);
      var r0 = 0.16 + 0.78 * Math.pow(Math.sin(Math.min(1, u * 1.05) * Math.PI * 0.5), 0.9);
      if (u > 0.85) r0 *= Math.max(0.28, 1 - 3 * (u - 0.85));
      var y = -0.35 + u * 1.35;
      for (it = 0; it < NT; it++) {
        th = (it / NT) * Math.PI * 2;
        var pet = 1 + 0.16 * Math.sin(5 * (th + 2.2 * u)) * (0.35 + 0.65 * u);
        var rr = r0 * pet;
        var c = Math.cos(th);
        var s = Math.sin(th);
        pts.push([rr * c, y, rr * s, c, 0.35, s, 1, 0]);
      }
    }
    // стебель
    var steps = 34;
    var k;
    for (k = 0; k < steps; k++) {
      var sy = -0.35 - (k / (steps - 1)) * 1.15;
      var sx = 0.05 * Math.sin(sy * 3);
      for (var q = 0; q < 4; q++) {
        var a = (q / 4) * Math.PI * 2;
        pts.push([sx + 0.03 * Math.cos(a), sy, 0.03 * Math.sin(a), Math.cos(a), 0, Math.sin(a), 0.62, 1]);
      }
    }
    // шипы
    [-0.62, -0.85, -1.08, -1.28].forEach(function (ty, i) {
      var phi = i * 2.2 + 0.6;
      for (var p = 1; p <= 5; p++) {
        var len = p * 0.025;
        pts.push([0.05 * Math.sin(ty * 3) + Math.cos(phi) * (0.03 + len), ty - len * 0.4, Math.sin(phi) * (0.03 + len), Math.cos(phi), 0, Math.sin(phi), 0.85, 2]);
      }
    });
    // листья
    [[-0.9, 1], [-1.14, -1]].forEach(function (lf) {
      for (var p = 0; p < 14; p++) {
        var tt = p / 13;
        var width = Math.sin(Math.PI * tt) * 0.07;
        [-1, 1].forEach(function (side) {
          pts.push([lf[1] * (0.06 + tt * 0.42), lf[0] - tt * 0.12 + Math.sin(Math.PI * tt) * 0.06, side * width, 0, 1, 0, 0.7, 3]);
        });
      }
    });
    return pts;
  }

  function initRose() {
    injectStyle();
    var host = firstMatch(['.page-hero', '.about-hero', '.media-hero', '.hero', 'main > section:first-of-type', '.section__head']);
    if (!host) return;
    var wrap = el('div', 'gfx-rose');
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', t('rose'));
    var cv = doc.createElement('canvas');
    wrap.appendChild(cv);
    var holder = host.querySelector('.container') || host;
    holder.insertBefore(wrap, holder.firstChild);       // в шапке страницы

    var A = ascii(cv, wrap, IS_MOBILE ? 10 : 12);
    var pts = buildRose();
    var zb = null;
    var zc = null;
    var ang = 0;
    var TILT = 0.28;
    var cT = Math.cos(TILT);
    var sT = Math.sin(TILT);
    var LX = 0.4;
    var LY = 0.6;
    var LZ = 0.7;
    var ln = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
    LX /= ln; LY /= ln; LZ /= ln;

    function render(dt, time) {
      ang += dt * 0.55;
      if (!zb || zb.length !== A.cols * A.rows) { zb = new Float32Array(A.cols * A.rows); }
      zb.fill(-9);
      A.clear();

      // фон: цифровые волны (багровый слой)
      var r;
      var c;
      for (r = 0; r < A.rows; r++) {
        for (c = 0; c < A.cols; c++) {
          var w = Math.sin(c * 0.33 + time * 1.5 + Math.sin(r * 0.6 + time) * 1.5);
          if (w > 0.84) A.put(c, r, 0.26 + (w - 0.84) * 2.2, 0);
        }
      }

      var S = Math.min(A.h * 0.5, A.w * 0.34);
      var cx = A.w / 2;
      var cy = A.h * 0.5;
      var ca = Math.cos(ang);
      var sa = Math.sin(ang);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var x = p[0] * ca + p[2] * sa;
        var z0 = -p[0] * sa + p[2] * ca;
        var y1 = p[1] * cT - z0 * sT;
        var z = p[1] * sT + z0 * cT;
        var nx = p[3] * ca + p[5] * sa;
        var nz0 = -p[3] * sa + p[5] * ca;
        var ny = p[4] * cT - nz0 * sT;
        var nz = p[4] * sT + nz0 * cT;
        var col = Math.floor((cx + x * S) / A.cw);
        var row = Math.floor((cy - y1 * S) / A.lh);
        if (col < 0 || row < 0 || col >= A.cols || row >= A.rows) continue;
        var idx = row * A.cols + col;
        if (z <= zb[idx]) continue;
        zb[idx] = z;
        var lum = 0.3 + 0.7 * Math.max(0, nx * LX + ny * LY + nz * LZ);
        var b = lum * p[6];
        var tier = b > 0.78 ? 3 : (b > 0.46 ? 2 : 1);
        if (p[7] === 2) tier = 3;                        // шипы — яркие
        A.put(col, row, b, tier);
      }
      A.draw(!IS_MOBILE);
    }

    watchSize(wrap, function () { A.resize(); zb = null; });
    if (reduced()) { render(0, 0); return; }
    runner(wrap, render, IS_MOBILE ? 30 : 45).start();
  }

  /* ==========================================================================
     3. EMBER ASH: восходящие золотые искры и угли в футере
     ========================================================================== */
  function initEmbers() {
    if (reduced()) return;
    var footer = doc.querySelector('footer.site-footer, .site-footer, footer');
    if (!footer || footer.querySelector('.gfx-ember')) return;
    injectStyle();
    if (window.getComputedStyle(footer).position === 'static') footer.style.position = 'relative';
    footer.classList.add('gfx-ember-host');          // isolation: canvas лежит под ссылками и текстом

    var cv = el('canvas', 'gfx-ember');
    cv.setAttribute('aria-hidden', 'true');
    footer.insertBefore(cv, footer.firstChild);

    var ctx = null;
    var W = 1;
    var H = 1;
    var parts = [];
    var coals = [];
    var COLORS = [[201, 162, 39], [255, 246, 214], [139, 0, 0]];

    function spawn(p, initial) {
      var kind = Math.random();
      p.type = kind < 0.58 ? 0 : (kind < 0.8 ? 1 : 2);   // золото · тёплый белый · тлеющие угли
      p.x = Math.random() * W;
      p.v = (p.type === 2 ? 8 : 14) + Math.random() * (p.type === 2 ? 14 : 32);
      p.y = initial ? Math.random() * H : H + 6 + Math.random() * 20;
      p.r = p.type === 2 ? 1.6 + Math.random() * 1.6 : 0.8 + Math.random() * 1.5;
      p.sw = 5 + Math.random() * 16;                       // амплитуда покачивания
      p.f = 0.4 + Math.random() * 0.9;
      p.ph = Math.random() * 6.28;
      p.life = 0;
      p.total = Math.max(2, (H + 30) / p.v);
      if (initial) p.life = Math.random() * p.total;
    }

    function resize() {
      var st = fit(cv, footer, IS_MOBILE ? 1 : Math.min(DPR, 1.5));
      ctx = st.ctx;
      W = st.w;
      H = st.h;
      var count = clamp(Math.round(W / (IS_MOBILE ? 24 : 16)), 16, IS_MOBILE ? 30 : 64);
      parts = [];
      for (var i = 0; i < count; i++) { var p = {}; spawn(p, true); parts.push(p); }
      coals = [];
      var nc = Math.round(W / (IS_MOBILE ? 60 : 38));
      for (var j = 0; j < nc; j++) coals.push({ x: Math.random() * W, r: 1.5 + Math.random() * 2.5, ph: Math.random() * 6.28, f: 0.8 + Math.random() * 1.6 });
    }

    function render(dt, time) {
      ctx.clearRect(0, 0, W, H);
      var i;
      // тлеющая кромка внизу
      for (i = 0; i < coals.length; i++) {
        var c = coals[i];
        var fl = 0.35 + 0.35 * Math.sin(time * c.f + c.ph) + 0.1 * Math.sin(time * 5 + c.ph * 3);
        ctx.fillStyle = 'rgba(139,0,0,' + (fl * 0.55).toFixed(3) + ')';
        ctx.fillRect(c.x - c.r * 3, H - c.r * 1.4, c.r * 6, c.r * 1.4);
        ctx.fillStyle = 'rgba(201,162,39,' + (fl * 0.5).toFixed(3) + ')';
        ctx.fillRect(c.x - c.r, H - c.r, c.r * 2, c.r);
      }
      // искры и угли
      for (i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.life += dt;
        p.y -= p.v * dt;
        if (p.life >= p.total || p.y < -10) { spawn(p, false); continue; }
        var k = p.life / p.total;
        var a = Math.sin(Math.PI * k);
        a = a * (0.35 + 0.35 * Math.sin(time * 6 + p.ph)) * (p.type === 2 ? 0.8 : 1);   // мерцание, ненавязчивое
        if (a < 0.02) continue;
        var x = p.x + Math.sin(time * p.f + p.ph) * p.sw;
        var col = COLORS[p.type];
        if (!IS_MOBILE) {                              // ореол вместо shadowBlur — только на ПК
          ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (a * 0.16).toFixed(3) + ')';
          ctx.fillRect(x - p.r * 2.2, p.y - p.r * 2.2, p.r * 4.4, p.r * 4.4);
        }
        ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a.toFixed(3) + ')';
        ctx.fillRect(x - p.r * 0.5, p.y - p.r * 0.5, p.r, p.r);
      }
    }

    resize();
    watchSize(footer, resize);
    runner(footer, render, IS_MOBILE ? 30 : 60).start();
  }

  /* ==========================================================================
     ЗАПУСК: каждая анимация сама определяет нужную страницу / блок
     ========================================================================== */
  function safe(fn) {
    try { fn(); } catch (err) { if (window.console && console.warn) console.warn('[gild-fx]', err); }
  }

  var started = false;
  function init() {
    if (started) return;
    started = true;
    var key = pageKey();
    if (key === 'music') safe(initChladni);
    if (key === 'about' || key === 'media') safe(initRose);
    safe(initTerminalEye);
    safe(initEmbers);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  window.GildFX = { version: '1.0.0', mobile: IS_MOBILE };
})();
