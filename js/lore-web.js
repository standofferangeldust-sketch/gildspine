/* ==========================================================================
   GILDSPINE — Stay Gold
   js/lore-web.js  ·  «ПАУТИНА СВЯЗЕЙ // FREQUENCY WEB» (страница Вселенной)

   Интерактивная физическая нейросеть вселенной на HTML5 Canvas:
     • в центре — светящийся узел «ЗОЛОТОЙ СТЕРЖЕНЬ / CORE»; вокруг на упругих
       пружинах парят герои и ключевые места;
     • узлы отталкиваются друг от друга и мягко покачиваются в невесомости;
       любой узел можно схватить мышью или пальцем и потянуть — соседи пружинят следом;
     • клик / тап по узлу приглушает остальных и подсвечивает его связи нитями
       (золото — ось и родство, багрянец — конфликт и тайна, изумруд — союз и резонанс)
       с бегущими световыми импульсами; под канвасом появляется досье и список связей.
   Секция встраивается после блока «Хронология» (#chronicles) или «Бездны» (#abysses).
   Язык RU / EN — из localStorage («gildspine-lang»).

   Подключение:  <script src="js/lore-web.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineLoreWeb) return;

  /* ==========================================================================
     ★★★ УЗЛЫ И СВЯЗИ — РЕДАКТИРУЙТЕ ЗДЕСЬ ★★★

     NODES: id — уникальное имя; type — 'core' | 'hero' | 'place'; color — цвет узла;
            label — короткая подпись на узле; name — полное название в досье;
            role — одна строка-подзаголовок; dossier — досье (2–3 предложения).
            Все тексты — { ru: '…', en: '…' }.
     LINKS: a, b — id узлов; type — 'gold' (ось, родство) | 'crimson' (конфликт, тайна)
            | 'emerald' (союз, резонанс); ru / en — короткое описание отношений.
     Чтобы добавить узел или связь — скопируйте любую строку и поменяйте поля.
     Тексты связей — черновик по мотивам канона: поправьте под свой лор.
     ========================================================================== */
  var NODES = [
    {
      id: 'rod', type: 'core', color: '#ffd700',
      label: { ru: 'ЗОЛОТОЙ СТЕРЖЕНЬ', en: 'GOLDEN ROD' }, name: { ru: 'Золотой Стержень', en: 'The Golden Rod' },
      role: { ru: 'CORE · нить частот, пронизывающая все ярусы', en: 'CORE · the thread of frequencies through every tier' },
      dossier: {
        ru: 'Вертикальная ось мироздания: от Верхнего Мира над Расколом через Каменный Свод и Пустоши до Ядра в сердце мира. Всё в этой паутине так или иначе звучит на его частоте.',
        en: 'The vertical axis of creation: from the Upper World above the Rift, through the Stone Vault and the Wastelands, down to the Core at the heart of the world. Everything in this web resonates on its frequency.'
      }
    },
    {
      id: 'echo', type: 'hero', color: '#fff0b8',
      label: { ru: 'ЭХО', en: 'ECHO' }, name: { ru: 'Эхо', en: 'Echo' },
      role: { ru: 'Рождённая в Ядре', en: 'Born in the Core' },
      dossier: {
        ru: 'Родилась в золотой воронке Ядра в миг аномального всплеска энергии. Её голос — отражение самой частоты, а её происхождение окутано тайной.',
        en: 'Born in the golden funnel of the Core in the moment of an anomalous energy surge. Her voice is a reflection of the frequency itself, and her origin is wrapped in mystery.'
      }
    },
    {
      id: 'caster', type: 'hero', color: '#c9a227',
      label: { ru: 'КАСТЕР', en: 'CASTER' }, name: { ru: 'Кастер', en: 'Caster' },
      role: { ru: 'Певчий с золотой жилой', en: 'The cantor with the golden vein' },
      dossier: {
        ru: 'Певчий, на руке которого горит золотая жила: Первая частота ищет в нём хозяина. Его путь ведёт вниз, к Алой Бездне, где кровь тоже имеет частоту.',
        en: 'A cantor with a golden vein burning on his arm: the First Frequency is looking in him for a master. His path leads down to the Crimson Abyss, where blood has a frequency too.'
      }
    },
    {
      id: 'oni', type: 'hero', color: '#8b0000',
      label: { ru: 'ОНИ', en: 'ONI' }, name: { ru: 'Они', en: 'Oni' },
      role: { ru: 'Хранитель Бункера', en: 'Keeper of the Bunker' },
      dossier: {
        ru: 'Живёт в скрытом Бункере в скалистой расщелине Пустошей и хранит технологии и тайны прошлого. Тот, кто однажды опустил клинок — из любопытства, не из жалости.',
        en: 'Lives in the hidden Bunker in a rocky crevice of the Wastelands and keeps the technologies and secrets of the past. The one who once lowered the blade — out of curiosity, not pity.'
      }
    },
    {
      id: 'astra', type: 'hero', color: '#2ecc71',
      label: { ru: 'АСТРА', en: 'ASTRA' }, name: { ru: 'Астра', en: 'Astra' },
      role: { ru: 'Голос тихой долины', en: 'The voice of the quiet valley' },
      dossier: {
        ru: 'Живёт в Городе Астры — тихом, мудром месте силы, где природа срослась с руинами. Говорит редко, но её молчание весит больше слов.',
        en: 'Lives in the City of Astra — a quiet, wise place of power where nature has merged with the ruins. She speaks rarely, but her silence weighs more than words.'
      }
    },
    {
      id: 'elis', type: 'hero', color: '#9be37a',
      label: { ru: 'ЭЛИС', en: 'ELIS' }, name: { ru: 'Элис', en: 'Elis' },
      role: { ru: 'Хранительница мха и корней', en: 'Keeper of moss and roots' },
      dossier: {
        ru: 'Делит с Астрой тихую долину и светящиеся корни. Для неё Город Астры — не руины, а дом, который помнит.',
        en: 'Shares the quiet valley and the glowing roots with Astra. For her the City of Astra is not a ruin but a home that remembers.'
      }
    },
    {
      id: 'vector', type: 'hero', color: '#c0392b',
      label: { ru: 'ВЕКТОР', en: 'VECTOR' }, name: { ru: 'Вектор', en: 'Vector' },
      role: { ru: 'Хозяин Храма Ритма', en: 'Master of the Temple of Rhythm' },
      dossier: {
        ru: 'Обитает в Храме Ритма — индустриальном логове музыки, вибраций и энергии. Его гул бьёт в такт басу и слышен по всей окраине Пустошей.',
        en: 'Dwells in the Temple of Rhythm — an industrial lair of music, vibration and energy. His hum strikes in time with the bass and is heard across the edge of the Wastelands.'
      }
    },
    {
      id: 'synth', type: 'hero', color: '#7b2cbf',
      label: { ru: 'СИНТ', en: 'SYNTH' }, name: { ru: 'Синт', en: 'Synth' },
      role: { ru: 'Дитя Неоновых Кварталов', en: 'Child of the Neon Quarters' },
      dossier: {
        ru: 'Живёт в перенаселённом, душном и громком техногенном муравейнике под Каменным Сводом, где нет настоящего неба. Его мир — свет вывесок и шум проводов.',
        en: 'Lives in the overcrowded, stifling, loud techno anthill beneath the Stone Vault, where there is no real sky. His world is the glow of signs and the noise of wires.'
      }
    },
    {
      id: 'shadow', type: 'hero', color: '#a09eae',
      label: { ru: 'ТЕНЬ', en: 'SHADOW' }, name: { ru: 'Тень', en: 'Shadow' },
      role: { ru: 'Обитель Ядра', en: 'Dweller of the Core' },
      dossier: {
        ru: 'Обитает в самом нижнем, глубинном уровне — в сердце мира, у источника всей энергии и частот. По преданию, единственный, кто остался там после Раскола.',
        en: 'Dwells on the lowest, deepest level — at the heart of the world, by the source of all energy and frequencies. By legend, the only one who remained there after the Rift.'
      }
    },
    {
      id: 'neon', type: 'place', color: '#7b2cbf',
      label: { ru: 'НЕОН. КВАРТАЛЫ', en: 'NEON QUARTERS' }, name: { ru: 'Неоновые Кварталы', en: 'The Neon Quarters' },
      role: { ru: 'Центр Нижнего Мира', en: 'Centre of the Lower World' },
      dossier: {
        ru: 'Плотный хаотичный кластер кривых башен, трущоб, голографических вывесок и антенн под Каменным Сводом, с которого вниз тянутся светящиеся кабели.',
        en: 'A dense, chaotic cluster of crooked towers, slums, holographic signs and antennas beneath the Stone Vault, from which glowing cables hang down.'
      }
    },
    {
      id: 'astracity', type: 'place', color: '#2ecc71',
      label: { ru: 'ГОРОД АСТРЫ', en: 'CITY OF ASTRA' }, name: { ru: 'Город Астры', en: 'The City of Astra' },
      role: { ru: 'Тихая долина Пустошей', en: 'A quiet valley of the Wastelands' },
      dossier: {
        ru: 'Древний полуразрушенный город среди скал и холмов, оплетённый изумрудным мхом и золотисто-зелёными корнями. Место силы, где природа слилась с руинами.',
        en: 'An ancient, half-ruined city among cliffs and hills, entwined with emerald moss and golden-green roots. A place of power where nature has merged with the ruins.'
      }
    },
    {
      id: 'temple', type: 'place', color: '#a81c1c',
      label: { ru: 'ХРАМ РИТМА', en: 'TEMPLE OF RHYTHM' }, name: { ru: 'Храм Ритма', en: 'The Temple of Rhythm' },
      role: { ru: 'Окраина Пустошей', en: 'Edge of the Wastelands' },
      dossier: {
        ru: 'Остроконечная готическая конструкция из тёмного металла и шипов, окружённая алыми звуковыми волнами, бьющими в такт басу.',
        en: 'A spiked gothic structure of dark metal and thorns surrounded by crimson sound waves that strike in time with the bass.'
      }
    },
    {
      id: 'bunker', type: 'place', color: '#f39c12',
      label: { ru: 'БУНКЕР ОНИ', en: 'ONI’S BUNKER' }, name: { ru: 'Бункер Они', en: 'Oni’s Bunker' },
      role: { ru: 'Скалистая расщелина', en: 'A rocky crevice' },
      dossier: {
        ru: 'Бронированный металлический вход в глубине каньона. Янтарный маяк и антенны выдают убежище лишь тем, кто знает, куда смотреть.',
        en: 'An armoured metal entrance deep in a canyon. An amber beacon and antennas give the shelter away only to those who know where to look.'
      }
    },
    {
      id: 'matrix', type: 'place', color: '#38bdf8',
      label: { ru: 'МАТРИЦА', en: 'THE MATRIX' }, name: { ru: 'Цифровой мир Матрицы', en: 'The Digital World of the Matrix' },
      role: { ru: 'Параллельное измерение', en: 'The parallel dimension' },
      dossier: {
        ru: 'Холодное, стерильное пространство за гранью материального мира: голографическая сфера из линий кода, окружающая всю карту.',
        en: 'A cold, sterile space beyond the edge of the material world: a holographic sphere of lines of code that encloses the entire map.'
      }
    }
  ];

  var LINKS = [
    { a: 'rod', b: 'echo', type: 'gold', ru: 'Эхо родилась у основания Стержня — в золотой воронке Ядра.', en: 'Echo was born at the foot of the Rod — in the golden funnel of the Core.' },
    { a: 'rod', b: 'shadow', type: 'gold', ru: 'Тень живёт у самого источника частот и охраняет его.', en: 'Shadow lives at the very source of frequencies and guards it.' },
    { a: 'rod', b: 'caster', type: 'gold', ru: 'Золотая жила на руке Кастера — отголосок Стержня: Первая частота ищет его.', en: 'The golden vein on Caster’s arm echoes the Rod: the First Frequency seeks him out.' },
    { a: 'rod', b: 'matrix', type: 'crimson', ru: 'Матрица родилась из оборванных частот Стержня — родство, которое никто не признаёт.', en: 'The Matrix was born from the severed frequencies of the Rod — a kinship nobody admits.' },
    { a: 'rod', b: 'temple', type: 'crimson', ru: 'Храм Ритма откликается на гул Ядра, но чья это песня — неизвестно.', en: 'The Temple of Rhythm answers the hum of the Core, but whose song it is remains unknown.' },
    { a: 'echo', b: 'shadow', type: 'crimson', ru: 'Тайна происхождения: Эхо родилась там, где обитает Тень.', en: 'The mystery of origin: Echo was born where Shadow dwells.' },
    { a: 'echo', b: 'caster', type: 'emerald', ru: 'Резонанс: Эхо отзывается на ноту Кастера, как на собственное имя.', en: 'Resonance: Echo answers Caster’s note as if it were her own name.' },
    { a: 'echo', b: 'vector', type: 'crimson', ru: 'Культ Храма Ритма вырос вокруг её рождения — и это тревожит обоих.', en: 'The cult of the Temple of Rhythm grew around her birth — and it troubles them both.' },
    { a: 'echo', b: 'astra', type: 'emerald', ru: 'Астра слышит Эхо сквозь расстояние — тихий союз без слов.', en: 'Astra hears Echo across the distance — a quiet alliance without words.' },
    { a: 'caster', b: 'oni', type: 'crimson', ru: 'Они мог исполнить приговор, но опустил клинок: конфликт, замешанный на любопытстве.', en: 'Oni could have carried out the sentence but lowered the blade: a conflict laced with curiosity.' },
    { a: 'caster', b: 'astra', type: 'emerald', ru: 'Тихая мудрость Астры помогает Кастеру расслышать то, что заглушает хор.', en: 'Astra’s quiet wisdom helps Caster hear what the choir drowns out.' },
    { a: 'caster', b: 'elis', type: 'emerald', ru: 'Элис даёт ему приют в долине, где золото и мох светят вместе.', en: 'Elis gives him shelter in the valley where gold and moss glow together.' },
    { a: 'caster', b: 'vector', type: 'emerald', ru: 'Ритм Вектора и голос Кастера складываются в один резонанс.', en: 'Vector’s rhythm and Caster’s voice fold into a single resonance.' },
    { a: 'oni', b: 'bunker', type: 'gold', ru: 'Бункер — его дом и его хранилище тайн прошлого.', en: 'The Bunker is his home and his vault of the secrets of the past.' },
    { a: 'oni', b: 'shadow', type: 'crimson', ru: 'Они знает о Тени больше, чем говорит: общая тайна Ядра.', en: 'Oni knows more about Shadow than he says: a shared secret of the Core.' },
    { a: 'astra', b: 'elis', type: 'emerald', ru: 'Союз двух хранительниц: тишина и корни держат долину вместе.', en: 'An alliance of two keepers: silence and roots hold the valley together.' },
    { a: 'astra', b: 'astracity', type: 'gold', ru: 'Город Астры помнит её голос и отвечает ей мхом и светом.', en: 'The City of Astra remembers her voice and answers it with moss and light.' },
    { a: 'elis', b: 'astracity', type: 'gold', ru: 'Для Элис руины — не развалины, а дом, который помнит.', en: 'For Elis the ruins are not wreckage but a home that remembers.' },
    { a: 'vector', b: 'temple', type: 'gold', ru: 'Храм — продолжение его самого: металл, шипы и бас.', en: 'The Temple is an extension of himself: metal, thorns and bass.' },
    { a: 'vector', b: 'synth', type: 'emerald', ru: 'Ритм и синтез: их звуки сливаются там, где бас встречает неон.', en: 'Rhythm and synthesis: their sounds merge where bass meets neon.' },
    { a: 'synth', b: 'neon', type: 'gold', ru: 'Неоновые Кварталы — его мир, свет вывесок вместо солнца.', en: 'The Neon Quarters are his world, the glow of signs instead of a sun.' },
    { a: 'synth', b: 'matrix', type: 'emerald', ru: 'Синт чувствует Матрицу как дальнюю родню: резонанс провода и кода.', en: 'Synth feels the Matrix as distant kin: the resonance of wire and code.' },
    { a: 'neon', b: 'matrix', type: 'emerald', ru: 'Кварталы тянут свои кабели к Матрице — союз ради сигнала.', en: 'The Quarters stretch their cables toward the Matrix — an alliance for the sake of signal.' },
    { a: 'temple', b: 'neon', type: 'crimson', ru: 'Басы Храма дрожат под Сводом и будят Кварталы: напряжение двух шумов.', en: 'The Temple’s bass trembles beneath the Vault and wakes the Quarters: the tension of two noises.' },
    { a: 'bunker', b: 'matrix', type: 'crimson', ru: 'Тайны прошлого в Бункере тянутся к Матрице — и это пугает.', en: 'The secrets of the past in the Bunker reach toward the Matrix — and that is frightening.' },
    { a: 'astracity', b: 'bunker', type: 'emerald', ru: 'Тихая долина и надёжное убежище — союзники по молчанию.', en: 'The quiet valley and the secure refuge are allies in silence.' },
    { a: 'shadow', b: 'matrix', type: 'crimson', ru: 'Говорят, Тень отражается в холодных линиях Матрицы.', en: 'They say Shadow is reflected in the cold lines of the Matrix.' }
  ];

  var LINK_TYPES = {
    gold: { rgb: '255,215,0', hex: '#ffd700', ru: 'Ось · родство', en: 'Axis · kinship' },
    crimson: { rgb: '224,58,58', hex: '#e03a3a', ru: 'Конфликт · тайна', en: 'Conflict · mystery' },
    emerald: { rgb: '46,204,113', hex: '#2ecc71', ru: 'Союз · резонанс', en: 'Alliance · resonance' }
  };

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';
  var IS_MOBILE = window.innerWidth < 768 || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* ==========================================================================
     ТЕКСТЫ И УТИЛИТЫ
     ========================================================================== */
  var TXT = {
    ru: {
      eyebrow: '// СЕТЬ ЧАСТОТ', title: 'ПАУТИНА СВЯЗЕЙ', sub: 'FREQUENCY WEB',
      lead: 'Живая нейросеть вселенной. Тяните узлы — паутина пружинит; нажмите на героя или место, чтобы увидеть его связи.',
      aria: 'Интерактивная паутина связей вселенной GILDSPINE. Стрелки влево и вправо — выбор узла, Escape — сброс.',
      hint: 'Нажмите на узел — появится досье и его связи. Узлы можно хватать и тянуть.',
      links: 'КЛЮЧЕВЫЕ СВЯЗИ', legend: 'НИТИ', hero: 'ГЕРОЙ', place: 'МЕСТО', core: 'ЯДРО', reset: 'СБРОСИТЬ ВЫБОР', with: 'с'
    },
    en: {
      eyebrow: '// FREQUENCY NETWORK', title: 'FREQUENCY WEB', sub: 'WEB OF CONNECTIONS',
      lead: 'The living neural net of the universe. Drag the nodes — the web springs back; tap a hero or a place to see its connections.',
      aria: 'Interactive web of connections of the GILDSPINE universe. Left and right arrows pick a node, Escape resets.',
      hint: 'Tap a node to open its dossier and connections. Nodes can be grabbed and pulled.',
      links: 'KEY CONNECTIONS', legend: 'THREADS', hero: 'HERO', place: 'PLACE', core: 'CORE', reset: 'CLEAR SELECTION', with: 'with'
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

  function t(k) { return (TXT[lang()] || TXT.ru)[k] || k; }
  function loc(f) { return f && typeof f === 'object' ? (f[lang()] || f.ru) : f; }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function hexRgb(hex) {
    var n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // тёмные цвета (багровый) для свечения и обводки делаем светлее
  function bright(rgb) {
    var lum = (rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114);
    var k = lum < 90 ? 1.9 : 1;
    return [Math.min(255, Math.round(rgb[0] * k + (k > 1 ? 40 : 0))), Math.min(255, Math.round(rgb[1] * k + (k > 1 ? 14 : 0))), Math.min(255, Math.round(rgb[2] * k + (k > 1 ? 14 : 0)))];
  }

  var sprites = {};
  function glowSprite(rgb) {
    var key = rgb.join(',');
    if (sprites[key]) return sprites[key];
    var c = doc.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + key + ',.95)');
    gr.addColorStop(0.3, 'rgba(' + key + ',.4)');
    gr.addColorStop(1, 'rgba(' + key + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    sprites[key] = c;
    return c;
  }

  /* Цикл анимации: только пока канвас виден и вкладка активна */
  function runner(target, step, fps) {
    var raf = 0;
    var last = 0;
    var on = false;
    var inView = true;
    var vis = !doc.hidden;
    var minI = fps ? 1000 / fps - 2 : 0;
    function frame(now) {
      if (!on) return;
      raf = window.requestAnimationFrame(frame);
      var dt = now - last;
      if (dt < minI) return;
      last = now;
      step(Math.min(dt / 1000, 0.033), now / 1000);
    }
    function sync() {
      var should = inView && vis;
      if (should && !on) { on = true; last = performance.now(); raf = window.requestAnimationFrame(frame); }
      else if (!should && on) { on = false; window.cancelAnimationFrame(raf); }
    }
    if (typeof window.IntersectionObserver === 'function') {
      new window.IntersectionObserver(function (e) { inView = e[0].isIntersecting; sync(); }, { threshold: 0 }).observe(target);
    }
    doc.addEventListener('visibilitychange', function () { vis = !doc.hidden; sync(); });
    return { start: sync };
  }

  /* ==========================================================================
     СТИЛИ
     ========================================================================== */
  var CSS = [
    ".lw{position:relative;padding:clamp(2.4rem,6vw,4.5rem) 0;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8}",
    '.lw *{box-sizing:border-box}',
    '.lw__inner{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '.lw__head{text-align:center;margin-bottom:1.6rem}',
    '.lw__eyebrow{margin:0 0 .6rem;font-size:.7rem;font-weight:500;letter-spacing:.3em;color:#7b2cbf;text-shadow:0 0 12px rgba(123,44,191,.7)}',
    ".lw__title{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.5rem,1rem + 2.4vw,2.6rem);font-weight:700;letter-spacing:.14em;line-height:1.25;color:#e9e6df;text-shadow:0 0 28px rgba(201,162,39,.3)}",
    '.lw__sub{margin:.5rem 0 0;font-size:.78rem;font-weight:600;letter-spacing:.34em;color:#ffd700;text-shadow:0 0 14px rgba(255,215,0,.5)}',
    '.lw__lead{max-width:64ch;margin:1rem auto 0;font-size:.88rem;line-height:1.7;color:#a09eae}',

    /* поле */
    '.lw__field{position:relative;height:460px;overflow:hidden;border-radius:16px;border:1px solid rgba(201,162,39,.45);background:#0a0a0f;',
    'box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 0 60px rgba(0,0,0,.6);touch-action:pan-y;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    '@media (min-width:768px){.lw__field{height:560px}}',
    '.lw__field canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block;outline:none}',
    '.lw__field canvas:focus-visible{outline:2px solid #e6c457;outline-offset:-3px}',
    '.lw__field.is-hover{cursor:pointer}.lw__field.is-drag{cursor:grabbing}',
    '.lw__legend{position:absolute;left:.7rem;bottom:.6rem;display:flex;flex-wrap:wrap;gap:.3rem .9rem;max-width:calc(100% - 1.4rem);padding:.35rem .7rem;pointer-events:none;border-radius:999px;',
    'font-size:.58rem;letter-spacing:.1em;color:#a09eae;background:rgba(10,10,15,.72);border:1px solid rgba(255,255,255,.1)}',
    '.lw__legend i{display:inline-block;width:14px;height:3px;margin-right:.4rem;vertical-align:middle;border-radius:2px;background:var(--c)}',

    /* карточка досье под канвасом */
    '.lw__card{position:relative;margin-top:1rem;padding:clamp(1.1rem,3.5vw,1.8rem);border-radius:14px;border:1px solid rgba(255,255,255,.08);border-left:3px solid var(--nc,#c9a227);',
    'background:linear-gradient(180deg,rgba(24,24,36,.95),rgba(12,12,19,.98));box-shadow:0 14px 40px rgba(0,0,0,.45)}',
    '.lw__tag{margin:0 0 .4rem;font-size:.66rem;font-weight:700;letter-spacing:.26em;color:var(--nc,#c9a227)}',
    ".lw__name{margin:0 0 .3rem;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.2rem,1rem + 1.2vw,1.8rem);font-weight:700;letter-spacing:.08em;color:#f1ece0;overflow-wrap:anywhere}",
    '.lw__role{margin:0 0 .9rem;font-size:.76rem;letter-spacing:.06em;color:#a09eae}',
    '.lw__dossier{margin:0 0 1.1rem;font-size:.92rem;line-height:1.8;color:#cfc8ae}',
    '.lw__h{margin:0 0 .7rem;font-size:.64rem;font-weight:700;letter-spacing:.24em;color:#8d8670}',
    '.lw__list{margin:0;padding:0;list-style:none;display:grid;gap:.6rem}',
    '@media (min-width:900px){.lw__list{grid-template-columns:1fr 1fr;gap:.7rem 1.4rem}}',
    '.lw__li{display:flex;gap:.7rem;align-items:flex-start;padding:.6rem .7rem;border-radius:10px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)}',
    '.lw__dot{flex:0 0 10px;width:10px;height:10px;margin-top:.35rem;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c)}',
    '.lw__who{display:inline;padding:0;margin:0 .35rem 0 0;font:inherit;font-size:.8rem;font-weight:800;letter-spacing:.06em;color:var(--c);cursor:pointer;background:none;border:0;border-bottom:1px dashed var(--c)}',
    '.lw__who:hover{color:#fff}',
    '.lw__who:focus-visible,.lw__reset:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '.lw__txt{font-size:.8rem;line-height:1.65;color:#bdb8a3}',
    '.lw__kind{display:block;margin-bottom:.15rem;font-size:.58rem;font-weight:600;letter-spacing:.16em;color:#8d8670}',
    '.lw__hint{margin:0;font-size:.86rem;line-height:1.7;color:#a09eae}',
    '.lw__reset{margin-top:1rem;min-height:40px;padding:0 1rem;font:inherit;font-size:.68rem;font-weight:700;letter-spacing:.14em;color:#e6c457;cursor:pointer;',
    'background:rgba(10,10,15,.7);border:1px solid rgba(201,162,39,.5);border-radius:999px}',
    '.lw__reset:hover{color:#fff;border-color:#e6c457}',
    '@media (prefers-reduced-motion:reduce){.lw *{transition-duration:.01ms!important}}',
    '@media print{.lw{display:none!important}}'
  ].join('');

  var styled = false;
  function injectStyle() {
    if (styled) return;
    styled = true;
    var s = doc.createElement('style');
    s.id = 'lw-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ГРАФ: состояние и физика пружин
     ========================================================================== */
  var byId = {};
  var nodes = [];
  var links = [];
  var adj = {};            // id → [индексы связей]
  var sel = null;          // выбранный узел
  var selT = 0;            // плавная «глубина» приглушения 0..1
  var ctx = null;
  var W = 1;
  var H = 1;
  var DPR = 1;
  var scale = 1;
  var bg = null;
  var drag = null;         // { node, ox, oy, moved, t0, id }
  var hover = null;
  var pointer = { x: 0, y: 0 };
  var field = null;
  var canvas = null;

  function prepare() {
    NODES.forEach(function (d, i) {
      var rgb = hexRgb(d.color);
      var n = {
        d: d, id: d.id, i: i, rgb: rgb, glow: bright(rgb),
        x: 0, y: 0, vx: 0, vy: 0, r: d.type === 'core' ? 22 : (d.type === 'hero' ? 12 : 10),
        m: d.type === 'core' ? 4 : 1, ph: Math.random() * 6.28, fx: 0.25 + Math.random() * 0.35, fy: 0.22 + Math.random() * 0.35
      };
      byId[d.id] = n;
      nodes.push(n);
      adj[d.id] = [];
    });
    LINKS.forEach(function (l, i) {
      var a = byId[l.a];
      var b = byId[l.b];
      if (!a || !b) return;
      var lk = { a: a, b: b, d: l, type: LINK_TYPES[l.type] || LINK_TYPES.gold, rest: 100, ph: Math.random() };
      links.push(lk);
      adj[a.id].push(links.length - 1);
      adj[b.id].push(links.length - 1);
    });
  }

  // стартовая раскладка: герои на внутреннем кольце, места — на внешнем
  function layout() {
    var cx = W / 2;
    var cy = H / 2;
    var minD = Math.min(W, H);
    var heroes = nodes.filter(function (n) { return n.d.type === 'hero'; });
    var places = nodes.filter(function (n) { return n.d.type === 'place'; });
    byId.rod.x = cx; byId.rod.y = cy;
    var rx = W * (IS_MOBILE ? 0.3 : 0.27);
    var ry = H * 0.29;
    heroes.forEach(function (n, i) {
      var a = (i / heroes.length) * Math.PI * 2 - Math.PI / 2;
      n.x = cx + Math.cos(a) * rx;
      n.y = cy + Math.sin(a) * ry;
    });
    var rx2 = W * (IS_MOBILE ? 0.43 : 0.42);
    var ry2 = H * 0.43;
    places.forEach(function (n, i) {
      var a = (i / places.length) * Math.PI * 2 - Math.PI / 2 + 0.35;
      n.x = cx + Math.cos(a) * rx2;
      n.y = cy + Math.sin(a) * ry2;
    });
    nodes.forEach(function (n) { n.vx = 0; n.vy = 0; });
    links.forEach(function (l) {
      var d = Math.hypot(l.a.x - l.b.x, l.a.y - l.b.y);
      l.rest = clamp(d * 0.9, 46, 460);              // длина пружины = стартовое расстояние
    });
  }

  function physics(dt, time) {
    var s2 = scale * scale;
    var cx = W / 2;
    var cy = H / 2;
    var steps = 2;
    var h = dt / steps;
    var i;
    var j;
    for (var st = 0; st < steps; st++) {
      // отталкивание: узлы не слипаются
      for (i = 0; i < nodes.length; i++) {
        var A = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          var B = nodes[j];
          var dx = A.x - B.x;
          var dy = A.y - B.y;
          var d2 = dx * dx + dy * dy + 160;
          var d = Math.sqrt(d2);
          var f = (3.4e5 * s2) / d2;
          if (f > 700) f = 700;
          var fx = dx / d * f;
          var fy = dy / d * f;
          A.vx += fx / A.m * h; A.vy += fy / A.m * h;
          B.vx -= fx / B.m * h; B.vy -= fy / B.m * h;
        }
      }
      // пружины связей
      for (i = 0; i < links.length; i++) {
        var L = links[i];
        var ddx = L.b.x - L.a.x;
        var ddy = L.b.y - L.a.y;
        var dd = Math.sqrt(ddx * ddx + ddy * ddy) + 0.001;
        var disp = dd - L.rest * scale;
        var a = 22 * disp;                           // упругость
        var ux = ddx / dd;
        var uy = ddy / dd;
        L.a.vx += ux * a / L.a.m * h; L.a.vy += uy * a / L.a.m * h;
        L.b.vx -= ux * a / L.b.m * h; L.b.vy -= uy * a / L.b.m * h;
      }
      // притяжение к центру, дрейф в невесомости, мягкие стенки, затухание
      var damp = Math.exp(-3.1 * h);
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (drag && drag.node === n) continue;
        var g = n.d.type === 'core' ? 46 : 2.6;
        n.vx += (cx - n.x) * g * h / n.m;
        n.vy += (cy - n.y) * g * h / n.m;
        if (!reduced()) {
          n.vx += Math.sin(time * n.fx + n.ph) * 16 * h;
          n.vy += Math.cos(time * n.fy + n.ph * 1.3) * 16 * h;
        }
        var mx = 34;
        if (n.x < mx) n.vx += (mx - n.x) * 90 * h; else if (n.x > W - mx) n.vx -= (n.x - (W - mx)) * 90 * h;
        if (n.y < mx) n.vy += (mx - n.y) * 90 * h; else if (n.y > H - mx - 14) n.vy -= (n.y - (H - mx - 14)) * 90 * h;
        n.vx *= damp;
        n.vy *= damp;
        n.x += n.vx * h;
        n.y += n.vy * h;
      }
    }
  }

  /* ==========================================================================
     ВЫБОР УЗЛА
     ========================================================================== */
  var hlNodes = {};
  var hlLinks = {};

  function select(id) {
    sel = id && byId[id] ? byId[id] : null;
    hlNodes = {};
    hlLinks = {};
    if (sel) {
      hlNodes[sel.id] = true;
      adj[sel.id].forEach(function (li) {
        hlLinks[li] = true;
        var l = links[li];
        hlNodes[l.a === sel ? l.b.id : l.a.id] = true;
      });
    }
    renderCard();
  }

  /* ==========================================================================
     ОТРИСОВКА
     ========================================================================== */
  function buildBg() {
    bg = doc.createElement('canvas');
    bg.width = Math.round(W * DPR);
    bg.height = Math.round(H * DPR);
    var g = bg.getContext('2d');
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.fillStyle = '#0a0a0f';
    g.fillRect(0, 0, W, H);
    var r1 = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.6);
    r1.addColorStop(0, 'rgba(255,215,0,.12)');
    r1.addColorStop(0.5, 'rgba(123,44,191,.06)');
    r1.addColorStop(1, 'rgba(10,10,15,0)');
    g.fillStyle = r1;
    g.fillRect(0, 0, W, H);
    var r2 = g.createRadialGradient(W, H, 0, W, H, Math.max(W, H) * 0.7);
    r2.addColorStop(0, 'rgba(139,0,0,.16)');
    r2.addColorStop(1, 'rgba(139,0,0,0)');
    g.fillStyle = r2;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(201,162,39,.07)';          // кольца-«частоты» вокруг центра
    g.lineWidth = 1;
    for (var k = 1; k <= 4; k++) {
      g.beginPath();
      g.arc(W / 2, H / 2, k * Math.min(W, H) * 0.14, 0, Math.PI * 2);
      g.stroke();
    }
    for (var i = 0; i < 70; i++) {                   // космическая пыль
      g.fillStyle = 'rgba(255,246,214,' + (0.05 + Math.random() * 0.18).toFixed(2) + ')';
      g.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2);
    }
  }

  function draw(dt, time) {
    // плавное приглушение при выборе
    var target = sel ? 1 : 0;
    selT += (target - selT) * Math.min(1, dt * 6);

    ctx.drawImage(bg, 0, 0, W, H);

    var i;
    // нити
    for (i = 0; i < links.length; i++) {
      var L = links[i];
      var on = !!hlLinks[i];
      var rgb = L.type.rgb;
      var base = 0.22;
      var alpha = sel ? (on ? 0.95 : base * (1 - selT * 0.8)) : base;
      var w = on ? 2.2 : 1;
      if (on) {                                      // широкая бледная нить вместо свечения
        ctx.strokeStyle = 'rgba(' + rgb + ',.2)';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(L.a.x, L.a.y); ctx.lineTo(L.b.x, L.b.y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(L.a.x, L.a.y); ctx.lineTo(L.b.x, L.b.y); ctx.stroke();
    }

    // световые импульсы по нитям
    var spr;
    for (i = 0; i < links.length; i++) {
      var P = links[i];
      var hot = !!hlLinks[i];
      if (sel && !hot && selT > 0.6) continue;
      var speed = hot ? 0.55 : 0.16;
      var from = P.a;
      var to = P.b;
      if (hot && sel === P.b) { from = P.b; to = P.a; }      // импульсы бегут от выбранного узла
      var count = hot ? 2 : 1;
      spr = glowSprite(hexRgb(P.type.hex));
      for (var q = 0; q < count; q++) {
        var u = (time * speed + P.ph + q / count) % 1;
        var px = from.x + (to.x - from.x) * u;
        var py = from.y + (to.y - from.y) * u;
        var sz = hot ? 20 : 11;
        ctx.globalAlpha = hot ? 1 : 0.55 * (1 - selT * 0.7);
        ctx.drawImage(spr, px - sz / 2, py - sz / 2, sz, sz);
      }
    }
    ctx.globalAlpha = 1;

    // узлы
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var lit = !sel || hlNodes[n.id];
      var a = sel ? (lit ? 1 : 1 - selT * 0.72) : 1;
      var isSel = n === sel;
      var rr = n.r * (isSel ? 1.25 : (n === hover ? 1.12 : 1)) * (IS_MOBILE ? 0.92 : 1);
      var gs = glowSprite(n.glow);
      var gsz = rr * (n.d.type === 'core' ? 6.5 : 4.6) * (isSel ? 1.3 : 1);
      ctx.globalAlpha = a * (n.d.type === 'core' ? 0.95 : 0.7);
      ctx.drawImage(gs, n.x - gsz / 2, n.y - gsz / 2, gsz, gsz);
      ctx.globalAlpha = a;

      ctx.fillStyle = '#0d0c12';
      ctx.strokeStyle = 'rgb(' + n.glow.join(',') + ')';
      ctx.lineWidth = isSel ? 3 : 2;
      ctx.beginPath();
      if (n.d.type === 'place') {                     // места — ромбы
        ctx.moveTo(n.x, n.y - rr * 1.25); ctx.lineTo(n.x + rr * 1.25, n.y);
        ctx.lineTo(n.x, n.y + rr * 1.25); ctx.lineTo(n.x - rr * 1.25, n.y);
        ctx.closePath();
      } else {
        ctx.arc(n.x, n.y, rr, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();

      if (n.d.type === 'core') {                      // ядро: вращающееся кольцо и яркая сердцевина
        ctx.strokeStyle = 'rgba(255,215,0,' + (0.6 * a).toFixed(2) + ')';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 7]);
        ctx.beginPath();
        ctx.arc(n.x, n.y, rr + 8, time * 0.6, time * 0.6 + Math.PI * 1.6);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,240,184,' + (0.7 + 0.3 * Math.sin(time * 2)).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(n.x, n.y, rr * 0.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgb(' + n.glow.join(',') + ')';
        ctx.beginPath(); ctx.arc(n.x, n.y, rr * 0.32, 0, Math.PI * 2); ctx.fill();
      }

      if (isSel) {                                    // расходящееся кольцо у выбранного
        var ph = (time * 0.8) % 1;
        ctx.strokeStyle = 'rgba(' + n.glow.join(',') + ',' + ((1 - ph) * 0.8).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(n.x, n.y, rr + 6 + ph * 22, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.fillStyle = 'rgba(241,236,224,' + (a * (lit ? 0.95 : 0.8)).toFixed(2) + ')';
      ctx.font = '600 ' + (IS_MOBILE ? 9 : 11) + 'px ' + "'JetBrains Mono',ui-monospace,monospace";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(loc(n.d.label), n.x, n.y + rr * (n.d.type === 'place' ? 1.35 : 1.0) + 7);
    }
    ctx.globalAlpha = 1;
  }

  function frame(dt, time) {
    if (drag) {                                       // схваченный узел следует за пальцем / мышью
      var n = drag.node;
      var tx = pointer.x - drag.ox;
      var ty = pointer.y - drag.oy;
      var nx = n.x + (tx - n.x) * Math.min(1, dt * 22);
      var ny = n.y + (ty - n.y) * Math.min(1, dt * 22);
      n.vx = (nx - n.x) / Math.max(dt, 0.001);
      n.vy = (ny - n.y) / Math.max(dt, 0.001);
      n.x = clamp(nx, 16, W - 16);
      n.y = clamp(ny, 16, H - 16);
    }
    physics(dt, time);
    draw(dt, time);
  }

  /* ==========================================================================
     ВВОД: мышь, касание (узлы можно хватать, страница при этом не прокручивается)
     ========================================================================== */
  function hitTest(x, y, extra) {
    var best = null;
    var bd = 1e9;
    for (var i = nodes.length - 1; i >= 0; i--) {
      var n = nodes[i];
      var d = Math.hypot(n.x - x, n.y - y);
      var lim = n.r * 1.25 + extra;
      if (d < lim && d < bd) { best = n; bd = d; }
    }
    return best;
  }

  function local(cx, cy) {
    var r = canvas.getBoundingClientRect();
    return { x: cx - r.left, y: cy - r.top };
  }

  function startDrag(n, p, id) {
    drag = { node: n, ox: p.x - n.x, oy: p.y - n.y, moved: 0, t0: performance.now(), id: id, sx: p.x, sy: p.y };
    pointer.x = p.x;
    pointer.y = p.y;
    field.classList.add('is-drag');
  }

  function endDrag() {
    if (!drag) return;
    var d = drag;
    drag = null;
    field.classList.remove('is-drag');
    if (d.moved < 7 && performance.now() - d.t0 < 450) select(sel === d.node ? null : d.node.id);   // тап / клик — выбор узла
    else if (!reduced()) { d.node.vx *= 0.5; d.node.vy *= 0.5; }
  }

  function bindInput() {
    // мышь
    canvas.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      var p = local(e.clientX, e.clientY);
      var n = hitTest(p.x, p.y, 8);
      if (n) { startDrag(n, p, 'mouse'); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* не критично */ } }
      else if (sel) select(null);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var p = local(e.clientX, e.clientY);
      if (drag && drag.id === 'mouse') {
        pointer.x = p.x;
        pointer.y = p.y;
        drag.moved = Math.max(drag.moved, Math.hypot(p.x - drag.sx, p.y - drag.sy));
      } else {
        hover = hitTest(p.x, p.y, 6);
        field.classList.toggle('is-hover', !!hover);
      }
    });
    canvas.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') endDrag(); });
    canvas.addEventListener('pointercancel', function () { endDrag(); });
    canvas.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !drag) { hover = null; field.classList.remove('is-hover'); } });

    // касание: touchstart / touchmove неблокирующие только вне узлов — страница свободно прокручивается
    canvas.addEventListener('touchstart', function (e) {
      if (drag || !e.changedTouches.length) return;
      var tc = e.changedTouches[0];
      var p = local(tc.clientX, tc.clientY);
      var n = hitTest(p.x, p.y, 16);
      if (!n) return;
      e.preventDefault();
      startDrag(n, p, tc.identifier);
    }, { passive: false });
    canvas.addEventListener('touchmove', function (e) {
      if (!drag || drag.id === 'mouse') return;
      for (var i = 0; i < e.changedTouches.length; i++) {
        var tc = e.changedTouches[i];
        if (tc.identifier !== drag.id) continue;
        e.preventDefault();
        var p = local(tc.clientX, tc.clientY);
        pointer.x = p.x;
        pointer.y = p.y;
        drag.moved = Math.max(drag.moved, Math.hypot(p.x - drag.sx, p.y - drag.sy));
      }
    }, { passive: false });
    function touchEnd(e) {
      if (!drag || drag.id === 'mouse') return;
      for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === drag.id) { endDrag(); return; }
    }
    canvas.addEventListener('touchend', touchEnd);
    canvas.addEventListener('touchcancel', touchEnd);

    // клавиатура: стрелки — следующий / предыдущий узел
    canvas.addEventListener('keydown', function (e) {
      var idx = sel ? sel.i : -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (idx + 1) % nodes.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (idx + nodes.length - 1) % nodes.length;
      else if (e.key === 'Escape') { select(null); return; }
      else return;
      e.preventDefault();
      select(nodes[idx].id);
    });
  }

  /* ==========================================================================
     КАРТОЧКА ДОСЬЕ ПОД КАНВАСОМ
     ========================================================================== */
  var ui = {};

  function renderLegend() {
    ui.legend.textContent = '';
    ['gold', 'crimson', 'emerald'].forEach(function (k) {
      var s = el('span');
      var i = doc.createElement('i');
      i.style.setProperty('--c', LINK_TYPES[k].hex);
      s.appendChild(i);
      s.appendChild(doc.createTextNode(LINK_TYPES[k][lang()] || LINK_TYPES[k].ru));
      ui.legend.appendChild(s);
    });
  }

  function renderCard() {
    var card = ui.card;
    card.textContent = '';
    if (!sel) {
      card.style.setProperty('--nc', '#c9a227');
      card.appendChild(el('p', 'lw__tag', t('legend')));
      card.appendChild(el('p', 'lw__hint', t('hint')));
      return;
    }
    var d = sel.d;
    var color = 'rgb(' + sel.glow.join(',') + ')';
    card.style.setProperty('--nc', color);
    card.appendChild(el('p', 'lw__tag', t(d.type)));
    card.appendChild(el('h3', 'lw__name', loc(d.name)));
    card.appendChild(el('p', 'lw__role', loc(d.role)));
    card.appendChild(el('p', 'lw__dossier', loc(d.dossier)));
    card.appendChild(el('h4', 'lw__h', t('links') + ' · ' + adj[sel.id].length));
    var ul = el('ul', 'lw__list');
    adj[sel.id].forEach(function (li) {
      var l = links[li];
      var other = l.a === sel ? l.b : l.a;
      var row = el('li', 'lw__li');
      var dot = el('span', 'lw__dot');
      dot.style.setProperty('--c', l.type.hex);
      var body = el('span', 'lw__txt');
      body.appendChild(el('span', 'lw__kind', l.type[lang()] || l.type.ru));
      var who = el('button', 'lw__who', loc(other.d.name));
      who.type = 'button';
      who.style.setProperty('--c', l.type.hex);
      who.addEventListener('click', function () { select(other.id); });
      body.appendChild(who);
      body.appendChild(doc.createTextNode(loc({ ru: l.d.ru, en: l.d.en })));
      row.appendChild(dot);
      row.appendChild(body);
      ul.appendChild(row);
    });
    card.appendChild(ul);
    var reset = el('button', 'lw__reset', t('reset'));
    reset.type = 'button';
    reset.addEventListener('click', function () { select(null); });
    card.appendChild(reset);
  }

  function labels() {
    ui.eyebrow.textContent = t('eyebrow');
    ui.title.textContent = t('title');
    ui.sub.textContent = t('sub');
    ui.lead.textContent = t('lead');
    canvas.setAttribute('aria-label', t('aria'));
    renderLegend();
    renderCard();
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ И ЗАПУСК
     ========================================================================== */
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2);
    var oldW = W;
    var oldH = H;
    W = Math.max(1, field.clientWidth);
    H = Math.max(1, field.clientHeight);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx = canvas.getContext('2d');
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scale = clamp(Math.min(W, H) / 500, 0.6, 1.3);
    buildBg();
    if (oldW <= 1) { layout(); return; }
    // при изменении размера узлы переносятся пропорционально
    var kx = W / oldW;
    var ky = H / oldH;
    nodes.forEach(function (n) { n.x *= kx; n.y *= ky; });
  }

  function place(section) {
    var anchor = doc.getElementById('chronicles') || doc.getElementById('abysses') || doc.getElementById('archive');
    if (anchor && anchor.parentNode) { anchor.parentNode.insertBefore(section, anchor.nextSibling); return true; }
    var footer = doc.querySelector('.site-footer, footer');
    if (footer && footer.parentNode) { footer.parentNode.insertBefore(section, footer); return true; }
    (doc.querySelector('main') || doc.body).appendChild(section);
    return true;
  }

  function pageKey() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return f.replace(/\.html?$/, '') || 'index';
  }

  var started = false;
  function init() {
    if (started || doc.getElementById('lore-web')) return;
    var hasAnchor = !!(doc.getElementById('chronicles') || doc.getElementById('abysses') || doc.getElementById('archive'));
    var key = pageKey();
    if (!hasAnchor && key !== 'lore' && key !== 'universe') return;
    started = true;
    injectStyle();
    prepare();

    var section = el('section', 'lw');
    section.id = 'lore-web';
    section.setAttribute('aria-labelledby', 'lw-title');
    var inner = el('div', 'lw__inner');
    var head = el('header', 'lw__head');
    ui.eyebrow = el('p', 'lw__eyebrow');
    ui.title = el('h2', 'lw__title');
    ui.title.id = 'lw-title';
    ui.sub = el('p', 'lw__sub');
    ui.lead = el('p', 'lw__lead');
    head.appendChild(ui.eyebrow);
    head.appendChild(ui.title);
    head.appendChild(ui.sub);
    head.appendChild(ui.lead);

    field = el('div', 'lw__field');
    canvas = doc.createElement('canvas');
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    ui.legend = el('div', 'lw__legend');
    field.appendChild(canvas);
    field.appendChild(ui.legend);

    ui.card = el('div', 'lw__card');
    ui.card.setAttribute('aria-live', 'polite');

    inner.appendChild(head);
    inner.appendChild(field);
    inner.appendChild(ui.card);
    section.appendChild(inner);
    place(section);

    resize();
    labels();
    bindInput();

    var timer = 0;
    var onSize = function () { window.clearTimeout(timer); timer = window.setTimeout(resize, 120); };
    if (typeof window.ResizeObserver === 'function') new window.ResizeObserver(onSize).observe(field);
    else window.addEventListener('resize', onSize);

    // перед запуском даём графу «устояться», чтобы он не дёргался на старте
    for (var i = 0; i < 40; i++) physics(1 / 60, i / 60);

    if (reduced()) { draw(0, 0); return; }
    runner(field, frame, 60).start();
  }

  doc.addEventListener('gildspine:languagechange', function () { if (started) { labels(); if (reduced()) draw(0, 0); } });
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY && started) labels(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineLoreWeb = {
    version: '1.0.0',
    select: function (id) { if (started) select(id); },
    nodes: NODES.map(function (n) { return n.id; })
  };
})();
