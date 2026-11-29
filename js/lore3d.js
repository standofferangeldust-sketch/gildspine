/* ==========================================================================
   GILDSPINE — Stay Gold
   js/lore3d.js  ·  Интерактивные 3D-артефакты страницы Вселенной (lore.html)

   1. Многоярусная 3D-диорама мироздания вместо заглушки карты мира (#world-map):
      Золотой Стержень (нить частот) и 8 зон:
        1 Верхний Мир · 2 Каменный Свод и Неоновые Кварталы · 3 Пустоши ·
        4 Город Астры · 5 Храм Ритма · 6 Бункер Они · 7 Ядро · 8 Цифровой мир Матрицы
      Вращение мышью / пальцем, подсветка выбранной локации.
   2. «Телепорт внутрь»: при выборе зоны камера подлетает, ныряет в неё и открывается
      детальное окружение для осмотра на 360° (тяните, чтобы осмотреться).
      «0 Обзор» плавно возвращает камеру на общий вид вселенной.
   3. Кинематографичная графика: постобработка Bloom (EffectComposer + RenderPass +
      UnrealBloomPass из jsDelivr), динамический FogExp2, PBR-материалы, точечные
      источники света, живые системы частиц.
   4. Рельеф Нижнего Мира: высокоплотная сетка (128+ сегментов), многослойный шум,
      vertexColors (обсидиан #121016, багровый камень #4a0808, золотые прожилки #c9a227).
   5. Компактный 3D-компас «Четыре Бездны» в блоке #abysses: клик по полюсу включает
      Бездну в карточках и подсвечивает её персонажей в галерее ниже (и наоборот).

   Раскладка блока карты (в обычном потоке страницы, без перекрытий):
      канвас  →  панель кнопок зон (0 Обзор … 8)  →  широкая карточка описания.

   ПОДКЛЮЧЕНИЕ (после js/data.js):
     <script src="js/lore3d.js" defer></script>

   • Three.js r149 и модули постобработки подгружаются динамически с jsDelivr.
     Если модули недоступны — сцена рисуется без bloom.
   • WebGLRenderer: alpha + antialias: true; setPixelRatio(min(devicePixelRatio, 2)).
   • Рендер на паузе вне экрана и в фоновой вкладке; prefers-reduced-motion —
     без автоповорота и с мгновенными перелётами. Нет WebGL — остаётся прежняя заглушка.
   • Колесо мыши страницу не перехватывает: масштаб — Ctrl + колесо / щипок пальцами.
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineLore3D) return;

  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
  var POST_BASE = 'https://cdn.jsdelivr.net/npm/three@0.149.0/examples/js/';
  var POST_FILES = [
    'shaders/CopyShader.js',
    'shaders/LuminosityHighPassShader.js',
    'postprocessing/EffectComposer.js',
    'postprocessing/RenderPass.js',
    'postprocessing/ShaderPass.js',
    'postprocessing/MaskPass.js',
    'postprocessing/UnrealBloomPass.js'
  ];

  var doc = document;
  var html = doc.documentElement;

  /* ------------------------------------------------------------------------
     УТИЛИТЫ
     ------------------------------------------------------------------------ */
  function $(sel, root) { return (root || doc).querySelector(sel); }

  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function smoother(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function noop() {}

  function seeded(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function isMobile() {
    var ua = navigator.userAgent || '';
    var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return !!(coarse || ios || /Android/i.test(ua) || window.innerWidth < 768);
  }

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function getLang() {
    try {
      var api = window.GildspineI18n;
      if (api && typeof api.getLang === 'function') {
        var l = api.getLang();
        if (l === 'ru' || l === 'en') return l;
      }
    } catch (e) { /* дальше */ }
    return (html.getAttribute('lang') || '').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ru';
  }

  function D() { return window.GildspineData || null; }

  function tr(field) {
    var d = D();
    if (d && typeof d.tr === 'function') return d.tr(field);
    if (typeof field === 'string') return field;
    return (field && (field[getLang()] || field.ru)) || '';
  }

  function safe(name, fn) {
    try {
      return fn();
    } catch (err) {
      if (window.console && console.warn) console.warn('[lore3d] ' + name + ':', err);
      return null;
    }
  }

  function buildProfile() {
    var mobile = isMobile();
    var conn = navigator.connection || {};
    var saver = !!conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2);
    return {
      mobile: mobile,
      fps: saver ? 30 : 60,
      rings: 128,                       // рельеф: минимум 128 × 128 сегментов
      segs: mobile ? 160 : 192,
      groundSeg: 128,                   // сетки рельефа внутри локаций
      towers: mobile ? 52 : 78,
      ruins: mobile ? 16 : 28,
      coreN: mobile ? 1800 : 3200,
      shards: mobile ? 12 : 16,
      cables: mobile ? 30 : 46,
      dust: mobile ? 70 : 140,
      fireflies: mobile ? 30 : 50,
      floaters: mobile ? 0.6 : 1,       // множитель числа частиц внутри локаций
      bloom: mobile ? 0.8 : 1
    };
  }

  /* ------------------------------------------------------------------------
     ШУМ
     ------------------------------------------------------------------------ */
  function hash2(ix, iz) {
    var h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function vnoise(x, z) {
    var ix = Math.floor(x);
    var iz = Math.floor(z);
    var fx = x - ix;
    var fz = z - iz;
    var u = fx * fx * (3 - 2 * fx);
    var v = fz * fz * (3 - 2 * fz);
    var a = hash2(ix, iz);
    var b = hash2(ix + 1, iz);
    var c = hash2(ix, iz + 1);
    var d = hash2(ix + 1, iz + 1);
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  }

  function fbm(x, z, oct) {
    var s = 0;
    var a = 0.5;
    var f = 1;
    var n = 0;
    for (var i = 0; i < oct; i++) {
      s += a * vnoise(x * f, z * f);
      n += a;
      a *= 0.5;
      f *= 2.03;
    }
    return s / n;
  }

  function ridged(x, z, oct) {
    var s = 0;
    var a = 0.5;
    var f = 1;
    var n = 0;
    for (var i = 0; i < oct; i++) {
      var v = 1 - Math.abs(vnoise(x * f, z * f) * 2 - 1);
      s += a * v * v;
      n += a;
      a *= 0.5;
      f *= 2.1;
    }
    return s / n;
  }

  /* ------------------------------------------------------------------------
     ТЕКСТЫ (RU / EN)
     ------------------------------------------------------------------------ */
  var STR = {
    ru: {
      hintOut: 'Тяните, чтобы вращать · Ctrl + колесо / щипок — масштаб · нажмите на локацию — камера нырнёт внутрь',
      hintIn: 'Вы внутри: «{name}». Тяните, чтобы осмотреться на 360° · Ctrl + колесо / щипок — масштаб · «0 Обзор» — выход',
      overview: 'Обзор',
      zones: 'Локации мироздания',
      residents: 'Обитатели',
      close: 'К обзору',
      back: 'Вернуться к общему виду (0 Обзор)',
      mapAria: 'Интерактивная 3D-карта мироздания GILDSPINE. Стрелки — вращение, цифры 1–8 — выбор локации, 0 — обзор',
      overviewTitle: 'Мироздание GILDSPINE',
      compassTitle: 'Компас Четырёх Бездн',
      compassHint: 'Нажмите на полюс или на название Бездны',
      compassAria: '3D-компас Четырёх Бездн. Нажмите на полюс, чтобы выбрать Бездну',
      selected: 'Выбрана',
      toGallery: 'К галерее персонажей',
      all: 'Все Бездны'
    },
    en: {
      hintOut: 'Drag to rotate · Ctrl + wheel / pinch to zoom · pick a location — the camera dives inside',
      hintIn: 'You are inside: “{name}”. Drag to look around 360° · Ctrl + wheel / pinch to zoom · “0 Overview” — exit',
      overview: 'Overview',
      zones: 'Locations of the world',
      residents: 'Residents',
      close: 'Back to overview',
      back: 'Return to the overview (0 Overview)',
      mapAria: 'Interactive 3D map of the GILDSPINE universe. Arrow keys rotate, digits 1–8 pick a location, 0 — overview',
      overviewTitle: 'The GILDSPINE Universe',
      compassTitle: 'Compass of the Four Abysses',
      compassHint: 'Tap a pole or an Abyss name',
      compassAria: '3D compass of the Four Abysses. Tap a pole to choose an Abyss',
      selected: 'Selected',
      toGallery: 'Go to the character gallery',
      all: 'All Abysses'
    }
  };

  function S(key) {
    var pack = STR[getLang()] || STR.ru;
    return pack[key] !== undefined ? pack[key] : key;
  }

  var OVERVIEW = {
    ru: [
      'Золотой Стержень — вертикальная нить частот — пронизывает все ярусы: от Верхнего Мира над Расколом через Каменный Свод и Пустоши до Ядра в сердце мира. Снаружи всё охвачено цифровой сферой Матрицы.',
      'Выберите локацию на карте или на панели — камера подлетит к ней, нырнёт внутрь и откроет окружение для осмотра на 360°.'
    ],
    en: [
      'The Golden Rod — a vertical thread of frequencies — runs through every tier: from the Upper World above the Rift, through the Stone Vault and the Wastelands, down to the Core at the heart of the world. The digital sphere of the Matrix encloses it all.',
      'Pick a location on the map or on the panel — the camera will fly to it, dive inside and reveal a 360° environment to explore.'
    ]
  };

  var ZONES = [
    {
      id: 'upper', color: '#f3e7bf',
      title: { ru: 'Верхний Мир', en: 'The Upper World' },
      tier: { ru: 'Ярус I · над Расколом', en: 'Tier I · Above the Rift' },
      who: null,
      text: {
        ru: [
          'Самый верхний ярус мироздания — над Расколом. Здесь парят золотисто-белые осколки архитектуры и руины идеального мира, окутанные холодным рассеянным светом.',
          'Это мир таким, каким он был до Раскола: ни гула Нижнего мира, ни его огней — только тишина, золото и застывший свет.'
        ],
        en: [
          'The highest tier of creation, above the Rift. Golden-white shards of architecture and the ruins of a perfect world float here, wrapped in cold, diffused light.',
          'This is the world as it was before the Rift: no hum of the Lower World, none of its lights — only silence, gold and frozen light.'
        ]
      }
    },
    {
      id: 'neon', color: '#7b2cbf',
      title: { ru: 'Каменный Свод и Неоновые Кварталы', en: 'The Stone Vault & the Neon Quarters' },
      tier: { ru: 'Ярус II · центр Нижнего Мира', en: 'Tier II · Centre of the Lower World' },
      who: { ru: ['Синт'], en: ['Synth'] },
      text: {
        ru: [
          'Над центром Нижнего мира нависает Каменный Свод — тёмный массивный потолок, с которого вниз тянутся светящиеся провода и кабели.',
          'Прямо под ним лежат Неоновые Кварталы: плотный хаотичный кластер кривых башен, многоуровневых трущоб, голографических вывесок и антенн в фиолетово-малиновом и кислотном свечении. Перенаселённый, душный и громкий техногенный муравейник, где нет настоящего неба.'
        ],
        en: [
          'Above the centre of the Lower World looms the Stone Vault — a dark, massive ceiling from which glowing wires and cables hang down.',
          'Right beneath it lie the Neon Quarters: a dense, chaotic cluster of crooked towers, multi-level slums, holographic signs and antennas in violet-magenta and acid light. An overcrowded, stifling, loud techno anthill with no real sky.'
        ]
      }
    },
    {
      id: 'wastes', color: '#8b0000',
      title: { ru: 'Пустоши', en: 'The Wastelands' },
      tier: { ru: 'Ярус II · ландшафт Нижнего Мира', en: 'Tier II · Landscape of the Lower World' },
      who: null,
      text: {
        ru: [
          'Бескрайний волнистый ландшафт Нижнего мира вокруг Кварталов: пустыня из смеси чёрного и золотого песка, усыпанная древними развалинами, под багрово-красным туманным небом.',
          'Опасная безжизненная зона с редкими ресурсами и жёсткими условиями — именно в её складках прячутся Город Астры, Храм Ритма и Бункер Они.'
        ],
        en: [
          'The boundless, rolling landscape of the Lower World around the Quarters: a desert of black and golden sand strewn with ancient ruins beneath a crimson, misty sky.',
          'A dangerous, lifeless zone with scarce resources and harsh conditions — and in its folds hide the City of Astra, the Temple of Rhythm and Oni’s Bunker.'
        ]
      }
    },
    {
      id: 'astra', color: '#2ecc71',
      title: { ru: 'Город Астры', en: 'The City of Astra' },
      tier: { ru: 'Ярус II · тихая долина Пустошей', en: 'Tier II · A quiet valley of the Wastelands' },
      who: { ru: ['Астра', 'Элис'], en: ['Astra', 'Elis'] },
      text: {
        ru: [
          'Древний полуразрушенный город, скрытый среди скал и холмов в тихой долине Пустошей. Руины оплетены светящимся изумрудным мхом и корнями с мягким золотисто-зелёным свечением.',
          'Загадочное, тихое и мудрое место силы, где природа слилась с руинами.'
        ],
        en: [
          'An ancient, half-ruined city hidden among cliffs and hills in a quiet valley of the Wastelands. The ruins are entwined with glowing emerald moss and roots shining a soft golden-green.',
          'A mysterious, quiet and wise place of power, where nature has merged with the ruins.'
        ]
      }
    },
    {
      id: 'temple', color: '#ff1e1e',
      title: { ru: 'Храм Ритма', en: 'The Temple of Rhythm' },
      tier: { ru: 'Ярус II · окраина Пустошей', en: 'Tier II · Edge of the Wastelands' },
      who: { ru: ['Вектор'], en: ['Vector'] },
      text: {
        ru: [
          'Агрессивная остроконечная готическая конструкция из тёмного металла и шипов на окраине Пустошей. Её окружают пульсирующие алые звуковые волны, бьющие в такт басу.',
          'Индустриальное логово музыки, вибраций и энергии.'
        ],
        en: [
          'An aggressive, spiked gothic structure of dark metal and thorns on the edge of the Wastelands. Pulsing crimson sound waves surround it, striking in time with the bass.',
          'An industrial lair of music, vibration and energy.'
        ]
      }
    },
    {
      id: 'bunker', color: '#f39c12',
      title: { ru: 'Бункер Они', en: 'Oni’s Bunker' },
      tier: { ru: 'Ярус II · скалистая расщелина Пустошей', en: 'Tier II · A rocky crevice of the Wastelands' },
      who: { ru: ['Они'], en: ['Oni'] },
      text: {
        ru: [
          'Бронированный металлический вход, скрытый в глубине скалистой расщелины Пустошей. Тёплый янтарный маяк и антенны выдают убежище лишь тем, кто знает, куда смотреть.',
          'Изолированное, надёжное убежище, хранящее технологии и тайны прошлого.'
        ],
        en: [
          'An armoured metal entrance hidden deep in a rocky crevice of the Wastelands. A warm amber beacon and antennas give the shelter away only to those who know where to look.',
          'An isolated, secure refuge that keeps the technologies and secrets of the past.'
        ]
      }
    },
    {
      id: 'core', color: '#ffd700',
      title: { ru: 'Ядро', en: 'The Core' },
      tier: { ru: 'Ярус III · сердце мира', en: 'Tier III · Heart of the world' },
      who: { ru: ['Тень', 'Эхо — здесь она родилась'], en: ['Shadow', 'Echo — born here'] },
      text: {
        ru: [
          'Самый нижний, глубинный уровень в сердце мира. Под слоем Пустошей, в самом центре воронки, вращается гигантская затягивающая спираль из слепящего чистого золота и энергетических потоков.',
          'Источник всей энергии и частот вселенной. Обитель Тени и место, где родилась Эхо.'
        ],
        en: [
          'The lowest, deepest level, at the heart of the world. Beneath the layer of the Wastelands, in the very centre of the funnel, a gigantic, all-consuming spiral of blinding pure gold and streams of energy turns.',
          'The source of all energy and frequencies in the universe. The dwelling of Shadow and the place where Echo was born.'
        ]
      }
    },
    {
      id: 'matrix', color: '#38bdf8',
      title: { ru: 'Цифровой мир Матрицы', en: 'The Digital World of the Matrix' },
      tier: { ru: 'Внешнее параллельное измерение', en: 'The outer parallel dimension' },
      who: null,
      text: {
        ru: [
          'Внешнее параллельное измерение за пределами физической карты. Огромная полупрозрачная голографическая сфера из тонких сине-белых линий кода и геометрических узлов окружает всю сцену.',
          'Холодное, стерильное пространство за гранью материального мира.'
        ],
        en: [
          'The outer parallel dimension beyond the physical map. A huge translucent holographic sphere of thin blue-white lines of code and geometric nodes surrounds the entire scene.',
          'A cold, sterile space beyond the edge of the material world.'
        ]
      }
    }
  ];

  /* Атмосфера снаружи: туман (цвет / плотность) и bloom (сила / радиус / порог) для каждого вида */
  var ATMOS = {
    overview: { c: 0x3a0709, d: 0.012, s: 0.75, r: 0.55, t: 0.3 },
    upper: { c: 0x1a1c34, d: 0.009, s: 0.9, r: 0.6, t: 0.3 },
    neon: { c: 0x1b0a2e, d: 0.02, s: 1.05, r: 0.65, t: 0.2 },
    wastes: { c: 0x3a0709, d: 0.02, s: 0.55, r: 0.5, t: 0.4 },
    astra: { c: 0x07241a, d: 0.024, s: 0.95, r: 0.6, t: 0.22 },
    temple: { c: 0x2a0507, d: 0.02, s: 1.0, r: 0.6, t: 0.25 },
    bunker: { c: 0x1d1306, d: 0.024, s: 0.85, r: 0.55, t: 0.3 },
    core: { c: 0x2a1c00, d: 0.016, s: 1.3, r: 0.7, t: 0.35 },
    matrix: { c: 0x04141f, d: 0.008, s: 1.1, r: 0.6, t: 0.18 }
  };

  /* ------------------------------------------------------------------------
     ДИНАМИЧЕСКАЯ ЗАГРУЗКА THREE.JS И МОДУЛЕЙ ПОСТОБРАБОТКИ
     ------------------------------------------------------------------------ */
  var threePromise = null;

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;

    threePromise = new Promise(function (resolve, reject) {
      var script = doc.querySelector('script[src*="three"][src*="three.min.js"]');
      if (!script) {
        script = doc.createElement('script');
        script.src = THREE_URL;
        script.async = true;
        script.crossOrigin = 'anonymous';
        doc.head.appendChild(script);
      }
      script.addEventListener('error', function () { reject(new Error('Three.js не загрузился')); });

      var tries = 0;
      (function poll() {
        if (window.THREE) { resolve(window.THREE); return; }
        if (++tries > 150) { reject(new Error('Three.js: таймаут загрузки')); return; }
        window.setTimeout(poll, 100);
      })();
    }).catch(function (err) {
      threePromise = null;
      throw err;
    });

    return threePromise;
  }

  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      var s = doc.createElement('script');
      var timer = window.setTimeout(function () { reject(new Error('timeout ' + url)); }, 9000);
      s.src = url;
      s.async = false;
      s.crossOrigin = 'anonymous';
      s.onload = function () { window.clearTimeout(timer); resolve(); };
      s.onerror = function () { window.clearTimeout(timer); reject(new Error('load ' + url)); };
      doc.head.appendChild(s);
    });
  }

  var postPromise = null;

  // resolve(true) — bloom доступен; resolve(false) — рисуем без постобработки
  function loadPost(THREE) {
    if (postPromise) return postPromise;
    function ready() { return !!(THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.CopyShader); }
    if (ready()) { postPromise = Promise.resolve(true); return postPromise; }
    postPromise = POST_FILES.reduce(function (chain, file) {
      return chain.then(function () { return loadScript(POST_BASE + file); });
    }, Promise.resolve()).then(ready, function () { return false; });
    return postPromise;
  }

  /* ------------------------------------------------------------------------
     СТИЛИ
     ------------------------------------------------------------------------ */
  var CSS = [
    /* --- карта: канвас → кнопки → карточка (строго в потоке страницы) --- */
    '.l3d-map{display:flex;flex-direction:column;gap:.9rem;min-width:0}',
    '.l3d-stage{position:relative;overflow:hidden;height:clamp(380px,118vw,560px);',
    'background:radial-gradient(70% 55% at 50% 100%,rgba(139,0,0,.3),transparent 70%),#07060b;',
    'border:1px solid rgba(201,162,39,.5);border-radius:3px;box-shadow:0 0 28px rgba(201,162,39,.12);',
    'touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}',
    '@media (min-width:640px){.l3d-stage{height:clamp(440px,58vw,600px)}}',
    '.l3d-stage.is-grabbing{cursor:grabbing}',
    '.l3d-stage.is-hover{cursor:pointer}',
    '.l3d-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none}',
    '.l3d-stage canvas:focus-visible{outline:2px solid #e6c457;outline-offset:-3px}',
    /* маленькая кнопка возврата в Обзор — единственное, что лежит поверх канваса */
    '.l3d-back{position:absolute;top:.6rem;left:.6rem;z-index:2;display:inline-flex;align-items:center;justify-content:center;gap:.3rem;',
    "min-width:40px;height:40px;padding:0 .6rem;font:500 .72rem/1 'JetBrains Mono',ui-monospace,monospace;color:#c9a227;",
    'background:rgba(10,10,15,.7);border:1px solid rgba(201,162,39,.45);border-radius:3px;cursor:pointer;',
    'transition:color .2s,border-color .2s,box-shadow .3s,opacity .3s}',
    '.l3d-back:hover{color:#e6c457;border-color:#c9a227;box-shadow:0 0 14px rgba(201,162,39,.35)}',
    '.l3d-back:focus-visible{outline:2px solid #e6c457;outline-offset:2px}',
    '.l3d-back[hidden]{display:none}',
    /* вспышка при «телепорте» (только на время перехода) */
    '.l3d-flash{position:absolute;inset:0;z-index:1;background:#fff;opacity:0;pointer-events:none;transition:opacity .28s ease}',
    '.l3d-flash.is-on{opacity:1}',
    "@keyframes l3d-spin{to{transform:rotate(360deg)}}",
    '.l3d-hint{margin:0;font:500 .7rem/1.6 \'JetBrains Mono\',ui-monospace,monospace;letter-spacing:.04em;color:#a09eae}',

    /* панель кнопок */
    '.l3d-zones{display:grid;grid-template-columns:repeat(2,1fr);gap:.5rem}',
    '@media (min-width:640px){.l3d-zones{grid-template-columns:repeat(3,1fr)}}',
    '@media (min-width:1200px){.l3d-zones{grid-template-columns:repeat(3,1fr)}}',
    '.l3d-zone{display:flex;align-items:center;gap:.55rem;min-height:44px;padding:.4rem .65rem;text-align:left;',
    "font:500 .72rem/1.25 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.02em;color:#a09eae;background:rgba(18,18,26,.9);",
    'border:1px solid rgba(201,162,39,.22);border-radius:2px;cursor:pointer;transition:color .2s,border-color .2s,box-shadow .3s,background-color .2s}',
    '.l3d-zone:hover,.l3d-zone.is-hover{color:#e6c457;border-color:rgba(201,162,39,.6)}',
    '.l3d-zone:focus-visible{outline:2px solid #e6c457;outline-offset:2px}',
    '.l3d-zone[aria-pressed="true"]{color:#e9e6df;border-color:var(--zone);background:rgba(201,162,39,.08);box-shadow:0 0 16px var(--zone-glow)}',
    '.l3d-zone__dot{flex:0 0 10px;width:10px;height:10px;border-radius:50%;background:var(--zone);box-shadow:0 0 8px var(--zone)}',
    '.l3d-zone__num{flex:0 0 auto;color:#706e7e}',
    '.l3d-zone[aria-pressed="true"] .l3d-zone__num{color:var(--zone)}',

    /* карточка локации: на всю ширину блока, в потоке страницы */
    '.l3d-card{position:relative;width:100%;box-sizing:border-box;padding:1.2rem 1.4rem 1.3rem;',
    'background:linear-gradient(180deg,rgba(24,24,36,.96),rgba(13,13,20,.98));',
    'border:1px solid var(--zone,rgba(201,162,39,.5));border-radius:3px;box-shadow:0 0 22px rgba(0,0,0,.5),0 0 18px var(--zone-glow,rgba(201,162,39,.12))}',
    '.l3d-card__tier{margin:0 0 .35rem;font:500 .72rem/1.4 \'JetBrains Mono\',ui-monospace,monospace;letter-spacing:.06em;color:var(--zone,#c9a227)}',
    ".l3d-card__title{margin:0 0 .7rem;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.05rem,.9rem + .8vw,1.4rem);font-weight:700;",
    'letter-spacing:.1em;text-transform:uppercase;line-height:1.3;color:#e9e6df;overflow-wrap:anywhere;padding-right:2.4rem}',
    '.l3d-card__body{display:grid;gap:.6rem}',
    '@media (min-width:900px){.l3d-card__body{grid-template-columns:1fr 1fr;gap:1.6rem}}',
    '.l3d-card__text{margin:0;font-size:.92rem;line-height:1.7;color:#a09eae;max-width:none}',
    '.l3d-card__who{margin:.8rem 0 0;font:500 .75rem/1.5 \'JetBrains Mono\',ui-monospace,monospace;letter-spacing:.03em;color:#e6c457}',
    '.l3d-card__who b{color:#a09eae;font-weight:500}',
    '.l3d-card__close{position:absolute;top:.6rem;right:.6rem;display:grid;place-items:center;width:34px;height:34px;padding:0;',
    'font-size:1.2rem;line-height:1;color:#c9a227;background:transparent;border:1px solid rgba(201,162,39,.35);',
    'border-radius:2px;cursor:pointer}',
    '.l3d-card__close:hover{color:#e6c457;border-color:#c9a227}',
    '.l3d-card__close:focus-visible{outline:2px solid #e6c457;outline-offset:2px}',

    /* --- компас --- */
    '.l3d-compass{display:flex;flex-direction:column;align-items:center;gap:.7rem;margin:0 auto 2rem;max-width:420px}',
    '.l3d-compass__title{margin:0;font:500 .72rem/1.4 \'JetBrains Mono\',ui-monospace,monospace;letter-spacing:.1em;color:#c9a227;text-align:center}',
    '.l3d-compass__stage{position:relative;width:min(100%,300px);height:240px;touch-action:none;cursor:grab;',
    'background:radial-gradient(60% 60% at 50% 50%,rgba(201,162,39,.1),transparent 70%);user-select:none;-webkit-user-select:none}',
    '.l3d-compass__stage.is-grabbing{cursor:grabbing}',
    '.l3d-compass__stage.is-hover{cursor:pointer}',
    '.l3d-compass__stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none}',
    '.l3d-compass__stage canvas:focus-visible{outline:2px solid #e6c457;outline-offset:2px}',
    '.l3d-compass__btns{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem}',
    '.l3d-compass__sub{margin:0;min-height:1.3em;font:500 .72rem/1.5 \'JetBrains Mono\',ui-monospace,monospace;color:#a09eae;text-align:center}',
    '.l3d-compass__sub a{color:#e6c457;border-bottom:1px dashed rgba(201,162,39,.6)}',

    /* подсветка персонажей выбранной Бездны в галерее */
    '.char-card.l3d-hl{box-shadow:0 0 0 1px var(--abyss,#c9a227),0 0 30px var(--abyss-glow,rgba(201,162,39,.4));',
    'animation:l3d-pop .7s cubic-bezier(.22,.61,.36,1) both}',
    '@keyframes l3d-pop{from{transform:translateY(10px) scale(.97);opacity:.4}to{transform:none;opacity:1}}',
    '@media print{.l3d-map,.l3d-compass{display:none!important}}'
  ].join('');

  var styleInjected = false;
  function injectStyle() {
    if (styleInjected) return;
    styleInjected = true;
    var style = doc.createElement('style');
    style.id = 'l3d-style';
    style.textContent = CSS;
    (doc.head || html).appendChild(style);
  }

  /* ========================================================================
     ПРОЦЕДУРНЫЕ ТЕКСТУРЫ
     ======================================================================== */
  function glowTexture(THREE, rgb, size) {
    var s = size || 256;
    var c = doc.createElement('canvas');
    c.width = c.height = s;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, 'rgba(' + rgb + ',0.95)');
    gr.addColorStop(0.35, 'rgba(' + rgb + ',0.32)');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
    return new THREE.CanvasTexture(c);
  }

  function skyTexture(THREE, stops) {
    var c = doc.createElement('canvas');
    c.width = 4;
    c.height = 256;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    (stops || [
      [0, '#06050c'], [0.3, '#0d0610'], [0.44, '#3a0709'], [0.5, '#6e0c0e'], [0.56, '#2a0508'], [0.75, '#08040a'], [1, '#030206']
    ]).forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
    return new THREE.CanvasTexture(c);
  }

  function windowsTexture(THREE, rnd) {
    var c = doc.createElement('canvas');
    c.width = 128;
    c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#0c0812';
    g.fillRect(0, 0, 128, 256);
    for (var y = 6; y < 250; y += 14) {
      for (var x = 8; x < 120; x += 16) {
        if (rnd() < 0.55) {
          g.fillStyle = rnd() < 0.2 ? '#ffffff' : 'rgba(255,255,255,' + (0.45 + rnd() * 0.5).toFixed(2) + ')';
          g.fillRect(x, y, 9, 7);
        }
      }
    }
    for (var b = 0; b < 5; b++) {
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.fillRect(0, 20 + b * 48 + rnd() * 10, 128, 2);
    }
    return new THREE.CanvasTexture(c);
  }

  function signTexture(THREE, rnd, text) {
    var c = doc.createElement('canvas');
    c.width = 256;
    c.height = 96;
    var g = c.getContext('2d');
    g.clearRect(0, 0, 256, 96);
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 4;
    g.strokeRect(6, 6, 244, 84);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.font = "700 44px 'JetBrains Mono',ui-monospace,monospace";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 128, 50);
    for (var i = 0; i < 6; i++) g.fillRect(14 + rnd() * 220, 80 + rnd() * 4, 12 + rnd() * 30, 2);
    return new THREE.CanvasTexture(c);
  }

  function terminalTexture(THREE, rnd, rgb) {
    var c = doc.createElement('canvas');
    c.width = 256;
    c.height = 160;
    var g = c.getContext('2d');
    g.fillStyle = '#0a0602';
    g.fillRect(0, 0, 256, 160);
    g.font = "500 11px 'JetBrains Mono',ui-monospace,monospace";
    for (var i = 0; i < 12; i++) {
      var line = '';
      var n = 8 + Math.floor(rnd() * 22);
      for (var k = 0; k < n; k++) line += '0123456789ABCDEF#<>/'.charAt(Math.floor(rnd() * 20));
      g.fillStyle = 'rgba(' + rgb + ',' + (0.45 + rnd() * 0.5).toFixed(2) + ')';
      g.fillText(line, 10, 16 + i * 12.5);
    }
    g.fillStyle = 'rgba(' + rgb + ',0.9)';
    g.fillRect(10, 140, 60 + rnd() * 120, 6);
    return new THREE.CanvasTexture(c);
  }

  function hazardTexture(THREE) {
    var c = doc.createElement('canvas');
    c.width = 256;
    c.height = 32;
    var g = c.getContext('2d');
    g.fillStyle = '#1a1308';
    g.fillRect(0, 0, 256, 32);
    g.fillStyle = '#f39c12';
    for (var x = -32; x < 288; x += 32) {
      g.beginPath();
      g.moveTo(x, 32);
      g.lineTo(x + 16, 32);
      g.lineTo(x + 32, 0);
      g.lineTo(x + 16, 0);
      g.closePath();
      g.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    return tex;
  }

  function sigilTexture(THREE, rgb) {
    var s = 256;
    var c = doc.createElement('canvas');
    c.width = c.height = s;
    var g = c.getContext('2d');
    g.strokeStyle = 'rgba(' + rgb + ',0.95)';
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(128, 20); g.lineTo(200, 128); g.lineTo(128, 236); g.lineTo(56, 128); g.closePath();
    g.stroke();
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(128, 20); g.lineTo(128, 236); g.moveTo(56, 128); g.lineTo(200, 128);
    g.stroke();
    g.beginPath();
    g.moveTo(128, 70); g.lineTo(166, 128); g.lineTo(128, 186); g.lineTo(90, 128); g.closePath();
    g.stroke();
    return new THREE.CanvasTexture(c);
  }

  function glyphAtlas(THREE) {
    var c = doc.createElement('canvas');
    c.width = 256;
    c.height = 32;
    var g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.font = "700 26px 'JetBrains Mono',ui-monospace,monospace";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    '01ΣΞΔΩ∑§'.split('').forEach(function (ch, i) { g.fillText(ch, 16 + i * 32, 17); });
    return new THREE.CanvasTexture(c);
  }

  /* ========================================================================
     МАТЕРИАЛЫ И ЧАСТИЦЫ
     ======================================================================== */
  function std(THREE, color, metal, rough, extra) {
    var o = { color: color, metalness: metal, roughness: rough };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return new THREE.MeshStandardMaterial(o);
  }

  function hot(THREE, hex, k) {
    return new THREE.Color(hex).multiplyScalar(k || 1.6); // «горячий» цвет для bloom
  }

  var FLOAT_VERT = [
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'uniform vec3 uBox;',
    'uniform vec3 uVel;',
    'uniform float uSway;',
    'uniform float uSize;',
    'attribute float aSeed;',
    'varying float vSeed;',
    'varying float vFade;',
    'void main() {',
    '  vec3 p = position + uVel * uTime * (0.55 + 0.9 * aSeed);',
    '  p.x += sin(uTime * (0.4 + aSeed) + aSeed * 40.0) * uSway;',
    '  p.z += cos(uTime * (0.35 + aSeed) + aSeed * 23.0) * uSway;',
    '  p = mod(p + uBox * 0.5, uBox) - uBox * 0.5;',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  gl_PointSize = clamp(uSize * (0.6 + aSeed) * uPixelRatio * (14.0 / -mv.z), 1.0, 64.0);',
    '  vSeed = aSeed;',
    '  vec3 q = abs(p) / (uBox * 0.5);',
    '  vFade = 1.0 - smoothstep(0.75, 1.0, max(max(q.x, q.y), q.z));',
    '}'
  ].join('\n');

  var FLOAT_FRAG = [
    'uniform vec3 uColor;',
    'uniform vec3 uColor2;',
    'uniform float uAlpha;',
    'uniform float uTime;',
    'varying float vSeed;',
    'varying float vFade;',
    'void main() {',
    '  float d = length(gl_PointCoord - 0.5) * 2.0;',
    '  if (d > 1.0) discard;',
    '  float tw = 0.6 + 0.4 * sin(uTime * (1.5 + vSeed * 3.0) + vSeed * 30.0);',
    '  gl_FragColor = vec4(mix(uColor, uColor2, vSeed), pow(1.0 - d, 1.6) * uAlpha * tw * vFade);',
    '}'
  ].join('\n');

  /* Живая система частиц: дрейф в коробке с «заворачиванием» (пыль, искры, дождь, светлячки, пар) */
  function makeFloaters(THREE, shared, o) {
    var n = Math.max(8, Math.round(o.count));
    var pos = new Float32Array(n * 3);
    var seed = new Float32Array(n);
    var rnd = seeded(o.seed || 7);
    for (var i = 0; i < n; i++) {
      pos[i * 3] = (rnd() - 0.5) * o.box[0];
      pos[i * 3 + 1] = (rnd() - 0.5) * o.box[1];
      pos[i * 3 + 2] = (rnd() - 0.5) * o.box[2];
      seed[i] = rnd();
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: shared.uTime,
        uPixelRatio: shared.uPixelRatio,
        uBox: { value: new THREE.Vector3(o.box[0], o.box[1], o.box[2]) },
        uVel: { value: new THREE.Vector3(o.vel[0], o.vel[1], o.vel[2]) },
        uSway: { value: o.sway || 0 },
        uSize: { value: o.size || 3 },
        uColor: { value: new THREE.Color(o.color) },
        uColor2: { value: new THREE.Color(o.color2 !== undefined ? o.color2 : o.color) },
        uAlpha: { value: o.alpha !== undefined ? o.alpha : 0.8 }
      },
      vertexShader: FLOAT_VERT,
      fragmentShader: FLOAT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    if (o.center) pts.position.set(o.center[0], o.center[1], o.center[2]);
    return pts;
  }

  /* ========================================================================
     РЕЛЬЕФ ПУСТОШЕЙ (снаружи)
     ======================================================================== */
  var TERRAIN_R = 11.6;
  var A_POS = { x: -6.2, z: -4.4 };   // Город Астры (долина среди невысоких холмов)
  var T_POS = { x: -0.84, z: 9.56 };  // Храм Ритма (холм)
  var B_ANGLE = 335 * Math.PI / 180;  // Бункер Они (узкая расщелина)
  var B_UX = Math.cos(B_ANGLE);
  var B_UZ = Math.sin(B_ANGLE);
  var CRATER_FLOOR = -0.75;           // дно ступенчатой воронки в центре (под Кварталами)

  function gauss(dx, dz, s) { return Math.exp(-(dx * dx + dz * dz) / (2 * s * s)); }

  function canyonPerp(x, z) { return -x * B_UZ + z * B_UX; }
  function canyonAlong(x, z) { return x * B_UX + z * B_UZ; }

  function canyon(x, z) {
    var along = canyonAlong(x, z);
    var perp = canyonPerp(x, z);
    var m = smooth(6.2, 7.4, along) * (1 - smooth(11.2, 12.2, along));
    return m * (-1.3 * Math.exp(-perp * perp / 0.22) + 0.5 * Math.exp(-Math.pow(Math.abs(perp) - 0.8, 2) / 0.12));
  }

  /* Сбалансированная высота: мягкие дюны, умеренные хребты по краям, невысокие холмы у Астры */
  function heightAt(x, z) {
    var r = Math.sqrt(x * x + z * z);

    // дюны: искажённый fbm + длинные гребни
    var wx = x + 1.6 * (vnoise(x * 0.18 + 3.1, z * 0.18) - 0.5) * 2;
    var wz = z + 1.6 * (vnoise(x * 0.18, z * 0.18 + 7.7) - 0.5) * 2;
    var dune = (fbm(wx * 0.21, wz * 0.21, 4) - 0.5) * 1.15 +
      0.16 * Math.sin(wx * 0.55 + wz * 0.3 + fbm(wx * 0.3, wz * 0.3, 2) * 4);
    var h = dune * smooth(3.8, 6.0, r) * 0.9;

    // ступенчатая воронка в центре: три невысоких террасы
    h += CRATER_FLOOR / 3 * ((1 - smooth(4.2, 4.6, r)) + (1 - smooth(3.4, 3.8, r)) + (1 - smooth(2.6, 3.0, r)));

    // дальние скалистые хребты (умеренной высоты, не закрывают Кварталы)
    var perp = canyonPerp(x, z);
    var guard = (1 - gauss(x - T_POS.x, z - T_POS.z, 2.6)) * (1 - gauss(x - A_POS.x, z - A_POS.z, 3.4)) *
      (1 - Math.exp(-perp * perp / 2.2) * smooth(6, 7.2, canyonAlong(x, z)));
    h += 1.5 * ridged(x * 0.34 + 11.0, z * 0.34 - 5.0, 4) * smooth(8.2, 10.4, r) * guard;

    // долина Астры: впадина и кольцо невысоких живописных холмов
    var dA = Math.hypot(x - A_POS.x, z - A_POS.z);
    h -= 1.0 * gauss(x - A_POS.x, z - A_POS.z, 1.7);
    h += 0.85 * Math.exp(-Math.pow(dA - 3.0, 2) / (2 * 0.8 * 0.8)) * (0.6 + 0.8 * fbm(x * 0.5, z * 0.5, 2));

    // холм Храма Ритма и узкая расщелина Бункера
    h += 0.9 * gauss(x - T_POS.x, z - T_POS.z, 1.5);
    h += canyon(x, z);

    // край мира уходит вниз
    h -= 2.2 * smooth(11.0, 11.7, r);
    return h;
  }

  var C_OBS = [0.071, 0.063, 0.086]; // #121016
  var C_CRIM = [0.29, 0.031, 0.031]; // #4a0808
  var C_GOLD = [0.79, 0.635, 0.153]; // #c9a227

  function mixC(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }

  /* Окраска: обсидиан ↔ багровый камень, золотой песок в низинах и золотые прожилки на склонах */
  function terrainColor(x, z, ny, k) {
    var slope = clamp(1 - ny, 0, 1);
    var tone = smooth(0.35, 0.7, fbm(x * 0.32 * k + 4, z * 0.32 * k - 2, 3));
    var c = mixC(C_OBS, C_CRIM, tone * 0.85);
    var sand = smooth(0.52, 0.78, fbm(x * 0.5 * k - 9, z * 0.5 * k + 3, 3)) * (1 - smooth(0.04, 0.22, slope));
    c = mixC(c, [C_GOLD[0] * 0.55, C_GOLD[1] * 0.55, C_GOLD[2] * 0.5], sand * 0.7);
    var vein = smooth(0.74, 0.93, ridged(x * 0.8 * k + slope * 2.0, z * 0.8 * k, 3)) * smooth(0.08, 0.34, slope);
    return mixC(c, C_GOLD, vein * 0.9);
  }

  function buildTerrain(THREE, P) {
    var rings = P.rings;
    var segs = P.segs;
    var pos = [];
    var idx = [];
    var i, j;

    for (i = 0; i <= rings; i++) {
      var r = (i / rings) * TERRAIN_R;
      for (j = 0; j <= segs; j++) {
        var a = (j / segs) * Math.PI * 2;
        var x = Math.cos(a) * r;
        var z = Math.sin(a) * r;
        pos.push(x, heightAt(x, z), z);
      }
    }
    var row = segs + 1;
    for (i = 0; i < rings; i++) {
      for (j = 0; j < segs; j++) {
        var a0 = i * row + j;
        var b0 = a0 + 1;
        var c0 = a0 + row;
        var d0 = c0 + 1;
        idx.push(a0, b0, c0, b0, d0, c0);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    geo.setIndex(idx);
    geo.computeVertexNormals(); // мягкие тени на дюнах и склонах

    var nor = geo.attributes.normal;
    var n = pos.length / 3;
    var col = new Float32Array(n * 3);
    for (i = 0; i < n; i++) {
      var px = pos[i * 3];
      var pz = pos[i * 3 + 2];
      var c = terrainColor(px, pz, nor.getY(i), 1);
      // долина Астры — чуть зеленее, холм храма — закопчённо-багровый, расщелина — чёрный обсидиан
      var gA = gauss(px - A_POS.x, pz - A_POS.z, 2.3);
      c = mixC(c, [0.06, 0.15, 0.09], gA * 0.55);
      var gT = gauss(px - T_POS.x, pz - T_POS.z, 1.8);
      c = mixC(c, C_CRIM, gT * 0.5);
      var cn = Math.min(1, Math.abs(canyon(px, pz)) * 0.8);
      c = mixC(c, C_OBS, cn);
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.92, metalness: 0.06, side: THREE.DoubleSide
    }));
    mesh.userData.zone = 'wastes';
    return mesh;
  }

  /* Квадратная сетка рельефа для окружений внутри локаций */
  function makeGround(THREE, o) {
    var seg = o.seg;
    var n = seg + 1;
    var pos = new Float32Array(n * n * 3);
    var idx = [];
    var i, j;
    for (i = 0; i <= seg; i++) {
      for (j = 0; j <= seg; j++) {
        var x = (j / seg - 0.5) * o.size;
        var z = (i / seg - 0.5) * o.size;
        var k = (i * n + j) * 3;
        pos[k] = x;
        pos[k + 1] = o.heightFn(x, z);
        pos[k + 2] = z;
      }
    }
    for (i = 0; i < seg; i++) {
      for (j = 0; j < seg; j++) {
        var a = i * n + j;
        idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    var nor = geo.attributes.normal;
    var col = new Float32Array(n * n * 3);
    for (i = 0; i < n * n; i++) {
      var c = o.colorFn(pos[i * 3], pos[i * 3 + 2], pos[i * 3 + 1], nor.getY(i));
      col[i * 3] = c[0];
      col[i * 3 + 1] = c[1];
      col[i * 3 + 2] = c[2];
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: o.rough || 0.92, metalness: o.metal || 0.06, side: THREE.DoubleSide
    }));
  }

  /* ========================================================================
     ЗОНЫ ДИОРАМЫ (вид снаружи)
     Каждый построитель возвращает
       { group, extra?, update(t, dt, selected), hits: [Mesh], light: { pos, color, dist, base, fn } }
     Точечные источники света создаёт мир: ровно шесть, их параметры берутся отсюда.
     ======================================================================== */
  function hitSphere(THREE, zone, x, y, z, r) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial());
    m.position.set(x, y, z);
    m.visible = false;
    m.userData.zone = zone;
    return m;
  }

  /* ---------- 1. Верхний Мир ---------- */
  function buildUpper(THREE, P, rnd) {
    var g = new THREE.Group();
    g.position.set(0, 8.6, 0);

    var mat = new THREE.MeshPhysicalMaterial({
      color: 0xf3e7bf, emissive: 0xc9a227, emissiveIntensity: 0.5, metalness: 0.45, roughness: 0.35,
      clearcoat: 0.6, clearcoatRoughness: 0.25, flatShading: true, fog: false
    });
    var geos = [
      new THREE.OctahedronGeometry(1, 0),
      new THREE.BoxGeometry(1, 0.18, 0.7),
      new THREE.CylinderGeometry(0.22, 0.26, 1, 12),
      new THREE.TorusGeometry(1, 0.14, 12, 32, Math.PI),
      new THREE.TetrahedronGeometry(1, 0)
    ];

    var shards = [];
    var i;
    for (i = 0; i < P.shards; i++) {
      var mesh = new THREE.Mesh(geos[i % geos.length], mat);
      var a = rnd() * Math.PI * 2;
      var rad = 0.8 + rnd() * 2.6;
      var s = 0.25 + rnd() * 0.65;
      mesh.position.set(Math.cos(a) * rad, (rnd() - 0.5) * 3.2, Math.sin(a) * rad);
      mesh.scale.set(s * (0.6 + rnd() * 0.8), s * (0.8 + rnd()), s * (0.6 + rnd() * 0.8));
      mesh.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      mesh.userData.fx = { y0: mesh.position.y, ph: rnd() * 6.28, sp: 0.12 + rnd() * 0.25, rs: (rnd() - 0.5) * 0.3 };
      g.add(mesh);
      shards.push(mesh);
    }

    var colGeo = new THREE.CylinderGeometry(0.12, 0.14, 1, 16);
    for (i = 0; i < 8; i++) {
      var ang = (i / 8) * Math.PI * 2;
      var col = new THREE.Mesh(colGeo, mat);
      var h = 0.6 + rnd() * 0.9;
      col.scale.y = h;
      col.position.set(Math.cos(ang) * 1.5, -0.7 + h / 2 - 0.5, Math.sin(ang) * 1.5);
      col.rotation.z = (rnd() - 0.5) * 0.18;
      g.add(col);
    }
    var floor = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.5, 0.14, 48, 1, false, 0.4, 4.4), mat);
    floor.position.y = -1.2;
    g.add(floor);

    var aura = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '243,231,191', 256), transparent: true, opacity: 0.45,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    aura.scale.set(8, 8, 1);
    g.add(aura);

    var dPos = new Float32Array(60 * 3);
    for (i = 0; i < 60; i++) {
      dPos[i * 3] = (rnd() - 0.5) * 7;
      dPos[i * 3 + 1] = (rnd() - 0.5) * 4;
      dPos[i * 3 + 2] = (rnd() - 0.5) * 7;
    }
    var dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({
      size: 0.07, color: 0xfff3cf, transparent: true, opacity: 0.8, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    g.add(dust);

    // Раскол: зазубренное кольцо тёмной энергии между мирами
    var rift = new THREE.Group();
    rift.position.y = 5.7;
    var rp = [];
    for (i = 0; i < 90; i++) {
      var ra = (i / 90) * Math.PI * 2;
      var rr = 4.2 + (rnd() - 0.5) * 1.3 + Math.sin(ra * 5) * 0.4;
      rp.push(new THREE.Vector3(Math.cos(ra) * rr, (rnd() - 0.5) * 0.35, Math.sin(ra) * rr));
    }
    var riftLine = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(rp),
      new THREE.LineBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    rift.add(riftLine);

    var hit = hitSphere(THREE, 'upper', 0, 8.6, 0, 3.8);

    function update(t, dt, sel) {
      for (var k = 0; k < shards.length; k++) {
        var m = shards[k];
        var f = m.userData.fx;
        m.position.y = f.y0 + Math.sin(t * f.sp * 3 + f.ph) * 0.18;
        m.rotation.y += dt * f.rs;
      }
      dust.rotation.y += dt * 0.03;
      mat.emissiveIntensity = (sel ? 0.85 : 0.5) + Math.sin(t * 1.3) * 0.08;
      riftLine.material.opacity = 0.35 + 0.25 * Math.sin(t * 3.1) * Math.sin(t * 1.7);
    }

    return {
      group: g, extra: [rift], update: update, hits: [hit],
      light: { pos: [0, 9.6, 0], color: 0xbfd9ff, dist: 12, base: 1.1, fn: function (t, sel) { return sel ? 1.3 : 1; } }
    };
  }

  /* ---------- 2. Каменный Свод и Неоновые Кварталы (в ступенчатой воронке) ---------- */
  function buildNeon(THREE, P, rnd) {
    var g = new THREE.Group();
    g.position.y = CRATER_FLOOR;
    var i;

    var winTex = windowsTexture(THREE, rnd);
    var boxGeo = new THREE.BoxGeometry(1, 1, 1);
    boxGeo.translate(0, 0.5, 0);
    var towers = new THREE.InstancedMesh(boxGeo, new THREE.MeshBasicMaterial({ map: winTex }), P.towers);
    var palette = [0x7b2cbf, 0xff2bd6, 0xb6ff00, 0x1ee6ff, 0xa04cff, 0xff4d9a];
    var dummy = new THREE.Object3D();
    var color = new THREE.Color();
    var tops = [];

    for (i = 0; i < P.towers; i++) {
      var a = rnd() * Math.PI * 2;
      var rad = Math.pow(rnd(), 0.75) * 2.5;
      var slum = rnd() < 0.24;
      var w = slum ? 0.9 + rnd() * 0.5 : 0.26 + rnd() * 0.3;
      var d = slum ? 0.55 + rnd() * 0.4 : 0.26 + rnd() * 0.3;
      var h = slum ? 0.07 + rnd() * 0.06 : 0.5 + (1 - rad / 2.7) * 1.9 * rnd() + rnd() * 0.7;
      var y = slum ? 0.45 + rnd() * 1.4 : 0;
      dummy.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      dummy.rotation.set((rnd() - 0.5) * 0.18, rnd() * 3, (rnd() - 0.5) * 0.2);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      towers.setMatrixAt(i, dummy.matrix);
      color.setHex(palette[Math.floor(rnd() * palette.length)]);
      color.multiplyScalar(1.5); // «горячие» неоновые окна для bloom
      towers.setColorAt(i, color);
      if (!slum && h > 1.2) tops.push({ x: dummy.position.x, y: h, z: dummy.position.z });
    }
    towers.instanceMatrix.needsUpdate = true;
    if (towers.instanceColor) towers.instanceColor.needsUpdate = true;
    g.add(towers);

    var words = ['NEON', 'ΣΥΝΤ', '0xFF', 'ВХОД', '▓▓▓▓', 'LIVE'];
    var signMats = [];
    var signs = [];
    var signColors = [0xff2bd6, 0x1ee6ff, 0xb6ff00, 0xa04cff];
    for (i = 0; i < 4; i++) {
      signMats.push(new THREE.MeshBasicMaterial({
        map: signTexture(THREE, rnd, words[i]), color: hot(THREE, signColors[i], 1.5), transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      }));
    }
    var signGeo = new THREE.PlaneGeometry(0.9, 0.34);
    for (i = 0; i < 10; i++) {
      var sg = new THREE.Mesh(signGeo, signMats[i % 4]);
      var sa = rnd() * Math.PI * 2;
      var sr = 0.6 + rnd() * 1.8;
      sg.position.set(Math.cos(sa) * sr, 0.7 + rnd() * 1.7, Math.sin(sa) * sr);
      sg.rotation.y = rnd() * Math.PI;
      sg.scale.setScalar(0.7 + rnd() * 0.7);
      g.add(sg);
      signs.push(sg);
    }

    var antN = Math.min(tops.length, 16);
    var antGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 8);
    antGeo.translate(0, 0.5, 0);
    var antMat = std(THREE, 0x9a8fb0, 0.8, 0.4);
    var tipPos = new Float32Array(antN * 3);
    for (i = 0; i < antN; i++) {
      var tp = tops[i];
      var ah = 0.35 + rnd() * 0.6;
      var ant = new THREE.Mesh(antGeo, antMat);
      ant.position.set(tp.x, tp.y, tp.z);
      ant.scale.y = ah;
      g.add(ant);
      tipPos[i * 3] = tp.x;
      tipPos[i * 3 + 1] = tp.y + ah;
      tipPos[i * 3 + 2] = tp.z;
    }
    var tipGeo = new THREE.BufferGeometry();
    tipGeo.setAttribute('position', new THREE.BufferAttribute(tipPos, 3));
    var tipMat = new THREE.PointsMaterial({
      size: 0.1, color: 0xff3030, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    g.add(new THREE.Points(tipGeo, tipMat));

    // Каменный Свод: массивный потолок Нижнего мира
    var vaultGeo = new THREE.CylinderGeometry(5.4, 4.6, 1.1, 96, 8, false);
    var vp = vaultGeo.attributes.position;
    for (i = 0; i < vp.count; i++) {
      var vx = vp.getX(i);
      var vy = vp.getY(i);
      var vz = vp.getZ(i);
      if (vy < 0) {
        var vr = Math.sqrt(vx * vx + vz * vz);
        var bulge = 0.9 * Math.max(0, 1 - Math.pow(vr / 5.2, 2));
        var rock = (fbm(vx * 0.9, vz * 0.9, 3) - 0.5) * 0.5;
        vp.setY(i, vy - bulge - rock);
      }
    }
    vaultGeo.computeVertexNormals();
    var vault = new THREE.Mesh(vaultGeo, std(THREE, 0x1a1620, 0.2, 0.9, { flatShading: true }));
    vault.position.y = 4.7;
    g.add(vault);

    // светящиеся провода и кабели с Свода к башням
    var cPos = [];
    var cCol = [];
    var cA = new THREE.Color(0x7b2cbf);
    var cB = new THREE.Color(0xff2bd6);
    var tmp = new THREE.Color();
    for (i = 0; i < P.cables; i++) {
      var ca = rnd() * Math.PI * 2;
      var cr = Math.pow(rnd(), 0.6) * 3.1;
      var sx = Math.cos(ca) * cr;
      var sz = Math.sin(ca) * cr;
      var sy = 4.7 - 0.9 * Math.max(0, 1 - Math.pow(cr / 5.2, 2)) - 0.3;
      var target = tops.length ? tops[i % tops.length] : { x: 0, y: 1.5, z: 0 };
      var ex = target.x + (rnd() - 0.5) * 0.6;
      var ez = target.z + (rnd() - 0.5) * 0.6;
      var ey = target.y + 0.3 + rnd() * 0.5;
      var steps = 8;
      var sag = 0.25 + rnd() * 0.4;
      tmp.copy(cA).lerp(cB, rnd());
      for (var k = 0; k < steps; k++) {
        var t0 = k / steps;
        var t1 = (k + 1) / steps;
        cPos.push(
          lerp(sx, ex, t0), lerp(sy, ey, t0) - Math.sin(Math.PI * t0) * sag, lerp(sz, ez, t0),
          lerp(sx, ex, t1), lerp(sy, ey, t1) - Math.sin(Math.PI * t1) * sag, lerp(sz, ez, t1)
        );
        cCol.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
      }
    }
    var cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cPos), 3));
    cGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cCol), 3));
    var cableMat = new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    g.add(new THREE.LineSegments(cGeo, cableMat));

    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '160,76,255', 256), transparent: true, opacity: 0.4,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    glow.scale.set(7, 5, 1);
    glow.position.y = 1.4;
    g.add(glow);

    var hit = hitSphere(THREE, 'neon', 0, 1.5, 0, 4.2);

    function update(t, dt, sel) {
      for (var k = 0; k < signs.length; k++) {
        signs[k].material.opacity = 0.55 + 0.45 * Math.abs(Math.sin(t * (1.3 + k * 0.37) + k));
      }
      tipMat.opacity = 0.45 + 0.55 * (Math.sin(t * 3.2) > 0.2 ? 1 : 0.15);
      cableMat.opacity = 0.7 + 0.2 * Math.sin(t * 2.1);
      glow.material.opacity = sel ? 0.6 : 0.4;
    }

    return {
      group: g, update: update, hits: [hit],
      light: {
        pos: [0, 1.7, 0], color: 0x9b4dff, dist: 10, base: 1.5,
        fn: function (t, sel) { return (sel ? 1.45 : 1) + Math.sin(t * 7.3) * 0.08 * Math.sin(t * 1.1); }
      }
    };
  }

  /* ---------- 3. Пустоши: рельеф, развалины, песчаная пыль, багровая дымка ---------- */
  function buildWastes(THREE, P, rnd) {
    var g = new THREE.Group();
    var terrain = buildTerrain(THREE, P);
    g.add(terrain);

    var geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    var ruins = new THREE.InstancedMesh(geo, std(THREE, 0xffffff, 0.1, 0.9, { flatShading: true }), P.ruins);
    var dummy = new THREE.Object3D();
    var color = new THREE.Color();
    var placed = 0;
    var guard = 0;
    while (placed < P.ruins && guard < 400) {
      guard++;
      var a = rnd() * Math.PI * 2;
      var r = 4.8 + rnd() * 5.4;
      var x = Math.cos(a) * r;
      var z = Math.sin(a) * r;
      if (Math.hypot(x - A_POS.x, z - A_POS.z) < 3.2 || Math.hypot(x - T_POS.x, z - T_POS.z) < 3) continue;
      if (canyonAlong(x, z) > 6 && Math.abs(canyonPerp(x, z)) < 2.2) continue;
      var h = 0.35 + rnd() * 1.1;
      dummy.position.set(x, heightAt(x, z) - 0.05, z);
      dummy.rotation.set((rnd() - 0.5) * 0.4, rnd() * 3, (rnd() - 0.5) * 0.5);
      dummy.scale.set(0.2 + rnd() * 0.5, h, 0.2 + rnd() * 0.5);
      dummy.updateMatrix();
      ruins.setMatrixAt(placed, dummy.matrix);
      color.setHex(rnd() < 0.5 ? 0x4a4030 : 0x2a2622);
      ruins.setColorAt(placed, color);
      placed++;
    }
    ruins.count = placed;
    ruins.instanceMatrix.needsUpdate = true;
    if (ruins.instanceColor) ruins.instanceColor.needsUpdate = true;
    g.add(ruins);

    var n = P.dust;
    var pos = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var pa = rnd() * Math.PI * 2;
      var pr = 2 + rnd() * 9;
      pos[i * 3] = Math.cos(pa) * pr;
      pos[i * 3 + 1] = 0.2 + rnd() * 2.2;
      pos[i * 3 + 2] = Math.sin(pa) * pr;
    }
    var dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var dust = new THREE.Points(dGeo, new THREE.PointsMaterial({
      size: 0.06, color: 0xe0a84a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    g.add(dust);

    var hazeTex = glowTexture(THREE, '160,20,22', 256);
    var hazes = [];
    [0.5, 1.3, 2.2].forEach(function (y, k) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({
        map: hazeTex, transparent: true, opacity: 0.14, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide
      }));
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      m.userData.ph = k * 1.7;
      g.add(m);
      hazes.push(m);
    });

    function update(t, dt, sel) {
      dust.rotation.y += dt * 0.02;
      for (var k = 0; k < hazes.length; k++) {
        hazes[k].material.opacity = (sel ? 0.22 : 0.14) + 0.03 * Math.sin(t * 0.5 + hazes[k].userData.ph);
      }
    }

    return { group: g, update: update, hits: [terrain], light: null };
  }

  /* ---------- 4. Город Астры ---------- */
  function buildAstra(THREE, P, rnd) {
    var g = new THREE.Group();
    var baseY = heightAt(A_POS.x, A_POS.z);
    g.position.set(A_POS.x, baseY, A_POS.z);

    var stone = std(THREE, 0x33423a, 0.15, 0.9, { flatShading: true });
    var i;

    for (i = 0; i < 12; i++) {
      var a = rnd() * Math.PI * 2;
      var r = 0.3 + rnd() * 1.9;
      var x = Math.cos(a) * r;
      var z = Math.sin(a) * r;
      var type = i % 3;
      var m;
      if (type === 0) {
        var h = 0.5 + rnd() * 1.1;
        m = new THREE.Mesh(new THREE.BoxGeometry(0.4 + rnd() * 0.4, h, 0.4 + rnd() * 0.4), stone);
        m.position.set(x, h / 2 - 0.1, z);
        m.rotation.set((rnd() - 0.5) * 0.25, rnd() * 3, (rnd() - 0.5) * 0.3);
      } else if (type === 1) {
        var ch = 0.5 + rnd() * 0.9;
        m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, ch, 16), stone);
        m.position.set(x, ch / 2 - 0.1, z);
        m.rotation.z = (rnd() - 0.5) * 0.35;
      } else {
        m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.1, 12, 32, Math.PI), stone);
        m.position.set(x, 0.55, z);
        m.rotation.y = rnd() * 3;
      }
      g.add(m);
    }

    var moss = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 2),
      new THREE.MeshBasicMaterial({ color: hot(THREE, 0x2ecc71, 1.4) }),
      70
    );
    var dummy = new THREE.Object3D();
    for (i = 0; i < 70; i++) {
      var ma = rnd() * Math.PI * 2;
      var mr = 0.2 + rnd() * 2.1;
      var s = 0.05 + rnd() * 0.12;
      dummy.position.set(Math.cos(ma) * mr, rnd() * 1.1 - 0.05, Math.sin(ma) * mr);
      dummy.scale.set(s * 1.4, s * 0.6, s * 1.4);
      dummy.updateMatrix();
      moss.setMatrixAt(i, dummy.matrix);
    }
    moss.instanceMatrix.needsUpdate = true;
    g.add(moss);

    var rootMats = [
      new THREE.MeshBasicMaterial({ color: hot(THREE, 0x2ecc71, 1.3) }),
      new THREE.MeshBasicMaterial({ color: hot(THREE, 0xc9a227, 1.3) })
    ];
    for (i = 0; i < 10; i++) {
      var pts = [];
      var ra = rnd() * Math.PI * 2;
      var px = Math.cos(ra) * (1.8 + rnd() * 0.6);
      var pz = Math.sin(ra) * (1.8 + rnd() * 0.6);
      var py = 0.02;
      for (var k = 0; k < 6; k++) {
        pts.push(new THREE.Vector3(px, py, pz));
        px *= 0.72 + rnd() * 0.12;
        pz *= 0.72 + rnd() * 0.12;
        px += (rnd() - 0.5) * 0.35;
        pz += (rnd() - 0.5) * 0.35;
        py += 0.1 + rnd() * 0.22;
      }
      var curve = new THREE.CatmullRomCurve3(pts);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.028 + rnd() * 0.02, 10, false), rootMats[i % 2]));
    }

    var fn = P.fireflies;
    var fPos = new Float32Array(fn * 3);
    var fData = [];
    for (i = 0; i < fn; i++) {
      var fa = rnd() * Math.PI * 2;
      var fr = rnd() * 2.6;
      fData.push({ a: fa, r: fr, y: 0.3 + rnd() * 1.6, sp: 0.15 + rnd() * 0.3, ph: rnd() * 6.28 });
      fPos[i * 3] = Math.cos(fa) * fr;
      fPos[i * 3 + 1] = fData[i].y;
      fPos[i * 3 + 2] = Math.sin(fa) * fr;
    }
    var fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    var fMat = new THREE.PointsMaterial({
      size: 0.09, color: 0xb9f27a, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending
    });
    g.add(new THREE.Points(fGeo, fMat));

    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '46,204,113', 256), transparent: true, opacity: 0.4,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    glow.scale.set(5, 3, 1);
    glow.position.y = 0.8;
    g.add(glow);

    var hit = hitSphere(THREE, 'astra', A_POS.x, baseY + 0.8, A_POS.z, 2.6);

    function update(t, dt, sel) {
      var p = fGeo.attributes.position;
      for (var k = 0; k < fn; k++) {
        var f = fData[k];
        var a2 = f.a + t * f.sp;
        p.setXYZ(k, Math.cos(a2) * f.r, f.y + Math.sin(t * 0.8 + f.ph) * 0.25, Math.sin(a2) * f.r);
      }
      p.needsUpdate = true;
      glow.material.opacity = (sel ? 0.6 : 0.36) + 0.1 * (0.5 + 0.5 * Math.sin(t * 1.2));
    }

    return {
      group: g, update: update, hits: [hit],
      light: {
        pos: [A_POS.x, baseY + 1.3, A_POS.z], color: 0x2ecc71, dist: 7, base: 1.4,
        fn: function (t, sel) { return (sel ? 1.5 : 1) + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.2)); }
      }
    };
  }

  /* ---------- 5. Храм Ритма ---------- */
  function buildTemple(THREE, P, rnd) {
    var g = new THREE.Group();
    var baseY = heightAt(T_POS.x, T_POS.z);
    g.position.set(T_POS.x, baseY, T_POS.z);

    var metal = std(THREE, 0x15151c, 0.88, 0.32, { flatShading: true });
    var edgeMat = new THREE.LineBasicMaterial({
      color: hot(THREE, 0xff1e1e, 1.5), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });

    function spire(radius, height, segs, x, z) {
      var geo = new THREE.ConeGeometry(radius, height, segs);
      var m = new THREE.Mesh(geo, metal);
      m.position.set(x, height / 2, z);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), edgeMat));
      g.add(m);
      return m;
    }

    var base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 0.35, 12), metal);
    base1.position.y = 0.1;
    g.add(base1);
    var base2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 0.35, 12), metal);
    base2.position.y = 0.45;
    g.add(base2);

    var main = spire(0.5, 3.6, 6, 0, 0);
    main.position.y += 0.6;
    for (var i = 0; i < 4; i++) {
      var a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      var f = spire(0.26, 2.3, 5, Math.cos(a) * 0.95, Math.sin(a) * 0.95);
      f.position.y += 0.5;
    }

    var thornGeo = new THREE.ConeGeometry(0.1, 0.95, 8);
    for (i = 0; i < 12; i++) {
      var ta = (i / 12) * Math.PI * 2;
      var thorn = new THREE.Mesh(thornGeo, metal);
      thorn.position.set(Math.cos(ta) * 1.75, 0.65, Math.sin(ta) * 1.75);
      thorn.rotation.set(Math.sin(ta) * 0.7, 0, -Math.cos(ta) * 0.7);
      g.add(thorn);
    }

    var buttGeo = new THREE.BoxGeometry(0.12, 1.9, 0.12);
    for (i = 0; i < 4; i++) {
      var ba = (i / 4) * Math.PI * 2;
      var bt = new THREE.Mesh(buttGeo, metal);
      bt.position.set(Math.cos(ba) * 0.75, 1.3, Math.sin(ba) * 0.75);
      bt.rotation.set(Math.sin(ba) * 0.38, 0, -Math.cos(ba) * 0.38);
      g.add(bt);
    }

    var ringGeo = new THREE.TorusGeometry(1, 0.035, 10, 128);
    var rings = [];
    for (i = 0; i < 4; i++) {
      var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
        color: hot(THREE, 0xff1e1e, 1.5), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.2;
      g.add(ring);
      rings.push(ring);
    }

    var hit = hitSphere(THREE, 'temple', T_POS.x, baseY + 1.6, T_POS.z, 2.7);
    var BPS = 2; // 120 BPM

    function update(t, dt, sel) {
      var beat = (t * BPS) % 1;
      for (var k = 0; k < rings.length; k++) {
        var s = (beat + k / rings.length) % 1;
        rings[k].scale.setScalar(1.3 + s * 2.8);
        rings[k].material.opacity = (1 - s) * (sel ? 0.95 : 0.75);
      }
      edgeMat.opacity = 0.55 + 0.45 * Math.exp(-beat * 6);
    }

    return {
      group: g, update: update, hits: [hit],
      light: {
        pos: [T_POS.x, baseY + 1.2, T_POS.z], color: 0xff1e1e, dist: 9, base: 1.4,
        fn: function (t, sel) { return (sel ? 1.5 : 1) + Math.exp(-((t * BPS) % 1) * 6) * 1.1; }
      }
    };
  }

  /* ---------- 6. Бункер Они ---------- */
  function buildBunker(THREE, P, rnd) {
    var g = new THREE.Group();
    var along = 9.9;
    var bx = B_UX * along;
    var bz = B_UZ * along;
    var baseY = heightAt(bx, bz);
    g.position.set(bx, baseY, bz);
    g.rotation.y = Math.atan2(-B_UX, -B_UZ); // вход смотрит к центру карты

    var steel = std(THREE, 0x3a3d44, 0.88, 0.38, { flatShading: true });
    var dark = std(THREE, 0x1c1e23, 0.82, 0.5, { flatShading: true });
    var i;

    var frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.5, 0.6), dark);
    frame.position.y = 0.75;
    g.add(frame);
    var door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.05, 0.3), steel);
    door.position.set(0, 0.55, 0.28);
    g.add(door);
    for (i = 0; i < 3; i++) {
      var rib = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.07, 0.34), dark);
      rib.position.set(0, 0.25 + i * 0.32, 0.3);
      g.add(rib);
    }
    var rivetGeo = new THREE.SphereGeometry(0.04, 14, 10);
    for (i = 0; i < 12; i++) {
      var rv = new THREE.Mesh(rivetGeo, steel);
      rv.position.set(-0.55 + (i % 4) * 0.37, 0.2 + Math.floor(i / 4) * 0.34, 0.46);
      g.add(rv);
    }

    [1.5, 1.1, 0.75].forEach(function (h, k) {
      var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, h, 10), steel);
      ant.position.set(-0.7 + k * 0.5, 1.5 + h / 2, -0.1);
      g.add(ant);
    });
    var dish = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), steel);
    dish.position.set(0.65, 1.62, -0.05);
    dish.rotation.x = Math.PI / 2 - 0.35;
    g.add(dish);

    var beaconGroup = new THREE.Group();
    beaconGroup.position.set(0, 3.15, -0.1);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshBasicMaterial({ color: hot(THREE, 0xf39c12, 1.8) }));
    beaconGroup.add(bulb);
    var beaconGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '243,156,18', 256), transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    beaconGlow.scale.set(1.8, 1.8, 1);
    beaconGroup.add(beaconGlow);
    var beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 3.4, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xf39c12, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false
      })
    );
    beam.rotation.z = -Math.PI / 2;
    beam.position.x = 1.7;
    var beamPivot = new THREE.Group();
    beamPivot.add(beam);
    beaconGroup.add(beamPivot);
    g.add(beaconGroup);

    var hit = hitSphere(THREE, 'bunker', bx, baseY + 1.4, bz, 2.4);
    var blinkNow = 1;

    function update(t, dt, sel) {
      beamPivot.rotation.y += dt * 0.9;
      var blink = 0.55 + 0.45 * Math.max(0, Math.sin(t * 2.4));
      blinkNow = blink;
      bulb.scale.setScalar(0.9 + blink * 0.3);
      beaconGlow.material.opacity = (sel ? 0.95 : 0.7) * blink;
    }

    return {
      group: g, update: update, hits: [hit],
      light: {
        pos: [bx, baseY + 2.8, bz], color: 0xf39c12, dist: 7, base: 1.5,
        fn: function (t, sel) { return (sel ? 1.4 : 1) * (0.7 + 0.3 * blinkNow); }
      }
    };
  }

  /* ---------- 7. Ядро: золотая воронка (+ ступенчатая шахта под Кварталами) ---------- */
  var CORE_VERT = [
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'uniform float uScale;',
    'attribute float aT;',
    'attribute float aArm;',
    'attribute float aSeed;',
    'varying float vT;',
    'void main() {',
    '  float t = aT;',
    '  float R = (4.3 * pow(1.0 - t, 1.5) + 0.12) * uScale;',
    '  float ang = aArm * 2.0943951 + t * 14.0 + uTime * (0.35 + (1.0 - t) * 2.0);',
    '  float wob = 1.0 + 0.07 * sin(aSeed * 40.0 + uTime * 1.3);',
    '  vec3 p = vec3(cos(ang) * R * wob, (2.2 - t * 4.8) * uScale, sin(ang) * R * wob);',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  gl_PointSize = (1.6 + (1.0 - t) * 3.4 + aSeed * 1.2) * uPixelRatio * (9.0 * uScale / -mv.z);',
    '  vT = t;',
    '}'
  ].join('\n');

  var CORE_FRAG = [
    'varying float vT;',
    'void main() {',
    '  float d = length(gl_PointCoord - 0.5) * 2.0;',
    '  if (d > 1.0) discard;',
    '  float a = pow(1.0 - d, 1.5);',
    '  vec3 gold = vec3(1.0, 0.84, 0.0);',
    '  vec3 hot = vec3(1.0, 0.97, 0.8);',
    '  gl_FragColor = vec4(mix(gold, hot, smoothstep(0.55, 1.0, vT)) * (1.1 + vT), a);',
    '}'
  ].join('\n');

  function coreSpiral(THREE, n, rnd, shared, scale) {
    var aT = new Float32Array(n);
    var aArm = new Float32Array(n);
    var aSeed = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      aT[i] = Math.pow(rnd(), 0.8);
      aArm[i] = Math.floor(rnd() * 3);
      aSeed[i] = rnd();
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
    geo.setAttribute('aArm', new THREE.BufferAttribute(aArm, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
    var pts = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms: { uTime: shared.uTime, uPixelRatio: shared.uPixelRatio, uScale: { value: scale } },
      vertexShader: CORE_VERT, fragmentShader: CORE_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    pts.frustumCulled = false;
    return pts;
  }

  /* Ступенчатая воронка: террасы-уступы, ведущие вниз к Ядру. Профиль для LatheGeometry */
  function steppedFunnel(THREE, rTop, rBottom, yTop, yBottom, steps, segs, material, edgeMat) {
    var g = new THREE.Group();
    var prof = [];
    var rings = [];
    for (var s = 0; s <= steps; s++) {
      var r = lerp(rTop, rBottom, Math.pow(s / steps, 0.9));
      var y = lerp(yTop, yBottom, s / steps);
      if (s === 0) prof.push(new THREE.Vector2(r, y));
      else {
        var prev = prof[prof.length - 1];
        prof.push(new THREE.Vector2(r, prev.y));   // уступ (горизонтальная полка)
        prof.push(new THREE.Vector2(r, y));        // вертикальный спуск
        rings.push({ r: r, y: prev.y });
      }
    }
    g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, segs), material));
    rings.forEach(function (rg) {
      var t = new THREE.Mesh(new THREE.TorusGeometry(rg.r, 0.03 + rg.r * 0.004, 8, segs), edgeMat);
      t.rotation.x = Math.PI / 2;
      t.position.y = rg.y;
      g.add(t);
    });
    return g;
  }

  function buildCore(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    g.position.y = -6.3;
    var i;

    var spiral = coreSpiral(THREE, P.coreN, rnd, shared, 1);
    g.add(spiral);

    var prof = [];
    for (i = 0; i <= 24; i++) {
      var t = i / 24;
      prof.push(new THREE.Vector2(4.3 * Math.pow(1 - t, 1.5) + 0.12, 2.2 - t * 4.8));
    }
    g.add(new THREE.Mesh(
      new THREE.LatheGeometry(prof, 64),
      new THREE.MeshBasicMaterial({
        color: 0xffd700, wireframe: true, transparent: true, opacity: 0.16,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      })
    ));

    var ringGeo = new THREE.TorusGeometry(1, 0.025, 10, 160);
    var rings = [];
    for (i = 0; i < 9; i++) {
      var tt = (i + 0.5) / 9;
      var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
        color: hot(THREE, 0xffd700, 1.4), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      ring.scale.setScalar(4.3 * Math.pow(1 - tt, 1.5) + 0.12);
      ring.position.y = 2.2 - tt * 4.8;
      ring.rotation.x = Math.PI / 2;
      ring.userData.sp = 0.4 + (1 - tt) * 1.8;
      g.add(ring);
      rings.push(ring);
    }

    var heart = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 24), new THREE.MeshBasicMaterial({ color: hot(THREE, 0xfff4c2, 2.2), fog: false }));
    heart.position.y = -2.7;
    g.add(heart);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '255,215,0', 256), transparent: true, opacity: 0.9,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    halo.scale.set(6, 6, 1);
    halo.position.y = -2.6;
    g.add(halo);

    // ступенчатая шахта от дна воронки в центре карты вниз к Ядру
    var shaft = steppedFunnel(
      THREE, 2.7, 1.1, 5.4, 2.4, 6, 64,
      new THREE.MeshStandardMaterial({ color: 0x14101a, metalness: 0.3, roughness: 0.85, side: THREE.DoubleSide, flatShading: true }),
      new THREE.MeshBasicMaterial({ color: hot(THREE, 0xc9a227, 1.5), fog: false })
    );
    g.add(shaft);

    var hit = hitSphere(THREE, 'core', 0, -6.0, 0, 4.4);

    function update(t, dt, sel) {
      for (var k = 0; k < rings.length; k++) rings[k].rotation.z += dt * rings[k].userData.sp;
      var pulse = 0.5 + 0.5 * Math.sin(t * 2.0);
      heart.scale.setScalar(1 + pulse * 0.25);
      halo.material.opacity = (sel ? 1 : 0.8) * (0.7 + 0.3 * pulse);
    }

    return {
      group: g, update: update, hits: [hit],
      light: {
        pos: [0, -7.8, 0], color: 0xffd700, dist: 12, base: 2,
        fn: function (t, sel) { return (sel ? 1.5 : 1) + 0.3 * (0.5 + 0.5 * Math.sin(t * 2)); }
      }
    };
  }

  /* ---------- 8. Цифровой мир Матрицы ---------- */
  var MX_VERT = [
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'uniform float uPoint;',
    'varying float vY;',
    'void main() {',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vY = wp.y;',
    '  vec4 mv = viewMatrix * wp;',
    '  gl_Position = projectionMatrix * mv;',
    '  gl_PointSize = uPoint * uPixelRatio * (24.0 / -mv.z);',
    '}'
  ].join('\n');

  var MX_FRAG_LINE = [
    'uniform float uTime;',
    'uniform float uHi;',
    'varying float vY;',
    'void main() {',
    '  float band = 0.5 + 0.5 * sin(vY * 0.55 - uTime * 1.4);',
    '  float a = 0.2 + 0.28 * band + uHi * 0.4;',
    '  vec3 c = mix(vec3(0.22, 0.74, 0.97), vec3(0.85, 0.96, 1.0), band * 0.6 + uHi * 0.4);',
    '  gl_FragColor = vec4(c * 1.3, a);',
    '}'
  ].join('\n');

  var MX_FRAG_POINT = [
    'uniform float uTime;',
    'uniform float uHi;',
    'varying float vY;',
    'void main() {',
    '  float d = length(gl_PointCoord - 0.5) * 2.0;',
    '  if (d > 1.0) discard;',
    '  float band = 0.5 + 0.5 * sin(vY * 0.55 - uTime * 1.4);',
    '  float a = (0.5 + 0.5 * band + uHi * 0.5) * pow(1.0 - d, 1.2);',
    '  gl_FragColor = vec4(vec3(0.6, 0.9, 1.0) * 1.4, a);',
    '}'
  ].join('\n');

  function buildMatrix(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    var ico = new THREE.IcosahedronGeometry(14.5, 3);
    var uniforms = {
      uTime: shared.uTime, uPixelRatio: shared.uPixelRatio, uHi: { value: 0 }, uPoint: { value: 2.6 }
    };
    var lineMat = new THREE.ShaderMaterial({
      uniforms: uniforms, vertexShader: MX_VERT, fragmentShader: MX_FRAG_LINE,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    var pointMat = new THREE.ShaderMaterial({
      uniforms: uniforms, vertexShader: MX_VERT, fragmentShader: MX_FRAG_POINT,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(ico, 1), lineMat));
    g.add(new THREE.Points(ico, pointMat));

    var hit = new THREE.Mesh(new THREE.SphereGeometry(14.6, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide }));
    hit.visible = false;
    hit.userData.zone = 'matrix';

    function update(t, dt, sel) {
      g.rotation.y += dt * 0.02;
      uniforms.uHi.value += ((sel ? 1 : 0) - uniforms.uHi.value) * (1 - Math.exp(-dt * 4));
    }

    return { group: g, update: update, hits: [hit], light: null };
  }

  /* ---------- Золотой Стержень — сквозная ось ---------- */
  function buildRod(THREE, rnd) {
    var g = new THREE.Group();
    var yMin = -8.6;
    var yMax = 10.4;
    var len = yMax - yMin;

    var core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, len, 20, 1),
      new THREE.MeshBasicMaterial({ color: hot(THREE, 0xffe28a, 1.6), fog: false })
    );
    core.position.y = (yMax + yMin) / 2;
    g.add(core);

    var glow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, len, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xc9a227, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      })
    );
    glow.position.y = core.position.y;
    g.add(glow);

    var pulseGeo = new THREE.SphereGeometry(0.14, 20, 14);
    var pulses = [];
    for (var i = 0; i < 8; i++) {
      var m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({
        color: hot(THREE, 0xfff1b0, 1.8), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      m.userData = { ph: i / 8, sp: 0.05 + rnd() * 0.04, dir: i % 2 ? 1 : -1 };
      g.add(m);
      pulses.push(m);
    }

    function update(t) {
      for (var k = 0; k < pulses.length; k++) {
        var p = pulses[k];
        var u = ((p.userData.ph + t * p.userData.sp * p.userData.dir) % 1 + 1) % 1;
        p.position.y = yMin + u * len;
        p.scale.setScalar(0.8 + 0.5 * Math.sin(u * 20 + t * 3));
      }
      glow.material.opacity = 0.16 + 0.06 * Math.sin(t * 1.7);
    }

    return { group: g, update: update };
  }

  /* ========================================================================
     ОКРУЖЕНИЯ ВНУТРИ ЛОКАЦИЙ (осмотр на 360°)
     Каждый построитель возвращает
       { group, update(t, dt), lights: [{ pos, color, dist, base, fn }], eye: [x, y, z], yaw, pitch, fov,
         fog: { c, d }, bloom: { s, r, t }, ambient: [цвет, сила], dir: [цвет, сила] }
     Мир держит ровно шесть PointLight и перенастраивает их под каждое окружение —
     поэтому при телепорте шейдеры не перекомпилируются.
     ======================================================================== */
  function beatOf(t) { return (t * 2) % 1; }          // 120 BPM
  function kickOf(t) { return Math.exp(-beatOf(t) * 6); }

  /* ---------- 1. Верхний Мир: парящие золотые колонны, мраморные осколки, лучи света ---------- */
  function interiorUpper(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    var marble = new THREE.MeshPhysicalMaterial({
      color: 0xf2ecdc, roughness: 0.22, metalness: 0.08, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide
    });
    var goldM = std(THREE, 0xe8d7a0, 0.75, 0.28, { emissive: 0xc9a227, emissiveIntensity: 0.16 });
    var glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.5, 0.6), fog: false });
    var i;

    var plat = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.5, 0.5, 72), marble);
    plat.position.y = -1.95;
    g.add(plat);
    [3.3, 1.7].forEach(function (r) {
      var t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 12, 160), glowM);
      t.rotation.x = Math.PI / 2;
      t.position.y = -1.68;
      g.add(t);
    });

    // парящие золотые колонны: три кольца разной высоты, часть сломана
    var colGeo = new THREE.CylinderGeometry(0.45, 0.55, 1, 32);
    var capGeo = new THREE.BoxGeometry(1.5, 0.32, 1.5);
    var floaters = [];
    [{ n: 12, r: 8.6, h0: 4.5, h1: 8, y: -1.7 }, { n: 14, r: 15, h0: 7, h1: 12, y: -3.2 }, { n: 10, r: 24, h0: 9, h1: 16, y: -5 }]
      .forEach(function (ring) {
        for (i = 0; i < ring.n; i++) {
          var a = (i / ring.n) * Math.PI * 2 + rnd() * 0.15;
          var h = ring.h0 + rnd() * (ring.h1 - ring.h0);
          if (rnd() < 0.28) h *= 0.55;
          var y0 = ring.y + (ring.r > 12 ? rnd() * 2 : 0);
          var c = new THREE.Mesh(colGeo, goldM);
          c.scale.y = h;
          c.position.set(Math.cos(a) * ring.r, y0 + h / 2, Math.sin(a) * ring.r);
          c.rotation.z = (rnd() - 0.5) * 0.05;
          g.add(c);
          var cap = new THREE.Mesh(capGeo, marble);
          cap.position.set(c.position.x, y0 + h + 0.16, c.position.z);
          cap.rotation.y = a;
          g.add(cap);
          floaters.push({ m: [c, cap], ph: rnd() * 6.28, amp: ring.r > 12 ? 0.35 : 0.08 });
        }
      });

    // мраморные осколки идеального мира
    var shardGeos = [new THREE.OctahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 0), new THREE.TetrahedronGeometry(1, 0)];
    var shards = [];
    for (i = 0; i < 34; i++) {
      var sm = new THREE.Mesh(shardGeos[i % 3], marble);
      var sa = rnd() * Math.PI * 2;
      var sr = 5 + rnd() * 20;
      var ss = 0.4 + rnd() * 1.6;
      sm.position.set(Math.cos(sa) * sr, -3 + rnd() * 14, Math.sin(sa) * sr);
      sm.scale.set(ss, ss * (0.8 + rnd()), ss);
      sm.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
      sm.userData = { y0: sm.position.y, ph: rnd() * 6.28, rs: (rnd() - 0.5) * 0.3 };
      g.add(sm);
      shards.push(sm);
    }

    // разорванные арки вдали
    for (i = 0; i < 5; i++) {
      var aa = (i / 5) * Math.PI * 2 + 0.4;
      var arch = new THREE.Mesh(new THREE.TorusGeometry(4 + rnd() * 2, 0.5, 16, 48, Math.PI * (0.7 + rnd() * 0.3)), goldM);
      arch.position.set(Math.cos(aa) * 26, -2 + rnd() * 6, Math.sin(aa) * 26);
      arch.rotation.set(rnd() * 0.4, aa + Math.PI / 2, 0);
      g.add(arch);
    }

    // лучи света сверху
    var rayMat = new THREE.MeshBasicMaterial({
      color: 0xc9a227, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    });
    var rays = [];
    for (i = 0; i < 9; i++) {
      var ra = (i / 9) * Math.PI * 2 + rnd();
      var rr = 4 + rnd() * 14;
      var ray = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 1.8 + rnd() * 1.6, 34, 28, 1, true), rayMat.clone());
      ray.position.set(Math.cos(ra) * rr, 12, Math.sin(ra) * rr);
      ray.rotation.z = (rnd() - 0.5) * 0.25;
      ray.rotation.x = (rnd() - 0.5) * 0.25;
      ray.userData.ph = rnd() * 6.28;
      g.add(ray);
      rays.push(ray);
    }

    var under = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '243,225,170', 256), transparent: true, opacity: 0.7,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    under.scale.set(120, 120, 1);
    under.position.y = -22;
    g.add(under);

    g.add(makeFloaters(THREE, shared, {
      count: 240 * P.floaters, box: [46, 26, 46], vel: [0, 0.18, 0], sway: 0.6, size: 3.2,
      color: 0xffe9a8, color2: 0xffffff, alpha: 0.8, seed: 11
    }));

    function update(t, dt) {
      for (var k = 0; k < shards.length; k++) {
        var s = shards[k];
        s.position.y = s.userData.y0 + Math.sin(t * 0.35 + s.userData.ph) * 0.5;
        s.rotation.y += dt * s.userData.rs;
      }
      for (k = 0; k < floaters.length; k++) {
        var f = floaters[k];
        var dy = Math.sin(t * 0.4 + f.ph) * f.amp * dt;
        f.m[0].position.y += dy;
        f.m[1].position.y += dy;
      }
      for (k = 0; k < rays.length; k++) rays[k].material.opacity = 0.07 + 0.05 * Math.sin(t * 0.7 + rays[k].userData.ph);
    }

    return {
      group: g, update: update, eye: [0, 0.2, 0], yaw: 0.3, pitch: 0.05, fov: 70,
      fog: { c: 0x1a1b34, d: 0.011 }, bloom: { s: 0.9, r: 0.6, t: 0.3 },
      ambient: [0x8fa4d8, 0.9], dir: [0xcfe0ff, 0.6],
      lights: [
        { pos: [0, 6, 0], color: 0xffd36a, dist: 32, base: 2.2, fn: function (t) { return 1 + 0.1 * Math.sin(t * 1.3); } },
        { pos: [0, 3, -8], color: 0xcfe0ff, dist: 28, base: 1.2 },
        { pos: [6, -1, 6], color: 0xc9a227, dist: 22, base: 1.0 },
        { pos: [-8, 2, 5], color: 0xc9a227, dist: 22, base: 0.8 },
        { pos: [0, -8, 0], color: 0xffe9a8, dist: 40, base: 0.8 },
        null
      ]
    };
  }

  /* ---------- 2. Неоновые Кварталы: улочки между кривыми небоскрёбами ---------- */
  function interiorNeon(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    var GY = -1.7;
    var i;

    var winTex = windowsTexture(THREE, rnd);
    var boxGeo = new THREE.BoxGeometry(1, 1, 1);
    boxGeo.translate(0, 0.5, 0);
    var N = P.mobile ? 150 : 240;
    var towers = new THREE.InstancedMesh(boxGeo, new THREE.MeshBasicMaterial({ map: winTex }), N);
    var palette = [0x7b2cbf, 0xff2bd6, 0xb6ff00, 0x1ee6ff, 0xa04cff, 0xff4d9a];
    var dummy = new THREE.Object3D();
    var color = new THREE.Color();
    var tops = [];
    var placed = 0;
    var guard = 0;
    while (placed < N && guard < 4000) {
      guard++;
      var a = rnd() * Math.PI * 2;
      var r = 11 + Math.pow(rnd(), 0.8) * 38;
      var q = Math.round(a / (Math.PI / 2)) * (Math.PI / 2);
      if (r * Math.abs(Math.sin(a - q)) < 5.6) continue; // четыре улицы вдоль осей
      var w = 3 + rnd() * 4.5;
      var d = 3 + rnd() * 4.5;
      var h = 9 + rnd() * 20;
      dummy.position.set(Math.cos(a) * r, GY, Math.sin(a) * r);
      dummy.rotation.set((rnd() - 0.5) * 0.1, rnd() * 3, (rnd() - 0.5) * 0.12);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      towers.setMatrixAt(placed, dummy.matrix);
      color.setHex(palette[Math.floor(rnd() * palette.length)]).multiplyScalar(1.5);
      towers.setColorAt(placed, color);
      if (r < 30) tops.push({ x: dummy.position.x, y: GY + h, z: dummy.position.z });
      placed++;
    }
    towers.count = placed;
    towers.instanceMatrix.needsUpdate = true;
    if (towers.instanceColor) towers.instanceColor.needsUpdate = true;
    g.add(towers);

    // мокрая мостовая
    var ground = new THREE.Mesh(new THREE.CircleGeometry(72, 96), std(THREE, 0x0b0812, 0.55, 0.28));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = GY;
    g.add(ground);
    var laneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.2, 1.4), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    for (i = 0; i < 4; i++) {
      var lane = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 70), laneMat);
      lane.rotation.x = -Math.PI / 2;
      lane.rotation.z = (i * Math.PI) / 2;
      lane.position.y = GY + 0.02;
      lane.position.x = Math.sin((i * Math.PI) / 2) * 35;
      lane.position.z = Math.cos((i * Math.PI) / 2) * 35;
      g.add(lane);
    }
    var plaza = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.07, 12, 128), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.3, 1.5) }));
    plaza.rotation.x = Math.PI / 2;
    plaza.position.y = GY + 0.03;
    g.add(plaza);

    // Каменный Свод над улицами и сталактиты
    var vaultGeo = new THREE.CylinderGeometry(72, 62, 3, 96, 6, false);
    var vp = vaultGeo.attributes.position;
    for (i = 0; i < vp.count; i++) {
      var vy = vp.getY(i);
      if (vy < 0) vp.setY(i, vy - (fbm(vp.getX(i) * 0.12, vp.getZ(i) * 0.12, 3) - 0.3) * 4);
    }
    vaultGeo.computeVertexNormals();
    var vault = new THREE.Mesh(vaultGeo, std(THREE, 0x1a1620, 0.2, 0.9, { flatShading: true }));
    vault.position.y = 33;
    g.add(vault);
    var stalGeo = new THREE.ConeGeometry(1, 1, 8);
    stalGeo.rotateX(Math.PI);
    stalGeo.translate(0, -0.5, 0);
    var stal = new THREE.InstancedMesh(stalGeo, std(THREE, 0x241e2c, 0.2, 0.9, { flatShading: true }), 70);
    for (i = 0; i < 70; i++) {
      var sa = rnd() * Math.PI * 2;
      var sr = Math.sqrt(rnd()) * 52;
      dummy.position.set(Math.cos(sa) * sr, 31.6, Math.sin(sa) * sr);
      dummy.rotation.set(0, rnd() * 3, 0);
      var sh = 2 + rnd() * 5;
      dummy.scale.set(0.6 + rnd() * 1.2, sh, 0.6 + rnd() * 1.2);
      dummy.updateMatrix();
      stal.setMatrixAt(i, dummy.matrix);
    }
    stal.instanceMatrix.needsUpdate = true;
    g.add(stal);

    // кабели, свисающие с Свода: светящиеся линии и несколько толстых жгутов
    var cPos = [];
    var cCol = [];
    var cA = new THREE.Color(0x7b2cbf).multiplyScalar(1.6);
    var cB = new THREE.Color(0xff2bd6).multiplyScalar(1.6);
    var tmp = new THREE.Color();
    var nCab = P.mobile ? 60 : 100;
    for (i = 0; i < nCab; i++) {
      var ca = rnd() * Math.PI * 2;
      var cr = Math.pow(rnd(), 0.7) * 48;
      var sx = Math.cos(ca) * cr;
      var sz = Math.sin(ca) * cr;
      var tg = tops.length ? tops[i % tops.length] : { x: sx, y: 8, z: sz };
      var ex = tg.x;
      var ez = tg.z;
      var ey = tg.y + rnd() * 2;
      var sag = 1 + rnd() * 3;
      tmp.copy(cA).lerp(cB, rnd());
      for (var k = 0; k < 10; k++) {
        var t0 = k / 10;
        var t1 = (k + 1) / 10;
        cPos.push(
          lerp(sx, ex, t0), lerp(31.5, ey, t0) - Math.sin(Math.PI * t0) * sag, lerp(sz, ez, t0),
          lerp(sx, ex, t1), lerp(31.5, ey, t1) - Math.sin(Math.PI * t1) * sag, lerp(sz, ez, t1)
        );
        cCol.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
      }
    }
    var cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(cPos), 3));
    cGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cCol), 3));
    var cableMat = new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    g.add(new THREE.LineSegments(cGeo, cableMat));
    var thick = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.2, 1.3), fog: false });
    for (i = 0; i < 12; i++) {
      var ta = rnd() * Math.PI * 2;
      var tr0 = 8 + rnd() * 26;
      var x0 = Math.cos(ta) * tr0;
      var z0 = Math.sin(ta) * tr0;
      var pts = [];
      for (k = 0; k <= 5; k++) {
        pts.push(new THREE.Vector3(x0 + (rnd() - 0.5) * 1.2, lerp(31.5, 4 + rnd() * 6, k / 5) - Math.sin(Math.PI * k / 5) * 1.5, z0 + (rnd() - 0.5) * 1.2));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.1, 8, false), thick));
    }

    // голограммы и вывески
    var words = ['NEON', 'ΣΥΝΤ', '0xFF', 'ВХОД', '▓▓▓▓', 'LIVE'];
    var signColors = [0xff2bd6, 0x1ee6ff, 0xb6ff00, 0xa04cff];
    var signMats = signColors.map(function (c, idx) {
      return new THREE.MeshBasicMaterial({
        map: signTexture(THREE, rnd, words[idx]), color: hot(THREE, c, 1.6), transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
    });
    var signGeo = new THREE.PlaneGeometry(6, 2.25);
    var signs = [];
    for (i = 0; i < 16; i++) {
      var ang = (i / 16) * Math.PI * 2 + rnd() * 0.2;
      var rad = 13 + rnd() * 12;
      var sg = new THREE.Mesh(signGeo, signMats[i % 4]);
      sg.position.set(Math.cos(ang) * rad, GY + 4 + rnd() * 14, Math.sin(ang) * rad);
      sg.lookAt(0, sg.position.y, 0);
      sg.scale.setScalar(0.8 + rnd() * 0.8);
      g.add(sg);
      signs.push(sg);
    }

    // центральная голограмма на площади
    var holo = new THREE.Group();
    holo.position.set(0, GY + 4.5, -2);
    var holoMat = new THREE.MeshBasicMaterial({
      color: hot(THREE, 0x1ee6ff, 1.6), wireframe: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var holoCore = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 2), holoMat);
    holo.add(holoCore);
    var holoRings = [];
    for (i = 0; i < 3; i++) {
      var hr = new THREE.Mesh(new THREE.TorusGeometry(2.6 + i * 0.5, 0.025, 8, 96), new THREE.MeshBasicMaterial({
        color: hot(THREE, i % 2 ? 0xff2bd6 : 0x1ee6ff, 1.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9
      }));
      hr.rotation.set(i * 1.1, i * 0.6, 0);
      holo.add(hr);
      holoRings.push(hr);
    }
    g.add(holo);

    g.add(makeFloaters(THREE, shared, {
      count: 520 * P.floaters, box: [70, 44, 70], vel: [0, -22, 0], sway: 0, size: 1.3,
      color: 0xb9f2ff, color2: 0xff9bee, alpha: 0.5, center: [0, 12, 0], seed: 31
    }));
    g.add(makeFloaters(THREE, shared, {
      count: 90 * P.floaters, box: [44, 12, 44], vel: [0, 1.4, 0], sway: 1.0, size: 4,
      color: 0xff2bd6, color2: 0x1ee6ff, alpha: 0.7, center: [0, 3, 0], seed: 32
    }));

    function update(t, dt) {
      for (var j = 0; j < signs.length; j++) signs[j].material.opacity = 0.6 + 0.4 * Math.abs(Math.sin(t * (1.1 + j * 0.23) + j));
      holoCore.rotation.y += dt * 0.5;
      holoCore.rotation.x += dt * 0.2;
      for (j = 0; j < holoRings.length; j++) holoRings[j].rotation.z += dt * (0.5 + j * 0.3);
      holo.position.y = GY + 4.5 + Math.sin(t * 1.2) * 0.25;
      cableMat.opacity = 0.75 + 0.2 * Math.sin(t * 2.1);
    }

    return {
      group: g, update: update, eye: [0, 0, 6], yaw: 0.2, pitch: 0.08, fov: 74,
      fog: { c: 0x1b0a2e, d: 0.027 }, bloom: { s: 1.25, r: 0.7, t: 0.18 },
      ambient: [0x35204f, 0.8], dir: [0x7b2cbf, 0.3],
      lights: [
        { pos: [0, 4, 0], color: 0x9b4dff, dist: 30, base: 2.6, fn: function (t) { return 1 + Math.sin(t * 7.3) * 0.06; } },
        { pos: [13, 6, 0], color: 0xff2bd6, dist: 26, base: 2.2, fn: function (t) { return 0.8 + 0.2 * Math.sin(t * 3.1); } },
        { pos: [-13, 6, 0], color: 0x1ee6ff, dist: 26, base: 2.2, fn: function (t) { return 0.8 + 0.2 * Math.sin(t * 2.3 + 1); } },
        { pos: [0, 6, 13], color: 0xff2bd6, dist: 26, base: 2.0 },
        { pos: [0, 6, -13], color: 0x1ee6ff, dist: 26, base: 2.0 },
        { pos: [0, 2, -22], color: 0xb6ff00, dist: 24, base: 1.4, fn: function (t) { return Math.sin(t * 9) > 0.7 ? 0.4 : 1; } }
      ]
    };
  }

  /* ---------- 3. Пустоши: дюны чёрного и золотого песка, скалы и руины в багровом тумане ---------- */
  function interiorWastes(THREE, P, rnd, shared) {
    var g = new THREE.Group();

    function hf(x, z) {
      var r = Math.sqrt(x * x + z * z);
      var wx = x + 4 * (vnoise(x * 0.03 + 1.3, z * 0.03) - 0.5) * 2;
      var wz = z + 4 * (vnoise(x * 0.03, z * 0.03 + 5.1) - 0.5) * 2;
      var h = (fbm(wx * 0.035, wz * 0.035, 5) - 0.5) * 7 + 0.6 * Math.sin(wx * 0.11 + wz * 0.07 + fbm(wx * 0.05, wz * 0.05, 2) * 5);
      h *= 0.45 + 0.55 * smooth(0, 14, r);
      h += ridged(x * 0.025 + 20, z * 0.025 - 8, 4) * 9 * smooth(52, 80, r); // невысокие дальние скалы
      return h;
    }

    g.add(makeGround(THREE, {
      size: 200, seg: P.groundSeg, heightFn: hf,
      colorFn: function (x, z, y, ny) { return terrainColor(x, z, ny, 0.2); }
    }));

    var sky = new THREE.Mesh(new THREE.SphereGeometry(160, 48, 32),
      new THREE.MeshBasicMaterial({ map: skyTexture(THREE), side: THREE.BackSide, depthWrite: false, fog: false }));
    sky.renderOrder = -10;
    g.add(sky);

    var sun = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.55, 0.25), fog: false }));
    sun.position.set(-70, 20, -130);
    g.add(sun);
    var sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '255,70,40', 256), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    sunGlow.scale.set(120, 120, 1);
    sunGlow.position.copy(sun.position);
    g.add(sunGlow);

    // невысокие скалы
    var rockGeo = new THREE.IcosahedronGeometry(1, 2);
    var rp = rockGeo.attributes.position;
    for (var i = 0; i < rp.count; i++) {
      var f = 1 + (vnoise(rp.getX(i) * 1.7, rp.getZ(i) * 1.7 + rp.getY(i)) - 0.5) * 0.6;
      rp.setXYZ(i, rp.getX(i) * f, rp.getY(i) * f * 0.7, rp.getZ(i) * f);
    }
    rockGeo.computeVertexNormals();
    var rocks = new THREE.InstancedMesh(rockGeo, std(THREE, 0x2a2428, 0.15, 0.92, { flatShading: true }), 52);
    var dummy = new THREE.Object3D();
    for (i = 0; i < 52; i++) {
      var ra = rnd() * Math.PI * 2;
      var rr = 9 + rnd() * 70;
      var rx = Math.cos(ra) * rr;
      var rz = Math.sin(ra) * rr;
      var rs = 0.8 + rnd() * rnd() * 5;
      dummy.position.set(rx, hf(rx, rz) + rs * 0.2, rz);
      dummy.rotation.set(rnd() * 0.5, rnd() * 6, rnd() * 0.5);
      dummy.scale.set(rs * (0.8 + rnd() * 0.8), rs * (0.6 + rnd() * 0.6), rs * (0.8 + rnd() * 0.8));
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
    }
    rocks.instanceMatrix.needsUpdate = true;
    g.add(rocks);

    // древние руины: арки, полузасыпанные колонны, монолиты
    var stone = std(THREE, 0x4a3d2e, 0.12, 0.9, { flatShading: true });
    var spot = function (minR, maxR) {
      var a = rnd() * Math.PI * 2;
      var r = minR + rnd() * (maxR - minR);
      return [Math.cos(a) * r, Math.sin(a) * r];
    };
    for (i = 0; i < 6; i++) {
      var p = spot(16, 46);
      var arch = new THREE.Mesh(new THREE.TorusGeometry(3 + rnd(), 0.65, 14, 40, Math.PI * (0.75 + rnd() * 0.25)), stone);
      arch.position.set(p[0], hf(p[0], p[1]) + 0.5, p[1]);
      arch.rotation.set(0, rnd() * 6, 0);
      g.add(arch);
    }
    var colGeo = new THREE.CylinderGeometry(0.55, 0.65, 1, 16);
    for (i = 0; i < 18; i++) {
      var q = spot(8, 55);
      var ch = 2 + rnd() * 5;
      var col = new THREE.Mesh(colGeo, stone);
      col.scale.y = ch;
      col.position.set(q[0], hf(q[0], q[1]) + ch * 0.3, q[1]);
      col.rotation.set((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6);
      g.add(col);
    }
    for (i = 0; i < 3; i++) {
      var m = spot(20, 50);
      var mono = new THREE.Mesh(new THREE.BoxGeometry(1.7, 8 + rnd() * 3, 1.2), std(THREE, 0x1c1820, 0.5, 0.5, { flatShading: true }));
      mono.position.set(m[0], hf(m[0], m[1]) + 3.4, m[1]);
      mono.rotation.set((rnd() - 0.5) * 0.15, rnd() * 3, (rnd() - 0.5) * 0.15);
      g.add(mono);
    }

    g.add(makeFloaters(THREE, shared, {
      count: 380 * P.floaters, box: [90, 16, 90], vel: [3.2, 0.2, 1.2], sway: 1.2, size: 3,
      color: 0xe0a84a, color2: 0xff5a3c, alpha: 0.5, center: [0, 5, 0], seed: 41
    }));

    var ground0 = hf(0, 0);
    function update() {}

    return {
      group: g, update: update, eye: [0, ground0 + 1.8, 0], yaw: 2.6, pitch: 0.06, fov: 72,
      fog: { c: 0x3a0709, d: 0.02 }, bloom: { s: 0.65, r: 0.5, t: 0.4 },
      ambient: [0x4a1a20, 0.9], dir: [0xff8a6a, 0.5],
      lights: [
        { pos: [-40, 22, -60], color: 0xff4a2a, dist: 170, base: 2.4 },
        { pos: [30, 8, 40], color: 0xa01818, dist: 120, base: 1.0 },
        { pos: [4, ground0 + 3, 3], color: 0xc9a227, dist: 16, base: 0.7, fn: function (t) { return 0.8 + 0.2 * Math.sin(t * 0.8); } },
        null, null, null
      ]
    };
  }

  /* ---------- 4. Город Астры: святилище в холмистой долине, мох, арки, светлячки ---------- */
  function interiorAstra(THREE, P, rnd, shared) {
    var g = new THREE.Group();

    function hf(x, z) {
      var r = Math.sqrt(x * x + z * z);
      var h = 4.6 * smooth(8, 34, r) * (0.55 + 0.9 * fbm(x * 0.06 + 3, z * 0.06, 4)) + 0.25 * (fbm(x * 0.2, z * 0.2, 3) - 0.5);
      return h;
    }

    g.add(makeGround(THREE, {
      size: 100, seg: P.groundSeg, heightFn: hf, rough: 0.95,
      colorFn: function (x, z, y, ny) {
        var slope = clamp(1 - ny, 0, 1);
        var tone = fbm(x * 0.09, z * 0.09, 3);
        var c = mixC([0.035, 0.09, 0.06], [0.1, 0.19, 0.11], tone);
        var moss = smooth(0.5, 0.75, fbm(x * 0.25 + 7, z * 0.25, 3)) * (1 - smooth(0.1, 0.35, slope));
        c = mixC(c, [0.1, 0.36, 0.17], moss * 0.6);
        var vein = smooth(0.76, 0.94, ridged(x * 0.3, z * 0.3, 3)) * smooth(0.08, 0.3, slope);
        return mixC(c, C_GOLD, vein * 0.7);
      }
    }));

    var sky = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20),
      new THREE.MeshBasicMaterial({
        map: skyTexture(THREE, [[0, '#03100c'], [0.45, '#0a3a28'], [0.5, '#1a5a3c'], [0.56, '#0a2a1c'], [1, '#020806']]),
        side: THREE.BackSide, depthWrite: false, fog: false
      }));
    sky.renderOrder = -10;
    g.add(sky);

    var stone = std(THREE, 0x3b4a40, 0.12, 0.85, { flatShading: true });
    var hotG = new THREE.MeshBasicMaterial({ color: hot(THREE, 0x2ecc71, 1.5), fog: false });
    var hotY = new THREE.MeshBasicMaterial({ color: hot(THREE, 0xc9a227, 1.5), fog: false });
    var i;

    // каменное святилище: три яруса площадки, арки и колонны, стела со знаком
    [[7.5, 0.35, 0.18], [6.2, 0.35, 0.53], [5, 0.35, 0.88]].forEach(function (s) {
      var st = new THREE.Mesh(new THREE.CylinderGeometry(s[0], s[0] + 0.3, s[1], 12), stone);
      st.position.y = s[2];
      g.add(st);
    });
    var stele = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.2, 1.2), std(THREE, 0x2a3a30, 0.2, 0.7, { flatShading: true }));
    stele.position.y = 3.0;
    g.add(stele);
    var sigilTex = sigilTexture(THREE, '120,255,160');
    var sigils = [];
    for (i = 0; i < 4; i++) {
      var sg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({
        map: sigilTex, color: hot(THREE, 0x7dffa0, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      var sa = (i / 4) * Math.PI * 2;
      sg.position.set(Math.sin(sa) * 0.62, 3.2, Math.cos(sa) * 0.62);
      sg.rotation.y = sa;
      g.add(sg);
      sigils.push(sg);
    }
    var archGeo = new THREE.TorusGeometry(2.3, 0.38, 14, 40, Math.PI);
    var pillarGeo = new THREE.CylinderGeometry(0.42, 0.52, 4.4, 14);
    for (i = 0; i < 7; i++) {
      var aa = (i / 7) * Math.PI * 2 + 0.2;
      var ar = 10;
      var cx = Math.sin(aa) * ar;
      var cz = Math.cos(aa) * ar;
      var arch = new THREE.Mesh(archGeo, stone);
      arch.position.set(cx, hf(cx, cz) + 4.2, cz);
      arch.rotation.y = aa + Math.PI / 2;
      g.add(arch);
      [-2.3, 2.3].forEach(function (off) {
        var px = cx + Math.cos(aa) * off;
        var pz = cz - Math.sin(aa) * off;
        var pl = new THREE.Mesh(pillarGeo, stone);
        pl.position.set(px, hf(px, pz) + 2.1, pz);
        pl.rotation.z = (rnd() - 0.5) * 0.08;
        g.add(pl);
      });
    }
    for (i = 0; i < 10; i++) {
      var wa = rnd() * Math.PI * 2;
      var wr = 12 + rnd() * 14;
      var wx = Math.cos(wa) * wr;
      var wz = Math.sin(wa) * wr;
      var wh = 1.2 + rnd() * 3;
      var wall = new THREE.Mesh(new THREE.BoxGeometry(2 + rnd() * 3, wh, 0.7), stone);
      wall.position.set(wx, hf(wx, wz) + wh / 2 - 0.2, wz);
      wall.rotation.set((rnd() - 0.5) * 0.2, rnd() * 3, (rnd() - 0.5) * 0.2);
      g.add(wall);
    }

    // светящийся изумрудный мох и золотые цветы
    var moss = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), hotG, 320);
    var flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), hotY, 60);
    var dummy = new THREE.Object3D();
    for (i = 0; i < 320; i++) {
      var ma = rnd() * Math.PI * 2;
      var mr = 2 + Math.sqrt(rnd()) * 16;
      var mx = Math.cos(ma) * mr;
      var mz = Math.sin(ma) * mr;
      var my = mr < 7.5 ? 0.4 + rnd() * 0.5 : hf(mx, mz) + rnd() * 0.3;
      var s = 0.08 + rnd() * 0.22;
      dummy.position.set(mx, my, mz);
      dummy.scale.set(s * 1.5, s * 0.6, s * 1.5);
      dummy.updateMatrix();
      moss.setMatrixAt(i, dummy.matrix);
    }
    for (i = 0; i < 60; i++) {
      var fa = rnd() * Math.PI * 2;
      var fr = 3 + Math.sqrt(rnd()) * 14;
      var fx = Math.cos(fa) * fr;
      var fz = Math.sin(fa) * fr;
      dummy.position.set(fx, (fr < 7.5 ? 0.45 : hf(fx, fz)) + 0.12, fz);
      dummy.scale.setScalar(0.06 + rnd() * 0.07);
      dummy.updateMatrix();
      flowers.setMatrixAt(i, dummy.matrix);
    }
    moss.instanceMatrix.needsUpdate = true;
    flowers.instanceMatrix.needsUpdate = true;
    g.add(moss, flowers);

    // корни, оплетающие ступени и арки
    for (i = 0; i < 24; i++) {
      var pts = [];
      var ra = rnd() * Math.PI * 2;
      var rr = 12 + rnd() * 4;
      for (var k = 0; k < 7; k++) {
        var rx = Math.cos(ra + k * 0.08) * rr;
        var rz = Math.sin(ra + k * 0.08) * rr;
        pts.push(new THREE.Vector3(rx, (rr > 8 ? hf(rx, rz) : 0.5) + 0.05 + k * 0.1 + rnd() * 0.15, rz));
        rr -= 1.4 + rnd() * 0.8;
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.05 + rnd() * 0.05, 10, false), i % 2 ? hotY : hotG));
    }

    g.add(makeFloaters(THREE, shared, {
      count: 220 * P.floaters, box: [46, 9, 46], vel: [0.2, 0.3, 0.1], sway: 1.3, size: 3.6,
      color: 0xffe28a, color2: 0x7dff9a, alpha: 0.95, center: [0, 3, 0], seed: 51
    }));

    function update(t) {
      for (var j = 0; j < sigils.length; j++) sigils[j].material.opacity = 0.65 + 0.35 * Math.sin(t * 1.4 + j);
    }

    return {
      group: g, update: update, eye: [0, 1.8, 6.5], yaw: Math.PI, pitch: 0.08, fov: 72,
      fog: { c: 0x07241a, d: 0.03 }, bloom: { s: 1.0, r: 0.6, t: 0.22 },
      ambient: [0x1a3a2a, 0.8], dir: [0xcaffd9, 0.35],
      lights: [
        { pos: [0, 2.6, 0], color: 0x2ecc71, dist: 20, base: 2.0, fn: function (t) { return 1 + 0.2 * Math.sin(t * 1.2); } },
        { pos: [5, 3, -4], color: 0xc9a227, dist: 16, base: 1.4 },
        { pos: [-9, 2.5, 6], color: 0x2ecc71, dist: 18, base: 1.2 },
        { pos: [8, 2.5, 8], color: 0xc9a227, dist: 14, base: 0.9 },
        { pos: [0, 12, -18], color: 0x7dffb0, dist: 40, base: 0.7 },
        null
      ]
    };
  }

  /* ---------- 5. Храм Ритма: готический зал из чёрного металла, шипы, алые звуковые волны ---------- */
  function interiorTemple(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    var FY = -1.8;
    var metal = std(THREE, 0x0f0f14, 0.9, 0.34, { flatShading: true });
    var metalLight = std(THREE, 0x1c1c24, 0.85, 0.4, { flatShading: true });
    var redEdge = new THREE.LineBasicMaterial({
      color: new THREE.Color(2.2, 0.15, 0.1), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    var redGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.2, 0.12), fog: false });
    var i;

    var floor = new THREE.Mesh(new THREE.CircleGeometry(19, 96), std(THREE, 0x0a0a0e, 0.92, 0.3));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FY;
    g.add(floor);
    [4.5, 8, 12, 16].forEach(function (r) {
      var t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 10, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.08, 0.06), fog: false }));
      t.rotation.x = Math.PI / 2;
      t.position.y = FY + 0.02;
      g.add(t);
    });

    var wall = new THREE.Mesh(new THREE.CylinderGeometry(19.5, 19.5, 26, 96, 1, true), new THREE.MeshStandardMaterial({
      color: 0x0c0c11, metalness: 0.9, roughness: 0.4, side: THREE.BackSide, flatShading: true
    }));
    wall.position.y = FY + 13;
    g.add(wall);
    var ribGeo = new THREE.BoxGeometry(0.5, 24, 0.9);
    var ribs = new THREE.InstancedMesh(ribGeo, metalLight, 36);
    var dummy = new THREE.Object3D();
    for (i = 0; i < 36; i++) {
      var ra = (i / 36) * Math.PI * 2;
      dummy.position.set(Math.cos(ra) * 19.2, FY + 12, Math.sin(ra) * 19.2);
      dummy.rotation.set(0, -ra, 0);
      dummy.updateMatrix();
      ribs.setMatrixAt(i, dummy.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    g.add(ribs);

    // колонны, шипы и стрельчатые арки
    var PR = 12.5;
    var PH = 15;
    var pillarGeo = new THREE.CylinderGeometry(0.9, 1.15, PH, 16);
    var spikeGeo = new THREE.ConeGeometry(0.16, 1.5, 8);
    spikeGeo.translate(0, 0.75, 0);
    var spikes = new THREE.InstancedMesh(spikeGeo, metalLight, 12 * 12);
    var si = 0;
    var tops = [];
    for (i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      var px = Math.cos(a) * PR;
      var pz = Math.sin(a) * PR;
      var pil = new THREE.Mesh(pillarGeo, metal);
      pil.position.set(px, FY + PH / 2, pz);
      g.add(pil);
      var rim = new THREE.LineSegments(new THREE.EdgesGeometry(pillarGeo, 40), redEdge);
      rim.position.copy(pil.position);
      g.add(rim);
      tops.push([px, FY + PH, pz]);
      for (var k = 0; k < 12; k++) {
        var sa = a + (k / 12) * Math.PI * 2;
        var sy = FY + 1 + (k / 12) * (PH - 2);
        dummy.position.set(px + Math.cos(sa) * 0.95, sy, pz + Math.sin(sa) * 0.95);
        dummy.rotation.set(Math.sin(sa) * 1.15, 0, -Math.cos(sa) * 1.15);
        dummy.scale.set(1, 0.7 + rnd() * 0.9, 1);
        dummy.updateMatrix();
        spikes.setMatrixAt(si++, dummy.matrix);
      }
    }
    spikes.instanceMatrix.needsUpdate = true;
    g.add(spikes);
    for (i = 0; i < 12; i++) {
      var A = tops[i];
      var B = tops[(i + 1) % 12];
      var mid = [(A[0] + B[0]) / 2 * 1.06, FY + PH + 4.5, (A[2] + B[2]) / 2 * 1.06];
      var arc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(A[0], A[1], A[2]),
        new THREE.Vector3(lerp(A[0], mid[0], 0.5), A[1] + 2.8, lerp(A[2], mid[2], 0.5)),
        new THREE.Vector3(mid[0], mid[1], mid[2]),
        new THREE.Vector3(lerp(B[0], mid[0], 0.5), B[1] + 2.8, lerp(B[2], mid[2], 0.5)),
        new THREE.Vector3(B[0], B[1], B[2])
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(arc, 40, 0.24, 10, false), metalLight));
      var rib = new THREE.CatmullRomCurve3([
        new THREE.Vector3(A[0], A[1], A[2]),
        new THREE.Vector3(A[0] * 0.5, FY + PH + 4.2, A[2] * 0.5),
        new THREE.Vector3(0, FY + PH + 7, 0)
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(rib, 32, 0.2, 10, false), metalLight));
    }

    // люстра-«венец» с шипами
    var crown = new THREE.Group();
    crown.position.y = FY + PH + 5.2;
    crown.add(new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 12, 64), metal));
    var crownSpike = new THREE.ConeGeometry(0.14, 1.6, 8);
    crownSpike.rotateX(Math.PI);
    for (i = 0; i < 14; i++) {
      var ca = (i / 14) * Math.PI * 2;
      var cs = new THREE.Mesh(crownSpike, metal);
      cs.position.set(Math.cos(ca) * 2.6, -0.8, Math.sin(ca) * 2.6);
      crown.add(cs);
    }
    var crownGlow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), redGlow);
    crown.add(crownGlow);
    g.add(crown);

    // помост и излучатель звука
    [[3.6, 0.45], [2.8, 0.45], [2, 0.45]].forEach(function (s, idx) {
      var d = new THREE.Mesh(new THREE.CylinderGeometry(s[0], s[0] + 0.25, s[1], 8), metalLight);
      d.position.y = FY + 0.22 + idx * 0.45;
      g.add(d);
    });
    var emitter = new THREE.Mesh(new THREE.SphereGeometry(0.9, 40, 28), new THREE.MeshPhysicalMaterial({
      color: 0x300000, emissive: 0xff1e1e, emissiveIntensity: 2.2, metalness: 0.3, roughness: 0.2, clearcoat: 1
    }));
    emitter.position.y = FY + 2.6;
    g.add(emitter);
    var floatSpikes = [];
    var fsGeo = new THREE.ConeGeometry(0.22, 1.4, 8);
    for (i = 0; i < 8; i++) {
      var fs = new THREE.Mesh(fsGeo, metal);
      floatSpikes.push(fs);
      g.add(fs);
    }

    // звуковые волны: кольца по полу и вертикальные «ударные» цилиндры
    var waveRings = [];
    for (i = 0; i < 6; i++) {
      var wr = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 10, 128), new THREE.MeshBasicMaterial({
        color: new THREE.Color(2.4, 0.2, 0.12), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      wr.rotation.x = Math.PI / 2;
      wr.position.y = FY + 0.05;
      g.add(wr);
      waveRings.push(wr);
    }
    var shocks = [];
    for (i = 0; i < 3; i++) {
      var sh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.5, 96, 1, true), new THREE.MeshBasicMaterial({
        color: new THREE.Color(2, 0.15, 0.1), transparent: true, opacity: 0.4, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      sh.position.y = FY + 1.2;
      g.add(sh);
      shocks.push(sh);
    }

    g.add(makeFloaters(THREE, shared, {
      count: 240 * P.floaters, box: [34, 24, 34], vel: [0, 2.6, 0], sway: 0.8, size: 3,
      color: 0xff4a1e, color2: 0xffb347, alpha: 0.85, center: [0, 6, 0], seed: 61
    }));

    function update(t, dt) {
      var beat = beatOf(t);
      var kick = Math.exp(-beat * 6);
      emitter.scale.setScalar(1 + kick * 0.28);
      emitter.material.emissiveIntensity = 1.6 + kick * 2.4;
      crownGlow.scale.setScalar(1 + kick * 0.5);
      redEdge.opacity = 0.55 + 0.45 * kick;
      crown.rotation.y += dt * 0.12;
      for (var k = 0; k < waveRings.length; k++) {
        var s = (beat + k / waveRings.length) % 1;
        waveRings[k].scale.setScalar(2 + s * 17);
        waveRings[k].material.opacity = (1 - s) * 0.85;
      }
      for (k = 0; k < shocks.length; k++) {
        var u = (beat * 0.5 + k / shocks.length + t * 0.25) % 1;
        shocks[k].scale.set(1.5 + u * 17, 1 + u * 3, 1.5 + u * 17);
        shocks[k].material.opacity = (1 - u) * 0.35;
      }
      for (k = 0; k < floatSpikes.length; k++) {
        var fa = t * 0.5 + (k / floatSpikes.length) * Math.PI * 2;
        floatSpikes[k].position.set(Math.cos(fa) * 2.4, FY + 3.2 + Math.sin(t * 1.2 + k) * 0.4 + kick * 0.3, Math.sin(fa) * 2.4);
        floatSpikes[k].rotation.set(Math.PI + Math.sin(fa) * 0.3, 0, 0);
      }
    }

    function beatFn(off) { return function (t) { return 0.6 + 0.8 * Math.exp(-((t * 2 + off) % 1) * 6); }; }

    return {
      group: g, update: update, eye: [0, 0, 8.5], yaw: Math.PI, pitch: 0.12, fov: 74,
      fog: { c: 0x2a0507, d: 0.026 }, bloom: { s: 1.2, r: 0.65, t: 0.25 },
      ambient: [0x2a1014, 0.7], dir: [0xff3030, 0.3],
      lights: [
        { pos: [0, 2.5, 0], color: 0xff1e1e, dist: 28, base: 3, fn: beatFn(0) },
        { pos: [9, 6, 0], color: 0xff2a1a, dist: 22, base: 1.5, fn: beatFn(0.25) },
        { pos: [-9, 6, 0], color: 0xff2a1a, dist: 22, base: 1.5, fn: beatFn(0.5) },
        { pos: [0, 6, 9], color: 0xff2a1a, dist: 22, base: 1.5, fn: beatFn(0.75) },
        { pos: [0, 6, -9], color: 0xff2a1a, dist: 22, base: 1.5, fn: beatFn(0.1) },
        { pos: [0, 17, 0], color: 0xff7a5a, dist: 30, base: 1.0 }
      ]
    };
  }

  /* ---------- 6. Бункер Они: подземный шлюз с гермоворотами, терминалами и янтарным светом ---------- */
  function interiorBunker(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    var FY = -1.7;
    var steel = std(THREE, 0x3a3d44, 0.88, 0.38, { flatShading: true });
    var dark = std(THREE, 0x1c1e23, 0.82, 0.5, { flatShading: true });
    var panel = new THREE.MeshStandardMaterial({ color: 0x2b2d33, metalness: 0.85, roughness: 0.5, side: THREE.BackSide, flatShading: true });
    var amber = new THREE.MeshBasicMaterial({ color: hot(THREE, 0xf39c12, 1.8), fog: false });
    var i;

    var wall = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 7, 64, 8, true), panel);
    wall.position.y = FY + 3.5;
    g.add(wall);
    var floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), std(THREE, 0x15161a, 0.8, 0.45));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FY;
    g.add(floor);
    [3, 6, 8.5].forEach(function (r) {
      var t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 10, 128), amber);
      t.rotation.x = Math.PI / 2;
      t.position.y = FY + 0.02;
      g.add(t);
    });
    var ceil = new THREE.Mesh(new THREE.CircleGeometry(9, 64), std(THREE, 0x181a1f, 0.8, 0.5));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = FY + 7;
    g.add(ceil);

    // рёбра жёсткости, кольца, трубы и вентили
    var ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 6.8, 0.5), dark, 24);
    var dummy = new THREE.Object3D();
    for (i = 0; i < 24; i++) {
      var ra = (i / 24) * Math.PI * 2;
      dummy.position.set(Math.cos(ra) * 8.8, FY + 3.5, Math.sin(ra) * 8.8);
      dummy.rotation.set(0, -ra, 0);
      dummy.updateMatrix();
      ribs.setMatrixAt(i, dummy.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    g.add(ribs);
    [FY + 1.5, FY + 3.5, FY + 5.5].forEach(function (y) {
      var t = new THREE.Mesh(new THREE.TorusGeometry(8.85, 0.12, 10, 96), steel);
      t.rotation.x = Math.PI / 2;
      t.position.y = y;
      g.add(t);
    });
    for (i = 0; i < 9; i++) {
      var pa = (i / 9) * Math.PI * 2 + 0.2;
      var pts = [];
      for (var k = 0; k <= 8; k++) {
        var aa = pa + k * 0.1;
        pts.push(new THREE.Vector3(Math.cos(aa) * 8.4, FY + 4.4 + (i % 3) * 0.35 + Math.sin(k) * 0.05, Math.sin(aa) * 8.4));
      }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.16, 10, false), steel));
      var valve = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 24), amber);
      valve.position.copy(pts[4]);
      valve.position.y += 0.4;
      g.add(valve);
    }

    // главные гермоворота: тор-рама, диск, болты, запорные штанги и полосы опасности
    var door = new THREE.Group();
    door.position.set(0, FY + 3.2, -8.55);
    door.add(new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.55, 24, 72), dark));
    var disc = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 0.6, 72), steel);
    disc.rotation.x = Math.PI / 2;
    disc.position.z = 0.1;
    door.add(disc);
    var haz = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.13, 12, 96), new THREE.MeshBasicMaterial({ map: hazardTexture(THREE), fog: false }));
    haz.position.z = 0.42;
    door.add(haz);
    var boltGeo = new THREE.SphereGeometry(0.11, 16, 12);
    for (i = 0; i < 16; i++) {
      var ba = (i / 16) * Math.PI * 2;
      var bolt = new THREE.Mesh(boltGeo, dark);
      bolt.position.set(Math.cos(ba) * 2.95, Math.sin(ba) * 2.95, 0.42);
      door.add(bolt);
    }
    for (i = 0; i < 4; i++) {
      var la = (i / 4) * Math.PI * 2 + Math.PI / 4;
      var bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 1.3), dark);
      bar.position.set(Math.cos(la) * 3.5, Math.sin(la) * 3.5, 0.2);
      bar.rotation.z = la;
      door.add(bar);
    }
    var wheel = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 10, 36), steel);
    wheel.position.z = 0.5;
    door.add(wheel);
    g.add(door);

    // тоннель с тёмным проёмом позади
    var tunnel = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 16, 32, 1, true), new THREE.MeshStandardMaterial({
      color: 0x0c0d10, metalness: 0.8, roughness: 0.6, side: THREE.BackSide
    }));
    tunnel.rotation.x = Math.PI / 2;
    tunnel.position.set(0, FY + 2.5, 16);
    g.add(tunnel);
    var tFrame = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.3, 14, 48), steel);
    tFrame.position.set(0, FY + 2.5, 8.4);
    g.add(tFrame);

    // терминалы с экранами
    var screens = [];
    for (i = 0; i < 6; i++) {
      var ta = (i / 6) * Math.PI * 2 + Math.PI / 6;
      if (Math.abs(Math.sin(ta / 2)) < 0.08 || Math.abs(Math.cos(ta / 2)) < 0.08) continue;
      var tx = Math.sin(ta) * 6.6;
      var tz = Math.cos(ta) * 6.6;
      var term = new THREE.Group();
      term.position.set(tx, FY, tz);
      term.rotation.y = ta + Math.PI;
      var base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 0.9), dark);
      base.position.y = 0.55;
      term.add(base);
      var scr = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.9), new THREE.MeshBasicMaterial({
        map: terminalTexture(THREE, rnd, i % 2 ? '255,176,60' : '120,255,160'), color: new THREE.Color(1.5, 1.5, 1.5), fog: false
      }));
      scr.position.set(0, 1.45, 0.15);
      scr.rotation.x = -0.25;
      term.add(scr);
      var back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.05, 0.14), steel);
      back.position.set(0, 1.45, 0.06);
      back.rotation.x = -0.25;
      term.add(back);
      g.add(term);
      screens.push(scr);
    }

    // янтарные клетчатые лампы
    var lampGlowTex = glowTexture(THREE, '243,156,18', 128);
    for (i = 0; i < 8; i++) {
      var lampA = (i / 8) * Math.PI * 2 + 0.2;
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), amber);
      lamp.position.set(Math.cos(lampA) * 8.5, FY + 4.8, Math.sin(lampA) * 8.5);
      g.add(lamp);
      var cage = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 24), steel);
      cage.position.copy(lamp.position);
      g.add(cage);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: lampGlowTex, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
      }));
      glow.scale.set(2.4, 2.4, 1);
      glow.position.copy(lamp.position);
      g.add(glow);
    }

    g.add(makeFloaters(THREE, shared, {
      count: 120 * P.floaters, box: [16, 7, 16], vel: [0.1, 0.9, 0.05], sway: 0.5, size: 5,
      color: 0xcfc3a8, color2: 0xf39c12, alpha: 0.22, center: [0, 1.5, 0], seed: 71
    }));

    function update(t, dt) {
      wheel.rotation.z += dt * 0.2;
      for (var k = 0; k < screens.length; k++) screens[k].material.opacity = 1;
    }

    return {
      group: g, update: update, eye: [0, 0, 4.8], yaw: Math.PI, pitch: 0.05, fov: 72,
      fog: { c: 0x1d1306, d: 0.03 }, bloom: { s: 0.95, r: 0.55, t: 0.3 },
      ambient: [0x3a2a14, 0.75], dir: [0xffc680, 0.25],
      lights: [
        { pos: [0, 4.5, 0], color: 0xf39c12, dist: 22, base: 2.2, fn: function (t) { return 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 1.3); } },
        { pos: [6.5, 2.5, 0], color: 0xf39c12, dist: 15, base: 1.4 },
        { pos: [-6.5, 2.5, 0], color: 0xf39c12, dist: 15, base: 1.4 },
        { pos: [0, 2, -6.5], color: 0xff3a1a, dist: 14, base: 1.6, fn: function (t) { return 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 4)); } },
        { pos: [0, -0.5, 5.5], color: 0xf39c12, dist: 13, base: 0.9 },
        { pos: [0, 3, 7], color: 0xbfd9ff, dist: 14, base: 0.6 }
      ]
    };
  }

  /* ---------- 7. Ядро: центр гигантской золотой спиральной воронки ---------- */
  function interiorCore(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    var S = 4.2;
    var i;

    g.add(coreSpiral(THREE, Math.round(P.coreN * 1.5), rnd, shared, S));

    var prof = [];
    for (i = 0; i <= 28; i++) {
      var t = i / 28;
      prof.push(new THREE.Vector2(4.3 * Math.pow(1 - t, 1.5) + 0.12, 2.2 - t * 4.8));
    }
    var funnel = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), new THREE.MeshBasicMaterial({
      color: 0xffd700, wireframe: true, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    funnel.scale.setScalar(S);
    g.add(funnel);

    var rings = [];
    var ringGeo = new THREE.TorusGeometry(1, 0.02, 10, 192);
    for (i = 0; i < 14; i++) {
      var tt = (i + 0.5) / 14;
      var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
        color: hot(THREE, 0xffd700, 1.5), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      ring.scale.setScalar((4.3 * Math.pow(1 - tt, 1.5) + 0.12) * S);
      ring.position.y = (2.2 - tt * 4.8) * S;
      ring.rotation.x = Math.PI / 2;
      ring.userData.sp = 0.3 + (1 - tt) * 1.6;
      g.add(ring);
      rings.push(ring);
    }

    // ступенчатая воронка из тёмной породы со светящимися кромками
    var rock = steppedFunnel(
      THREE, 25, 6, 9, -12.5, 10, 96,
      new THREE.MeshStandardMaterial({ color: 0x14101a, metalness: 0.35, roughness: 0.8, side: THREE.DoubleSide, flatShading: true }),
      new THREE.MeshBasicMaterial({ color: hot(THREE, 0xc9a227, 1.8), fog: false })
    );
    g.add(rock);

    // слепящее сердце и столб света
    var heart = new THREE.Mesh(new THREE.SphereGeometry(1.6, 48, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.7, 1.8), fog: false }));
    heart.position.y = -13.2;
    g.add(heart);
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(THREE, '255,215,0', 256), transparent: true, opacity: 0.95,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    halo.scale.set(46, 46, 1);
    halo.position.y = -13;
    g.add(halo);
    var column = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 9, 26, 40, 1, true), new THREE.MeshBasicMaterial({
      color: 0xffd36a, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    }));
    column.position.y = 0;
    g.add(column);

    g.add(makeFloaters(THREE, shared, {
      count: 460 * P.floaters, box: [26, 36, 26], vel: [0, 9, 0], sway: 2.2, size: 3.2,
      color: 0xffd700, color2: 0xfff4c2, alpha: 0.9, center: [0, -2, 0], seed: 81
    }));

    function update(t, dt) {
      for (var k = 0; k < rings.length; k++) rings[k].rotation.z += dt * rings[k].userData.sp;
      var pulse = 0.5 + 0.5 * Math.sin(t * 2);
      heart.scale.setScalar(1 + pulse * 0.2);
      halo.material.opacity = 0.75 + 0.2 * pulse;
      column.material.opacity = 0.08 + 0.04 * pulse;
    }

    return {
      group: g, update: update, eye: [0, 2, 0], yaw: 0, pitch: -0.75, fov: 76,
      fog: { c: 0x2a1c00, d: 0.014 }, bloom: { s: 1.45, r: 0.75, t: 0.35 },
      ambient: [0x4a3a10, 0.9], dir: [0xffd700, 0.4],
      lights: [
        { pos: [0, -10, 0], color: 0xffd700, dist: 44, base: 4, fn: function (t) { return 1 + 0.15 * Math.sin(t * 2); } },
        { pos: [0, 6, 0], color: 0xffe28a, dist: 30, base: 1.6 },
        { pos: [8, -2, 8], color: 0xffd700, dist: 26, base: 1.0 },
        { pos: [-8, -2, -8], color: 0xffd700, dist: 26, base: 1.0 },
        null, null
      ]
    };
  }

  /* ---------- 8. Цифровой мир Матрицы: решётки, узлы и падающие потоки кода ---------- */
  var RAIN_VERT = [
    'uniform float uTime;',
    'uniform float uPixelRatio;',
    'uniform float uH;',
    'uniform float uSpacing;',
    'uniform float uLen;',
    'attribute vec3 aInfo;',
    'attribute float aIdx;',
    'varying float vFade;',
    'varying float vGlyph;',
    'varying float vHead;',
    'void main() {',
    '  float fall = mod(aInfo.y + uTime * aInfo.x, uH);',
    '  float y = uH * 0.5 - fall + aIdx * uSpacing - 6.0;',
    '  vec4 mv = modelViewMatrix * vec4(position.x, y, position.z, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  gl_PointSize = clamp(15.0 * uPixelRatio * (18.0 / -mv.z), 2.0, 54.0);',
    '  vFade = (1.0 - aIdx / uLen) * (1.0 - smoothstep(0.7, 1.0, abs(y) / (uH * 0.5)));',
    '  vHead = step(aIdx, 0.5);',
    '  vGlyph = mod(aInfo.z + floor(uTime * 4.0 + aIdx), 8.0);',
    '}'
  ].join('\n');

  var RAIN_FRAG = [
    'uniform sampler2D uAtlas;',
    'varying float vFade;',
    'varying float vGlyph;',
    'varying float vHead;',
    'void main() {',
    '  vec2 uv = vec2((vGlyph + gl_PointCoord.x) / 8.0, 1.0 - gl_PointCoord.y);',
    '  float a = texture2D(uAtlas, uv).r;',
    '  vec3 c = mix(vec3(0.22, 0.74, 0.97), vec3(0.9, 0.98, 1.0), vHead);',
    '  gl_FragColor = vec4(c * 1.5, a * vFade);',
    '}'
  ].join('\n');

  var GRID_VERT = [
    'varying float vDist;',
    'void main() {',
    '  vec4 wp = modelMatrix * vec4(position, 1.0);',
    '  vDist = length(wp.xz);',
    '  gl_Position = projectionMatrix * viewMatrix * wp;',
    '}'
  ].join('\n');

  var GRID_FRAG = [
    'uniform float uTime;',
    'varying float vDist;',
    'void main() {',
    '  float a = (1.0 - smoothstep(18.0, 95.0, vDist)) * (0.3 + 0.3 * sin(vDist * 0.35 - uTime * 2.2));',
    '  gl_FragColor = vec4(vec3(0.3, 0.8, 1.0) * 1.3, a);',
    '}'
  ].join('\n');

  function gridLines(THREE, shared, y, size, step) {
    var pos = [];
    for (var v = -size; v <= size; v += step) {
      pos.push(-size, y, v, size, y, v, v, y, -size, v, y, size);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    var ls = new THREE.LineSegments(geo, new THREE.ShaderMaterial({
      uniforms: { uTime: shared.uTime }, vertexShader: GRID_VERT, fragmentShader: GRID_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    ls.frustumCulled = false;
    return ls;
  }

  function interiorMatrix(THREE, P, rnd, shared) {
    var g = new THREE.Group();
    var i;

    g.add(gridLines(THREE, shared, -6, 100, 3));
    g.add(gridLines(THREE, shared, 30, 100, 3));

    // код, падающий колоннами
    var cols = P.mobile ? 110 : 180;
    var L = 14;
    var n = cols * L;
    var pos = new Float32Array(n * 3);
    var info = new Float32Array(n * 3);
    var idx = new Float32Array(n);
    var p = 0;
    for (var c = 0; c < cols; c++) {
      var a = rnd() * Math.PI * 2;
      var r = 7 + Math.sqrt(rnd()) * 42;
      var x = Math.cos(a) * r;
      var z = Math.sin(a) * r;
      var speed = 6 + rnd() * 10;
      var off = rnd() * 50;
      var glyph = Math.floor(rnd() * 8);
      for (var k = 0; k < L; k++) {
        pos[p * 3] = x;
        pos[p * 3 + 1] = 0;
        pos[p * 3 + 2] = z;
        info[p * 3] = speed;
        info[p * 3 + 1] = off;
        info[p * 3 + 2] = glyph;
        idx[p] = k;
        p++;
      }
    }
    var rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    rainGeo.setAttribute('aInfo', new THREE.BufferAttribute(info, 3));
    rainGeo.setAttribute('aIdx', new THREE.BufferAttribute(idx, 1));
    var rain = new THREE.Points(rainGeo, new THREE.ShaderMaterial({
      uniforms: {
        uTime: shared.uTime, uPixelRatio: shared.uPixelRatio, uH: { value: 50 }, uSpacing: { value: 1.15 },
        uLen: { value: L }, uAtlas: { value: glyphAtlas(THREE) }
      },
      vertexShader: RAIN_VERT, fragmentShader: RAIN_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    rain.frustumCulled = false;
    g.add(rain);

    // геометрические узлы, соединённые тонкими линиями
    var nodeGeos = [new THREE.OctahedronGeometry(1, 0), new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.IcosahedronGeometry(1, 0)];
    var nodeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(0.3, 1.0, 1.6), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    var nodes = [];
    var centers = [];
    for (i = 0; i < 38; i++) {
      var na = rnd() * Math.PI * 2;
      var nr = 8 + rnd() * 34;
      var geo = nodeGeos[i % 3];
      var node = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 1), nodeMat);
      node.position.set(Math.cos(na) * nr, -3 + rnd() * 26, Math.sin(na) * nr);
      node.scale.setScalar(0.8 + rnd() * 2.4);
      node.rotation.set(rnd() * 3, rnd() * 3, 0);
      node.userData.rs = (rnd() - 0.5) * 0.6;
      g.add(node);
      nodes.push(node);
      centers.push(node.position);
    }
    var link = [];
    for (i = 0; i < centers.length; i++) {
      for (var j = i + 1; j < centers.length; j++) {
        var dx = centers[i].x - centers[j].x;
        var dy = centers[i].y - centers[j].y;
        var dz = centers[i].z - centers[j].z;
        if (dx * dx + dy * dy + dz * dz < 150) link.push(centers[i].x, centers[i].y, centers[i].z, centers[j].x, centers[j].y, centers[j].z);
      }
    }
    var linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(link), 3));
    g.add(new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    })));

    // огромная сфера-решётка вдали
    var lattice = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(80, 2), 1), new THREE.LineBasicMaterial({
      color: 0x38bdf8, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    g.add(lattice);

    g.add(makeFloaters(THREE, shared, {
      count: 320 * P.floaters, box: [70, 40, 70], vel: [0, -3, 0], sway: 0.4, size: 2.6,
      color: 0x9fe8ff, color2: 0x38bdf8, alpha: 0.75, center: [0, 10, 0], seed: 91
    }));

    function update(t, dt) {
      for (var q = 0; q < nodes.length; q++) {
        nodes[q].rotation.y += dt * nodes[q].userData.rs;
        nodes[q].rotation.x += dt * nodes[q].userData.rs * 0.5;
      }
      lattice.rotation.y += dt * 0.02;
    }

    return {
      group: g, update: update, eye: [0, 0, 0], yaw: 0.2, pitch: 0.05, fov: 74,
      fog: { c: 0x04141f, d: 0.014 }, bloom: { s: 1.15, r: 0.6, t: 0.18 },
      ambient: [0x103246, 0.9], dir: [0x9fe0ff, 0.4],
      lights: [
        { pos: [0, 6, 0], color: 0x38bdf8, dist: 50, base: 1.6, fn: function (t) { return 1 + 0.1 * Math.sin(t * 1.5); } },
        { pos: [14, 3, -14], color: 0xbfeaff, dist: 40, base: 1.2 },
        { pos: [-14, 3, 14], color: 0x38bdf8, dist: 40, base: 1.2 },
        { pos: [0, -3, 20], color: 0x9fe8ff, dist: 40, base: 0.8 },
        null, null
      ]
    };
  }

  var INTERIOR_BUILDERS = {
    upper: interiorUpper, neon: interiorNeon, wastes: interiorWastes, astra: interiorAstra,
    temple: interiorTemple, bunker: interiorBunker, core: interiorCore, matrix: interiorMatrix
  };

  /* ========================================================================
     МИР: сцена, постобработка, камера, перелёты и «телепорт» внутрь локаций
     ======================================================================== */
  function outwardYaw(x, z) { return Math.atan2(x, z); }
  function inwardYaw(x, z) { return Math.atan2(-x, -z); }

  function buildViews() {
    var bAlong = 9.9;
    var bx = B_UX * bAlong;
    var bz = B_UZ * bAlong;
    return {
      overview: { t: [0, 0.4, 0], dist: 31, yaw: 0.55, pitch: 0.42 },
      upper: { t: [0, 8.6, 0], dist: 9.5, yaw: 0.6, pitch: 0.22 },
      neon: { t: [0, 1.6, 0], dist: 9.6, yaw: 0.7, pitch: 0.36 },
      wastes: { t: [0, -0.3, 0], dist: 19, yaw: 2.2, pitch: 0.72 },
      astra: { t: [A_POS.x, heightAt(A_POS.x, A_POS.z) + 0.6, A_POS.z], dist: 6.4, yaw: outwardYaw(A_POS.x, A_POS.z), pitch: 0.45 },
      temple: { t: [T_POS.x, heightAt(T_POS.x, T_POS.z) + 1.4, T_POS.z], dist: 8.2, yaw: outwardYaw(T_POS.x, T_POS.z), pitch: 0.3 },
      bunker: { t: [bx, heightAt(bx, bz) + 1.1, bz], dist: 6.2, yaw: inwardYaw(bx, bz), pitch: 0.28 },
      core: { t: [0, -6.0, 0], dist: 9.6, yaw: 0.5, pitch: 0.42 },
      matrix: { t: [0, 0, 0], dist: 33, yaw: -0.6, pitch: 0.28 }
    };
  }

  // маркеры выбора: кольцо на земле/ярусе + луч света
  var MARKERS = {
    upper: { y: 8.6, r: 3.9, beam: 3 },
    neon: { y: -0.7, r: 3.3, beam: 5 },
    wastes: { y: -0.2, r: 11, beam: 0 },
    astra: { pos: A_POS, r: 2.7, beam: 3.5 },
    temple: { pos: T_POS, r: 2.6, beam: 4.5 },
    bunker: { pos: { x: B_UX * 9.9, z: B_UZ * 9.9 }, r: 2.0, beam: 3.8 },
    core: { y: -6.3, r: 4.8, beam: 4 },
    matrix: null
  };

  var LIGHT_ZONES = ['upper', 'neon', 'astra', 'temple', 'bunker', 'core'];
  var EXT_AMBIENT = [0x30203a, 0.8];
  var EXT_DIR = [0x9fb8ff, 0.45];

  function createWorld(THREE, canvas, stage, callbacks, post) {
    var P = buildProfile();

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      return null;
    }
    renderer.setClearColor(0x07060b, 1);

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x3a0709, 0.012);
    var camera = new THREE.PerspectiveCamera(48, 1, 0.1, 400);
    var shared = { uTime: { value: 0 }, uPixelRatio: { value: 1 } };
    var rnd = seeded(20260);

    /* ---- постобработка: RenderPass + UnrealBloomPass (мягкий ореол неона, Ядра, Стержня, шипов) ---- */
    var composer = null;
    var bloom = null;
    if (post) {
      try {
        composer = new THREE.EffectComposer(renderer);
        composer.addPass(new THREE.RenderPass(scene, camera));
        bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.55, 0.3);
        composer.addPass(bloom);
        if (renderer.capabilities && renderer.capabilities.isWebGL2) { // MSAA сохраняется и внутри композера
          composer.renderTarget1.samples = 4;
          composer.renderTarget2.samples = 4;
        }
      } catch (err) {
        composer = null;
        bloom = null;
      }
    }

    /* ---- свет: ровно шесть PointLight + ambient + directional ---- */
    var ambient = new THREE.AmbientLight(EXT_AMBIENT[0], EXT_AMBIENT[1]);
    var dirLight = new THREE.DirectionalLight(EXT_DIR[0], EXT_DIR[1]);
    dirLight.position.set(-4, 12, 5);
    scene.add(ambient, dirLight);
    var lights = [];
    for (var li = 0; li < 6; li++) {
      var pl = new THREE.PointLight(0xffffff, 0, 20);
      scene.add(pl);
      lights.push(pl);
    }
    var ambTarget = { c: new THREE.Color(EXT_AMBIENT[0]), i: EXT_AMBIENT[1] };
    var dirTarget = { c: new THREE.Color(EXT_DIR[0]), i: EXT_DIR[1] };

    /* ---- внешний мир ---- */
    var ext = new THREE.Group();
    scene.add(ext);

    var sky = new THREE.Mesh(
      new THREE.SphereGeometry(13.8, 48, 32),
      new THREE.MeshBasicMaterial({ map: skyTexture(THREE), side: THREE.BackSide, depthWrite: false, fog: false })
    );
    sky.renderOrder = -10;
    ext.add(sky);

    var modules = {};
    var builders = {
      upper: buildUpper, neon: buildNeon, wastes: buildWastes, astra: buildAstra,
      temple: buildTemple, bunker: buildBunker, core: buildCore, matrix: buildMatrix
    };
    var pickables = [];
    Object.keys(builders).forEach(function (id) {
      var m = builders[id](THREE, P, rnd, shared);
      modules[id] = m;
      ext.add(m.group);
      if (m.extra) m.extra.forEach(function (x) { ext.add(x); });
      m.hits.forEach(function (h) {
        if (!h.userData.zone) h.userData.zone = id;
        if (h.parent !== m.group) ext.add(h);
        pickables.push(h);
      });
    });
    var rod = buildRod(THREE, rnd);
    ext.add(rod.group);
    var extLights = LIGHT_ZONES.map(function (id) { return modules[id].light; });

    /* ---- маркер выбранной локации ---- */
    var marker = new THREE.Group();
    marker.visible = false;
    var mRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.035, 12, 160),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    mRing.rotation.x = Math.PI / 2;
    var mRing2 = new THREE.Mesh(mRing.geometry, mRing.material.clone());
    mRing2.rotation.x = Math.PI / 2;
    var mBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 1, 40, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.16, side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      })
    );
    marker.add(mRing, mRing2, mBeam);
    ext.add(marker);
    var markerRadius = 1;
    var zoneColors = {};
    ZONES.forEach(function (z) { zoneColors[z.id] = new THREE.Color(z.color); });

    function placeMarker(id) {
      var cfg = MARKERS[id];
      if (!cfg) { marker.visible = false; return; }
      var x = cfg.pos ? cfg.pos.x : 0;
      var z = cfg.pos ? cfg.pos.z : 0;
      var y = cfg.pos ? heightAt(cfg.pos.x, cfg.pos.z) + 0.08 : cfg.y;
      marker.position.set(x, y, z);
      markerRadius = cfg.r;
      [mRing, mRing2, mBeam].forEach(function (m) { m.material.color.copy(zoneColors[id]); });
      if (cfg.beam > 0) {
        mBeam.visible = true;
        mBeam.scale.set(cfg.r * 0.18, cfg.beam, cfg.r * 0.18);
        mBeam.position.y = cfg.beam / 2;
      } else {
        mBeam.visible = false;
      }
      marker.visible = true;
    }

    /* ---- динамическая атмосфера: FogExp2 + параметры bloom плавно меняются при входе в локацию ---- */
    var atm = { c: new THREE.Color(0x3a0709), d: 0.012, s: 0.75 * P.bloom, r: 0.55, t: 0.3 };
    var atmT = { c: new THREE.Color(0x3a0709), d: 0.012, s: 0.75 * P.bloom, r: 0.55, t: 0.3 };
    var boost = 0; // всплеск при «нырке»: гуще туман, ярче свечение

    function setAtmos(a, instant) {
      atmT.c.setHex(a.c);
      atmT.d = a.d;
      atmT.s = a.s * P.bloom;
      atmT.r = a.r;
      atmT.t = a.t;
      if (instant) {
        atm.c.copy(atmT.c);
        atm.d = atmT.d;
        atm.s = atmT.s;
        atm.r = atmT.r;
        atm.t = atmT.t;
      }
    }

    function setRig(amb, dir, instant) {
      ambTarget.c.setHex(amb[0]); ambTarget.i = amb[1];
      dirTarget.c.setHex(dir[0]); dirTarget.i = dir[1];
      if (instant) {
        ambient.color.copy(ambTarget.c); ambient.intensity = ambTarget.i;
        dirLight.color.copy(dirTarget.c); dirLight.intensity = dirTarget.i;
      }
    }

    /* ---- камера ---- */
    var VIEWS = buildViews();
    var cam = { t: new THREE.Vector3(0, 0.4, 0), dist: 31, yaw: 0.55, pitch: 0.42 };
    var look = { yaw: 0, pitch: 0 };
    var eye = new THREE.Vector3();
    var fovTarget = 48;
    var tween = null;
    var mode = 'exterior';
    var insideId = null;
    var activeInterior = null;
    var interiors = {};
    var selected = null;
    var token = 0;
    var idleAt = performance.now();

    function applyCamera() {
      if (mode === 'interior') {
        var cp = Math.cos(look.pitch);
        camera.position.copy(eye);
        camera.lookAt(eye.x + Math.sin(look.yaw) * cp, eye.y + Math.sin(look.pitch), eye.z + Math.cos(look.yaw) * cp);
      } else {
        var c = Math.cos(cam.pitch);
        camera.position.set(
          cam.t.x + cam.dist * c * Math.sin(cam.yaw),
          cam.t.y + cam.dist * Math.sin(cam.pitch),
          cam.t.z + cam.dist * c * Math.cos(cam.yaw)
        );
        camera.lookAt(cam.t);
      }
    }

    function setFov(f) {
      if (Math.abs(camera.fov - f) > 0.01) {
        camera.fov = f;
        camera.updateProjectionMatrix();
      }
    }

    function flyTo(view, duration, done, opts) {
      opts = opts || {};
      var from = { x: cam.t.x, y: cam.t.y, z: cam.t.z, dist: cam.dist, yaw: cam.yaw, pitch: cam.pitch, fov: camera.fov };
      var dyaw = view.yaw - from.yaw;
      dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw)); // кратчайший путь по азимуту
      tween = {
        from: from,
        to: { x: view.t[0], y: view.t[1], z: view.t[2], dist: view.dist, pitch: view.pitch, dyaw: dyaw, fov: opts.fov || 48 },
        start: performance.now(),
        dur: (reduced() ? 10 : duration * 1000),
        done: done || null,
        ease: opts.ease || 'smooth',
        dive: !!opts.dive
      };
    }

    function stepTween(now) {
      if (!tween) return;
      var k = clamp((now - tween.start) / tween.dur, 0, 1);
      var e = tween.ease === 'in' ? k * k * k : smoother(k);
      var f = tween.from;
      var to = tween.to;
      cam.t.set(lerp(f.x, to.x, e), lerp(f.y, to.y, e), lerp(f.z, to.z, e));
      var swoop = tween.dive ? 0 : Math.sin(Math.PI * e) * Math.min(7, Math.abs(to.dist - f.dist) * 0.18 + 2.2);
      cam.dist = lerp(f.dist, to.dist, e) + swoop;
      cam.yaw = f.yaw + to.dyaw * e;
      cam.pitch = lerp(f.pitch, to.pitch, e);
      setFov(lerp(f.fov, to.fov, e));
      boost = tween.dive ? e : 0;
      if (k >= 1) {
        var cb = tween.done;
        tween = null;
        if (cb) cb();
      }
    }

    function later(ms, fn, my) {
      window.setTimeout(function () { if (my === token) fn(); }, reduced() ? 10 : ms);
    }

    /* ---- окружения внутри локаций: строятся лениво, при первом входе ---- */
    function ensureInterior(id) {
      if (interiors[id]) return interiors[id];
      var b = INTERIOR_BUILDERS[id];
      if (!b) return null;
      var seed = 9000;
      for (var i = 0; i < id.length; i++) seed += id.charCodeAt(i) * (i + 3);
      var it = safe('интерьер ' + id, function () { return b(THREE, P, seeded(seed), shared); });
      if (!it) return null;
      it.group.visible = false;
      scene.add(it.group);
      interiors[id] = it;
      return it;
    }

    function enterInterior(id) {
      var it = interiors[id];
      if (!it) return;
      mode = 'interior';
      insideId = id;
      activeInterior = it;
      ext.visible = false;
      it.group.visible = true;
      eye.set(it.eye[0], it.eye[1], it.eye[2]);
      look.yaw = it.yaw;
      look.pitch = it.pitch;
      fovTarget = it.fov;
      setFov(it.fov);
      setAtmos({ c: it.fog.c, d: it.fog.d, s: it.bloom.s, r: it.bloom.r, t: it.bloom.t }, true);
      setRig(it.ambient, it.dir, true);
      boost = 0;
      tween = null;
      idleAt = performance.now();
      marker.visible = false;
      stage.classList.add('is-inside');
      if (callbacks.onMode) callbacks.onMode(id);
    }

    function leaveInterior() {
      var prev = insideId;
      if (activeInterior) activeInterior.group.visible = false;
      ext.visible = true;
      mode = 'exterior';
      insideId = null;
      activeInterior = null;
      var v = VIEWS[prev] || VIEWS.overview;
      cam.t.set(v.t[0], v.t[1], v.t[2]);
      cam.dist = v.dist;
      cam.yaw = v.yaw;
      cam.pitch = v.pitch;
      fovTarget = 48;
      setFov(48);
      setAtmos(ATMOS[prev] || ATMOS.overview, true);
      setRig(EXT_AMBIENT, EXT_DIR, true);
      boost = 0;
      stage.classList.remove('is-inside');
      if (callbacks.onMode) callbacks.onMode(null);
    }

    function flash(on, id) {
      if (callbacks.flash) callbacks.flash(on, id);
    }

    function startDive(id, my) {
      var it = ensureInterior(id);
      if (!it) return; // окружение не построилось — остаёмся снаружи
      var v = VIEWS[id];
      flyTo({ t: v.t, dist: 0.9, yaw: cam.yaw, pitch: cam.pitch }, 1.15, function () {
        if (my !== token) return;
        flash(true, id);
        later(300, function () { enterInterior(id); flash(false, id); }, my);
      }, { ease: 'in', fov: 84, dive: true });
    }

    function proceed(my) {
      if (!selected) {
        marker.visible = false;
        setAtmos(ATMOS.overview, false);
        flyTo(VIEWS.overview, 1.5);
        return;
      }
      placeMarker(selected);
      setAtmos(ATMOS[selected] || ATMOS.overview, false);
      flyTo(VIEWS[selected], 1.6, function () {
        if (my === token) startDive(selected, my);
      });
    }

    function select(id, silent) {
      var next = id && VIEWS[id] ? id : null;
      if (mode === 'interior' && next === insideId) return;
      var my = ++token;
      selected = next;
      idleAt = performance.now();
      if (!silent && callbacks.onSelect) callbacks.onSelect(selected);
      if (mode === 'interior') {
        // выход наружу: короткая вспышка, затем перелёт к новой цели или обратно к обзору
        flash(true, insideId);
        later(300, function () {
          leaveInterior();
          flash(false, selected);
          proceed(my);
        }, my);
      } else {
        proceed(my);
      }
    }

    /* ---- ввод ---- */
    var pointers = {};
    var pinchDist = 0;
    var down = null;
    var raycaster = new THREE.Raycaster();
    var ndc = new THREE.Vector2();
    var hoverZone = null;
    var lastHoverAt = 0;

    function pointerCount() { return Object.keys(pointers).length; }

    function pick(clientX, clientY) {
      var r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -(((clientY - r.top) / Math.max(1, r.height)) * 2 - 1));
      raycaster.setFromCamera(ndc, camera);
      var hits = raycaster.intersectObjects(pickables, false);
      var best = null;
      for (var i = 0; i < hits.length; i++) {
        var z = hits[i].object.userData.zone;
        if (z === 'matrix' || z === 'wastes') { if (!best) best = hits[i]; continue; }
        return z;
      }
      return best ? best.object.userData.zone : null;
    }

    function onDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* не критично */ }
      if (pointerCount() === 1) {
        down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
        stage.classList.add('is-grabbing');
      } else if (pointerCount() === 2) {
        var ids = Object.keys(pointers);
        pinchDist = Math.hypot(pointers[ids[0]].x - pointers[ids[1]].x, pointers[ids[0]].y - pointers[ids[1]].y);
        down = null;
      }
    }

    function onMove(e) {
      var p = pointers[e.pointerId];
      if (p) {
        var dx = e.clientX - p.x;
        var dy = e.clientY - p.y;
        p.x = e.clientX;
        p.y = e.clientY;
        idleAt = performance.now();
        if (pointerCount() === 1) {
          if (mode === 'interior') {
            look.yaw += dx * 0.0052;                       // осмотр на 360°: «хватаем» сцену
            look.pitch = clamp(look.pitch + dy * 0.004, -1.4, 1.4);
          } else {
            tween = null;
            cam.yaw -= dx * 0.0065;
            cam.pitch = clamp(cam.pitch + dy * 0.005, -0.3, 1.38);
          }
          if (down) down.moved += Math.abs(dx) + Math.abs(dy);
        } else if (pointerCount() === 2) {
          var ids = Object.keys(pointers);
          var d = Math.hypot(pointers[ids[0]].x - pointers[ids[1]].x, pointers[ids[0]].y - pointers[ids[1]].y);
          if (pinchDist > 0) {
            var factor = pinchDist / Math.max(1, d);
            if (mode === 'interior') {
              fovTarget = clamp(fovTarget * factor, 38, 92);
              setFov(fovTarget);
            } else {
              tween = null;
              cam.dist = clamp(cam.dist * factor, 4, 36);
            }
          }
          pinchDist = d;
        }
        return;
      }
      if (e.pointerType === 'mouse' && mode === 'exterior') {
        var now = performance.now();
        if (now - lastHoverAt < 90) return;
        lastHoverAt = now;
        var z = pick(e.clientX, e.clientY);
        if (z !== hoverZone) {
          hoverZone = z;
          stage.classList.toggle('is-hover', !!z);
          if (callbacks.onHover) callbacks.onHover(z);
        }
      }
    }

    function onUp(e) {
      var had = pointers[e.pointerId];
      delete pointers[e.pointerId];
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* не критично */ }
      if (pointerCount() < 2) pinchDist = 0;
      if (pointerCount() === 0) stage.classList.remove('is-grabbing');
      idleAt = performance.now();
      if (had && down && e.type === 'pointerup' && mode === 'exterior' && !tween && down.moved < 7 && performance.now() - down.t < 600) {
        var z = pick(e.clientX, e.clientY);
        if (z) select(z);
      }
      if (pointerCount() === 0) down = null;
    }

    function onLeave() {
      hoverZone = null;
      stage.classList.remove('is-hover');
      if (callbacks.onHover) callbacks.onHover(null);
    }

    function onWheel(e) {
      if (!(e.ctrlKey || e.metaKey)) return; // обычное колесо листает страницу
      e.preventDefault();
      idleAt = performance.now();
      if (mode === 'interior') {
        fovTarget = clamp(fovTarget * Math.exp(e.deltaY * 0.0012), 38, 92);
        setFov(fovTarget);
      } else {
        tween = null;
        cam.dist = clamp(cam.dist * Math.exp(e.deltaY * 0.0015), 4, 36);
      }
    }

    function onKey(e) {
      var n = parseInt(e.key, 10);
      if (n >= 1 && n <= ZONES.length) { select(ZONES[n - 1].id); e.preventDefault(); return; }
      if (e.key === '0' || e.key === 'Escape') { select(null); e.preventDefault(); return; }
      idleAt = performance.now();
      if (mode === 'interior') {
        if (e.key === 'ArrowLeft') look.yaw += 0.12;
        else if (e.key === 'ArrowRight') look.yaw -= 0.12;
        else if (e.key === 'ArrowUp') look.pitch = clamp(look.pitch + 0.08, -1.4, 1.4);
        else if (e.key === 'ArrowDown') look.pitch = clamp(look.pitch - 0.08, -1.4, 1.4);
        else if (e.key === '+' || e.key === '=') { fovTarget = clamp(fovTarget * 0.92, 38, 92); setFov(fovTarget); }
        else if (e.key === '-') { fovTarget = clamp(fovTarget * 1.08, 38, 92); setFov(fovTarget); }
        else return;
      } else {
        tween = null;
        if (e.key === 'ArrowLeft') cam.yaw += 0.12;
        else if (e.key === 'ArrowRight') cam.yaw -= 0.12;
        else if (e.key === 'ArrowUp') cam.pitch = clamp(cam.pitch + 0.08, -0.3, 1.38);
        else if (e.key === 'ArrowDown') cam.pitch = clamp(cam.pitch - 0.08, -0.3, 1.38);
        else if (e.key === '+' || e.key === '=') cam.dist = clamp(cam.dist * 0.9, 4, 36);
        else if (e.key === '-') cam.dist = clamp(cam.dist * 1.1, 4, 36);
        else return;
      }
      e.preventDefault();
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('keydown', onKey);

    /* ---- размеры (антиалиасинг + pixelRatio ≤ 2) ---- */
    function fit() {
      var w = Math.max(1, stage.clientWidth);
      var h = Math.max(1, stage.clientHeight);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      if (composer) {
        composer.setPixelRatio(dpr);
        composer.setSize(w, h);
      }
      shared.uPixelRatio.value = dpr;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    /* ---- цикл ---- */
    var time = 0;
    var running = false;
    var rafId = 0;
    var last = 0;
    var inView = true;
    var docVisible = !doc.hidden;
    var paused = false;
    var ctxLost = false;
    var minInterval = P.fps >= 60 ? 0 : 1000 / P.fps - 2;
    var markerPulse = 0;

    function applyLights(t) {
      var defs = (mode === 'interior' && activeInterior) ? activeInterior.lights : extLights;
      for (var i = 0; i < 6; i++) {
        var d = defs[i];
        var L = lights[i];
        if (!d) { L.intensity = 0; continue; }
        L.position.set(d.pos[0], d.pos[1], d.pos[2]);
        L.color.setHex(d.color);
        L.distance = d.dist;
        var sel = mode === 'exterior' && selected === LIGHT_ZONES[i];
        L.intensity = d.base * (d.fn ? d.fn(t, sel) : 1);
      }
    }

    function update(dt, now) {
      time += dt;
      shared.uTime.value = time;

      stepTween(now);
      var idle = now - idleAt;
      if (mode === 'interior') {
        if (!reduced() && idle > 7000 && pointerCount() === 0) look.yaw += dt * 0.04; // медленный обзор по кругу
      } else if (!tween && !reduced() && idle > 4000 && pointerCount() === 0) {
        cam.yaw += dt * 0.05;
      }
      applyCamera();

      // атмосфера и свет плавно подстраиваются
      var k = 1 - Math.exp(-dt * 2.4);
      atm.c.lerp(atmT.c, k);
      atm.d += (atmT.d - atm.d) * k;
      atm.s += (atmT.s - atm.s) * k;
      atm.r += (atmT.r - atm.r) * k;
      atm.t += (atmT.t - atm.t) * k;
      scene.fog.color.copy(atm.c);
      scene.fog.density = atm.d * (1 + boost * 1.4);
      renderer.setClearColor(atm.c, 1);
      if (bloom) {
        bloom.strength = atm.s + boost * 1.1;
        bloom.radius = atm.r;
        bloom.threshold = atm.t;
      }
      var kr = 1 - Math.exp(-dt * 3);
      ambient.color.lerp(ambTarget.c, kr);
      ambient.intensity += (ambTarget.i - ambient.intensity) * kr;
      dirLight.color.lerp(dirTarget.c, kr);
      dirLight.intensity += (dirTarget.i - dirLight.intensity) * kr;
      applyLights(time);

      if (mode === 'exterior') {
        rod.update(time);
        var ids = Object.keys(modules);
        for (var i = 0; i < ids.length; i++) modules[ids[i]].update(time, dt, selected === ids[i]);
        if (marker.visible) {
          markerPulse = (markerPulse + dt * 0.9) % 1;
          mRing.scale.setScalar(markerRadius * (0.92 + 0.08 * Math.sin(time * 3)));
          mRing2.scale.setScalar(markerRadius * (1 + markerPulse * 0.35));
          mRing2.material.opacity = 0.7 * (1 - markerPulse);
          mBeam.material.opacity = 0.13 + 0.05 * Math.sin(time * 2.4);
        }
      } else if (activeInterior) {
        activeInterior.update(time, dt);
      }
    }

    function renderOnce(dt) {
      if (composer) composer.render(dt || 0.016);
      else renderer.render(scene, camera);
    }

    function frame(now) {
      if (!running) return;
      rafId = window.requestAnimationFrame(frame);
      var elapsed = now - last;
      if (elapsed < minInterval) return;
      last = now;
      var dt = Math.min(elapsed / 1000, 0.1);
      update(dt, now);
      renderOnce(dt);
    }

    function sync() {
      var should = inView && docVisible && !paused && !ctxLost;
      if (should && !running) {
        running = true;
        last = performance.now();
        rafId = window.requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        window.cancelAnimationFrame(rafId);
      }
    }

    var ro = null;
    var io = null;
    function onResize() {
      fit();
      if (!running) { update(0, performance.now()); renderOnce(0); }
    }
    function onVis() { docVisible = !doc.hidden; sync(); }
    function onLost(e) { e.preventDefault(); ctxLost = true; sync(); }
    function onRestored() { ctxLost = false; sync(); }

    fit();
    if (typeof window.ResizeObserver === 'function') {
      ro = new window.ResizeObserver(onResize);
      ro.observe(stage);
    } else {
      window.addEventListener('resize', onResize);
    }
    if (typeof window.IntersectionObserver === 'function') {
      io = new window.IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        sync();
      }, { threshold: 0 });
      io.observe(stage);
    }
    doc.addEventListener('visibilitychange', onVis);
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);

    // стартовый вид — общий обзор вселенной
    var v0 = VIEWS.overview;
    cam.t.set(v0.t[0], v0.t[1], v0.t[2]);
    cam.dist = v0.dist;
    cam.yaw = v0.yaw;
    cam.pitch = v0.pitch;
    setAtmos(ATMOS.overview, true);
    applyCamera();
    update(0, performance.now());
    renderOnce(0);
    sync();

    function dispose() {
      running = false;
      token++;
      window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', onResize);
      if (io) io.disconnect();
      doc.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('keydown', onKey);
      scene.traverse(function (obj) {
        if (obj.geometry) obj.geometry.dispose();
        var mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
        mats.forEach(function (m) {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      });
      renderer.dispose();
    }

    return {
      select: select,
      resize: onResize,
      setPaused: function (v) { paused = !!v; sync(); },
      getSelected: function () { return selected; },
      getInside: function () { return insideId; },
      hasBloom: function () { return !!composer; },
      dispose: dispose
    };
  }

  /* ========================================================================
     КОМПАС «ЧЕТЫРЕ БЕЗДНЫ»
     ======================================================================== */
  function createCompass(THREE, canvas, stage, abysses, callbacks) {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      return null;
    }
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);

    scene.add(new THREE.AmbientLight(0x2a2030, 0.8));
    var key = new THREE.PointLight(0xc9a227, 1.8, 0);
    key.position.set(3, 3.2, 4.5);
    var fill = new THREE.PointLight(0x7b2cbf, 1.0, 0);
    fill.position.set(-3.2, -1.5, 3);
    scene.add(key, fill);

    var root = new THREE.Group();
    scene.add(root);
    var tilt = new THREE.Group();
    tilt.rotation.x = 0.28; // легкий наклон к зрителю
    tilt.add(root);
    scene.add(tilt);

    var gold = new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.9, roughness: 0.25 });

    // алхимический кристалл в центре
    var crystalGeo = new THREE.OctahedronGeometry(0.62, 0);
    var crystal = new THREE.Mesh(crystalGeo, new THREE.MeshStandardMaterial({
      color: 0x14141f, metalness: 0.7, roughness: 0.3, flatShading: true
    }));
    crystal.scale.set(1, 1.55, 1);
    root.add(crystal);
    var crystalEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(crystalGeo),
      new THREE.LineBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.95 })
    );
    crystalEdges.scale.copy(crystal.scale);
    root.add(crystalEdges);

    // кольца компаса
    var eq = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.02, 12, 160), gold);
    eq.rotation.x = Math.PI / 2;
    root.add(eq);
    var mer = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.012, 10, 160),
      new THREE.MeshBasicMaterial({ color: 0xc9a227, transparent: true, opacity: 0.45 }));
    root.add(mer);

    // вертикальные шпили
    var spireGeo = new THREE.ConeGeometry(0.12, 0.9, 24);
    var up = new THREE.Mesh(spireGeo, gold);
    up.position.y = 1.15;
    var down = new THREE.Mesh(spireGeo, gold);
    down.position.y = -1.15;
    down.rotation.x = Math.PI;
    root.add(up, down);

    // четыре энергетических полюса
    var glowTexCache = {};
    var poles = [];
    var hits = [];
    abysses.forEach(function (a, i) {
      var col = new THREE.Color(a.color);
      var pole = new THREE.Group();
      pole.rotation.y = i * Math.PI / 2;

      var coneMat = new THREE.MeshStandardMaterial({
        color: col, emissive: col, emissiveIntensity: 0.5, metalness: 0.5, roughness: 0.3
      });
      var cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.95, 28), coneMat);
      cone.rotation.x = Math.PI / 2;
      cone.position.z = 0.98;
      pole.add(cone);

      var base = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 10, 40), gold);
      base.position.z = 0.55;
      pole.add(base);

      var orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 18), new THREE.MeshBasicMaterial({ color: col }));
      orb.position.z = 1.55;
      pole.add(orb);

      var rgb = Math.round(col.r * 255) + ',' + Math.round(col.g * 255) + ',' + Math.round(col.b * 255);
      if (!glowTexCache[rgb]) glowTexCache[rgb] = glowTexture(THREE, rgb, 256);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexCache[rgb], transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      glow.scale.set(0.9, 0.9, 1);
      glow.position.z = 1.55;
      pole.add(glow);

      var hit = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial());
      hit.position.z = 1.3;
      hit.visible = false;
      hit.userData.abyss = a.id;
      pole.add(hit);
      hits.push(hit);

      root.add(pole);
      poles.push({ id: a.id, cone: cone, coneMat: coneMat, orb: orb, glow: glow, index: i });
    });

    /* ---- состояние ---- */
    var selectedIndex = -1;
    var targetYaw = 0;
    var yaw = 0;
    var dragging = false;
    var lastX = 0;
    var downX = 0;
    var downY = 0;
    var downT = 0;
    var idleAt = performance.now();
    var raycaster = new THREE.Raycaster();
    var ndc = new THREE.Vector2();

    function indexOf(id) {
      for (var i = 0; i < poles.length; i++) if (poles[i].id === id) return i;
      return -1;
    }

    function setActive(id) {
      selectedIndex = id ? indexOf(id) : -1;
      if (selectedIndex >= 0) {
        var raw = -(selectedIndex * Math.PI / 2);
        var diff = Math.atan2(Math.sin(raw - yaw), Math.cos(raw - yaw));
        targetYaw = yaw + diff; // кратчайший поворот к нужной грани
      }
      idleAt = performance.now();
    }

    function pick(clientX, clientY) {
      var r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -(((clientY - r.top) / Math.max(1, r.height)) * 2 - 1));
      raycaster.setFromCamera(ndc, camera);
      var found = raycaster.intersectObjects(hits, false);
      return found.length ? found[0].object.userData.abyss : null;
    }

    function onDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      lastX = downX = e.clientX;
      downY = e.clientY;
      downT = performance.now();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* не критично */ }
      stage.classList.add('is-grabbing');
    }

    function onMove(e) {
      if (dragging) {
        var dx = e.clientX - lastX;
        lastX = e.clientX;
        yaw += dx * 0.012;
        targetYaw = yaw;
        idleAt = performance.now();
      } else if (e.pointerType === 'mouse') {
        stage.classList.toggle('is-hover', !!pick(e.clientX, e.clientY));
      }
    }

    function onUp(e) {
      var wasDrag = dragging;
      dragging = false;
      stage.classList.remove('is-grabbing');
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* не критично */ }
      idleAt = performance.now();
      if (wasDrag && e.type === 'pointerup' &&
        Math.hypot(e.clientX - downX, e.clientY - downY) < 7 && performance.now() - downT < 600) {
        var id = pick(e.clientX, e.clientY);
        if (id && callbacks.onPick) callbacks.onPick(id);
      } else if (selectedIndex >= 0) {
        setActive(poles[selectedIndex].id); // после ручного поворота возвращаемся к выбранной грани
      }
    }

    function onKey(e) {
      var step = selectedIndex < 0 ? 0 : selectedIndex;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step = (step + poles.length - 1) % poles.length;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step = (step + 1) % poles.length;
      else return;
      e.preventDefault();
      if (callbacks.onPick) callbacks.onPick(poles[step].id);
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('keydown', onKey);

    function fit() {
      var w = Math.max(1, stage.clientWidth);
      var h = Math.max(1, stage.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var vf = (camera.fov * Math.PI) / 180;
      var hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
      camera.position.set(0, 0.3, (2.15 * 1.15) / Math.sin(Math.min(vf, hf) / 2));
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }

    var time = 0;
    var running = false;
    var rafId = 0;
    var last = 0;
    var inView = true;
    var docVisible = !doc.hidden;
    var ctxLost = false;

    function update(dt, now) {
      time += dt;
      if (!dragging) {
        if (selectedIndex >= 0) {
          yaw += (targetYaw - yaw) * (1 - Math.exp(-dt * 5)); // плавный поворот нужной гранью к зрителю
        } else if (!reduced() && now - idleAt > 1500) {
          yaw += dt * 0.35;
          targetYaw = yaw;
        }
      }
      root.rotation.y = yaw;
      tilt.position.y = reduced() ? 0 : Math.sin(time * 0.9) * 0.05;

      for (var i = 0; i < poles.length; i++) {
        var p = poles[i];
        var sel = i === selectedIndex;
        var pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + i);
        var s = sel ? 1.55 + pulse * 0.2 : 1;
        p.orb.scale.setScalar(lerp(p.orb.scale.x, s, 0.18));
        p.glow.material.opacity = sel ? 0.9 : 0.4 + pulse * 0.1;
        p.glow.scale.setScalar(sel ? 1.5 : 0.9);
        p.coneMat.emissiveIntensity = sel ? 1.3 + pulse * 0.4 : 0.45;
      }
      crystalEdges.material.opacity = 0.7 + 0.25 * Math.sin(time * 1.6);
    }

    function render() { renderer.render(scene, camera); }

    function frame(now) {
      if (!running) return;
      rafId = window.requestAnimationFrame(frame);
      var elapsed = now - last;
      last = now;
      update(Math.min(elapsed / 1000, 0.1), now);
      render();
    }

    function sync() {
      var should = inView && docVisible && !ctxLost;
      if (should && !running) {
        running = true;
        last = performance.now();
        rafId = window.requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        window.cancelAnimationFrame(rafId);
      }
    }

    var ro = null;
    var io = null;
    function onResize() { fit(); if (!running) { update(0, performance.now()); render(); } }
    function onVis() { docVisible = !doc.hidden; sync(); }
    function onLost(e) { e.preventDefault(); ctxLost = true; sync(); }
    function onRestored() { ctxLost = false; sync(); }

    fit();
    if (typeof window.ResizeObserver === 'function') {
      ro = new window.ResizeObserver(onResize);
      ro.observe(stage);
    } else {
      window.addEventListener('resize', onResize);
    }
    if (typeof window.IntersectionObserver === 'function') {
      io = new window.IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }, { threshold: 0 });
      io.observe(stage);
    }
    doc.addEventListener('visibilitychange', onVis);
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);

    update(0, performance.now());
    render();
    sync();

    return {
      setActive: setActive,
      resize: onResize,
      dispose: function () {
        running = false;
        window.cancelAnimationFrame(rafId);
        if (ro) ro.disconnect(); else window.removeEventListener('resize', onResize);
        if (io) io.disconnect();
        doc.removeEventListener('visibilitychange', onVis);
        scene.traverse(function (obj) {
          if (obj.geometry) obj.geometry.dispose();
          var mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
          mats.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
        });
        renderer.dispose();
      }
    };
  }

  /* ========================================================================
     ИНТЕГРАЦИЯ СО СТРАНИЦЕЙ lore.html
     ======================================================================== */

  /* ---------------- карта мира: канвас → кнопки → карточка (строго в потоке страницы) ---------------- */
  function setupMap(figure) {
    var zoneById = {};
    ZONES.forEach(function (z) { zoneById[z.id] = z; });

    var root = el('div', 'l3d-map');
    root.hidden = true;

    var stage = el('div', 'l3d-stage');
    var canvas = doc.createElement('canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    var back = el('button', 'l3d-back', '⌂ 0');   // единственный элемент поверх канваса
    back.type = 'button';
    back.hidden = true;
    var flashEl = el('div', 'l3d-flash');
    flashEl.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    stage.appendChild(back);
    stage.appendChild(flashEl);

    var hint = el('p', 'l3d-hint');
    var zonesWrap = el('div', 'l3d-zones');
    zonesWrap.setAttribute('role', 'group');
    var card = el('div', 'l3d-card');
    card.setAttribute('aria-live', 'polite');

    root.appendChild(stage);
    root.appendChild(hint);
    root.appendChild(zonesWrap);
    root.appendChild(card);
    figure.parentNode.insertBefore(root, figure);

    var world = null;
    var current = null;
    var inside = null;
    var buttons = {};

    function hexToRgba(hex, a) {
      var n = parseInt(hex.replace('#', ''), 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }

    function renderHint() {
      var z = inside ? zoneById[inside] : null;
      hint.textContent = z ? S('hintIn').replace('{name}', z.title[getLang()]) : S('hintOut');
    }

    function renderCard() {
      card.textContent = '';
      var z = current ? zoneById[current] : null;
      var color = z ? z.color : '#c9a227';
      card.style.setProperty('--zone', color);
      card.style.setProperty('--zone-glow', hexToRgba(color, 0.3));

      var lang = getLang();
      card.appendChild(el('p', 'l3d-card__tier', z ? z.tier[lang] : '8 + 1'));
      card.appendChild(el('h3', 'l3d-card__title', z ? z.title[lang] : S('overviewTitle')));
      var body = el('div', 'l3d-card__body');
      (z ? z.text[lang] : OVERVIEW[lang]).forEach(function (p) {
        body.appendChild(el('p', 'l3d-card__text', p));
      });
      card.appendChild(body);
      if (z && z.who) {
        var who = el('p', 'l3d-card__who');
        who.appendChild(el('b', null, S('residents') + ': '));
        who.appendChild(doc.createTextNode(z.who[lang].join(', ')));
        card.appendChild(who);
      }
      if (z) {
        var close = el('button', 'l3d-card__close', '×');
        close.type = 'button';
        close.setAttribute('aria-label', S('close'));
        close.addEventListener('click', function () { if (world) world.select(null); });
        card.appendChild(close);
      }
    }

    function updatePressed() {
      Object.keys(buttons).forEach(function (k) {
        var active = k === '__overview' ? !current : k === current;
        buttons[k].setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function renderButtons() {
      var lang = getLang();
      zonesWrap.textContent = '';
      zonesWrap.setAttribute('aria-label', S('zones'));
      buttons = {};

      var overview = el('button', 'l3d-zone');
      overview.type = 'button';
      overview.style.setProperty('--zone', '#c9a227');
      overview.style.setProperty('--zone-glow', 'rgba(201,162,39,.3)');
      overview.appendChild(el('span', 'l3d-zone__dot'));
      overview.appendChild(el('span', 'l3d-zone__num', '0'));
      overview.appendChild(doc.createTextNode(S('overview')));
      overview.addEventListener('click', function () { if (world) world.select(null); });
      zonesWrap.appendChild(overview);
      buttons.__overview = overview;

      ZONES.forEach(function (z, i) {
        var b = el('button', 'l3d-zone');
        b.type = 'button';
        b.style.setProperty('--zone', z.color);
        b.style.setProperty('--zone-glow', hexToRgba(z.color, 0.35));
        b.appendChild(el('span', 'l3d-zone__dot'));
        b.appendChild(el('span', 'l3d-zone__num', String(i + 1)));
        b.appendChild(doc.createTextNode(z.title[lang]));
        b.addEventListener('click', function () { if (world) world.select(z.id); });
        zonesWrap.appendChild(b);
        buttons[z.id] = b;
      });
      updatePressed();
    }

    function refreshText() {
      canvas.setAttribute('aria-label', S('mapAria'));
      back.setAttribute('aria-label', S('back'));
      back.title = S('back');
      renderHint();
      renderCard();
      renderButtons();
    }

    back.addEventListener('click', function () { if (world) world.select(null); });

    refreshText();
    doc.addEventListener('gildspine:languagechange', refreshText);

    loadThree().then(function (THREE) {
      // модули постобработки (bloom) подгружаются отдельно; без них сцена рисуется напрямую
      return loadPost(THREE).then(function (post) {
        root.hidden = false; // контейнер должен иметь размер до создания контекста
        world = createWorld(THREE, canvas, stage, {
          onSelect: function (id) {
            current = id;
            back.hidden = !id;
            renderCard();
            updatePressed();
          },
          onMode: function (id) {
            inside = id;
            renderHint();
          },
          onHover: function (zoneId) {
            Object.keys(buttons).forEach(function (k) {
              if (k !== '__overview') buttons[k].classList.toggle('is-hover', k === zoneId);
            });
          },
          flash: function (on, id) {
            if (on) {
              var z = id ? zoneById[id] : null;
              flashEl.style.background = 'radial-gradient(circle at 50% 50%, #ffffff 0%, ' + (z ? z.color : '#ffffff') + ' 95%)';
            }
            flashEl.classList.toggle('is-on', !!on);
          }
        }, post);
        if (!world) throw new Error('WebGL недоступен');
        figure.style.display = 'none';
        figure.setAttribute('aria-hidden', 'true');
        GildspineLore3D.map = world;
      });
    }).catch(function () {
      // нет WebGL / Three.js — прежняя заглушка карты остаётся на месте
      if (root.parentNode) root.parentNode.removeChild(root);
    });
  }

  /* ---------------- компас Четырёх Бездн ---------------- */
  function setupCompass(section) {
    var d = D();
    if (!d || !d.abysses || !d.abysses.length) return;
    var abysses = d.abysses.slice().sort(function (a, b) { return a.order - b.order; });

    var wrap = el('div', 'l3d-compass');
    var title = el('p', 'l3d-compass__title');
    var stage = el('div', 'l3d-compass__stage');
    var canvas = doc.createElement('canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    stage.appendChild(canvas);
    var btns = el('div', 'l3d-compass__btns');
    var sub = el('p', 'l3d-compass__sub');
    sub.setAttribute('aria-live', 'polite');
    wrap.appendChild(title);
    wrap.appendChild(stage);
    wrap.appendChild(btns);
    wrap.appendChild(sub);

    var head = $('.section__head', section);
    if (head && head.parentNode) head.parentNode.insertBefore(wrap, head.nextSibling);
    else {
      var map = $('.abyss-map', section);
      if (map && map.parentNode) map.parentNode.insertBefore(wrap, map);
      else section.appendChild(wrap);
    }

    var compass = null;
    var active = null;
    var buttonEls = {};

    function abyssById(id) {
      for (var i = 0; i < abysses.length; i++) if (abysses[i].id === id) return abysses[i];
      return null;
    }

    // выбрать Бездну в основном интерфейсе lore.html (карточка включает фильтр галереи)
    function pickAbyss(id) {
      var card = $('.abyss-card[data-abyss="' + id + '"]');
      if (card && !card.classList.contains('is-active')) {
        var toggle = $('.abyss-card__toggle', card);
        if (toggle) { toggle.click(); return; }
      }
      syncFromPage(id); // карточек нет или Бездна уже выбрана
    }

    function resetAbyss() {
      var chip = $('.filter-chip[data-abyss=""]');
      if (chip) chip.click();
      else syncFromPage(null);
    }

    function render() {
      title.textContent = S('compassTitle');
      canvas.setAttribute('aria-label', S('compassAria'));
      btns.textContent = '';
      buttonEls = {};
      abysses.forEach(function (a) {
        var b = el('button', 'l3d-zone');
        b.type = 'button';
        b.style.setProperty('--zone', a.color);
        b.style.setProperty('--zone-glow', a.glow);
        b.setAttribute('aria-pressed', active === a.id ? 'true' : 'false');
        b.appendChild(el('span', 'l3d-zone__dot'));
        b.appendChild(doc.createTextNode(tr(a.name)));
        b.addEventListener('click', function () { pickAbyss(a.id); });
        btns.appendChild(b);
        buttonEls[a.id] = b;
      });
      renderSub();
    }

    function renderSub() {
      sub.textContent = '';
      var a = active ? abyssById(active) : null;
      if (!a) { sub.textContent = S('compassHint'); return; }
      var names = (d.getCharactersByAbyss ? d.getCharactersByAbyss(a.id) : []).map(function (c) { return tr(c.name); });
      sub.appendChild(doc.createTextNode(S('selected') + ': ' + tr(a.name) + (names.length ? ' — ' + names.join(', ') : '') + ' '));
      var go = el('a', null, '↓ ' + S('toGallery'));
      go.href = '#characters';
      sub.appendChild(go);
      var reset = el('button', 'l3d-card__close', '×');
      reset.type = 'button';
      reset.style.position = 'static';
      reset.style.display = 'inline-grid';
      reset.style.marginLeft = '.5rem';
      reset.style.verticalAlign = 'middle';
      reset.setAttribute('aria-label', S('all'));
      reset.addEventListener('click', resetAbyss);
      sub.appendChild(reset);
    }

    // состояние страницы → компас, кнопки и подсветка персонажей
    function applyHighlight() {
      var grid = $('#char-grid');
      if (!grid) return;
      Array.prototype.forEach.call(grid.children, function (c, i) {
        var on = !!active;
        if (c.classList.contains('l3d-hl') !== on) {
          c.classList.toggle('l3d-hl', on);
          c.style.animationDelay = on ? (i * 70) + 'ms' : '';
        }
      });
    }

    function syncFromPage(forcedId) {
      var id = forcedId;
      if (forcedId === undefined) {
        var card = $('.abyss-card.is-active');
        id = card ? card.getAttribute('data-abyss') : null;
      }
      if (id === active) { applyHighlight(); return; }
      active = id || null;
      if (compass) compass.setActive(active);
      Object.keys(buttonEls).forEach(function (k) {
        buttonEls[k].setAttribute('aria-pressed', k === active ? 'true' : 'false');
      });
      renderSub();
      applyHighlight();
    }

    render();

    if ('MutationObserver' in window) {
      var cards = $('#abyss-cards');
      if (cards) {
        new MutationObserver(function () { syncFromPage(); })
          .observe(cards, { attributes: true, subtree: true, childList: true, attributeFilter: ['class'] });
      }
      var grid = $('#char-grid');
      if (grid) new MutationObserver(applyHighlight).observe(grid, { childList: true });
    }
    doc.addEventListener('gildspine:languagechange', function () { render(); });

    loadThree().then(function (THREE) {
      compass = createCompass(THREE, canvas, stage, abysses, { onPick: pickAbyss });
      if (!compass) throw new Error('WebGL недоступен');
      compass.setActive(active);
      syncFromPage();
    }).catch(function () {
      // без 3D остаются кнопки: компас-канвас убираем
      if (stage.parentNode) stage.parentNode.removeChild(stage);
    });

    syncFromPage();
  }

  /* ========================================================================
     ЗАПУСК
     ======================================================================== */
  var api = { version: '1.0.0', zones: ZONES.map(function (z) { return z.id; }) };
  if (window.__L3D_TEST__) {
    api.__test = {
      heightAt: heightAt, buildViews: buildViews, createWorld: createWorld, createCompass: createCompass,
      buildTerrain: buildTerrain, ZONES: ZONES
    };
  }
  window.GildspineLore3D = api;

  function init() {
    if (!D()) return;
    injectStyle();
    var map = $('#world-map');
    var abyss = $('#abysses');
    if (map) safe('карта', function () { setupMap(map); });
    if (abyss) safe('компас', function () { setupCompass(abyss); });
  }

  // lore.html рисует карточки Бездн и галерею на DOMContentLoaded — стартуем после него
  var started = false;
  function go() {
    if (started) return;
    started = true;
    init();
  }
  if (doc.readyState === 'complete') {
    window.setTimeout(go, 0);
  } else {
    doc.addEventListener('DOMContentLoaded', function () { window.setTimeout(go, 0); });
    window.addEventListener('load', go);
  }
})();
