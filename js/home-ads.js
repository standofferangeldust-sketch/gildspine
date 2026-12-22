/* ==========================================================================
   GILDSPINE — Stay Gold
   js/home-ads.js  ·  «ПАРТНЁРЫ И РЕКЛАМНЫЕ СЛОТЫ» на главной странице

   • Блок рендерится в <div id="home-ads-root"></div>; если контейнера нет — создаётся
     секция перед футером.
   • Два симметричных раздела по 4 слота: 1 крупный VIP-слот сверху + 3 карточки в ряд.
     «ВЕСЬ МИР» открыт по умолчанию, «РОССИЯ» — по переключению вкладки.
   • Занятый слот: карточка рекламодателя, кнопка перехода, пометка AD / РЕКЛАМА;
     в РФ дополнительно — строка маркировки erid и данные рекламодателя.
   • Свободный слот: рамка «СВОБОДНЫЙ СЛОТ / AVAILABLE SLOT» и кнопка «ЗАБРОНИРОВАТЬ СЛОТ →»
     → partners.html?market=world&slot=vip#brief (или market=ru, slot=card).
   • Язык RU / EN — из localStorage («gildspine-lang» / «gildspine_lang» / «lang»).

   Подключение:  <script src="js/home-ads.js" defer></script>
   ========================================================================== */

/* ==========================================================================
   ★★★ НАСТРОЙКИ: HOME_ADS_CONFIG — МЕНЯЙТЕ ЗДЕСЬ ★★★

   bookingUrl — страница с брифом-калькулятором.

   world — раздел «ВЕСЬ МИР» (открыт по умолчанию), БЕЗ erid и ИНН.
   ru    — раздел «РОССИЯ» (по переключению), с erid и advertiser.

   Слоты: tariffId 'vip' — крупный слот сверху, 'card' — карточка в ряду снизу.
   Чтобы занять слот: isFree: false и заполните поля:
     titleRu / titleEn, descRu / descEn — заголовок и описание;
     image — путь к обложке 16:9 (например 'assets/images/ads/brand.jpg');
     url   — адрес перехода (https://…);
     erid, advertiser — только в разделе ru: токен маркировки и ИНН / данные рекламодателя.
   Пример занятого слота в РФ:
     { slotId: 'ru-card-1', tariffId: 'card', isFree: false,
       titleRu: 'Название', titleEn: 'Name', descRu: 'Короткое описание.', descEn: 'A short description.',
       image: 'assets/images/ads/brand.jpg', url: 'https://example.com',
       erid: '2VtzqwP3xxx', advertiser: 'ООО «Пример», ИНН 7700000000' }
   ========================================================================== */
var HOME_ADS_CONFIG = {

  bookingUrl: 'partners.html',

  /* ----- ВЕСЬ МИР (по умолчанию) ----- */
  world: [
    { slotId: 'world-vip', tariffId: 'vip', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '' },
    { slotId: 'world-card-1', tariffId: 'card', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '' },
    { slotId: 'world-card-2', tariffId: 'card', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '' },
    { slotId: 'world-card-3', tariffId: 'card', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '' }
  ],

  /* ----- РОССИЯ (по переключению) ----- */
  ru: [
    { slotId: 'ru-vip', tariffId: 'vip', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '', erid: '', advertiser: '' },
    { slotId: 'ru-card-1', tariffId: 'card', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '', erid: '', advertiser: '' },
    { slotId: 'ru-card-2', tariffId: 'card', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '', erid: '', advertiser: '' },
    { slotId: 'ru-card-3', tariffId: 'card', isFree: true, titleRu: '', titleEn: '', descRu: '', descEn: '', image: '', url: '', erid: '', advertiser: '' }
  ]
};

