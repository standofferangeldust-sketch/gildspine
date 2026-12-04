/* ==========================================================================
   GILDSPINE — Stay Gold
   js/donate-vault.js  ·  «Хранилище»: витрина крипто-монет с QR-кодами (donate.html)

   Прячет длинные адреса кошельков и заменяет старый блок на сетку карточек-монет
   (3 в ряд на ПК, 2 на телефоне). На карточке — только эмблема монеты, её название
   и сеть. По клику открывается окно с QR-кодом, полным адресом и кнопкой
   «СКОПИРОВАТЬ АДРЕС / COPY ADDRESS». Язык RU / EN — из localStorage.

   Подключение (на donate.html):  <script src="js/donate-vault.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineDonateVault) return;

  /* ==========================================================================
     ★★★ НАСТРОЙКИ: CRYPTO_VAULT — МЕНЯЙТЕ ЗДЕСЬ ★★★

     Для каждой монеты:
       id       — уникальное имя (латиницей, без пробелов);
       name     — название монеты на карточке (USDT, TON, Bitcoin …);
       network  — сеть (TRC20, TON Network, BTC, ERC20, SOL …);
       address  — ВАШ АДРЕС КОШЕЛЬКА (замените заглушку на настоящий адрес);
       qrImage  — путь к картинке QR-кода, например 'assets/images/qr/usdt.png'.
                  Пока файла нет, окно покажет стильную рамку-заглушку «QR СКОРО»;
       emblem   — эмблема: 'usdt' | 'ton' | 'btc' | 'eth' | 'sol' (встроенные золотые
                  монеты) либо ваша собственная SVG-строка '<svg …>…</svg>',
                  либо любое другое слово — тогда монета рисуется с символом symbol;
       symbol   — (необязательно) символ для своей монеты, например 'Ł' или '◈'.

     Чтобы ДОБАВИТЬ СВОЮ МОНЕТУ — скопируйте любой блок { … }, поменяйте поля
     и поставьте запятую между блоками.
     ========================================================================== */
  var WALLET_PLACEHOLDER = 'ВСТАВЬТЕ_ВАШ_АДРЕС_КОШЕЛЬКА';

  var CRYPTO_VAULT = [
    { id: 'usdt', name: 'USDT', network: 'TRC20', address: WALLET_PLACEHOLDER, qrImage: 'assets/images/qr/usdt.png', emblem: 'usdt' },
    { id: 'ton', name: 'TON', network: 'TON Network', address: WALLET_PLACEHOLDER, qrImage: 'assets/images/qr/ton.png', emblem: 'ton' },
    { id: 'btc', name: 'Bitcoin', network: 'BTC', address: WALLET_PLACEHOLDER, qrImage: 'assets/images/qr/btc.png', emblem: 'btc' },
    { id: 'eth', name: 'Ethereum', network: 'ERC20', address: WALLET_PLACEHOLDER, qrImage: 'assets/images/qr/eth.png', emblem: 'eth' },
    { id: 'sol', name: 'Solana', network: 'SOL', address: WALLET_PLACEHOLDER, qrImage: 'assets/images/qr/sol.png', emblem: 'sol' }
  ];

  // Где искать СТАРЫЙ блок со списком кошельков (он будет скрыт, витрина встанет перед ним).
  // Если на вашей странице блок называется иначе — добавьте его селектор первым в список.
  var OLD_BLOCK_SELECTORS = [
    '#crypto-list', '#crypto-wallets', '#crypto', '.crypto-list', '.crypto-wallets', '.crypto-grid', '#crypto-grid',
    '.crypto', '#wallets', '.wallets', '[data-crypto]', '.donate__crypto'
  ];

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';

  /* ==========================================================================
     ТЕКСТЫ (RU / EN)
     ========================================================================== */
  var T = {
    ru: {
      title: 'КРИПТОВАЛЮТА', caption: 'Нажмите на монету — откроются QR-код и адрес кошелька.',
      card: '{coin} · {net}: показать QR-код и адрес', close: 'Закрыть', addr: 'АДРЕС КОШЕЛЬКА',
      copy: 'СКОПИРОВАТЬ АДРЕС', copied: '✓ СКОПИРОВАНО', copyFail: 'ВЫДЕЛЕНО — СКОПИРУЙТЕ ВРУЧНУЮ',
      warn: 'Отправляйте только {coin} в сети {net}. Иначе средства будут потеряны.',
      qrAlt: 'QR-код кошелька {coin} ({net})', qrSoon: 'QR СКОРО', dialog: 'Кошелёк {coin}'
    },
    en: {
      title: 'CRYPTO', caption: 'Tap a coin to see the QR code and the wallet address.',
      card: '{coin} · {net}: show the QR code and address', close: 'Close', addr: 'WALLET ADDRESS',
      copy: 'COPY ADDRESS', copied: '✓ COPIED', copyFail: 'SELECTED — COPY IT MANUALLY',
      warn: 'Send only {coin} on the {net} network. Otherwise the funds will be lost.',
      qrAlt: 'QR code of the {coin} ({net}) wallet', qrSoon: 'QR SOON', dialog: '{coin} wallet'
    }
  };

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

  function t(key, coin) {
    var s = (T[lang()] || T.ru)[key] || key;
    if (coin) s = s.replace('{coin}', coin.name).replace('{net}', coin.network);
    return s;
  }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function pageKey() {
    var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return file.replace(/\.html?$/, '') || 'index';
  }

  /* ==========================================================================
     ЭМБЛЕМЫ: золотые коллекционные монеты (SVG)
     ========================================================================== */
  var svgUid = 0;

  // фирменные символы валют; рисуются в центре монеты (координаты −45…45)
  var GLYPHS = {
    usdt: '<path d="M-31,-38 H31 V-25 H-31Z"/><path d="M-8,-25 H8 V42 H-8Z"/>' +
      '<ellipse cx="0" cy="-3" rx="30" ry="9" fill="none" stroke="currentColor" stroke-width="6"/>',
    ton: '<path d="M-31,-27 H31 L3,36 Q0,41 -3,36Z" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/>' +
      '<path d="M0,-24 V34" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
    btc: '<path d="M-18,-32 V32 M-18,-32 H4 C22,-32 22,-2 4,-2 H-18 M4,-2 H8 C28,-2 28,32 8,32 H-18" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M-8,-43 V-33 M6,-43 V-33 M-8,33 V43 M6,33 V43" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
    eth: '<path d="M0,-44 L-25,2 L0,15 L25,2Z"/><path d="M0,23 L-25,7 L0,44 L25,7Z"/>',
    sol: '<path d="M-24,-32 H35 L26,-19 H-33Z"/><path d="M-33,-6 H26 L35,7 H-24Z"/><path d="M-24,20 H35 L26,33 H-33Z"/>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function coinSvg(coin) {
    var e = coin.emblem;
    if (typeof e === 'string' && /^\s*<svg/i.test(e)) return e;           // своя SVG-эмблема

    var u = 'dv' + (++svgUid);
    var ticks = '';
    for (var i = 0; i < 60; i++) {
      ticks += '<line x1="100" y1="5" x2="100" y2="' + (i % 5 === 0 ? 15 : 11) + '" transform="rotate(' + (i * 6) + ' 100 100)"/>';
    }
    var glyph = GLYPHS[e];
    if (!glyph) {                                                              // монета без готового символа
      var sym = esc(coin.symbol || String(coin.name || '?').charAt(0).toUpperCase());
      glyph = '<text x="0" y="22" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="64" stroke="none">' + sym + '</text>';
    }

    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<linearGradient id="' + u + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".3" stop-color="#e6c457"/><stop offset=".62" stop-color="#c9a227"/><stop offset="1" stop-color="#6e540d"/></linearGradient>' +
      '<linearGradient id="' + u + 'b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff0b8"/><stop offset=".4" stop-color="#d9b53a"/><stop offset="1" stop-color="#7a5f10"/></linearGradient>' +
      '<radialGradient id="' + u + 'c" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f6dd86"/><stop offset=".6" stop-color="#b8921f"/><stop offset="1" stop-color="#6a500c"/></radialGradient>' +
      '</defs>' +
      '<circle cx="100" cy="100" r="97" fill="url(#' + u + 'a)"/>' +                    // внешний обод
      '<circle cx="100" cy="100" r="97" fill="none" stroke="#5a430a" stroke-width="2"/>' +
      '<g stroke="rgba(70,48,6,.55)" stroke-width="1.6">' + ticks + '</g>' +             // рифлёный гурт
      '<circle cx="100" cy="100" r="80" fill="url(#' + u + 'b)" stroke="#fff0b8" stroke-width="1.5"/>' +
      '<circle cx="100" cy="100" r="72" fill="url(#' + u + 'c)" stroke="#6e540d" stroke-width="1.5"/>' +
      '<circle cx="100" cy="100" r="66" fill="none" stroke="rgba(255,240,184,.55)" stroke-width="1.2" stroke-dasharray="2 5"/>' +
      '<g transform="translate(100 100) scale(1.12)">' +
      '<g fill="#fff0b8" color="#fff0b8" stroke="none" opacity=".6" transform="translate(1.4 1.6)">' + glyph + '</g>' +   // рельеф: блик
      '<g fill="#2a1d05" color="#2a1d05" stroke="none">' + glyph + '</g>' +                                           // сам символ
      '</g>' +
      '<path d="M26,72 A80,80 0 0 1 98,21" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="154" cy="152" r="2.4" fill="#fff0b8" opacity=".8"/><circle cx="46" cy="150" r="1.6" fill="#fff0b8" opacity=".6"/>' +
      '</svg>';
  }

  /* ==========================================================================
     СТИЛИ (лёгкие: на телефонах без blur и без постоянных анимаций)
     ========================================================================== */
  var CSS = [
    ".dv{width:100%;margin:1.2rem 0;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8}",
    '.dv *{box-sizing:border-box}',
    ".dv__title{margin:0 0 .5rem;text-align:center;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.1rem,.9rem + 1vw,1.6rem);font-weight:700;letter-spacing:.2em;color:#e9e6df;text-shadow:0 0 22px rgba(201,162,39,.35)}",
    '.dv__cap{margin:0 0 1.4rem;text-align:center;font-size:.74rem;line-height:1.6;letter-spacing:.05em;color:#8d8670}',

    /* сетка: 3 в ряд на ПК, 2 на телефоне; неполный ряд — по центру */
    '.dv__grid{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(.7rem,2vw,1.2rem)}',
    '.dv-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:.85rem;flex:0 0 calc((100% - 2 * clamp(.7rem,2vw,1.2rem)) / 3);min-width:0;',
    'padding:clamp(1rem,3vw,1.7rem) .6rem clamp(.9rem,2.5vw,1.4rem);font:inherit;color:inherit;text-align:center;cursor:pointer;',
    'background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.015) 42%,rgba(201,162,39,.06)),rgba(14,13,20,.92);',
    'border:1px solid rgba(201,162,39,.24);border-radius:20px;box-shadow:0 10px 28px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12);',
    'transition:border-color .3s,box-shadow .35s,transform .3s;-webkit-tap-highlight-color:transparent}',
    '@media (max-width:767px){.dv-card{flex-basis:calc((100% - clamp(.7rem,2vw,1.2rem)) / 2)}}',
    '.dv-card:active{transform:scale(.97)}',
    '.dv-card:focus-visible,.dv-copy:focus-visible,.dv-x:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '@media (hover:hover){.dv-card:hover{border-color:#e6c457;box-shadow:0 12px 34px rgba(0,0,0,.5),0 0 0 1px rgba(230,196,87,.7),0 0 30px rgba(201,162,39,.35),inset 0 1px 0 rgba(255,255,255,.18)}',
    '.dv-card:hover .dv-coin{transform:scale(1.06) rotate(-4deg)}.dv-card:hover .dv-coin::after{border-color:rgba(255,236,170,.9)}}',
    '.dv-card:focus-visible{border-color:#e6c457;box-shadow:0 0 0 1px rgba(230,196,87,.7),0 0 28px rgba(201,162,39,.35)}',

    /* медальон с монетой */
    '.dv-coin{position:relative;width:clamp(84px,24vw,128px);aspect-ratio:1;border-radius:50%;flex:0 0 auto;will-change:transform;',
    'box-shadow:0 0 30px rgba(201,162,39,.35),0 8px 18px rgba(0,0,0,.5);transition:transform .45s cubic-bezier(.34,1.56,.64,1)}',
    '.dv-coin::after{content:"";position:absolute;inset:-7px;border-radius:50%;border:1px solid rgba(201,162,39,.4);pointer-events:none;transition:border-color .3s}',
    '.dv-coin svg{display:block;width:100%;height:100%}',
    '.dv-name{max-width:100%;font-size:clamp(.95rem,.8rem + .9vw,1.35rem);font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#f1e6bb;text-shadow:0 0 16px rgba(201,162,39,.4);overflow-wrap:anywhere}',
    '.dv-net{margin-top:-.4rem;font-size:.64rem;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:#8d8670}',

    /* модальное окно: без blur, только opacity / transform */
    'html.dv-lock,html.dv-lock body{overflow:hidden}',
    ".dv-modal{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100060;display:flex;align-items:center;justify-content:center;padding:12px;",
    "background:rgba(6,5,10,.88);font-family:'JetBrains Mono',ui-monospace,monospace;opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}",
    '.dv-modal.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.dv-win{position:relative;width:min(420px,100%);max-height:100%;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:1.4rem 1.2rem 1.3rem;',
    'display:flex;flex-direction:column;align-items:center;gap:1rem;text-align:center;border-radius:22px;color:#d9cfa8;will-change:transform,opacity;',
    'background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.015) 40%,rgba(139,0,0,.1)),#0e0d14;border:1px solid rgba(201,162,39,.5);',
    'box-shadow:0 22px 60px rgba(0,0,0,.65),0 0 40px rgba(201,162,39,.18),inset 0 1px 0 rgba(255,255,255,.14);',
    'transform:translate3d(0,16px,0) scale(.96);transition:transform .35s cubic-bezier(.22,1,.36,1)}',
    '.dv-modal.is-open .dv-win{transform:none}',
    '.dv-x{position:absolute;top:.6rem;right:.6rem;display:grid;place-items:center;width:40px;height:40px;padding:0;font:inherit;font-size:1.3rem;line-height:1;color:#c9a227;cursor:pointer;',
    'background:rgba(255,255,255,.05);border:1px solid rgba(201,162,39,.4);border-radius:50%;transition:color .2s,border-color .2s}',
    '.dv-x:hover{color:#fff;border-color:#c9a227}',
    '.dv-head{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding-top:.3rem}',
    '.dv-head .dv-coin{width:78px}',
    '.dv-head .dv-name{font-size:1.25rem}',
    '.dv-head .dv-net{margin-top:0}',

    /* золотая рамка QR */
    '.dv-qrframe{position:relative;width:min(240px,70vw);aspect-ratio:1;padding:7px;border-radius:18px;',
    'background:linear-gradient(135deg,#fff0b8,#c9a227 45%,#7a5f10 70%,#e6c457);box-shadow:0 0 28px rgba(201,162,39,.35)}',
    '.dv-qrbox{width:100%;height:100%;border-radius:12px;overflow:hidden;background:#fff;display:grid;place-items:center}',
    '.dv-qr{display:block;width:100%;height:100%;object-fit:contain;padding:8px;background:#fff}',
    '.dv-qrsoon{position:relative;display:grid;place-items:center;align-content:center;gap:.5rem;width:100%;height:100%;color:#c9a227;background:linear-gradient(160deg,#17141e,#0a0a0f)}',
    '.dv-qrsoon i{position:absolute;width:26px;height:26px;border:3px solid #c9a227}',
    '.dv-qrsoon i:nth-child(1){left:12px;top:12px;border-right:0;border-bottom:0;border-top-left-radius:6px}',
    '.dv-qrsoon i:nth-child(2){right:12px;top:12px;border-left:0;border-bottom:0;border-top-right-radius:6px}',
    '.dv-qrsoon i:nth-child(3){left:12px;bottom:12px;border-right:0;border-top:0;border-bottom-left-radius:6px}',
    '.dv-qrsoon i:nth-child(4){right:12px;bottom:12px;border-left:0;border-top:0;border-bottom-right-radius:6px}',
    '.dv-qrsoon b{font-size:1.5rem;letter-spacing:.2em;font-weight:800}',
    '.dv-qrsoon span{font-size:.66rem;letter-spacing:.3em;color:#8d8670}',

    /* адрес и копирование */
    '.dv-lab{margin:0 0 -.4rem;width:100%;font-size:.62rem;font-weight:600;letter-spacing:.24em;text-align:left;color:#8d8670}',
    '.dv-addr{width:100%;padding:.8rem .9rem;font-size:.8rem;line-height:1.55;text-align:left;color:#f1e6bb;word-break:break-all;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all;',
    'background:rgba(10,10,15,.85);border:1px solid rgba(201,162,39,.4);border-radius:12px;box-shadow:inset 0 0 18px rgba(201,162,39,.08)}',
    '.dv-copy{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;padding:0 1rem;font:inherit;font-size:.86rem;font-weight:800;letter-spacing:.14em;color:#0a0a0f;cursor:pointer;',
    'border:1px solid #fff0b8;border-radius:14px;background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);',
    'box-shadow:0 0 24px rgba(201,162,39,.5),inset 0 1px 0 rgba(255,255,255,.75);transition:transform .25s,box-shadow .3s,background .3s}',
    '.dv-copy:active{transform:scale(.98)}',
    '@media (hover:hover){.dv-copy:hover{transform:translateY(-2px);box-shadow:0 0 34px rgba(201,162,39,.8),inset 0 1px 0 rgba(255,255,255,.75)}}',
    '.dv-copy.is-done{background:linear-gradient(135deg,#d6ffd9,#7dffa0 50%,#2ecc71);border-color:#d6ffd9;box-shadow:0 0 26px rgba(46,204,113,.55)}',
    '.dv-warn{margin:0;font-size:.68rem;line-height:1.6;color:#a09eae}',

    '@media (prefers-reduced-motion:reduce){.dv-modal,.dv-win,.dv-coin,.dv-card{transition-duration:.01ms!important}}',
    '@media print{.dv-modal{display:none!important}}'
  ].join('');

  var styleOn = false;
  function injectStyle() {
    if (styleOn) return;
    styleOn = true;
    var s = doc.createElement('style');
    s.id = 'dv-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     АДРЕСА: заглушка → при возможности берём настоящий адрес из js/data.js
     ========================================================================== */
  function addressOf(coin) {
    var addr = String(coin.address || '');
    if (addr && addr !== WALLET_PLACEHOLDER) return addr;
    try {
      var d = window.GildspineData;
      var src = d && d.links ? d.links.crypto : null;
      var found = '';
      var keys = [String(coin.id).toLowerCase(), String(coin.name).toLowerCase()];
      var test = function (name) {
        var n = String(name || '').toLowerCase();
        return keys.some(function (k) { return n === k || (n && (n.indexOf(k) !== -1 || k.indexOf(n) !== -1)); });
      };
      var take = function (item, key) {
        if (found || !item) return;
        var a = typeof item === 'string' ? item : (item.address || item.wallet || item.value || '');
        var nm = typeof item === 'string' ? key : (item.id || item.name || item.symbol || key);
        if (a && !/REPLACE/i.test(a) && test(nm)) found = String(a);
      };
      if (Array.isArray(src)) src.forEach(function (it, i) { take(it, String(i)); });
      else if (src && typeof src === 'object') Object.keys(src).forEach(function (k) { take(src[k], k); });
      if (found) return found;
    } catch (e) { /* остаётся заглушка */ }
    return addr || WALLET_PLACEHOLDER;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  }

  /* ==========================================================================
     ВИТРИНА
     ========================================================================== */
  var ui = {};
  var current = null;
  var lastFocus = null;
  var copyTimer = 0;
  var showTitle = false;

  function coinNode(coin) {
    var wrap = el('span', 'dv-coin');
    wrap.innerHTML = coinSvg(coin);   // SVG строится кодом из конфига и встроенных символов
    return wrap;
  }

  function renderShowcase() {
    ui.title.textContent = t('title');
    ui.title.hidden = !showTitle;
    ui.cap.textContent = t('caption');
    ui.grid.textContent = '';
    CRYPTO_VAULT.forEach(function (coin) {
      var card = el('button', 'dv-card');
      card.type = 'button';
      card.setAttribute('aria-label', t('card', coin));
      card.appendChild(coinNode(coin));
      card.appendChild(el('span', 'dv-name', coin.name));
      card.appendChild(el('span', 'dv-net', coin.network));
      card.addEventListener('click', function () { openModal(coin, card); });
      ui.grid.appendChild(card);
    });
  }

  function qrPlaceholder() {
    var box = el('div', 'dv-qrsoon');
    for (var i = 0; i < 4; i++) box.appendChild(doc.createElement('i'));
    box.appendChild(el('b', null, 'QR'));
    box.appendChild(el('span', null, t('qrSoon')));
    return box;
  }

  function setQr(coin) {
    ui.qrbox.textContent = '';
    ui.qrbox.appendChild(qrPlaceholder());                      // пока файла нет (или грузится) — рамка-заглушка
    if (!coin.qrImage) return;
    var img = new Image();
    img.className = 'dv-qr';
    img.alt = t('qrAlt', coin);
    img.decoding = 'async';
    img.onload = function () {
      if (current !== coin) return;
      ui.qrbox.textContent = '';
      ui.qrbox.appendChild(img);
    };
    img.onerror = function () { /* остаётся стильная заглушка */ };
    img.src = coin.qrImage;
  }

  function fillModal() {
    var coin = current;
    if (!coin) return;
    ui.win.setAttribute('aria-label', t('dialog', coin));
    ui.x.setAttribute('aria-label', t('close'));
    ui.head.textContent = '';
    ui.head.appendChild(coinNode(coin));
    ui.head.appendChild(el('span', 'dv-name', coin.name));
    ui.head.appendChild(el('span', 'dv-net', coin.network));
    ui.lab.textContent = t('addr') + ' · ' + coin.network;
    ui.addr.textContent = addressOf(coin);
    ui.warn.textContent = t('warn', coin);
    ui.copy.classList.remove('is-done');
    ui.copy.textContent = t('copy');
  }

  function buildModal() {
    if (ui.modal) return;
    ui.modal = el('div', 'dv-modal');
    ui.modal.setAttribute('aria-hidden', 'true');
    ui.win = el('div', 'dv-win');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    ui.x = el('button', 'dv-x', '×');
    ui.x.type = 'button';
    ui.x.addEventListener('click', closeModal);

    ui.head = el('div', 'dv-head');
    var frame = el('div', 'dv-qrframe');
    ui.qrbox = el('div', 'dv-qrbox');
    frame.appendChild(ui.qrbox);

    ui.lab = el('p', 'dv-lab');
    ui.addr = el('div', 'dv-addr');
    ui.addr.tabIndex = 0;
    ui.addr.setAttribute('role', 'textbox');
    ui.addr.setAttribute('aria-readonly', 'true');

    ui.copy = el('button', 'dv-copy');
    ui.copy.type = 'button';
    ui.copy.addEventListener('click', onCopy);
    ui.warn = el('p', 'dv-warn');

    ui.win.appendChild(ui.x);
    ui.win.appendChild(ui.head);
    ui.win.appendChild(frame);
    ui.win.appendChild(ui.lab);
    ui.win.appendChild(ui.addr);
    ui.win.appendChild(ui.copy);
    ui.win.appendChild(ui.warn);
    ui.modal.appendChild(ui.win);
    doc.body.appendChild(ui.modal);

    // клик мимо окна закрывает его
    ui.modal.addEventListener('pointerdown', function (e) { if (e.target === ui.modal) closeModal(); });
    ui.modal.addEventListener('keydown', onKey);
  }

  function selectAddress() {
    try {
      var range = doc.createRange();
      range.selectNodeContents(ui.addr);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    } catch (e) { /* не критично */ }
  }

  function onCopy() {
    if (!current) return;
    var text = addressOf(current);
    window.clearTimeout(copyTimer);
    copyText(text).then(function () {
      ui.copy.classList.add('is-done');
      ui.copy.textContent = t('copied');
      copyTimer = window.setTimeout(function () {
        ui.copy.classList.remove('is-done');
        ui.copy.textContent = t('copy');
      }, 2200);
    }, function () {
      selectAddress();
      ui.copy.textContent = t('copyFail');
      copyTimer = window.setTimeout(function () { ui.copy.textContent = t('copy'); }, 2600);
    });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(ui.modal.querySelectorAll('button, [tabindex="0"]'), function (n) { return !n.disabled && n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0];
    var last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openModal(coin, trigger) {
    buildModal();
    current = coin;
    lastFocus = trigger || doc.activeElement;
    fillModal();
    setQr(coin);
    ui.modal.setAttribute('aria-hidden', 'false');
    html.classList.add('dv-lock');
    window.requestAnimationFrame(function () {
      ui.modal.classList.add('is-open');
      window.setTimeout(function () { if (current) ui.copy.focus({ preventScroll: true }); }, 120);
    });
  }

  function closeModal() {
    if (!ui.modal || !current) return;
    current = null;
    window.clearTimeout(copyTimer);
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    html.classList.remove('dv-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ: находим старый блок со списком кошельков, прячем и ставим витрину
     ========================================================================== */
  function findOldBlock() {
    var i;
    for (i = 0; i < OLD_BLOCK_SELECTORS.length; i++) {
      var node = doc.querySelector(OLD_BLOCK_SELECTORS[i]);
      if (node) return { node: node, mode: 'replace' };
    }
    // запасной вариант: заголовок про криптовалюту — заменяем следующий за ним блок
    var heads = doc.querySelectorAll('h1,h2,h3,h4');
    for (i = 0; i < heads.length; i++) {
      var h = heads[i];
      if (/крипт|crypto/i.test(h.textContent || '')) {
        var next = h.nextElementSibling;
        if (next && !/^H[1-6]$/.test(next.tagName)) return { node: next, mode: 'replace' };
        return { node: h, mode: 'after' };
      }
    }
    return null;
  }

  var started = false;
  function init() {
    if (started || doc.querySelector('.dv')) return;
    var found = findOldBlock();
    if (!found && pageKey() !== 'donate') return;       // на других страницах без старого блока ничего не делаем
    started = true;
    injectStyle();

    var root = el('section', 'dv');
    root.setAttribute('aria-label', 'Crypto');
    ui.title = el('h3', 'dv__title');
    ui.cap = el('p', 'dv__cap');
    ui.grid = el('div', 'dv__grid');
    root.appendChild(ui.title);
    root.appendChild(ui.cap);
    root.appendChild(ui.grid);

    if (found && found.mode === 'replace') {
      // старый блок не удаляем, а скрываем: его собственный скрипт продолжит работать без ошибок
      showTitle = !found.node.querySelector('h1,h2,h3,h4');
      found.node.parentNode.insertBefore(root, found.node);
      found.node.hidden = true;
      found.node.setAttribute('aria-hidden', 'true');
      found.node.style.display = 'none';
    } else if (found) {
      showTitle = false;
      found.node.parentNode.insertBefore(root, found.node.nextSibling);
    } else {
      showTitle = true;
      var host = doc.querySelector('main .container') || doc.querySelector('main') || doc.body;
      host.appendChild(root);
    }

    renderShowcase();
  }

  // язык сайта изменился: обновляем подписи витрины и открытого окна
  function onLang() {
    if (!started) return;
    renderShowcase();
    if (current) { fillModal(); setQr(current); }
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) onLang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineDonateVault = {
    version: '1.0.0',
    coins: CRYPTO_VAULT,
    open: function (id) {
      var coin = null;
      CRYPTO_VAULT.forEach(function (c) { if (c.id === id) coin = c; });
      if (coin) { init(); openModal(coin, null); }
    },
    close: closeModal
  };
})();
