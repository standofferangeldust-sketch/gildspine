/* ==========================================================================
   GILDSPINE — Stay Gold
   js/gild-tops.js  ·  10 тематических Топов с авто-чартами, обложками и шерингом

   • Топы вставляются по страницам (определяются по location.pathname):
       index    → #1 «Вход в мир: 3 главных трека», #2 «Ключевые главы для старта» (выбор автора)
       music    → #3 «Народный чарт треков» (авто, по голосам со страниц треков),
                  #4 «Топ релизов по атмосфере» (номинации с обложками)
       book     → #5 «Народный рейтинг глав» (авто, по голосам со страниц глав),
                  #6 «Топ-5 знаковых цитат»
       universe → #7 «Опаснейшие локации», #8 «Ключевые фигуры и силы»  (lore.html — тоже Вселенная)
       media    → #9 «Топ-5 артов и обложек»
       donate   → #10 «Топ-10 Свидетелей и Меценатов»
   • Голосование — только на track.html («✦ ОТДАТЬ ГОЛОС ЗА ТРЕК») и chapter.html
     («✦ ОТДАТЬ ГОЛОС ЗА ГЛАВУ»). Внутри таблиц топов кнопок голосования нет: голоса суммируются
     с базовыми очками, хранятся в localStorage и сами перестраивают места.
   • Названия, ссылки и обложки (cover / image / artwork) берутся из js/data.js
     (window.GILDSPINE_DATA / window.GildspineData / window.TRACKS) и из конфига.
     Нет обложки или картинка не загрузилась → тёмно-золотой герб GILDSPINE (без битых иконок).
   • Кнопка «✦ ПОДЕЛИТЬСЯ» у каждого топа: постер 800×1000 на Canvas (скачать PNG для поста / сторис)
     + репост в Telegram, VK, WhatsApp, X и системное меню шеринга смартфона.
   • Язык RU / EN — из localStorage («gildspine-lang» / «gildspine_lang» / «lang»).

   Подключение (после js/data.js, на всех страницах из списка выше + track.html и chapter.html):
     <script src="js/gild-tops.js" defer></script>
   ========================================================================== */

/* ==========================================================================
   ★★★ НАСТРОЙКИ: GILD_TOPS_CONFIG — МЕНЯЙТЕ ЗДЕСЬ ★★★

   storageKey — ключ localStorage для голосов;
   siteUrl    — адрес сайта для ссылок шеринга (например 'https://ваш-ник.github.io/gildspine');
                пустая строка — берётся адрес текущей страницы;
   chartSize  — сколько мест показывать в авто-чартах;
   baseVotes  — БАЗОВЫЕ ОЧКИ: { tracks: { 'track-1': 12 }, chapters: { 'b1-ch1': 30 } }.
                К ним прибавляется голос посетителя (1 голос на трек / главу в этом браузере);
   tracks / chapters — ручные записи, если пункта нет в js/data.js:
                { id: 'track-9', titleRu: '…', titleEn: '…', cover: 'assets/images/…jpg' };

   Типы топов:
     picks       — выбор автора: kind 'track' | 'chapter', picks: [{ id, descRu, descEn }];
     chart       — авто-чарт по голосам: kind 'track' | 'chapter';
     nominations — номинации: nominations: [{ id, titleRu, titleEn, ranking: [id, id, id] }];
     quotes      — цитаты: items: [{ textRu, textEn, srcRu, srcEn }];
     list        — рейтинг мест / фигур: items: [{ titleRu, titleEn, subRu, subEn, descRu, descEn, level, tagRu, tagEn }];
     art         — витрина артов: items: [{ titleRu, titleEn, subRu, subEn, image }],
                   fillFromData: true — дополнить обложками треков из data.js до 5 штук;
     patrons     — пьедестал меценатов: items: [{ name, statusRu, statusEn, amount, isFree }].
   Все тексты ниже — шаблоны: замените их своими.
   ========================================================================== */
var GILD_TOPS_CONFIG = {

  storageKey: 'gildspine-tops-votes',
  siteUrl: '',
  chartSize: 10,

  baseVotes: { tracks: {}, chapters: {} },
  tracks: [],
  chapters: [],

  tops: [

    /* ---------------------------- ГЛАВНАЯ ---------------------------- */
    {
      id: 'top1', n: 1, page: 'index', type: 'picks', kind: 'track', badge: 'author',
      titleRu: 'Вход в мир: 3 главных трека для старта', titleEn: 'Entering the World: 3 Essential Tracks to Start With',
      subRu: 'Выбор автора. Названия и обложки подтягиваются из js/data.js.', subEn: 'The author’s pick. Titles and covers are pulled from js/data.js.',
      picks: [
        { id: 'track-4', descRu: 'Самый свежий вход во вселенную: тяжёлый бас и первая нота истории.', descEn: 'The freshest way into the universe: heavy bass and the first note of the story.' },
        { id: 'track-3', descRu: 'Тёмная глубина: здесь слышна тишина Бездны.', descEn: 'Gloomy depth: this is where you can hear the silence of the Abyss.' },
        { id: 'track-2', descRu: 'Самый прямой разговор на языке баса.', descEn: 'The most direct conversation in the language of bass.' }
      ]
    },
    {
      id: 'top2', n: 2, page: 'index', type: 'picks', kind: 'chapter', badge: 'author',
      titleRu: 'Ключевые главы книги для старта', titleEn: 'Key Chapters of the Book to Start With',
      subRu: 'Выбор автора: главы, с которых проще всего войти в историю.', subEn: 'The author’s pick: the chapters that make the easiest way into the story.',
      picks: [
        { id: 'b1-ch1', descRu: 'Первая встреча с миром и золотой жилой.', descEn: 'The first meeting with the world and the golden vein.' },
        { id: 'b1-ch2', descRu: 'Цена первой частоты.', descEn: 'The price of the first frequency.' },
        { id: 'b1-ch3', descRu: 'Момент, после которого пути назад нет.', descEn: 'The moment after which there is no way back.' }
      ]
    },

    /* ----------------------------- МУЗЫКА ----------------------------- */
    {
      id: 'top3', n: 3, page: 'music', type: 'chart', kind: 'track',
      titleRu: 'Народный чарт треков', titleEn: 'The People’s Track Chart',
      subRu: 'Места формируются автоматически по голосам, отданным на страницах треков.', subEn: 'The places are formed automatically from the votes cast on the track pages.'
    },
    {
      id: 'top4', n: 4, page: 'music', type: 'nominations',
      titleRu: 'Топ релизов по атмосфере', titleEn: 'Top Releases by Atmosphere',
      subRu: 'Выбор автора в трёх номинациях. Обложки — из js/data.js.', subEn: 'The author’s pick in three nominations. Covers come from js/data.js.',
      nominations: [
        { id: 'bass', titleRu: 'Самый тяжёлый бас', titleEn: 'The Heaviest Bass', ranking: ['track-1', 'track-2', 'track-3'] },
        { id: 'drive', titleRu: 'Ночной драйв', titleEn: 'Night Drive', ranking: ['track-3', 'track-4', 'track-1'] },
        { id: 'deep', titleRu: 'Мрачная глубина', titleEn: 'Gloomy Depth', ranking: ['track-2', 'track-4', 'track-3'] }
      ]
    },

    /* ------------------------------ КНИГА ------------------------------ */
    {
      id: 'top5', n: 5, page: 'book', type: 'chart', kind: 'chapter',
      titleRu: 'Народный рейтинг глав', titleEn: 'The Readers’ Chapter Ranking',
      subRu: 'Места формируются автоматически по голосам, отданным на страницах глав.', subEn: 'The places are formed automatically from the votes cast on the chapter pages.'
    },
    {
      id: 'top6', n: 6, page: 'book', type: 'quotes',
      titleRu: 'Топ-5 знаковых цитат из книги', titleEn: 'Top 5 Signature Quotes from the Book',
      subRu: 'Строки, которые хочется унести с собой. Замените шаблоны настоящими цитатами.', subEn: 'Lines you want to carry away. Replace the templates with real quotes.',
      items: [
        { textRu: 'Золото не тускнеет — даже во тьме.', textEn: 'Gold does not fade — even in the dark.', srcRu: 'Девиз проекта', srcEn: 'The motto of the project' },
        { textRu: 'Тишина — тоже частота, просто самая дорогая.', textEn: 'Silence is a frequency too — simply the most expensive one.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' },
        { textRu: 'Бездна не зовёт. Она просто ждёт, когда ты услышишь сам.', textEn: 'The Abyss does not call. It simply waits for you to hear it yourself.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' },
        { textRu: 'У каждого баса есть легенда, у каждой легенды — цена.', textEn: 'Every bass has a legend, and every legend has a price.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' },
        { textRu: 'Шип на стебле — не злоба, а память о том, что кто-то пытался сорвать.', textEn: 'A thorn on the stem is not malice but a memory of someone who tried to pick it.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' }
      ]
    },

    /* ---------------------------- ВСЕЛЕННАЯ ---------------------------- */
    {
      id: 'top7', n: 7, page: 'universe', type: 'list', badge: 'author',
      titleRu: 'Топ опаснейших локаций мира', titleEn: 'Top Most Dangerous Locations of the World',
      subRu: 'Чем выше место, тем меньше шансов вернуться прежним.', subEn: 'The higher the place, the smaller the chance of coming back the same.',
      items: [
        { titleRu: 'Алая Бездна', titleEn: 'The Crimson Abyss', subRu: 'Глубинный ярус', subEn: 'Deep tier', level: 5,
          descRu: 'Здесь у крови есть частота, а у частоты — цена.', descEn: 'Here blood has a frequency, and the frequency has a price.' },
        { titleRu: 'Ядро — золотая воронка', titleEn: 'The Core — the golden funnel', subRu: 'Сердце мира', subEn: 'The heart of the world', level: 5,
          descRu: 'Источник энергии и частот; там обитает Тень.', descEn: 'The source of energy and frequencies; Shadow dwells there.' },
        { titleRu: 'Храм Ритма', titleEn: 'The Temple of Rhythm', subRu: 'Окраина Пустошей', subEn: 'Edge of the Wastelands', level: 4,
          descRu: 'Алые звуковые волны бьют в такт баса.', descEn: 'Crimson sound waves strike in time with the bass.' },
        { titleRu: 'Бункер Они', titleEn: 'Oni’s Bunker', subRu: 'Скалистая расщелина', subEn: 'A rocky crevice', level: 4,
          descRu: 'Убежище, хранящее технологии и тайны прошлого.', descEn: 'A refuge that keeps technologies and secrets of the past.' },
        { titleRu: 'Неоновые Кварталы', titleEn: 'The Neon Quarters', subRu: 'Нижний Мир', subEn: 'The Lower World', level: 3,
          descRu: 'Душный техногенный муравейник без настоящего неба.', descEn: 'A stifling techno anthill with no real sky.' }
      ]
    },
    {
      id: 'top8', n: 8, page: 'universe', type: 'list', badge: 'author',
      titleRu: 'Топ ключевых фигур и сил Вселенной', titleEn: 'Top Key Figures and Forces of the Universe',
      subRu: 'Те, от кого зависит, как прозвучит финал.', subEn: 'Those on whom the sound of the finale depends.',
      items: [
        { titleRu: 'Золотой Стержень', titleEn: 'The Golden Rod', tagRu: 'СИЛА', tagEn: 'FORCE', subRu: 'Ось мироздания', subEn: 'The axis of creation',
          descRu: 'Ось мироздания, на частоте которой звучит всё.', descEn: 'The axis of creation on whose frequency everything sounds.' },
        { titleRu: 'Тень', titleEn: 'Shadow', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER', subRu: 'Обитель Ядра', subEn: 'Dweller of the Core',
          descRu: 'Хранитель источника, единственный оставшийся там.', descEn: 'The keeper of the source, the only one who remained there.' },
        { titleRu: 'Эхо', titleEn: 'Echo', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER', subRu: 'Рождённая в Ядре', subEn: 'Born in the Core',
          descRu: 'Голос, который отражает саму частоту.', descEn: 'A voice that reflects the frequency itself.' },
        { titleRu: 'Кастер', titleEn: 'Caster', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER', subRu: 'Певчий с золотой жилой', subEn: 'The cantor with the golden vein',
          descRu: 'Носитель Первой частоты.', descEn: 'The bearer of the First Frequency.' },
        { titleRu: 'Они', titleEn: 'Oni', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER', subRu: 'Хранитель Бункера', subEn: 'Keeper of the Bunker',
          descRu: 'Тот, кто опустил клинок из любопытства.', descEn: 'The one who lowered the blade out of curiosity.' }
      ]
    },

    /* ------------------------------ МЕДИА ------------------------------ */
    {
      id: 'top9', n: 9, page: 'media', type: 'art', fillFromData: true,
      titleRu: 'Топ-5 артов и обложек', titleEn: 'Top 5 Artworks and Covers',
      subRu: 'Витрина лучших визуалов проекта. Пути к картинкам — в конфиге, обложки — из js/data.js.', subEn: 'A showcase of the best visuals of the project. Image paths are in the config, covers come from js/data.js.',
      items: [
        { titleRu: 'Арт 1 — название', titleEn: 'Artwork 1 — title', subRu: 'Обложка', subEn: 'Cover', image: 'assets/images/art-1.jpg' },
        { titleRu: 'Арт 2 — название', titleEn: 'Artwork 2 — title', subRu: 'Иллюстрация', subEn: 'Illustration', image: 'assets/images/art-2.jpg' },
        { titleRu: 'Арт 3 — название', titleEn: 'Artwork 3 — title', subRu: 'Персонаж', subEn: 'Character', image: 'assets/images/art-3.jpg' }
      ]
    },

    /* ------------------------------ ДОНАТЫ ------------------------------ */
    {
      id: 'top10', n: 10, page: 'donate', type: 'patrons',
      titleRu: 'Топ-10 Свидетелей и Меценатов GILDSPINE', titleEn: 'Top 10 Witnesses and Patrons of GILDSPINE',
      subRu: 'Те, благодаря кому вселенная продолжает звучать. Укажите имена и статусы ниже.', subEn: 'Those thanks to whom the universe keeps sounding. Enter the names and statuses below.',
      items: [
        { name: 'Имя мецената', statusRu: 'Хранитель Золотого Стержня', statusEn: 'Keeper of the Golden Rod', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Страж Бездны', statusEn: 'Guardian of the Abyss', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Свидетель Раскола', statusEn: 'Witness of the Rift', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Певчий Первой частоты', statusEn: 'Cantor of the First Frequency', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Эхо Ядра', statusEn: 'Echo of the Core', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Тень Кварталов', statusEn: 'Shadow of the Quarters', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Хранитель Бункера', statusEn: 'Keeper of the Bunker', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Странник Пустошей', statusEn: 'Wanderer of the Wastelands', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Слушатель Храма', statusEn: 'Listener of the Temple', amount: '', isFree: true },
        { name: 'Имя мецената', statusRu: 'Золотая искра', statusEn: 'A Golden Spark', amount: '', isFree: true }
      ]
    }
  ]
};

