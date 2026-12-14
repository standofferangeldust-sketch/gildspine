const NEW_YEAR_ENABLED = true; // ← ГЛАВНЫЙ РУБИЛЬНИК: true — зима, праздник включён; false — скрипт ничего не делает и не добавляет на сайт ни одного элемента
/* ==========================================================================
   GILDSPINE — Stay Gold
   js/newyear-pack.js  ·  «Новогодний Пак» (Dark Fantasy)

   Включается и выключается ОДНОЙ правкой в первой строке файла:
     const NEW_YEAR_ENABLED = true;   // зима
     const NEW_YEAR_ENABLED = false;  // лето: ни одного элемента на сайте

   Что внутри:
     1. Снегопад с золотыми искрами — прозрачный Canvas (z-index 900, pointer-events: none),
        на экране < 768px не больше 35 частиц, на ПК — до 70, без shadowBlur;
     2. гирлянда под шапкой сайта: 16–24 огонька (золото / античное золото / багровый)
        с плавным переливанием яркости;
     3. в футере — золотые силуэты заснеженных елей и интерактивный Снеговик-Хранитель
        (золотой шарф, шляпа с руной) + кнопка «❄ С НОВЫМ ГОДОМ / HAPPY NEW YEAR»;
     4. клик по Снеговику или кнопке открывает тёмно-золотое поздравление от создателя
        вселенной GILDSPINE (RU / EN из localStorage) с фейерверком золотых искр.

   Подключение (на всех страницах):  <script src="js/newyear-pack.js" defer></script>
   prefers-reduced-motion: снег и фейерверк не анимируются, гирлянда статична.
   ========================================================================== */

