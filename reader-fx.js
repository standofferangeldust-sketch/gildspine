/* ==========================================================================
   GILDSPINE — Stay Gold
   js/reader-fx.js  ·  Онлайн-читалка для chapter.html

   • золотая полоска прогресса чтения сверху экрана (fixed, 3 px);
   • плашка над текстом: «~ N МИН ЧТЕНИЯ» и процент прочитанного;
   • автозакладка: глава и позиция сохраняются в localStorage; при возврате
     сверху появляется «жидкая» плашка «ПРОДОЛЖИТЬ С МЕСТА ОСТАНОВКИ»;
   • навигация «← ПРЕДЫДУЩАЯ ГЛАВА» / «СЛЕДУЮЩАЯ ГЛАВА →» вверху и внизу главы
     (список глав берётся из js/data.js); если следующая глава ещё пишется —
     кнопка «СКОРО НОВАЯ ГЛАВА // ПОДПИСАТЬСЯ» со ссылкой на соцсети;
   • панель комфорта: A− / A+ (размер сохраняется) и тема текста:
     тёмный экран или «Режим Свитка» (тёплый пергаментный оттенок, пониженный контраст);
   • язык RU / EN — из localStorage («gildspine-lang», как в js/i18n.js).

   Подключение (на chapter.html, после js/data.js):
     <script src="js/reader-fx.js" defer></script>

   Скрипт сам находит текст главы (#chapter-text, .chapter__text, article …). Если в вашей
   разметке контейнер называется иначе — добавьте его селектор в начало списка TEXT_SELECTORS.
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineReader) return;

  var doc = document;
  var html = doc.documentElement;

  /* ==========================================================================
     НАСТРОЙКИ
     ========================================================================== */
  var TEXT_SELECTORS = [
    '#chapter-text', '#chapter-body', '#chapter-content', '.chapter__text', '.chapter__body', '.chapter-text',
    '.chapter-body', '.chapter-content', '.reader__text', '#reader', 'article.chapter', '#chapter-main', 'article', 'main'
  ];
  var MIN_TEXT_LENGTH = 300;                     // меньше — считаем, что глава ещё не отрисована
  var WPM = { ru: 190, en: 230 };                // скорость чтения, слов в минуту
  var FS_STEPS = [0.85, 0.95, 1, 1.1, 1.25, 1.4, 1.6];
  var READ_LINE = 110;                           // «строка чтения» от верха экрана, px
  var CHAPTER_PARAMS = ['id', 'chapter', 'ch', 'c'];
  var KEYS = { lang: 'gildspine-lang', store: 'gildspine-reader', fs: 'gildspine-reader-fs', theme: 'gildspine-reader-theme' };

  var TXT = {
    ru: {
      time: '~ {n} МИН ЧТЕНИЯ', read: '{p}% ПРОЧИТАНО', resume: 'ПРОДОЛЖИТЬ С МЕСТА ОСТАНОВКИ',
      resumeOther: 'ПРОДОЛЖИТЬ: ГЛАВА {n}', close: 'Закрыть',
      prev: '← ПРЕДЫДУЩАЯ ГЛАВА', next: 'СЛЕДУЮЩАЯ ГЛАВА →', soon: 'СКОРО НОВАЯ ГЛАВА // ПОДПИСАТЬСЯ',
      chapter: 'ГЛАВА', toBook: 'К КНИГЕ', fsMinus: 'Уменьшить шрифт', fsPlus: 'Увеличить шрифт',
      themeLabel: 'РЕЖИМ СВИТКА', themeAria: 'Режим Свитка: тёплый пергаментный оттенок текста', panel: 'Панель чтения',
      nav: 'Навигация по главам', progress: 'Прогресс чтения'
    },
    en: {
      time: '~ {n} MIN READ', read: '{p}% READ', resume: 'RESUME READING',
      resumeOther: 'RESUME: CHAPTER {n}', close: 'Close',
      prev: '← PREVIOUS CHAPTER', next: 'NEXT CHAPTER →', soon: 'NEW CHAPTER SOON // SUBSCRIBE',
      chapter: 'CHAPTER', toBook: 'TO THE BOOK', fsMinus: 'Decrease font size', fsPlus: 'Increase font size',
      themeLabel: 'SCROLL MODE', themeAria: 'Scroll Mode: a warm parchment tint for the text', panel: 'Reading panel',
      nav: 'Chapter navigation', progress: 'Reading progress'
    }
  };

  /* ==========================================================================
     УТИЛИТЫ
     ========================================================================== */
  function lang() {
    try {
      var s = window.localStorage.getItem(KEYS.lang);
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

  function t(key, vars) {
    var s = (TXT[lang()] || TXT.ru)[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }

  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function load(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  function save(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* без сохранения */ }
  }

  /* ==========================================================================
     ДАННЫЕ: текущая глава, соседние главы, ссылка на соцсети (js/data.js)
     ========================================================================== */
  function D() { return window.GildspineData || null; }

  function trText(f) {
    var d = D();
    if (d && typeof d.tr === 'function') return String(d.tr(f) || '');
    if (typeof f === 'string') return f;
    return f ? String(f[lang()] || f.ru || '') : '';
  }

  function bookOf(c) { return c ? (c.bookId || c.book || c.bookID || '') : ''; }
  function orderOf(c, i) { return typeof c.number === 'number' ? c.number : (typeof c.order === 'number' ? c.order : i); }
  function isSoon(c) { return !!c && (c.status === 'soon' || c.status === 'draft' || c.available === false || c.readable === false); }

  var param = 'id';
  var curId = '';
  var model = { list: [], index: -1, prev: null, next: null, nextSoon: true };

  function readParams() {
    var q = {};
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    for (var i = 0; i < CHAPTER_PARAMS.length; i++) {
      var v = q.get ? q.get(CHAPTER_PARAMS[i]) : null;
      if (v) { param = CHAPTER_PARAMS[i]; curId = v; return; }
    }
  }

  function buildModel() {
    var d = D();
    var all = d && Array.isArray(d.chapters) ? d.chapters.slice() : [];
    var cur = null;
    all.forEach(function (c) { if (!cur && c.id === curId) cur = c; });
    if (!cur) {                                       // нет параметра — берём первую читаемую главу
      all.forEach(function (c) { if (!cur && !isSoon(c)) cur = c; });
      if (cur) curId = cur.id;
    }
    var book = bookOf(cur);
    var list = all.filter(function (c) { return bookOf(c) === book; });
    list = list.map(function (c, i) { return { c: c, o: orderOf(c, i) }; })
      .sort(function (a, b) { return a.o - b.o; })
      .map(function (x) { return x.c; });
    var idx = -1;
    list.forEach(function (c, i) { if (c.id === curId) idx = i; });

    var prev = null;
    for (var i = idx - 1; i >= 0; i--) { if (!isSoon(list[i])) { prev = list[i]; break; } }
    var next = idx >= 0 && idx + 1 < list.length ? list[idx + 1] : null;

    model = { list: list, index: idx, prev: prev, next: next && !isSoon(next) ? next : null, nextSoon: !next || isSoon(next) };
  }

  function chapterUrl(id) {
    return 'chapter.html?' + param + '=' + encodeURIComponent(id);
  }

  function chapterNumber(c) {
    var i = model.list.indexOf(c);
    return i >= 0 ? i + 1 : '';
  }

  function socialUrl() {
    var d = D();
    var s = d && d.links ? d.links.social : null;
    var out = '';
    function pick(v) {
      if (out || !v) return;
      var u = typeof v === 'string' ? v : (v.url || v.href || '');
      if (/^https?:\/\//i.test(u)) out = u;
    }
    if (Array.isArray(s)) s.forEach(pick);
    else if (s && typeof s === 'object') { pick(s); Object.keys(s).forEach(function (k) { pick(s[k]); }); }
    else pick(s);
    return out || 'contact.html';
  }

  /* ==========================================================================
     СТИЛИ (лёгкие: transform / opacity, без blur на телефонах)
     ========================================================================== */
  var CSS = [
    /* прогресс-бар */
    '.rfx-progress{position:fixed;top:0;left:0;width:100%;height:3px;z-index:100030;pointer-events:none;background:rgba(201,162,39,.12)}',
    '.rfx-progress i{display:block;width:100%;height:100%;transform-origin:0 50%;transform:scaleX(0);will-change:transform;',
    'background:linear-gradient(90deg,#8b0000,#c9a227 55%,#fff0b8);box-shadow:0 0 10px rgba(201,162,39,.7)}',

    /* панель над текстом */
    ".rfx-panel{display:flex;flex-direction:column;gap:.85rem;margin:0 0 1.6rem;padding:.95rem 1rem;border-radius:16px;font-family:'JetBrains Mono',ui-monospace,monospace;",
    'background:linear-gradient(135deg,rgba(201,162,39,.08),rgba(10,10,15,.7) 55%,rgba(123,44,191,.08));border:1px solid rgba(201,162,39,.28);',
    'box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.08)}',
    '.rfx-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.6rem .9rem}',
    '.rfx-meta{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}',
    '.rfx-chip{display:inline-flex;align-items:center;min-height:30px;padding:0 .8rem;font-size:.7rem;font-weight:600;letter-spacing:.12em;color:#e6c457;',
    'background:rgba(10,10,15,.6);border:1px solid rgba(201,162,39,.4);border-radius:999px}',
    '.rfx-chip--dim{color:#a09eae;border-color:rgba(255,255,255,.14)}',
    '.rfx-tools{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem}',
    '.rfx-btn{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:40px;padding:0 .8rem;font:inherit;font-size:.78rem;font-weight:700;letter-spacing:.08em;',
    'color:#e6c457;cursor:pointer;background:rgba(10,10,15,.6);border:1px solid rgba(201,162,39,.5);border-radius:10px;',
    'transition:background .25s,box-shadow .3s,color .25s,border-color .25s;-webkit-tap-highlight-color:transparent}',
    '.rfx-btn:hover:not(:disabled){color:#fff;background:rgba(201,162,39,.18);box-shadow:0 0 16px rgba(201,162,39,.35)}',
    '.rfx-btn:disabled{opacity:.35;cursor:default}',
    '.rfx-btn[aria-pressed="true"]{color:#0a0a0f;border-color:#fff0b8;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227);box-shadow:0 0 18px rgba(201,162,39,.5)}',
    '.rfx-btn:focus-visible,.rfx-nav__b:focus-visible,.rfx-resume:focus-visible,.rfx-resume__x:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '.rfx-fs-val{min-width:4ch;text-align:center;font-size:.7rem;letter-spacing:.08em;color:#a09eae}',

    /* навигация между главами */
    '.rfx-nav{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;font-family:\'JetBrains Mono\',ui-monospace,monospace}',
    '.rfx-nav__b{display:flex;flex-direction:column;justify-content:center;gap:.2rem;min-height:56px;padding:.6rem 1rem;text-decoration:none;color:#0a0a0f;',
    'border:1px solid #fff0b8;border-radius:14px;background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);',
    'box-shadow:0 0 18px rgba(201,162,39,.35),inset 0 1px 0 rgba(255,255,255,.7);transition:transform .25s,box-shadow .3s}',
    '.rfx-nav__b:hover{transform:translateY(-2px);box-shadow:0 0 28px rgba(201,162,39,.6),inset 0 1px 0 rgba(255,255,255,.7)}',
    '.rfx-nav__b b{font-size:.76rem;font-weight:800;letter-spacing:.1em}',
    '.rfx-nav__b span{font-size:.64rem;font-weight:500;opacity:.75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.rfx-nav__b--next{text-align:right;align-items:flex-end}',
    '.rfx-nav__b--prev{text-align:left;align-items:flex-start}',
    '.rfx-nav__gap{display:block}',
    '.rfx-soon{color:#ff8a8a;border-color:#ff1e1e;background:linear-gradient(135deg,rgba(139,0,0,.45),rgba(10,10,15,.85) 60%,rgba(123,44,191,.3));',
    'box-shadow:0 0 22px rgba(139,0,0,.55),inset 0 0 18px rgba(255,30,30,.12)}',
    '.rfx-soon:hover{color:#fff;box-shadow:0 0 32px rgba(255,30,30,.55),inset 0 0 18px rgba(255,30,30,.2)}',
    '.rfx-soon span{color:#ff8a8a}',
    '.rfx-end{display:flex;flex-direction:column;gap:.9rem;margin:2.2rem 0 1rem;padding-top:1.4rem;border-top:1px solid rgba(201,162,39,.25)}',
    ".rfx-end__book{align-self:center;padding:.4rem .8rem;font:600 .68rem/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.2em;color:#8d8670;text-decoration:none;border-bottom:1px dashed rgba(201,162,39,.4)}",
    '.rfx-end__book:hover{color:#e6c457}',
    '@media (max-width:520px){.rfx-nav{grid-template-columns:1fr}.rfx-nav__b--next,.rfx-nav__b--prev{align-items:center;text-align:center}}',

    /* размер шрифта и «Режим Свитка» */
    '.rfx-scope.rfx-fs{font-size:calc(var(--rfx-bc,18px) * var(--rfx-s,1))!important}',
    '.rfx-scope.rfx-fs p,.rfx-scope.rfx-fs li,.rfx-scope.rfx-fs blockquote{font-size:calc(var(--rfx-bp,18px) * var(--rfx-s,1))!important}',
    '.rfx-scope{transition:background-color .35s,color .35s}',
    '.rfx-scope.rfx-scroll{color:#cdb98e;background:linear-gradient(180deg,rgba(70,48,18,.3),rgba(42,29,11,.24));',
    'box-shadow:inset 0 0 0 1px rgba(201,162,39,.16),inset 0 0 90px rgba(90,62,18,.28);border-radius:14px}',
    '.rfx-scope.rfx-scroll p,.rfx-scope.rfx-scroll li,.rfx-scope.rfx-scroll blockquote,.rfx-scope.rfx-scroll div,.rfx-scope.rfx-scroll span{color:#cdb98e!important;text-shadow:none!important}',
    '.rfx-scope.rfx-scroll h1,.rfx-scope.rfx-scroll h2,.rfx-scope.rfx-scroll h3,.rfx-scope.rfx-scroll h4{color:#e0c98c!important}',
    '.rfx-scope.rfx-scroll a{color:#e6c457}',

    /* плашка «продолжить» */
    ".rfx-resume{position:fixed;left:50%;top:var(--rfx-top,76px);z-index:9600;display:flex;align-items:center;gap:.4rem;max-width:calc(100vw - 20px);padding:.35rem .4rem .35rem .45rem;",
    "font-family:'JetBrains Mono',ui-monospace,monospace;color:#f1e6bb;border-radius:999px;transform:translate(-50%,-14px);opacity:0;visibility:hidden;will-change:transform,opacity;",
    'background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.03) 45%,rgba(201,162,39,.12)),rgba(10,10,15,.72);',
    '-webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%);',
    'border:1px solid rgba(201,162,39,.5);box-shadow:0 12px 34px rgba(0,0,0,.55),0 0 24px rgba(201,162,39,.22),inset 0 1px 0 rgba(255,255,255,.25);',
    'transition:transform .5s cubic-bezier(.22,1.1,.36,1),opacity .35s,visibility 0s .5s}',
    '.rfx-resume.is-on{transform:translate(-50%,0);opacity:1;visibility:visible;transition:transform .5s cubic-bezier(.22,1.1,.36,1),opacity .35s,visibility 0s}',
    '.rfx-resume__go{display:flex;align-items:center;gap:.6rem;min-height:40px;padding:0 .9rem 0 .35rem;font:inherit;font-size:.7rem;font-weight:700;letter-spacing:.1em;color:inherit;cursor:pointer;',
    'background:none;border:0;border-radius:999px;text-align:left}',
    '.rfx-resume__g{display:grid;place-items:center;flex:0 0 30px;width:30px;height:30px;border-radius:50%;color:#0a0a0f;font-size:.9rem;',
    'background:radial-gradient(circle at 30% 25%,#fff3c4,#e6c457 45%,#a67f14);box-shadow:0 0 12px rgba(201,162,39,.6)}',
    '.rfx-resume__p{color:#c9a227;font-weight:600}',
    '.rfx-resume__x{display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;padding:0;font:inherit;font-size:1.1rem;line-height:1;color:#a09eae;cursor:pointer;',
    'background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:50%}',
    '.rfx-resume__x:hover{color:#fff;background:rgba(201,162,39,.25)}',

    '@media (max-width:767px),(pointer:coarse){.rfx-resume{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(14,12,18,.94)}}',
    '@media (prefers-reduced-motion:reduce){.rfx-resume,.rfx-nav__b,.rfx-btn{transition-duration:.01ms!important}}',
    '@media print{.rfx-progress,.rfx-panel,.rfx-end,.rfx-resume{display:none!important}}'
  ].join('');

  var styleOn = false;
  function injectStyle() {
    if (styleOn) return;
    styleOn = true;
    var s = doc.createElement('style');
    s.id = 'rfx-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     СОСТОЯНИЕ
     ========================================================================== */
  var container = null;
  var ui = {};
  var geo = { top: 0, height: 1 };
  var words = 0;
  var scale = 1;
  var themeScroll = false;
  var raf = 0;
  var saveTimer = 0;
  var lastPct = -1;
  var resumeTimer = 0;
  var resumeRatio = 0;
  var resumeMode = '';
  var resumeTarget = '';
  var observers = [];

  /* ==========================================================================
     ПОИСК ТЕКСТА ГЛАВЫ
     ========================================================================== */
  function findContainer() {
    for (var i = 0; i < TEXT_SELECTORS.length; i++) {
      var list = doc.querySelectorAll(TEXT_SELECTORS[i]);
      for (var j = 0; j < list.length; j++) {
        var n = list[j];
        if (n.closest && n.closest('.rfx-panel, .rfx-end')) continue;
        if ((n.textContent || '').trim().length >= MIN_TEXT_LENGTH) {
          // для общих контейнеров (article / main) берём самый узкий с достаточным текстом
          return narrow(n);
        }
      }
    }
    return null;
  }

  function narrow(n) {
    var cur = n;
    var guard = 0;
    while (guard++ < 6) {
      var kids = Array.prototype.filter.call(cur.children, function (c) {
        return !/^(HEADER|NAV|SCRIPT|STYLE|ASIDE|FOOTER)$/.test(c.tagName) && (c.textContent || '').trim().length >= MIN_TEXT_LENGTH;
      });
      if (kids.length === 1 && kids[0] !== cur) cur = kids[0]; else break;
    }
    return cur;
  }

  /* ==========================================================================
     ИЗМЕРЕНИЯ, ПРОГРЕСС, ЗАКЛАДКА
     ========================================================================== */
  function measure() {
    if (!container) return;
    var r = container.getBoundingClientRect();
    geo.top = r.top + window.pageYOffset;
    geo.height = Math.max(1, r.height);
  }

  function countWords() {
    var text = (container.textContent || '').replace(/\s+/g, ' ').trim();
    words = text ? text.split(' ').length : 0;
  }

  function ratioAtReadLine() {
    return clamp((window.pageYOffset + READ_LINE - geo.top) / geo.height, 0, 1);
  }

  function progress() {
    return clamp((window.pageYOffset + window.innerHeight - geo.top) / geo.height, 0, 1);
  }

  function update() {
    raf = 0;
    if (!container) return;
    var p = progress();
    ui.bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var pct = Math.round(p * 100);
    if (pct !== lastPct) {
      lastPct = pct;
      ui.pct.textContent = t('read', { p: pct });
      ui.progress.setAttribute('aria-valuenow', String(pct));
    }
    // плашка «продолжить» скрывается, когда читатель сам прошёл дальше сохранённой точки
    if (resumeMode === 'same' && ui.resume.classList.contains('is-on') && ratioAtReadLine() >= resumeRatio - 0.01) hideResume();
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(savePosition, 450);
  }

  function schedule() {
    if (!raf) raf = window.requestAnimationFrame(update);
  }

  function savePosition() {
    if (!container || !curId) return;
    var r = ratioAtReadLine();
    var st = load(KEYS.store, { last: '', pos: {} });
    if (!st.pos) st.pos = {};
    if (r < 0.03 && !st.pos[curId]) return;          // ещё не читали — закладку не создаём
    var done = progress() >= 0.97;
    st.last = curId;
    st.pos[curId] = { r: done ? 1 : Math.round(r * 10000) / 10000, ts: Date.now() };
    save(KEYS.store, st);
  }

  /* ---------- плашка «продолжить с места остановки» ---------- */
  function headerOffset() {
    var h = doc.querySelector('.site-header, header');
    if (h) {
      var cs = window.getComputedStyle(h);
      if (cs.position === 'fixed' || cs.position === 'sticky') return Math.round(h.getBoundingClientRect().height) + 10;
    }
    return 14;
  }

  function showResume(mode, ratio, otherId) {
    resumeMode = mode;
    resumeRatio = ratio;
    resumeTarget = otherId || '';
    labels();
    ui.resume.style.setProperty('--rfx-top', headerOffset() + 'px');
    ui.resume.classList.add('is-on');
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(hideResume, 14000);
  }

  function hideResume() {
    window.clearTimeout(resumeTimer);
    ui.resume.classList.remove('is-on');
  }

  function scrollToRatio(r, smooth) {
    measure();
    var y = Math.max(0, geo.top + r * geo.height - READ_LINE);
    window.scrollTo({ top: y, behavior: smooth && !reduced() ? 'smooth' : 'auto' });
  }

  function onResumeClick() {
    if (resumeMode === 'other' && resumeTarget) {
      window.location.href = chapterUrl(resumeTarget) + '&resume=1';
      return;
    }
    scrollToRatio(resumeRatio, true);
    hideResume();
  }

  function setupResume() {
    var st = load(KEYS.store, { last: '', pos: {} });
    var pos = st.pos || {};
    var rec = pos[curId];
    var auto = /[?&]resume=1(&|$)/.test(location.search);
    if (rec && rec.r > 0.03 && rec.r < 0.96) {
      if (auto) { scrollToRatio(rec.r, false); return; }
      if (window.pageYOffset < 300) showResume('same', rec.r, '');
      return;
    }
    var last = st.last;
    if (last && last !== curId && pos[last] && pos[last].r > 0.03 && pos[last].r < 0.96 && window.pageYOffset < 300) {
      showResume('other', pos[last].r, last);
    }
  }

  /* ==========================================================================
     РАЗМЕР ШРИФТА И ТЕМА
     ========================================================================== */
  var baseP = 18;
  var baseC = 18;

  function measureFonts() {
    var had = container.classList.contains('rfx-fs');
    container.classList.remove('rfx-fs');            // измеряем исходный размер без нашего масштаба
    var p = container.querySelector('p');
    baseP = parseFloat(window.getComputedStyle(p || container).fontSize) || 18;
    baseC = parseFloat(window.getComputedStyle(container).fontSize) || 18;
    container.style.setProperty('--rfx-bp', baseP + 'px');
    container.style.setProperty('--rfx-bc', baseC + 'px');
    if (had) container.classList.add('rfx-fs');
  }

  function applyFont(keepPlace) {
    if (!container) return;
    var r = keepPlace ? ratioAtReadLine() : 0;
    container.style.setProperty('--rfx-s', String(scale));
    container.classList.toggle('rfx-fs', scale !== 1);
    ui.fsVal.textContent = Math.round(scale * 100) + '%';
    ui.fsMinus.disabled = scale <= FS_STEPS[0];
    ui.fsPlus.disabled = scale >= FS_STEPS[FS_STEPS.length - 1];
    if (keepPlace) {                                  // остаёмся на той же строке после смены размера
      window.requestAnimationFrame(function () {
        measure();
        window.scrollTo(0, Math.max(0, geo.top + r * geo.height - READ_LINE));
        schedule();
      });
    }
  }

  function changeFont(dir) {
    var i = FS_STEPS.indexOf(scale);
    if (i < 0) i = 2;
    var n = clamp(i + dir, 0, FS_STEPS.length - 1);
    if (n === i) return;
    scale = FS_STEPS[n];
    save(KEYS.fs, scale);
    applyFont(true);
  }

  function applyTheme() {
    if (!container) return;
    container.classList.toggle('rfx-scroll', themeScroll);
    ui.theme.setAttribute('aria-pressed', themeScroll ? 'true' : 'false');
  }

  /* ==========================================================================
     РАЗМЕТКА
     ========================================================================== */
  function makeNav() {
    var nav = el('nav', 'rfx-nav');
    nav.setAttribute('aria-label', t('nav'));

    if (model.prev) {
      var a = el('a', 'rfx-nav__b rfx-nav__b--prev');
      a.href = chapterUrl(model.prev.id);
      a.appendChild(el('b', null, t('prev')));
      var pt = trText(model.prev.title);
      a.appendChild(el('span', null, t('chapter') + ' ' + chapterNumber(model.prev) + (pt ? ' · ' + pt : '')));
      nav.appendChild(a);
    } else {
      nav.appendChild(el('span', 'rfx-nav__gap'));
    }

    if (model.next) {
      var b = el('a', 'rfx-nav__b rfx-nav__b--next');
      b.href = chapterUrl(model.next.id);
      b.appendChild(el('b', null, t('next')));
      var nt = trText(model.next.title);
      b.appendChild(el('span', null, t('chapter') + ' ' + chapterNumber(model.next) + (nt ? ' · ' + nt : '')));
      nav.appendChild(b);
    } else {
      var s = el('a', 'rfx-nav__b rfx-nav__b--next rfx-soon');
      s.href = socialUrl();
      if (/^https?:/i.test(s.href)) { s.target = '_blank'; s.rel = 'noopener noreferrer'; }
      s.appendChild(el('b', null, t('soon')));
      nav.appendChild(s);
    }
    return nav;
  }

  function build() {
    injectStyle();

    ui.progress = el('div', 'rfx-progress');
    ui.progress.setAttribute('role', 'progressbar');
    ui.progress.setAttribute('aria-valuemin', '0');
    ui.progress.setAttribute('aria-valuemax', '100');
    ui.bar = doc.createElement('i');
    ui.progress.appendChild(ui.bar);
    doc.body.appendChild(ui.progress);

    // панель над текстом: время чтения, процент, A− / A+, тема, навигация
    ui.panel = el('div', 'rfx-panel');
    ui.panel.setAttribute('role', 'region');
    var row = el('div', 'rfx-row');
    var meta = el('div', 'rfx-meta');
    ui.time = el('span', 'rfx-chip');
    ui.pct = el('span', 'rfx-chip rfx-chip--dim');
    meta.appendChild(ui.time);
    meta.appendChild(ui.pct);

    var tools = el('div', 'rfx-tools');
    ui.fsMinus = el('button', 'rfx-btn', 'A−');
    ui.fsMinus.type = 'button';
    ui.fsVal = el('span', 'rfx-fs-val');
    ui.fsPlus = el('button', 'rfx-btn', 'A+');
    ui.fsPlus.type = 'button';
    ui.theme = el('button', 'rfx-btn');
    ui.theme.type = 'button';
    ui.fsMinus.addEventListener('click', function () { changeFont(-1); });
    ui.fsPlus.addEventListener('click', function () { changeFont(1); });
    ui.theme.addEventListener('click', function () {
      themeScroll = !themeScroll;
      save(KEYS.theme, themeScroll ? 'scroll' : 'dark');
      applyTheme();
    });
    tools.appendChild(ui.fsMinus);
    tools.appendChild(ui.fsVal);
    tools.appendChild(ui.fsPlus);
    tools.appendChild(ui.theme);
    row.appendChild(meta);
    row.appendChild(tools);
    ui.panel.appendChild(row);
    ui.navTop = el('div');
    ui.panel.appendChild(ui.navTop);

    // навигация в конце главы
    ui.end = el('div', 'rfx-end');
    ui.navEnd = el('div');
    ui.toBook = el('a', 'rfx-end__book');
    ui.toBook.href = 'book.html';
    ui.end.appendChild(ui.navEnd);
    ui.end.appendChild(ui.toBook);

    // плашка «продолжить»
    ui.resume = el('div', 'rfx-resume');
    ui.resume.setAttribute('role', 'status');
    ui.resumeGo = el('button', 'rfx-resume__go');
    ui.resumeGo.type = 'button';
    var g = el('span', 'rfx-resume__g', '◈');
    g.setAttribute('aria-hidden', 'true');
    ui.resumeTxt = el('span', 'rfx-resume__t');
    ui.resumePct = el('span', 'rfx-resume__p');
    ui.resumeGo.appendChild(g);
    ui.resumeGo.appendChild(ui.resumeTxt);
    ui.resumeGo.appendChild(ui.resumePct);
    ui.resumeX = el('button', 'rfx-resume__x', '×');
    ui.resumeX.type = 'button';
    ui.resumeGo.addEventListener('click', onResumeClick);
    ui.resumeX.addEventListener('click', hideResume);
    ui.resume.appendChild(ui.resumeGo);
    ui.resume.appendChild(ui.resumeX);
    doc.body.appendChild(ui.resume);
  }

  function labels() {
    if (!ui.panel) return;
    ui.progress.setAttribute('aria-label', t('progress'));
    ui.panel.setAttribute('aria-label', t('panel'));
    var mins = Math.max(1, Math.ceil(words / (WPM[lang()] || WPM.ru)));
    ui.time.textContent = t('time', { n: mins });
    lastPct = -1;
    ui.pct.textContent = t('read', { p: Math.round(progress() * 100) });
    ui.fsMinus.setAttribute('aria-label', t('fsMinus'));
    ui.fsPlus.setAttribute('aria-label', t('fsPlus'));
    ui.theme.textContent = '◈ ' + t('themeLabel');
    ui.theme.setAttribute('aria-label', t('themeAria'));
    ui.toBook.textContent = t('toBook');
    ui.resumeX.setAttribute('aria-label', t('close'));

    ui.navTop.textContent = '';
    ui.navTop.appendChild(makeNav());
    ui.navEnd.textContent = '';
    ui.navEnd.appendChild(makeNav());

    if (resumeMode === 'same') {
      ui.resumeTxt.textContent = t('resume');
      ui.resumePct.textContent = Math.round(resumeRatio * 100) + '%';
    } else if (resumeMode === 'other') {
      var c = null;
      model.list.forEach(function (x) { if (x.id === resumeTarget) c = x; });
      var d = D();
      if (!c && d && Array.isArray(d.chapters)) d.chapters.forEach(function (x) { if (x.id === resumeTarget) c = x; });
      ui.resumeTxt.textContent = t('resumeOther', { n: c ? (chapterNumber(c) || '') : '' }).replace(/\s+$/, '');
      ui.resumePct.textContent = Math.round(resumeRatio * 100) + '%';
    }
  }

  /* ==========================================================================
     ПОДКЛЮЧЕНИЕ К СТРАНИЦЕ
     ========================================================================== */
  function attach(node) {
    var first = !container;
    container = node;
    container.classList.add('rfx-scope');
    if (ui.panel.parentNode !== container.parentNode || ui.panel.nextSibling !== container) {
      container.parentNode.insertBefore(ui.panel, container);
    }
    if (ui.end.previousSibling !== container) container.parentNode.insertBefore(ui.end, container.nextSibling);

    measureFonts();
    countWords();
    measure();
    applyFont(false);
    applyTheme();
    labels();
    update();
    if (first) setupResume();
    watch();
  }

  // следим за перерисовкой главы (смена языка, подгрузка текста) и размерами
  function watch() {
    observers.forEach(function (o) { o.disconnect(); });
    observers = [];
    var debounce = 0;
    function changed() {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(function () {
        if (!doc.documentElement.contains(container)) {            // контейнер заменили — ищем заново
          var n = findContainer();
          if (n) attach(n);
          return;
        }
        countWords();
        measure();
        labels();
        schedule();
      }, 160);
    }
    if (typeof window.MutationObserver === 'function') {
      var mo = new MutationObserver(changed);
      mo.observe(container, { childList: true, subtree: true, characterData: true });
      if (container.parentNode) mo.observe(container.parentNode, { childList: true });
      observers.push(mo);
    }
    if (typeof window.ResizeObserver === 'function') {
      var ro = new window.ResizeObserver(function () { measure(); schedule(); });
      ro.observe(container);
      observers.push(ro);
    }
  }

  function waitForText(cb) {
    var n = findContainer();
    if (n) { cb(n); return; }
    var done = false;
    var timer = 0;
    var mo = null;
    function finish(node) {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      if (mo) mo.disconnect();
      if (node) cb(node);
    }
    function probe() {
      var found = findContainer();
      if (found) finish(found);
    }
    if (typeof window.MutationObserver === 'function') {
      var deb = 0;
      mo = new MutationObserver(function () { window.clearTimeout(deb); deb = window.setTimeout(probe, 120); });
      mo.observe(doc.body, { childList: true, subtree: true });
    }
    timer = window.setTimeout(function () { finish(null); }, 12000);
    window.addEventListener('load', probe);
  }

  var started = false;
  function init() {
    if (started) return;
    started = true;
    readParams();
    buildModel();
    scale = load(KEYS.fs, 1);
    if (FS_STEPS.indexOf(scale) < 0) scale = 1;
    themeScroll = load(KEYS.theme, 'dark') === 'scroll';
    build();
    waitForText(function (node) { attach(node); });

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', function () { measure(); schedule(); });
    window.addEventListener('pagehide', savePosition);
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) savePosition(); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (container) { measure(); schedule(); } });
    window.addEventListener('load', function () { if (container) { measure(); schedule(); } });
  }

  // язык сайта изменился: пересчитываем время чтения и обновляем подписи
  function onLang() {
    if (!started) return;
    buildModel();
    if (container) { countWords(); measure(); }
    labels();
    schedule();
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (e.key === KEYS.lang) onLang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  window.GildspineReader = {
    version: '1.0.0',
    savePosition: savePosition,
    resume: function () { if (container) { var st = load(KEYS.store, { pos: {} }); var r = st.pos && st.pos[curId]; if (r) scrollToRatio(r.r, true); } }
  };
})();
