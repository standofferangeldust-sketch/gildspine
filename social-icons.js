/* ==========================================================================
   GILDSPINE — Stay Gold
   js/social-icons.js  ·  Логотипы соцсетей в строчных кнопках + информационное окно
                          (index.html, contact.html)

   • Находит блоки «РОССИЯ» и «ВЕСЬ МИР» и ОСТАВЛЯЕТ их строчный дизайн кнопок;
   • вместо букв TG / YT / TT ставит слева золотой SVG-логотип (~20×20 px),
     справа от него — чистое название площадки;
   • клик по кнопке открывает тёмное окно с золотой обводкой: картинка или GIF,
     описание на текущем языке, прикреплённые файлы для скачивания и кнопка
     «ПЕРЕЙТИ НА ПЛОЩАДКУ / OPEN LINK».
   Язык RU / EN — из localStorage («gildspine-lang»). Окно без blur — лёгкое для телефонов.

   Подключение:  <script src="js/social-icons.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineSocialIcons) return;

  /* ==========================================================================
     ★★★ НАСТРОЙКИ: SOCIAL_LINKS — МЕНЯЙТЕ ЗДЕСЬ ★★★

     ru    — раздел «РОССИЯ / RUSSIA» (6 площадок),
     world — раздел «ВЕСЬ МИР / WORLD» (5 площадок).

     Поля каждой площадки:
       name    — чистое название: строго "VK", "Telegram", "TikTok", "YouTube",
                 "Pinterest" или "Discord" (без RU / Global в скобках) — по нему
                 скрипт выбирает золотой логотип и находит нужную кнопку на странице;
       url     — ВАША ссылка на соцсеть (замените https://example.com);
       media   — путь к картинке или GIF, например "assets/images/social/tg.gif"
                 или "assets/images/social/tg.jpg". Пока файла нет — окно покажет
                 стильную рамку-заглушку;
       descRu / descEn — описание площадки на русском и английском;
       files   — прикреплённые файлы для скачивания в окне. Можно добавлять сколько
                 угодно, а для площадки без файлов оставьте пустой массив [].
                 Формат одного файла:
                   { titleRu: 'Лор-досье / Медиакит (PDF)', titleEn: 'Lore Dossier / Press Kit (PDF)',
                     fileUrl: 'assets/docs/gildspine-kit.pdf', size: '2.4 MB' }
     ========================================================================== */
  var SOCIAL_LINKS = {
    ru: [
      {
        name: 'VK', url: 'https://example.com', media: 'assets/images/social/vk.jpg',
        descRu: 'Главный очаг сообщества: новости, закрытые заметки, обсуждения и первые анонсы релизов для русскоязычных адептов.',
        descEn: 'The hearth of the community: news, sealed notes, discussions and first release announcements for Russian-speaking adepts.',
        files: []
      },
      {
        name: 'Telegram', url: 'https://example.com', media: 'assets/images/social/tg.gif',
        descRu: 'Быстрый сигнал из мира GILDSPINE: анонсы, фрагменты глав, голосовые заметки и закрытые находки.',
        descEn: 'The fastest signal from the world of GILDSPINE: announcements, chapter fragments, voice notes and sealed finds.',
        files: [
          // пример прикреплённого файла — замените путь на свой файл или удалите строку
          { titleRu: 'Лор-досье / Медиакит (PDF)', titleEn: 'Lore Dossier / Press Kit (PDF)', fileUrl: 'assets/docs/gildspine-kit.pdf', size: '2.4 MB' }
        ]
      },
      {
        name: 'TikTok', url: 'https://example.com', media: 'assets/images/social/tiktok.gif',
        descRu: 'Короткие вспышки частот: обрывки треков, визуальные ритуалы и закулисье создания вселенной.',
        descEn: 'Short flashes of frequency: track snippets, visual rituals and a glimpse behind the making of the universe.',
        files: []
      },
      {
        name: 'YouTube', url: 'https://example.com', media: 'assets/images/social/youtube.jpg',
        descRu: 'Клипы, лирик-видео, длинные миры и записи творческого процесса — всё, что требует экрана и тишины.',
        descEn: 'Music videos, lyric videos, long-form worlds and recordings of the creative process — all that needs a screen and silence.',
        files: []
      },
      {
        name: 'Pinterest', url: 'https://example.com', media: 'assets/images/social/pinterest.jpg',
        descRu: 'Мудборды вселенной: арты, референсы и атмосфера Раскола, собранные в доски для вдохновения.',
        descEn: 'Mood boards of the universe: art, references and the atmosphere of the Rift, gathered into boards of inspiration.',
        files: []
      },
      {
        name: 'Discord', url: 'https://example.com', media: 'assets/images/social/discord.gif',
        descRu: 'Живое святилище фанатов: голосовые комнаты, теории, ролевые ритуалы и разговоры допоздна.',
        descEn: 'The living sanctuary of fans: voice rooms, theories, role-play rituals and conversations deep into the night.',
        files: []
      }
    ],
    world: [
      {
        name: 'Telegram', url: 'https://example.com', media: 'assets/images/social/tg.gif',
        descRu: 'Быстрый сигнал из мира GILDSPINE: анонсы, фрагменты глав, голосовые заметки и закрытые находки.',
        descEn: 'The fastest signal from the world of GILDSPINE: announcements, chapter fragments, voice notes and sealed finds.',
        files: [
          { titleRu: 'Лор-досье / Медиакит (PDF)', titleEn: 'Lore Dossier / Press Kit (PDF)', fileUrl: 'assets/docs/gildspine-kit.pdf', size: '2.4 MB' }
        ]
      },
      {
        name: 'YouTube', url: 'https://example.com', media: 'assets/images/social/youtube.jpg',
        descRu: 'Клипы, лирик-видео, длинные миры и записи творческого процесса — всё, что требует экрана и тишины.',
        descEn: 'Music videos, lyric videos, long-form worlds and recordings of the creative process — all that needs a screen and silence.',
        files: []
      },
      {
        name: 'TikTok', url: 'https://example.com', media: 'assets/images/social/tiktok.gif',
        descRu: 'Короткие вспышки частот: обрывки треков, визуальные ритуалы и закулисье создания вселенной.',
        descEn: 'Short flashes of frequency: track snippets, visual rituals and a glimpse behind the making of the universe.',
        files: []
      },
      {
        name: 'Pinterest', url: 'https://example.com', media: 'assets/images/social/pinterest.jpg',
        descRu: 'Мудборды вселенной: арты, референсы и атмосфера Раскола, собранные в доски для вдохновения.',
        descEn: 'Mood boards of the universe: art, references and the atmosphere of the Rift, gathered into boards of inspiration.',
        files: []
      },
      {
        name: 'Discord', url: 'https://example.com', media: 'assets/images/social/discord.gif',
        descRu: 'Живое святилище фанатов: голосовые комнаты, теории, ролевые ритуалы и разговоры допоздна.',
        descEn: 'The living sanctuary of fans: voice rooms, theories, role-play rituals and conversations deep into the night.',
        files: []
      }
    ]
  };

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';

  /* ==========================================================================
     ТЕКСТЫ
     ========================================================================== */
  var T = {
    ru: {
      ru: 'РОССИЯ', world: 'ВЕСЬ МИР', go: 'ПЕРЕЙТИ НА ПЛОЩАДКУ', close: 'Закрыть', files: 'ПРИКРЕПЛЁННЫЕ МАТЕРИАЛЫ',
      download: 'СКАЧАТЬ', dialog: 'Соцсеть {name}', imgAlt: 'Изображение площадки {name}', soon: 'МЕДИА СКОРО', open: '{name}: открыть описание'
    },
    en: {
      ru: 'RUSSIA', world: 'WORLD', go: 'OPEN LINK', close: 'Close', files: 'ATTACHED FILES',
      download: 'DOWNLOAD', dialog: '{name} community', imgAlt: 'Image of the {name} platform', soon: 'MEDIA SOON', open: '{name}: open the description'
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

  function t(key, name) {
    var s = (T[lang()] || T.ru)[key] || key;
    return name ? s.replace('{name}', name) : s;
  }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  }

  function keyOf(name) { return String(name || '').toLowerCase().replace(/[^a-z]/g, ''); }

  /* ==========================================================================
     ЗОЛОТЫЕ ЛОГОТИПЫ (SVG, #c9a227 через currentColor)
     Знак вырезается маской — «вырезы» (треугольник YouTube, буква P и т. д.) прозрачные
     ========================================================================== */
  var S8 = ' fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"';

  var LOGOS = {
    vk: {
      d: '<path d="M-39,-23 L-21,24 L-3,-23"' + S8 + '/><path d="M9,-23 V24 M37,-23 L11,0 L37,24"' + S8 + '/>'
    },
    telegram: {
      d: '<path d="M44,-38 L-44,-4 L-16,7 L-8,36 L8,17 L30,34Z"/>',
      cut: '<path d="M-16,7 L44,-38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'
    },
    tiktok: {
      d: '<path d="M10,-40 V20"' + S8 + '/><path d="M10,-40 C12,-22 25,-16 40,-16"' + S8 + '/><circle cx="-6" cy="24" r="17"' + S8 + '/>'
    },
    youtube: {
      d: '<rect x="-46" y="-32" width="92" height="64" rx="19"/>',
      cut: '<path d="M-11,-17 L-11,17 L19,0Z"/>'
    },
    pinterest: {
      d: '<circle cx="0" cy="0" r="45"/>',
      cut: '<g fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M-7,-26 V36"/><path d="M-7,-26 H7 C28,-26 28,7 7,7 H-7"/></g>'
    },
    discord: {
      d: '<path d="M-40,-27 Q-22,-38 -9,-34 H9 Q22,-38 40,-27 Q47,-7 45,20 Q29,33 20,33 L13,24 Q0,28 -13,24 L-20,33 Q-29,33 -45,20 Q-47,-7 -40,-27Z"/>',
      cut: '<ellipse cx="-16" cy="2" rx="9" ry="11"/><ellipse cx="16" cy="2" rx="9" ry="11"/>'
    }
  };

  var maskUid = 0;

  function logoSvg(name) {
    var g = LOGOS[keyOf(name)];
    var id = 'sim' + (++maskUid);
    var d;
    var cut = '';
    if (g) {
      d = g.d;
      cut = g.cut || '';
    } else {                                                  // площадка без готового знака — первая буква
      d = '<text x="0" y="22" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="70" stroke="none">' +
        String(name || '?').charAt(0).toUpperCase().replace(/[&<>"]/g, '') + '</text>';
    }
    return '<svg viewBox="-50 -50 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-50" y="-50" width="100" height="100">' +
      '<rect x="-50" y="-50" width="100" height="100" fill="#000"/>' +
      '<g color="#fff" fill="currentColor" stroke="none">' + d + '</g>' +
      '<g color="#000" fill="currentColor" stroke="none">' + cut + '</g>' +
      '</mask></defs>' +
      '<rect x="-50" y="-50" width="100" height="100" fill="currentColor" mask="url(#' + id + ')"/></svg>';
  }

  function iconNode(name, cls) {
    var s = el('span', cls || 'si-ico');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = logoSvg(name);       // SVG строится кодом из встроенных знаков
    return s;
  }

  var DOC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 2h8l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M14 2v5h5M9 13h7M9 17h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ==========================================================================
     СТИЛИ
     ========================================================================== */
  var CSS = [
    /* строчные кнопки на странице: дизайн сохраняется, добавляется только значок и выравнивание */
    '.si-row{display:flex;align-items:center;gap:.75rem;cursor:pointer}',
    '.si-ico{display:inline-block;flex:0 0 20px;width:20px;height:20px;color:#c9a227;line-height:0}',
    '.si-ico svg{display:block;width:100%;height:100%}',
    '.si-name{min-width:0;overflow-wrap:anywhere}',
    '.si-arrow{margin-left:auto}',
    '.si-row:hover .si-ico{color:#e6c457}',

    /* окно */
    'html.si-lock,html.si-lock body{overflow:hidden}',
    ".si-modal{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100060;display:flex;align-items:center;justify-content:center;padding:12px;",
    "background:rgba(6,5,10,.9);font-family:'JetBrains Mono',ui-monospace,monospace;opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}",
    '.si-modal.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.si-win{position:relative;width:min(480px,100%);max-height:100%;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:1.3rem 1.1rem 1.2rem;',
    'display:flex;flex-direction:column;gap:1rem;border-radius:18px;color:#d9cfa8;will-change:transform,opacity;',
    'background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,.01) 40%,rgba(139,0,0,.08)),#0d0c13;border:1px solid rgba(201,162,39,.6);',
    'box-shadow:0 20px 56px rgba(0,0,0,.65),0 0 0 1px rgba(10,10,15,.9),0 0 30px rgba(201,162,39,.16);',
    'transform:translate3d(0,14px,0) scale(.97);transition:transform .32s cubic-bezier(.22,1,.36,1)}',
    '.si-modal.is-open .si-win{transform:none}',
    '.si-x{position:absolute;top:.55rem;right:.55rem;display:grid;place-items:center;width:40px;height:40px;padding:0;font:inherit;font-size:1.3rem;line-height:1;color:#c9a227;cursor:pointer;',
    'background:rgba(255,255,255,.04);border:1px solid rgba(201,162,39,.4);border-radius:50%;transition:color .2s,border-color .2s}',
    '.si-x:hover{color:#fff;border-color:#c9a227}',
    '.si-x:focus-visible,.si-go:focus-visible,.si-file:focus-visible,.si-row:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',

    '.si-head{display:flex;align-items:center;gap:.8rem;padding-right:2.8rem}',
    '.si-head .si-ico{flex:0 0 34px;width:34px;height:34px}',
    '.si-title{margin:0;font-size:1.15rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#f1e6bb;text-shadow:0 0 14px rgba(201,162,39,.4);overflow-wrap:anywhere}',
    '.si-tag{display:block;margin-top:.2rem;font-size:.6rem;font-weight:600;letter-spacing:.26em;color:#8d8670;text-shadow:none}',

    /* место под картинку / GIF */
    '.si-media{position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#0a0a0f;border:1px solid rgba(201,162,39,.45);box-shadow:inset 0 0 24px rgba(0,0,0,.5)}',
    '.si-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.si-soon{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:.4rem;color:#c9a227;',
    'background:radial-gradient(70% 90% at 50% 0%,rgba(123,44,191,.2),transparent 70%),radial-gradient(60% 80% at 90% 100%,rgba(139,0,0,.22),transparent 70%),#0a0a0f}',
    '.si-soon i{position:absolute;width:22px;height:22px;border:3px solid #c9a227}',
    '.si-soon i:nth-child(1){left:12px;top:12px;border-right:0;border-bottom:0;border-top-left-radius:6px}',
    '.si-soon i:nth-child(2){right:12px;top:12px;border-left:0;border-bottom:0;border-top-right-radius:6px}',
    '.si-soon i:nth-child(3){left:12px;bottom:12px;border-right:0;border-top:0;border-bottom-left-radius:6px}',
    '.si-soon i:nth-child(4){right:12px;bottom:12px;border-left:0;border-top:0;border-bottom-right-radius:6px}',
    '.si-soon .si-ico{flex:none;width:34px;height:34px;opacity:.9}',
    '.si-soon span{font-size:.62rem;letter-spacing:.28em;color:#8d8670}',

    '.si-desc{margin:0;font-size:.86rem;line-height:1.75;color:#cfc8ae}',

    /* прикреплённые материалы */
    '.si-files{display:flex;flex-direction:column;gap:.55rem}',
    '.si-files[hidden]{display:none}',
    '.si-filesh{margin:0;font-size:.62rem;font-weight:700;letter-spacing:.24em;color:#8d8670}',
    '.si-file{display:flex;align-items:center;gap:.75rem;padding:.65rem .75rem;text-decoration:none;color:#f1e6bb;border-radius:12px;',
    'background:rgba(201,162,39,.06);border:1px solid rgba(201,162,39,.35);transition:border-color .25s,background .25s}',
    '.si-file:hover{border-color:#e6c457;background:rgba(201,162,39,.12)}',
    '.si-file__ic{flex:0 0 26px;width:26px;height:26px;color:#c9a227}',
    '.si-file__ic svg{display:block;width:100%;height:100%}',
    '.si-file__t{display:flex;flex-direction:column;min-width:0;flex:1 1 auto}',
    '.si-file__n{font-size:.8rem;font-weight:600;line-height:1.35;overflow-wrap:anywhere}',
    '.si-file__s{font-size:.64rem;letter-spacing:.08em;color:#8d8670}',
    '.si-file__d{flex:0 0 auto;padding:.4rem .7rem;font-size:.64rem;font-weight:800;letter-spacing:.12em;color:#0a0a0f;border-radius:8px;',
    'background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)}',

    '.si-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;padding:0 1rem;font:inherit;font-size:.86rem;font-weight:800;letter-spacing:.14em;text-decoration:none;color:#0a0a0f;',
    'border:1px solid #fff0b8;border-radius:14px;background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);',
    'box-shadow:0 0 22px rgba(201,162,39,.5),inset 0 1px 0 rgba(255,255,255,.75);transition:transform .25s,box-shadow .3s}',
    '.si-go:active{transform:scale(.98)}',
    '@media (hover:hover){.si-go:hover{transform:translateY(-2px);box-shadow:0 0 32px rgba(201,162,39,.8),inset 0 1px 0 rgba(255,255,255,.75)}}',
    '.si-go[hidden]{display:none}',

    '@media (prefers-reduced-motion:reduce){.si-modal,.si-win{transition-duration:.01ms!important}}',
    '@media print{.si-modal{display:none!important}}'
  ].join('');

  var styleOn = false;
  function injectStyle() {
    if (styleOn) return;
    styleOn = true;
    var s = doc.createElement('style');
    s.id = 'si-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ПОИСК КНОПОК СОЦСЕТЕЙ НА СТРАНИЦЕ
     ========================================================================== */
  var RE_RU = /^\s*(россия|russia)\b/i;
  var RE_WORLD = /^\s*(весь\s+мир|world|worldwide|global)\b/i;

  var NAME_TESTS = [
    ['vk', /(^|[^a-z])vk([^a-z]|$)|vkontakte|вконтакте|(^|[^а-я])вк([^а-я]|$)/i],
    ['telegram', /telegram|телеграм|t\.me|(^|[^a-z])tg([^a-z]|$)/i],
    ['tiktok', /tiktok|тикток|(^|[^a-z])tt([^a-z]|$)/i],
    ['youtube', /youtube|youtu\.be|ютуб|(^|[^a-z])yt([^a-z]|$)/i],
    ['pinterest', /pinterest|пинтерест/i],
    ['discord', /discord|дискорд/i]
  ];

  function identify(node) {
    var hay = [
      node.textContent || '', node.getAttribute('href') || '', node.getAttribute('aria-label') || '',
      node.getAttribute('data-social') || '', node.getAttribute('data-name') || '', node.className || ''
    ].join(' ');
    for (var i = 0; i < NAME_TESTS.length; i++) if (NAME_TESTS[i][1].test(hay)) return NAME_TESTS[i][0];
    return null;
  }

  function entryFor(section, key) {
    var list = SOCIAL_LINKS[section] || [];
    for (var i = 0; i < list.length; i++) if (keyOf(list[i].name) === key) return list[i];
    return null;
  }

  // «группа» заголовка: самый высокий предок, внутри которого нет второго заголовка
  function groupOf(h, other) {
    var node = h;
    var guard = 0;
    while (node.parentElement && guard++ < 5) {
      var p = node.parentElement;
      if (p.contains(other) || /^(MAIN|BODY|HTML)$/.test(p.tagName)) break;
      node = p;
    }
    return node;
  }

  function findGroups() {
    var heads = doc.querySelectorAll('h1,h2,h3,h4,h5,.section__title,[class*="title"]');
    var hRu = null;
    var hWorld = null;
    for (var i = 0; i < heads.length; i++) {
      var tx = (heads[i].textContent || '').trim();
      if (tx.length > 40) continue;
      if (!hRu && RE_RU.test(tx)) hRu = heads[i];
      else if (!hWorld && RE_WORLD.test(tx)) hWorld = heads[i];
    }
    var out = [];
    if (hRu) out.push({ section: 'ru', node: hWorld ? groupOf(hRu, hWorld) : hRu.parentElement });
    if (hWorld) out.push({ section: 'world', node: hRu ? groupOf(hWorld, hRu) : hWorld.parentElement });
    return out;
  }

  /* ==========================================================================
     ПЕРЕРИСОВКА КНОПОК: логотип слева, чистое название справа
     ========================================================================== */
  var registry = {};     // key → { entry, section }
  var regSeq = 0;

  var RE_ARROW = /^[→↗›»>↦➜➔⟶]$/;

  function stripI18n(node) {
    var all = [node].concat(Array.prototype.slice.call(node.querySelectorAll('*')));
    all.forEach(function (n) {
      ['data-i18n', 'data-i18n-html', 'data-i18n-attr'].forEach(function (a) { if (n.hasAttribute(a)) n.removeAttribute(a); });
    });
  }

  function enhance(node, entry, section) {
    var id = 'si' + (++regSeq);
    registry[id] = { entry: entry, section: section };
    stripI18n(node);                                          // i18n.js не должен затирать новую разметку

    var keep = [];
    Array.prototype.forEach.call(node.children, function (ch) {
      if (RE_ARROW.test((ch.textContent || '').trim()) || /arrow|chev/i.test(ch.className || '')) keep.push(ch);
    });

    node.textContent = '';
    node.classList.add('si-row');
    node.setAttribute('data-si', id);
    node.appendChild(iconNode(entry.name));
    node.appendChild(el('span', 'si-name', entry.name));
    keep.forEach(function (k) { k.classList.add('si-arrow'); node.appendChild(k); });

    node.setAttribute('aria-label', t('open', entry.name));
    if (node.tagName === 'A') {                               // правый клик / открытие в новой вкладке ведут на актуальный адрес
      var url = safeUrl(entry.url);
      if (url) { node.setAttribute('href', url); node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer'); }
    } else if (!node.hasAttribute('tabindex')) {
      node.tabIndex = 0;
      node.setAttribute('role', 'button');
    }
  }

  function scan() {
    var groups = findGroups();
    var done = 0;
    groups.forEach(function (g) {
      var seen = {};
      Array.prototype.forEach.call(g.node.querySelectorAll('a, button'), function (n) {
        if (n.hasAttribute('data-si') || n.closest('.si-modal')) return;
        if ((n.textContent || '').trim().length > 40) return;
        var key = identify(n);
        if (!key || seen[key]) return;
        var entry = entryFor(g.section, key);
        if (!entry) return;
        seen[key] = true;
        enhance(n, entry, g.section);
        done++;
      });
    });
    return done;
  }

  /* ==========================================================================
     ОКНО
     ========================================================================== */
  var ui = {};
  var cur = null;
  var lastFocus = null;

  function filename(u) {
    var p = String(u || '').split('?')[0].split('#')[0].split('/');
    return p[p.length - 1] || '';
  }

  function fillMedia(entry) {
    ui.media.textContent = '';
    var soon = el('div', 'si-soon');
    for (var i = 0; i < 4; i++) soon.appendChild(doc.createElement('i'));
    soon.appendChild(iconNode(entry.name));
    soon.appendChild(el('span', null, t('soon')));
    ui.media.appendChild(soon);                                // пока файла нет — стильная рамка-заглушка
    if (!entry.media) return;
    var img = new Image();                                     // подходит и для .jpg / .png, и для анимированных .gif
    img.className = 'si-img';
    img.alt = t('imgAlt', entry.name);
    img.decoding = 'async';
    img.onload = function () {
      if (!cur || cur.entry !== entry) return;
      ui.media.textContent = '';
      ui.media.appendChild(img);
    };
    img.onerror = function () { /* остаётся заглушка */ };
    img.src = entry.media;
  }

  function fillFiles(entry) {
    var files = Array.isArray(entry.files) ? entry.files : [];
    ui.files.hidden = files.length === 0;
    ui.files.textContent = '';
    if (!files.length) return;
    ui.files.appendChild(el('p', 'si-filesh', t('files')));
    var L = lang();
    files.forEach(function (f) {
      var a = el('a', 'si-file');
      a.href = f.fileUrl || '#';
      a.setAttribute('download', filename(f.fileUrl) || '');
      a.rel = 'noopener';
      var ic = el('span', 'si-file__ic');
      ic.setAttribute('aria-hidden', 'true');
      ic.innerHTML = DOC_SVG;
      var tx = el('span', 'si-file__t');
      tx.appendChild(el('span', 'si-file__n', (L === 'en' ? (f.titleEn || f.titleRu) : (f.titleRu || f.titleEn)) || filename(f.fileUrl)));
      if (f.size) tx.appendChild(el('span', 'si-file__s', f.size));
      a.appendChild(ic);
      a.appendChild(tx);
      a.appendChild(el('span', 'si-file__d', t('download') + ' ↓'));
      ui.files.appendChild(a);
    });
  }

  function fillModal() {
    if (!cur) return;
    var entry = cur.entry;
    var L = lang();
    ui.win.setAttribute('aria-label', t('dialog', entry.name));
    ui.x.setAttribute('aria-label', t('close'));
    ui.head.textContent = '';
    ui.head.appendChild(iconNode(entry.name));
    var title = el('h2', 'si-title', entry.name);
    title.appendChild(el('span', 'si-tag', t(cur.section)));
    ui.head.appendChild(title);
    ui.desc.textContent = L === 'en' ? (entry.descEn || entry.descRu || '') : (entry.descRu || entry.descEn || '');
    fillFiles(entry);
    var url = safeUrl(entry.url);
    ui.go.hidden = !url;
    ui.go.href = url || '#';
    ui.go.textContent = t('go');
  }

  function build() {
    if (ui.modal) return;
    ui.modal = el('div', 'si-modal');
    ui.modal.setAttribute('aria-hidden', 'true');
    ui.win = el('div', 'si-win');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    ui.x = el('button', 'si-x', '×');
    ui.x.type = 'button';
    ui.x.addEventListener('click', close);

    ui.head = el('div', 'si-head');
    ui.media = el('div', 'si-media');
    ui.desc = el('p', 'si-desc');
    ui.files = el('div', 'si-files');
    ui.go = el('a', 'si-go');
    ui.go.target = '_blank';
    ui.go.rel = 'noopener noreferrer';

    ui.win.appendChild(ui.x);
    ui.win.appendChild(ui.head);
    ui.win.appendChild(ui.media);
    ui.win.appendChild(ui.desc);
    ui.win.appendChild(ui.files);
    ui.win.appendChild(ui.go);
    ui.modal.appendChild(ui.win);
    doc.body.appendChild(ui.modal);

    ui.modal.addEventListener('pointerdown', function (e) { if (e.target === ui.modal) close(); });   // клик мимо окна
    ui.modal.addEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(ui.modal.querySelectorAll('button, a[href]'), function (n) { return !n.hidden && n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0];
    var last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open(entry, section, trigger) {
    build();
    cur = { entry: entry, section: section };
    lastFocus = trigger || doc.activeElement;
    fillModal();
    fillMedia(entry);
    ui.modal.setAttribute('aria-hidden', 'false');
    html.classList.add('si-lock');
    window.requestAnimationFrame(function () {
      ui.modal.classList.add('is-open');
      window.setTimeout(function () { if (cur) (ui.go.hidden ? ui.x : ui.go).focus({ preventScroll: true }); }, 120);
    });
  }

  function close() {
    if (!ui.modal || !cur) return;
    cur = null;
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    html.classList.remove('si-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  /* ==========================================================================
     СОБЫТИЯ И ЗАПУСК
     ========================================================================== */
  // клик по любой нашей кнопке открывает окно (Ctrl / Cmd / средняя кнопка — обычный переход по ссылке)
  doc.addEventListener('click', function (e) {
    var node = e.target && e.target.closest ? e.target.closest('[data-si]') : null;
    if (!node) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var rec = registry[node.getAttribute('data-si')];
    if (!rec) return;
    e.preventDefault();
    e.stopPropagation();
    open(rec.entry, rec.section, node);
  }, true);

  doc.addEventListener('keydown', function (e) {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target || !e.target.closest) return;
    var node = e.target.closest('[data-si]');
    if (!node || node.tagName === 'A' || node.tagName === 'BUTTON') return;     // у ссылок и кнопок есть нативный click
    e.preventDefault();
    node.click();
  });

  var started = false;
  var timer = 0;

  function init() {
    if (started) { scan(); return; }
    if (!findGroups().length) return;                  // на странице нет блоков «РОССИЯ» / «ВЕСЬ МИР»
    started = true;
    injectStyle();
    scan();

    // страница могла перерисовать блок (например, при смене языка) — повторно оформляем новые кнопки
    if (typeof window.MutationObserver === 'function') {
      new window.MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var tg = list[i].target;
          if (tg && tg.closest && tg.closest('.si-modal')) return;
        }
        window.clearTimeout(timer);
        timer = window.setTimeout(scan, 160);
      }).observe(doc.body, { childList: true, subtree: true });
    }
  }

  // язык сайта изменился: обновляем окно, а страница пусть перерисуется — потом оформим заново
  function onLang() {
    if (cur) { fillModal(); fillMedia(cur.entry); }
    window.setTimeout(scan, 200);
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) onLang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { window.setTimeout(init, 0); });
  else window.setTimeout(init, 0);
  window.addEventListener('load', init);

  window.GildspineSocialIcons = {
    version: '1.0.0',
    config: SOCIAL_LINKS,
    close: close
  };
})();
