/* ==========================================================================
   GILDSPINE — Stay Gold
   js/abyss-pass.js  ·  Ритуал Посвящения / Генератор Печати Адепта

   • Кнопка-артефакт «ПРОЙТИ РИТУАЛ БЕЗДНЫ / ABYSS RITUAL» добавляется в блок
     Четырёх Бездн (#abysses) на странице вселенной (lore.html / universe.html).
   • Полноэкранное святилище: частицы и пульсирующий алхимический круг.
   • Ритуал из 5 этапов: позывной + 4 дилеммы мира GILDSPINE → «Синтез Частоты»
     (1.5 с) → Карта Адепта.
   • Карта рисуется на HTML5 Canvas 1080×1440: тёмный металлический фон с
     свечением Бездны, двойная золотая рамка с рунами и микротекстом, эмблема
     «золотая роза с шипами в алхимическом компасе», позывной, Бездна, Частота,
     серийный номер, пророчество и логотип.
   • Предпросмотр с 3D-наклоном и голографическим золотым бликом (мышь / касание /
     наклон устройства), кнопки «Скачать артефакт (PNG)» и «Перепройти ритуал».

   Подключение (после js/data.js):  <script src="js/abyss-pass.js" defer></script>
   Язык RU / EN — из localStorage («gildspine-lang», как в js/i18n.js).
   Одно и то же имя и те же ответы всегда дают одну и ту же карту.

   ОПТИМИЗАЦИЯ ДЛЯ СМАРТФОНОВ (IS_MOBILE: ширина < 768px или pointer: coarse):
     • фон святилища — лёгкие CSS-трансформации (rotate / scale / translate,
       will-change: transform) вместо canvas-цикла; частиц в 4 раза меньше;
     • без backdrop-filter: оверлей — глубокий градиент rgba(10,10,15,.96);
     • карта рисуется в 720×960 без shadowBlur и тяжёлых текстур (≈0.1 с);
       полноразмерный PNG 1080×1440 дорисовывается по нажатию «Скачать»;
     • 3D-наклон: requestAnimationFrame + transform: perspective(1000px)
       rotateX() rotateY(), блики двигаются только через transform;
     • окно результата помещается в экран: карта подбирается по высоте,
       кнопки видны сразу; оверлей прокручивается (overflow-y: auto) на малых экранах.
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineAbyssPass) return;

  var doc = document;
  var html = doc.documentElement;

  // телефон / планшет с касанием: включаем облегчённый режим графики
  var IS_MOBILE = window.innerWidth < 768 || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  var CFG = {
    langKey: 'gildspine-lang',
    nameKey: 'gildspine-adept-name',
    W: 1080,
    H: 1440,
    forgeMs: 1500,
    defaultName: 'WANDERER',
    maxName: 16
  };

  var MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
  var RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

  /* ==========================================================================
     ДАННЫЕ: Бездны, дилеммы, пророчества, тексты интерфейса
     ========================================================================== */
  var ORDER = ['crimson', 'gilded', 'violet', 'silent'];

  var ABYSS_BASE = {
    crimson: { color: '#8b0000', light: '#e25858', name: { ru: 'Алая Бездна', en: 'The Crimson Abyss' } },
    gilded: { color: '#c9a227', light: '#e6c457', name: { ru: 'Позолоченная Бездна', en: 'The Gilded Abyss' } },
    violet: { color: '#7b2cbf', light: '#a45ee0', name: { ru: 'Фиолетовая Бездна', en: 'The Violet Abyss' } },
    silent: { color: '#6b7a8f', light: '#9fb3cc', name: { ru: 'Бездна Безмолвия', en: 'The Abyss of Silence' } }
  };

  // диапазоны частот (Гц) по Безднам: низкие — Алая, высокие — Безмолвие
  var RANGES = { crimson: [40, 180], gilded: [180, 480], violet: [480, 900], silent: [900, 1500] };

  var THEMES = {
    gilded: { ru: 'ЗОЛОТОЙ СТЕРЖЕНЬ', en: 'THE GOLDEN ROD' },
    violet: { ru: 'НЕОНОВЫЙ ХАОС', en: 'NEON CHAOS' },
    silent: { ru: 'ТИШИНА АСТРЫ', en: 'SILENCE OF ASTRA' },
    crimson: { ru: 'РИТМ БЕЗДНЫ', en: 'RHYTHM OF THE ABYSS' }
  };

  // четыре дилеммы; каждый вариант ведёт к своей Бездне
  var QUESTIONS = [
    {
      title: { ru: 'ДИЛЕММА I · РАСКОЛ', en: 'DILEMMA I · THE RIFT' },
      text: { ru: 'Мир трескается у тебя под ногами. За что ты ухватишься первым?', en: 'The world cracks beneath your feet. What do you grasp first?' },
      opts: {
        gilded: { ru: 'Удержу нить частот, пока она ещё звучит.', en: 'I hold the thread of frequencies while it still sounds.' },
        violet: { ru: 'Нырну в шум — выход всегда спрятан в хаосе.', en: 'I dive into the noise — the exit is always hidden in chaos.' },
        silent: { ru: 'Замолчу и услышу, чего хочет сам мир.', en: 'I fall silent and hear what the world itself wants.' },
        crimson: { ru: 'Ударю в такт — пусть мир шагнёт за мной.', en: 'I strike the beat — let the world step after me.' }
      }
    },
    {
      title: { ru: 'ДИЛЕММА II · ЦЕНА ЯДРА', en: 'DILEMMA II · PRICE OF THE CORE' },
      text: { ru: 'Дверь в Ядро открывается только платой. Что ты отдашь?', en: 'The door to the Core opens only for a price. What will you give?' },
      opts: {
        gilded: { ru: 'Память — пусть золото помнит вместо меня.', en: 'My memory — let the gold remember for me.' },
        violet: { ru: 'Лицо — пусть эхо носит его вместо меня.', en: 'My face — let the echo wear it for me.' },
        silent: { ru: 'Голос — я замолчу, и этого будет довольно.', en: 'My voice — I will go silent, and that will be enough.' },
        crimson: { ru: 'Кровь — пусть пульс сам откроет замок.', en: 'My blood — let the pulse open the lock itself.' }
      }
    },
    {
      title: { ru: 'ДИЛЕММА III · ГАСНУЩИЙ ГОРОД', en: 'DILEMMA III · THE FADING CITY' },
      text: { ru: 'Рядом гаснет целый город. Что ты сделаешь?', en: 'A whole city is dying out beside you. What do you do?' },
      opts: {
        gilded: { ru: 'Отолью его в золоте, чтобы помнили вечно.', en: 'I cast it in gold, so it is remembered forever.' },
        violet: { ru: 'Включу все огни разом — пусть горит ярче правды.', en: 'I switch on every light at once — let it burn brighter than truth.' },
        silent: { ru: 'Сяду среди руин и подожду, пока он заговорит.', en: 'I sit among the ruins and wait until it speaks.' },
        crimson: { ru: 'Раздам барабаны — пусть гаснет под гул, а не в тишине.', en: 'I hand out drums — let it fade to a roar, not in silence.' }
      }
    },
    {
      title: { ru: 'ДИЛЕММА IV · ПОСЛЕДНЯЯ НОТА', en: 'DILEMMA IV · THE LAST NOTE' },
      text: { ru: 'Прозвучит последняя нота мироздания. Кто её сыграет?', en: 'The last note of creation is about to sound. Who will play it?' },
      opts: {
        gilded: { ru: 'Хор — голосами всех, кого я помнил.', en: 'The choir — with the voices of everyone I remembered.' },
        violet: { ru: 'Зеркало — моей версией, которой никогда не было.', en: 'The mirror — with my version that never existed.' },
        silent: { ru: 'Никто. Последняя нота — это пауза.', en: 'No one. The last note is a pause.' },
        crimson: { ru: 'Я сам — ударом сердца, пока оно бьётся.', en: 'I myself — with a heartbeat, while it still beats.' }
      }
    }
  ];

  // пророчества по две строки: по два на Бездну
  var PROPHECIES = {
    crimson: [
      { ru: ['Твой пульс станет барабаном,', 'и мир шагнёт в такт.'], en: ['Your pulse will become a drum,', 'and the world will step in time.'] },
      { ru: ['Ты заплатишь кровью за ноту —', 'и не пожалеешь о сделке.'], en: ['You will pay for a note in blood —', 'and never regret the deal.'] }
    ],
    gilded: [
      { ru: ['Золото запомнит твоё имя', 'дольше, чем ты сам.'], en: ['Gold will remember your name', 'longer than you will.'] },
      { ru: ['Хор позовёт тебя трижды;', 'на третий раз — откликнись.'], en: ['The choir will call you three times;', 'answer on the third.'] }
    ],
    violet: [
      { ru: ['Зеркало ответит не твоими словами —', 'прислушайся к ним.'], en: ['The mirror will answer in words not your own —', 'listen to them.'] },
      { ru: ['Одно эхо в тебе лжёт.', 'Найди, какое.'], en: ['One echo inside you is lying.', 'Find out which.'] }
    ],
    silent: [
      { ru: ['Тишина — не пустота,', 'а ответ, к которому ты не готов.'], en: ['Silence is not emptiness,', 'but an answer you are not ready for.'] },
      { ru: ['Последняя нота ждёт тебя', 'не в конце, а посередине.'], en: ['The last note waits for you', 'not at the end, but in the middle.'] }
    ]
  };

  var TXT = {
    ru: {
      entry: 'ПРОЙТИ РИТУАЛ БЕЗДНЫ', entrySub: 'ABYSS RITUAL',
      entryCap: '5 этапов · Печать Адепта · карта в PNG',
      dialog: 'Ритуал Бездны', close: 'Закрыть ритуал', progress: 'Этап {n} из 5',
      nameTitle: 'ЭТАП I · ИМЯ АДЕПТА', nameText: 'Назови себя. Это имя будет выбито на твоей печати.',
      namePlaceholder: 'WANDERER', nameAria: 'Позывной адепта', next: 'ПРОДОЛЖИТЬ',
      forgeTitle: 'СИНТЕЗ ЧАСТОТЫ', forgeText: 'Ковка Печати Адепта…',
      resultTitle: 'ПЕЧАТЬ АДЕПТА СКОВАНА', resultHint: 'Наведите курсор или проведите пальцем по карте — она отзывается на свет.',
      download: 'СКАЧАТЬ АРТЕФАКТ (PNG)', again: 'ПЕРЕПРОЙТИ РИТУАЛ', cardAlt: 'Карта Адепта {name}',
      adept: 'ПЕЧАТЬ АДЕПТА', resonance: 'RESONANCE', error: 'Не удалось выковать печать. Попробуйте ещё раз.'
    },
    en: {
      entry: 'ABYSS RITUAL', entrySub: 'FORGE YOUR ADEPT SEAL',
      entryCap: '5 stages · Adept Seal · PNG card',
      dialog: 'Abyss Ritual', close: 'Close the ritual', progress: 'Stage {n} of 5',
      nameTitle: 'STAGE I · NAME OF THE ADEPT', nameText: 'Name yourself. This name will be engraved on your seal.',
      namePlaceholder: 'WANDERER', nameAria: 'Adept callsign', next: 'CONTINUE',
      forgeTitle: 'FREQUENCY SYNTHESIS', forgeText: 'Forging the Adept Seal…',
      resultTitle: 'THE ADEPT SEAL IS FORGED', resultHint: 'Move the cursor or swipe across the card — it responds to light.',
      download: 'DOWNLOAD ARTIFACT (PNG)', again: 'RETAKE THE RITUAL', cardAlt: 'Adept card of {name}',
      adept: 'ADEPT SEAL', resonance: 'RESONANCE', error: 'The seal could not be forged. Please try again.'
    }
  };

  /* ==========================================================================
     УТИЛИТЫ
     ========================================================================== */
  function lang() {
    try {
      var s = window.localStorage.getItem(CFG.langKey);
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

  function loc(f) { return f && typeof f === 'object' && !Array.isArray(f) ? (f[lang()] || f.ru) : f; }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function abyssInfo(id) {
    var b = ABYSS_BASE[id];
    var out = { id: id, color: b.color, light: b.light, name: b.name };
    var d = window.GildspineData;
    if (d && typeof d.getAbyssById === 'function') {
      var a = d.getAbyssById(id); // цвет и название — из js/data.js
      if (a) {
        if (a.color) out.color = a.color;
        if (a.name) out.name = a.name;
      }
    }
    return out;
  }

  function rgba(hex, a) {
    var n = parseInt(hex.replace('#', ''), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function mixHex(a, b, k) {
    var x = parseInt(a.replace('#', ''), 16);
    var y = parseInt(b.replace('#', ''), 16);
    function ch(s) { return Math.round(lerp((x >> s) & 255, (y >> s) & 255, k)); }
    return 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')';
  }

  function cleanName(s) {
    var v = String(s || '').toUpperCase().replace(/[^A-ZА-ЯЁ0-9 _\-]/g, '').replace(/\s+/g, ' ').trim();
    return v.slice(0, CFG.maxName) || CFG.defaultName;
  }

  /* ==========================================================================
     РАСЧЁТ РЕЗУЛЬТАТА (детерминированный: имя + ответы → одна и та же карта)
     ========================================================================== */
  function computeResult(name, answers) {
    var scores = { crimson: 0, gilded: 0, violet: 0, silent: 0 };
    answers.forEach(function (id) { scores[id]++; });
    var max = Math.max.apply(null, ORDER.map(function (id) { return scores[id]; }));
    var tied = ORDER.filter(function (id) { return scores[id] === max; });
    var winner = tied[0];
    if (tied.length > 1) {
      for (var i = answers.length - 1; i >= 0; i--) {   // ничья — решает последний выбор среди равных
        if (tied.indexOf(answers[i]) !== -1) { winner = answers[i]; break; }
      }
    }
    var h = hashStr(name + '|' + answers.join('.'));
    var range = RANGES[winner];
    var freq = Math.round((range[0] + (range[1] - range[0]) * ((h % 10007) / 10007)) * 10) / 10;
    var resonance = clamp(Math.round(58 + (max / 4) * 36 + (h % 7)), 61, 99);
    var bank = PROPHECIES[winner];
    return {
      name: name, answers: answers.slice(), scores: scores, winner: winner,
      freq: freq, resonance: resonance,
      serial: '#GS-' + (1000 + (h % 9000)),
      prophecyIndex: (h >>> 8) % bank.length
    };
  }

  /* ==========================================================================
     КАРТА АДЕПТА: Canvas 1080 × 1440
     ========================================================================== */
  function goldGrad(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#fff0b8');
    g.addColorStop(0.3, '#e6c457');
    g.addColorStop(0.62, '#c9a227');
    g.addColorStop(1, '#7a5f10');
    return g;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function textW(ctx, text, sp) {
    var w = 0;
    for (var i = 0; i < text.length; i++) w += ctx.measureText(text.charAt(i)).width + sp;
    return Math.max(0, w - sp);
  }

  function spaced(ctx, text, cx, y, sp) {
    var x = cx - textW(ctx, text, sp) / 2;
    var prev = ctx.textAlign;
    ctx.textAlign = 'left';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      ctx.fillText(ch, x, y);
      x += ctx.measureText(ch).width + sp;
    }
    ctx.textAlign = prev;
  }

  function fitSize(ctx, text, maxW, size, weight, sp, min) {
    var s = size;
    ctx.font = weight + ' ' + s + 'px ' + MONO;
    while (textW(ctx, text, sp) > maxW && s > min) {
      s -= 4;
      ctx.font = weight + ' ' + s + 'px ' + MONO;
    }
    return s;
  }

  function petal(ctx, bx, by, ang, len, wid, c1, c2, edge) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ang * Math.PI / 180);
    var g = ctx.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, c1);
    g.addColorStop(0.55, c2);
    g.addColorStop(1, '#fff0b8');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid * 0.62, -len * 0.18, -wid * 0.58, -len * 0.82, 0, -len);
    ctx.bezierCurveTo(wid * 0.58, -len * 0.82, wid * 0.62, -len * 0.18, 0, 0);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = edge;
    ctx.stroke();
    ctx.beginPath();                                     // складка лепестка
    ctx.moveTo(0, -len * 0.12);
    ctx.quadraticCurveTo(wid * 0.06, -len * 0.55, 0, -len * 0.9);
    ctx.strokeStyle = 'rgba(60,18,6,.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();                                     // золотой блик по краю
    ctx.moveTo(-wid * 0.3, -len * 0.4);
    ctx.quadraticCurveTo(-wid * 0.36, -len * 0.72, -wid * 0.08, -len * 0.93);
    ctx.strokeStyle = 'rgba(255,248,210,.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function leaf(ctx, x, y, ang, len, wid) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang * Math.PI / 180);
    var g = ctx.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, '#6e5410');
    g.addColorStop(1, '#d9b53a');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.3, -wid * 0.7, -len * 0.8, 0, -len);
    ctx.bezierCurveTo(wid * 0.7, -len * 0.8, wid, -len * 0.3, 0, 0);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#f0d36a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, -len * 0.92);
    ctx.strokeStyle = 'rgba(40,24,4,.6)';
    ctx.stroke();
    ctx.restore();
  }

  // золотая роза с шипами: стебель, листья, шипы и бутон из слоёв лепестков
  function drawRose(ctx, cx, cy, s, light) {
    var aura = ctx.createRadialGradient(cx, cy - 20 * s, 0, cx, cy - 20 * s, 230 * s);
    aura.addColorStop(0, rgba(light, 0.4));
    aura.addColorStop(1, rgba(light, 0));
    ctx.fillStyle = aura;
    ctx.fillRect(cx - 240 * s, cy - 260 * s, 480 * s, 480 * s);

    // стебель
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 40 * s);
    ctx.bezierCurveTo(cx - 22 * s, cy + 110 * s, cx + 26 * s, cy + 190 * s, cx + 4 * s, cy + 270 * s);
    ctx.lineWidth = 15 * s;
    ctx.strokeStyle = '#4a3a0a';
    ctx.stroke();
    ctx.lineWidth = 9 * s;
    ctx.strokeStyle = goldGrad(ctx, cx - 20, cy, cx + 20, cy + 270 * s);
    ctx.stroke();
    ctx.restore();

    // листья и шипы
    leaf(ctx, cx - 6 * s, cy + 150 * s, -62, 120 * s, 38 * s);
    leaf(ctx, cx + 4 * s, cy + 200 * s, 64, 110 * s, 34 * s);
    var thorns = [[-10, 92, -1], [8, 128, 1], [-14, 176, -1], [10, 214, 1], [-6, 246, -1]];
    thorns.forEach(function (th) {
      var tx = cx + th[0] * s;
      var ty = cy + th[1] * s;
      var d = th[2];
      ctx.beginPath();
      ctx.moveTo(tx, ty - 9 * s);
      ctx.lineTo(tx + d * 34 * s, ty + 10 * s);
      ctx.lineTo(tx, ty + 9 * s);
      ctx.closePath();
      ctx.fillStyle = goldGrad(ctx, tx, ty - 10, tx + d * 34, ty + 10);
      ctx.fill();
      ctx.strokeStyle = '#3a2a06';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // бутон: наружные → средние → внутренние лепестки
    var bx = cx;
    var by = cy + 62 * s;
    [-100, 100].forEach(function (a) { petal(ctx, bx, by, a, 118 * s, 84 * s, '#2a0a05', '#8a6410', '#a98a22'); });
    [-78, -52, -26, 26, 52, 78].forEach(function (a) { petal(ctx, bx, by + 4 * s, a, 160 * s, 96 * s, '#3a0c06', '#a77f17', '#c9a227'); });
    [-48, -22, 0, 22, 48].forEach(function (a) { petal(ctx, bx, by - 8 * s, a, 148 * s, 84 * s, '#5a1a0a', '#c9a227', '#e6c457'); });
    [-26, 0, 26].forEach(function (a) { petal(ctx, bx, by - 14 * s, a, 124 * s, 64 * s, '#7a2a0c', '#e6c457', '#f6dd86'); });
    [-10, 10, 0].forEach(function (a) { petal(ctx, bx, by - 20 * s, a, 98 * s, 42 * s, '#8a3410', '#f0d36a', '#fff0b8'); });

    // искры вокруг
    [[-170, -120], [180, -90], [-150, 30], [160, 50], [0, -215]].forEach(function (p, i) {
      var px = cx + p[0] * s;
      var py = cy + p[1] * s;
      var r = (9 + (i % 3) * 3) * s;
      ctx.beginPath();
      ctx.moveTo(px, py - r);
      ctx.quadraticCurveTo(px, py, px + r, py);
      ctx.quadraticCurveTo(px, py, px, py + r);
      ctx.quadraticCurveTo(px, py, px - r, py);
      ctx.quadraticCurveTo(px, py, px, py - r);
      ctx.fillStyle = 'rgba(255,240,184,.9)';
      ctx.fill();
    });
  }

  function corner(ctx, x, y, sx, sy) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = goldGrad(ctx, 0, 0, 120, 120);
    ctx.lineWidth = 3;
    [58, 44, 30].forEach(function (r) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI / 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(72, 0); ctx.lineTo(140, 0);
    ctx.moveTo(0, 72); ctx.lineTo(0, 140);
    ctx.stroke();
    [[78, 78, 14], [140, 0, 8], [0, 140, 8]].forEach(function (d) {
      ctx.beginPath();
      ctx.moveTo(d[0], d[1] - d[2]); ctx.lineTo(d[0] + d[2], d[1]);
      ctx.lineTo(d[0], d[1] + d[2]); ctx.lineTo(d[0] - d[2], d[1]);
      ctx.closePath();
      ctx.fillStyle = goldGrad(ctx, d[0] - 14, d[1] - 14, d[0] + 14, d[1] + 14);
      ctx.fill();
    });
    ctx.restore();
  }

  function microText(ctx, str, x, y, w, vertical) {
    ctx.save();
    ctx.font = '500 12px ' + MONO;
    ctx.fillStyle = 'rgba(201,162,39,.75)';
    ctx.textBaseline = 'middle';
    var line = '';
    while (ctx.measureText(line).width < w + 200) line += str;
    if (vertical) { ctx.translate(x, y); ctx.rotate(-Math.PI / 2); ctx.fillText(line, 0, 0); }
    else ctx.fillText(line, x, y);
    ctx.restore();
  }

  // lite = без shadowBlur и с облегчёнными текстурами; outW — ширина холста (чертёж всегда 1080×1440)
  function drawCard(canvas, r, L, lite, outW) {
    var W = CFG.W;
    var H = CFG.H;
    var k = (outW || W) / W;
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(k, 0, 0, k, 0, 0);
    var ab = abyssInfo(r.winner);
    var abName = String(loc(ab.name)).toUpperCase();
    var prophecy = PROPHECIES[r.winner][r.prophecyIndex][L];
    var rnd = rng(hashStr(r.serial + r.name));
    var i;

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    roundRect(ctx, 0, 0, W, H, 46);
    ctx.clip();

    // 1. тёмный металлический фон со свечением Бездны
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#12111a');
    bg.addColorStop(0.5, '#0a0a0f');
    bg.addColorStop(1, '#06060a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    var glow = ctx.createRadialGradient(W / 2, 660, 0, W / 2, 660, 760);
    glow.addColorStop(0, rgba(ab.color, 0.55));
    glow.addColorStop(0.5, rgba(ab.color, 0.16));
    glow.addColorStop(1, rgba(ab.color, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    var g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, 640);
    g1.addColorStop(0, 'rgba(139,0,0,.3)');
    g1.addColorStop(1, 'rgba(139,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
    var g2 = ctx.createRadialGradient(W, H, 0, W, H, 700);
    g2.addColorStop(0, 'rgba(123,44,191,.32)');
    g2.addColorStop(1, 'rgba(123,44,191,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // 2. текстура: шлифованный металл, ромбовая решётка, лучи, зерно
    for (i = 0; i < H; i += (lite ? 4 : 2)) {
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,' + (rnd() * 0.035).toFixed(3) + ')' : 'rgba(0,0,0,' + (rnd() * 0.07).toFixed(3) + ')';
      ctx.fillRect(0, i, W, 1);
    }
    ctx.strokeStyle = 'rgba(201,162,39,.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (i = -H; i < W + H; i += 64) {
      ctx.moveTo(i, 0); ctx.lineTo(i + H, H);
      ctx.moveTo(i, H); ctx.lineTo(i + H, 0);
    }
    ctx.stroke();
    ctx.save();
    ctx.translate(W / 2, 660);
    var rayN = lite ? 36 : 72;
    for (i = 0; i < rayN; i++) {
      ctx.rotate(Math.PI * 2 / rayN);
      ctx.fillStyle = rgba(ab.light, i % 2 ? 0.045 : 0.02);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(900, -26); ctx.lineTo(900, 26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    for (i = 0; i < (lite ? 2600 : 15000); i++) {
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.3)';
      ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
    }

    // 3. двойная золотая рамка, узоры, руны, микротекст, угловые орнаменты
    ctx.save();
    if (lite) {                                  // широкая полупрозрачная обводка вместо shadowBlur
      roundRect(ctx, 30, 30, W - 60, H - 60, 34);
      ctx.lineWidth = 24;
      ctx.strokeStyle = 'rgba(201,162,39,.14)';
      ctx.stroke();
      ctx.lineWidth = 15;
      ctx.strokeStyle = 'rgba(230,196,87,.16)';
      ctx.stroke();
    } else {
      ctx.shadowColor = 'rgba(201,162,39,.6)';
      ctx.shadowBlur = 18;
    }
    roundRect(ctx, 30, 30, W - 60, H - 60, 34);
    ctx.lineWidth = 9;
    ctx.strokeStyle = goldGrad(ctx, 0, 0, W, H);
    ctx.stroke();
    ctx.restore();
    roundRect(ctx, 56, 56, W - 112, H - 112, 22);
    ctx.lineWidth = 3;
    ctx.strokeStyle = goldGrad(ctx, W, 0, 0, H);
    ctx.stroke();
    roundRect(ctx, 80, 80, W - 160, H - 160, 12);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(230,196,87,.75)';
    ctx.stroke();

    // геометрический узор между рамками (чередующиеся треугольники)
    ctx.fillStyle = 'rgba(201,162,39,.55)';
    for (i = 120; i < W - 120; i += 24) {
      [[i, 36, 1], [i, H - 36, -1]].forEach(function (p) {
        ctx.beginPath();
        ctx.moveTo(p[0], p[1] - 6 * p[2]); ctx.lineTo(p[0] + 7, p[1] + 6 * p[2]); ctx.lineTo(p[0] - 7, p[1] + 6 * p[2]);
        ctx.closePath();
        ctx.fill();
      });
    }
    for (i = 120; i < H - 120; i += 24) {
      [[36, i, 1], [W - 36, i, -1]].forEach(function (p) {
        ctx.beginPath();
        ctx.moveTo(p[0] - 6 * p[2], p[1]); ctx.lineTo(p[0] + 6 * p[2], p[1] + 7); ctx.lineTo(p[0] + 6 * p[2], p[1] - 7);
        ctx.closePath();
        ctx.fill();
      });
    }

    // микротекст архива по краям
    var micro = 'ARCHIVE OF THE FOUR ABYSSES // GOLDEN ROD // FREQUENCY LOCKED // ' + r.name + ' ' + r.serial + ' // ' + abName + ' // ';
    ctx.save();
    ctx.beginPath();
    ctx.rect(70, 62, W - 140, 16);
    ctx.clip();
    microText(ctx, micro, 74, 70, W, false);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(70, H - 78, W - 140, 16);
    ctx.clip();
    microText(ctx, micro, 74, H - 70, W, false);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(62, 90, 16, H - 180);
    ctx.clip();
    microText(ctx, micro, 70, H - 92, H, true);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(W - 78, 90, 16, H - 180);
    ctx.clip();
    microText(ctx, micro, W - 70, H - 92, H, true);
    ctx.restore();

    corner(ctx, 80, 80, 1, 1);
    corner(ctx, W - 80, 80, -1, 1);
    corner(ctx, 80, H - 80, 1, -1);
    corner(ctx, W - 80, H - 80, -1, -1);

    // 4. шапка: логотип и руны
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';
    ctx.save();
    if (lite) {                                  // мягкий градиентный ореол вместо shadowBlur
      var hg = ctx.createRadialGradient(W / 2, 150, 0, W / 2, 150, 360);
      hg.addColorStop(0, 'rgba(201,162,39,.24)');
      hg.addColorStop(1, 'rgba(201,162,39,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(W / 2 - 360, 60, 720, 180);
    } else {
      ctx.shadowColor = 'rgba(201,162,39,.8)';
      ctx.shadowBlur = 26;
    }
    ctx.font = '800 66px ' + MONO;
    ctx.fillStyle = goldGrad(ctx, 0, 100, 0, 170);
    spaced(ctx, 'GILDSPINE', W / 2, 170, 16);
    ctx.restore();
    ctx.font = '600 22px ' + MONO;
    ctx.fillStyle = ab.light;
    spaced(ctx, t('adept') + ' // ADEPT PASS', W / 2, 212, 8);
    ctx.font = '500 20px ' + MONO;
    ctx.fillStyle = 'rgba(201,162,39,.55)';
    spaced(ctx, RUNES.slice(0, 16).split('').join(' '), W / 2, 250, 4);

    // 5. эмблема: алхимический компас + золотая роза с шипами
    var cx = W / 2;
    var cy = 660;
    var ring = ctx.createRadialGradient(cx, cy, 120, cx, cy, 345);
    ring.addColorStop(0, rgba(ab.color, 0.0));
    ring.addColorStop(0.8, rgba(ab.color, 0.25));
    ring.addColorStop(1, rgba(ab.color, 0));
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(cx, cy, 345, 0, Math.PI * 2);
    ctx.fill();

    [[330, 5, null], [316, 1.5, null], [292, 2, [10, 8]], [248, 3, null], [200, 2, [4, 6]]].forEach(function (rg) {
      ctx.beginPath();
      ctx.arc(cx, cy, rg[0], 0, Math.PI * 2);
      ctx.setLineDash(rg[2] || []);
      ctx.lineWidth = rg[1];
      ctx.strokeStyle = goldGrad(ctx, cx - rg[0], cy - rg[0], cx + rg[0], cy + rg[0]);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    ctx.save();                                         // шкала делений
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(230,196,87,.8)';
    for (i = 0; i < 144; i++) {
      var long = i % 12 === 0;
      ctx.lineWidth = long ? 3 : 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -(long ? 306 : 314));
      ctx.lineTo(0, -326);
      ctx.stroke();
      ctx.rotate(Math.PI / 72);
    }
    ctx.restore();

    ctx.save();                                         // кольцо рун
    ctx.translate(cx, cy);
    ctx.font = '600 28px ' + MONO;
    ctx.fillStyle = 'rgba(230,196,87,.85)';
    ctx.textAlign = 'center';
    for (i = 0; i < RUNES.length; i++) {
      ctx.save();
      ctx.rotate((i / RUNES.length) * Math.PI * 2);
      ctx.fillText(RUNES.charAt(i), 0, -272);
      ctx.restore();
    }
    ctx.restore();

    ctx.strokeStyle = rgba(ab.light, 0.55);             // гексаграмма и квадрат
    ctx.lineWidth = 1.8;
    [0, 1].forEach(function (flip) {
      ctx.beginPath();
      for (var k = 0; k < 3; k++) {
        var a = (k * 120 + (flip ? 60 : 0) - 90) * Math.PI / 180;
        var px = cx + Math.cos(a) * 248;
        var py = cy + Math.sin(a) * 248;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    });
    ctx.beginPath();
    for (i = 0; i < 4; i++) {
      var qa = (i * 90 - 45) * Math.PI / 180;
      var qx = cx + Math.cos(qa) * 232;
      var qy = cy + Math.sin(qa) * 232;
      if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
    }
    ctx.closePath();
    ctx.stroke();

    // четыре полюса Бездн; выбранный — ярче и крупнее
    ORDER.forEach(function (id, idx) {
      var info = abyssInfo(id);
      var a = (idx * 90 - 90) * Math.PI / 180;
      var sel = id === r.winner;
      var x1 = cx + Math.cos(a) * 204;
      var y1 = cy + Math.sin(a) * 204;
      var x2 = cx + Math.cos(a) * 300;
      var y2 = cy + Math.sin(a) * 300;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.lineWidth = sel ? 7 : 3;
      ctx.strokeStyle = sel ? info.light : rgba(info.light, 0.6);
      ctx.stroke();
      var hx = cx + Math.cos(a) * 330;
      var hy = cy + Math.sin(a) * 330;
      var hr = sel ? 30 : 20;
      if (sel) {
        var pg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 90);
        pg.addColorStop(0, rgba(info.light, 0.85));
        pg.addColorStop(1, rgba(info.light, 0));
        ctx.fillStyle = pg;
        ctx.fillRect(hx - 90, hy - 90, 180, 180);
      }
      ctx.beginPath();
      ctx.moveTo(hx, hy - hr); ctx.lineTo(hx + hr * 0.8, hy);
      ctx.lineTo(hx, hy + hr); ctx.lineTo(hx - hr * 0.8, hy);
      ctx.closePath();
      ctx.fillStyle = sel ? info.light : info.color;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#fff0b8';
      ctx.stroke();
    });

    drawRose(ctx, cx, cy + 4, 0.92, ab.light);

    // 6. текстовый блок
    var ly = 1040;
    ctx.beginPath();
    ctx.moveTo(150, ly); ctx.lineTo(cx - 28, ly);
    ctx.moveTo(cx + 28, ly); ctx.lineTo(W - 150, ly);
    ctx.lineWidth = 2;
    ctx.strokeStyle = goldGrad(ctx, 150, ly, W - 150, ly);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, ly - 11); ctx.lineTo(cx + 11, ly); ctx.lineTo(cx, ly + 11); ctx.lineTo(cx - 11, ly);
    ctx.closePath();
    ctx.fillStyle = ab.light;
    ctx.fill();

    ctx.textAlign = 'center';
    var size = fitSize(ctx, r.name, 840, 96, 800, 8, 44);
    ctx.save();
    if (lite) {
      var cg = ctx.createLinearGradient(0, 1060, 0, 1160);
      cg.addColorStop(0, 'rgba(201,162,39,0)');
      cg.addColorStop(0.5, 'rgba(201,162,39,.2)');
      cg.addColorStop(1, 'rgba(201,162,39,0)');
      ctx.fillStyle = cg;
      ctx.fillRect(120, 1060, 840, 100);
    } else {
      ctx.shadowColor = 'rgba(201,162,39,.75)';
      ctx.shadowBlur = 24;
    }
    ctx.font = '800 ' + size + 'px ' + MONO;
    ctx.fillStyle = goldGrad(ctx, 0, 1070, 0, 1140);
    spaced(ctx, r.name, cx, 1128, 8);
    ctx.restore();

    ctx.save();
    if (lite) {
      var ng = ctx.createLinearGradient(0, 1148, 0, 1204);
      ng.addColorStop(0, rgba(ab.light, 0));
      ng.addColorStop(0.5, rgba(ab.light, 0.2));
      ng.addColorStop(1, rgba(ab.light, 0));
      ctx.fillStyle = ng;
      ctx.fillRect(120, 1148, 840, 56);
    } else {
      ctx.shadowColor = rgba(ab.light, 0.9);
      ctx.shadowBlur = 16;
    }
    var nameLine = '◈ ' + abName + ' ◈';
    var nSize = fitSize(ctx, nameLine, 840, 38, 700, 5, 22);
    ctx.font = '700 ' + nSize + 'px ' + MONO;
    ctx.fillStyle = ab.light;
    spaced(ctx, nameLine, cx, 1184, 5);
    ctx.restore();

    ctx.font = '700 36px ' + MONO;
    ctx.fillStyle = '#e6c457';
    spaced(ctx, r.freq.toFixed(1) + ' Hz // ' + t('resonance'), cx, 1240, 3);
    ctx.font = '500 20px ' + MONO;
    ctx.fillStyle = 'rgba(217,207,168,.7)';
    spaced(ctx, t('resonance') + ' ' + r.resonance + '%  ·  ' + ORDER.map(function (id) { return r.scores[id]; }).join('-'), cx, 1272, 4);

    ctx.font = 'italic 500 27px ' + MONO;
    ctx.fillStyle = '#d9cfa8';
    ctx.fillText('«' + prophecy[0], cx, 1318);
    ctx.fillText(prophecy[1] + '»', cx, 1352);

    ctx.textAlign = 'left';
    ctx.font = '700 28px ' + MONO;
    ctx.fillStyle = goldGrad(ctx, 110, 1380, 300, 1380);
    ctx.fillText(r.serial, 112, 1392);
    ctx.textAlign = 'right';
    ctx.font = '600 22px ' + MONO;
    ctx.fillStyle = 'rgba(230,196,87,.85)';
    ctx.fillText('STAY GOLD', W - 112, 1392);

    // 7. голографические штрихи, диагональный блик, виньетка
    var sheen = ctx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0.28, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.42, 'rgba(255,244,200,.08)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,.12)');
    sheen.addColorStop(0.58, 'rgba(255,244,200,.06)');
    sheen.addColorStop(0.72, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);
    for (i = 0; i < 90; i++) {
      var sx = 110 + rnd() * (W - 220);
      var sy = 110 + rnd() * (H - 220);
      ctx.fillStyle = 'rgba(255,240,184,' + (0.15 + rnd() * 0.5).toFixed(2) + ')';
      ctx.fillRect(sx, sy, 2, 2);
    }
    var vig = ctx.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 900);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.5)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // фаска по периметру
    roundRect(ctx, 2, 2, W - 4, H - 4, 44);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,240,184,.35)';
    ctx.stroke();
  }

  /* ==========================================================================
     СТИЛИ
     ========================================================================== */
  var CSS = [
    '@property --ap-a{syntax:"<angle>";inherits:false;initial-value:0deg}',

    /* кнопка-артефакт в блоке Бездн */
    '.ap-entry{display:flex;flex-direction:column;align-items:center;gap:.8rem;margin:0 auto 2.2rem;text-align:center}',
    '.ap-entry__btn{position:relative;isolation:isolate;display:inline-flex;align-items:center;gap:1rem;padding:1rem 1.8rem 1rem 1.2rem;cursor:pointer;',
    "font-family:'JetBrains Mono',ui-monospace,monospace;color:#f4e6b0;background:linear-gradient(135deg,rgba(201,162,39,.16),rgba(10,10,15,.88) 55%,rgba(123,44,191,.16));",
    'border:0;border-radius:18px;box-shadow:0 0 28px rgba(201,162,39,.35),0 0 70px rgba(201,162,39,.14),inset 0 0 22px rgba(201,162,39,.12);',
    'transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .4s;animation:ap-glow 3.4s ease-in-out infinite}',
    '.ap-entry__btn::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;padding:2px;',
    'background:conic-gradient(from var(--ap-a),#8b0000,#c9a227,#fff0b8,#c9a227,#7b2cbf,#8b0000);',
    '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;',
    'mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:ap-spin 5s linear infinite}',
    '.ap-entry__btn:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 0 40px rgba(201,162,39,.6),0 0 100px rgba(201,162,39,.25),inset 0 0 26px rgba(201,162,39,.2)}',
    '.ap-entry__btn:focus-visible,.ap-btn:focus-visible,.ap-opt:focus-visible,.ap-close:focus-visible,.ap-input:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '.ap-entry__glyph{display:grid;place-items:center;width:54px;height:54px;font-size:1.7rem;color:#0a0a0f;border-radius:50%;',
    'background:radial-gradient(circle at 30% 25%,#fff3c4,#e6c457 42%,#c9a227 70%,#8a6d12);box-shadow:0 0 22px rgba(201,162,39,.7);animation:ap-spinr 12s linear infinite}',
    '.ap-entry__txt{display:flex;flex-direction:column;align-items:flex-start;gap:.25rem}',
    '.ap-entry__label{font-size:.95rem;font-weight:800;letter-spacing:.14em;text-shadow:0 0 14px rgba(201,162,39,.6)}',
    '.ap-entry__sub{font-size:.68rem;letter-spacing:.3em;color:#a45ee0}',
    ".ap-entry__cap{margin:0;font:500 .7rem/1.5 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.06em;color:#8d8670}",
    '@keyframes ap-spin{to{--ap-a:360deg}}',
    '@keyframes ap-spinr{to{transform:rotate(360deg)}}',
    '@keyframes ap-glow{0%,100%{filter:brightness(1)}50%{filter:brightness(1.18)}}',

    /* святилище */
    'html.ap-lock,html.ap-lock body{overflow:hidden}',
    '.ap-overlay{position:fixed;top:0;left:0;width:100%;height:100vh;height:100dvh;z-index:100050;display:flex;align-items:center;justify-content:center;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;',
    "background:radial-gradient(80% 70% at 50% 40%,#17101f,#08070c 70%);font-family:'JetBrains Mono',ui-monospace,monospace;color:#d9cfa8;",
    'opacity:0;visibility:hidden;transition:opacity .6s ease,visibility 0s linear .6s}',
    '.ap-overlay.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.ap-bg{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}',
    '.ap-close{position:fixed;top:max(.8rem,env(safe-area-inset-top,0px));right:max(.8rem,env(safe-area-inset-right,0px));z-index:3;display:grid;place-items:center;',
    'width:44px;height:44px;padding:0;font:inherit;font-size:1.5rem;line-height:1;color:#c9a227;cursor:pointer;background:rgba(10,10,15,.7);',
    'border:1px solid rgba(201,162,39,.5);border-radius:50%;transition:color .2s,box-shadow .3s,border-color .2s}',
    '.ap-close:hover{color:#fff;border-color:#c9a227;box-shadow:0 0 16px rgba(201,162,39,.5)}',
    '.ap-stage{position:relative;z-index:2;width:min(640px,100%);box-sizing:border-box;padding:max(2.4rem,env(safe-area-inset-top,0px)) 1.2rem 2rem;display:flex;flex-direction:column;align-items:center;gap:1.2rem;margin:auto}',

    /* кольцо прогресса */
    '.ap-ring{position:relative;width:96px;height:96px;flex:0 0 auto;transition:opacity .5s,transform .5s}',
    '.ap-ring svg{width:100%;height:100%;transform:rotate(-90deg);filter:drop-shadow(0 0 8px rgba(201,162,39,.6))}',
    '.ap-ring circle{fill:none;stroke-width:3}',
    '.ap-ring .tr{stroke:rgba(201,162,39,.18)}',
    '.ap-ring .pr{stroke:url(#ap-grad);stroke-linecap:round;stroke-dasharray:289.03;transition:stroke-dashoffset .9s cubic-bezier(.22,1,.36,1)}',
    '.ap-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:1.1rem;font-weight:800;color:#e6c457;text-shadow:0 0 12px rgba(201,162,39,.7)}',

    /* панель шага */
    '.ap-panel{width:100%;display:flex;flex-direction:column;gap:1rem;opacity:1;transform:none;transition:opacity .28s ease,transform .28s ease}',
    '.ap-panel.is-out{opacity:0;transform:translateX(-24px)}',
    '.ap-panel.is-in{animation:ap-in .5s cubic-bezier(.22,1,.36,1)}',
    '@keyframes ap-in{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}',
    '.ap-title{margin:0;font-size:.78rem;font-weight:700;letter-spacing:.22em;text-align:center;color:#e6c457;text-shadow:0 0 14px rgba(201,162,39,.6)}',
    '.ap-text{margin:0;font-size:1rem;line-height:1.7;text-align:center;color:#d9cfa8;text-shadow:0 0 8px rgba(201,162,39,.2)}',
    '.ap-input{width:100%;box-sizing:border-box;padding:1rem 1.2rem;font:inherit;font-size:1.4rem;font-weight:800;letter-spacing:.3em;text-align:center;text-transform:uppercase;',
    'color:#f6dd86;caret-color:#c9a227;background:rgba(10,10,15,.7);border:1px solid rgba(201,162,39,.55);border-radius:14px;',
    'box-shadow:inset 0 0 24px rgba(201,162,39,.12),0 0 24px rgba(201,162,39,.12);text-shadow:0 0 14px rgba(201,162,39,.6)}',
    '.ap-input::placeholder{color:rgba(201,162,39,.3)}',
    '.ap-runes{text-align:center;font-size:.9rem;letter-spacing:.5em;color:rgba(201,162,39,.5)}',
    '.ap-btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 1.6rem;font:inherit;font-size:.8rem;font-weight:800;letter-spacing:.16em;',
    'color:#0a0a0f;cursor:pointer;border:1px solid #fff0b8;border-radius:14px;background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);',
    'box-shadow:0 0 22px rgba(201,162,39,.5),inset 0 1px 0 rgba(255,255,255,.7);transition:transform .25s,box-shadow .3s}',
    '.ap-btn:hover{transform:translateY(-2px);box-shadow:0 0 36px rgba(201,162,39,.8),inset 0 1px 0 rgba(255,255,255,.7)}',
    '.ap-btn--ghost{color:#e6c457;background:rgba(10,10,15,.6);border-color:rgba(201,162,39,.55);box-shadow:none}',
    '.ap-btn--ghost:hover{color:#fff;box-shadow:0 0 22px rgba(201,162,39,.35)}',
    '.ap-opts{display:flex;flex-direction:column;gap:.7rem}',
    '.ap-opt{display:flex;flex-direction:column;align-items:flex-start;gap:.3rem;width:100%;box-sizing:border-box;padding:.9rem 1.1rem;text-align:left;font:inherit;color:#e9e2c3;cursor:pointer;',
    'background:linear-gradient(135deg,rgba(201,162,39,.08),rgba(10,10,15,.75));border:1px solid rgba(201,162,39,.35);border-radius:14px;',
    'transition:transform .25s,border-color .25s,box-shadow .35s,background .3s}',
    '.ap-opt:hover{transform:translateX(4px);border-color:#c9a227;box-shadow:0 0 22px rgba(201,162,39,.3);background:linear-gradient(135deg,rgba(201,162,39,.18),rgba(10,10,15,.8))}',
    '.ap-opt.is-picked{border-color:#fff0b8;box-shadow:0 0 30px rgba(255,240,184,.55)}',
    '.ap-opt__tag{font-size:.62rem;font-weight:700;letter-spacing:.2em;color:var(--c,#c9a227)}',
    '.ap-opt__txt{font-size:.9rem;line-height:1.55}',

    /* ковка */
    '.ap-forge{display:flex;flex-direction:column;align-items:center;gap:1rem;padding:1.5rem 0}',
    '.ap-hz{font-size:clamp(2.2rem,9vw,3.6rem);font-weight:800;font-variant-numeric:tabular-nums;color:#f6dd86;text-shadow:0 0 28px rgba(201,162,39,.9)}',
    '.ap-flash{position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(circle,#fff,#ffe28a 45%,#c9a227);transition:opacity .9s ease}',
    '.ap-flash.is-on{opacity:1;transition:opacity .12s ease}',

    /* результат: 3D-осмотр карты */
    '.ap-result{display:flex;flex-direction:column;align-items:center;gap:1rem;width:100%}',
    '.ap-card-wrap{width:min(440px,88vw,max(160px,calc((100vh - 235px) * .75)));width:min(440px,88vw,max(160px,calc((100dvh - 235px) * .75)));touch-action:none}',
    '.ap-tilt{position:relative;width:100%;aspect-ratio:3/4;border-radius:5%;transform:perspective(1000px);will-change:transform;backface-visibility:hidden;',
    'box-shadow:0 30px 80px rgba(0,0,0,.7),0 0 60px var(--glow,rgba(201,162,39,.35))}',
    '.ap-tilt.is-idle{animation:ap-sway 7s ease-in-out infinite}',
    '@keyframes ap-sway{0%,100%{transform:perspective(1000px) rotateX(2deg) rotateY(-7deg)}50%{transform:perspective(1000px) rotateX(-2deg) rotateY(7deg)}}',
    '.ap-tilt canvas{display:block;width:100%;height:100%;border-radius:5%}',
    /* блики: статичные градиенты, двигаются только через transform (без перерисовки) */
    '.ap-holo{position:absolute;inset:0;border-radius:5%;overflow:hidden;pointer-events:none;opacity:0;transition:opacity .4s}',
    '.ap-glare,.ap-sheen{position:absolute;left:-50%;top:-50%;width:200%;height:200%;will-change:transform}',
    '.ap-glare{mix-blend-mode:color-dodge;background:radial-gradient(circle at 50% 50%,rgba(255,244,200,.75),transparent 20%),',
    'conic-gradient(from 0deg at 50% 50%,rgba(255,215,0,0),rgba(255,215,0,.35),rgba(123,44,191,.32),rgba(139,0,0,.32),rgba(255,236,170,.4),rgba(255,215,0,0))}',
    '.ap-sheen{mix-blend-mode:overlay;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.5) 50%,transparent 60%)}',
    '.ap-tilt.is-active .ap-holo{opacity:.85}',
    '.ap-reveal{animation:ap-reveal 1s cubic-bezier(.22,1,.36,1) both}',
    '@keyframes ap-reveal{from{opacity:0;transform:perspective(1000px) scale(.72) rotateY(40deg);filter:brightness(2.4) blur(8px)}to{opacity:1;transform:perspective(1000px);filter:none}}',
    '.ap-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:.8rem}',
    '.ap-hint{margin:0;max-width:44ch;font-size:.7rem;line-height:1.6;text-align:center;color:#8d8670}',
    /* лёгкий фон святилища для телефонов: только transform / opacity */
    '.ap-bgm{position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;color:var(--ap-ac,#c9a227);transition:color .7s ease;opacity:0;animation:ap-fadein 1.4s ease .2s forwards}',
    '@keyframes ap-fadein{to{opacity:1}}',
    '.ap-bgm__glow{position:absolute;left:50%;top:46%;width:130vmin;height:130vmin;margin:-65vmin 0 0 -65vmin;border-radius:50%;',
    'background:radial-gradient(circle,currentColor,transparent 62%);opacity:.22;will-change:transform,opacity;animation:ap-pulse 4.4s ease-in-out infinite}',
    '.ap-bgm__ring{position:absolute;left:50%;top:46%;width:86vmin;height:86vmin;margin:-43vmin 0 0 -43vmin;will-change:transform;animation:ap-rot 70s linear infinite}',
    '.ap-bgm__ring--b{width:60vmin;height:60vmin;margin:-30vmin 0 0 -30vmin;animation-duration:50s;animation-direction:reverse}',
    '.ap-bgm svg{display:block;width:100%;height:100%;opacity:.7}',
    '.ap-bgp{position:absolute;bottom:-12px;border-radius:50%;background:currentColor;opacity:0;will-change:transform,opacity;animation:ap-rise linear infinite}',
    '@keyframes ap-rot{to{transform:rotate(360deg)}}',
    '@keyframes ap-pulse{0%,100%{transform:scale(.94);opacity:.16}50%{transform:scale(1.04);opacity:.3}}',
    '@keyframes ap-rise{0%{transform:translate3d(0,0,0);opacity:0}12%{opacity:.8}100%{transform:translate3d(var(--dx,0),-110vh,0);opacity:0}}',
    'html.ap-lock .ap-entry__btn,html.ap-lock .ap-entry__btn::before,html.ap-lock .ap-entry__glyph{animation-play-state:paused}',

    /* ТЕЛЕФОНЫ: без backdrop-filter, без filter-анимаций и blend-режимов, всё помещается в экран */
    '@media (max-width:767px),(pointer:coarse){',
    '.ap-overlay{-webkit-backdrop-filter:none;backdrop-filter:none;background:linear-gradient(180deg,rgba(10,10,15,.96),rgba(8,7,12,.98))}',
    '.ap-entry__btn{animation:none;box-shadow:0 0 22px rgba(201,162,39,.3),inset 0 0 16px rgba(201,162,39,.1);transition:transform .3s ease}',
    '.ap-entry__btn::before{animation:none;background:conic-gradient(from 30deg,#8b0000,#c9a227,#fff0b8,#c9a227,#7b2cbf,#8b0000)}',
    '.ap-entry__btn:hover{transform:none;box-shadow:0 0 22px rgba(201,162,39,.3),inset 0 0 16px rgba(201,162,39,.1)}',
    '.ap-ring svg{filter:none}',
    '.ap-glare,.ap-sheen{mix-blend-mode:normal}.ap-glare{opacity:.55}.ap-sheen{opacity:.5}',
    '.ap-tilt{box-shadow:0 14px 34px rgba(0,0,0,.65)}',
    '@keyframes ap-reveal{from{opacity:0;transform:perspective(1000px) scale(.8)}to{opacity:1;transform:perspective(1000px)}}',
    '.ap-stage{padding-top:max(2.8rem,env(safe-area-inset-top,0px));padding-bottom:max(1rem,env(safe-area-inset-bottom,0px));gap:.9rem}',
    '.ap-result{gap:.7rem}',
    '.ap-actions{width:100%;gap:.6rem}',
    '.ap-actions .ap-btn{flex:1 1 140px;min-height:50px;padding:0 .7rem;font-size:.7rem;line-height:1.25;text-align:center;white-space:normal}',
    '}',
    '@media (max-height:720px){.ap-hint{display:none}}',
    '@media (prefers-reduced-motion:reduce){.ap-entry__btn,.ap-entry__btn::before,.ap-entry__glyph,.ap-tilt.is-idle,.ap-bgm,.ap-bgm *{animation:none!important}.ap-bgm{opacity:1}.ap-panel,.ap-overlay{transition-duration:.01ms}}',
    '@media print{.ap-overlay,.ap-entry{display:none!important}}'
  ].join('');

  var styleOn = false;
  function injectStyle() {
    if (styleOn) return;
    styleOn = true;
    var s = doc.createElement('style');
    s.id = 'ap-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ФОН СВЯТИЛИЩА: частицы + пульсирующий алхимический круг
     ========================================================================== */
  var bg = { canvas: null, ctx: null, raf: 0, parts: [], t0: 0, accent: [201, 162, 39], target: [201, 162, 39], running: false };

  function hexRgb(hex) {
    var n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function bgResize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    bg.w = window.innerWidth;
    bg.h = window.innerHeight;
    bg.canvas.width = Math.floor(bg.w * dpr);
    bg.canvas.height = Math.floor(bg.h * dpr);
    bg.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function bgInit() {
    var n = window.innerWidth < 700 ? 60 : 110;
    bg.parts = [];
    for (var i = 0; i < n; i++) {
      bg.parts.push({
        x: Math.random(), y: Math.random(), s: 0.4 + Math.random() * 1.8,
        v: 0.012 + Math.random() * 0.05, ph: Math.random() * 6.28, hot: Math.random() < 0.3
      });
    }
  }

  function bgFrame(now) {
    if (!bg.running) return;
    bg.raf = window.requestAnimationFrame(bgFrame);
    var ctx = bg.ctx;
    var w = bg.w;
    var h = bg.h;
    var t = (now - bg.t0) / 1000;
    var fade = clamp(t / 1.4, 0, 1);            // плавное появление
    for (var k = 0; k < 3; k++) bg.accent[k] = lerp(bg.accent[k], bg.target[k], 0.04);
    var c = 'rgb(' + (bg.accent[0] | 0) + ',' + (bg.accent[1] | 0) + ',' + (bg.accent[2] | 0) + ')';
    function a(al) { return 'rgba(' + (bg.accent[0] | 0) + ',' + (bg.accent[1] | 0) + ',' + (bg.accent[2] | 0) + ',' + al + ')'; }

    ctx.clearRect(0, 0, w, h);
    var cx = w / 2;
    var cy = h * 0.46;
    var R = Math.min(w, h) * 0.4 * (1 + 0.025 * Math.sin(t * 2.2));
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.2);

    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
    g.addColorStop(0, a(0.22 * fade * (0.6 + pulse * 0.4)));
    g.addColorStop(1, a(0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = fade * 0.8;
    ctx.strokeStyle = c;
    [[1, 1.6, []], [0.92, 1, [3, 7]], [0.78, 1.4, []]].forEach(function (r) {
      ctx.beginPath();
      ctx.arc(0, 0, R * r[0], 0, Math.PI * 2);
      ctx.setLineDash(r[2]);
      ctx.lineWidth = r[1];
      ctx.stroke();
    });
    ctx.setLineDash([]);
    [[3, 0.78, t * 0.12], [3, 0.78, -t * 0.12 + Math.PI / 3], [4, 0.6, t * 0.08 + 0.4], [6, 0.9, -t * 0.05]].forEach(function (p) {
      ctx.beginPath();
      for (var i = 0; i <= p[0]; i++) {
        var ang = p[2] + (i / p[0]) * Math.PI * 2;
        var x = Math.cos(ang) * R * p[1];
        var y = Math.sin(ang) * R * p[1];
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.lineWidth = 1;
      ctx.globalAlpha = fade * 0.45;
      ctx.stroke();
    });
    ctx.globalAlpha = fade * 0.6;
    ctx.fillStyle = c;
    ctx.font = '600 ' + Math.max(14, R * 0.07) + 'px ' + MONO;
    ctx.textAlign = 'center';
    for (var r2 = 0; r2 < RUNES.length; r2++) {
      ctx.save();
      ctx.rotate((r2 / RUNES.length) * Math.PI * 2 + t * 0.06);
      ctx.fillText(RUNES.charAt(r2), 0, -R * 0.85);
      ctx.restore();
    }
    ctx.restore();

    // частицы: поднимаются и мерцают
    for (var i = 0; i < bg.parts.length; i++) {
      var p = bg.parts[i];
      p.y -= p.v * 0.016;
      if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
      var tw = 0.5 + 0.5 * Math.sin(t * 2 + p.ph);
      ctx.globalAlpha = fade * (0.25 + tw * 0.6);
      ctx.fillStyle = p.hot ? '#fff0b8' : c;
      ctx.beginPath();
      ctx.arc(p.x * w + Math.sin(t * 0.4 + p.ph) * 12, p.y * h, p.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function bgStart() {
    if (IS_MOBILE) {                                  // лёгкий CSS-фон: перезапускаем плавное появление
      if (ui.bgm) { ui.bgm.style.display = ''; ui.bgm.style.animation = 'none'; void ui.bgm.offsetWidth; ui.bgm.style.animation = ''; }
      return;
    }
    if (bg.running) return;
    bg.running = true;
    bg.t0 = performance.now();
    bgResize();
    bgInit();
    if (reduced()) { bg.t0 -= 5000; bgFrame(performance.now()); bg.running = false; return; } // один статичный кадр
    bg.raf = window.requestAnimationFrame(bgFrame);
  }

  function bgStop() {
    if (IS_MOBILE) { if (ui.bgm) ui.bgm.style.display = 'none'; return; }  // ничего не анимируем в фоне
    bg.running = false;
    window.cancelAnimationFrame(bg.raf);
  }

  // SVG алхимического круга: рисуется один раз, вращается только через CSS transform
  function ringSvg(kind) {
    var out = '<svg viewBox="-100 -100 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1">';
    var i;
    if (kind === 'a') {
      out += '<circle r="96" stroke-width="1.6"/><circle r="90" stroke-dasharray="1 5"/><circle r="72" stroke-width="1.3"/>';
      for (var f = 0; f < 2; f++) {
        var pts = [];
        for (i = 0; i < 3; i++) {
          var a = (i * 120 + f * 60 - 90) * Math.PI / 180;
          pts.push((Math.cos(a) * 72).toFixed(1) + ',' + (Math.sin(a) * 72).toFixed(1));
        }
        out += '<polygon points="' + pts.join(' ') + '" opacity=".6"/>';
      }
      for (i = 0; i < RUNES.length; i++) {
        out += '<text transform="rotate(' + (i * 360 / RUNES.length).toFixed(1) + ') translate(0,-82)" text-anchor="middle" font-size="7" fill="currentColor" stroke="none">' + RUNES.charAt(i) + '</text>';
      }
    } else {
      out += '<circle r="94" stroke-dasharray="6 4"/><circle r="78"/>' +
        '<rect x="-55" y="-55" width="110" height="110" opacity=".6" transform="rotate(45)"/>' +
        '<rect x="-55" y="-55" width="110" height="110" opacity=".4"/>';
    }
    return out + '</svg>';
  }

  // лёгкий фон для телефонов: свечение, два вращающихся круга и всего 28 частиц (на ПК — 110)
  function buildMobileBg() {
    var box = el('div', 'ap-bgm');
    box.setAttribute('aria-hidden', 'true');
    box.appendChild(el('div', 'ap-bgm__glow'));
    var a = el('div', 'ap-bgm__ring');
    a.innerHTML = ringSvg('a');
    var b = el('div', 'ap-bgm__ring ap-bgm__ring--b');
    b.innerHTML = ringSvg('b');
    box.appendChild(a);
    box.appendChild(b);
    var r = rng(777);
    for (var i = 0; i < 28; i++) {
      var p = el('i', 'ap-bgp');
      var size = 1.5 + r() * 2;
      p.style.left = (r() * 100).toFixed(1) + '%';
      p.style.width = p.style.height = size.toFixed(1) + 'px';
      p.style.animationDuration = (9 + r() * 9).toFixed(1) + 's';
      p.style.animationDelay = (-r() * 14).toFixed(1) + 's';
      p.style.setProperty('--dx', ((r() - 0.5) * 60).toFixed(0) + 'px');
      if (r() < 0.3) p.style.background = '#fff0b8';
      box.appendChild(p);
    }
    return box;
  }

  // акцент святилища (на телефонах — через CSS-переменную, цвет плавно перетекает)
  function setAccent(hex) {
    if (!IS_MOBILE || !ui.overlay) return;
    if (hex) ui.overlay.style.setProperty('--ap-ac', hex);
    else ui.overlay.style.removeProperty('--ap-ac');
  }

  /* ==========================================================================
     ОВЕРЛЕЙ И РИТУАЛ
     ========================================================================== */
  var ui = {};
  var built = false;
  var isOpen = false;
  var lastFocus = null;
  var token = 0;
  var state = { step: 0, name: '', answers: [], result: null };

  function build() {
    if (built) return;
    built = true;
    injectStyle();

    ui.overlay = el('div', 'ap-overlay');
    ui.overlay.setAttribute('role', 'dialog');
    ui.overlay.setAttribute('aria-modal', 'true');
    ui.overlay.setAttribute('aria-hidden', 'true');

    if (IS_MOBILE) {
      ui.bgm = buildMobileBg();                       // без canvas-цикла
    } else {
      bg.canvas = el('canvas', 'ap-bg');
      bg.canvas.setAttribute('aria-hidden', 'true');
      bg.ctx = bg.canvas.getContext('2d');
    }

    ui.close = el('button', 'ap-close', '×');
    ui.close.type = 'button';
    ui.close.addEventListener('click', close);

    ui.stage = el('div', 'ap-stage');

    // кольцо прогресса (золотое, заполняется по этапам)
    ui.ring = el('div', 'ap-ring');
    ui.ring.setAttribute('role', 'progressbar');
    ui.ring.setAttribute('aria-valuemin', '0');
    ui.ring.setAttribute('aria-valuemax', '5');
    ui.ring.innerHTML =
      '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="ap-grad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#c9a227"/><stop offset="1" stop-color="#8b0000"/></linearGradient></defs>' +
      '<circle class="tr" cx="50" cy="50" r="46"/><circle class="pr" cx="50" cy="50" r="46"/></svg><b></b>'; // константная разметка
    ui.ringBar = ui.ring.querySelector('.pr');
    ui.ringNum = ui.ring.querySelector('b');

    ui.panel = el('div', 'ap-panel');
    ui.result = el('div', 'ap-result');
    ui.result.hidden = true;

    ui.stage.appendChild(ui.ring);
    ui.stage.appendChild(ui.panel);
    ui.stage.appendChild(ui.result);

    ui.flash = el('div', 'ap-flash');
    ui.flash.setAttribute('aria-hidden', 'true');

    ui.overlay.appendChild(IS_MOBILE ? ui.bgm : bg.canvas);
    ui.overlay.appendChild(ui.close);
    ui.overlay.appendChild(ui.stage);
    ui.overlay.appendChild(ui.flash);
    doc.body.appendChild(ui.overlay);

    ui.overlay.addEventListener('keydown', onKey);
    window.addEventListener('resize', function () { if (isOpen && bg.running) { bgResize(); bgInit(); } });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(ui.overlay.querySelectorAll('button, input'), function (n) { return !n.disabled && n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0];
    var last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function setProgress(step) {
    var done = typeof step === 'number' ? step : 5;     // 0..4 → 0..4/5, ковка → 5/5
    ui.ringBar.style.strokeDashoffset = String(289.03 * (1 - done / 5));
    ui.ring.setAttribute('aria-valuenow', String(Math.min(5, done + (typeof step === 'number' ? 1 : 0))));
    ui.ring.setAttribute('aria-label', t('progress', { n: Math.min(5, done + 1) }));
    ui.ringNum.textContent = (typeof step === 'number' ? Math.min(5, done + 1) : 5) + '/5';
  }

  // порядок вариантов в дилемме перемешивается детерминированно (по имени и номеру вопроса)
  function optionOrder(qi) {
    var r = rng(hashStr((state.name || CFG.defaultName) + '#' + qi));
    var a = ORDER.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function renderStep() {
    var s = state.step;
    ui.panel.textContent = '';
    ui.ring.hidden = false;
    ui.result.hidden = true;
    ui.panel.hidden = false;
    setProgress(s);

    if (s === 0) {
      ui.panel.appendChild(el('h2', 'ap-title', t('nameTitle')));
      ui.panel.appendChild(el('p', 'ap-text', t('nameText')));
      ui.panel.appendChild(el('div', 'ap-runes', RUNES.slice(0, 9).split('').join(' ')));
      var input = el('input', 'ap-input');
      input.type = 'text';
      input.maxLength = CFG.maxName;
      input.placeholder = t('namePlaceholder');
      input.value = state.name === CFG.defaultName ? '' : state.name;
      input.setAttribute('aria-label', t('nameAria'));
      input.setAttribute('autocomplete', 'off');
      input.setAttribute('autocapitalize', 'characters');
      input.setAttribute('spellcheck', 'false');
      input.addEventListener('input', function () {
        var v = input.value.toUpperCase().replace(/[^A-ZА-ЯЁ0-9 _\-]/g, '');
        if (v !== input.value) input.value = v;
      });
      var next = el('button', 'ap-btn', t('next'));
      next.type = 'button';
      function submit() {
        state.name = cleanName(input.value);
        try { window.localStorage.setItem(CFG.nameKey, state.name); } catch (e) { /* без сохранения */ }
        go(1);
      }
      next.addEventListener('click', submit);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      ui.panel.appendChild(input);
      ui.panel.appendChild(next);
      window.setTimeout(function () { if (isOpen) input.focus(); }, 80);
      return;
    }

    if (s >= 1 && s <= 4) {
      var q = QUESTIONS[s - 1];
      ui.panel.appendChild(el('h2', 'ap-title', loc(q.title)));
      ui.panel.appendChild(el('p', 'ap-text', loc(q.text)));
      var list = el('div', 'ap-opts');
      optionOrder(s - 1).forEach(function (id) {
        var b = el('button', 'ap-opt');
        b.type = 'button';
        b.style.setProperty('--c', ABYSS_BASE[id].light);
        b.appendChild(el('span', 'ap-opt__tag', '◈ ' + THEMES[id][lang()]));
        b.appendChild(el('span', 'ap-opt__txt', loc(q.opts[id])));
        b.addEventListener('click', function () { pick(id, b); });
        list.appendChild(b);
      });
      ui.panel.appendChild(list);
      var first = list.querySelector('button');
      if (first) window.setTimeout(function () { if (isOpen) first.focus({ preventScroll: true }); }, 80);
    }
  }

  function pick(id, btn) {
    state.answers[state.step - 1] = id;
    btn.classList.add('is-picked');
    bg.target = hexRgb(ABYSS_BASE[id].light);      // святилище подстраивается под выбор
    setAccent(ABYSS_BASE[id].light);
    var next = state.step + 1;
    window.setTimeout(function () { if (next > 4) forge(); else go(next); }, reduced() ? 0 : 260);
  }

  function go(step) {
    var my = ++token;
    ui.panel.classList.remove('is-in');
    ui.panel.classList.add('is-out');
    window.setTimeout(function () {
      if (my !== token || !isOpen) return;
      state.step = step;
      renderStep();
      ui.panel.classList.remove('is-out');
      ui.panel.classList.add('is-in');
    }, reduced() ? 0 : 280);
  }

  /* ---------- «Синтез Частоты»: бегущие Гц, вспышка золота, проявление карты ---------- */
  function forge() {
    var my = ++token;
    state.step = 'forge';
    state.result = computeResult(state.name || CFG.defaultName, state.answers.slice(0, 4));
    var r = state.result;
    setProgress('forge');

    ui.panel.textContent = '';
    ui.panel.classList.remove('is-out');
    var box = el('div', 'ap-forge');
    box.appendChild(el('h2', 'ap-title', t('forgeTitle')));
    var hz = el('div', 'ap-hz', '000.0 Hz');
    box.appendChild(hz);
    box.appendChild(el('p', 'ap-text', t('forgeText')));
    ui.panel.appendChild(box);

    var dur = reduced() ? 500 : CFG.forgeMs;
    var t0 = performance.now();
    var done = false;
    var cardReady = false;

    // карта рисуется параллельно с анимацией
    ensureFonts().then(function () {
      if (my !== token) return;
      window.setTimeout(function () {                  // сначала отрисуется первый кадр анимации ковки
        if (my !== token) return;
        try { makeCard(); cardReady = true; } catch (e) { cardReady = false; }
      }, IS_MOBILE ? 60 : 0);
    });

    (function tick() {
      if (my !== token || !isOpen) return;
      var p = clamp((performance.now() - t0) / dur, 0, 1);
      var lo = RANGES[r.winner][0];
      var hi = RANGES[r.winner][1];
      var shown = p < 0.88 ? lerp(40 + Math.random() * 1460, r.freq, p * p) : r.freq;
      hz.textContent = (p >= 1 ? r.freq : shown).toFixed(1) + ' Hz';
      if (p < 1) { window.setTimeout(tick, 45); return; }
      if (done) return;
      done = true;
      ui.flash.classList.add('is-on');             // вспышка золота
      window.setTimeout(function () {
        if (my !== token || !isOpen) return;
        showResult(cardReady);
        ui.flash.classList.remove('is-on');
      }, reduced() ? 20 : 180);
    })();
  }

  function ensureFonts() {
    if (!doc.fonts || !doc.fonts.load) return Promise.resolve();
    return Promise.race([
      Promise.all([doc.fonts.load('800 40px "JetBrains Mono"'), doc.fonts.load('italic 500 27px "JetBrains Mono"')]).catch(function () {}),
      new Promise(function (res) { window.setTimeout(res, 900); })
    ]);
  }

  /* ---------- карта и 3D-осмотр ---------- */
  var cardCanvas = null;

  function makeCard() {
    cardCanvas = doc.createElement('canvas');
    // на телефоне: 720×960 без shadowBlur — карта рисуется почти мгновенно
    drawCard(cardCanvas, state.result, lang(), IS_MOBILE, IS_MOBILE ? 720 : CFG.W);
  }

  function showResult(ready) {
    state.step = 'result';
    ui.ring.hidden = true;
    ui.panel.hidden = true;
    ui.result.hidden = false;
    ui.result.textContent = '';

    if (!ready || !cardCanvas) {
      try { makeCard(); } catch (e) { cardCanvas = null; }
    }
    if (!cardCanvas) {
      ui.result.appendChild(el('p', 'ap-text', t('error')));
      var retry = el('button', 'ap-btn', t('again'));
      retry.type = 'button';
      retry.addEventListener('click', restart);
      ui.result.appendChild(retry);
      return;
    }

    var r = state.result;
    var ab = abyssInfo(r.winner);
    ui.result.appendChild(el('h2', 'ap-title', t('resultTitle')));

    var wrap = el('div', 'ap-card-wrap');
    var tilt = el('div', 'ap-tilt ap-reveal is-idle');
    tilt.style.setProperty('--glow', rgba(ab.color, 0.55));
    cardCanvas.setAttribute('role', 'img');
    cardCanvas.setAttribute('aria-label', t('cardAlt', { name: r.name }));
    tilt.appendChild(cardCanvas);
    var holo = el('div', 'ap-holo');
    holo.appendChild(el('div', 'ap-glare'));
    holo.appendChild(el('div', 'ap-sheen'));
    tilt.appendChild(holo);
    wrap.appendChild(tilt);
    ui.result.appendChild(wrap);
    bindTilt(wrap, tilt);

    ui.result.appendChild(el('p', 'ap-hint', t('resultHint')));

    var actions = el('div', 'ap-actions');
    var dl = el('button', 'ap-btn', t('download'));
    dl.type = 'button';
    dl.addEventListener('click', download);
    var again = el('button', 'ap-btn ap-btn--ghost', t('again'));
    again.type = 'button';
    again.addEventListener('click', restart);
    actions.appendChild(dl);
    actions.appendChild(again);
    ui.result.appendChild(actions);
    window.setTimeout(function () { if (isOpen) dl.focus({ preventScroll: true }); }, 400);
  }

  // 3D-наклон и голографический блик: мышь, касание, наклон устройства.
  // Всё двигается через transform в requestAnimationFrame: тени и градиенты не перерисовываются.
  function bindTilt(wrap, tilt) {
    var glare = tilt.querySelector('.ap-glare');
    var sheen = tilt.querySelector('.ap-sheen');
    var cur = { rx: 0, ry: 0, gx: 0.5, gy: 0.5 };
    var tgt = { rx: 0, ry: 0, gx: 0.5, gy: 0.5 };
    var amp = IS_MOBILE ? 0.85 : 1;
    var raf = 0;
    var rect = null;

    function frame() {
      raf = 0;
      var kk = 0.22;                                    // сглаживание: плавно догоняем цель
      cur.rx += (tgt.rx - cur.rx) * kk;
      cur.ry += (tgt.ry - cur.ry) * kk;
      cur.gx += (tgt.gx - cur.gx) * kk;
      cur.gy += (tgt.gy - cur.gy) * kk;
      tilt.style.transform = 'perspective(1000px) rotateX(' + cur.rx.toFixed(2) + 'deg) rotateY(' + cur.ry.toFixed(2) + 'deg)';
      glare.style.transform = 'translate3d(' + ((cur.gx - 0.5) * 40).toFixed(1) + '%,' + ((cur.gy - 0.5) * 40).toFixed(1) + '%,0) rotate(' + (cur.gx * 50).toFixed(1) + 'deg)';
      sheen.style.transform = 'translate3d(' + ((0.5 - cur.gx) * 60).toFixed(1) + '%,' + ((0.5 - cur.gy) * 60).toFixed(1) + '%,0)';
      if (Math.abs(tgt.rx - cur.rx) > 0.03 || Math.abs(tgt.ry - cur.ry) > 0.03 ||
        Math.abs(tgt.gx - cur.gx) > 0.002 || Math.abs(tgt.gy - cur.gy) > 0.002) {
        raf = window.requestAnimationFrame(frame);
      }
    }

    function setFrom(px, py) {
      tgt.rx = (0.5 - py) * 26 * amp;
      tgt.ry = (px - 0.5) * 30 * amp;
      tgt.gx = px;
      tgt.gy = py;
      if (!tilt.classList.contains('is-active')) {
        tilt.classList.remove('is-idle');
        tilt.classList.add('is-active');
      }
      if (!raf) raf = window.requestAnimationFrame(frame);
    }

    function reset() {
      tgt.rx = 0; tgt.ry = 0; tgt.gx = 0.5; tgt.gy = 0.5;
      tilt.classList.remove('is-active');
      if (!raf) raf = window.requestAnimationFrame(frame);
    }

    function move(e) {
      if (!rect) rect = wrap.getBoundingClientRect();   // размеры читаем один раз, а не на каждый пиксель
      setFrom(clamp((e.clientX - rect.left) / Math.max(1, rect.width), 0, 1), clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0, 1));
    }

    wrap.addEventListener('pointerdown', function (e) {
      rect = wrap.getBoundingClientRect();
      try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* не критично */ }
      move(e);
    });
    wrap.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) move(e); });
    wrap.addEventListener('pointerenter', function () { rect = wrap.getBoundingClientRect(); });
    wrap.addEventListener('pointerup', reset);
    wrap.addEventListener('pointercancel', reset);
    wrap.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') reset(); });
    window.addEventListener('resize', function () { rect = null; });

    // гироскоп (Android и браузеры без системного запроса разрешения)
    if (ui.gyro) { window.removeEventListener('deviceorientation', ui.gyro, true); ui.gyro = null; }
    var DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission !== 'function' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      var gyro = function (e) {
        if (!ui.result || ui.result.hidden || e.gamma === null || e.beta === null) return;
        setFrom(clamp(0.5 + e.gamma / 60, 0, 1), clamp(0.5 + (e.beta - 45) / 60, 0, 1));
      };
      window.addEventListener('deviceorientation', gyro, true);
      ui.gyro = gyro;
    }
  }

  function download() {
    if (!cardCanvas) return;
    var r = state.result;
    var file = 'GILDSPINE-ADEPT-' + r.name.replace(/[^A-Z0-9А-ЯЁ_-]+/g, '_') + '-' + r.serial.replace('#', '') + '.png';
    function save(url, revoke) {
      var a = doc.createElement('a');
      a.href = url;
      a.download = file;
      doc.body.appendChild(a);
      a.click();
      doc.body.removeChild(a);
      if (revoke) window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
    function out(cv) {
      if (cv.toBlob) {
        cv.toBlob(function (blob) {
          if (blob) save(URL.createObjectURL(blob), true);
          else save(cv.toDataURL('image/png'), false);
        }, 'image/png');
      } else {
        save(cv.toDataURL('image/png'), false);
      }
    }
    if (cardCanvas.width >= CFG.W) { out(cardCanvas); return; }
    // на телефоне предпросмотр 720×960; полный файл 1080×1440 дорисовывается один раз по нажатию
    window.setTimeout(function () {
      var hi = doc.createElement('canvas');
      try {
        drawCard(hi, r, lang(), true, CFG.W);
        out(hi);
      } catch (e) {
        out(cardCanvas);
      }
    }, 30);
  }

  function restart() {
    token++;
    cardCanvas = null;
    state.answers = [];
    state.result = null;
    bg.target = [201, 162, 39];
    setAccent(null);
    state.step = 0;
    renderStep();
    ui.panel.classList.add('is-in');
  }

  /* ---------- открытие / закрытие ---------- */
  function open() {
    if (isOpen) return;
    build();
    isOpen = true;
    lastFocus = doc.activeElement;
    try { state.name = cleanName(window.localStorage.getItem(CFG.nameKey) || ''); } catch (e) { state.name = CFG.defaultName; }
    token++;
    state.answers = [];
    state.result = null;
    state.step = 0;
    cardCanvas = null;
    bg.target = [201, 162, 39];
    setAccent(null);
    bg.accent = [201, 162, 39];
    ui.close.setAttribute('aria-label', t('close'));
    ui.overlay.setAttribute('aria-label', t('dialog'));
    ui.overlay.setAttribute('aria-hidden', 'false');
    html.classList.add('ap-lock');
    renderStep();
    ui.panel.classList.add('is-in');
    window.requestAnimationFrame(function () {
      ui.overlay.classList.add('is-open');
      bgStart();
    });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    token++;
    ui.overlay.classList.remove('is-open');
    ui.overlay.setAttribute('aria-hidden', 'true');
    ui.flash.classList.remove('is-on');
    html.classList.remove('ap-lock');
    if (ui.gyro) { window.removeEventListener('deviceorientation', ui.gyro, true); ui.gyro = null; }
    window.setTimeout(function () { if (!isOpen) bgStop(); }, 650);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  /* ==========================================================================
     ТОЧКА ВХОДА: кнопка-артефакт в блоке Четырёх Бездн
     ========================================================================== */
  var entry = null;

  function refreshEntry() {
    if (!entry) return;
    entry.label.textContent = t('entry');
    entry.sub.textContent = t('entrySub');
    entry.cap.textContent = t('entryCap');
  }

  function injectEntry() {
    var section = doc.getElementById('abysses');
    if (!section || section.querySelector('.ap-entry')) return;
    injectStyle();

    var wrap = el('div', 'ap-entry');
    var btn = el('button', 'ap-entry__btn');
    btn.type = 'button';
    var glyph = el('span', 'ap-entry__glyph', '◈');
    glyph.setAttribute('aria-hidden', 'true');
    var txt = el('span', 'ap-entry__txt');
    var label = el('span', 'ap-entry__label');
    var sub = el('span', 'ap-entry__sub');
    txt.appendChild(label);
    txt.appendChild(sub);
    btn.appendChild(glyph);
    btn.appendChild(txt);
    btn.addEventListener('click', open);
    var cap = el('p', 'ap-entry__cap');
    wrap.appendChild(btn);
    wrap.appendChild(cap);
    entry = { label: label, sub: sub, cap: cap };

    var map = section.querySelector('.abyss-map');
    if (map && map.parentNode) map.parentNode.insertBefore(wrap, map);
    else (section.querySelector('.container') || section).appendChild(wrap);
    refreshEntry();
  }

  // язык сайта изменился: обновляем кнопку, шаг ритуала и карту
  doc.addEventListener('gildspine:languagechange', function () {
    refreshEntry();
    if (!isOpen || !built) return;
    ui.close.setAttribute('aria-label', t('close'));
    ui.overlay.setAttribute('aria-label', t('dialog'));
    if (state.step === 'result' && state.result) {
      try { makeCard(); } catch (e) { /* остаётся прежняя карта */ }
      showResult(true);
    } else if (typeof state.step === 'number') {
      renderStep();
    }
  });
  window.addEventListener('storage', function (e) { if (e.key === CFG.langKey) refreshEntry(); });

  function ready() {
    injectEntry();
  }
  // блок Бездн статичен, но подстрахуемся и после полной загрузки
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready);
  else ready();
  window.addEventListener('load', ready);

  window.GildspineAbyssPass = {
    version: '1.0.0',
    open: function () { build(); open(); },
    close: close
  };
})();
