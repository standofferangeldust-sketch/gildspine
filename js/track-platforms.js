/* ==========================================================================
   GILDSPINE — Stay Gold
   js/track-platforms.js  ·  Блок «Слушать на площадках» на странице трека (track.html)

   • Вставляется автоматически сразу ПОСЛЕ описания трека (или в контейнер
     #track-platforms-root, если он есть на странице).
   • Вид один в один как блок соцсетей: два подблока «РОССИЯ / RUSSIA» и «ВЕСЬ МИР / WORLD»,
     строчные плашки с золотым SVG-логотипом (20×20, #c9a227), названием и стрелкой ↗.
   • Ссылки конкретного трека берутся из js/data.js: трек ищется по ?id=… (или ?track=…)
     в window.GILDSPINE_DATA / window.TRACKS / window.GildspineData.
     Нет ссылки у трека → запасная ссылка на профиль артиста из DEFAULT_ARTIST_PLATFORMS;
     пустая строка "" → плашка «СКОРО / SOON».
   • Язык RU / EN — из localStorage («gildspine-lang» / «gildspine_lang» / «lang»).

   Подключение:  <script src="js/track-platforms.js" defer></script>  (после js/data.js)
   ========================================================================== */

/* ==========================================================================
   ★★★ НАСТРОЙКИ: DEFAULT_ARTIST_PLATFORMS — МЕНЯЙТЕ ЗДЕСЬ ★★★

   Запасные ссылки на ВАШ ПРОФИЛЬ артиста на каждой площадке. Они используются, когда у
   конкретного трека в js/data.js ещё нет собственной ссылки.
   Пустая строка "" — для такой площадки показывается плашка «СКОРО / SOON».

   Ссылки отдельного трека задаются в js/data.js прямо в объекте трека, например:
     { id: 'track-4', …, links: { yandex: 'https://…', spotify: 'https://…' } }
   Подходят и поля прямо в треке (yandex: '…'), и вложенные объекты links / platforms / streaming.
   Допустимые ключи: yandex, vk, zvuk, mts, spotify, apple, youtubeMusic, soundcloud, deezer.
   ========================================================================== */
var DEFAULT_ARTIST_PLATFORMS = {
  // РОССИЯ
  yandex: '',        // профиль артиста в Яндекс Музыке
  vk: '',            // профиль артиста в VK Музыке
  zvuk: '',          // профиль артиста в «Звуке»
  mts: '',           // профиль артиста в МТС Музыке
  // ВЕСЬ МИР
  spotify: '',       // профиль артиста в Spotify
  apple: '',         // профиль артиста в Apple Music
  youtubeMusic: '',  // канал артиста в YouTube Music
  soundcloud: '',    // профиль артиста в SoundCloud
  deezer: ''         // профиль артиста в Deezer
};