(function () {
  'use strict';

  if (window.GildspineHomeAds) return;

  var doc = document;
  var html = doc.documentElement;
  var CFG = HOME_ADS_CONFIG;
  var LANG_KEYS = ['gildspine-lang', 'gildspine_lang', 'lang'];
  var ROOT_ID = 'home-ads-root';

  /* ==========================================================================
     ТЕКСТЫ (RU / EN)
     ========================================================================== */
  var TXT = {
    ru: {
      eyebrow: 'РЕКЛАМА И ПАРТНЁРСТВО', title: 'ПАРТНЁРЫ И РЕКЛАМНЫЕ СЛОТЫ',
      tabWorld: '🌐 ВЕСЬ МИР (WORLD)', tabRu: '🇷🇺 РОССИЯ (РФ)', tabs: 'Раздел рекламных слотов',
      free: 'СВОБОДНЫЙ СЛОТ / AVAILABLE SLOT', freeText: 'Здесь может быть ваш проект. Выберите срок в брифе — и слот ваш.',
      book: 'ЗАБРОНИРОВАТЬ СЛОТ →', open: 'ПЕРЕЙТИ →',
      adWorld: 'AD', adRu: 'РЕКЛАМА', advertiser: 'Рекламодатель', missing: 'не указан',
      vip: 'VIP-СЛОТ', card: 'КАРТОЧКА', all: 'ВСЕ ТАРИФЫ И БРИФ →'
    },
    en: {
      eyebrow: 'ADVERTISING & PARTNERSHIP', title: 'PARTNERS & AD SLOTS',
      tabWorld: '🌐 WORLD', tabRu: '🇷🇺 RUSSIA (RF)', tabs: 'Ad slot section',
      free: 'AVAILABLE SLOT / СВОБОДНЫЙ СЛОТ', freeText: 'Your project could be here. Pick a term in the brief — and the slot is yours.',
      book: 'BOOK THIS SLOT →', open: 'OPEN →',
      adWorld: 'AD', adRu: 'ADVERTISEMENT', advertiser: 'Advertiser', missing: 'not specified',
      vip: 'VIP SLOT', card: 'CARD', all: 'ALL RATES & THE BRIEF →'
    }
  };

  function lang() {
    for (var i = 0; i < LANG_KEYS.length; i++) {
      try {
        var v = window.localStorage.getItem(LANG_KEYS[i]);
        if (v === 'ru' || v === 'en') return v;
      } catch (e) { /* localStorage недоступен */ }
    }
    return (html.getAttribute('lang') || '').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ru';
  }

  function t(k) { var p = TXT[lang()] || TXT.ru; return p[k] !== undefined ? p[k] : k; }
  function pick(o, ru, en) { return lang() === 'en' ? (o[en] || o[ru] || '') : (o[ru] || o[en] || ''); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  }

  function pageKey() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return f.replace(/\.html?$/, '') || 'index';
  }

  // ссылка на бриф: рынок и тариф передаются в адресе
  function bookingHref(market, tariffId) {
    var base = CFG.bookingUrl || 'partners.html';
    return base + '?market=' + encodeURIComponent(market) + '&slot=' + encodeURIComponent(tariffId || 'card') + '#brief';
  }

  /* ==========================================================================
     СТИЛИ: родной стиль сайта; всё привязано к #home-ads-root,
     чтобы глобальные правила (luxe-override.css) не ломали оформление
     ========================================================================== */
  var CSS = [
    "#home-ads-root,#home-ads-root *{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important}",
    '#home-ads-root{display:block;width:100%;padding:clamp(2.4rem,6vw,4.5rem) 0;color:#d9cfa8}',
    '#home-ads-root *{box-sizing:border-box}',
    '#home-ads-root .ha-in{width:100%;max-width:1240px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '#home-ads-root .ha-head{text-align:center;margin-bottom:1.5rem}',
    '#home-ads-root .ha-eyebrow{margin:0 0 .6rem;font-size:.7rem;font-weight:500;letter-spacing:.3em;color:#a45ee0}',
    "#home-ads-root .ha-title{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:clamp(1.4rem,1rem + 2vw,2.3rem);font-weight:700;letter-spacing:.14em;line-height:1.25;color:#e9e6df}",

    /* вкладки разделов */
    '#home-ads-root .ha-tabs{display:flex;flex-wrap:wrap;justify-content:center;gap:.6rem;margin:1.4rem 0 0}',
    '#home-ads-root .ha-tab{min-height:44px;padding:0 1.2rem;font-size:.74rem;font-weight:800;letter-spacing:.06em;color:#c9a227!important;cursor:pointer;',
    'background:rgba(10,10,15,.85)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important;',
    'transition:background .25s,color .25s,border-color .25s;-webkit-tap-highlight-color:transparent}',
    '#home-ads-root .ha-tab:hover{border-color:#e6c457!important;color:#fff0b8!important}',
    '#home-ads-root .ha-tab[aria-selected="true"]{color:#0a0a0f!important;border-color:#fff0b8!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important}',
    '#home-ads-root .ha-tab:focus-visible,#home-ads-root .ha-go:focus-visible,#home-ads-root .ha-all:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',

    /* сетка: VIP сверху, три карточки в ряд снизу */
    '#home-ads-root .ha-stack{display:grid;gap:1rem}',
    '#home-ads-root .ha-row{display:grid;gap:1rem;grid-template-columns:1fr}',
    '@media (min-width:760px){#home-ads-root .ha-row{grid-template-columns:repeat(3,minmax(0,1fr))}}',

    /* плитка слота (рамка как у тарифов подписки) */
    '#home-ads-root .ha-tile{position:relative;display:flex;flex-direction:column;gap:.9rem;padding:1rem;min-width:0;',
    'background:linear-gradient(160deg,rgba(201,162,39,.07),#0e0d14 55%)!important;border:1px solid rgba(201,162,39,.38)!important;border-radius:6px!important;box-shadow:none!important;transition:border-color .3s}',
    '@media (hover:hover){#home-ads-root .ha-tile:hover{border-color:#e6c457!important}}',
    '#home-ads-root .ha-tile.is-vip{border-color:rgba(255,215,0,.55)!important;box-shadow:0 0 28px rgba(255,215,0,.1)!important}',
    '@media (min-width:860px){#home-ads-root .ha-tile.is-vip{flex-direction:row;align-items:center;gap:1.4rem;padding:1.2rem}#home-ads-root .ha-tile.is-vip .ha-pic{flex:1.15 1 0}#home-ads-root .ha-tile.is-vip .ha-body{flex:1 1 0}}',
    '#home-ads-root .ha-tile.is-free{border-style:dashed!important;background:rgba(14,13,20,.7)!important}',

    '#home-ads-root .ha-pic{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border:1px solid rgba(201,162,39,.4);border-radius:4px;background:#0a0a0f;flex-shrink:0}',
    '#home-ads-root .ha-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '#home-ads-root .ha-ph{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:.4rem;padding:.5rem;text-align:center;color:#c9a227;',
    'background:radial-gradient(70% 90% at 50% 0%,rgba(201,162,39,.12),transparent 70%),radial-gradient(60% 80% at 90% 100%,rgba(139,0,0,.22),transparent 70%),#0a0a0f}',
    '#home-ads-root .ha-ph i{position:absolute;width:18px;height:18px;border:3px solid #c9a227}',
    '#home-ads-root .ha-ph i:nth-child(1){left:9px;top:9px;border-right:0;border-bottom:0}',
    '#home-ads-root .ha-ph i:nth-child(2){right:9px;top:9px;border-left:0;border-bottom:0}',
    '#home-ads-root .ha-ph i:nth-child(3){left:9px;bottom:9px;border-right:0;border-top:0}',
    '#home-ads-root .ha-ph i:nth-child(4){right:9px;bottom:9px;border-left:0;border-top:0}',
    '#home-ads-root .ha-ph b{font-size:.78rem;letter-spacing:.16em}',
    '#home-ads-root .ha-ph span{font-size:.58rem;letter-spacing:.22em;color:#8d8670}',

    '#home-ads-root .ha-body{display:flex;flex-direction:column;gap:.7rem;min-width:0;flex:1 1 auto}',
    '#home-ads-root .ha-tier{align-self:flex-start;padding:.18rem .65rem;font-size:.58rem;font-weight:800;letter-spacing:.2em;color:#c9a227;border:1px solid rgba(201,162,39,.55);border-radius:2px}',
    '#home-ads-root .ha-tile.is-vip .ha-tier{color:#0a0a0f;border-color:#ffd700;background:linear-gradient(135deg,#fff6d6,#ffd700)}',
    "#home-ads-root .ha-name{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:clamp(1rem,.9rem + .6vw,1.35rem);font-weight:700;letter-spacing:.05em;line-height:1.3;color:#f1ece0;overflow-wrap:anywhere}",
    '#home-ads-root .ha-desc{margin:0!important;max-width:none!important;font-size:.78rem;line-height:1.65;color:#a09eae}',
    '#home-ads-root .ha-mark{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem .7rem;font-size:.62rem;letter-spacing:.04em;color:#8d8670}',
    '#home-ads-root .ha-ad{padding:.1rem .5rem;font-size:.58rem;font-weight:800;letter-spacing:.14em;color:#0a0a0f;border-radius:2px;background:#c9a227}',
    '#home-ads-root .ha-erid{color:#e6c457}#home-ads-root .ha-erid.is-miss{color:#ff6a6a}',

    '#home-ads-root .ha-go{align-self:flex-start;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.55rem 1.1rem;margin-top:auto;font-size:.7rem;font-weight:800;letter-spacing:.1em;line-height:1.3;text-align:center;text-decoration:none;',
    'color:#0a0a0f!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important;border:1px solid #fff0b8!important;border-radius:3px!important;box-shadow:none!important;transition:transform .25s,box-shadow .3s}',
    '@media (hover:hover){#home-ads-root .ha-go:hover{transform:translateY(-2px);box-shadow:0 0 22px rgba(201,162,39,.5)!important}}',
    '#home-ads-root .ha-go:active{transform:scale(.98)}',
    '#home-ads-root .ha-go--ghost{color:#e6c457!important;background:rgba(10,10,15,.85)!important;border-color:rgba(201,162,39,.55)!important}',
    '#home-ads-root .ha-go--ghost:hover{border-color:#ffd700!important;color:#fff!important;box-shadow:none!important}',

    '#home-ads-root .ha-foot{margin-top:1.4rem;text-align:center}',
    '#home-ads-root .ha-all{display:inline-block;padding:.4rem 0;font-size:.72rem;font-weight:700;letter-spacing:.16em;text-decoration:none;color:#c9a227!important;border-bottom:1px solid rgba(201,162,39,.5)}',
    '#home-ads-root .ha-all:hover{color:#ffd700!important;border-bottom-color:#ffd700}',

    '@media (prefers-reduced-motion:reduce){#home-ads-root *{transition-duration:.01ms!important}}',
    '@media print{#home-ads-root{display:none!important}}'
  ].join('');

  function injectStyle() {
    if (doc.getElementById('ha-style')) return;
    var s = doc.createElement('style');
    s.id = 'ha-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ОТРИСОВКА
     ========================================================================== */
  var market = 'world';                      // ВЕСЬ МИР открыт сразу при входе на сайт
  var root = null;

  function placeholder(title, sub) {
    var box = el('div', 'ha-ph');
    for (var i = 0; i < 4; i++) box.appendChild(doc.createElement('i'));
    box.appendChild(el('b', null, title));
    if (sub) box.appendChild(el('span', null, sub));
    return box;
  }

  function picture(slot) {
    var wrap = el('div', 'ha-pic');
    if (slot.isFree) { wrap.appendChild(placeholder('GILDSPINE', 'AVAILABLE SLOT')); return wrap; }
    wrap.appendChild(placeholder(pick(slot, 'titleRu', 'titleEn') || 'GILDSPINE', 'AD'));
    if (slot.image) {
      var img = new Image();
      img.alt = pick(slot, 'titleRu', 'titleEn');
      img.decoding = 'async';
      img.loading = 'lazy';
      img.onload = function () { wrap.textContent = ''; wrap.appendChild(img); };
      img.onerror = function () { /* остаётся заглушка */ };
      img.src = slot.image;
    }
    return wrap;
  }

  // маркировка: в РФ — «РЕКЛАМА», erid и рекламодатель; в мире — только «AD»
  function mark(slot) {
    var box = el('div', 'ha-mark');
    if (market === 'ru') {
      box.appendChild(el('span', 'ha-ad', t('adRu')));
      box.appendChild(el('span', 'ha-erid' + (slot.erid ? '' : ' is-miss'), 'erid: ' + (slot.erid || t('missing'))));
      box.appendChild(el('span', null, t('advertiser') + ': ' + (slot.advertiser || '—')));
    } else {
      box.appendChild(el('span', 'ha-ad', t('adWorld')));
    }
    return box;
  }

  function tile(slot) {
    var isVip = slot.tariffId === 'vip';
    var c = el('article', 'ha-tile' + (isVip ? ' is-vip' : '') + (slot.isFree ? ' is-free' : ''));
    c.appendChild(picture(slot));

    var body = el('div', 'ha-body');
    body.appendChild(el('span', 'ha-tier', isVip ? t('vip') : t('card')));

    if (slot.isFree) {
      body.appendChild(el('h3', 'ha-name', t('free')));
      body.appendChild(el('p', 'ha-desc', t('freeText')));
      var book = el('a', 'ha-go', t('book'));
      book.href = bookingHref(market, slot.tariffId);            // рынок и тариф уходят в адрес брифа
      body.appendChild(book);
    } else {
      body.appendChild(el('h3', 'ha-name', pick(slot, 'titleRu', 'titleEn')));
      var d = pick(slot, 'descRu', 'descEn');
      if (d) body.appendChild(el('p', 'ha-desc', d));
      body.appendChild(mark(slot));
      var url = safeUrl(slot.url);
      if (url) {
        var go = el('a', 'ha-go', t('open'));
        go.href = url;
        go.target = '_blank';
        go.rel = 'sponsored noopener noreferrer';
        body.appendChild(go);
      }
    }
    c.appendChild(body);
    return c;
  }

  function slotsOf(m) { return Array.isArray(CFG[m]) ? CFG[m] : []; }

  function render() {
    if (!root) return;
    root.textContent = '';
    root.setAttribute('aria-label', t('title'));

    var inner = el('div', 'ha-in');

    var head = el('header', 'ha-head');
    head.appendChild(el('p', 'ha-eyebrow', t('eyebrow')));
    head.appendChild(el('h2', 'ha-title', t('title')));

    var tabs = el('div', 'ha-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', t('tabs'));
    [['world', t('tabWorld')], ['ru', t('tabRu')]].forEach(function (m) {
      var b = el('button', 'ha-tab', m[1]);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', market === m[0] ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (market === m[0]) return;
        market = m[0];
        render();
      });
      tabs.appendChild(b);
    });
    head.appendChild(tabs);
    inner.appendChild(head);

    var slots = slotsOf(market);
    var vip = slots.filter(function (s) { return s.tariffId === 'vip'; });
    var rest = slots.filter(function (s) { return s.tariffId !== 'vip'; });

    var stack = el('div', 'ha-stack');
    vip.forEach(function (s) { stack.appendChild(tile(s)); });
    if (rest.length) {
      var row = el('div', 'ha-row');
      rest.forEach(function (s) { row.appendChild(tile(s)); });
      stack.appendChild(row);
    }
    inner.appendChild(stack);

    var foot = el('div', 'ha-foot');
    var all = el('a', 'ha-all', t('all'));
    all.href = (CFG.bookingUrl || 'partners.html') + '?market=' + market;
    foot.appendChild(all);
    inner.appendChild(foot);

    root.appendChild(inner);
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ И ЗАПУСК
     ========================================================================== */
  var started = false;
  function init() {
    if (started) return;
    root = doc.getElementById(ROOT_ID);
    if (!root) {
      if (pageKey() !== 'index') return;                          // автоматически — только на главной
      root = doc.createElement('section');
      root.id = ROOT_ID;
      var footer = doc.querySelector('.site-footer, footer');
      if (footer && footer.parentNode) footer.parentNode.insertBefore(root, footer);   // перед футером
      else (doc.querySelector('main') || doc.body).appendChild(root);
    }
    started = true;
    injectStyle();
    render();
  }

  // язык изменился: подписи и тексты слотов перерисовываются, выбранный раздел сохраняется
  function onLang() { if (started) render(); }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (LANG_KEYS.indexOf(e.key) !== -1) onLang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  window.GildspineHomeAds = {
    version: '1.0.0',
    config: CFG,
    setMarket: function (m) { market = m === 'ru' ? 'ru' : 'world'; if (started) render(); }
  };
   var adsEyebrowCenter = document.createElement('style');
adsEyebrowCenter.textContent = '#home-ads-root [class*="eyebrow"], #home-ads-root [class*="kicker"], #home-ads-root [class*="tag"], #home-ads-root header > span:first-child, #home-ads-root > div > div:first-child > span:first-child { display: block !important; width: 100% !important; text-align: center !important; margin: 0 auto 8px !important; }';
document.head.appendChild(adsEyebrowCenter);
})();