(function () {
  'use strict';

  if (!NEW_YEAR_ENABLED) return;              // рубильник выключен — выходим, не трогая страницу
  if (window.GildspineNewYear) return;

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';
  var IS_MOBILE = window.innerWidth < 768 || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* ==========================================================================
     УТИЛИТЫ
     ========================================================================== */
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function lang() {
    try {
      var s = window.localStorage.getItem(LANG_KEY);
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

  // год для поздравления: в декабре — следующий, иначе текущий
  function greetYear() {
    var d = new Date();
    return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
  }

  var TXT = {
    ru: {
      btn: '❄ С НОВЫМ ГОДОМ', snowAria: 'Снеговик-Хранитель: открыть новогоднее поздравление', close: 'Закрыть',
      dialog: 'Новогоднее поздравление', stay: 'STAY GOLD ✦'
    },
    en: {
      btn: '❄ HAPPY NEW YEAR', snowAria: 'The Snowman Keeper: open the New Year greeting', close: 'Close',
      dialog: 'New Year greeting', stay: 'STAY GOLD ✦'
    }
  };
  function t(k) { return (TXT[lang()] || TXT.ru)[k] || k; }

  function greeting() {
    var y = greetYear();
    if (lang() === 'en') {
      return {
        title: 'HAPPY NEW YEAR ' + y + ', ADEPT!',
        lines: [
          'Friends, adepts, wanderers of the Rift!',
          'We walked this year together — through the gold of the Rod, the neon of the Quarters and the crimson hum of the Abysses. Thank you for listening, for reading and for searching for the lost frequency beside me.',
          'May each of you find your own First Frequency in the new year: a note worth waking up for. May the winter be warm and the silence kind.',
          'New chapters, new tracks and “Blood and Frequency” are ahead. Stay golden.'
        ],
        sign: '— The Creator of the GILDSPINE universe'
      };
    }
    return {
      title: 'С НОВЫМ ' + y + ' ГОДОМ, АДЕПТ!',
      lines: [
        'Друзья, адепты, странники Раскола!',
        'Этот год мы прошли вместе — через золото Стержня, неон Кварталов и багровый гул Бездн. Спасибо, что слушали, читали и искали утраченную частоту рядом со мной.',
        'Пусть в новом году у каждого из вас найдётся своя Первая частота: нота, ради которой стоит просыпаться. Пусть зима будет тёплой, а тишина — доброй.',
        'Впереди новые главы, новые треки и «Кровь и частота». Оставайтесь золотыми.'
      ],
      sign: '— Создатель вселенной GILDSPINE'
    };
  }

  /* Цикл анимации: работает, только пока элемент виден, вкладка активна и не вызван stop() */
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
    if (target && typeof window.IntersectionObserver === 'function') {
      new window.IntersectionObserver(function (e) { inView = e[0].isIntersecting; sync(); }, { threshold: 0 }).observe(target);
    }
    doc.addEventListener('visibilitychange', function () { vis = !doc.hidden; sync(); });
    return {
      start: function () { off = false; sync(); },
      stop: function () { off = true; sync(); }
    };
  }

  /* ==========================================================================
     СТИЛИ
     ========================================================================== */
  var CSS = [
    /* снегопад */
    '.ny-snow-cv{position:fixed;left:0;top:0;width:100%;height:100%;z-index:900;pointer-events:none;display:block}',

    /* гирлянда */
    '.ny-gwrap{position:relative;height:0;z-index:85;pointer-events:none}',
    '.ny-garland{position:absolute;left:0;right:0;top:0;height:36px;pointer-events:none}',
    '.ny-garland.is-fixed{position:fixed;z-index:85}',
    '.ny-wire{position:absolute;left:0;top:0;width:100%;height:36px;display:block;overflow:visible}',
    '.ny-bulb{position:absolute;width:7px;height:10px;margin-left:-3.5px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:var(--c);',
    'box-shadow:0 0 7px var(--c),0 0 14px var(--c);opacity:.85;animation:ny-tw 2.6s ease-in-out infinite}',
    '.ny-bulb::before{content:"";position:absolute;left:1.5px;top:-3px;width:4px;height:3px;border-radius:1px;background:#6e5a1c}',
    '@keyframes ny-tw{0%,100%{opacity:.45}50%{opacity:1}}',

    /* футер: ели и Снеговик-Хранитель */
    ".ny-foot{position:relative;grid-column:1 / -1;display:flex;align-items:flex-end;justify-content:center;gap:clamp(.5rem,3vw,2rem);width:100%;margin-top:1.4rem;padding-top:.6rem;",
    "font-family:'JetBrains Mono',ui-monospace,monospace}",
    '.ny-foot::after{content:"";position:absolute;left:4%;right:4%;bottom:0;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,rgba(255,246,214,.55),rgba(201,162,39,.5),rgba(255,246,214,.55),transparent)}',
    '.ny-trees{display:flex;align-items:flex-end;gap:clamp(.2rem,1.4vw,.8rem)}',
    '.ny-tree{display:block;width:clamp(34px,6vw,60px);height:auto;filter:none}',
    '.ny-tree--s{width:clamp(24px,4.2vw,42px)}',
    '.ny-tree--l{width:clamp(44px,8vw,78px)}',
    '.ny-keeper{display:flex;align-items:flex-end;gap:clamp(.4rem,1.6vw,.9rem)}',
    '.ny-snow{display:block;padding:0;margin:0;background:none;border:0;cursor:pointer;line-height:0;-webkit-tap-highlight-color:transparent;transform-origin:50% 100%;animation:ny-sway 4.5s ease-in-out infinite}',
    '.ny-snow svg{display:block;width:clamp(58px,10vw,92px);height:auto}',
    '@keyframes ny-sway{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}',
    '@keyframes ny-wig{0%{transform:rotate(0)}25%{transform:rotate(-5deg)}50%{transform:rotate(4deg)}75%{transform:rotate(-2deg)}100%{transform:rotate(0)}}',
    '@media (hover:hover){.ny-snow:hover{animation:ny-wig .7s ease}}',
    '.ny-snow:focus-visible,.ny-btn:focus-visible,.ny-x:focus-visible,.ny-stay:focus-visible{outline:2px solid #ffd700;outline-offset:4px;border-radius:8px}',
    '.ny-btn{align-self:center;min-height:40px;padding:0 1rem;font:inherit;font-size:.7rem;font-weight:800;letter-spacing:.12em;white-space:nowrap;color:#ffd700;cursor:pointer;',
    'background:rgba(10,10,15,.8);border:1px solid rgba(201,162,39,.6);border-radius:999px;transition:background .25s,color .25s,box-shadow .3s}',
    '.ny-btn:hover{color:#0a0a0f;background:linear-gradient(135deg,#fff6d6,#ffd700 50%,#c9a227);box-shadow:0 0 20px rgba(255,215,0,.45)}',
    '@media (max-width:520px){.ny-keeper{flex-direction:column;align-items:center}.ny-btn{font-size:.62rem;padding:0 .8rem}.ny-tree--hide{display:none}}',

    /* поздравление */
    'html.ny-lock,html.ny-lock body{overflow:hidden}',
    ".ny-modal{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100070;display:flex;align-items:center;justify-content:center;padding:12px;",
    "background:rgba(6,5,10,.9);font-family:'JetBrains Mono',ui-monospace,monospace;opacity:0;visibility:hidden;transition:opacity .35s ease,visibility 0s linear .35s}",
    '.ny-modal.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.ny-win{position:relative;width:min(500px,100%);max-height:100%;overflow:hidden;border-radius:22px;color:#e9e0c0;will-change:transform,opacity;',
    'background:radial-gradient(90% 60% at 50% 0%,rgba(255,215,0,.12),transparent 70%),linear-gradient(180deg,#14110a,#0a0a0f);border:1px solid rgba(255,215,0,.65);',
    'box-shadow:0 22px 60px rgba(0,0,0,.7),0 0 0 1px rgba(10,10,15,.9),0 0 44px rgba(255,215,0,.2),inset 0 0 40px rgba(201,162,39,.08);',
    'transform:translate3d(0,18px,0) scale(.95);transition:transform .45s cubic-bezier(.22,1.1,.36,1)}',
    '.ny-modal.is-open .ny-win{transform:none}',
    '.ny-win::before{content:"";position:absolute;inset:7px;border:1px solid rgba(201,162,39,.4);border-radius:16px;pointer-events:none;z-index:2}',
    '.ny-fw{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0}',
    '.ny-body{position:relative;z-index:1;max-height:calc(100dvh - 24px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:2rem 1.5rem 1.6rem;text-align:center}',
    '.ny-orn{margin:0 0 .6rem;font-size:.9rem;letter-spacing:.7em;color:#c9a227}',
    ".ny-title{margin:0 0 1.1rem;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.15rem,.9rem + 1.6vw,1.65rem);font-weight:700;letter-spacing:.1em;line-height:1.35;color:#ffd700;text-shadow:0 0 22px rgba(255,215,0,.5)}",
    '.ny-p{margin:0 0 .85rem;font-size:.86rem;line-height:1.75;color:#e9e0c0}',
    '.ny-p:first-of-type{font-weight:700;color:#f6dd86}',
    '.ny-sign{margin:1.1rem 0 1.1rem;font-size:.78rem;font-weight:700;letter-spacing:.08em;color:#c9a227}',
    '.ny-stay{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 2rem;font:inherit;font-size:.8rem;font-weight:800;letter-spacing:.2em;color:#0a0a0f;cursor:pointer;',
    'border:1px solid #fff6d6;border-radius:14px;background:linear-gradient(135deg,#fff6d6,#ffd700 50%,#c9a227);box-shadow:0 0 24px rgba(255,215,0,.5),inset 0 1px 0 rgba(255,255,255,.75)}',
    '.ny-x{position:absolute;top:.7rem;right:.7rem;z-index:3;display:grid;place-items:center;width:40px;height:40px;padding:0;font:inherit;font-size:1.3rem;line-height:1;color:#c9a227;cursor:pointer;',
    'background:rgba(10,10,15,.7);border:1px solid rgba(201,162,39,.5);border-radius:50%;transition:color .2s,border-color .2s}',
    '.ny-x:hover{color:#fff;border-color:#ffd700}',

    '@media (prefers-reduced-motion:reduce){.ny-bulb,.ny-snow{animation:none!important}.ny-modal,.ny-win{transition-duration:.01ms!important}}',
    '@media print{.ny-snow-cv,.ny-garland,.ny-gwrap,.ny-foot,.ny-modal{display:none!important}}'
  ].join('');

  function injectStyle() {
    var s = doc.createElement('style');
    s.id = 'ny-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     1. СНЕГОПАД С ЗОЛОТЫМИ ИСКРАМИ (спрайты вместо shadowBlur)
     ========================================================================== */
  function sprite(rgb) {
    var c = doc.createElement('canvas');
    c.width = c.height = 32;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)');
    gr.addColorStop(0.4, 'rgba(' + rgb + ',.55)');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 32);
    return c;
  }

  function initSnow() {
    var cv = el('canvas', 'ny-snow-cv');
    cv.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(cv);

    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.25 : 1.5);
    var W = 0;
    var H = 0;
    var parts = [];
    var white = sprite('255,255,255');
    var gold = sprite('255,215,0');

    function make(initial) {
      var isGold = Math.random() < 0.16;                       // редкие золотые пылинки
      var s = isGold ? rand(3, 6) : rand(3, 9);
      return {
        x: Math.random() * W,
        y: initial ? Math.random() * H : -10,
        s: s,
        vy: (isGold ? rand(14, 30) : rand(22, 60)) * (0.55 + s / 14),
        sw: rand(6, 22),
        f: rand(0.4, 1.3),
        ph: Math.random() * 6.28,
        a: isGold ? rand(0.55, 0.95) : rand(0.4, 0.9),
        spr: isGold ? gold : white
      };
    }

    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = W < 768 ? 34 : 68;                           // на телефоне ≤ 35 частиц, на ПК — до 70
      parts = [];
      for (var i = 0; i < count; i++) parts.push(make(true));
    }

    function draw(dt, time) {
      ctx.clearRect(0, 0, W, H);
      var wind = Math.sin(time * 0.15) * 8;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y += p.vy * dt;
        p.x += (Math.sin(time * p.f + p.ph) * p.sw + wind) * dt;
        if (p.y > H + 10) { var n = make(false); n.x = Math.random() * W; parts[i] = n; p = n; }
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        ctx.globalAlpha = p.a;
        ctx.drawImage(p.spr, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      ctx.globalAlpha = 1;
    }

    resize();
    var timer = 0;
    window.addEventListener('resize', function () { window.clearTimeout(timer); timer = window.setTimeout(resize, 150); });

    if (reduced()) { draw(0, 0); return; }                     // статичный снимок без анимации
    runner(null, draw, IS_MOBILE ? 45 : 60).start();
  }

  /* ==========================================================================
     2. ГИРЛЯНДА ПОД ШАПКОЙ
     ========================================================================== */
  var BULB_COLORS = ['#ffd700', '#c9a227', '#a81c1c'];

  function buildGarland() {
    var n = IS_MOBILE ? 16 : 24;
    var g = el('div', 'ny-garland');
    g.setAttribute('aria-hidden', 'true');

    function yAt(u) { return 3 + 11 * Math.abs(Math.sin(Math.PI * u * (n / 4))); }   // провисающие дуги между «креплениями»

    var d = 'M0,' + yAt(0).toFixed(1);
    for (var x = 8; x <= 1000; x += 8) d += ' L' + x + ',' + yAt(x / 1000).toFixed(1);
    var wrapSvg = doc.createElement('div');
    wrapSvg.innerHTML = '<svg class="ny-wire" viewBox="0 0 1000 36" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path d="' + d + '" fill="none" stroke="rgba(150,122,40,.75)" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>';
    g.appendChild(wrapSvg.firstChild);

    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) / n;
      var b = el('span', 'ny-bulb');
      b.style.left = (u * 100).toFixed(2) + '%';
      b.style.top = (yAt(u) + 1).toFixed(1) + 'px';
      b.style.setProperty('--c', BULB_COLORS[i % BULB_COLORS.length]);
      b.style.animationDuration = rand(2, 3.6).toFixed(2) + 's';          // плавное «переливание» яркости
      b.style.animationDelay = (-rand(0, 3.6)).toFixed(2) + 's';
      g.appendChild(b);
    }
    return g;
  }

  function initGarland() {
    var header = doc.querySelector('.site-header, header');
    if (!header) return;
    var g = buildGarland();
    var pos = window.getComputedStyle(header).position;

    if (pos === 'fixed' || pos === 'sticky') {
      g.classList.add('is-fixed');                                         // шапка закреплена — гирлянда «висит» под ней
      doc.body.appendChild(g);
      var fit = function () { g.style.top = Math.max(0, Math.round(header.getBoundingClientRect().bottom)) + 'px'; };
      fit();
      window.addEventListener('resize', fit);
      if (pos === 'sticky') window.addEventListener('scroll', fit, { passive: true });
      if (typeof window.ResizeObserver === 'function') new window.ResizeObserver(fit).observe(header);
    } else {
      var wrap = el('div', 'ny-gwrap');                                    // обычная шапка — не сдвигаем вёрстку
      wrap.appendChild(g);
      header.parentNode.insertBefore(wrap, header.nextSibling);
    }
  }

  /* ==========================================================================
     3. ФУТЕР: ЗОЛОТЫЕ ЕЛИ И СНЕГОВИК-ХРАНИТЕЛЬ
     ========================================================================== */
  function treeSvg(cls) {
    return '<svg class="ny-tree ' + cls + '" viewBox="0 0 60 92" aria-hidden="true" focusable="false">' +
      '<path d="M30,4 L44,28 L36,28 L50,52 L38,52 L56,78 L4,78 L22,52 L10,52 L24,28 L16,28Z" fill="rgba(201,162,39,.12)" stroke="#c9a227" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<rect x="26.5" y="78" width="7" height="10" fill="#7a5f10" stroke="#c9a227" stroke-width="1"/>' +
      '<g fill="#fff6d6" opacity=".92"><path d="M30,4 L35,13 L30,11 L25,13Z"/>' +
      '<path d="M17,28 L43,28 L40,33 L35,30 L30,34 L25,30 L20,33Z"/>' +
      '<path d="M11,52 L49,52 L46,57 L40,54 L30,58 L20,54 L14,57Z"/>' +
      '<path d="M5,78 L55,78 L52,82 L44,79 L30,83 L16,79 L8,82Z"/></g>' +
      '<circle cx="30" cy="2.6" r="1.8" fill="#ffd700"/></svg>';
  }

  function snowmanSvg() {
    return '<svg viewBox="0 0 90 132" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="nyb" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fffaf0"/><stop offset=".65" stop-color="#e9dfbd"/><stop offset="1" stop-color="#b89a3c"/></radialGradient></defs>' +
      '<ellipse cx="45" cy="127" rx="32" ry="4" fill="rgba(255,246,214,.3)"/>' +
      '<g stroke="#8a6d12" stroke-width="2" stroke-linecap="round" fill="none"><path d="M28,66 L9,52 M15,56 L9,61"/><path d="M62,66 L81,52 M75,56 L81,61"/></g>' +
      '<g fill="url(#nyb)" stroke="#c9a227" stroke-width="1.6"><circle cx="45" cy="102" r="24"/><circle cx="45" cy="68" r="17"/><circle cx="45" cy="41" r="12.5"/></g>' +
      '<g fill="#c9a227"><circle cx="45" cy="76" r="1.7"/><circle cx="45" cy="84" r="1.7"/><circle cx="45" cy="93" r="1.7"/></g>' +
      /* золотой шарф с багровой полоской */
      '<path d="M30,52 Q45,61 60,52 L60,59 Q45,68 30,59Z" fill="#c9a227" stroke="#7a5f10" stroke-width="1.2"/>' +
      '<path d="M53,59 L63,80 L55,83 L49,63Z" fill="#ffd700" stroke="#7a5f10" stroke-width="1.2"/>' +
      '<path d="M52,66 L58,66 M54,72 L60,72" stroke="#8b0000" stroke-width="2" stroke-linecap="round"/>' +
      /* лицо */
      '<circle cx="41" cy="39" r="1.5" fill="#0a0a0f"/><circle cx="49" cy="39" r="1.5" fill="#0a0a0f"/>' +
      '<path d="M45,42 L56,44.5 L45,46Z" fill="#ffd700" stroke="#a67f14" stroke-width=".8"/>' +
      '<path d="M40,47 Q45,50 50,47" fill="none" stroke="#8a6d12" stroke-width="1.2" stroke-linecap="round"/>' +
      /* шляпа с руной */
      '<ellipse cx="45" cy="30" rx="17" ry="3.8" fill="#14110a" stroke="#c9a227" stroke-width="1.4"/>' +
      '<rect x="34" y="9" width="22" height="21" rx="2.5" fill="#14110a" stroke="#c9a227" stroke-width="1.4"/>' +
      '<rect x="34" y="23.5" width="22" height="4.5" fill="#8b0000" stroke="#c9a227" stroke-width="1"/>' +
      '<path d="M45,13 V22 M45,15 L50,11 M45,18.5 L50,14.5" fill="none" stroke="#ffd700" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>';
  }

  function initFooter() {
    var footer = doc.querySelector('footer.site-footer, .site-footer, footer');
    if (!footer) return;

    var scene = el('div', 'ny-foot');
    scene.setAttribute('role', 'presentation');

    var left = el('div', 'ny-trees');
    left.setAttribute('aria-hidden', 'true');
    left.innerHTML = treeSvg('ny-tree--s ny-tree--hide') + treeSvg('') + treeSvg('ny-tree--l');

    var keeper = el('div', 'ny-keeper');
    var snow = el('button', 'ny-snow');
    snow.type = 'button';
    snow.innerHTML = snowmanSvg();
    snow.addEventListener('click', openGreeting);
    var btn = el('button', 'ny-btn');
    btn.type = 'button';
    btn.addEventListener('click', openGreeting);
    keeper.appendChild(snow);
    keeper.appendChild(btn);

    var right = el('div', 'ny-trees');
    right.setAttribute('aria-hidden', 'true');
    right.innerHTML = treeSvg('ny-tree--l') + treeSvg('') + treeSvg('ny-tree--s ny-tree--hide');

    scene.appendChild(left);
    scene.appendChild(keeper);
    scene.appendChild(right);
    (footer.querySelector('.container') || footer).appendChild(scene);

    ui.snow = snow;
    ui.btn = btn;
    refreshFooterLabels();
  }

  function refreshFooterLabels() {
    if (!ui.btn) return;
    ui.btn.textContent = t('btn');
    ui.snow.setAttribute('aria-label', t('snowAria'));
  }

  /* ==========================================================================
     4. ПОЗДРАВЛЕНИЕ С ФЕЙЕРВЕРКОМ ЗОЛОТЫХ ИСКР
     ========================================================================== */
  var ui = {};
  var lastFocus = null;
  var fw = null;

  function fireworks(canvas, host) {
    var ctx = null;
    var W = 1;
    var H = 1;
    var parts = [];
    var next = 0;
    var run = null;
    var COLORS = ['255,215,0', '201,162,39', '255,246,214', '168,28,28'];

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.25 : 1.5);
      W = Math.max(1, host.clientWidth);
      H = Math.max(1, host.clientHeight);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst() {
      var x = rand(W * 0.15, W * 0.85);
      var y = rand(H * 0.12, H * 0.5);
      var c = COLORS[Math.floor(Math.random() * COLORS.length)];
      var n = IS_MOBILE ? 18 : 30;
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2 + rand(-0.1, 0.1);
        var sp = rand(40, 120);
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: rand(0.9, 1.6), c: c, s: rand(1.4, 2.8) });
      }
    }

    function step(dt) {
      next -= dt;
      if (next <= 0) { burst(); next = rand(0.7, 1.4); }
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life += dt;
        if (p.life >= p.max) { parts.splice(i, 1); continue; }
        p.vy += 70 * dt;
        p.vx *= 0.992;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        var a = 1 - p.life / p.max;
        ctx.fillStyle = 'rgba(' + p.c + ',' + (a * 0.9).toFixed(3) + ')';
        ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    return {
      start: function () {
        resize();
        parts = [];
        next = 0.05;
        if (reduced()) return;                                   // без анимации при prefers-reduced-motion
        if (!run) run = runner(host, step, IS_MOBILE ? 45 : 60);
        run.start();
      },
      stop: function () { if (run) run.stop(); if (ctx) ctx.clearRect(0, 0, W, H); },
      resize: resize
    };
  }

  function buildModal() {
    if (ui.modal) return;
    ui.modal = el('div', 'ny-modal');
    ui.modal.setAttribute('aria-hidden', 'true');
    ui.win = el('div', 'ny-win');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    var cv = el('canvas', 'ny-fw');
    cv.setAttribute('aria-hidden', 'true');
    ui.body = el('div', 'ny-body');
    ui.x = el('button', 'ny-x', '×');
    ui.x.type = 'button';
    ui.x.addEventListener('click', closeGreeting);

    ui.win.appendChild(cv);
    ui.win.appendChild(ui.body);
    ui.win.appendChild(ui.x);
    ui.modal.appendChild(ui.win);
    doc.body.appendChild(ui.modal);
    fw = fireworks(cv, ui.win);

    ui.modal.addEventListener('pointerdown', function (e) { if (e.target === ui.modal) closeGreeting(); });   // клик мимо окна
    ui.modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeGreeting(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(ui.modal.querySelectorAll('button'), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function fillGreeting() {
    var g = greeting();
    ui.win.setAttribute('aria-label', t('dialog'));
    ui.x.setAttribute('aria-label', t('close'));
    ui.body.textContent = '';
    ui.body.appendChild(el('p', 'ny-orn', '❄ ✦ ❄'));
    ui.body.appendChild(el('h2', 'ny-title', g.title));
    g.lines.forEach(function (line) { ui.body.appendChild(el('p', 'ny-p', line)); });
    ui.body.appendChild(el('p', 'ny-sign', g.sign));
    ui.stay = el('button', 'ny-stay', t('stay'));
    ui.stay.type = 'button';
    ui.stay.addEventListener('click', closeGreeting);
    ui.body.appendChild(ui.stay);
  }

  function openGreeting() {
    buildModal();
    lastFocus = doc.activeElement;
    fillGreeting();
    ui.modal.setAttribute('aria-hidden', 'false');
    html.classList.add('ny-lock');
    window.requestAnimationFrame(function () {
      ui.modal.classList.add('is-open');
      fw.start();
      window.setTimeout(function () { if (ui.modal.classList.contains('is-open') && ui.stay) ui.stay.focus({ preventScroll: true }); }, 160);
    });
  }

  function closeGreeting() {
    if (!ui.modal || !ui.modal.classList.contains('is-open')) return;
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    html.classList.remove('ny-lock');
    if (fw) fw.stop();
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  /* ==========================================================================
     ЗАПУСК
     ========================================================================== */
  function safe(fn) {
    try { fn(); } catch (err) { if (window.console && console.warn) console.warn('[newyear-pack]', err); }
  }

  var started = false;
  function init() {
    if (started || !doc.body) return;
    started = true;
    injectStyle();
    safe(initSnow);
    safe(initGarland);
    safe(initFooter);
  }

  // язык сайта изменился: обновляем подписи и открытое поздравление
  function onLang() {
    refreshFooterLabels();
    if (ui.modal && ui.modal.classList.contains('is-open')) fillGreeting();
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) onLang(); });
  window.addEventListener('resize', function () { if (fw && ui.modal && ui.modal.classList.contains('is-open')) fw.resize(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  window.GildspineNewYear = { version: '1.0.0', open: openGreeting, close: closeGreeting };
})();
