/* ==========================================================================
   GILDSPINE — Stay Gold
   js/timeline.js  ·  Хронология Раскола / Хроники Вселенной

   Секция «ХРОНОЛОГИЯ МИРОЗДАНИЯ / CHRONICLES OF THE RIFT» встраивается на
   страницу вселенной (lore.html / universe.html) автоматически:
     1) после блока с 3D-картой (#archive / #world-map);
     2) иначе — перед футером; иначе — в конец <main>.

   • 6 эпох на горизонтальной прокручиваемой шкале с золотой линией прогресса;
     золотой индикатор плавно перетекает к выбранной эпохе;
   • крупная карточка эпохи под шкалой: хроника, ключевые события, места и
     привязанные к периоду персонажи (имена берутся из js/data.js, если он подключён);
   • акцентная подсветка меняется под цвет эпохи; эпоха VI — глитч-блокировка;
   • переключение: клик / тап, стрелки клавиатуры, свайп по карточке, кнопки ‹ ›;
   • язык RU / EN — из localStorage («gildspine-lang», как в js/i18n.js).

   Подключение (после js/data.js, необязательно):
     <script src="js/timeline.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineTimeline) return;

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';
  var START_EPOCH = 4; // открываем текущую эру («Первая частота»)

  /* ==========================================================================
     ПЕРСОНАЖИ (запасные имена; из js/data.js берутся фактические данные)
     ========================================================================== */
  var CHARS = {
    caster: { ru: 'Кастер', en: 'Caster' },
    oni: { ru: 'Они', en: 'Oni' },
    synth: { ru: 'Синт', en: 'Synth' },
    astra: { ru: 'Астра', en: 'Astra' },
    elis: { ru: 'Элис', en: 'Elis' },
    vector: { ru: 'Вектор', en: 'Vector' },
    shadow: { ru: 'Тень', en: 'Shadow' },
    echo: { ru: 'Эхо', en: 'Echo' }
  };

  /* ==========================================================================
     ЭПОХИ (RU / EN)
     ========================================================================== */
  var EPOCHS = [
    {
      id: 'golden', num: 'I', color: '#c9a227',
      node: { ru: 'Эра Золотого Стержня', en: 'Era of the Golden Rod' },
      title: { ru: 'Эра Золотого Стержня', en: 'The Era of the Golden Rod' },
      sub: { ru: 'Мир до Раскола', en: 'The world before the Rift' },
      text: {
        ru: [
          'Верхний и Нижний миры были единым целым. Золотой Стержень — вертикальная нить частот — пронизывал все ярусы: от золотисто-белых шпилей до самого сердца мира.',
          'Каждая нота находила отклик, а гармония была не искусством, а законом. Верхний Мир хранит это время как застывший свет — без гула, без теней, только чистая частота.'
        ],
        en: [
          'The Upper and Lower worlds were one whole. The Golden Rod — a vertical thread of frequencies — ran through every tier, from golden-white spires to the very heart of the world.',
          'Every note found its answer, and harmony was not an art but a law. The Upper World keeps that time as frozen light — no hum, no shadows, only pure frequency.'
        ]
      },
      events: {
        ru: ['Золотой Стержень соединяет все ярусы мироздания', 'Верхний и Нижний миры существуют как единое целое', 'Частоты звучат в чистой гармонии'],
        en: ['The Golden Rod joins every tier of creation', 'The Upper and Lower worlds exist as one', 'Frequencies sound in pure harmony']
      },
      places: { ru: ['Верхний Мир', 'Золотой Стержень', 'Ядро'], en: ['The Upper World', 'The Golden Rod', 'The Core'] },
      who: [], whoNote: { ru: 'Хроники не сохранили имён — герои ещё не пришли в мир.', en: 'The chronicles kept no names — the heroes had not yet come into the world.' }
    },
    {
      id: 'rift', num: 'II', color: '#8b0000',
      node: { ru: 'Великий Раскол', en: 'The Great Rift' },
      title: { ru: 'Великий Раскол', en: 'The Great Rift' },
      sub: { ru: 'Падение Каменного Свода', en: 'The fall of the Stone Vault' },
      text: {
        ru: [
          'Гармония треснула. Каменный Свод пал и навис над Нижним миром, отрезав его от неба, а единая реальность раскололась надвое.',
          'Земли под Сводом выгорели в багровые Пустоши. Оборванные частоты, лишённые тела, свернулись в холодный параллельный мир — так зародилась цифровая Матрица.'
        ],
        en: [
          'Harmony cracked. The Stone Vault fell and loomed over the Lower World, cutting it off from the sky, and the single reality split in two.',
          'The lands beneath the Vault burned into the crimson Wastelands. Severed frequencies, stripped of a body, curled into a cold parallel world — and so the digital Matrix was born.'
        ]
      },
      events: {
        ru: ['Каменный Свод падает и становится потолком Нижнего мира', 'Реальность разделяется на ярусы', 'Земли превращаются в багровые Пустоши', 'Из оборванных частот рождается Матрица'],
        en: ['The Stone Vault falls and becomes the ceiling of the Lower World', 'Reality is divided into tiers', 'The lands turn into the crimson Wastelands', 'The Matrix is born from severed frequencies']
      },
      places: { ru: ['Каменный Свод', 'Пустоши', 'Матрица'], en: ['The Stone Vault', 'The Wastelands', 'The Matrix'] },
      who: ['shadow'], whoNote: { ru: 'По преданию — единственный, кто остался в сердце мира.', en: 'By legend — the only one who remained at the heart of the world.' }
    },
    {
      id: 'neon', num: 'III', color: '#7b2cbf',
      node: { ru: 'Эпоха Неона и Руин', en: 'Age of Neon and Ruins' },
      title: { ru: 'Эпоха Неона и Руин', en: 'The Age of Neon and Ruins' },
      sub: { ru: 'Кварталы, Бункер и Город Астры', en: 'The Quarters, the Bunker and the City of Astra' },
      text: {
        ru: [
          'Под Сводом поднялись Неоновые Кварталы — перенаселённый, душный и громкий муравейник без настоящего неба. Свет вывесок заменил людям солнце.',
          'Они ушёл в скалы и спрятал в расщелине свой Бункер, а в тихой долине Пустошей расцвёл древний Город Астры — место силы, где природа срослась с руинами.'
        ],
        en: [
          'Beneath the Vault the Neon Quarters rose — an overcrowded, stifling, loud anthill with no real sky. The glow of signs replaced the sun.',
          'Oni withdrew into the rocks and hid a Bunker in a crevice, while in a quiet valley of the Wastelands the ancient City of Astra flourished — a place of power where nature merged with the ruins.'
        ]
      },
      events: {
        ru: ['Строительство Неоновых Кварталов под Каменным Сводом', 'Они уходит в горный Бункер', 'Расцвет Города Астры в тихой долине'],
        en: ['The Neon Quarters are built beneath the Stone Vault', 'Oni retreats into the mountain Bunker', 'The City of Astra blooms in a quiet valley']
      },
      places: { ru: ['Неоновые Кварталы', 'Бункер Они', 'Город Астры'], en: ['The Neon Quarters', 'Oni’s Bunker', 'The City of Astra'] },
      who: ['synth', 'oni', 'astra', 'elis'], whoNote: null
    },
    {
      id: 'core', num: 'IV', color: '#ffd700',
      node: { ru: 'Пробуждение в Ядре', en: 'Awakening in the Core' },
      title: { ru: 'Пробуждение в Ядре', en: 'The Awakening in the Core' },
      sub: { ru: 'Рождение Эхо', en: 'The birth of Echo' },
      text: {
        ru: [
          'В сердце мира, под слоем Пустошей, вспыхнул аномальный всплеск энергии. Золотая воронка Ядра загудела так, что дрогнули все ярусы.',
          'В этом гуле родилась Эхо. А на окраине Пустошей, откликаясь на бьющий в такт басу ритм, зародился культ Храма Ритма.'
        ],
        en: [
          'At the heart of the world, beneath the layer of the Wastelands, an anomalous surge of energy flared. The golden funnel of the Core droned so that every tier trembled.',
          'In that drone Echo was born. And on the edge of the Wastelands, answering a rhythm that struck in time with the bass, the cult of the Temple of Rhythm took shape.'
        ]
      },
      events: {
        ru: ['Аномальный всплеск энергии в Ядре', 'Рождение Эхо', 'Зарождение культа Храма Ритма'],
        en: ['An anomalous energy surge in the Core', 'The birth of Echo', 'The rise of the Temple of Rhythm cult']
      },
      places: { ru: ['Ядро', 'Храм Ритма'], en: ['The Core', 'The Temple of Rhythm'] },
      who: ['echo', 'shadow', 'vector'], whoNote: null
    },
    {
      id: 'first', num: 'V', color: '#38bdf8',
      node: { ru: '«Первая частота»', en: '“The First Frequency”' },
      title: { ru: '«Первая частота»', en: '“The First Frequency”' },
      sub: { ru: 'Текущая эра · Книга 1', en: 'The current era · Book 1' },
      text: {
        ru: [
          'Пути восьми героев пересекаются. Каждый из них слышит свой обрывок утраченного — и ни один не слышит всей мелодии.',
          'Начинается поиск потерянного резонанса: той самой частоты, что когда-то держала мир целым. Это эпоха, в которой мы живём вместе с первой книгой.'
        ],
        en: [
          'The paths of the eight heroes cross. Each hears their own fragment of what was lost — and none hears the whole melody.',
          'The search begins for the lost resonance: the very frequency that once held the world together. This is the era we live in together with the first book.'
        ]
      },
      events: {
        ru: ['Пересечение путей восьми героев', 'Поиск утраченного резонанса', 'Книга 1 — «Первая частота»'],
        en: ['The paths of the eight heroes cross', 'The search for the lost resonance', 'Book 1 — “The First Frequency”']
      },
      places: { ru: ['Все ярусы мироздания'], en: ['Every tier of the world'] },
      who: ['all'], whoNote: null
    },
    {
      id: 'sealed', num: 'VI', color: '#ff1e1e', locked: true,
      node: { ru: '[ DATA CORRUPTED ]', en: '[ DATA CORRUPTED ]' },
      title: { ru: '[ DATA CORRUPTED // ТОМА II–X ]', en: '[ DATA CORRUPTED // VOLUMES II–X ]' },
      sub: { ru: 'Засекреченная ветка будущего', en: 'A classified branch of the future' },
      text: {
        ru: [
          '[ ДАННЫЕ ПОВРЕЖДЕНЫ ] Хроники обрываются на полуслове. Последняя читаемая запись: «Алая Бездна отвечает на зов…»',
          'Тома II–X закрыты архивом. Ключ к расшифровке спрятан в частоте крови — Книга II «Кровь и частота».'
        ],
        en: [
          '[ DATA CORRUPTED ] The chronicles break off mid-word. The last legible record: “The Crimson Abyss answers the call…”',
          'Volumes II–X are sealed by the archive. The key to decryption is hidden in the frequency of blood — Book II “Blood and Frequency”.'
        ]
      },
      events: {
        ru: ['▓▓▓▓▓▓▓▓ ░░░░ ▓▓▓▓', '██████ ▒▒▒▒▒▒ ░░ ██████████', '[ ДОСТУП ЗАПРЕЩЁН ]'],
        en: ['▓▓▓▓▓▓▓▓ ░░░░ ▓▓▓▓', '██████ ▒▒▒▒▒▒ ░░ ██████████', '[ ACCESS DENIED ]']
      },
      places: { ru: ['[ REDACTED ]'], en: ['[ REDACTED ]'] },
      who: [], whoNote: null,
      cta: { ru: 'К книге II →', en: 'To Book II →', href: 'book.html#subscribe' }
    }
  ];

  var TXT = {
    ru: {
      eyebrow: '// АРХИВ РАСКОЛА', title: 'ХРОНОЛОГИЯ МИРОЗДАНИЯ', subtitle: 'CHRONICLES OF THE RIFT',
      lead: 'Шесть эпох одной вселенной. Выберите эпоху на шкале — хроника и герои того времени проявятся ниже.',
      era: 'ЭПОХА', events: 'КЛЮЧЕВЫЕ СОБЫТИЯ', places: 'МЕСТА', who: 'ПЕРСОНАЖИ ЭПОХИ',
      scale: 'Шкала эпох', prev: 'Предыдущая эпоха', next: 'Следующая эпоха', of: 'из', redacted: '██████'
    },
    en: {
      eyebrow: '// ARCHIVE OF THE RIFT', title: 'CHRONICLES OF THE RIFT', subtitle: 'TIMELINE OF CREATION',
      lead: 'Six epochs of one universe. Pick an epoch on the scale — the chronicle and the heroes of that time appear below.',
      era: 'EPOCH', events: 'KEY EVENTS', places: 'PLACES', who: 'CHARACTERS OF THE EPOCH',
      scale: 'Scale of epochs', prev: 'Previous epoch', next: 'Next epoch', of: 'of', redacted: '██████'
    }
  };

  /* ==========================================================================
     УТИЛИТЫ
     ========================================================================== */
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

  function t(key) { return (TXT[lang()] || TXT.ru)[key] || key; }
  function loc(f) { return f && typeof f === 'object' && !Array.isArray(f) ? (f[lang()] || f.ru) : f; }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function hexRgb(hex) {
    var n = parseInt(hex.replace('#', ''), 16);
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }

  // имена персонажей эпохи: из js/data.js (если есть), иначе запасные
  function dataChars() {
    var d = window.GildspineData;
    return d && Array.isArray(d.characters) ? d.characters : null;
  }

  function charName(c) {
    var d = window.GildspineData;
    if (d && typeof d.tr === 'function') return String(d.tr(c.name || c.title || c.id || ''));
    var n = c.name;
    return String(n && typeof n === 'object' ? (n[lang()] || n.ru) : (n || c.id || ''));
  }

  function resolveWho(keys) {
    var list = dataChars();
    var out = [];
    if (keys.indexOf('all') !== -1) {
      if (list && list.length) {
        list.slice(0, 8).forEach(function (c) { out.push({ name: charName(c), color: abyssColor(c) }); });
      } else {
        Object.keys(CHARS).forEach(function (k) { out.push({ name: CHARS[k][lang()], color: null }); });
      }
      return out;
    }
    keys.forEach(function (k) {
      var alias = CHARS[k];
      var hit = null;
      if (list) {
        list.forEach(function (c) {
          if (hit) return;
          var nm = charName(c).toLowerCase();
          var id = String(c.id || '').toLowerCase();
          if (nm === alias.ru.toLowerCase() || nm === alias.en.toLowerCase() || id.indexOf(k) !== -1) hit = c;
        });
      }
      out.push({ name: hit ? charName(hit) : alias[lang()], color: hit ? abyssColor(hit) : null });
    });
    return out;
  }

  function abyssColor(c) {
    var d = window.GildspineData;
    if (c && c.abyss && d && typeof d.getAbyssById === 'function') {
      var a = d.getAbyssById(c.abyss);
      if (a && a.color) return a.color;
    }
    return null;
  }

  var GLYPHS = '█▓▒░#@%&§Ξ▌▐░▒';
  function corrupt(s, p) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      out += (ch !== ' ' && Math.random() < p) ? GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)) : ch;
    }
    return out;
  }

  /* ==========================================================================
     СТИЛИ
     ========================================================================== */
  var CSS = [
    '@property --tl-c{syntax:"<color>";inherits:true;initial-value:#c9a227}',
    '.tl{--tl-c:#c9a227;position:relative;padding:clamp(3rem,7vw,5.5rem) 0;overflow:hidden;transition:--tl-c .8s ease;',
    "font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8;",
    'background:radial-gradient(60% 50% at 50% 0%,rgba(123,44,191,.12),transparent 70%),radial-gradient(50% 40% at 100% 100%,rgba(139,0,0,.12),transparent 70%)}',
    '.tl *{box-sizing:border-box}',
    '.tl__inner{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '.tl__head{text-align:center;margin-bottom:clamp(1.6rem,4vw,2.6rem)}',
    '.tl__eyebrow{margin:0 0 .7rem;font-size:.7rem;font-weight:500;letter-spacing:.3em;color:#7b2cbf;text-shadow:0 0 12px rgba(123,44,191,.7)}',
    ".tl__title{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.5rem,1rem + 2.4vw,2.6rem);font-weight:700;letter-spacing:.14em;line-height:1.25;",
    'color:#e9e6df;text-shadow:0 0 28px rgba(201,162,39,.3);overflow-wrap:anywhere}',
    '.tl__subtitle{margin:.5rem 0 0;font-size:.78rem;font-weight:600;letter-spacing:.34em;color:var(--tl-c);text-shadow:0 0 14px var(--tl-c)}',
    '.tl__lead{max-width:62ch;margin:1rem auto 0;font-size:.9rem;line-height:1.7;color:#a09eae}',

    /* шкала эпох: горизонтальная прокрутка на узких экранах */
    '.tl__track{position:relative;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:#8a6d12 transparent;-webkit-overflow-scrolling:touch;',
    'padding:.5rem 0 1rem;scroll-snap-type:x proximity}',
    '.tl__rail{position:relative;display:grid;grid-template-columns:repeat(6,1fr);min-width:900px}',
    '@media (min-width:960px){.tl__rail{min-width:0}}',
    '.tl__line,.tl__fill{position:absolute;top:21px;left:calc(100% / 12);height:2px;border-radius:2px;pointer-events:none}',
    '.tl__line{width:calc(100% / 6 * 5);background:linear-gradient(90deg,rgba(201,162,39,.22),rgba(123,44,191,.22),rgba(139,0,0,.22))}',
    '.tl__fill{width:0;background:linear-gradient(90deg,#8b0000,var(--tl-c));box-shadow:0 0 12px var(--tl-c);transition:width .9s cubic-bezier(.22,1,.36,1)}',
    '.tl__orb{position:absolute;top:22px;left:calc(100% / 12);width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;pointer-events:none;z-index:2;',
    'background:radial-gradient(circle at 35% 30%,#fff7d0,var(--tl-c) 55%,rgba(0,0,0,.4));box-shadow:0 0 22px var(--tl-c),0 0 50px var(--tl-c);',
    'transition:left .9s cubic-bezier(.22,1,.36,1)}',
    '.tl__orb::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid var(--tl-c);opacity:.7;animation:tl-ring 2.2s ease-out infinite}',
    '@keyframes tl-ring{0%{transform:scale(.7);opacity:.8}100%{transform:scale(1.8);opacity:0}}',

    /* маркеры эпох */
    '.tl-node{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:0 .35rem;font:inherit;color:#8d8670;text-align:center;cursor:pointer;',
    'background:none;border:0;scroll-snap-align:center;-webkit-tap-highlight-color:transparent;transition:color .35s}',
    '.tl-node:focus-visible{outline:2px solid #e6c457;outline-offset:4px;border-radius:6px}',
    '.tl-node__dot{position:relative;display:block;width:22px;height:22px;transform:rotate(45deg) scale(.82);border:2px solid var(--c);border-radius:4px;',
    'background:#0a0a0f;box-shadow:0 0 10px rgba(var(--rgb),.45);transition:transform .45s cubic-bezier(.34,1.56,.64,1),background .4s,box-shadow .4s}',
    '.tl-node__dot::after{content:"";position:absolute;inset:4px;background:var(--c);opacity:.35;border-radius:1px;transition:opacity .35s}',
    '.tl-node:hover .tl-node__dot{transform:rotate(45deg) scale(1)}',
    '.tl-node[aria-selected="true"] .tl-node__dot{transform:rotate(45deg) scale(1.08);background:var(--c);box-shadow:0 0 20px rgba(var(--rgb),.9)}',
    '.tl-node[aria-selected="true"] .tl-node__dot::after{opacity:0}',
    '.tl-node__num{margin-top:.2rem;font-size:.66rem;font-weight:700;letter-spacing:.24em;color:var(--c)}',
    '.tl-node__name{max-width:15ch;font-size:.72rem;font-weight:500;line-height:1.35;letter-spacing:.03em}',
    '.tl-node:hover,.tl-node[aria-selected="true"]{color:#f1e6bb}',
    '.tl-node[aria-selected="true"] .tl-node__name{text-shadow:0 0 12px rgba(var(--rgb),.8)}',

    /* глитч эпохи VI */
    '.tl-glitch{position:relative;display:inline-block;animation:tl-jit 3.2s steps(1) infinite}',
    '.tl-glitch::before,.tl-glitch::after{content:attr(data-text);position:absolute;left:0;top:0;width:100%;overflow:hidden;pointer-events:none;opacity:.85}',
    '.tl-glitch::before{color:#ff1e1e;transform:translate(-2px,0);clip-path:inset(0 0 55% 0);animation:tl-sl1 2.1s steps(1) infinite}',
    '.tl-glitch::after{color:#38bdf8;transform:translate(2px,0);clip-path:inset(55% 0 0 0);animation:tl-sl2 1.7s steps(1) infinite}',
    '@keyframes tl-jit{0%,92%,100%{transform:none}93%{transform:translate(2px,-1px) skewX(6deg)}95%{transform:translate(-2px,1px)}97%{transform:translate(1px,0) skewX(-5deg)}}',
    '@keyframes tl-sl1{0%{clip-path:inset(0 0 60% 0)}25%{clip-path:inset(30% 0 35% 0)}50%{clip-path:inset(10% 0 70% 0)}75%{clip-path:inset(55% 0 10% 0)}100%{clip-path:inset(0 0 60% 0)}}',
    '@keyframes tl-sl2{0%{clip-path:inset(60% 0 0 0)}30%{clip-path:inset(20% 0 55% 0)}60%{clip-path:inset(70% 0 5% 0)}100%{clip-path:inset(60% 0 0 0)}}',

    /* карточка выбранной эпохи */
    '.tl__card{position:relative;overflow:hidden;padding:clamp(1.2rem,3.5vw,2.2rem);border:1px solid rgba(255,255,255,.08);border-left:3px solid var(--tl-c);border-radius:6px;',
    'background:linear-gradient(180deg,rgba(24,24,36,.95),rgba(12,12,19,.98));box-shadow:0 18px 50px rgba(0,0,0,.5),0 0 40px rgba(0,0,0,.3),-6px 0 30px -10px var(--tl-c);',
    'touch-action:pan-y;transition:opacity .22s ease,transform .22s ease}',
    '.tl__card::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 120% at 0 0,var(--tl-c),transparent 60%);opacity:.12}',
    '.tl__card.is-out{opacity:0;transform:translateY(8px)}',
    '.tl__card.is-locked::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px);opacity:.7}',
    '.tl__card>*{position:relative}',
    '.tl__era{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:0 0 .6rem;font-size:.7rem;font-weight:700;letter-spacing:.26em;color:var(--tl-c);text-shadow:0 0 12px var(--tl-c)}',
    '.tl__era span{padding:.2rem .6rem;color:#a09eae;font-weight:500;letter-spacing:.08em;border:1px solid rgba(255,255,255,.14);border-radius:999px;text-shadow:none}',
    ".tl__ctitle{margin:0 0 1.1rem;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.25rem,1rem + 1.6vw,2rem);font-weight:700;letter-spacing:.08em;line-height:1.3;color:#f1ece0;overflow-wrap:anywhere}",
    '.tl__cols{display:grid;gap:1.4rem}',
    '@media (min-width:900px){.tl__cols{grid-template-columns:1.35fr 1fr;gap:2.4rem}}',
    '.tl__text{margin:0 0 .9rem;font-size:.95rem;line-height:1.8;color:#cfc8ae}',
    '.tl__h{margin:0 0 .6rem;font-size:.66rem;font-weight:700;letter-spacing:.24em;color:#8d8670}',
    '.tl__list{margin:0 0 1.2rem;padding:0;list-style:none;display:grid;gap:.5rem}',
    '.tl__list li{position:relative;padding-left:1.3rem;font-size:.82rem;line-height:1.55;color:#bdb8a3}',
    '.tl__list li::before{content:"◈";position:absolute;left:0;top:0;color:var(--tl-c);font-size:.75rem}',
    '.tl__tags,.tl__who{display:flex;flex-wrap:wrap;gap:.45rem;margin:0 0 1.1rem}',
    '.tl__tag{padding:.3rem .7rem;font-size:.7rem;letter-spacing:.04em;color:#cfc8ae;border:1px solid rgba(255,255,255,.14);border-radius:999px;background:rgba(255,255,255,.04)}',
    '.tl__chip{min-height:36px;padding:.3rem .85rem;font:inherit;font-size:.74rem;font-weight:600;letter-spacing:.05em;color:var(--cc,var(--tl-c));cursor:pointer;',
    'border:1px solid var(--cc,var(--tl-c));border-radius:999px;background:rgba(10,10,15,.6);transition:background .25s,box-shadow .3s,color .25s}',
    '.tl__chip:hover{background:rgba(255,255,255,.08);box-shadow:0 0 16px var(--cc,var(--tl-c));color:#fff}',
    '.tl__chip:focus-visible,.tl__navb:focus-visible,.tl__cta:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '.tl__note{margin:0 0 1rem;font-size:.76rem;line-height:1.6;font-style:italic;color:#8d8670}',
    '.tl__cta{display:inline-flex;align-items:center;min-height:42px;padding:0 1.1rem;font-size:.74rem;font-weight:700;letter-spacing:.14em;color:#ff6a6a;text-decoration:none;',
    'border:1px solid #ff1e1e;border-radius:4px;background:rgba(139,0,0,.2);transition:background .25s,box-shadow .3s}',
    '.tl__cta:hover{background:rgba(139,0,0,.45);box-shadow:0 0 22px rgba(255,30,30,.5);color:#fff}',
    /* проявление текста */
    '.tl__card.is-in .tl-rev{animation:tl-rev .7s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i,0) * 90ms)}',
    '@keyframes tl-rev{from{opacity:0;transform:translateY(12px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}',
    '.tl-flash{animation:tl-pulse 1.6s ease-out}',
    '@keyframes tl-pulse{0%{box-shadow:0 0 0 0 rgba(201,162,39,.9)}100%{box-shadow:0 0 0 24px rgba(201,162,39,0)}}',

    /* навигация ‹ › для телефонов */
    '.tl__nav{display:flex;align-items:center;justify-content:center;gap:1rem;margin-top:1rem}',
    '.tl__navb{display:grid;place-items:center;width:46px;height:46px;padding:0;font:inherit;font-size:1.3rem;line-height:1;color:var(--tl-c);cursor:pointer;',
    'background:rgba(10,10,15,.7);border:1px solid var(--tl-c);border-radius:50%;transition:box-shadow .3s,opacity .25s}',
    '.tl__navb:hover:not(:disabled){box-shadow:0 0 18px var(--tl-c)}',
    '.tl__navb:disabled{opacity:.3;cursor:default}',
    '.tl__count{min-width:6ch;text-align:center;font-size:.76rem;letter-spacing:.2em;color:#a09eae}',
    '@media (prefers-reduced-motion:reduce){.tl,.tl *,.tl *::before,.tl *::after{animation:none!important;transition-duration:.01ms!important}}',
    '@media print{.tl__track{overflow:visible}.tl__nav{display:none}}'
  ].join('');

  var styleOn = false;
  function injectStyle() {
    if (styleOn) return;
    styleOn = true;
    var s = doc.createElement('style');
    s.id = 'tl-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     СОСТОЯНИЕ И РАЗМЕТКА
     ========================================================================== */
  var ui = {};
  var nodes = [];
  var cur = -1;
  var glitchTimer = 0;
  var swapTimer = 0;

  function build() {
    injectStyle();

    var section = el('section', 'tl');
    section.id = 'chronicles';
    section.setAttribute('aria-labelledby', 'tl-title');
    var inner = el('div', 'tl__inner');

    var head = el('header', 'tl__head');
    ui.eyebrow = el('p', 'tl__eyebrow');
    ui.title = el('h2', 'tl__title');
    ui.title.id = 'tl-title';
    ui.subtitle = el('p', 'tl__subtitle');
    ui.lead = el('p', 'tl__lead');
    head.appendChild(ui.eyebrow);
    head.appendChild(ui.title);
    head.appendChild(ui.subtitle);
    head.appendChild(ui.lead);

    // шкала эпох
    ui.track = el('div', 'tl__track');
    ui.track.setAttribute('role', 'tablist');
    ui.rail = el('div', 'tl__rail');
    ui.rail.appendChild(el('div', 'tl__line'));
    ui.fill = el('div', 'tl__fill');
    ui.orb = el('div', 'tl__orb');
    ui.rail.appendChild(ui.fill);
    ui.rail.appendChild(ui.orb);

    EPOCHS.forEach(function (ep, i) {
      var b = el('button', 'tl-node');
      b.type = 'button';
      b.id = 'tl-tab-' + ep.id;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'tl-card');
      b.setAttribute('aria-selected', 'false');
      b.tabIndex = -1;
      b.style.setProperty('--c', ep.color);
      b.style.setProperty('--rgb', hexRgb(ep.color));
      b.appendChild(el('span', 'tl-node__dot'));
      b.appendChild(el('span', 'tl-node__num', ep.num));
      var name = el('span', 'tl-node__name');
      b.appendChild(name);
      b.addEventListener('click', function () { select(i, true); });
      ui.rail.appendChild(b);
      nodes.push({ btn: b, name: name });
    });
    ui.track.appendChild(ui.rail);
    ui.track.addEventListener('keydown', onKey);

    // карточка
    ui.card = el('article', 'tl__card');
    ui.card.id = 'tl-card';
    ui.card.setAttribute('role', 'tabpanel');
    ui.card.setAttribute('aria-live', 'polite');
    bindSwipe(ui.card);

    // кнопки ‹ ›
    var nav = el('nav', 'tl__nav');
    ui.prev = el('button', 'tl__navb', '‹');
    ui.prev.type = 'button';
    ui.next = el('button', 'tl__navb', '›');
    ui.next.type = 'button';
    ui.count = el('span', 'tl__count');
    ui.prev.addEventListener('click', function () { select(cur - 1, true); });
    ui.next.addEventListener('click', function () { select(cur + 1, true); });
    nav.appendChild(ui.prev);
    nav.appendChild(ui.count);
    nav.appendChild(ui.next);

    inner.appendChild(head);
    inner.appendChild(ui.track);
    inner.appendChild(ui.card);
    inner.appendChild(nav);
    section.appendChild(inner);
    ui.section = section;
  }

  function labels() {
    ui.eyebrow.textContent = t('eyebrow');
    ui.title.textContent = t('title');
    ui.subtitle.textContent = t('subtitle');
    ui.lead.textContent = t('lead');
    ui.track.setAttribute('aria-label', t('scale'));
    ui.prev.setAttribute('aria-label', t('prev'));
    ui.next.setAttribute('aria-label', t('next'));
    EPOCHS.forEach(function (ep, i) {
      var n = nodes[i].name;
      n.textContent = '';
      if (ep.locked) {
        var g = el('span', 'tl-glitch', loc(ep.node));
        g.setAttribute('data-text', loc(ep.node));
        n.appendChild(g);
      } else {
        n.textContent = loc(ep.node);
      }
    });
    updateNav();
  }

  /* ---------- шкала: индикатор, линия, прокрутка только самой шкалы ---------- */
  function updateRail() {
    ui.fill.style.width = 'calc(100% / 6 * ' + cur + ')';
    ui.orb.style.left = 'calc(100% / 6 * ' + (cur + 0.5) + ')';
    nodes.forEach(function (n, i) {
      var on = i === cur;
      n.btn.setAttribute('aria-selected', on ? 'true' : 'false');
      n.btn.tabIndex = on ? 0 : -1;
    });
    ui.section.style.setProperty('--tl-c', EPOCHS[cur].color); // акцент плавно меняется (@property)
    centerNode(cur);
    updateNav();
  }

  function centerNode(i) {
    var b = nodes[i].btn;
    var left = b.offsetLeft + ui.rail.offsetLeft - (ui.track.clientWidth - b.offsetWidth) / 2;
    left = clamp(left, 0, Math.max(0, ui.track.scrollWidth - ui.track.clientWidth));
    if (typeof ui.track.scrollTo === 'function') {
      try { ui.track.scrollTo({ left: left, behavior: reduced() ? 'auto' : 'smooth' }); return; } catch (e) { /* ниже */ }
    }
    ui.track.scrollLeft = left;
  }

  function updateNav() {
    if (cur < 0) return;
    ui.prev.disabled = cur === 0;
    ui.next.disabled = cur === EPOCHS.length - 1;
    ui.count.textContent = (cur + 1) + ' / ' + EPOCHS.length;
  }

  /* ---------- карточка эпохи ---------- */
  function stopGlitch() {
    window.clearInterval(glitchTimer);
    glitchTimer = 0;
  }

  function renderCard() {
    stopGlitch();
    var ep = EPOCHS[cur];
    var card = ui.card;
    card.textContent = '';
    card.classList.toggle('is-locked', !!ep.locked);
    card.setAttribute('aria-labelledby', 'tl-tab-' + ep.id);

    var idx = 0;
    function rev(node) { node.classList.add('tl-rev'); node.style.setProperty('--i', String(idx++)); return node; }
    var corruptNodes = [];

    var era = rev(el('p', 'tl__era', t('era') + ' ' + ep.num));
    era.appendChild(el('span', null, loc(ep.sub)));
    card.appendChild(era);

    var title = rev(el('h3', 'tl__ctitle'));
    if (ep.locked) {
      var g = el('span', 'tl-glitch', loc(ep.title));
      g.setAttribute('data-text', loc(ep.title));
      title.appendChild(g);
    } else {
      title.textContent = loc(ep.title);
    }
    card.appendChild(title);

    var cols = el('div', 'tl__cols');
    var left = el('div', 'tl__colL');
    var right = el('div', 'tl__colR');

    loc(ep.text).forEach(function (p) {
      var n = rev(el('p', 'tl__text', p));
      if (ep.locked) { n.setAttribute('data-orig', p); corruptNodes.push(n); }
      left.appendChild(n);
    });

    // привязанные к эпохе персонажи
    var whoBox = rev(el('div'));
    whoBox.appendChild(el('h4', 'tl__h', t('who')));
    var who = el('div', 'tl__who');
    if (ep.locked) {
      for (var k = 0; k < 3; k++) who.appendChild(el('span', 'tl__tag', t('redacted')));
    } else if (ep.who.length) {
      resolveWho(ep.who).forEach(function (c) {
        var chip = el('button', 'tl__chip', c.name);
        chip.type = 'button';
        if (c.color) chip.style.setProperty('--cc', c.color);
        chip.addEventListener('click', function () { goToCharacter(c.name); });
        who.appendChild(chip);
      });
    }
    whoBox.appendChild(who);
    if (!ep.locked && !ep.who.length && ep.whoNote) whoBox.appendChild(el('p', 'tl__note', loc(ep.whoNote)));
    else if (!ep.locked && ep.whoNote && ep.who.length) whoBox.appendChild(el('p', 'tl__note', loc(ep.whoNote)));
    left.appendChild(whoBox);

    var evBox = rev(el('div'));
    evBox.appendChild(el('h4', 'tl__h', t('events')));
    var ul = el('ul', 'tl__list');
    loc(ep.events).forEach(function (ev) {
      var li = el('li', null, ev);
      if (ep.locked) { li.setAttribute('data-orig', ev); corruptNodes.push(li); }
      ul.appendChild(li);
    });
    evBox.appendChild(ul);
    right.appendChild(evBox);

    var plBox = rev(el('div'));
    plBox.appendChild(el('h4', 'tl__h', t('places')));
    var tags = el('div', 'tl__tags');
    loc(ep.places).forEach(function (pl) { tags.appendChild(el('span', 'tl__tag', pl)); });
    plBox.appendChild(tags);
    right.appendChild(plBox);

    if (ep.cta) {
      var a = rev(el('a', 'tl__cta', loc(ep.cta)));
      a.href = ep.cta.href;
      right.appendChild(a);
    }

    cols.appendChild(left);
    cols.appendChild(right);
    card.appendChild(cols);

    // эпоха VI: текст «дрожит» — часть символов случайно портится
    if (ep.locked && !reduced()) {
      glitchTimer = window.setInterval(function () {
        corruptNodes.forEach(function (n) { n.textContent = corrupt(n.getAttribute('data-orig'), 0.07); });
      }, 160);
    }
  }

  // переход к карточке персонажа в галерее страницы (если она есть)
  function goToCharacter(name) {
    var grid = doc.getElementById('char-grid');
    var target = null;
    if (grid) {
      Array.prototype.forEach.call(grid.children, function (c) {
        if (!target && (c.textContent || '').toLowerCase().indexOf(String(name).toLowerCase()) !== -1) target = c;
      });
    }
    var dest = target || doc.getElementById('characters');
    if (!dest) return;
    dest.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: target ? 'center' : 'start' });
    if (target) {
      target.classList.remove('tl-flash');
      void target.offsetWidth;
      target.classList.add('tl-flash');
      window.setTimeout(function () { target.classList.remove('tl-flash'); }, 1700);
    }
  }

  /* ---------- выбор эпохи ---------- */
  function select(i, user) {
    i = clamp(i, 0, EPOCHS.length - 1);
    if (i === cur) return;
    var first = cur < 0;
    cur = i;
    updateRail();
    window.clearTimeout(swapTimer);
    if (first || reduced()) {
      renderCard();
      return;
    }
    ui.card.classList.remove('is-in');
    ui.card.classList.add('is-out');
    swapTimer = window.setTimeout(function () {
      renderCard();
      ui.card.classList.remove('is-out');
      ui.card.classList.add('is-in'); // текст плавно проявляется по очереди
      window.setTimeout(function () { ui.card.classList.remove('is-in'); }, 1200);
    }, 220);
    if (user && ui.track.contains(doc.activeElement)) nodes[cur].btn.focus({ preventScroll: true });
  }

  function onKey(e) {
    var n = cur;
    if (e.key === 'ArrowRight') n = cur + 1;
    else if (e.key === 'ArrowLeft') n = cur - 1;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = EPOCHS.length - 1;
    else return;
    e.preventDefault();
    select(n, true);
    nodes[cur].btn.focus({ preventScroll: true }); // фокус не должен двигать страницу
  }

  // свайп по карточке: влево — следующая эпоха, вправо — предыдущая
  function bindSwipe(card) {
    var sx = 0;
    var sy = 0;
    var active = false;
    card.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      active = true;
      sx = e.clientX;
      sy = e.clientY;
    });
    card.addEventListener('pointerup', function (e) {
      if (!active) return;
      active = false;
      var dx = e.clientX - sx;
      var dy = e.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dy) < 45) select(cur + (dx < 0 ? 1 : -1), true);
    });
    card.addEventListener('pointercancel', function () { active = false; });
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ В СТРАНИЦУ
     ========================================================================== */
  function place(section) {
    var archive = doc.getElementById('archive');
    if (archive && archive.parentNode) { archive.parentNode.insertBefore(section, archive.nextSibling); return; }

    var map = doc.getElementById('world-map') || doc.querySelector('.l3d-map');
    var host = map && map.closest ? map.closest('section') : null;
    if (host && host.parentNode) { host.parentNode.insertBefore(section, host.nextSibling); return; }

    var footer = doc.querySelector('.site-footer, footer');
    if (footer && footer.parentNode) { footer.parentNode.insertBefore(section, footer); return; }

    (doc.querySelector('main') || doc.body).appendChild(section);
  }

  var started = false;
  function init() {
    if (started || doc.getElementById('chronicles')) return;
    started = true;
    build();
    labels();
    place(ui.section);
    select(START_EPOCH, false);
  }

  // язык сайта изменился: перерисовываем подписи и карточку
  doc.addEventListener('gildspine:languagechange', function () {
    if (!started) return;
    labels();
    renderCard();
  });
  window.addEventListener('storage', function (e) {
    if (e.key === LANG_KEY && started) { labels(); renderCard(); }
  });
  // галерея персонажей перерисовывается при смене языка — обновим имена в чипах
  window.addEventListener('resize', function () { if (started && cur >= 0) centerNode(cur); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineTimeline = {
    version: '1.0.0',
    select: function (i) { init(); select(i, false); },
    epochs: EPOCHS.map(function (e) { return e.id; })
  };
})();
