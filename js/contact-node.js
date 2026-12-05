/* ==========================================================================
   GILDSPINE — Stay Gold
   js/contact-node.js  ·  «Узел связи»: витрина соцсетей (index.html, contact.html)

   Находит на странице старые блоки соцсетей «РОССИЯ» и «ВЕСЬ МИР», прячет их и
   рисует вместо них сетку премиальных карточек в стиле витрины монет: золотой
   медальон с логотипом площадки и её название (3 в ряд на ПК, 2 на телефоне).
   По клику открывается окно с картинкой 16:9, описанием на текущем языке и
   кнопкой «ПЕРЕЙТИ НА ПЛОЩАДКУ / OPEN LINK». Язык RU / EN — из localStorage.

   Подключение:  <script src="js/contact-node.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineSocialHub) return;

  /* ==========================================================================
     ★★★ НАСТРОЙКИ: SOCIAL_HUB_CONFIG — МЕНЯЙТЕ ЗДЕСЬ ★★★

     Две секции: ru — «РОССИЯ / RUSSIA», world — «ВЕСЬ МИР / WORLD».
     Поля каждой соцсети:
       id      — уникальное имя внутри секции;
       name    — чистое название площадки («VK», «Telegram», «TikTok», «YouTube»,
                 «Pinterest», «Discord») — без приписок в скобках;
       url     — ВАША ССЫЛКА на канал / профиль (замените https://example.com);
       image   — путь к вашей картинке / баннеру (рекомендуется 16:9),
                 например 'assets/images/social/tg.jpg'. Пока файла нет — окно
                 покажет стильную рамку-заглушку;
       descRu / descEn — описание площадки в окне на русском и английском;
       logo    — логотип: 'vk' | 'telegram' | 'tiktok' | 'youtube' | 'pinterest' | 'discord'
                 (встроенные золотые медальоны) либо своя SVG-строка '<svg …>…</svg>'.
     Чтобы добавить площадку — скопируйте любой блок { … } и поставьте запятую.
     ========================================================================== */
  var SOCIAL_HUB_CONFIG = {
    ru: [
      {
        id: 'vk', name: 'VK', url: 'https://example.com', image: 'assets/images/social/vk.jpg', logo: 'vk',
        descRu: 'Главный очаг сообщества: новости, закрытые заметки, обсуждения и первые анонсы релизов для русскоязычных адептов.',
        descEn: 'The hearth of the community: news, sealed notes, discussions and first release announcements for Russian-speaking adepts.'
      },
      {
        id: 'telegram', name: 'Telegram', url: 'https://example.com', image: 'assets/images/social/tg.jpg', logo: 'telegram',
        descRu: 'Быстрый сигнал из мира GILDSPINE: анонсы, фрагменты глав, голосовые заметки и закрытые находки.',
        descEn: 'The fastest signal from the world of GILDSPINE: announcements, chapter fragments, voice notes and sealed finds.'
      },
      {
        id: 'tiktok', name: 'TikTok', url: 'https://example.com', image: 'assets/images/social/tiktok.jpg', logo: 'tiktok',
        descRu: 'Короткие вспышки частот: обрывки треков, визуальные ритуалы и закулисье создания вселенной.',
        descEn: 'Short flashes of frequency: track snippets, visual rituals and a glimpse behind the making of the universe.'
      },
      {
        id: 'youtube', name: 'YouTube', url: 'https://example.com', image: 'assets/images/social/youtube.jpg', logo: 'youtube',
        descRu: 'Клипы, лирик-видео, длинные миры и записи творческого процесса — всё, что требует экрана и тишины.',
        descEn: 'Music videos, lyric videos, long-form worlds and recordings of the creative process — all that needs a screen and silence.'
      },
      {
        id: 'pinterest', name: 'Pinterest', url: 'https://example.com', image: 'assets/images/social/pinterest.jpg', logo: 'pinterest',
        descRu: 'Мудборды вселенной: арты, референсы и атмосфера Раскола, собранные в доски для вдохновения.',
        descEn: 'Mood boards of the universe: art, references and the atmosphere of the Rift, gathered into boards of inspiration.'
      },
      {
        id: 'discord', name: 'Discord', url: 'https://example.com', image: 'assets/images/social/discord.jpg', logo: 'discord',
        descRu: 'Живое святилище фанатов: голосовые комнаты, теории, ролевые ритуалы и разговоры допоздна.',
        descEn: 'The living sanctuary of fans: voice rooms, theories, role-play rituals and conversations deep into the night.'
      }
    ],
    world: [
      {
        id: 'telegram', name: 'Telegram', url: 'https://example.com', image: 'assets/images/social/tg.jpg', logo: 'telegram',
        descRu: 'Быстрый сигнал из мира GILDSPINE: анонсы, фрагменты глав, голосовые заметки и закрытые находки.',
        descEn: 'The fastest signal from the world of GILDSPINE: announcements, chapter fragments, voice notes and sealed finds.'
      },
      {
        id: 'youtube', name: 'YouTube', url: 'https://example.com', image: 'assets/images/social/youtube.jpg', logo: 'youtube',
        descRu: 'Клипы, лирик-видео, длинные миры и записи творческого процесса — всё, что требует экрана и тишины.',
        descEn: 'Music videos, lyric videos, long-form worlds and recordings of the creative process — all that needs a screen and silence.'
      },
      {
        id: 'tiktok', name: 'TikTok', url: 'https://example.com', image: 'assets/images/social/tiktok.jpg', logo: 'tiktok',
        descRu: 'Короткие вспышки частот: обрывки треков, визуальные ритуалы и закулисье создания вселенной.',
        descEn: 'Short flashes of frequency: track snippets, visual rituals and a glimpse behind the making of the universe.'
      },
      {
        id: 'pinterest', name: 'Pinterest', url: 'https://example.com', image: 'assets/images/social/pinterest.jpg', logo: 'pinterest',
        descRu: 'Мудборды вселенной: арты, референсы и атмосфера Раскола, собранные в доски для вдохновения.',
        descEn: 'Mood boards of the universe: art, references and the atmosphere of the Rift, gathered into boards of inspiration.'
      },
      {
        id: 'discord', name: 'Discord', url: 'https://example.com', image: 'assets/images/social/discord.jpg', logo: 'discord',
        descRu: 'Живое святилище фанатов: голосовые комнаты, теории, ролевые ритуалы и разговоры допоздна.',
        descEn: 'The living sanctuary of fans: voice rooms, theories, role-play rituals and conversations deep into the night.'
      }
    ]
  };

  // Дополнительные селекторы старого блока (если заголовки «РОССИЯ» / «ВЕСЬ МИР» не находятся сами)
  var OLD_BLOCK_SELECTORS = ['#social', '#socials', '.social-hub', '.socials', '.social-block', '.contact__social', '.social'];

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';

  /* ==========================================================================
     ТЕКСТЫ
     ========================================================================== */
  var T = {
    ru: {
      ru: 'РОССИЯ', world: 'ВЕСЬ МИР', go: 'ПЕРЕЙТИ НА ПЛОЩАДКУ', close: 'Закрыть', card: '{name}: открыть описание и ссылку',
      dialog: 'Соцсеть {name}', imgAlt: 'Изображение площадки {name}', imgSoon: 'ИЗОБРАЖЕНИЕ СКОРО', hub: 'Социальные сети'
    },
    en: {
      ru: 'RUSSIA', world: 'WORLD', go: 'OPEN LINK', close: 'Close', card: '{name}: open the description and link',
      dialog: '{name} community', imgAlt: 'Image of the {name} platform', imgSoon: 'IMAGE SOON', hub: 'Social networks'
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

  function t(key, item) {
    var s = (T[lang()] || T.ru)[key] || key;
    return item ? s.replace('{name}', item.name) : s;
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

  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  }

  /* ==========================================================================
     МЕДАЛЬОНЫ: логотипы соцсетей в золотом круге (тот же стиль, что у монет в донатах)
     ========================================================================== */
  var uid = 0;
  var STROKE = ' fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"';

  // d — тёмный рельефный знак; cut — «вырезы» цвета золота поверх него
  var GLYPHS = {
    vk: {
      d: '<path d="M-39,-23 L-21,24 L-3,-23"' + STROKE + '/><path d="M9,-23 V24 M37,-23 L11,0 L37,24"' + STROKE + '/>'
    },
    telegram: {
      d: '<path d="M40,-34 L-40,-4 L-15,6 L-7,32 L7,15 L27,31Z"/>',
      cut: '<path d="M-15,6 L40,-34" fill="none" stroke="#d9b53a" stroke-width="3" stroke-linecap="round"/>'
    },
    tiktok: {
      d: '<path d="M9,-36 V20"' + STROKE.replace('stroke-width="8"', 'stroke-width="9"') + '/>' +
        '<path d="M9,-36 C11,-20 23,-14 37,-14"' + STROKE.replace('stroke-width="8"', 'stroke-width="9"') + '/>' +
        '<circle cx="-6" cy="22" r="15"' + STROKE.replace('stroke-width="8"', 'stroke-width="9"') + '/>'
    },
    youtube: {
      d: '<rect x="-42" y="-29" width="84" height="58" rx="17"/>',
      cut: '<path d="M-10,-15 L-10,15 L17,0Z" fill="#e6c457"/>'
    },
    pinterest: {
      d: '<circle cx="0" cy="0" r="41"/>',
      cut: '<g fill="none" stroke="#e6c457" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M-6,-23 V32"/><path d="M-6,-23 H6 C25,-23 25,6 6,6 H-6"/></g>'
    },
    discord: {
      d: '<path d="M-36,-24 Q-20,-34 -8,-30 H8 Q20,-34 36,-24 Q42,-6 40,18 Q26,30 18,30 L12,22 Q0,25 -12,22 L-18,30 Q-26,30 -40,18 Q-42,-6 -36,-24Z"/>',
      cut: '<ellipse cx="-14" cy="2" rx="8" ry="10" fill="#e6c457"/><ellipse cx="14" cy="2" rx="8" ry="10" fill="#e6c457"/>'
    }
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function medalSvg(item) {
    if (typeof item.logo === 'string' && /^\s*<svg/i.test(item.logo)) return item.logo;   // своя SVG

    var u = 'sh' + (++uid);
    var ticks = '';
    for (var i = 0; i < 60; i++) {
      ticks += '<line x1="100" y1="5" x2="100" y2="' + (i % 5 === 0 ? 15 : 11) + '" transform="rotate(' + (i * 6) + ' 100 100)"/>';
    }
    var g = GLYPHS[item.logo];
    var glyph;
    var cut = '';
    if (g) {
      glyph = g.d;
      cut = g.cut || '';
    } else {                                                                      // площадка без готового значка
      glyph = '<text x="0" y="22" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="64" stroke="none">' +
        esc(String(item.name || '?').charAt(0).toUpperCase()) + '</text>';
    }

    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs>' +
      '<linearGradient id="' + u + 'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".3" stop-color="#e6c457"/><stop offset=".62" stop-color="#c9a227"/><stop offset="1" stop-color="#6e540d"/></linearGradient>' +
      '<linearGradient id="' + u + 'b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff0b8"/><stop offset=".4" stop-color="#d9b53a"/><stop offset="1" stop-color="#7a5f10"/></linearGradient>' +
      '<radialGradient id="' + u + 'c" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f6dd86"/><stop offset=".6" stop-color="#b8921f"/><stop offset="1" stop-color="#6a500c"/></radialGradient>' +
      '</defs>' +
      '<circle cx="100" cy="100" r="97" fill="url(#' + u + 'a)"/>' +
      '<circle cx="100" cy="100" r="97" fill="none" stroke="#5a430a" stroke-width="2"/>' +
      '<g stroke="rgba(70,48,6,.55)" stroke-width="1.6">' + ticks + '</g>' +
      '<circle cx="100" cy="100" r="80" fill="url(#' + u + 'b)" stroke="#fff0b8" stroke-width="1.5"/>' +
      '<circle cx="100" cy="100" r="72" fill="url(#' + u + 'c)" stroke="#6e540d" stroke-width="1.5"/>' +
      '<circle cx="100" cy="100" r="66" fill="none" stroke="rgba(255,240,184,.55)" stroke-width="1.2" stroke-dasharray="2 5"/>' +
      '<g transform="translate(100 100) scale(1.1)">' +
      '<g fill="#fff0b8" color="#fff0b8" stroke="none" opacity=".6" transform="translate(1.4 1.6)">' + glyph + '</g>' +
      '<g fill="#2a1d05" color="#2a1d05" stroke="none">' + glyph + '</g>' + cut +
      '</g>' +
      '<path d="M26,72 A80,80 0 0 1 98,21" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="154" cy="152" r="2.4" fill="#fff0b8" opacity=".8"/><circle cx="46" cy="150" r="1.6" fill="#fff0b8" opacity=".6"/>' +
      '</svg>';
  }

  /* ==========================================================================
     СТИЛИ (без blur; только transform / opacity и статичные тени)
     ========================================================================== */
  var CSS = [
    ".sh{width:100%;margin:1.2rem 0;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8}",
    '.sh *{box-sizing:border-box}',
    '.sh__sec{margin:0 0 clamp(1.6rem,4vw,2.6rem)}',
    ".sh__title{margin:0 0 1.1rem;text-align:center;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1rem,.85rem + .9vw,1.45rem);font-weight:700;letter-spacing:.24em;color:#e9e6df;text-shadow:0 0 22px rgba(201,162,39,.35)}",
    '.sh__title::after{content:"";display:block;width:64px;height:2px;margin:.7rem auto 0;border-radius:2px;background:linear-gradient(90deg,transparent,#c9a227,transparent)}',

    /* сетка: 3 в ряд на ПК, 2 на телефоне; неполный ряд — по центру */
    '.sh__grid{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(.7rem,2vw,1.2rem)}',
    '.sh-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:.85rem;flex:0 0 calc((100% - 2 * clamp(.7rem,2vw,1.2rem)) / 3);min-width:0;',
    'padding:clamp(1rem,3vw,1.7rem) .6rem clamp(.9rem,2.5vw,1.4rem);font:inherit;color:inherit;text-align:center;cursor:pointer;',
    'background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.015) 42%,rgba(201,162,39,.06)),rgba(14,13,20,.92);',
    'border:1px solid rgba(201,162,39,.24);border-radius:20px;box-shadow:0 10px 28px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12);',
    'transition:border-color .3s,box-shadow .35s,transform .3s;-webkit-tap-highlight-color:transparent}',
    '@media (max-width:767px){.sh-card{flex-basis:calc((100% - clamp(.7rem,2vw,1.2rem)) / 2)}}',
    '.sh-card:active{transform:scale(.97)}',
    '.sh-card:focus-visible,.sh-go:focus-visible,.sh-x:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '@media (hover:hover){.sh-card:hover{border-color:#e6c457;box-shadow:0 12px 34px rgba(0,0,0,.5),0 0 0 1px rgba(230,196,87,.7),0 0 30px rgba(201,162,39,.35),inset 0 1px 0 rgba(255,255,255,.18)}',
    '.sh-card:hover .sh-medal{transform:scale(1.06) rotate(-4deg)}.sh-card:hover .sh-medal::after{border-color:rgba(255,236,170,.9)}}',
    '.sh-card:focus-visible{border-color:#e6c457;box-shadow:0 0 0 1px rgba(230,196,87,.7),0 0 28px rgba(201,162,39,.35)}',

    /* золотой медальон */
    '.sh-medal{position:relative;width:clamp(84px,24vw,128px);aspect-ratio:1;border-radius:50%;flex:0 0 auto;will-change:transform;',
    'box-shadow:0 0 30px rgba(201,162,39,.35),0 8px 18px rgba(0,0,0,.5);transition:transform .45s cubic-bezier(.34,1.56,.64,1)}',
    '.sh-medal::after{content:"";position:absolute;inset:-7px;border-radius:50%;border:1px solid rgba(201,162,39,.4);pointer-events:none;transition:border-color .3s}',
    '.sh-medal svg{display:block;width:100%;height:100%}',
    '.sh-name{max-width:100%;font-size:clamp(.95rem,.8rem + .9vw,1.35rem);font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#f1e6bb;text-shadow:0 0 16px rgba(201,162,39,.4);overflow-wrap:anywhere}',

    /* окно */
    'html.sh-lock,html.sh-lock body{overflow:hidden}',
    ".sh-modal{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100060;display:flex;align-items:center;justify-content:center;padding:12px;",
    "background:rgba(6,5,10,.88);font-family:'JetBrains Mono',ui-monospace,monospace;opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}",
    '.sh-modal.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.sh-win{position:relative;width:min(460px,100%);max-height:100%;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:1.4rem 1.2rem 1.3rem;',
    'display:flex;flex-direction:column;align-items:center;gap:1rem;text-align:center;border-radius:22px;color:#d9cfa8;will-change:transform,opacity;',
    'background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.015) 40%,rgba(139,0,0,.1)),#0e0d14;border:1px solid rgba(201,162,39,.5);',
    'box-shadow:0 22px 60px rgba(0,0,0,.65),0 0 40px rgba(201,162,39,.18),inset 0 1px 0 rgba(255,255,255,.14);',
    'transform:translate3d(0,16px,0) scale(.96);transition:transform .35s cubic-bezier(.22,1,.36,1)}',
    '.sh-modal.is-open .sh-win{transform:none}',
    '.sh-x{position:absolute;top:.6rem;right:.6rem;display:grid;place-items:center;width:40px;height:40px;padding:0;font:inherit;font-size:1.3rem;line-height:1;color:#c9a227;cursor:pointer;',
    'background:rgba(255,255,255,.05);border:1px solid rgba(201,162,39,.4);border-radius:50%;transition:color .2s,border-color .2s}',
    '.sh-x:hover{color:#fff;border-color:#c9a227}',
    '.sh-head{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding-top:.3rem}',
    '.sh-head .sh-medal{width:78px}',
    '.sh-head .sh-name{font-size:1.25rem}',
    '.sh-tag{font-size:.62rem;font-weight:600;letter-spacing:.26em;color:#8d8670}',

    /* картинка 16:9 в золотой рамке */
    '.sh-frame{position:relative;width:100%;padding:6px;border-radius:16px;background:linear-gradient(135deg,#fff0b8,#c9a227 45%,#7a5f10 70%,#e6c457);box-shadow:0 0 26px rgba(201,162,39,.3)}',
    '.sh-media{position:relative;width:100%;aspect-ratio:16/9;border-radius:11px;overflow:hidden;background:#0a0a0f}',
    '.sh-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.sh-soon{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:.4rem;color:#c9a227;',
    'background:radial-gradient(70% 90% at 50% 0%,rgba(123,44,191,.22),transparent 70%),radial-gradient(60% 80% at 90% 100%,rgba(139,0,0,.24),transparent 70%),#0a0a0f}',
    '.sh-soon i{position:absolute;width:24px;height:24px;border:3px solid #c9a227}',
    '.sh-soon i:nth-child(1){left:12px;top:12px;border-right:0;border-bottom:0;border-top-left-radius:6px}',
    '.sh-soon i:nth-child(2){right:12px;top:12px;border-left:0;border-bottom:0;border-top-right-radius:6px}',
    '.sh-soon i:nth-child(3){left:12px;bottom:12px;border-right:0;border-top:0;border-bottom-left-radius:6px}',
    '.sh-soon i:nth-child(4){right:12px;bottom:12px;border-left:0;border-top:0;border-bottom-right-radius:6px}',
    '.sh-soon b{font-size:1.1rem;letter-spacing:.2em;font-weight:800}',
    '.sh-soon span{font-size:.62rem;letter-spacing:.26em;color:#8d8670}',

    '.sh-desc{margin:0;font-size:.86rem;line-height:1.75;color:#cfc8ae}',
    '.sh-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;padding:0 1rem;font:inherit;font-size:.86rem;font-weight:800;letter-spacing:.14em;text-decoration:none;color:#0a0a0f;',
    'border:1px solid #fff0b8;border-radius:14px;background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);',
    'box-shadow:0 0 24px rgba(201,162,39,.5),inset 0 1px 0 rgba(255,255,255,.75);transition:transform .25s,box-shadow .3s}',
    '.sh-go:active{transform:scale(.98)}',
    '@media (hover:hover){.sh-go:hover{transform:translateY(-2px);box-shadow:0 0 34px rgba(201,162,39,.8),inset 0 1px 0 rgba(255,255,255,.75)}}',
    '.sh-go[hidden]{display:none}',

    '@media (prefers-reduced-motion:reduce){.sh-modal,.sh-win,.sh-medal,.sh-card{transition-duration:.01ms!important}}',
    '@media print{.sh-modal{display:none!important}}'
  ].join('');

  var styleOn = false;
  function injectStyle() {
    if (styleOn) return;
    styleOn = true;
    var s = doc.createElement('style');
    s.id = 'sh-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ВИТРИНА И ОКНО
     ========================================================================== */
  var ui = {};
  var root = null;
  var cur = null;          // { item, section }
  var lastFocus = null;

  function medalNode(item) {
    var wrap = el('span', 'sh-medal');
    wrap.innerHTML = medalSvg(item);   // SVG строится кодом из конфига и встроенных знаков
    return wrap;
  }

  function descOf(item) {
    return lang() === 'en' ? (item.descEn || item.descRu || '') : (item.descRu || item.descEn || '');
  }

  function render() {
    if (!root) return;
    root.textContent = '';
    root.setAttribute('aria-label', t('hub'));
    ['ru', 'world'].forEach(function (key) {
      var list = SOCIAL_HUB_CONFIG[key];
      if (!list || !list.length) return;
      var sec = el('div', 'sh__sec');
      sec.appendChild(el('h3', 'sh__title', t(key)));
      var grid = el('div', 'sh__grid');
      list.forEach(function (item) {
        var card = el('button', 'sh-card');
        card.type = 'button';
        card.setAttribute('aria-label', t('card', item) + ' — ' + t(key));
        card.appendChild(medalNode(item));
        card.appendChild(el('span', 'sh-name', item.name));
        card.addEventListener('click', function () { openModal(item, key, card); });
        grid.appendChild(card);
      });
      sec.appendChild(grid);
      root.appendChild(sec);
    });
  }

  function softImage(item) {
    ui.media.textContent = '';
    var soon = el('div', 'sh-soon');
    for (var i = 0; i < 4; i++) soon.appendChild(doc.createElement('i'));
    soon.appendChild(el('b', null, item.name));
    soon.appendChild(el('span', null, t('imgSoon')));
    ui.media.appendChild(soon);                                   // пока файла нет — рамка-заглушка
    if (!item.image) return;
    var img = new Image();
    img.className = 'sh-img';
    img.alt = t('imgAlt', item);
    img.decoding = 'async';
    img.onload = function () {
      if (!cur || cur.item !== item) return;
      ui.media.textContent = '';
      ui.media.appendChild(img);
    };
    img.onerror = function () { /* остаётся стильная заглушка */ };
    img.src = item.image;
  }

  function fillModal() {
    if (!cur) return;
    var item = cur.item;
    ui.win.setAttribute('aria-label', t('dialog', item));
    ui.x.setAttribute('aria-label', t('close'));
    ui.head.textContent = '';
    ui.head.appendChild(medalNode(item));
    ui.head.appendChild(el('span', 'sh-name', item.name));
    ui.head.appendChild(el('span', 'sh-tag', t(cur.section)));
    ui.desc.textContent = descOf(item);
    var url = safeUrl(item.url);
    ui.go.hidden = !url;
    ui.go.href = url || '#';
    ui.go.textContent = t('go');
  }

  function buildModal() {
    if (ui.modal) return;
    ui.modal = el('div', 'sh-modal');
    ui.modal.setAttribute('aria-hidden', 'true');
    ui.win = el('div', 'sh-win');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    ui.x = el('button', 'sh-x', '×');
    ui.x.type = 'button';
    ui.x.addEventListener('click', closeModal);

    ui.head = el('div', 'sh-head');
    var frame = el('div', 'sh-frame');
    ui.media = el('div', 'sh-media');
    frame.appendChild(ui.media);
    ui.desc = el('p', 'sh-desc');
    ui.go = el('a', 'sh-go');
    ui.go.target = '_blank';
    ui.go.rel = 'noopener noreferrer';

    ui.win.appendChild(ui.x);
    ui.win.appendChild(ui.head);
    ui.win.appendChild(frame);
    ui.win.appendChild(ui.desc);
    ui.win.appendChild(ui.go);
    ui.modal.appendChild(ui.win);
    doc.body.appendChild(ui.modal);

    ui.modal.addEventListener('pointerdown', function (e) { if (e.target === ui.modal) closeModal(); });   // клик мимо окна
    ui.modal.addEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(ui.modal.querySelectorAll('button, a[href]'), function (n) { return !n.disabled && !n.hidden && n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0];
    var last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openModal(item, section, trigger) {
    buildModal();
    cur = { item: item, section: section };
    lastFocus = trigger || doc.activeElement;
    fillModal();
    softImage(item);
    ui.modal.setAttribute('aria-hidden', 'false');
    html.classList.add('sh-lock');
    window.requestAnimationFrame(function () {
      ui.modal.classList.add('is-open');
      window.setTimeout(function () { if (cur) (ui.go.hidden ? ui.x : ui.go).focus({ preventScroll: true }); }, 120);
    });
  }

  function closeModal() {
    if (!ui.modal || !cur) return;
    cur = null;
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    html.classList.remove('sh-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  /* ==========================================================================
     ПОИСК СТАРЫХ БЛОКОВ «РОССИЯ» И «ВЕСЬ МИР»
     ========================================================================== */
  var RE_RU = /^\s*(россия|russia)\b/i;
  var RE_WORLD = /^\s*(весь\s+мир|world|worldwide|global)\b/i;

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

  function findOld() {
    var heads = doc.querySelectorAll('h1,h2,h3,h4,h5,.section__title,.social__title,[class*="title"]');
    var hRu = null;
    var hWorld = null;
    for (var i = 0; i < heads.length; i++) {
      var tx = (heads[i].textContent || '').trim();
      if (tx.length > 40) continue;
      if (!hRu && RE_RU.test(tx)) hRu = heads[i];
      else if (!hWorld && RE_WORLD.test(tx)) hWorld = heads[i];
    }
    if (hRu && hWorld) {
      return [groupOf(hRu, hWorld), groupOf(hWorld, hRu)];
    }
    for (var j = 0; j < OLD_BLOCK_SELECTORS.length; j++) {
      var n = doc.querySelector(OLD_BLOCK_SELECTORS[j]);
      if (n) return [n];
    }
    return null;
  }

  var started = false;
  function init() {
    if (started || doc.querySelector('.sh')) return;
    var old = findOld();
    if (!old && pageKey() !== 'index' && pageKey() !== 'contact') return;
    if (!old) return;                                 // блока соцсетей на странице нет
    started = true;
    injectStyle();

    root = el('section', 'sh');
    var first = old[0];
    first.parentNode.insertBefore(root, first);       // витрина встаёт на место первого старого блока
    old.forEach(function (n) {
      // старые блоки скрываем, а не удаляем: их собственные скрипты продолжают работать без ошибок
      n.hidden = true;
      n.setAttribute('aria-hidden', 'true');
      n.style.display = 'none';
    });
    render();
  }

  // язык сайта изменился: обновляем заголовки, подписи и открытое окно
  function onLang() {
    if (!started) return;
    render();
    if (cur) { fillModal(); softImage(cur.item); }
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) onLang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineSocialHub = {
    version: '1.0.0',
    config: SOCIAL_HUB_CONFIG,
    close: closeModal
  };
})();
