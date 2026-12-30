/* ==========================================================================
   GILDSPINE — Stay Gold
   js/achievements.js  ·  «Зал наград»: музейные витрины с 3D-экспонатами

   • Закрытая витрина: ступенчатый чёрно-золотой постамент с гравировкой года, стеклянный
     колпак с золотым каркасом (MeshPhysicalMaterial), экспонат парит в луче софита,
     колпак перетянут атласной лентой (крест + пояс с надписью) и золотой / сургучной печатью.
   • Клик: распаковка (~700 мс) — печать вспыхивает, лента развязывается и расходится,
     колпак поднимается и растворяется, затем открывается студийный просмотрщик.
   • Просмотрщик: экспонат без стекла и ленты, PMREM-окружение, контактная тень, золотые
     пылинки, свободное вращение на 360° с инерцией, зум колесом и щипком, двойной клик — сброс,
     три режима света, авто-вращение, музейная табличка. При закрытии витрина «запечатывается».
   • Three.js, GLTFLoader и DRACOLoader подгружаются с CDN, если их ещё нет на странице.
   • RU / EN из localStorage («gildspine-lang»), реакция на gildspine:languagechange и [data-set-lang].
   • Встраивается в #gild-achievements-root или создаёт секцию перед <footer>.

   Подключение:  <script src="js/achievements.js" defer></script>
   ========================================================================== */

/* ==========================================================================
   ★★★ ТРОФЕИ — РЕДАКТИРУЙТЕ И ПОПОЛНЯЙТЕ ЗДЕСЬ ★★★

   id           — уникальное имя; year — год ('2026');
   ribbonStyle  — 'crimson' (багровый атлас #8b0000, золотая вышивка и тиснение)
                  или 'gold' (сусальное золото #c9a227, тёмное тиснение #0a0a0f);
   ribbonText   — надпись на ленте { ru, en } (лучше коротко: 1–3 слова);
   title / subtitle / desc — название, номинация и описание { ru, en };
   status       — (необязательно) статус на табличке { ru, en };
   presetType   — 'chalice' (кубок с шипами и парящим кристаллом),
                  'vinyl' (золотой винил на стенде) или 'monolith' (обелиск с кольцами астролябии);
   modelUrl     — путь к своей модели .glb / .gltf (например 'models/award.glb').
                  Пусто '' — рисуется выбранный presetType. Модель не загрузилась — тоже presetType.
   Тексты ниже — шаблоны: замените их своими.
   ========================================================================== */
var TROPHIES = [
  {
    id: 'track-of-the-year-2026', year: '2026', ribbonStyle: 'crimson',
    ribbonText: { ru: 'ТРЕК ГОДА', en: 'TRACK OF THE YEAR' },
    title: { ru: 'Золотой Винил Раскола', en: 'The Golden Vinyl of the Rift' },
    subtitle: { ru: 'Номинация · Лучший релиз', en: 'Nomination · Best Release' },
    desc: {
      ru: 'Коллекционный винил из сусального золота: на канавках выгравирован гул Ядра, а на этикетке — год, когда бас впервые заставил дрожать Каменный Свод.',
      en: 'A collectible vinyl of leaf gold: the hum of the Core is engraved in its grooves, and the label bears the year the bass first made the Stone Vault tremble.'
    },
    status: { ru: 'Печать снята · экспонат открыт для осмотра', en: 'Unsealed · open for inspection' },
    presetType: 'vinyl', modelUrl: ''
  },
  {
    id: 'book-of-the-year-2026', year: '2026', ribbonStyle: 'gold',
    ribbonText: { ru: 'КНИГА ГОДА', en: 'BOOK OF THE YEAR' },
    title: { ru: 'Кубок Золотого Стержня', en: 'The Chalice of the Golden Rod' },
    subtitle: { ru: 'Номинация · Литература', en: 'Nomination · Literature' },
    desc: {
      ru: 'Кубок с шипами по ободу — напоминание о том, что у каждой частоты есть цена. Над чашей парит кристалл, в котором заперта Первая нота.',
      en: 'A chalice with thorns along the rim — a reminder that every frequency has a price. Above the cup floats a crystal in which the First Note is locked.'
    },
    status: { ru: 'Печать снята · экспонат открыт для осмотра', en: 'Unsealed · open for inspection' },
    presetType: 'chalice', modelUrl: ''
  },
  {
    id: 'universe-2027', year: '2027', ribbonStyle: 'crimson',
    ribbonText: { ru: 'ВСЕЛЕННАЯ', en: 'UNIVERSE' },
    title: { ru: 'Монолит Хронологии', en: 'The Monolith of the Chronicle' },
    subtitle: { ru: 'Номинация · Мир и лор', en: 'Nomination · World and Lore' },
    desc: {
      ru: 'Алхимический обелиск из чёрного обсидиана. Три кольца астролябии отсчитывают эпохи от Золотого Стержня до Раскола и дальше.',
      en: 'An alchemical obelisk of black obsidian. Three astrolabe rings count the epochs from the Golden Rod to the Rift and beyond.'
    },
    status: { ru: 'Печать снята · экспонат открыт для осмотра', en: 'Unsealed · open for inspection' },
    presetType: 'monolith', modelUrl: ''
  }
];