(function () {
  'use strict';

  if (window.GildspineTrackPlatforms) return;

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEYS = ['gildspine-lang', 'gildspine_lang', 'lang'];
  var ROOT_ID = 'track-platforms-root';

  /* ==========================================================================
     ПЛОЩАДКИ: ключи, названия, псевдонимы полей в data.js
     ========================================================================== */
  var PLATFORMS = {
    ru: [
      { key: 'yandex', aliases: ['yandex', 'yandexMusic', 'yandex_music', 'ym'], ru: 'Яндекс Музыка', en: 'Yandex Music' },
      { key: 'vk', aliases: ['vk', 'vkMusic', 'vk_music', 'vkm'], ru: 'VK Музыка', en: 'VK Music' },
      { key: 'zvuk', aliases: ['zvuk', 'zvook', 'sber', 'sberzvuk'], ru: 'Звук', en: 'Zvuk' },
      { key: 'mts', aliases: ['mts', 'mtsMusic', 'mts_music'], ru: 'МТС Музыка', en: 'MTS Music' }
    ],
    world: [
      { key: 'spotify', aliases: ['spotify'], ru: 'Spotify', en: 'Spotify' },
      { key: 'apple', aliases: ['apple', 'appleMusic', 'apple_music', 'itunes'], ru: 'Apple Music', en: 'Apple Music' },
      { key: 'youtubeMusic', aliases: ['youtubeMusic', 'youtube_music', 'ytmusic', 'ytm'], ru: 'YouTube Music', en: 'YouTube Music' },
      { key: 'soundcloud', aliases: ['soundcloud', 'sc'], ru: 'SoundCloud', en: 'SoundCloud' },
      { key: 'deezer', aliases: ['deezer'], ru: 'Deezer', en: 'Deezer' }
    ]
  };

  var TXT = {
    ru: {
      title: 'СЛУШАТЬ НА ПЛОЩАДКАХ', ru: 'РОССИЯ', world: 'ВЕСЬ МИР', tagRu: 'RU', tagWorld: 'WORLD',
      soon: 'СКОРО', profile: 'ПРОФИЛЬ', open: 'Открыть {name} в новой вкладке', soonAria: '{name}: скоро', region: 'Площадки: {r}'
    },
    en: {
      title: 'LISTEN ON PLATFORMS', ru: 'RUSSIA', world: 'WORLD', tagRu: 'RU', tagWorld: 'WORLD',
      soon: 'SOON', profile: 'PROFILE', open: 'Open {name} in a new tab', soonAria: '{name}: coming soon', region: 'Platforms: {r}'
    }
  };

  /* ==========================================================================
     УТИЛИТЫ
     ========================================================================== */
  function lang() {
    for (var i = 0; i < LANG_KEYS.length; i++) {
      try {
        var v = window.localStorage.getItem(LANG_KEYS[i]);
        if (v === 'ru' || v === 'en') return v;
      } catch (e) { /* localStorage недоступен */ }
    }
    return (html.getAttribute('lang') || '').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ru';
  }

  function t(k, vars) {
    var s = (TXT[lang()] || TXT.ru)[k];
    if (s === undefined) s = k;
    if (vars) Object.keys(vars).forEach(function (n) { s = s.replace('{' + n + '}', vars[n]); });
    return s;
  }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function isUrl(v) { return typeof v === 'string' && /^https?:\/\/\S+$/i.test(v.trim()); }

  function urlOf(v) {
    if (!v) return '';
    if (typeof v === 'string') return isUrl(v) ? v.trim() : '';
    if (typeof v === 'object') return urlOf(v.url || v.href || v.link || '');
    return '';
  }

  /* ==========================================================================
     ПОИСК ТРЕКА И ЕГО ССЫЛОК (?id=… или ?track=…)
     ========================================================================== */
  function trackIdFromUrl() {
    try {
      var q = new URLSearchParams(window.location.search);
      return q.get('id') || q.get('track') || '';
    } catch (e) { return ''; }
  }

  function matchTrack(list, id) {
    if (!Array.isArray(list)) return null;
    for (var i = 0; i < list.length; i++) {
      var tr = list[i];
      if (tr && (String(tr.id) === id || String(tr.slug) === id)) return tr;
    }
    return null;
  }

  function findTrack(id) {
    var sources = [window.GILDSPINE_DATA, window.TRACKS, window.GildspineData];
    var found = null;
    for (var i = 0; i < sources.length && !found; i++) {
      var src = sources[i];
      if (!src) continue;
      if (Array.isArray(src)) { found = id ? matchTrack(src, id) : null; continue; }
      if (id) {
        found = matchTrack(src.tracks, id) || matchTrack(src.TRACKS, id);
        if (!found && typeof src.getTrackById === 'function') {
          try { found = src.getTrackById(id) || null; } catch (e) { found = null; }
        }
        if (!found && src[id] && typeof src[id] === 'object') found = src[id];       // словарь вида { 'track-4': {…} }
      } else if (typeof src.getLatestTrack === 'function') {                          // без ?id= — последний трек
        try { found = src.getLatestTrack() || null; } catch (e) { found = null; }
      }
    }
    return found;
  }

  function fromTrack(track, platform) {
    if (!track) return '';
    var holders = [track, track.links, track.platforms, track.streaming, track.listen, track.urls];
    for (var h = 0; h < holders.length; h++) {
      var holder = holders[h];
      if (!holder || typeof holder !== 'object') continue;
      for (var a = 0; a < platform.aliases.length; a++) {
        var u = urlOf(holder[platform.aliases[a]]);
        if (u) return u;
      }
    }
    return '';
  }

  // ссылка трека → запасной профиль артиста → «СКОРО»
  function resolve(track, platform) {
    var own = fromTrack(track, platform);
    if (own) return { url: own, kind: 'track' };
    var fb = urlOf(DEFAULT_ARTIST_PLATFORMS[platform.key]);
    if (fb) return { url: fb, kind: 'artist' };
    return { url: '', kind: 'soon' };
  }

  /* ==========================================================================
     ЗОЛОТЫЕ ЛОГОТИПЫ (SVG 20×20, currentColor = #c9a227; знак вырезается маской)
     ========================================================================== */
  var S8 = ' fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"';

  function deezerBlocks() {
    var heights = [1, 2, 3, 3, 4];
    var out = '';
    for (var i = 0; i < heights.length; i++) {
      for (var j = 0; j < heights[i]; j++) {
        out += '<rect x="' + (-46 + i * 19) + '" y="' + (38 - (j + 1) * 17) + '" width="15" height="13" rx="2"/>';
      }
    }
    return out;
  }

  var GLYPHS = {
    yandex: {
      d: '<circle cx="0" cy="0" r="42" fill="none" stroke="currentColor" stroke-width="7"/>' +
        '<g transform="scale(.62)"><path d="M20,-34 V34 M20,-34 H-6 C-30,-34 -30,2 -6,2 H20 M-6,2 L-28,34"' + S8 + '/></g>'
    },
    vk: {
      d: '<path d="M-39,-23 L-21,24 L-3,-23"' + S8 + '/><path d="M9,-23 V24 M37,-23 L11,0 L37,24"' + S8 + '/>'
    },
    zvuk: {
      d: '<g fill="currentColor"><rect x="-44" y="-8" width="10" height="16" rx="5"/><rect x="-28" y="-24" width="10" height="48" rx="5"/>' +
        '<rect x="-12" y="-38" width="10" height="76" rx="5"/><rect x="4" y="-20" width="10" height="40" rx="5"/>' +
        '<rect x="20" y="-30" width="10" height="60" rx="5"/><rect x="36" y="-10" width="10" height="20" rx="5"/></g>'
    },
    mts: {
      d: '<rect x="-44" y="-44" width="88" height="88" rx="24"/>',
      cut: '<ellipse cx="0" cy="0" rx="19" ry="26"/>'
    },
    spotify: {
      d: '<circle cx="0" cy="0" r="46"/>',
      cut: '<g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M-27,-14 Q1,-26 29,-10" stroke-width="7"/>' +
        '<path d="M-23,3 Q1,-7 24,7" stroke-width="6"/><path d="M-19,19 Q1,11 20,20" stroke-width="5"/></g>'
    },
    apple: {
      d: '<rect x="-44" y="-44" width="88" height="88" rx="22"/>',
      cut: '<g fill="currentColor"><path d="M-6,-24 L24,-30 V16 H18 V-20 L0,-16 V22 H-6Z"/><ellipse cx="-12" cy="24" rx="11" ry="8"/><ellipse cx="18" cy="18" rx="11" ry="8"/></g>'
    },
    youtubeMusic: {
      d: '<circle cx="0" cy="0" r="38" fill="none" stroke="currentColor" stroke-width="8"/><path d="M-12,-21 L-12,21 L24,0Z"/>'
    },
    soundcloud: {
      d: '<path d="M-8,36 V-2 C0,-16 22,-18 30,-2 C48,-2 50,36 30,36Z"/>' +
        '<path d="M-17,-4 V36 M-27,6 V36 M-37,12 V36 M-46,16 V36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'
    },
    deezer: { d: '<g fill="currentColor">' + deezerBlocks() + '</g>' }
  };

  var maskUid = 0;
  function logoSvg(key, label) {
    var g = GLYPHS[key];
    var id = 'tpm' + (++maskUid);
    var d;
    var cut = '';
    if (g) { d = g.d; cut = g.cut || ''; }
    else {
      d = '<text x="0" y="24" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="70" stroke="none">' +
        String(label || '?').charAt(0).toUpperCase().replace(/[&<>"]/g, '') + '</text>';
    }
    return '<svg viewBox="-50 -50 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-50" y="-50" width="100" height="100">' +
      '<rect x="-50" y="-50" width="100" height="100" fill="#000"/>' +
      '<g color="#fff" fill="currentColor" stroke="none">' + d + '</g>' +
      '<g color="#000" fill="currentColor" stroke="none">' + cut + '</g></mask></defs>' +
      '<rect x="-50" y="-50" width="100" height="100" fill="currentColor" mask="url(#' + id + ')"/></svg>';
  }

  function iconNode(key, label) {
    var s = el('span', 'tp-ic');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = logoSvg(key, label);            // SVG строится кодом из встроенных знаков
    return s;
  }

  /* ==========================================================================
     СТИЛИ (классы подобраны так, чтобы глобальные правила css/luxe-override.css их не ломали)
     ========================================================================== */
  var CSS = [
    ".tp,.tp *{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important}",
    '.tp{display:block;width:100%;margin:clamp(1.6rem,4vw,2.6rem) 0;color:#d9cfa8}',
    '.tp *{box-sizing:border-box}',
    '.tp .tp-hd{margin:0 0 1.2rem!important;font-size:.74rem!important;font-weight:800!important;letter-spacing:.26em!important;line-height:1.4!important;color:#c9a227!important;text-transform:none}',
    '.tp .tp-hd::after{content:"";display:block;width:52px;height:2px;margin-top:.6rem;background:linear-gradient(90deg,#c9a227,transparent)}',

    '.tp .tp-grid{display:grid;gap:1rem;grid-template-columns:1fr}',
    '@media (min-width:768px){.tp .tp-grid{grid-template-columns:1fr 1fr}}',

    '.tp .tp-grp{padding:1.1rem;min-width:0;background:rgba(15,15,22,.55)!important;border:1px solid rgba(201,162,39,.25)!important;border-radius:6px!important;box-shadow:none!important}',
    '.tp .tp-gh{display:flex;align-items:center;gap:.75rem;margin-bottom:1.1rem}',
    '.tp .tp-reg{padding:.15rem .55rem;font-size:.6rem;font-weight:800;letter-spacing:.16em;color:#c9a227;border:1px solid rgba(201,162,39,.5);border-radius:2px;background:transparent!important}',
    '.tp .tp-gt{margin:0!important;font-size:.9rem!important;font-weight:800!important;letter-spacing:.14em!important;line-height:1.3!important;color:#e6c457!important}',

    '.tp .tp-list{display:grid;gap:.7rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr))}',

    /* строчная плашка */
    '.tp .tp-lnk{display:flex;align-items:center;gap:.7rem;min-height:48px;padding:.6rem .85rem;min-width:0;text-decoration:none;color:#EFECE6!important;cursor:pointer;',
    'background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.35)!important;border-radius:4px!important;box-shadow:none!important;',
    'transition:border-color .25s,background-color .25s,color .25s;-webkit-tap-highlight-color:transparent}',
    '.tp a.tp-lnk:hover{border-color:rgba(201,162,39,.85)!important;background:rgba(201,162,39,.07)!important}',
    '.tp a.tp-lnk:hover .tp-ar{transform:translate(2px,-2px)}',
    '.tp a.tp-lnk:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',
    '.tp .tp-ic{display:inline-block;flex:0 0 20px;width:20px;height:20px;min-width:20px;color:#c9a227;line-height:0}',
    '.tp .tp-ic svg{display:block;width:100%;height:100%}',
    '.tp .tp-nm{flex:1 1 auto;min-width:0;font-size:.78rem;font-weight:600;letter-spacing:.04em;line-height:1.35;overflow-wrap:anywhere}',
    '.tp .tp-ft{flex:0 0 auto;font-size:.54rem;font-weight:700;letter-spacing:.14em;color:#8d8670}',
    '.tp .tp-ar{flex:0 0 auto;font-size:.95rem;line-height:1;color:#c9a227;transition:transform .25s}',

    /* «СКОРО» */
    '.tp .tp-lnk.is-soon{cursor:default;border-style:dashed!important;opacity:.6}',
    '.tp .tp-lnk.is-soon .tp-ic{opacity:.6}',

    '@media (prefers-reduced-motion:reduce){.tp .tp-lnk,.tp .tp-ar{transition-duration:.01ms!important}}',
    '@media print{.tp{display:none!important}}'
  ].join('');

  function injectStyle() {
    if (doc.getElementById('tp-style')) return;
    var s = doc.createElement('style');
    s.id = 'tp-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ОТРИСОВКА
     ========================================================================== */
  var root = null;
  var track = null;
  var started = false;

  function plate(platform, info) {
    var name = lang() === 'en' ? platform.en : platform.ru;
    var node;
    if (info.kind === 'soon') {
      node = el('span', 'tp-lnk is-soon');
      node.setAttribute('aria-disabled', 'true');
      node.setAttribute('aria-label', t('soonAria', { name: name }));
    } else {
      node = el('a', 'tp-lnk');
      node.href = info.url;
      node.target = '_blank';
      node.rel = 'noopener noreferrer';
      node.setAttribute('aria-label', t('open', { name: name }));
    }
    node.appendChild(iconNode(platform.key, name));
    node.appendChild(el('span', 'tp-nm', name));
    if (info.kind === 'soon') node.appendChild(el('span', 'tp-ft', t('soon') + ' / ' + (lang() === 'ru' ? 'SOON' : 'СКОРО')));
    else {
      if (info.kind === 'artist') node.appendChild(el('span', 'tp-ft', t('profile')));
      node.appendChild(el('span', 'tp-ar', '↗'));
    }
    return node;
  }

  function group(regionKey) {
    var g = el('div', 'tp-grp');
    var head = el('div', 'tp-gh');
    head.appendChild(el('span', 'tp-reg', regionKey === 'ru' ? t('tagRu') : t('tagWorld')));
    head.appendChild(el('h3', 'tp-gt', t(regionKey)));
    g.appendChild(head);
    var list = el('div', 'tp-list');
    list.setAttribute('role', 'list');
    PLATFORMS[regionKey].forEach(function (p) {
      var wrap = el('div');
      wrap.setAttribute('role', 'listitem');
      wrap.style.display = 'contents';
      wrap.appendChild(plate(p, resolve(track, p)));
      list.appendChild(wrap);
    });
    g.appendChild(list);
    return g;
  }

  function build() {
    var box = el('section', 'tp');
    box.setAttribute('aria-labelledby', 'tp-hd');
    var h = el('h2', 'tp-hd', t('title'));
    h.id = 'tp-hd';
    box.appendChild(h);
    var grid = el('div', 'tp-grid');
    grid.appendChild(group('ru'));
    grid.appendChild(group('world'));
    box.appendChild(grid);
    return box;
  }

  function render() {
    if (!root) return;
    track = findTrack(trackIdFromUrl());
    var fresh = build();
    // если контейнер — наш #track-platforms-root, заполняем его; иначе заменяем собственную секцию
    if (root.id === ROOT_ID) {
      root.textContent = '';
      root.appendChild(fresh);
    } else {
      root.parentNode.replaceChild(fresh, root);
      root = fresh;
    }
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ: сразу после описания трека
     ========================================================================== */
  var DESC_SELECTORS = [
    '#track-description', '#track-desc', '.track-description', '.track__description', '.track-desc', '.track__desc',
    '[data-track-description]', '#track-about', '.track__about', '.track-text', '.track__text', '#track-info', '.track-info', '.track__info'
  ];

  function findAnchor() {
    var i;
    for (i = 0; i < DESC_SELECTORS.length; i++) {
      var n = doc.querySelector(DESC_SELECTORS[i]);
      if (n && (n.textContent || '').trim().length > 20 && !n.closest('.tp')) return n;
    }
    var ps = doc.querySelectorAll('main p');                                   // запасной вариант: первый длинный абзац
    for (i = 0; i < ps.length; i++) {
      var p = ps[i];
      if ((p.textContent || '').trim().length > 60 && !p.closest('.tp') && !p.closest('footer') && !p.closest('header')) return p;
    }
    return null;
  }

  function mount() {
    var custom = doc.getElementById(ROOT_ID);
    if (custom) { root = custom; return true; }
    if (root && doc.documentElement.contains(root)) return true;               // уже вставлен
    var anchor = findAnchor();
    if (!anchor || !anchor.parentNode) return false;
    root = doc.createElement('div');
    root.id = 'tp-slot';
    anchor.parentNode.insertBefore(root, anchor.nextSibling);
    return true;
  }

  function init() {
    if (started) return;
    injectStyle();
    if (!mount()) return;
    started = true;
    render();
  }

  // страница трека рисуется скриптом позже — ждём описание, затем вставляем блок
  function boot() {
    init();
    if (started) { watch(); return; }
    var tries = 0;
    var timer = window.setInterval(function () {
      tries++;
      init();
      if (started) { window.clearInterval(timer); watch(); return; }
      if (tries === 24 && !started) {                                          // описание не нашлось — ставим в конец <main>
        var host = doc.querySelector('main') || doc.body;
        root = doc.createElement('div');
        root.id = 'tp-slot';
        host.appendChild(root);
        injectStyle();
        started = true;
        render();
        window.clearInterval(timer);
        watch();
      }
      if (tries > 40) window.clearInterval(timer);
    }, 250);
  }

  // если страница перерисовала описание и убрала блок — возвращаем его на место
  function watch() {
    if (typeof window.MutationObserver !== 'function') return;
    var debounce = 0;
    new window.MutationObserver(function () {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(function () {
        if (root && doc.documentElement.contains(root)) return;
        started = false;
        root = null;
        init();
      }, 200);
    }).observe(doc.body, { childList: true, subtree: true });
  }

  // язык сайта изменился: перерисовываем подписи
  function onLang() { if (started) render(); }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (LANG_KEYS.indexOf(e.key) !== -1) onLang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.GildspineTrackPlatforms = {
    version: '1.0.0',
    artist: DEFAULT_ARTIST_PLATFORMS,
    refresh: function () { if (started) render(); }
  };
})();