(function () {
  'use strict';

  if (window.GildspineTops) return;

  var doc = document;
  var html = doc.documentElement;
  var CFG = GILD_TOPS_CONFIG;
  var LANG_KEYS = ['gildspine-lang', 'gildspine_lang', 'lang'];
  var ROOT_ID = 'gild-tops-root';

  /* ==========================================================================
     ТЕКСТЫ И УТИЛИТЫ
     ========================================================================== */
  var TXT = {
    ru: {
      top: 'ТОП', author: 'ВЫБОР АВТОРА', auto: 'АВТО-ЧАРТ ПО ГОЛОСАМ', share: '✦ ПОДЕЛИТЬСЯ', shareTitle: 'ПОДЕЛИТЬСЯ ТОПОМ', close: 'Закрыть',
      download: 'СКАЧАТЬ КАРТОЧКУ ДЛЯ ПОСТА / СТОРИС', downloadFail: 'Не удалось сохранить картинку. Откройте сайт по https — или сделайте скриншот карточки.',
      sys: 'ПОДЕЛИТЬСЯ ЧЕРЕЗ ТЕЛЕФОН', copyLink: 'СКОПИРОВАТЬ ТЕКСТ И ССЫЛКУ', copied: '✓ СКОПИРОВАНО', drawing: 'Рисуем карточку…', posterAlt: 'Карточка-постер топа',
      votesWord: 'голосов', open: 'ОТКРЫТЬ →', soon: 'СКОРО', threat: 'УРОВЕНЬ УГРОЗЫ', free: 'СВОБОДНОЕ МЕСТО', seat: 'Ваше имя может быть здесь',
      copy: 'Скопировать цитату', copiedQuote: '✓ Скопировано', copyFail: 'Выделите и скопируйте вручную',
      chartTrack: 'Голос отдаётся кнопкой «✦ ОТДАТЬ ГОЛОС ЗА ТРЕК» на странице самого трека. Голоса хранятся в вашем браузере.',
      chartChapter: 'Голос отдаётся кнопкой «✦ ОТДАТЬ ГОЛОС ЗА ГЛАВУ» на странице самой главы. Голоса хранятся в вашем браузере.',
      emptyChart: 'Пока нет данных: треки и главы подтягиваются из js/data.js.', nom: 'НОМИНАЦИЯ',
      voteTrack: '✦ ОТДАТЬ ГОЛОС ЗА ТРЕК ({n})', votedTrack: '✓ ВАШ ГОЛОС ЗА ТРЕК ({n})',
      voteChapter: '✦ ОТДАТЬ ГОЛОС ЗА ГЛАВУ ({n})', votedChapter: '✓ ВАШ ГОЛОС ЗА ГЛАВУ ({n})',
      voteNote: 'Голос сохраняется в вашем браузере и перестраивает места в топах. Нажмите ещё раз, чтобы снять голос.',
      shareText: 'ТОП #{n}: {title} — GILDSPINE'
    },
    en: {
      top: 'TOP', author: 'AUTHOR’S PICK', auto: 'AUTO CHART BY VOTES', share: '✦ SHARE', shareTitle: 'SHARE THIS TOP', close: 'Close',
      download: 'DOWNLOAD THE CARD FOR A POST / STORY', downloadFail: 'Could not save the image. Open the site over https — or take a screenshot of the card.',
      sys: 'SHARE VIA PHONE', copyLink: 'COPY TEXT AND LINK', copied: '✓ COPIED', drawing: 'Drawing the card…', posterAlt: 'Poster card of the top',
      votesWord: 'votes', open: 'OPEN →', soon: 'SOON', threat: 'THREAT LEVEL', free: 'OPEN SEAT', seat: 'Your name could be here',
      copy: 'Copy the quote', copiedQuote: '✓ Copied', copyFail: 'Select it and copy manually',
      chartTrack: 'Vote with the “✦ VOTE FOR THIS TRACK” button on the track page itself. Votes are stored in your browser.',
      chartChapter: 'Vote with the “✦ VOTE FOR THIS CHAPTER” button on the chapter page itself. Votes are stored in your browser.',
      emptyChart: 'No data yet: tracks and chapters are pulled from js/data.js.', nom: 'NOMINATION',
      voteTrack: '✦ VOTE FOR THIS TRACK ({n})', votedTrack: '✓ YOUR VOTE FOR THIS TRACK ({n})',
      voteChapter: '✦ VOTE FOR THIS CHAPTER ({n})', votedChapter: '✓ YOUR VOTE FOR THIS CHAPTER ({n})',
      voteNote: 'Your vote is saved in your browser and re-arranges the places in the tops. Press again to take it back.',
      shareText: 'TOP #{n}: {title} — GILDSPINE'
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

  function t(k, vars) {
    var s = (TXT[lang()] || TXT.ru)[k];
    if (s === undefined) s = k;
    if (vars) Object.keys(vars).forEach(function (n) { s = s.replace('{' + n + '}', vars[n]); });
    return s;
  }

  function pick(o, ru, en) { return lang() === 'en' ? (o[en] || o[ru] || '') : (o[ru] || o[en] || ''); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  function h(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function pageKey() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase().replace(/\.html?$/, '');
    if (!f) f = 'index';
    if (f === 'lore') f = 'universe';
    return f;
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
      var ok = false;
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  }

  /* ==========================================================================
     ДАННЫЕ: треки и главы из js/data.js + ручные записи из конфига
     ========================================================================== */
  function dataSources() { return [window.GILDSPINE_DATA, window.GildspineData].filter(Boolean); }

  function trData(v) {
    var srcs = dataSources();
    for (var i = 0; i < srcs.length; i++) {
      if (typeof srcs[i].tr === 'function') { try { var r = srcs[i].tr(v); if (r) return String(r); } catch (e) { /* дальше */ } }
    }
    if (typeof v === 'string') return v;
    return v && typeof v === 'object' ? String(v[lang()] || v.ru || v.en || '') : '';
  }

  function rawList(kind) {
    var out = [];
    var seen = {};
    function add(x) {
      if (x && x.id !== undefined && !seen[x.id]) { seen[x.id] = 1; out.push(x); }
    }
    dataSources().forEach(function (s) {
      var l = kind === 'track' ? (s.tracks || s.TRACKS) : (s.chapters || s.CHAPTERS);
      if (Array.isArray(l)) l.forEach(add);
    });
    var g = kind === 'track' ? window.TRACKS : window.CHAPTERS;
    if (Array.isArray(g)) g.forEach(add);
    ((kind === 'track' ? CFG.tracks : CFG.chapters) || []).forEach(add);
    return out;
  }

  function findRaw(kind, id) {
    var l = rawList(kind);
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i];
    return null;
  }

  function isReadable(raw) {
    return !(raw.status === 'soon' || raw.status === 'locked' || raw.status === 'draft' || raw.available === false || raw.readable === false);
  }

  // обложка: cover / image / artwork (и вложенные варианты)
  function coverOf(x) {
    var c = x.cover || x.image || x.artwork || x.coverUrl ||
      (x.covers && (x.covers.small || x.covers.main || x.covers.large)) ||
      (x.media && (x.media.cover || x.media.image)) || '';
    if (c && typeof c === 'object') c = c.src || c.url || '';
    return typeof c === 'string' ? c : '';
  }

  function entityOf(kind, raw) {
    var id = String(raw.id);
    return {
      kind: kind, id: id, raw: raw, cover: coverOf(raw),
      url: raw.pageUrl || ((kind === 'track' ? 'track.html?id=' : 'chapter.html?id=') + encodeURIComponent(id)),
      soon: kind === 'chapter' ? !isReadable(raw) : false
    };
  }

  function nameOf(e) {
    var r = e.raw;
    if (r.titleRu || r.titleEn) return pick(r, 'titleRu', 'titleEn');
    return trData(r.title) || r.name || e.id;
  }

  /* ==========================================================================
     ГОЛОСА (localStorage): базовые очки + голос посетителя
     ========================================================================== */
  var store = { mine: {} };

  function loadStore() {
    try {
      var raw = window.localStorage.getItem(CFG.storageKey);
      if (raw) {
        var v = JSON.parse(raw);
        if (v && typeof v.mine === 'object') store = v;
      }
    } catch (e) { /* пустое хранилище */ }
    if (!store.mine) store.mine = {};
  }

  function saveStore() {
    try { window.localStorage.setItem(CFG.storageKey, JSON.stringify(store)); } catch (e) { /* без сохранения */ }
  }

  function mineKey(kind, id) { return kind + ':' + id; }

  function baseOf(kind, id, raw) {
    var group = CFG.baseVotes && CFG.baseVotes[kind === 'track' ? 'tracks' : 'chapters'];
    var v = group && group[id];
    if (typeof v === 'number') return v;
    var rv = raw ? parseInt(raw.votes, 10) : NaN;
    return isFinite(rv) ? rv : 0;
  }

  function totalOf(kind, id, raw) {
    return baseOf(kind, id, raw) + (store.mine[mineKey(kind, id)] ? 1 : 0);
  }

  /* ==========================================================================
     ГЕРБ GILDSPINE: запасная обложка (DOM и Canvas)
     ========================================================================== */
  var SIGIL = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
    '<rect width="64" height="64" fill="#12100a"/>' +
    '<rect x="1.5" y="1.5" width="61" height="61" fill="none" stroke="#c9a227" stroke-opacity=".45" stroke-width="1"/>' +
    '<g fill="none" stroke="#c9a227" stroke-width="1.6"><path d="M32 7 L53 32 L32 57 L11 32Z"/>' +
    '<path d="M32 18 L43 32 L32 46 L21 32Z" opacity=".85"/><path d="M32 7V57M11 32H53" opacity=".4"/></g>' +
    '<circle cx="32" cy="32" r="2.4" fill="#ffd700"/></svg>';

  function coverNode(src, cls) {
    var box = h('span', cls || 'gt-cv');
    box.innerHTML = SIGIL;                                        // константная разметка
    if (src) {
      var img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'lazy';
      img.onload = function () { box.textContent = ''; box.appendChild(img); };
      img.onerror = function () { /* герб остаётся: битых иконок не будет */ };
      img.src = src;
    }
    return box;
  }

  function drawSigil(c, x, y, size) {
    var k = size / 64;
    function P(u, v) { return [x + u * k, y + v * k]; }
    c.save();
    c.fillStyle = '#12100a';
    c.fillRect(x, y, size, size);
    c.strokeStyle = 'rgba(201,162,39,.45)';
    c.lineWidth = 1;
    c.strokeRect(x + 1.5 * k, y + 1.5 * k, size - 3 * k, size - 3 * k);
    c.strokeStyle = '#c9a227';
    c.lineWidth = Math.max(1.5, 1.6 * k);
    function poly(pts, alpha) {
      c.globalAlpha = alpha;
      c.beginPath();
      pts.forEach(function (p, i) { var q = P(p[0], p[1]); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); });
      c.closePath();
      c.stroke();
    }
    poly([[32, 7], [53, 32], [32, 57], [11, 32]], 1);
    poly([[32, 18], [43, 32], [32, 46], [21, 32]], 0.85);
    c.globalAlpha = 0.4;
    c.beginPath();
    var a = P(32, 7); var b = P(32, 57); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
    var d = P(11, 32); var e = P(53, 32); c.moveTo(d[0], d[1]); c.lineTo(e[0], e[1]);
    c.stroke();
    c.globalAlpha = 1;
    var m = P(32, 32);
    c.fillStyle = '#ffd700';
    c.beginPath();
    c.arc(m[0], m[1], 2.4 * k, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  /* ==========================================================================
     СТРОКИ ТОПОВ (одни и те же данные для страницы и для постера)
     ========================================================================== */
  function rowFromEntity(e) {
    return {
      id: e.id, kind: e.kind, name: nameOf(e), sub: '', cover: e.cover, hasCover: e.kind === 'track',
      url: e.url, soon: e.soon, votes: totalOf(e.kind, e.id, e.raw)
    };
  }

  function entityForPick(kind, p) {
    var raw = findRaw(kind, p.id) || { id: p.id, titleRu: p.titleRu, titleEn: p.titleEn, cover: p.cover };
    var e = entityOf(kind, raw);
    if (p.cover) e.cover = p.cover;
    return e;
  }

  function chartRows(kind) {
    var list = rawList(kind).filter(function (r) { return kind === 'track' || isReadable(r); }).map(function (r, i) {
      var e = entityOf(kind, r);
      e.idx = i;
      e.base = baseOf(kind, e.id, r);
      e.votes = totalOf(kind, e.id, r);
      return e;
    });
    list.sort(function (a, b) { return b.votes - a.votes || b.base - a.base || a.idx - b.idx; });
    return list.slice(0, CFG.chartSize || 10).map(function (e) {
      var row = rowFromEntity(e);
      row.votes = e.votes;
      return row;
    });
  }

  function rowsOf(top) {
    var kind = top.kind;
    if (top.type === 'picks') {
      return (top.picks || []).map(function (p) {
        var row = rowFromEntity(entityForPick(kind, p));
        row.desc = pick(p, 'descRu', 'descEn');
        row.showVotes = false;
        return row;
      });
    }
    if (top.type === 'chart') {
      return chartRows(kind).map(function (r) { r.showVotes = true; return r; });
    }
    if (top.type === 'quotes') {
      return (top.items || []).map(function (q) {
        return { name: '«' + pick(q, 'textRu', 'textEn') + '»', text: pick(q, 'textRu', 'textEn'), src: pick(q, 'srcRu', 'srcEn') };
      });
    }
    if (top.type === 'list') {
      return (top.items || []).map(function (it) {
        return { name: pick(it, 'titleRu', 'titleEn'), sub: pick(it, 'subRu', 'subEn'), desc: pick(it, 'descRu', 'descEn'), level: it.level || 0, tag: pick(it, 'tagRu', 'tagEn') };
      });
    }
    if (top.type === 'art') {
      var rows = (top.items || []).map(function (it) {
        return { name: pick(it, 'titleRu', 'titleEn'), sub: pick(it, 'subRu', 'subEn'), cover: it.image || it.cover || '', url: it.url || '' };
      });
      if (top.fillFromData) {                                      // дополняем обложками треков из js/data.js до 5 штук
        rawList('track').forEach(function (r) {
          var c = coverOf(r);
          if (rows.length >= 5 || !c) return;
          var dup = rows.some(function (x) { return x.cover === c; });
          if (!dup) { var e = entityOf('track', r); rows.push({ name: nameOf(e), sub: lang() === 'en' ? 'Cover' : 'Обложка', cover: c, url: e.url }); }
        });
      }
      return rows.slice(0, 5);
    }
    if (top.type === 'patrons') {
      return (top.items || []).slice(0, 10).map(function (p) {
        return { name: p.isFree ? t('free') : p.name, status: pick(p, 'statusRu', 'statusEn'), amount: p.isFree ? t('seat') : (p.amount || ''), free: !!p.isFree };
      });
    }
    return [];
  }

  function nominationsOf(top) {
    var tracks = rawList('track');
    return (top.nominations || []).map(function (nom) {
      var ids = nom.ranking && nom.ranking.length ? nom.ranking : tracks.slice(0, 3).map(function (r) { return r.id; });
      var rows = ids.slice(0, 3).map(function (id) {
        return rowFromEntity(entityForPick('track', { id: id }));
      });
      return { nom: nom, title: pick(nom, 'titleRu', 'titleEn'), rows: rows };
    });
  }

  /* ==========================================================================
     СТИЛИ: лёгкие, без blur; специфичность выше, чем у глобального css/luxe-override.css
     ========================================================================== */
  var CSS = [
    ".gt-wrap,.gt-wrap *,.gt-vote,.gt-vote *,.gt-sh,.gt-sh *{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important}",
    '.gt-wrap{display:block;width:100%;padding:clamp(1.6rem,4vw,3rem) 0;color:#d9cfa8}',
    '.gt-wrap *,.gt-vote *,.gt-sh *{box-sizing:border-box}',
    '.gt-in{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '.gt-sec{margin:0 0 clamp(2.4rem,5vw,3.6rem)}',
    '.gt-sec:last-child{margin-bottom:0}',

    /* шапка топа */
    '.gt-top{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:.8rem 1.2rem;margin:0 0 1.4rem}',
    '.gt-tt{min-width:0;flex:1 1 320px}',
    '.gt-no{display:inline-block;margin:0 0 .6rem;padding:.2rem .7rem;font-size:.62rem;font-weight:800;letter-spacing:.24em;color:#0a0a0f;border-radius:2px;background:linear-gradient(135deg,#fff6d6,#ffd700 55%,#c9a227)}',
    ".gt-wrap .gt-hd{margin:0!important;font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:clamp(1.2rem,1rem + 1.2vw,1.8rem)!important;font-weight:700!important;letter-spacing:.08em!important;line-height:1.3!important;color:#f1ece0!important;overflow-wrap:anywhere}",
    '.gt-wrap .gt-hd::after{content:"";display:block;width:56px;height:2px;margin-top:.7rem;background:linear-gradient(90deg,#c9a227,transparent)}',
    '.gt-wrap .gt-sub{margin:.8rem 0 0!important;max-width:64ch!important;font-size:.8rem;line-height:1.65;color:#a09eae}',
    '.gt-flag{display:inline-block;margin-left:.6rem;font-size:.56rem;font-weight:700;letter-spacing:.18em;color:#c9a227;vertical-align:middle}',
    'html body .gt-wrap button.gt-shb{flex:0 0 auto;min-height:42px;padding:0 1.1rem;font-size:.7rem;font-weight:800;letter-spacing:.1em;cursor:pointer;color:#c9a227!important;',
    'background:rgba(10,10,15,.9)!important;border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;box-shadow:none!important;transition:border-color .25s,color .25s;-webkit-tap-highlight-color:transparent}',
    'html body .gt-wrap button.gt-shb:hover{border-color:#ffd700!important;color:#fff!important}',

    /* строки рейтинга */
    '.gt-ol{display:grid;gap:.7rem;margin:0;padding:0;list-style:none}',
    '.gt-r{position:relative;display:flex;align-items:center;gap:1rem;padding:.8rem 1rem;min-width:0;',
    'background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.3)!important;border-radius:6px!important;box-shadow:none!important;transition:border-color .25s}',
    '@media (hover:hover){.gt-r:hover{border-color:rgba(201,162,39,.75)!important}}',
    '.gt-r.is-1{border-color:rgba(255,215,0,.65)!important;background:linear-gradient(90deg,rgba(255,215,0,.09),rgba(15,15,22,.85) 45%)!important}',
    '.gt-r.is-2{border-color:rgba(216,211,196,.5)!important}',
    '.gt-r.is-3{border-color:rgba(184,115,51,.55)!important}',
    '.gt-rk{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:.25rem;min-width:3.2rem;font-size:1.25rem;font-weight:800;line-height:1;color:#c9a227}',
    '.gt-r.is-1 .gt-rk{color:#ffd700}.gt-r.is-2 .gt-rk{color:#d8d3c4}.gt-r.is-3 .gt-rk{color:#b87333}',
    '.gt-mk{display:block;width:20px;height:20px;line-height:0}',
    '.gt-mk svg{display:block;width:100%;height:100%}',

    /* обложки 52×52 */
    '.gt-cv{flex:0 0 52px;position:relative;display:block;width:52px;height:52px;overflow:hidden;border:1px solid rgba(201,162,39,.45);border-radius:3px;background:#12100a;line-height:0}',
    '.gt-cv svg,.gt-cv img,.gt-ap svg,.gt-ap img{display:block;width:100%;height:100%;object-fit:cover}',

    '.gt-bd{flex:1 1 auto;min-width:0}',
    '.gt-nm{display:block;margin:0;font-size:.92rem;font-weight:700;letter-spacing:.03em;line-height:1.35;color:#f1e6bb!important;overflow-wrap:anywhere;text-decoration:none}',
    'a.gt-nm:hover{color:#ffd700!important}',
    '.gt-sb{display:block;margin:.25rem 0 0;font-size:.68rem;letter-spacing:.06em;color:#8d8670}',
    '.gt-ds{display:block;margin:.45rem 0 0;font-size:.76rem;line-height:1.6;color:#a09eae}',
    '.gt-tg{display:inline-block;margin:0 .5rem .3rem 0;padding:.1rem .5rem;font-size:.54rem;font-weight:800;letter-spacing:.16em;color:#c9a227;border:1px solid rgba(201,162,39,.5);border-radius:2px}',
    '.gt-ct{flex:0 0 auto;min-width:4.4rem;text-align:right;font-size:1.1rem;font-weight:800;color:#ffd700;font-variant-numeric:tabular-nums}',
    '.gt-ct small{display:block;font-size:.54rem;font-weight:500;letter-spacing:.14em;color:#8d8670}',
    'html body .gt-wrap a.gt-go{flex:0 0 auto;display:inline-flex;align-items:center;min-height:42px;padding:0 .9rem;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-decoration:none;color:#c9a227!important;',
    'border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;background:rgba(10,10,15,.9)!important}',
    'html body .gt-wrap a.gt-go:hover{border-color:#ffd700!important;color:#fff!important}',
    '.gt-wrap a:focus-visible,.gt-wrap button:focus-visible,.gt-sh button:focus-visible,.gt-sh a:focus-visible,.gt-vote button:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',

    /* уровень угрозы */
    '.gt-thr{display:flex;align-items:center;gap:.6rem;margin-top:.55rem;font-size:.58rem;font-weight:700;letter-spacing:.16em;color:#8d8670}',
    '.gt-bars{display:inline-flex;gap:3px}',
    '.gt-bars i{display:block;width:16px;height:6px;border-radius:1px;background:rgba(255,255,255,.1)}',
    '.gt-bars i.on{background:#c9a227}.gt-bars.hot i.on{background:#c0392b}',

    /* номинации */
    '.gt-nomgrid{display:grid;gap:1.2rem;grid-template-columns:1fr}',
    '@media (min-width:980px){.gt-nomgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '.gt-nh{margin:0 0 .8rem;font-size:.72rem;font-weight:800;letter-spacing:.2em;color:#e6c457}',
    '.gt-nomgrid .gt-r{gap:.8rem;padding:.7rem .8rem}',
    '.gt-nomgrid .gt-rk{min-width:2.6rem;font-size:1.05rem}',

    /* цитаты */
    '.gt-qs{display:grid;gap:.9rem;grid-template-columns:1fr}',
    '@media (min-width:820px){.gt-qs{grid-template-columns:1fr 1fr}.gt-q:first-child{grid-column:1 / -1}}',
    '.gt-q{display:flex;flex-direction:column;gap:.9rem;margin:0;padding:1.1rem 1.2rem;min-width:0;background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.3)!important;border-radius:6px!important;box-shadow:none!important}',
    '.gt-q .gt-qn{font-size:1.9rem;font-weight:800;line-height:1;color:#c9a227}',
    '.gt-q:first-child .gt-qn{color:#ffd700}',
    '.gt-q p{margin:0!important;max-width:none!important;font-size:1rem;line-height:1.65;color:#efe6c4}',
    '.gt-q cite{font-size:.68rem;font-style:normal;letter-spacing:.08em;color:#8d8670}',
    'html body .gt-wrap button.gt-cp{align-self:flex-start;min-height:40px;padding:0 .9rem;font-size:.68rem;font-weight:800;letter-spacing:.06em;cursor:pointer;color:#c9a227!important;',
    'background:rgba(10,10,15,.9)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important}',
    'html body .gt-wrap button.gt-cp:hover{border-color:#ffd700!important;color:#fff!important}',

    /* витрина артов */
    '.gt-art{display:grid;gap:.9rem;grid-template-columns:repeat(2,minmax(0,1fr))}',
    '@media (min-width:760px){.gt-art{grid-template-columns:repeat(3,minmax(0,1fr))}.gt-at.is-1{grid-column:span 2}}',
    '.gt-at{display:block;min-width:0;text-decoration:none;overflow:hidden;color:inherit;background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.3)!important;border-radius:6px!important;transition:border-color .25s}',
    'a.gt-at:hover{border-color:#ffd700!important}',
    '.gt-at.is-1{border-color:rgba(255,215,0,.65)!important}',
    '.gt-ap{position:relative;display:block;width:100%;aspect-ratio:4/3;overflow:hidden;background:#12100a;line-height:0}',
    '.gt-ap svg,.gt-ap img{position:absolute;left:0;top:0}',
    '.gt-ab{display:flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .6rem;padding:.7rem .8rem}',
    '.gt-ak{font-size:1rem;font-weight:800;color:#c9a227}.gt-at.is-1 .gt-ak{color:#ffd700}',
    '.gt-an{font-size:.8rem;font-weight:700;color:#f1e6bb;overflow-wrap:anywhere}',
    '.gt-as{flex:1 0 100%;font-size:.64rem;letter-spacing:.08em;color:#8d8670}',

    /* пьедестал меценатов */
    '.gt-pod{display:grid;gap:.9rem;grid-template-columns:1fr;margin-bottom:.9rem}',
    '@media (min-width:760px){.gt-pod{grid-template-columns:1fr 1.15fr 1fr;align-items:end}.gt-pod .p2{order:1}.gt-pod .p1{order:2}.gt-pod .p3{order:3}.gt-pod .p1{padding-top:2.2rem;padding-bottom:2.2rem}}',
    '.gt-ps{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:1.4rem 1rem;text-align:center;min-width:0;background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.35)!important;border-radius:6px!important;box-shadow:none!important}',
    '.gt-ps.p1{border-color:rgba(255,215,0,.7)!important;background:linear-gradient(180deg,rgba(255,215,0,.1),rgba(15,15,22,.85) 60%)!important}',
    '.gt-ps.p2{border-color:rgba(216,211,196,.55)!important}.gt-ps.p3{border-color:rgba(184,115,51,.6)!important}',
    '.gt-ps .gt-mk{width:30px;height:30px}',
    '.gt-ps .gt-rk{min-width:0;font-size:1.6rem}',
    '.gt-ps.p1 .gt-rk{color:#ffd700}.gt-ps.p2 .gt-rk{color:#d8d3c4}.gt-ps.p3 .gt-rk{color:#b87333}',
    '.gt-pn{margin:0;font-size:1rem;font-weight:800;letter-spacing:.05em;color:#f1e6bb;overflow-wrap:anywhere}',
    '.gt-pst{margin:0;font-size:.66rem;font-weight:700;letter-spacing:.14em;color:#c9a227}',
    '.gt-pa{margin:0;font-size:.74rem;color:#a09eae}',
    '.gt-fr{opacity:.7}.gt-fr .gt-pn,.gt-fr .gt-nm{color:#8d8670!important;font-weight:600}',

    '.gt-note{margin:.9rem 0 0!important;max-width:none!important;font-size:.64rem;line-height:1.6;color:#6e6650}',

    '@media (max-width:640px){.gt-r{gap:.7rem}.gt-rk{min-width:2.6rem;font-size:1.1rem}.gt-ct{min-width:3.4rem}html body .gt-wrap a.gt-go{display:none}}',

    /* кнопка голосования на track.html / chapter.html */
    '.gt-vote{display:block;margin:1.2rem 0;color:#d9cfa8}',
    'html body .gt-vote button.gv-btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;max-width:100%;padding:.6rem 1.3rem;font-size:.78rem;font-weight:800;letter-spacing:.08em;line-height:1.3;text-align:center;cursor:pointer;',
    'color:#0a0a0f!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important;border:1px solid #fff0b8!important;border-radius:3px!important;box-shadow:none!important;text-transform:none!important;transition:transform .2s,box-shadow .3s;-webkit-tap-highlight-color:transparent}',
    '@media (hover:hover){html body .gt-vote button.gv-btn:hover{transform:translateY(-2px);box-shadow:0 0 22px rgba(201,162,39,.5)!important}}',
    'html body .gt-vote button.gv-btn:active{transform:scale(.98)}',
    'html body .gt-vote button.gv-btn.is-on{color:#ffd700!important;background:rgba(10,10,15,.92)!important;border-color:#ffd700!important}',
    '.gt-vote .gv-note{margin:.6rem 0 0!important;max-width:60ch!important;font-size:.66rem;line-height:1.6;color:#8d8670}',

    /* окно шеринга */
    'html.gt-lock,html.gt-lock body{overflow:hidden}',
    '.gt-sh{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100062;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,5,10,.94);',
    'opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}',
    '.gt-sh.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.gt-sw{position:relative;display:flex;flex-direction:column;width:560px;max-width:calc(100vw - 24px);max-height:100%;overflow:hidden;border-radius:6px;color:#d9cfa8;',
    'background:#0d0c13!important;border:1px solid rgba(201,162,39,.65)!important;box-shadow:0 20px 56px rgba(0,0,0,.7)!important;transform:translate3d(0,14px,0) scale(.97);transition:transform .32s cubic-bezier(.22,1,.36,1)}',
    '.gt-sh.is-open .gt-sw{transform:none}',
    '.gt-sh-h{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.9rem 1rem;border-bottom:1px solid rgba(201,162,39,.3)}',
    '.gt-sh-h h2{margin:0;font-size:.84rem;font-weight:800;letter-spacing:.18em;color:#ffd700}',
    'html body .gt-sh button.gt-x{display:grid;place-items:center;width:40px;height:40px;padding:0;font-size:1.3rem;line-height:1;color:#c9a227!important;cursor:pointer;background:rgba(10,10,15,.85)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important}',
    'html body .gt-sh button.gt-x:hover{color:#fff!important;border-color:#c9a227!important}',
    '.gt-sb-body{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:1rem;display:flex;flex-direction:column;align-items:center;gap:1rem}',
    '.gt-pv{position:relative;display:grid;place-items:center;width:100%}',
    '.gt-pv canvas{display:block;width:auto;max-width:100%;height:auto;max-height:min(58vh,560px);aspect-ratio:4/5;border:1px solid rgba(201,162,39,.5);border-radius:3px;background:#0a0a0f}',
    '.gt-wait{position:absolute;font-size:.72rem;letter-spacing:.12em;color:#c9a227}',
    '.gt-acts{display:grid;gap:.6rem;width:100%}',
    '.gt-soc{display:grid;gap:.5rem;grid-template-columns:repeat(2,minmax(0,1fr))}',
    '@media (min-width:520px){.gt-soc{grid-template-columns:repeat(4,minmax(0,1fr))}}',
    'html body .gt-sh .gt-b{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.5rem .9rem;font-size:.7rem;font-weight:800;letter-spacing:.08em;line-height:1.3;text-align:center;text-decoration:none;cursor:pointer;',
    'color:#c9a227!important;background:rgba(10,10,15,.9)!important;border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;box-shadow:none!important;transition:border-color .25s,color .25s}',
    'html body .gt-sh .gt-b:hover{border-color:#ffd700!important;color:#fff!important}',
    'html body .gt-sh .gt-b.gt-b--main{color:#0a0a0f!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important;border-color:#fff0b8!important}',
    'html body .gt-sh .gt-b.gt-b--main:hover{color:#0a0a0f!important;box-shadow:0 0 22px rgba(201,162,39,.5)!important}',
    '.gt-toast{margin:0;min-height:1em;font-size:.68rem;line-height:1.5;text-align:center;color:#e6c457}',

    '@media (prefers-reduced-motion:reduce){.gt-r,.gt-sh,.gt-sw{transition-duration:.01ms!important}}',
    '@media print{.gt-wrap,.gt-vote,.gt-sh{display:none!important}}'
  ].join('');

  function injectStyle() {
    if (doc.getElementById('gt-style')) return;
    var s = doc.createElement('style');
    s.id = 'gt-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ОТРИСОВКА ТОПОВ НА СТРАНИЦЕ
     ========================================================================== */
  var CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 18h18l1-11-5 4-5-7-5 7-5-4z" fill="currentColor"/><rect x="4" y="19.5" width="16" height="2" rx="1" fill="currentColor"/></svg>';
  var GEM = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l8 10-8 10-8-10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 7l4 5-4 5-4-5z" fill="currentColor"/></svg>';

  function rankNode(rank) {
    var box = h('div', 'gt-rk');
    if (rank <= 3) {
      var mk = h('span', 'gt-mk');
      mk.setAttribute('aria-hidden', 'true');
      mk.innerHTML = rank === 1 ? CROWN : GEM;                     // знаки отличия: корона и ромбы
      box.appendChild(mk);
    }
    box.appendChild(h('span', null, '#' + pad(rank)));
    return box;
  }

  function threatNode(level) {
    var w = h('div', 'gt-thr');
    w.appendChild(h('span', null, t('threat') + ' ' + level + '/5'));
    var bars = h('span', 'gt-bars' + (level >= 4 ? ' hot' : ''));
    for (var i = 1; i <= 5; i++) bars.appendChild(h('i', i <= level ? 'on' : ''));
    w.appendChild(bars);
    return w;
  }

  function rowNode(rank, row, opt) {
    var li = h('li', 'gt-r' + (rank <= 3 ? ' is-' + rank : ''));
    li.appendChild(rankNode(rank));
    if (row.hasCover) li.appendChild(coverNode(row.cover, 'gt-cv'));
    var body = h('div', 'gt-bd');
    if (row.tag) body.appendChild(h('span', 'gt-tg', row.tag));
    if (row.soon) body.appendChild(h('span', 'gt-tg', t('soon')));
    var linked = row.url && !row.soon;
    var nm = h(linked ? 'a' : 'span', 'gt-nm', row.name);
    if (linked) nm.href = row.url;
    body.appendChild(nm);
    if (row.sub) body.appendChild(h('span', 'gt-sb', row.sub));
    if (row.desc) body.appendChild(h('span', 'gt-ds', row.desc));
    if (row.level) body.appendChild(threatNode(row.level));
    li.appendChild(body);
    if (opt && opt.votes) {                                        // счётчик голосов — только число, без кнопок
      var ct = h('div', 'gt-ct');
      ct.appendChild(h('span', null, String(row.votes)));
      ct.appendChild(h('small', null, t('votesWord')));
      li.appendChild(ct);
    }
    if (opt && opt.go && linked) {
      var go = h('a', 'gt-go', t('open'));
      go.href = row.url;
      li.appendChild(go);
    }
    return li;
  }

  function olOf(rows, opt) {
    var ol = h('ol', 'gt-ol');
    rows.forEach(function (r, i) { ol.appendChild(rowNode(i + 1, r, opt)); });
    return ol;
  }

  function renderRanking(top, rows) {
    return olOf(rows, { go: top.type === 'picks' || top.type === 'chart' });
  }

  function renderChart(top, rows) {
    var wrap = h('div');
    if (!rows.length) { wrap.appendChild(h('p', 'gt-note', t('emptyChart'))); return wrap; }
    wrap.appendChild(olOf(rows, { votes: true, go: true }));
    wrap.appendChild(h('p', 'gt-note', t(top.kind === 'track' ? 'chartTrack' : 'chartChapter')));
    return wrap;
  }

  function renderNominations(top) {
    var grid = h('div', 'gt-nomgrid');
    nominationsOf(top).forEach(function (n) {
      var col = h('div');
      col.appendChild(h('h3', 'gt-nh', t('nom') + ' · ' + n.title));
      col.appendChild(olOf(n.rows, { go: false }));
      grid.appendChild(col);
    });
    return grid;
  }

  function renderQuotes(top, rows) {
    var grid = h('div', 'gt-qs');
    rows.forEach(function (q, i) {
      var card = h('blockquote', 'gt-q');
      card.appendChild(h('span', 'gt-qn', '#' + pad(i + 1)));
      card.appendChild(h('p', null, '«' + q.text + '»'));
      if (q.src) card.appendChild(h('cite', null, '— ' + q.src));
      var btn = h('button', 'gt-cp', t('copy'));
      btn.type = 'button';
      btn.addEventListener('click', function () {
        copyText('«' + q.text + '»' + (q.src ? ' — ' + q.src : '') + ' · GILDSPINE').then(function () {
          btn.textContent = t('copiedQuote');
          window.setTimeout(function () { btn.textContent = t('copy'); }, 2000);
        }, function () {
          btn.textContent = t('copyFail');
          window.setTimeout(function () { btn.textContent = t('copy'); }, 2600);
        });
      });
      card.appendChild(btn);
      grid.appendChild(card);
    });
    return grid;
  }

  function renderArt(top, rows) {
    var grid = h('div', 'gt-art');
    rows.forEach(function (row, i) {
      var tile = h(row.url ? 'a' : 'div', 'gt-at' + (i === 0 ? ' is-1' : ''));
      if (row.url) tile.href = row.url;
      tile.appendChild(coverNode(row.cover, 'gt-ap'));
      var bar = h('div', 'gt-ab');
      bar.appendChild(h('span', 'gt-ak', '#' + pad(i + 1)));
      bar.appendChild(h('span', 'gt-an', row.name));
      if (row.sub) bar.appendChild(h('span', 'gt-as', row.sub));
      tile.appendChild(bar);
      grid.appendChild(tile);
    });
    return grid;
  }

  function renderPatrons(top, rows) {
    var wrap = h('div');
    var pod = h('div', 'gt-pod');
    rows.slice(0, 3).forEach(function (p, i) {
      var rank = i + 1;
      var node = h('div', 'gt-ps p' + rank + (p.free ? ' gt-fr' : ''));
      node.appendChild(rankNode(rank));
      node.appendChild(h('p', 'gt-pn', p.name));
      node.appendChild(h('p', 'gt-pst', p.status));
      node.appendChild(h('p', 'gt-pa', p.amount));
      pod.appendChild(node);
    });
    wrap.appendChild(pod);
    if (rows.length > 3) {
      var ol = h('ol', 'gt-ol');
      rows.slice(3).forEach(function (p, i) {
        var li = h('li', 'gt-r' + (p.free ? ' gt-fr' : ''));
        li.appendChild(rankNode(i + 4));
        var body = h('div', 'gt-bd');
        body.appendChild(h('span', 'gt-nm', p.name));
        body.appendChild(h('span', 'gt-sb', p.status + (p.amount ? ' · ' + p.amount : '')));
        li.appendChild(body);
        ol.appendChild(li);
      });
      wrap.appendChild(ol);
    }
    return wrap;
  }

  function flagOf(top) {
    if (top.badge === 'author' || top.type === 'picks' || top.type === 'nominations') return t('author');
    if (top.type === 'chart') return t('auto');
    return '';
  }

  function head(top) {
    var box = h('header', 'gt-top');
    var left = h('div', 'gt-tt');
    left.appendChild(h('span', 'gt-no', t('top') + ' #' + top.n));
    var title = h('h2', 'gt-hd', pick(top, 'titleRu', 'titleEn'));
    var f = flagOf(top);
    if (f) title.appendChild(h('span', 'gt-flag', '· ' + f));
    left.appendChild(title);
    var sub = pick(top, 'subRu', 'subEn');
    if (sub) left.appendChild(h('p', 'gt-sub', sub));
    box.appendChild(left);

    var share = h('button', 'gt-shb', t('share'));                 // «✦ ПОДЕЛИТЬСЯ»
    share.type = 'button';
    share.addEventListener('click', function () { openShare(top); });
    box.appendChild(share);
    return box;
  }

  function renderTop(top) {
    var sec = h('section', 'gt-sec');
    sec.id = 'gt-' + top.id;
    sec.setAttribute('data-top', top.id);
    sec.appendChild(head(top));
    var rows = top.type === 'nominations' ? null : rowsOf(top);
    var body;
    switch (top.type) {
      case 'picks': body = renderRanking(top, rows); break;
      case 'list': body = renderRanking(top, rows); break;
      case 'chart': body = renderChart(top, rows); break;
      case 'nominations': body = renderNominations(top); break;
      case 'quotes': body = renderQuotes(top, rows); break;
      case 'art': body = renderArt(top, rows); break;
      case 'patrons': body = renderPatrons(top, rows); break;
      default: body = h('div');
    }
    sec.appendChild(body);
    return sec;
  }

  var root = null;
  var started = false;

  function render() {
    if (!root) return;
    var key = pageKey();
    var tops = (CFG.tops || []).filter(function (tp) { return tp.page === key; });
    root.textContent = '';
    if (!tops.length) return;
    var wrap = h('div', 'gt-wrap');
    var inner = h('div', 'gt-in');
    tops.forEach(function (tp) { inner.appendChild(renderTop(tp)); });
    wrap.appendChild(inner);
    root.appendChild(wrap);
  }

  /* ==========================================================================
     ГОЛОСОВАНИЕ НА СТРАНИЦАХ ТРЕКА И ГЛАВЫ
     ========================================================================== */
  function idFromUrl(kind) {
    try {
      var q = new URLSearchParams(window.location.search);
      var keys = kind === 'track' ? ['id', 'track', 't'] : ['id', 'chapter', 'ch', 'c'];
      for (var i = 0; i < keys.length; i++) { var v = q.get(keys[i]); if (v) return v; }
    } catch (e) { /* дальше */ }
    return '';
  }

  // запасной способ: ищем пункт по заголовку страницы (на любом языке)
  function idFromTitle(kind) {
    var h1 = doc.querySelector('main h1, h1');
    var text = h1 ? (h1.textContent || '').trim().toLowerCase() : '';
    if (!text) return '';
    var list = rawList(kind);
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      var cands = [trData(r.title), r.titleRu, r.titleEn, r.name];
      if (r.title && typeof r.title === 'object') cands.push(r.title.ru, r.title.en);
      for (var j = 0; j < cands.length; j++) {
        var c = String(cands[j] || '').trim().toLowerCase();
        if (c && (text === c || text.indexOf(c) !== -1)) return String(r.id);
      }
    }
    return '';
  }

  var voteBox = null;

  function buildVote(kind, id) {
    var raw = findRaw(kind, id);
    var box = h('div', 'gt-vote');
    box.setAttribute('data-vote', kind + ':' + id);
    var btn = h('button', 'gv-btn');
    btn.type = 'button';
    var note = h('p', 'gv-note', t('voteNote'));

    function paint() {
      var mine = !!store.mine[mineKey(kind, id)];
      var n = totalOf(kind, id, raw);
      btn.classList.toggle('is-on', mine);
      btn.setAttribute('aria-pressed', mine ? 'true' : 'false');
      var key = (mine ? 'voted' : 'vote') + (kind === 'track' ? 'Track' : 'Chapter');
      btn.textContent = t(key, { n: n });
      note.textContent = t('voteNote');
    }

    btn.addEventListener('click', function () {
      var k = mineKey(kind, id);
      if (store.mine[k]) delete store.mine[k]; else store.mine[k] = 1;
      saveStore();
      paint();                                                     // места в топах пересчитаются при следующем показе
    });
    box.appendChild(btn);
    box.appendChild(note);
    box.paint = paint;
    paint();
    return box;
  }

  function mountVote(kind) {
    var tries = 0;
    var timer = window.setInterval(function () {
      tries++;
      var id = idFromUrl(kind) || idFromTitle(kind);
      var anchor = doc.querySelector('main h1, h1');
      if (id && (anchor || tries > 24)) {
        window.clearInterval(timer);
        voteBox = buildVote(kind, id);
        var custom = doc.getElementById('gild-vote-root');
        if (custom) custom.appendChild(voteBox);
        else if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(voteBox, anchor.nextSibling);
        else (doc.querySelector('main') || doc.body).insertBefore(voteBox, (doc.querySelector('main') || doc.body).firstChild);
        voteBox.setAttribute('data-kind', kind);
        voteBox.setAttribute('data-id', id);
        return;
      }
      if (tries > 40) window.clearInterval(timer);                 // id так и не определился — кнопку не показываем
    }, 250);
  }

  /* ==========================================================================
     ШЕРИНГ: постер на Canvas 800×1000 + соцсети
     ========================================================================== */
  var SERIF = '"Cinzel","Cormorant Garamond",Georgia,serif';
  var MONO = '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
  var ui = {};
  var cur = null;
  var lastFocus = null;

  function shareBase() {
    if (CFG.siteUrl) return String(CFG.siteUrl).replace(/\/+$/, '') + '/' + (location.pathname.split('/').pop() || 'index.html');
    return location.href.split('#')[0];
  }

  function shareModel(top) {
    var title = pick(top, 'titleRu', 'titleEn');
    var rows = [];
    var cover = '';
    if (top.type === 'nominations') {
      nominationsOf(top).slice(0, 3).forEach(function (n) {
        var lead = n.rows[0];
        if (lead) { rows.push({ name: lead.name, right: '', sub: n.title }); if (!cover && lead.cover) cover = lead.cover; }
      });
    } else {
      var src = rowsOf(top);
      src.slice(0, 3).forEach(function (r) {
        var right = '';
        if (top.type === 'chart') right = r.votes + ' ' + t('votesWord');
        if (top.type === 'list' && r.level) right = r.level + '/5';
        rows.push({ name: r.name, right: right, sub: r.sub || r.status || '' });
      });
      if (src[0] && src[0].cover) cover = src[0].cover;
    }
    var url = shareBase() + '#gt-' + top.id;
    var text = t('shareText', { n: top.n, title: title }) + '\n' +
      rows.map(function (r, i) { return (i + 1) + '. ' + r.name; }).join('\n');
    return { top: top, n: top.n, title: title, rows: rows, cover: cover, url: url, text: text };
  }

  function loadImg(src) {
    return new Promise(function (resolve) {
      if (!src) { resolve(null); return; }
      var img = new Image();
      try {
        var a = doc.createElement('a');
        a.href = src;
        if (a.origin && a.origin !== location.origin && /^https?:/i.test(a.href)) img.crossOrigin = 'anonymous';
      } catch (e) { /* без crossOrigin */ }
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };                // герб нарисуется сам
      img.src = src;
    });
  }

  function ensureFonts() {
    if (!doc.fonts || !doc.fonts.load) return Promise.resolve();
    var load = Promise.all([doc.fonts.load('700 28px "JetBrains Mono"'), doc.fonts.load('700 40px "Cinzel"')]).catch(function () { /* системный шрифт */ });
    return Promise.race([load, new Promise(function (res) { window.setTimeout(res, 1200); })]);
  }

  function spaced(c, text, cx, y, sp) {
    var widths = [];
    var total = 0;
    var i;
    for (i = 0; i < text.length; i++) { var w = c.measureText(text.charAt(i)).width; widths.push(w); total += w + sp; }
    total -= sp;
    var x = cx - total / 2;
    var align = c.textAlign;
    c.textAlign = 'left';
    for (i = 0; i < text.length; i++) { c.fillText(text.charAt(i), x, y); x += widths[i] + sp; }
    c.textAlign = align;
  }

  function wrapLines(c, text, maxW, maxLines) {
    var words = String(text).split(/\s+/);
    var lines = [];
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (c.measureText(test).width <= maxW || !line) line = test;
      else { lines.push(line); line = words[i]; }
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (last.length > 1 && c.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last + '…';
    }
    return lines;
  }

  function fitText(c, text, maxW) {
    var s = String(text);
    if (c.measureText(s).width <= maxW) return s;
    while (s.length > 1 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  function drawPoster(canvas, m, img) {
    var W = 800;
    var H = 1000;
    canvas.width = W;
    canvas.height = H;
    var c = canvas.getContext('2d');
    var i;

    // фон: обсидиан, золотое и багровое свечение
    c.fillStyle = '#0a0a0f';
    c.fillRect(0, 0, W, H);
    var g1 = c.createRadialGradient(W * 0.5, 0, 0, W * 0.5, 0, 620);
    g1.addColorStop(0, 'rgba(201,162,39,.22)');
    g1.addColorStop(1, 'rgba(201,162,39,0)');
    c.fillStyle = g1;
    c.fillRect(0, 0, W, H);
    var g2 = c.createRadialGradient(W, H, 0, W, H, 640);
    g2.addColorStop(0, 'rgba(139,0,0,.38)');
    g2.addColorStop(1, 'rgba(139,0,0,0)');
    c.fillStyle = g2;
    c.fillRect(0, 0, W, H);

    // двойная золотая рамка и уголки
    c.strokeStyle = '#c9a227';
    c.lineWidth = 2;
    c.strokeRect(24, 24, W - 48, H - 48);
    c.strokeStyle = 'rgba(201,162,39,.4)';
    c.lineWidth = 1;
    c.strokeRect(36, 36, W - 72, H - 72);
    c.strokeStyle = '#ffd700';
    c.lineWidth = 3;
    [[24, 24, 1, 1], [W - 24, 24, -1, 1], [24, H - 24, 1, -1], [W - 24, H - 24, -1, -1]].forEach(function (p) {
      c.beginPath();
      c.moveTo(p[0], p[1] + 28 * p[3]);
      c.lineTo(p[0], p[1]);
      c.lineTo(p[0] + 28 * p[2], p[1]);
      c.stroke();
    });

    c.textBaseline = 'alphabetic';
    c.textAlign = 'center';

    // логотип
    c.fillStyle = '#f1e6bb';
    c.font = '700 46px ' + SERIF;
    spaced(c, 'GILDSPINE', W / 2, 112, 12);
    c.fillStyle = '#c9a227';
    c.font = '500 16px ' + MONO;
    spaced(c, 'STAY GOLD', W / 2, 142, 8);

    // плашка «ТОП #N»
    var tag = t('top') + ' #' + m.n;
    c.font = '800 22px ' + MONO;
    var tw = c.measureText(tag).width + 40;
    var tg = c.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0);
    tg.addColorStop(0, '#fff6d6');
    tg.addColorStop(0.55, '#ffd700');
    tg.addColorStop(1, '#c9a227');
    c.fillStyle = tg;
    c.fillRect(W / 2 - tw / 2, 176, tw, 40);
    c.fillStyle = '#0a0a0f';
    c.fillText(tag, W / 2, 205);

    // название топа
    c.fillStyle = '#f1ece0';
    c.font = '700 38px ' + SERIF;
    var lines = wrapLines(c, m.title, 640, 3);
    for (i = 0; i < lines.length; i++) c.fillText(lines[i], W / 2, 262 + i * 46);

    // обложка лидера (из data.js) или герб
    var size = 250;
    var cx = (W - size) / 2;
    var cy = 262 + Math.max(lines.length, 1) * 46 + 4;
    if (cy + size > 690) cy = 690 - size;
    c.save();
    if (img) {
      var s = Math.min(img.width, img.height);
      c.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, cx, cy, size, size);
    } else {
      drawSigil(c, cx, cy, size);
    }
    c.restore();
    c.strokeStyle = '#ffd700';
    c.lineWidth = 3;
    c.strokeRect(cx - 5, cy - 5, size + 10, size + 10);
    c.strokeStyle = 'rgba(201,162,39,.5)';
    c.lineWidth = 1;
    c.strokeRect(cx - 12, cy - 12, size + 24, size + 24);

    // первые три места
    var y0 = 716;
    for (i = 0; i < Math.min(3, m.rows.length); i++) {
      var r = m.rows[i];
      var y = y0 + i * 68;
      c.strokeStyle = 'rgba(201,162,39,.3)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(70, y - 38);
      c.lineTo(W - 70, y - 38);
      c.stroke();
      c.textAlign = 'left';
      c.fillStyle = i === 0 ? '#ffd700' : (i === 1 ? '#d8d3c4' : '#b87333');
      c.font = '800 32px ' + MONO;
      c.fillText('#' + pad(i + 1), 72, y);
      c.fillStyle = '#f1e6bb';
      c.font = '700 24px ' + MONO;
      var maxName = r.right ? 400 : 560;
      c.fillText(fitText(c, r.name, maxName), 176, y - 4);
      if (r.sub) {
        c.fillStyle = '#8d8670';
        c.font = '500 15px ' + MONO;
        c.fillText(fitText(c, r.sub, maxName), 176, y + 18);
      }
      if (r.right) {
        c.textAlign = 'right';
        c.fillStyle = '#ffd700';
        c.font = '800 22px ' + MONO;
        c.fillText(r.right, W - 72, y - 2);
      }
    }

    // подвал
    c.textAlign = 'center';
    c.fillStyle = '#8d8670';
    c.font = '500 16px ' + MONO;
    var host = '';
    try { host = new URL(m.url).host; } catch (e) { host = 'gildspine'; }
    c.fillText(host || 'gildspine', W / 2, 950);
  }

  function buildShare() {
    if (ui.modal) return;
    ui.modal = h('div', 'gt-sh');
    ui.modal.setAttribute('aria-hidden', 'true');
    ui.win = h('div', 'gt-sw');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    var hd = h('div', 'gt-sh-h');
    ui.title = h('h2');
    ui.x = h('button', 'gt-x', '×');
    ui.x.type = 'button';
    ui.x.addEventListener('click', closeShare);
    hd.appendChild(ui.title);
    hd.appendChild(ui.x);

    var body = h('div', 'gt-sb-body');
    var pv = h('div', 'gt-pv');
    ui.cv = h('canvas');
    ui.wait = h('span', 'gt-wait');
    pv.appendChild(ui.cv);
    pv.appendChild(ui.wait);

    ui.acts = h('div', 'gt-acts');
    ui.toast = h('p', 'gt-toast');
    ui.toast.setAttribute('aria-live', 'polite');

    body.appendChild(pv);
    body.appendChild(ui.acts);
    body.appendChild(ui.toast);
    ui.win.appendChild(hd);
    ui.win.appendChild(body);
    ui.modal.appendChild(ui.win);
    doc.body.appendChild(ui.modal);

    ui.modal.addEventListener('pointerdown', function (e) { if (e.target === ui.modal) closeShare(); });
    ui.modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeShare(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(ui.modal.querySelectorAll('button, a[href]'), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function toast(msg) { if (ui.toast) ui.toast.textContent = msg; }

  function downloadPoster() {
    try {
      ui.cv.toBlob(function (blob) {
        if (!blob) { toast(t('downloadFail')); return; }
        var u = URL.createObjectURL(blob);
        var a = h('a');
        a.href = u;
        a.download = 'gildspine-top-' + cur.n + '.png';
        doc.body.appendChild(a);
        a.click();
        doc.body.removeChild(a);
        window.setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      }, 'image/png');
    } catch (e) { toast(t('downloadFail')); }                     // холст «загрязнён» чужой картинкой или file://
  }

  function systemShare() {
    if (!navigator.share || !cur) return;
    function plain() { navigator.share({ title: cur.title, text: cur.text, url: cur.url }).catch(function () { /* закрыли меню */ }); }
    try {
      ui.cv.toBlob(function (blob) {
        if (blob && window.File && navigator.canShare) {
          var f = new File([blob], 'gildspine-top-' + cur.n + '.png', { type: 'image/png' });
          if (navigator.canShare({ files: [f] })) {
            navigator.share({ files: [f], title: cur.title, text: cur.text + '\n' + cur.url }).catch(function () { /* закрыли меню */ });
            return;
          }
        }
        plain();
      }, 'image/png');
    } catch (e) { plain(); }
  }

  function fillShare() {
    ui.win.setAttribute('aria-label', t('shareTitle'));
    ui.title.textContent = t('shareTitle') + ' · ' + t('top') + ' #' + cur.n;
    ui.x.setAttribute('aria-label', t('close'));
    ui.cv.setAttribute('role', 'img');
    ui.cv.setAttribute('aria-label', t('posterAlt'));
    ui.toast.textContent = '';
    ui.acts.textContent = '';

    var dl = h('button', 'gt-b gt-b--main', t('download'));
    dl.type = 'button';
    dl.addEventListener('click', downloadPoster);
    ui.acts.appendChild(dl);

    var u = encodeURIComponent(cur.url);
    var tx = encodeURIComponent(cur.text);
    var soc = h('div', 'gt-soc');
    [
      ['Telegram', 'https://t.me/share/url?url=' + u + '&text=' + tx],
      ['VK', 'https://vk.com/share.php?url=' + u + '&title=' + encodeURIComponent(cur.text)],
      ['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(cur.text + '\n' + cur.url)],
      ['X / Twitter', 'https://twitter.com/intent/tweet?text=' + tx + '&url=' + u]
    ].forEach(function (s) {
      var a = h('a', 'gt-b', s[0]);
      a.href = s[1];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      soc.appendChild(a);
    });
    ui.acts.appendChild(soc);

    if (navigator.share) {
      var sys = h('button', 'gt-b', t('sys'));
      sys.type = 'button';
      sys.addEventListener('click', systemShare);
      ui.acts.appendChild(sys);
    }

    var cp = h('button', 'gt-b', t('copyLink'));
    cp.type = 'button';
    cp.addEventListener('click', function () {
      copyText(cur.text + '\n' + cur.url).then(function () {
        cp.textContent = t('copied');
        window.setTimeout(function () { cp.textContent = t('copyLink'); }, 2000);
      }, function () { toast(t('copyFail')); });
    });
    ui.acts.appendChild(cp);
  }

  function paintPoster() {
    ui.wait.textContent = t('drawing');
    var token = {};
    ui.token = token;
    Promise.all([ensureFonts(), loadImg(cur.cover)]).then(function (r) {
      if (ui.token !== token || !cur) return;
      drawPoster(ui.cv, cur, r[1]);
      ui.wait.textContent = '';
    });
  }

  function openShare(top) {
    buildShare();
    lastFocus = doc.activeElement;
    cur = shareModel(top);
    fillShare();
    paintPoster();
    ui.modal.setAttribute('aria-hidden', 'false');
    html.classList.add('gt-lock');
    window.requestAnimationFrame(function () {
      ui.modal.classList.add('is-open');
      window.setTimeout(function () { if (cur) ui.x.focus({ preventScroll: true }); }, 120);
    });
  }

  function closeShare() {
    if (!ui.modal || !ui.modal.classList.contains('is-open')) return;
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    html.classList.remove('gt-lock');
    ui.token = null;
    cur = null;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ И ЗАПУСК
     ========================================================================== */
  function init() {
    if (started) return;
    var key = pageKey();
    var hasTops = (CFG.tops || []).some(function (tp) { return tp.page === key; });
    var isVotePage = key === 'track' || key === 'chapter';
    if (!hasTops && !isVotePage) return;                           // на этой странице топов и голосования нет
    started = true;
    loadStore();
    injectStyle();

    if (isVotePage) { mountVote(key); return; }

    root = doc.getElementById(ROOT_ID);
    if (!root) {
      root = doc.createElement('div');
      root.id = ROOT_ID;
      var footer = doc.querySelector('.site-footer, footer');
      if (footer && footer.parentNode) footer.parentNode.insertBefore(root, footer);          // перед футером
      else (doc.querySelector('main') || doc.body).appendChild(root);
    }
    render();

    // ссылка из шеринга ведёт прямо к нужному топу
    var hash = location.hash || '';
    if (hash.indexOf('#gt-') === 0) {
      var target = doc.getElementById(hash.slice(1));
      if (target) window.setTimeout(function () { target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); }, 200);
    }
  }

  // язык сайта изменился: тексты, названия и подписи перерисовываются; открытый постер перерисовывается тоже
  function onLang() {
    if (!started) return;
    if (voteBox && voteBox.paint) voteBox.paint();
    if (root) render();
    if (cur && ui.modal && ui.modal.classList.contains('is-open')) {
      var top = cur.top;
      cur = shareModel(top);
      fillShare();
      paintPoster();
    }
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) {
    if (LANG_KEYS.indexOf(e.key) !== -1) onLang();
    else if (e.key === CFG.storageKey && started) { loadStore(); if (voteBox && voteBox.paint) voteBox.paint(); if (root) render(); }
  });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineTops = {
    version: '2.0.0',
    config: CFG,
    resetVotes: function () { store = { mine: {} }; saveStore(); if (voteBox && voteBox.paint) voteBox.paint(); if (root) render(); }
  };
})();
   // Очистка технических комментариев и мелких приписок через точку в топах
(function () {
  var st = document.createElement('style');
  st.textContent = [
    '.gt-dot, .gt-tag-inline, [class*="gt-head"] small, [class*="gt-title"] span, [class*="gt-sub"] { display: none !important; }'
  ].join('\n');
  document.head.appendChild(st);

  function cleanTopTexts() {
    document.querySelectorAll('[class*="gt-"]').forEach(function (el) {
      if (el.children.length === 0 && el.textContent) {
        var t = el.textContent;
        // Убираем приписки через точку (• ВЫБОР АВТОРА, • АВТО-ЧАРТ ПО ГОЛОСАМ и т.д.)
        if (t.indexOf('•') !== -1) {
          el.textContent = t.split('•')[0].trim();
        }
        // Убираем технические подсказки про js/data.js, конфиг и браузер
        t = el.textContent
          .replace(/Обложки\s*[—-]\s*из\s*js\/data\.js\.?/gi, '')
          .replace(/Пути к картинкам\s*[—-]\s*в конфиге,?/gi, '')
          .replace(/Замените шаблоны настоящими цитатами\.?/gi, '')
          .replace(/Голоса хранятся в вашем браузере\.?/gi, '')
          .trim();
        el.textContent = t;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(cleanTopTexts, 60); });
  } else {
    setTimeout(cleanTopTexts, 60);
  }
  document.addEventListener('click', function () { setTimeout(cleanTopTexts, 80); });
})();