(function () {
  'use strict';

  if (window.GildspineAchievements) return;

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';
  var ROOT_ID = 'gild-achievements-root';
  var IS_MOBILE = window.innerWidth < 768 || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var CDN = {
    three: 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js',
    threeAlt: 'https://unpkg.com/three@0.149.0/build/three.min.js',
    gltf: 'https://cdn.jsdelivr.net/npm/three@0.149.0/examples/js/loaders/GLTFLoader.js',
    draco: 'https://cdn.jsdelivr.net/npm/three@0.149.0/examples/js/loaders/DRACOLoader.js',
    dracoPath: 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/'
  };
  var THREE = null;

  /* ==========================================================================
     ТЕКСТЫ И УТИЛИТЫ
     ========================================================================== */
  var TXT = {
    ru: {
      eyebrow: 'ЗАЛ НАГРАД', title: 'Музей достижений',
      lead: 'Каждая награда запечатана лентой под стеклом. Нажмите на витрину — лента развяжется, и экспонат можно будет рассмотреть со всех сторон.',
      open: 'Открыть витрину: {t}', year: 'ГОД', status: 'СТАТУС', statusDef: 'Печать снята · экспонат открыт для осмотра',
      close: 'Закрыть', light: 'Освещение', gold: 'Золотой софит', crimson: 'Багровый неон', cold: 'Холодный архив',
      auto: 'Авто-вращение', reset: 'Сбросить ракурс', hint: 'Вращайте мышью или пальцем · колесо и щипок — масштаб · двойной клик — сброс',
      nogl: '3D недоступно на этом устройстве — показано описание экспоната.', ribbonDef: 'GILDSPINE', viewer: 'Просмотр награды'
    },
    en: {
      eyebrow: 'HALL OF TROPHIES', title: 'Museum of Achievements',
      lead: 'Every award is sealed with a ribbon beneath the glass. Click a showcase — the ribbon unties, and the exhibit can be examined from every side.',
      open: 'Open the showcase: {t}', year: 'YEAR', status: 'STATUS', statusDef: 'Unsealed · open for inspection',
      close: 'Close', light: 'Lighting', gold: 'Golden Spotlight', crimson: 'Crimson Neon', cold: 'Cold Archive',
      auto: 'Auto-rotate', reset: 'Reset view', hint: 'Drag with a mouse or a finger · wheel and pinch to zoom · double-click to reset',
      nogl: '3D is unavailable on this device — the description of the exhibit is shown instead.', ribbonDef: 'GILDSPINE', viewer: 'Award viewer'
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

  function t(k, vars) {
    var s = (TXT[lang()] || TXT.ru)[k];
    if (s === undefined) s = k;
    if (vars) Object.keys(vars).forEach(function (n) { s = s.replace('{' + n + '}', vars[n]); });
    return s;
  }

  function L(o) { return o ? (o[lang()] || o.ru || o.en || '') : ''; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function smooth(a, b, x) { var k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }
  function easeIO(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cssHex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }

  function h(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  /* ==========================================================================
     ЗАГРУЗКА THREE.JS, GLTFLoader, DRACOLoader
     ========================================================================== */
  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      var s = doc.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('load ' + url)); };
      doc.head.appendChild(s);
    });
  }

  var libPromise = null;
  function ensureThree() {
    if (libPromise) return libPromise;
    libPromise = new Promise(function (resolve) {            // страница могла подключить Three.js сама — ждём недолго
      var waited = 0;
      (function poll() {
        if (window.THREE || waited > 1200) { resolve(); return; }
        waited += 100;
        window.setTimeout(poll, 100);
      })();
    }).then(function () {
      return window.THREE ? null : loadScript(CDN.three).catch(function () { return loadScript(CDN.threeAlt); });
    }).then(function () {
      if (!window.THREE) throw new Error('three');
      var jobs = [];
      if (!window.THREE.GLTFLoader) jobs.push(loadScript(CDN.gltf));
      if (!window.THREE.DRACOLoader) jobs.push(loadScript(CDN.draco));
      return Promise.all(jobs).catch(function () { /* GLB необязателен: останутся presetType */ });
    });
    return libPromise;
  }

  /* ==========================================================================
     ТЕКСТУРЫ (Canvas) И МАТЕРИАЛЫ
     ========================================================================== */
  function setSRGB(tx) {
    if ('colorSpace' in tx) tx.colorSpace = 'srgb'; else tx.encoding = THREE.sRGBEncoding;
    return tx;
  }

  function canvasTex(w, hh, draw, color) {
    var c = doc.createElement('canvas');
    c.width = w;
    c.height = hh;
    draw(c.getContext('2d'), w, hh);
    var tx = new THREE.CanvasTexture(c);
    if (color !== false) setSRGB(tx);
    tx.anisotropy = 4;
    return tx;
  }

  function diamond(g, x, y, r) {
    g.beginPath();
    g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y);
    g.closePath();
    g.fill();
  }

  function plaqueTex(text, w, hh) {
    return canvasTex(w, hh, function (g, W, H) {
      var gr = g.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, '#1a160c'); gr.addColorStop(0.5, '#0b0a07'); gr.addColorStop(1, '#1a160c');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      g.strokeStyle = '#c9a227';
      g.lineWidth = Math.max(2, H * 0.04);
      g.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 ' + Math.round(H * 0.56) + 'px Cinzel, Georgia, serif';
      g.fillStyle = 'rgba(0,0,0,.8)';
      g.fillText(text, W / 2 + 2, H / 2 + 3);
      g.fillStyle = '#e6c457';
      g.fillText(text, W / 2, H / 2 + 1);
      g.fillStyle = '#c9a227';
      diamond(g, W * 0.1, H / 2, H * 0.1);
      diamond(g, W * 0.9, H / 2, H * 0.1);
    });
  }

  var STYLES = {
    crimson: { stops: ['#4a0000', '#8b0000', '#b81414', '#8b0000', '#4a0000'], text: '#e8c660', shadow: 'rgba(0,0,0,.75)', line: '#d9b53a', metal: 0.12, sheen: 0xff8a8a, seal: 'gold' },
    gold: { stops: ['#7a5a10', '#c9a227', '#f2d878', '#c9a227', '#7a5a10'], text: '#0a0a0f', shadow: 'rgba(255,240,180,.55)', line: '#0a0a0f', metal: 0.6, sheen: 0xfff2c0, seal: 'wax' }
  };

  // атласная лента; u — вдоль петли, надпись повторяется справа и слева от печати
  function ribbonTex(style, text, len, wu, withText) {
    var S = STYLES[style] || STYLES.crimson;
    var W = withText ? 4096 : 2048;
    var H = Math.max(64, Math.round(W / len * wu));
    return canvasTex(W, H, function (g, w, hh) {
      var gr = g.createLinearGradient(0, 0, 0, hh);
      S.stops.forEach(function (c, i) { gr.addColorStop(i / (S.stops.length - 1), c); });
      g.fillStyle = gr;
      g.fillRect(0, 0, w, hh);
      g.globalAlpha = 0.06;
      g.fillStyle = '#fff';
      for (var y = 0; y < hh; y += 3) g.fillRect(0, y, w, 1);
      g.globalAlpha = 0.9;
      g.strokeStyle = S.line;
      g.lineWidth = Math.max(2, hh * 0.025);
      [hh * 0.1, hh * 0.9].forEach(function (yy) { g.beginPath(); g.moveTo(0, yy); g.lineTo(w, yy); g.stroke(); });
      g.setLineDash([hh * 0.12, hh * 0.09]);
      g.lineWidth = Math.max(1.5, hh * 0.015);
      [hh * 0.17, hh * 0.83].forEach(function (yy) { g.beginPath(); g.moveTo(0, yy); g.lineTo(w, yy); g.stroke(); });
      g.setLineDash([]);
      g.globalAlpha = 1;

      var sText = 0.8;                                      // центр надписи от центра фасада, в единицах сцены
      var uR = sText / len;
      var regionW = 0.78 / len * w;
      var step = w / (withText ? 24 : 16);
      g.fillStyle = S.line;
      for (var x = step / 2; x < w; x += step) {
        var near = withText && (Math.abs(x - uR * w) < regionW / 2 + hh * 0.4 || Math.abs(x - (1 - uR) * w) < regionW / 2 + hh * 0.4);
        if (!near) diamond(g, x, hh / 2, hh * 0.09);
      }
      if (withText) {
        var label = String(text || t('ribbonDef')).toUpperCase();
        var fs = hh * 0.5;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = '800 ' + fs + 'px "JetBrains Mono", monospace';
        while (g.measureText(label).width > regionW && fs > 8) { fs -= 2; g.font = '800 ' + fs + 'px "JetBrains Mono", monospace'; }
        [uR, 1 - uR].forEach(function (u) {
          g.fillStyle = S.shadow;
          g.fillText(label, u * w + 2, hh / 2 + 3);
          g.fillStyle = S.text;
          g.fillText(label, u * w, hh / 2 + 1);
        });
      }
    });
  }

  function tailTex(style) {
    var S = STYLES[style] || STYLES.crimson;
    return canvasTex(128, 512, function (g, w, hh) {
      var gr = g.createLinearGradient(0, 0, w, 0);
      S.stops.forEach(function (c, i) { gr.addColorStop(i / (S.stops.length - 1), c); });
      g.fillStyle = gr;
      g.fillRect(0, 0, w, hh);
      g.strokeStyle = S.line;
      g.lineWidth = 4;
      [14, w - 14].forEach(function (x) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, hh); g.stroke(); });
      g.fillStyle = S.line;
      for (var y = 60; y < hh; y += 90) diamond(g, w / 2, y, 8);
    });
  }

  function sealTex(kind) {
    return canvasTex(256, 256, function (g, w, hh) {
      var c = w / 2;
      var gr = g.createRadialGradient(c * 0.8, c * 0.8, 10, c, c, c);
      if (kind === 'wax') { gr.addColorStop(0, '#c01a1a'); gr.addColorStop(1, '#560000'); }
      else { gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(1, '#a67c1c'); }
      g.fillStyle = gr;
      g.beginPath(); g.arc(c, c, c - 2, 0, 6.283); g.fill();
      var ink = kind === 'wax' ? '#f0c850' : '#3a2800';
      g.strokeStyle = ink;
      g.lineWidth = 7;
      g.beginPath(); g.arc(c, c, c - 24, 0, 6.283); g.stroke();
      g.lineWidth = 6;
      [70, 38].forEach(function (r) {
        g.beginPath(); g.moveTo(c, c - r); g.lineTo(c + r, c); g.lineTo(c, c + r); g.lineTo(c - r, c); g.closePath(); g.stroke();
      });
      g.beginPath(); g.moveTo(c, c - 70); g.lineTo(c, c + 70); g.moveTo(c - 70, c); g.lineTo(c + 70, c); g.globalAlpha = 0.5; g.stroke(); g.globalAlpha = 1;
      g.fillStyle = ink;
      g.beginPath(); g.arc(c, c, 8, 0, 6.283); g.fill();
    });
  }

  function grooveTex() {
    return canvasTex(1024, 1024, function (g, w) {
      g.fillStyle = '#7a7a7a';
      g.fillRect(0, 0, w, w);
      var c = w / 2;
      for (var r = c * 0.36; r < c * 0.98; r += 3.2) {
        var v = 90 + Math.floor(Math.random() * 90);
        g.strokeStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        g.lineWidth = 1.3;
        g.beginPath(); g.arc(c, c, r, 0, 6.283); g.stroke();
      }
      [0.52, 0.66, 0.78, 0.9].forEach(function (k) {
        g.strokeStyle = '#2a2a2a';
        g.lineWidth = 6;
        g.beginPath(); g.arc(c, c, c * k, 0, 6.283); g.stroke();
      });
    }, false);
  }

  function arcText(g, text, cx, cy, rad, centerAngle, span) {
    var n = text.length;
    for (var i = 0; i < n; i++) {
      var a = centerAngle - span / 2 + span * (n === 1 ? 0.5 : i / (n - 1));
      g.save();
      g.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      g.rotate(a + Math.PI / 2);
      g.fillText(text.charAt(i), 0, 0);
      g.restore();
    }
  }

  function labelTex(year) {
    return canvasTex(512, 512, function (g, w) {
      var c = w / 2;
      var gr = g.createRadialGradient(c, c, 10, c, c, c);
      gr.addColorStop(0, '#5a0000'); gr.addColorStop(1, '#1a0000');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, w);
      g.strokeStyle = '#d9b53a';
      g.lineWidth = 5;
      g.beginPath(); g.arc(c, c, c - 28, 0, 6.283); g.stroke();
      g.lineWidth = 2;
      g.beginPath(); g.arc(c, c, c - 48, 0, 6.283); g.stroke();
      g.fillStyle = '#e6c457';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 46px Cinzel, Georgia, serif';
      arcText(g, 'GILDSPINE', c, c, c - 100, -Math.PI / 2, 1.9);
      g.font = '600 26px "JetBrains Mono", monospace';
      arcText(g, 'STAY GOLD · ' + year, c, c, c - 96, Math.PI / 2, 2.0);
      g.fillStyle = '#0a0a0f';
      g.beginPath(); g.arc(c, c, 14, 0, 6.283); g.fill();
    });
  }

  function runeTex() {
    var seed = 7;
    function r2() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    return canvasTex(1024, 1024, function (g, w) {
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, w);
      g.strokeStyle = '#e0b84a';
      g.fillStyle = '#e0b84a';
      for (var f = 0; f < 4; f++) {
        var cx = 128 + f * 256;
        g.lineWidth = 3;
        g.strokeRect(cx - 74, 50, 148, 924);
        g.lineWidth = 4;
        for (var i = 0; i < 14; i++) {
          var y = 100 + i * 62;
          g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, y + 38); g.stroke();
          var br = 1 + Math.floor(r2() * 3);
          for (var k = 0; k < br; k++) {
            var s = r2() < 0.5 ? -1 : 1;
            var yy = y + r2() * 30;
            g.beginPath(); g.moveTo(cx, yy); g.lineTo(cx + s * (14 + r2() * 16), yy + (r2() - 0.5) * 30); g.stroke();
          }
        }
        diamond(g, cx, 78, 9);
        diamond(g, cx, 946, 9);
      }
    });
  }

  function glowTex() {
    return canvasTex(128, 128, function (g, w) {
      var gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, w);
    });
  }

  function streakTex() {
    return canvasTex(256, 256, function (g, w) {
      g.translate(w / 2, w / 2);
      g.rotate(-0.45);
      var gr = g.createLinearGradient(-45, 0, 45, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(-45, -300, 90, 600);
    });
  }

  function coneTex() {
    return canvasTex(64, 256, function (g, w, hh) {
      var gr = g.createLinearGradient(0, 0, 0, hh);
      gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.55, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, hh);
    });
  }

  function shadowTex() {
    return canvasTex(128, 128, function (g, w) {
      var gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(0.5, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, w);
    });
  }

  function backdropTex(color) {
    return canvasTex(512, 320, function (g, w, hh) {
      g.fillStyle = '#050507';
      g.fillRect(0, 0, w, hh);
      var gr = g.createRadialGradient(w / 2, hh * 0.55, 0, w / 2, hh * 0.55, w * 0.62);
      gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(5,5,7,0)');
      g.globalAlpha = 0.5;
      g.fillStyle = gr;
      g.fillRect(0, 0, w, hh);
    });
  }

  function makeMats() {
    var transmit = !IS_MOBILE;
    var gold = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 1, roughness: 0.24, envMapIntensity: 1.3 });
    var goldDS = gold.clone();
    goldDS.side = THREE.DoubleSide;
    return {
      transmit: transmit,
      gold: gold,
      goldDS: goldDS,
      goldBright: new THREE.MeshStandardMaterial({ color: 0xFFD34D, metalness: 1, roughness: 0.16, envMapIntensity: 1.4 }),
      goldDeep: new THREE.MeshStandardMaterial({ color: 0xA67C1C, metalness: 1, roughness: 0.38, envMapIntensity: 1.1 }),
      black: new THREE.MeshStandardMaterial({ color: 0x07070a, metalness: 0.65, roughness: 0.32, envMapIntensity: 1.1 }),
      obsidian: new THREE.MeshPhysicalMaterial({ color: 0x040406, metalness: 0.2, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xe9edf2, metalness: 1, roughness: 0.06, envMapIntensity: 1.4 }),
      crystal: new THREE.MeshPhysicalMaterial({
        color: 0xffe7a6, metalness: 0, roughness: 0.04, transmission: transmit ? 0.92 : 0, thickness: 0.5, ior: 2.1,
        transparent: !transmit, opacity: transmit ? 1 : 0.8, emissive: 0x4a3000, emissiveIntensity: 0.7, envMapIntensity: 2, clearcoat: 1
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0xffffff, metalness: 0, roughness: 0.03, transmission: transmit ? 0.97 : 0, thickness: 0.35, ior: 1.45,
        transparent: true, opacity: transmit ? 1 : 0.2, envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false
      })
    };
  }

  function disposeMat(m) {
    if (!m) return;
    Object.keys(m).forEach(function (k) { var v = m[k]; if (v && v.isTexture) v.dispose(); });
    m.dispose();
  }

  function disposeTree(root) {
    root.traverse(function (o) {
      if (o.userData && o.userData.keep) return;
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(disposeMat);
    });
  }

  /* ==========================================================================
     ОКРУЖЕНИЕ (PMREM): процедурные студийные софтбоксы
     ========================================================================== */
  var ENV = {
    gold: { bg: 0x0a0806, panels: [
      { x: 5, y: 6, z: 6, w: 7, h: 5, c: 0xffdf9e, i: 9 }, { x: -7, y: 3, z: -5, w: 3, h: 9, c: 0xfff2c8, i: 7 },
      { x: 0, y: 10, z: 0, w: 6, h: 6, c: 0xffe7b0, i: 3.5 }, { x: -6, y: -1, z: 5, w: 5, h: 3, c: 0x7a4a10, i: 1.6 }, { x: 0, y: -8, z: 2, w: 10, h: 4, c: 0x3a1e08, i: 1.2 }] },
    crimson: { bg: 0x060103, panels: [
      { x: 6, y: 2, z: 4, w: 1.4, h: 10, c: 0xff1a2a, i: 11 }, { x: -6, y: 3, z: 3, w: 1.4, h: 10, c: 0xc01578, i: 8 },
      { x: 0, y: 9, z: 1, w: 6, h: 5, c: 0x8a0014, i: 5 }, { x: 1, y: 4, z: -8, w: 8, h: 1, c: 0xffd9d9, i: 7 }, { x: 0, y: -8, z: 3, w: 10, h: 4, c: 0x3a0008, i: 1.5 }] },
    cold: { bg: 0x04060a, panels: [
      { x: 4, y: 7, z: 6, w: 9, h: 5, c: 0xdbe9ff, i: 8 }, { x: -7, y: 2, z: -4, w: 3, h: 9, c: 0xaecbff, i: 6 },
      { x: 0, y: 10, z: -1, w: 7, h: 7, c: 0xeaf2ff, i: 3.5 }, { x: 7, y: 0, z: -2, w: 2, h: 8, c: 0xffffff, i: 4 }, { x: 0, y: -8, z: 2, w: 10, h: 4, c: 0x53606e, i: 1.4 }] }
  };

  function makeEnv(renderer, mode) {
    var cfg = ENV[mode] || ENV.gold;
    var sc = new THREE.Scene();
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(30, 16, 8), new THREE.MeshBasicMaterial({ color: cfg.bg, side: THREE.BackSide })));
    cfg.panels.forEach(function (p) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.c).multiplyScalar(p.i), side: THREE.DoubleSide }));
      m.position.set(p.x, p.y, p.z);
      m.lookAt(0, 0, 0);
      sc.add(m);
    });
    var pm = new THREE.PMREMGenerator(renderer);
    var rt = pm.fromScene(sc, 0.02);
    pm.dispose();
    disposeTree(sc);
    return rt;
  }

  function setupRenderer(r) {
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    if (!('outputColorSpace' in r)) r.outputEncoding = THREE.sRGBEncoding;
  }

  /* ==========================================================================
     ЭКСПОНАТЫ: кубок, винил, монолит (+ пользовательская модель .glb)
     ========================================================================== */
  var UP = null;
  function addThorn(parent, mat, geo, base, dir, len) {
    var m = new THREE.Mesh(geo, mat);
    m.quaternion.setFromUnitVectors(UP, dir);
    m.position.copy(base).addScaledVector(dir, len / 2);
    parent.add(m);
  }

  function buildChalice(M) {
    var g = new THREE.Group();
    var p = new THREE.Group();
    p.position.y = -1.55;
    g.add(p);
    var raw = [[0, 0], [0.6, 0], [0.68, 0.03], [0.66, 0.09], [0.5, 0.15], [0.32, 0.24], [0.17, 0.36], [0.115, 0.52], [0.1, 0.72], [0.125, 0.9], [0.23, 0.99],
      [0.26, 1.07], [0.2, 1.15], [0.12, 1.23], [0.2, 1.33], [0.4, 1.46], [0.58, 1.66], [0.68, 1.9], [0.7, 2.1], [0.665, 2.12], [0.63, 2.08], [0.6, 1.88],
      [0.48, 1.66], [0.3, 1.5], [0, 1.44]].map(function (q) { return new THREE.Vector2(q[0], q[1]); });
    var prof = new THREE.SplineCurve(raw).getPoints(170).map(function (v) { return new THREE.Vector2(Math.max(0, v.x), v.y); });
    p.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 72), M.goldDS));

    var coneRim = new THREE.ConeGeometry(0.04, 0.3, 10);
    var coneStem = new THREE.ConeGeometry(0.032, 0.22, 8);
    var coneBase = new THREE.ConeGeometry(0.05, 0.2, 8);
    var i, a, d, b;
    for (i = 0; i < 14; i++) {
      a = i / 14 * Math.PI * 2;
      d = new THREE.Vector3(Math.cos(a) * 0.32, 1, Math.sin(a) * 0.32).normalize();
      b = new THREE.Vector3(Math.cos(a) * 0.69, 2.1, Math.sin(a) * 0.69);
      addThorn(p, M.goldBright, coneRim, b, d, 0.3);
    }
    for (i = 0; i < 9; i++) {
      a = i * 2.4;
      d = new THREE.Vector3(Math.cos(a), -0.3, Math.sin(a)).normalize();
      b = new THREE.Vector3(Math.cos(a) * 0.11, 0.42 + i * 0.09, Math.sin(a) * 0.11);
      addThorn(p, M.gold, coneStem, b, d, 0.22);
    }
    for (i = 0; i < 10; i++) {
      a = i / 10 * Math.PI * 2 + 0.3;
      d = new THREE.Vector3(Math.cos(a), 0.55, Math.sin(a)).normalize();
      b = new THREE.Vector3(Math.cos(a) * 0.6, 0.07, Math.sin(a) * 0.6);
      addThorn(p, M.gold, coneBase, b, d, 0.2);
    }
    var crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.crystal);
    crystal.scale.set(1, 1.7, 1);
    crystal.position.y = 2.85;
    p.add(crystal);
    var r1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.008, 8, 96), M.goldBright);
    r1.rotation.x = 1.25;
    var r2 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.006, 8, 96), M.goldBright);
    r2.rotation.set(0.55, 0.4, 0);
    p.add(r1);
    p.add(r2);
    return {
      group: g, size: { w: 1.5, h: 3.1 },
      update: function (dt, tm) {
        crystal.rotation.y += dt * 0.9;
        crystal.position.y = 2.85 + Math.sin(tm * 1.5) * 0.05;
        r1.position.y = r2.position.y = crystal.position.y;
        r1.rotation.z += dt * 0.6;
        r2.rotation.z -= dt * 0.4;
      }
    };
  }

  function buildVinyl(M, year) {
    var g = new THREE.Group();
    var p = new THREE.Group();
    p.position.y = -1.2;
    g.add(p);
    var base = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.8), M.black);
    base.position.y = 0.05;
    p.add(base);
    var trim = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.022, 0.84), M.gold);
    trim.position.y = 0.105;
    p.add(trim);
    var plate = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.075), new THREE.MeshStandardMaterial({ map: plaqueTex(year + ' · GILDSPINE · 1/1', 1024, 70), metalness: 0.5, roughness: 0.4 }));
    plate.position.set(0, 0.05, 0.401);
    p.add(plate);
    [-1, 1].forEach(function (s) {
      var hd = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.14), M.goldDeep);
      hd.position.set(s * 0.56, 0.23, 0);
      hd.rotation.z = -s * 0.55;
      p.add(hd);
    });
    var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 8), M.black);
    leg.position.set(0, 0.62, -0.24);
    leg.rotation.x = 0.216;
    p.add(leg);

    var tilt = new THREE.Group();
    tilt.position.set(0, 1.2, 0);
    tilt.rotation.x = -0.1;
    p.add(tilt);
    var pivot = new THREE.Group();
    pivot.rotation.x = Math.PI / 2;
    tilt.add(pivot);
    var spin = new THREE.Group();
    pivot.add(spin);

    var gt = grooveTex();
    var capMat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, metalness: 1, roughness: 0.34, roughnessMap: gt, bumpMap: gt, bumpScale: 1.4, envMapIntensity: 1.35 });
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.026, 128, 1, false), [M.gold, capMat, capMat]));
    var lt = labelTex(year);
    var lm = new THREE.MeshStandardMaterial({ map: lt, metalness: 0.3, roughness: 0.5 });
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 64), [M.black, lm, lm]));
    var rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 10, 128), M.goldBright);
    rim.rotation.x = Math.PI / 2;
    spin.add(rim);
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.07, 16), M.chrome));
    return { group: g, size: { w: 2.0, h: 2.4 }, update: function (dt) { spin.rotation.y += dt * 0.8; } };
  }

  function buildMonolith(M) {
    var g = new THREE.Group();
    var p = new THREE.Group();
    p.position.y = -1.52;
    g.add(p);
    function box(w, hh, d, mat, y) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); m.position.y = y; p.add(m); }
    box(1.5, 0.16, 1.5, M.black, 0.08);
    box(1.54, 0.02, 1.54, M.gold, 0.17);
    box(1.15, 0.14, 1.15, M.goldDeep, 0.24);
    var obMat = M.obsidian.clone();
    obMat.emissive = new THREE.Color(0xC9A227);
    obMat.emissiveMap = runeTex();
    obMat.emissiveIntensity = 0.9;
    var ob = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.5, 2.2, 4, 1), obMat);
    ob.rotation.y = Math.PI / 4;
    ob.position.y = 0.31 + 1.1;
    p.add(ob);
    var top = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.52, 4), M.goldBright);
    top.rotation.y = Math.PI / 4;
    top.position.y = 0.31 + 2.2 + 0.26;
    p.add(top);
    [0.55, 1.3, 2.0].forEach(function (hy) {
      var r = 0.5 - 0.24 * (hy / 2.2) + 0.025;
      var band = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 4, 1), M.gold);
      band.rotation.y = Math.PI / 4;
      band.position.y = 0.31 + hy;
      p.add(band);
    });

    var astro = new THREE.Group();
    astro.position.y = 0.31 + 1.3;
    p.add(astro);
    var tickGeo = new THREE.BoxGeometry(0.08, 0.012, 0.02);
    var orbGeo = new THREE.SphereGeometry(0.045, 16, 12);
    var rings = [];
    [[0.95, M.gold, 0.3, 0, 0.35], [1.22, M.chrome, 0.9, 0.5, -0.28], [1.46, M.goldBright, -0.6, 1.1, 0.2]].forEach(function (c) {
      var prec = new THREE.Group();
      var tl = new THREE.Group();
      tl.rotation.set(c[2], 0, c[3]);
      var sp = new THREE.Group();
      prec.add(tl);
      tl.add(sp);
      sp.add(new THREE.Mesh(new THREE.TorusGeometry(c[0], 0.016, 12, 160), c[1]));
      var ticks = new THREE.InstancedMesh(tickGeo, c[1], 36);
      var o = new THREE.Object3D();
      for (var i = 0; i < 36; i++) {
        var a = i / 36 * Math.PI * 2;
        o.position.set(Math.cos(a) * c[0], Math.sin(a) * c[0], 0);
        o.rotation.set(0, 0, a);
        o.updateMatrix();
        ticks.setMatrixAt(i, o.matrix);
      }
      ticks.instanceMatrix.needsUpdate = true;
      sp.add(ticks);
      var orb = new THREE.Mesh(orbGeo, M.goldBright);
      orb.position.set(c[0], 0, 0);
      sp.add(orb);
      astro.add(prec);
      rings.push({ prec: prec, sp: sp, speed: c[4] });
    });
    return {
      group: g, size: { w: 3.0, h: 3.03 },
      update: function (dt) { rings.forEach(function (r) { r.prec.rotation.y += dt * r.speed * 0.8; r.sp.rotation.z += dt * r.speed * 1.6; }); }
    };
  }

  var glbCache = {};
  function loadGLB(url) {
    if (glbCache[url]) return glbCache[url];
    glbCache[url] = new Promise(function (resolve, reject) {
      if (!THREE.GLTFLoader) { reject(new Error('no loader')); return; }
      var loader = new THREE.GLTFLoader();
      if (THREE.DRACOLoader) {
        var d = new THREE.DRACOLoader();
        d.setDecoderPath(CDN.dracoPath);
        loader.setDRACOLoader(d);
      }
      loader.load(url, function (gltf) { resolve(gltf.scene); }, undefined, reject);
    });
    return glbCache[url];
  }

  function buildGLB(scene) {
    var root = scene.clone(true);
    root.traverse(function (o) { o.userData.keep = true; });       // геометрии и материалы общие — не освобождаем
    var box = new THREE.Box3().setFromObject(root);
    var size = box.getSize(new THREE.Vector3());
    var c = box.getCenter(new THREE.Vector3());
    var s = 3 / Math.max(size.x, size.y, size.z, 0.001);
    root.position.sub(c);
    var g = new THREE.Group();
    g.add(root);
    var wrap = new THREE.Group();
    g.scale.setScalar(s);
    wrap.add(g);
    return { group: wrap, size: { w: size.x * s, h: size.y * s }, update: function () {} };
  }

  function makeExhibit(cfg, M) {
    function preset() {
      return cfg.presetType === 'vinyl' ? buildVinyl(M, cfg.year) : (cfg.presetType === 'monolith' ? buildMonolith(M) : buildChalice(M));
    }
    if (cfg.modelUrl) return loadGLB(cfg.modelUrl).then(buildGLB).catch(preset);
    return Promise.resolve(preset());
  }

  /* ==========================================================================
     ЛЕНТА: петли, полосы, печать
     ========================================================================== */
  function roundedLoop(A, B, r, seg) {
    var P = [];
    var d = Math.PI / 180;
    function add(a, b, na, nb) { P.push({ a: a, b: b, na: na, nb: nb, s: 0 }); }
    function line(x0, y0, x1, y1, nx, ny, n) { for (var i = 0; i < n; i++) { var f = i / n; add(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, nx, ny); } }
    function arc(cx, cy, a0, a1, n) { for (var i = 0; i < n; i++) { var th = a0 + (a1 - a0) * i / n; add(cx + r * Math.cos(th), cy + r * Math.sin(th), Math.cos(th), Math.sin(th)); } }
    line(0, B, A - r, B, 0, 1, 4);
    arc(A - r, B - r, 90 * d, 0, seg);
    line(A, B - r, A, -B + r, 1, 0, 4);
    arc(A - r, -B + r, 0, -90 * d, seg);
    line(A - r, -B, -A + r, -B, 0, -1, 4);
    arc(-A + r, -B + r, -90 * d, -180 * d, seg);
    line(-A, -B + r, -A, B - r, -1, 0, 4);
    arc(-A + r, B - r, 180 * d, 90 * d, seg);
    line(-A + r, B, 0, B, 0, 1, 4);
    add(0, B, 0, 1);
    var len = 0;
    for (var i = 1; i < P.length; i++) { len += Math.hypot(P[i].a - P[i - 1].a, P[i].b - P[i - 1].b); P[i].s = len; }
    return { pts: P, len: len };
  }

  // объёмная лента: внешняя и внутренняя поверхности + боковые грани
  function bandGeo(loop, to3, wdir, width, th) {
    var P = loop.pts;
    var n = P.length;
    var pos = [];
    var uv = [];
    var idx = [];
    var hw = width / 2;
    var i;
    var offs = [[-hw, th], [hw, th], [-hw, 0], [hw, 0]];
    for (i = 0; i < n; i++) {
      var q = to3(P[i]);
      var u = P[i].s / loop.len;
      for (var k = 0; k < 4; k++) {
        pos.push(q.p.x + q.n.x * offs[k][1] + wdir.x * offs[k][0], q.p.y + q.n.y * offs[k][1] + wdir.y * offs[k][0], q.p.z + q.n.z * offs[k][1] + wdir.z * offs[k][0]);
        uv.push(u, k % 2);
      }
    }
    for (i = 0; i < n - 1; i++) {
      var a = i * 4;
      var b = a + 4;
      idx.push(a, b, a + 1, a + 1, b, b + 1, a + 2, a + 3, b + 2, a + 3, b + 3, b + 2, a, a + 2, b, b, a + 2, b + 2, a + 1, b + 1, a + 3, a + 3, b + 1, b + 3);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  /* ==========================================================================
     ВИТРИНА: сцена одной награды (закрытое состояние + распаковка)
     ========================================================================== */
  var BOX = { w: 2.7, h: 2.9, d: 2.2 };
  var Y_BASE = 0.725;
  var BELT_Y = -1.0;
  var SC = null;                 // общий движок витрин
  var cards = [];                // DOM-карточки
  var pending = -1;
  var noGL = false;

  function satin(style, map) {
    var S = STYLES[style];
    return new THREE.MeshPhysicalMaterial({
      map: map, roughness: 0.4, metalness: S.metal, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(S.sheen),
      side: THREE.DoubleSide, transparent: true, envMapIntensity: 1.0
    });
  }

  function buildCase(cfg, idx) {
    var M = SC.M;
    var style = cfg.ribbonStyle === 'gold' ? 'gold' : 'crimson';
    var sc = new THREE.Scene();
    sc.background = new THREE.Color(0x07070b);
    sc.environment = SC.env.texture;
    var c = { cfg: cfg, idx: idx, scene: sc, u: 0, hover: 0, hoverT: 0, vis: false, time: rnd(0, 10), anim: null, burstDone: false, sparkAge: 9, style: style };
    var root = new THREE.Group();
    sc.add(root);
    c.root = root;

    function box(w, hh, d, mat, y) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat); m.position.y = y; root.add(m); }
    box(3.5, 0.28, 2.9, M.black, 0.14);
    box(3.56, 0.035, 2.96, M.gold, 0.2975);
    box(3.1, 0.22, 2.5, M.black, 0.425);
    box(3.16, 0.03, 2.56, M.gold, 0.55);
    box(2.9, 0.16, 2.3, M.black, 0.645);
    var pl = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.2), new THREE.MeshStandardMaterial({ map: plaqueTex(cfg.year, 1024, 100), metalness: 0.5, roughness: 0.4 }));
    pl.position.set(0, 0.14, 1.4505);
    root.add(pl);

    // стеклянный колпак с золотым каркасом
    var capY = Y_BASE + BOX.h / 2;
    c.capY = capY;
    var cap = new THREE.Group();
    cap.position.y = capY;
    root.add(cap);
    c.cap = cap;
    c.glass = M.glass.clone();
    c.glassOp = c.glass.opacity;
    c.glassTr = c.glass.transmission;
    c.glassMesh = new THREE.Mesh(new THREE.BoxGeometry(BOX.w, BOX.h, BOX.d), c.glass);
    cap.add(c.glassMesh);
    c.frameMat = M.gold.clone();
    c.frameMat.transparent = true;
    var tk = 0.05;
    var hx = BOX.w / 2;
    var hy = BOX.h / 2;
    var hz = BOX.d / 2;
    var gv = new THREE.BoxGeometry(tk, BOX.h + tk, tk);
    var gx = new THREE.BoxGeometry(BOX.w + tk, tk, tk);
    var gz = new THREE.BoxGeometry(tk, tk, BOX.d + tk);
    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sz) {
        var v = new THREE.Mesh(gv, c.frameMat); v.position.set(sx * hx, 0, sz * hz); cap.add(v);
      });
    });
    [-1, 1].forEach(function (sy) {
      [-1, 1].forEach(function (sz) {
        var bx = new THREE.Mesh(gx, c.frameMat); bx.position.set(0, sy * hy, sz * hz); cap.add(bx);
        var bz = new THREE.Mesh(gz, c.frameMat); bz.position.set(sz * hx, sy * hy, 0); cap.add(bz);
      });
    });
    var lid = new THREE.Mesh(new THREE.BoxGeometry(BOX.w + 0.12, 0.07, BOX.d + 0.12), c.frameMat);
    lid.position.y = hy + 0.035;
    cap.add(lid);
    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), c.frameMat);
    knob.position.y = hy + 0.11;
    cap.add(knob);

    // луч софита
    c.spot = new THREE.SpotLight(0xFFE299, 1.6, 0, 0.5, 0.7, 1);
    c.spot.position.set(0, 7.6, 2.8);
    c.spot.target.position.set(0, 2.2, 0);
    sc.add(c.spot);
    sc.add(c.spot.target);
    var rim = new THREE.DirectionalLight(0xFFF0C2, 0.7);
    rim.position.set(-4, 4, -5);
    sc.add(rim);
    sc.add(new THREE.AmbientLight(0x1a1208, 0.5));
    c.cone = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 2.1, 6.6, 40, 1, true),
      new THREE.MeshBasicMaterial({ map: SC.tex.cone, color: 0xffe2a0, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    c.cone.position.y = 4.0;
    root.add(c.cone);

    // блик по стеклу
    c.glint = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.1), new THREE.MeshBasicMaterial({ map: SC.tex.streak, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    c.glint.position.z = hz + 0.012;
    cap.add(c.glint);

    // лента: пояс с надписью + вертикальная полоса, печать, хвосты
    var rib = new THREE.Group();
    rib.position.y = capY;
    root.add(rib);
    c.rib = rib;
    var beltLoop = roundedLoop(BOX.w / 2 + 0.055, BOX.d / 2 + 0.055, 0.07, 8);
    var vLoop = roundedLoop(BOX.d / 2 + 0.075, BOX.h / 2 + 0.075, 0.07, 8);
    c.beltLen = beltLoop.len;
    c.beltMat = satin(style, ribbonTex(style, L(cfg.ribbonText), beltLoop.len, 0.4, true));
    c.vMat = satin(style, ribbonTex(style, '', vLoop.len, 0.22, false));
    c.beltMesh = new THREE.Mesh(bandGeo(beltLoop, function (q) {
      return { p: new THREE.Vector3(q.a, BELT_Y, q.b), n: new THREE.Vector3(q.na, 0, q.nb) };
    }, new THREE.Vector3(0, 1, 0), 0.4, 0.012), c.beltMat);
    c.vMesh = new THREE.Mesh(bandGeo(vLoop, function (q) {
      return { p: new THREE.Vector3(0, q.b, q.a), n: new THREE.Vector3(0, q.nb, q.na) };
    }, new THREE.Vector3(1, 0, 0), 0.22, 0.012), c.vMat);
    rib.add(c.beltMesh);
    rib.add(c.vMesh);

    var sealKind = STYLES[style].seal;
    c.seal = new THREE.Group();
    c.seal.position.set(0, BELT_Y, BOX.d / 2 + 0.115);
    var st = sealTex(sealKind);
    var sealFace = sealKind === 'wax'
      ? new THREE.MeshPhysicalMaterial({ map: st, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25 })
      : new THREE.MeshStandardMaterial({ map: st, metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 });
    var sealSide = sealKind === 'wax' ? new THREE.MeshPhysicalMaterial({ color: 0x6a0808, roughness: 0.4 }) : M.goldDeep;
    var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 48), [sealSide, sealFace, sealSide]);
    disc.rotation.x = Math.PI / 2;
    c.seal.add(disc);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.03, 12, 48), sealKind === 'wax' ? sealSide : M.goldBright);
    ring.position.z = 0.03;
    c.seal.add(ring);
    rib.add(c.seal);

    c.tails = [];
    var tMap = tailTex(style);
    [-1, 1].forEach(function (s) {
      var mat = satin(style, tMap);
      var geo = new THREE.PlaneGeometry(0.17, 0.62, 1, 8);
      var ps = geo.attributes.position;
      for (var i = 0; i < ps.count; i++) ps.setZ(i, Math.sin((ps.getY(i) + 0.31) / 0.62 * Math.PI) * 0.05);
      geo.translate(0, -0.31, 0);
      geo.computeVertexNormals();
      var tg = new THREE.Group();
      tg.position.set(s * 0.05, BELT_Y - 0.2, BOX.d / 2 + 0.105);
      tg.add(new THREE.Mesh(geo, mat));
      rib.add(tg);
      c.tails.push({ group: tg, mat: mat, y0: tg.position.y, s: s });
    });

    c.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: SC.tex.glow, color: 0xffe08a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
    c.flash.position.set(0, BELT_Y, BOX.d / 2 + 0.3);
    rib.add(c.flash);

    c.sN = 28;
    c.sPos = new Float32Array(c.sN * 3);
    c.sVel = new Float32Array(c.sN * 3);
    var sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(c.sPos, 3));
    c.sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.09, map: SC.tex.glow, color: 0xffd75a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    c.sparks.frustumCulled = false;
    rib.add(c.sparks);

    // экспонат (для .glb — асинхронно)
    c.exhY = capY - 0.05;
    makeExhibit(cfg, M).then(function (ex) {
      c.exh = ex;
      var s = Math.min(2.25 / ex.size.h, 2.1 / ex.size.w, 1.15);
      ex.group.scale.setScalar(s);
      ex.group.position.y = c.exhY;
      root.add(ex.group);
    });
    return c;
  }

  function startSparks(c) {
    for (var i = 0; i < c.sN; i++) {
      c.sPos[i * 3] = rnd(-0.1, 0.1); c.sPos[i * 3 + 1] = BELT_Y + rnd(-0.1, 0.1); c.sPos[i * 3 + 2] = BOX.d / 2 + 0.25;
      c.sVel[i * 3] = rnd(-1.8, 1.8); c.sVel[i * 3 + 1] = rnd(-0.5, 2.0); c.sVel[i * 3 + 2] = rnd(0.2, 2.4);
    }
    c.sparkAge = 0;
  }

  function applyUnwrap(c, u, tm, hv) {
    var pA = smooth(0, 0.5, u);
    var pB = smooth(0.38, 1, u);
    var fB = 1 - smooth(0.12, 0.5, u);
    var fV = 1 - smooth(0.2, 0.55, u);
    c.beltMesh.visible = fB > 0.01;
    c.beltMat.opacity = fB;
    c.beltMesh.scale.set(1 + pA * 0.6, 1, 1 + pA * 0.6);
    c.beltMesh.rotation.y = pA * 0.35;
    c.beltMesh.position.y = -pA * 0.25;
    c.vMesh.visible = fV > 0.01;
    c.vMat.opacity = fV;
    c.vMesh.scale.set(1, 1 + pA * 0.25, 1 + pA * 0.55);
    c.vMesh.position.y = pA * 0.4;

    var vib = hv * Math.sin(tm * 55) * 0.0035;              // лента дрожит от натяжения при наведении
    c.rib.position.x = vib;
    c.rib.rotation.z = vib * 0.6;

    var sealK = 1 - smooth(0.03, 0.2, u);
    c.seal.visible = sealK > 0.01;
    c.seal.scale.setScalar((1 + Math.sin(Math.min(u / 0.2, 1) * Math.PI) * 0.35 + hv * 0.04) * sealK);
    var fl = Math.sin(clamp(u / 0.3, 0, 1) * Math.PI);
    c.flash.material.opacity = fl * 0.95;
    c.flash.scale.setScalar(0.6 + fl * 2.2);
    c.tails.forEach(function (tl) {
      var op = 1 - smooth(0.04, 0.35, u);
      tl.mat.opacity = op;
      tl.group.visible = op > 0.01;
      tl.group.rotation.z = tl.s * (0.2 + pA * 1.1);
      tl.group.position.y = tl.y0 - pA * 0.5;
    });

    c.cap.position.y = c.capY + pB * 2.6;
    var ge = 1 - smooth(0.55, 0.95, u);
    c.glass.opacity = ge * c.glassOp;
    c.glass.transmission = c.glassTr * ge;
    c.glassMesh.visible = ge > 0.02;
    c.frameMat.opacity = 1 - smooth(0.7, 1, u);
    c.cap.visible = c.frameMat.opacity > 0.01;
    c.rib.position.y = c.capY;

    if (u > 0.02 && !c.burstDone) { c.burstDone = true; startSparks(c); }
    if (u < 0.02) c.burstDone = false;
  }

  function updateCase(c, dt, now) {
    c.time += dt;
    var tm = c.time;
    if (c.anim) {
      var k = clamp((now - c.anim.t0) / c.anim.dur, 0, 1);
      c.u = c.anim.from + (c.anim.to - c.anim.from) * easeIO(k);
      if (k >= 1) { var cb = c.anim.done; c.anim = null; if (cb) cb(); }
    }
    c.hover += (c.hoverT - c.hover) * (1 - Math.exp(-dt * 7));
    var u = c.u;
    var hv = c.hover * (1 - smooth(0, 0.15, u));
    c.root.rotation.y = Math.sin(tm * 0.35) * 0.07 + hv * 0.06;
    if (c.exh) {
      c.exh.group.rotation.y += dt * (RM ? 0.1 : 0.38 + 0.2 * u);
      c.exh.group.position.y = c.exhY + Math.sin(tm * 1.3) * 0.05;
      c.exh.update(dt, tm);
    }
    c.spot.intensity = 1.5 + hv * 1.4 + u * 0.6;
    c.cone.material.opacity = 0.07 + hv * 0.12 + u * 0.05;
    c.glint.material.opacity = hv * 0.5 * (0.6 + 0.4 * Math.sin(tm * 3));
    c.glint.position.x = -1.8 + ((tm * 0.7) % 1) * 3.6;
    applyUnwrap(c, u, tm, hv);
    if (c.sparkAge < 1.3) {
      c.sparkAge += dt;
      for (var i = 0; i < c.sN; i++) {
        c.sVel[i * 3 + 1] -= 2.2 * dt;
        c.sPos[i * 3] += c.sVel[i * 3] * dt; c.sPos[i * 3 + 1] += c.sVel[i * 3 + 1] * dt; c.sPos[i * 3 + 2] += c.sVel[i * 3 + 2] * dt;
      }
      c.sparks.geometry.attributes.position.needsUpdate = true;
      c.sparks.material.opacity = clamp(1 - c.sparkAge / 1.3, 0, 1);
    } else c.sparks.material.opacity = 0;
  }

  function renderCase(c) {
    var cv = c.canvas;
    var w = cv.width;
    var hh = cv.height;
    if (!w || !hh) return;
    var r = SC.renderer;
    if (r.domElement.width !== w || r.domElement.height !== hh) r.setSize(w, hh, false);
    var asp = w / hh;
    if (Math.abs(SC.camera.aspect - asp) > 0.001) { SC.camera.aspect = asp; SC.camera.updateProjectionMatrix(); }
    r.render(c.scene, SC.camera);
    c.ctx.drawImage(r.domElement, 0, 0);
  }

  function scLoop(now) {
    SC.raf = window.requestAnimationFrame(scLoop);
    if (IS_MOBILE && now - SC.last < 30) return;              // на телефонах — не чаще ~33 к/с
    var dt = Math.min((now - SC.last) / 1000, 0.05);
    SC.last = now;
    SC.cases.forEach(function (c) {
      if (!c.canvas || (!c.vis && !c.anim)) return;
      updateCase(c, dt, now);
      renderCase(c);
    });
  }

  function scRun() {
    if (!SC || SC.raf || SC.paused) return;
    SC.last = performance.now();
    SC.raf = window.requestAnimationFrame(scLoop);
  }

  function scStop() {
    if (SC && SC.raf) { window.cancelAnimationFrame(SC.raf); SC.raf = 0; }
  }

  function sizeCards() {
    var dpr = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2);
    cards.forEach(function (cd) {
      var cw = cd.view.clientWidth;
      var ch = cd.view.clientHeight;
      if (!cw || !ch) return;
      cd.canvas.width = Math.round(cw * dpr);
      cd.canvas.height = Math.round(ch * dpr);
    });
  }

  function startShowcase() {
    return ensureThree().then(function () {
      THREE = window.THREE;
      UP = new THREE.Vector3(0, 1, 0);
      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      } catch (e) { throw e; }
      renderer.setPixelRatio(1);
      setupRenderer(renderer);
      var camera = new THREE.PerspectiveCamera(32, 0.8, 0.1, 60);
      camera.position.set(0, 2.55, 10.4);
      camera.lookAt(0, 2.1, 0);
      SC = {
        renderer: renderer, camera: camera, M: makeMats(), env: makeEnv(renderer, 'gold'), cases: [], raf: 0, last: 0, paused: false, busy: false,
        tex: { cone: coneTex(), streak: streakTex(), glow: glowTex() }
      };
      sizeCards();
      cards.forEach(function (cd, i) {
        var c = buildCase(TROPHIES[i], i);
        c.canvas = cd.canvas;
        c.ctx = cd.canvas.getContext('2d');
        cd.btn.addEventListener('pointerenter', function () { c.hoverT = 1; });
        cd.btn.addEventListener('pointerleave', function () { c.hoverT = 0; });
        cd.btn.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') c.hoverT = 1; });
        cd.btn.addEventListener('pointercancel', function () { c.hoverT = 0; });
        if (typeof window.IntersectionObserver === 'function') {
          new window.IntersectionObserver(function (en) { c.vis = en[0].isIntersecting; }, { threshold: 0 }).observe(cd.canvas);
        } else c.vis = true;
        SC.cases.push(c);
        cd.btn.classList.add('is-ready');
      });
      scRun();
      if (pending >= 0) { var p = pending; pending = -1; openCase(p); }
    });
  }

  function openCase(i) {
    if (noGL || !SC) { if (noGL) openViewer(i); else pending = i; return; }
    if (SC.busy) return;
    SC.busy = true;
    var c = SC.cases[i];
    c.hoverT = 0;
    c.anim = { from: c.u, to: 1, t0: performance.now(), dur: 700, done: function () { openViewer(i); } };
    scRun();
  }

  function onViewerClosed(i) {
    if (!SC) return;
    SC.paused = false;
    scRun();
    var c = SC.cases[i];
    // витрина плавно «запечатывается»: колпак опускается, лента завязывается
    c.anim = { from: c.u, to: 0, t0: performance.now() + 220, dur: 950, done: function () { SC.busy = false; } };
  }

  /* ==========================================================================
     ПРОСМОТРЩИК (Lightbox)
     ========================================================================== */
  var MODES = {
    gold: { bg: 0x08070a, key: 0xFFE299, keyI: 2.4, rim: 0xFFF0C2, rimI: 1.6, fill: 0x2a1c08, fillI: 0.25, glow: 'rgba(201,162,39,1)', exp: 1.05 },
    crimson: { bg: 0x070204, key: 0xff3b4a, keyI: 2.0, rim: 0xff1e5a, rimI: 1.8, fill: 0x2a0408, fillI: 0.3, glow: 'rgba(139,0,0,1)', exp: 1.1 },
    cold: { bg: 0x05070b, key: 0xdce9ff, keyI: 2.3, rim: 0xaecbff, rimI: 1.5, fill: 0x0a1018, fillI: 0.3, glow: 'rgba(106,127,153,1)', exp: 1.0 }
  };

  var V = null;                  // состояние просмотрщика: { el, ... }

  function buildViewerDOM() {
    if (V) return;
    V = { open: false, i: -1, idx: -1 };
    var root = h('div', 'ac-viewer');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-hidden', 'true');

    var stage = h('div', 'ac-stage');
    V.stage = stage;
    V.hint = h('p', 'ac-hint');
    V.msg = h('p', 'ac-msg');
    V.msg.hidden = true;
    V.close = h('button', 'ac-act ac-x', '×');
    V.close.type = 'button';
    V.close.addEventListener('click', closeViewer);
    var ctl = h('div', 'ac-ctl');
    V.modeBtns = {};
    ['gold', 'crimson', 'cold'].forEach(function (m) {
      var b = h('button', 'ac-act');
      b.type = 'button';
      b.addEventListener('click', function () { if (V.three) setMode(m); });
      ctl.appendChild(b);
      V.modeBtns[m] = b;
    });
    V.autoBtn = h('button', 'ac-act');
    V.autoBtn.type = 'button';
    V.autoBtn.addEventListener('click', function () { if (!V.three) return; V.three.auto = !V.three.auto; paintCtl(); });
    V.resetBtn = h('button', 'ac-act');
    V.resetBtn.type = 'button';
    V.resetBtn.addEventListener('click', function () { if (V.three) resetView(); });
    ctl.appendChild(V.autoBtn);
    ctl.appendChild(V.resetBtn);
    V.ctl = ctl;
    stage.appendChild(V.hint);
    stage.appendChild(V.msg);
    stage.appendChild(ctl);
    stage.appendChild(V.close);

    var pl = h('aside', 'ac-plaque');
    V.pYear = h('p', 'ac-pyear');
    V.pStatus = h('p', 'ac-pstatus');
    V.pTitle = h('h2', 'ac-ptitle');
    V.pSub = h('p', 'ac-psub');
    V.pDesc = h('p', 'ac-pdesc');
    V.pRib = h('p', 'ac-prib');
    [V.pYear, V.pStatus, V.pTitle, V.pSub, V.pDesc, V.pRib].forEach(function (n) { pl.appendChild(n); });

    root.appendChild(stage);
    root.appendChild(pl);
    doc.body.appendChild(root);
    V.el = root;
    V.plaque = pl;

    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeViewer(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(root.querySelectorAll('button'), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }

  function paintCtl() {
    if (!V) return;
    ['gold', 'crimson', 'cold'].forEach(function (m) {
      V.modeBtns[m].textContent = t(m);
      V.modeBtns[m].setAttribute('aria-pressed', V.three && V.three.mode === m ? 'true' : 'false');
    });
    V.autoBtn.textContent = '⟳ ' + t('auto');
    V.autoBtn.setAttribute('aria-pressed', V.three && V.three.auto ? 'true' : 'false');
    V.resetBtn.textContent = t('reset');
    V.close.setAttribute('aria-label', t('close'));
    V.ctl.setAttribute('aria-label', t('light'));
    V.el.setAttribute('aria-label', t('viewer'));
    V.hint.textContent = t('hint');
  }

  function fillPlaque() {
    if (!V || V.idx < 0) return;
    var cfg = TROPHIES[V.idx];
    V.pYear.textContent = t('year') + '  ' + cfg.year;
    V.pStatus.textContent = t('status') + ' · ' + (L(cfg.status) || t('statusDef'));
    V.pTitle.textContent = L(cfg.title);
    V.pSub.textContent = L(cfg.subtitle);
    V.pDesc.textContent = L(cfg.desc);
    V.pRib.textContent = '❖ ' + (L(cfg.ribbonText) || t('ribbonDef'));
    paintCtl();
  }

  function openViewer(i) {
    buildViewerDOM();
    V.idx = i;
    V.lastFocus = doc.activeElement;
    fillPlaque();
    V.el.setAttribute('aria-hidden', 'false');
    html.classList.add('ac-lock');
    V.msg.hidden = true;
    V.ctl.hidden = false;
    if (SC) { SC.paused = true; scStop(); }
    window.requestAnimationFrame(function () {
      V.el.classList.add('is-open');
      V.open = true;
      window.setTimeout(function () { if (V.open) V.close.focus({ preventScroll: true }); }, 200);
    });
    if (noGL) { V.ctl.hidden = true; V.msg.hidden = false; V.msg.textContent = t('nogl'); return; }
    try { startViewer3D(i); } catch (e) {
      noGL = true;
      V.ctl.hidden = true;
      V.msg.hidden = false;
      V.msg.textContent = t('nogl');
    }
  }

  function closeViewer() {
    if (!V || !V.open) return;
    V.open = false;
    V.el.classList.remove('is-open');
    V.el.setAttribute('aria-hidden', 'true');
    var idx = V.idx;
    window.setTimeout(function () {
      stopViewer3D();
      html.classList.remove('ac-lock');
    }, 420);
    if (V.lastFocus && V.lastFocus.focus) { try { V.lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
    onViewerClosed(idx);
  }

  function setMode(m) {
    var T3 = V.three;
    var cfg = MODES[m];
    T3.mode = m;
    if (!T3.envs[m]) T3.envs[m] = makeEnv(T3.renderer, m);
    T3.scene.environment = T3.envs[m].texture;
    T3.scene.background = new THREE.Color(cfg.bg);
    T3.key.color.setHex(cfg.key); T3.key.intensity = cfg.keyI;
    T3.rim.color.setHex(cfg.rim); T3.rim.intensity = cfg.rimI;
    T3.fill.color.setHex(cfg.fill); T3.fill.intensity = cfg.fillI;
    T3.renderer.toneMappingExposure = cfg.exp;
    if (T3.backdrop.material.map) T3.backdrop.material.map.dispose();
    T3.backdrop.material.map = backdropTex(cfg.glow);
    T3.backdrop.material.needsUpdate = true;
    paintCtl();
  }

  function resetView() {
    var T3 = V.three;
    T3.resetting = true;
    T3.wx = 0; T3.wy = 0;
    T3.distT = T3.D;
  }

  function startViewer3D(i) {
    var cfg = TROPHIES[i];
    var canvas = h('canvas', 'ac-gl');
    V.stage.insertBefore(canvas, V.stage.firstChild);
    V.canvas = canvas;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.75 : 2));
    setupRenderer(renderer);
    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050507, 0.012);
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    var T3 = {
      renderer: renderer, scene: scene, camera: camera, envs: {}, mode: 'gold', auto: !RM, M: makeMats(), D: 8.6, dist: 8.6 * 1.3, distT: 8.6,
      wx: 0, wy: 0, dragging: false, resetting: false, raf: 0, last: performance.now(), t0: performance.now(), exh: null, ptrs: {}, pinch: 0, disposed: false
    };
    V.three = T3;
    T3.qInit = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0.45, 0));

    T3.backdrop = new THREE.Mesh(new THREE.PlaneGeometry(46, 30), new THREE.MeshBasicMaterial({ depthWrite: false, fog: false }));
    T3.backdrop.position.z = -12;
    scene.add(T3.backdrop);

    // подиум и контактная тень
    var podium = new THREE.Group();
    podium.position.y = -2.0;
    var disc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.28, 72), T3.M.black);
    disc.position.y = -0.14;
    var ringG = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.025, 10, 120), T3.M.goldBright);
    ringG.rotation.x = Math.PI / 2;
    var inlay = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.02, 72), T3.M.obsidian);
    inlay.position.y = -0.005;
    podium.add(disc);
    podium.add(ringG);
    podium.add(inlay);
    scene.add(podium);
    T3.shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, opacity: 0.7, depthWrite: false }));
    T3.shadow.rotation.x = -Math.PI / 2;
    T3.shadow.position.y = -1.985;
    scene.add(T3.shadow);

    // золотые пылинки
    var N = IS_MOBILE ? 70 : 150;
    T3.dN = N;
    T3.dBase = new Float32Array(N * 3);
    T3.dPos = new Float32Array(N * 3);
    for (var k = 0; k < N; k++) {
      T3.dBase[k * 3] = rnd(-5, 5); T3.dBase[k * 3 + 1] = rnd(-2, 4.5); T3.dBase[k * 3 + 2] = rnd(-4, 3);
      T3.dPos[k * 3] = T3.dBase[k * 3]; T3.dPos[k * 3 + 1] = T3.dBase[k * 3 + 1]; T3.dPos[k * 3 + 2] = T3.dBase[k * 3 + 2];
    }
    var dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(T3.dPos, 3));
    T3.dust = new THREE.Points(dg, new THREE.PointsMaterial({
      size: 0.07, map: glowTex(), color: 0xE5C158, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    scene.add(T3.dust);

    // свет
    T3.key = new THREE.SpotLight(0xFFE299, 2.4, 0, 0.6, 0.7, 1);
    T3.key.position.set(3, 6, 5);
    T3.key.target.position.set(0, 0, 0);
    scene.add(T3.key);
    scene.add(T3.key.target);
    T3.rim = new THREE.DirectionalLight(0xFFF0C2, 1.6);
    T3.rim.position.set(-4, 3, -5);
    scene.add(T3.rim);
    T3.fill = new THREE.HemisphereLight(0x2a1c08, 0x050507, 0.25);
    scene.add(T3.fill);

    T3.pivot = new THREE.Group();
    T3.pivot.quaternion.copy(T3.qInit);
    scene.add(T3.pivot);
    makeExhibit(cfg, T3.M).then(function (ex) {
      if (T3.disposed) return;
      T3.exh = ex;
      T3.exScale = Math.min(3.1 / ex.size.h, 3.0 / ex.size.w, 1.6);
      ex.group.scale.setScalar(T3.exScale * 0.88);
      T3.pivot.add(ex.group);
      T3.shadow.scale.setScalar(clamp(ex.size.w * T3.exScale / 2.6, 0.6, 1.3));
    });

    setMode('gold');
    layoutViewer();
    bindViewerInput(canvas);
    T3.ro = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(layoutViewer) : null;
    if (T3.ro) T3.ro.observe(V.stage);
    T3.raf = window.requestAnimationFrame(viewerLoop);
  }

  function layoutViewer() {
    var T3 = V && V.three;
    if (!T3) return;
    var w = Math.max(1, V.stage.clientWidth);
    var hh = Math.max(1, V.stage.clientHeight);
    T3.renderer.setSize(w, hh, false);
    T3.camera.aspect = w / hh;
    var base = 8.6 * (T3.camera.aspect < 0.9 ? 1.18 / Math.max(T3.camera.aspect, 0.6) * 0.82 : 1);
    T3.D = base;
    if (!T3.touched) T3.distT = base;
    T3.camera.updateProjectionMatrix();
  }

  var Q = null;
  function rotateBy(pivot, dx, dy) {
    if (!Q) Q = new THREE.Quaternion();
    Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx);
    pivot.quaternion.premultiply(Q);
    Q.setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy);
    pivot.quaternion.premultiply(Q);
  }

  function bindViewerInput(canvas) {
    var T3 = V.three;
    var lx = 0;
    var ly = 0;
    var lt = 0;
    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    canvas.addEventListener('pointerdown', function (e) {
      canvas.setPointerCapture(e.pointerId);
      T3.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(T3.ptrs);
      if (ids.length === 1) { T3.dragging = true; T3.resetting = false; lx = e.clientX; ly = e.clientY; lt = performance.now(); T3.wx = 0; T3.wy = 0; }
      else if (ids.length === 2) { T3.pinch = dist(T3.ptrs[ids[0]], T3.ptrs[ids[1]]); T3.dragging = false; }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!T3.ptrs[e.pointerId]) return;
      T3.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(T3.ptrs);
      if (ids.length === 2) {
        var d = dist(T3.ptrs[ids[0]], T3.ptrs[ids[1]]);
        if (T3.pinch > 0 && d > 0) { T3.distT = clamp(T3.distT * T3.pinch / d, 4.5, 14); T3.touched = true; }
        T3.pinch = d;
        return;
      }
      if (!T3.dragging) return;
      var now = performance.now();
      var dtm = Math.max(8, now - lt);
      var dx = (e.clientX - lx) * 0.0085;
      var dy = (e.clientY - ly) * 0.0085;
      rotateBy(T3.pivot, dx, dy);
      T3.wx = lerp(T3.wx, dx / dtm * 1000, 0.5);
      T3.wy = lerp(T3.wy, dy / dtm * 1000, 0.5);
      lx = e.clientX; ly = e.clientY; lt = now;
    });
    function up(e) {
      delete T3.ptrs[e.pointerId];
      var ids = Object.keys(T3.ptrs);
      if (ids.length < 2) T3.pinch = 0;
      if (ids.length === 0) {
        T3.dragging = false;
        if (performance.now() - lt > 90) { T3.wx = 0; T3.wy = 0; }     // палец остановился — инерции нет
      } else if (ids.length === 1) {
        var p = T3.ptrs[ids[0]];
        lx = p.x; ly = p.y; lt = performance.now(); T3.dragging = true;
      }
    }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      T3.distT = clamp(T3.distT * Math.exp(e.deltaY * 0.0012), 4.5, 14);
      T3.touched = true;
    }, { passive: false });
    canvas.addEventListener('dblclick', resetView);
  }

  function viewerLoop(now) {
    var T3 = V && V.three;
    if (!T3 || T3.disposed) return;
    T3.raf = window.requestAnimationFrame(viewerLoop);
    var dt = Math.min((now - T3.last) / 1000, 0.05);
    T3.last = now;
    var tm = (now - T3.t0) / 1000;
    var intro = easeIO(clamp(tm / 0.9, 0, 1));

    if (!T3.dragging) {
      if (T3.resetting) {
        T3.pivot.quaternion.slerp(T3.qInit, 1 - Math.exp(-dt * 6));
        if (T3.pivot.quaternion.angleTo(T3.qInit) < 0.003) { T3.pivot.quaternion.copy(T3.qInit); T3.resetting = false; }
      } else {
        if (Math.abs(T3.wx) > 0.0005 || Math.abs(T3.wy) > 0.0005) {
          rotateBy(T3.pivot, T3.wx * dt, T3.wy * dt);
          var damp = Math.exp(-dt * 3.2);
          T3.wx *= damp; T3.wy *= damp;
        }
        if (T3.auto) rotateBy(T3.pivot, dt * 0.35, 0);
      }
    }
    T3.dist += (T3.distT - T3.dist) * (1 - Math.exp(-dt * 8));
    var camD = T3.dist * (1 + 0.3 * (1 - intro));
    T3.camera.position.set(0, 0.5, camD);
    T3.camera.lookAt(0, -0.2, 0);

    if (T3.exh) {
      var s = T3.exScale * (0.88 + 0.12 * intro);
      T3.exh.group.scale.setScalar(s);
      T3.exh.group.position.y = Math.sin(tm * 1.2) * 0.06;
      T3.exh.update(dt, tm);
      T3.shadow.material.opacity = 0.7 - Math.sin(tm * 1.2) * 0.06;
    }
    for (var i = 0; i < T3.dN; i++) {
      T3.dPos[i * 3] = T3.dBase[i * 3] + Math.sin(tm * 0.3 + i) * 0.2;
      T3.dPos[i * 3 + 1] = -2 + ((T3.dBase[i * 3 + 1] + 2 + tm * 0.12) % 6.5);
      T3.dPos[i * 3 + 2] = T3.dBase[i * 3 + 2] + Math.cos(tm * 0.25 + i) * 0.2;
    }
    T3.dust.geometry.attributes.position.needsUpdate = true;
    T3.renderer.render(T3.scene, T3.camera);
  }

  function stopViewer3D() {
    var T3 = V && V.three;
    if (!T3) return;
    T3.disposed = true;
    window.cancelAnimationFrame(T3.raf);
    if (T3.ro) T3.ro.disconnect();
    disposeTree(T3.scene);
    Object.keys(T3.M).forEach(function (k) { if (T3.M[k] && T3.M[k].dispose) T3.M[k].dispose(); });
    Object.keys(T3.envs).forEach(function (k) { T3.envs[k].dispose(); });
    T3.renderer.dispose();
    if (T3.renderer.forceContextLoss) T3.renderer.forceContextLoss();
    if (V.canvas && V.canvas.parentNode) V.canvas.parentNode.removeChild(V.canvas);
    V.canvas = null;
    V.three = null;
  }

  /* ==========================================================================
     СТИЛИ
     ========================================================================== */
  var CSS = [
    ".ac-hall,.ac-hall *,.ac-viewer,.ac-viewer *{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important}",
    '.ac-hall{display:block;width:100%;padding:clamp(2.4rem,6vw,4.5rem) 0;color:#d9cfa8}',
    '.ac-hall *,.ac-viewer *{box-sizing:border-box}',
    '.ac-in{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '.ac-head{text-align:center;margin-bottom:clamp(1.6rem,4vw,2.6rem)}',
    '.ac-eyebrow{margin:0 0 .6rem;font-size:.7rem;font-weight:600;letter-spacing:.3em;color:#c9a227}',
    ".ac-hall .ac-title{margin:0!important;font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:clamp(1.6rem,1rem + 2.4vw,2.7rem)!important;font-weight:700;letter-spacing:.12em!important;line-height:1.2!important;color:#f1ece0!important}",
    '.ac-lead{max-width:62ch;margin:1rem auto 0!important;font-size:.86rem;line-height:1.7;color:#a09eae}',

    '.ac-grid{display:grid;gap:clamp(1rem,2.4vw,1.6rem);grid-template-columns:1fr}',
    '@media (min-width:640px){.ac-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@media (min-width:1000px){.ac-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    'html body .ac-hall button.ac-case{display:flex;flex-direction:column;gap:0;width:100%;padding:0;margin:0;text-align:left;cursor:pointer;color:inherit;text-transform:none;letter-spacing:normal;',
    'background:linear-gradient(180deg,#0c0b10,#07070a)!important;border:1px solid rgba(201,162,39,.45)!important;border-radius:4px!important;box-shadow:0 24px 50px -30px rgba(0,0,0,.9)!important;',
    'transition:border-color .3s,transform .35s;-webkit-tap-highlight-color:transparent;overflow:hidden;position:relative}',
    '@media (hover:hover){html body .ac-hall button.ac-case:hover{border-color:#ffd700!important;transform:translateY(-3px)}}',
    'html body .ac-hall button.ac-case:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',
    '.ac-view{position:relative;display:block;width:100%;aspect-ratio:4/5;background:radial-gradient(70% 60% at 50% 35%,#15120a,#07070b);overflow:hidden}',
    '.ac-view canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}',
    '.ac-view::before,.ac-view::after{content:"";position:absolute;width:22px;height:22px;border:2px solid rgba(201,162,39,.7);pointer-events:none;z-index:2}',
    '.ac-view::before{left:10px;top:10px;border-right:0;border-bottom:0}.ac-view::after{right:10px;bottom:10px;border-left:0;border-top:0}',
    '.ac-wait{position:absolute;inset:0;display:grid;place-items:center;z-index:1;font-size:1.6rem;color:rgba(201,162,39,.5);animation:ac-pulse 1.6s ease-in-out infinite}',
    '.ac-case.is-ready .ac-wait{display:none}',
    '@keyframes ac-pulse{0%,100%{opacity:.35}50%{opacity:1}}',
    '.ac-meta{display:flex;flex-direction:column;gap:.3rem;padding:.9rem 1rem 1rem;border-top:1px solid rgba(201,162,39,.3)}',
    '.ac-year{font-size:.64rem;font-weight:800;letter-spacing:.3em;color:#c9a227}',
    ".ac-name{font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:1.1rem;font-weight:700;letter-spacing:.05em;line-height:1.3;color:#f1e6bb;overflow-wrap:anywhere}",
    '.ac-sub{font-size:.7rem;letter-spacing:.06em;color:#8d8670}',

    /* просмотрщик */
    'html.ac-lock,html.ac-lock body{overflow:hidden}',
    '.ac-viewer{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100064;display:grid;grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto;color:#d9cfa8;background:#050507;',
    'opacity:0;visibility:hidden;transition:opacity .45s ease,visibility 0s linear .45s}',
    '.ac-viewer.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '@media (min-width:900px){.ac-viewer{grid-template-columns:minmax(0,1fr) 380px;grid-template-rows:1fr}}',
    '.ac-stage{position:relative;min-height:0;overflow:hidden;background:#050507}',
    '.ac-gl{position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;outline:none}',
    '.ac-gl:active{cursor:grabbing}',
    '.ac-hint{position:absolute;left:1rem;top:1rem;max-width:calc(100% - 5rem);margin:0!important;font-size:.62rem;line-height:1.5;letter-spacing:.06em;color:rgba(239,236,230,.55);pointer-events:none}',
    '.ac-msg{position:absolute;inset:0;display:grid;place-items:center;margin:0!important;padding:2rem;text-align:center;font-size:.84rem;line-height:1.7;color:#a09eae}',
    '.ac-ctl{position:absolute;left:50%;bottom:1rem;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:.4rem;max-width:calc(100% - 1.4rem)}',
    'html body .ac-viewer button.ac-act{min-height:40px;padding:0 .9rem;font-size:.66rem;font-weight:700;letter-spacing:.06em;cursor:pointer;color:#e6c457!important;',
    'background:rgba(8,8,12,.86)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important;text-transform:none!important;transition:border-color .25s,color .25s,background .25s}',
    'html body .ac-viewer button.ac-act:hover{border-color:#ffd700!important;color:#fff!important}',
    'html body .ac-viewer button.ac-act[aria-pressed="true"]{color:#0a0a0f!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important;border-color:#fff0b8!important}',
    'html body .ac-viewer button.ac-act:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',
    'html body .ac-viewer button.ac-x{position:absolute;right:.8rem;top:.8rem;width:44px;min-height:44px;padding:0;font-size:1.5rem;line-height:1}',
    '.ac-plaque{display:flex;flex-direction:column;gap:.7rem;max-height:42dvh;overflow-y:auto;padding:1.2rem 1.2rem 1.4rem;border-top:1px solid rgba(201,162,39,.45);',
    'background:linear-gradient(180deg,#0c0b10,#07070a);-webkit-overflow-scrolling:touch}',
    '@media (min-width:900px){.ac-plaque{max-height:none;padding:2rem 1.6rem;border-top:0;border-left:1px solid rgba(201,162,39,.45);justify-content:center}}',
    '.ac-plaque p,.ac-plaque h2{margin:0!important;max-width:none!important}',
    '.ac-pyear{font-size:.72rem;font-weight:800;letter-spacing:.3em;color:#ffd700}',
    '.ac-pstatus{font-size:.62rem;letter-spacing:.08em;color:#8d8670}',
    ".ac-ptitle{font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:clamp(1.4rem,1.1rem + 1vw,1.9rem)!important;font-weight:700;letter-spacing:.06em!important;line-height:1.2!important;color:#f1ece0!important}",
    '.ac-psub{font-size:.76rem;letter-spacing:.06em;color:#c9a227}',
    '.ac-pdesc{font-size:.84rem;line-height:1.75;color:#cfc8ae}',
    '.ac-prib{padding-top:.7rem;border-top:1px solid rgba(201,162,39,.3);font-size:.64rem;font-weight:700;letter-spacing:.2em;color:#8d8670}',

    '@media (prefers-reduced-motion:reduce){.ac-viewer,.ac-case,.ac-wait{transition-duration:.01ms!important;animation:none!important}}',
    '@media print{.ac-hall,.ac-viewer{display:none!important}}'
  ].join('');

  /* ==========================================================================
     СБОРКА СТРАНИЦЫ
     ========================================================================== */
  var hallEls = {};
  var started = false;

  function renderTexts() {
    if (!hallEls.title) return;
    hallEls.eyebrow.textContent = t('eyebrow');
    hallEls.title.textContent = t('title');
    hallEls.lead.textContent = t('lead');
    cards.forEach(function (cd, i) {
      var cfg = TROPHIES[i];
      cd.year.textContent = cfg.year;
      cd.name.textContent = L(cfg.title);
      cd.sub.textContent = L(cfg.subtitle);
      cd.btn.setAttribute('aria-label', t('open', { t: L(cfg.title) }));
    });
  }

  // язык сменился: подписи, табличка и текст на ленте (он запечён в текстуре)
  function relang() {
    renderTexts();
    if (V && V.el) { fillPlaque(); }
    if (SC) {
      SC.cases.forEach(function (c) {
        if (c.beltMat.map) c.beltMat.map.dispose();
        c.beltMat.map = ribbonTex(c.style, L(c.cfg.ribbonText), c.beltLen, 0.4, true);
        c.beltMat.needsUpdate = true;
      });
    }
  }

  function init() {
    if (started || !TROPHIES.length) return;
    started = true;
    var style = h('style');
    style.id = 'ac-style';
    style.textContent = CSS;
    (doc.head || html).appendChild(style);

    var root = doc.getElementById(ROOT_ID);
    if (!root) {
      root = h('section');
      root.id = ROOT_ID;
      var footer = doc.querySelector('.site-footer, footer');
      if (footer && footer.parentNode) footer.parentNode.insertBefore(root, footer);
      else (doc.querySelector('main') || doc.body).appendChild(root);
    }
    var hall = h('div', 'ac-hall');
    var inner = h('div', 'ac-in');
    var head = h('header', 'ac-head');
    hallEls.eyebrow = h('p', 'ac-eyebrow');
    hallEls.title = h('h2', 'ac-title');
    hallEls.lead = h('p', 'ac-lead');
    head.appendChild(hallEls.eyebrow);
    head.appendChild(hallEls.title);
    head.appendChild(hallEls.lead);
    var grid = h('div', 'ac-grid');
    TROPHIES.forEach(function (cfg, i) {
      var btn = h('button', 'ac-case');
      btn.type = 'button';
      var view = h('span', 'ac-view');
      var canvas = h('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      view.appendChild(canvas);
      view.appendChild(h('span', 'ac-wait', '✦'));
      var meta = h('span', 'ac-meta');
      var cd = { btn: btn, view: view, canvas: canvas, year: h('span', 'ac-year'), name: h('span', 'ac-name'), sub: h('span', 'ac-sub') };
      meta.appendChild(cd.year);
      meta.appendChild(cd.name);
      meta.appendChild(cd.sub);
      btn.appendChild(view);
      btn.appendChild(meta);
      btn.addEventListener('click', function () { openCase(i); });
      grid.appendChild(btn);
      cards.push(cd);
    });
    inner.appendChild(head);
    inner.appendChild(grid);
    hall.appendChild(inner);
    root.appendChild(hall);
    renderTexts();

    // тяжёлые библиотеки грузим, когда зал приближается к экрану
    function boot() {
      startShowcase().catch(function () {
        noGL = true;
        cards.forEach(function (cd) { cd.btn.classList.add('is-ready'); });
        if (pending >= 0) { var p = pending; pending = -1; openViewer(p); }
      });
    }
    var booted = false;
    function once() { if (!booted) { booted = true; boot(); } }
    if (typeof window.IntersectionObserver === 'function') {
      var io = new window.IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); once(); } }, { rootMargin: '500px 0px' });
      io.observe(hall);
    } else once();

    if (typeof window.ResizeObserver === 'function') {
      var rt = 0;
      new window.ResizeObserver(function () { window.clearTimeout(rt); rt = window.setTimeout(sizeCards, 120); }).observe(grid);
    } else window.addEventListener('resize', sizeCards);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { if (SC) relang(); });
    doc.addEventListener('visibilitychange', function () {
      if (!SC) return;
      if (doc.hidden) scStop(); else if (!SC.paused) scRun();
    });
  }

  doc.addEventListener('gildspine:languagechange', relang);
  doc.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-set-lang]') : null;
    if (b) window.setTimeout(relang, 60);
  });
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) relang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineAchievements = {
    version: '1.0.0',
    trophies: TROPHIES,
    open: function (i) { if (started) openCase(clamp(i | 0, 0, TROPHIES.length - 1)); },
    close: closeViewer
  };
})();
