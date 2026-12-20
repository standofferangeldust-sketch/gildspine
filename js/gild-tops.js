/* ==========================================================================
   GILDSPINE — Stay Gold
   js/gild-tops.js  ·  10 тематических Топов (рейтингов) по страницам сайта

   Страница определяется по location.pathname и рендерится ТОЛЬКО то, что к ней относится:
     index    → Топ #1 «3 главных трека для входа в мир», Топ #2 «Ключевые главы для старта»
     music    → Топ #3 «Народный чарт треков» (голосование), Топ #4 «Топ релизов по атмосфере» (номинации)
     book     → Топ #5 «Народный рейтинг глав» (голосование), Топ #6 «Топ-5 знаковых цитат»
     universe → Топ #7 «Опаснейшие локации», Топ #8 «Ключевые фигуры и силы» (lore.html тоже считается Вселенной)
     media    → Топ #9 «Топ-5 артов и обложек» (голосование)
     donate   → Топ #10 «Топ-10 Свидетелей и Меценатов»
   Топы вставляются в контейнер #gild-tops-root, а если его нет — перед <footer>.
   Голоса хранятся в localStorage этого браузера, места пересчитываются и переставляются на лету.
   Язык RU / EN — из localStorage («gildspine-lang» / «gildspine_lang» / «lang»).

   Подключение (после js/data.js):  <script src="js/gild-tops.js" defer></script>
   ========================================================================== */

/* ==========================================================================
   ★★★ НАСТРОЙКИ: GILD_TOPS_CONFIG — МЕНЯЙТЕ ЗДЕСЬ ★★★

   Каждый топ:
     id            — уникальное имя; n — номер топа (#1…#10); page — страница:
                     'index' | 'music' | 'book' | 'universe' | 'media' | 'donate';
     type          — 'list'        — рейтинг «выбор автора» (с необязательным level — уровень угрозы 1–5),
                     'vote'        — интерактивное голосование,
                     'nominations' — голосование по номинациям,
                     'quotes'      — цитаты с кнопкой «Скопировать»,
                     'patrons'     — пьедестал меценатов (#01–#10);
     titleRu / titleEn, subRu / subEn — заголовок и подпись;
     source        — (для 'vote') 'tracks' или 'chapters': пункты берутся из js/data.js автоматически,
                     а если данных нет — используются items ниже.
   Пункты (items):
     id, titleRu / titleEn, subRu / subEn, descRu / descEn, url, image, tagRu / tagEn,
     level (1–5, угроза), votes (стартовое число голосов).
   Меценаты (patrons): name, statusRu / statusEn, amount; isFree: true — «свободное место».
   Цитаты (quotes): textRu / textEn, srcRu / srcEn.
   Все тексты ниже — шаблоны: замените их на свои.
   ========================================================================== */
var GILD_TOPS_CONFIG = {

  storageKey: 'gildspine-tops-votes',

  tops: [

    /* ---------------------------- ГЛАВНАЯ ---------------------------- */
    {
      id: 'top1', n: 1, page: 'index', type: 'list', badge: 'author',
      titleRu: '3 главных трека для входа в мир', titleEn: '3 Essential Tracks to Enter the World',
      subRu: 'Выбор автора: с чего начать знакомство со вселенной.', subEn: 'The author’s pick: where to begin your journey through the universe.',
      items: [
        { id: 'track-4', titleRu: 'Название трека — самый новый', titleEn: 'Track title — the newest', subRu: 'Тяжёлый фонк · вход в мир', subEn: 'Heavy phonk · the way in',
          descRu: 'Короткое объяснение, почему этот трек открывает вселенную.', descEn: 'A short note on why this track opens the universe.', url: 'track.html?id=track-4' },
        { id: 'track-3', titleRu: 'Название трека — атмосфера', titleEn: 'Track title — atmosphere', subRu: 'Тёмный эмбиент · глубина', subEn: 'Dark ambient · depth',
          descRu: 'Трек, в котором слышна тишина Бездны.', descEn: 'The track in which you can hear the silence of the Abyss.', url: 'track.html?id=track-3' },
        { id: 'track-2', titleRu: 'Название трека — удар', titleEn: 'Track title — the strike', subRu: 'Индастриал · бас', subEn: 'Industrial · bass',
          descRu: 'Самый прямой разговор на языке баса.', descEn: 'The most direct conversation in the language of bass.', url: 'track.html?id=track-2' }
      ]
    },
    {
      id: 'top2', n: 2, page: 'index', type: 'list', badge: 'author',
      titleRu: 'Ключевые главы книги для старта', titleEn: 'Key Chapters of the Book to Start With',
      subRu: 'Выбор автора: главы, с которых проще всего войти в историю.', subEn: 'The author’s pick: the chapters that make the easiest way into the story.',
      items: [
        { id: 'b1-ch1', titleRu: 'Глава 1 — название', titleEn: 'Chapter 1 — title', subRu: 'Начало пути', subEn: 'The beginning of the road',
          descRu: 'Первая встреча с миром и золотой жилой.', descEn: 'The first meeting with the world and the golden vein.', url: 'chapter.html?id=b1-ch1' },
        { id: 'b1-ch2', titleRu: 'Глава 2 — название', titleEn: 'Chapter 2 — title', subRu: 'Первый спуск', subEn: 'The first descent',
          descRu: 'Цена первой частоты.', descEn: 'The price of the first frequency.', url: 'chapter.html?id=b1-ch2' },
        { id: 'b1-ch3', titleRu: 'Глава 3 — название', titleEn: 'Chapter 3 — title', subRu: 'Встреча с Бездной', subEn: 'Meeting the Abyss',
          descRu: 'Момент, после которого пути назад нет.', descEn: 'The moment after which there is no way back.', url: 'chapter.html?id=b1-ch3' }
      ]
    },

    /* ----------------------------- МУЗЫКА ----------------------------- */
    {
      id: 'top3', n: 3, page: 'music', type: 'vote', source: 'tracks',
      titleRu: 'Народный чарт треков', titleEn: 'The People’s Track Chart',
      subRu: 'Голосуйте за любимые треки — места пересчитываются сразу.', subEn: 'Vote for your favourite tracks — the places update instantly.',
      items: [
        { id: 'track-1', titleRu: 'Трек 1 — название', titleEn: 'Track 1 — title', subRu: 'Релиз', subEn: 'Release', votes: 0, url: 'track.html?id=track-1' },
        { id: 'track-2', titleRu: 'Трек 2 — название', titleEn: 'Track 2 — title', subRu: 'Релиз', subEn: 'Release', votes: 0, url: 'track.html?id=track-2' },
        { id: 'track-3', titleRu: 'Трек 3 — название', titleEn: 'Track 3 — title', subRu: 'Релиз', subEn: 'Release', votes: 0, url: 'track.html?id=track-3' },
        { id: 'track-4', titleRu: 'Трек 4 — название', titleEn: 'Track 4 — title', subRu: 'Релиз', subEn: 'Release', votes: 0, url: 'track.html?id=track-4' }
      ]
    },
    {
      id: 'top4', n: 4, page: 'music', type: 'nominations',
      titleRu: 'Топ релизов по атмосфере', titleEn: 'Top Releases by Atmosphere',
      subRu: 'Один голос в каждой номинации. Передумали — выберите другой релиз.', subEn: 'One vote per nomination. Changed your mind — pick another release.',
      nominations: [
        { id: 'bass', titleRu: 'Самый тяжёлый бас', titleEn: 'The Heaviest Bass' },
        { id: 'drive', titleRu: 'Ночной драйв', titleEn: 'Night Drive' },
        { id: 'deep', titleRu: 'Мрачная глубина', titleEn: 'Gloomy Depth' }
      ],
      items: [
        { id: 'track-1', titleRu: 'Релиз 1 — название', titleEn: 'Release 1 — title', votes: 0 },
        { id: 'track-2', titleRu: 'Релиз 2 — название', titleEn: 'Release 2 — title', votes: 0 },
        { id: 'track-3', titleRu: 'Релиз 3 — название', titleEn: 'Release 3 — title', votes: 0 },
        { id: 'track-4', titleRu: 'Релиз 4 — название', titleEn: 'Release 4 — title', votes: 0 }
      ]
    },

    /* ------------------------------ КНИГА ------------------------------ */
    {
      id: 'top5', n: 5, page: 'book', type: 'vote', source: 'chapters',
      titleRu: 'Народный рейтинг глав', titleEn: 'The Readers’ Chapter Ranking',
      subRu: 'Читатели выбирают главы, которые зацепили сильнее всего.', subEn: 'Readers choose the chapters that hooked them the most.',
      items: [
        { id: 'b1-ch1', titleRu: 'Глава 1 — название', titleEn: 'Chapter 1 — title', subRu: 'Книга I', subEn: 'Book I', votes: 0, url: 'chapter.html?id=b1-ch1' },
        { id: 'b1-ch2', titleRu: 'Глава 2 — название', titleEn: 'Chapter 2 — title', subRu: 'Книга I', subEn: 'Book I', votes: 0, url: 'chapter.html?id=b1-ch2' },
        { id: 'b1-ch3', titleRu: 'Глава 3 — название', titleEn: 'Chapter 3 — title', subRu: 'Книга I', subEn: 'Book I', votes: 0, url: 'chapter.html?id=b1-ch3' }
      ]
    },
    {
      id: 'top6', n: 6, page: 'book', type: 'quotes',
      titleRu: 'Топ-5 знаковых цитат из книги', titleEn: 'Top 5 Signature Quotes from the Book',
      subRu: 'Строки, которые хочется унести с собой. Замените шаблоны настоящими цитатами.', subEn: 'Lines you want to carry away. Replace the templates with real quotes.',
      items: [
        { id: 'q1', textRu: 'Золото не тускнеет — даже во тьме.', textEn: 'Gold does not fade — even in the dark.', srcRu: 'Девиз проекта', srcEn: 'The motto of the project' },
        { id: 'q2', textRu: 'Тишина — тоже частота, просто самая дорогая.', textEn: 'Silence is a frequency too — simply the most expensive one.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' },
        { id: 'q3', textRu: 'Бездна не зовёт. Она просто ждёт, когда ты услышишь сам.', textEn: 'The Abyss does not call. It simply waits for you to hear it yourself.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' },
        { id: 'q4', textRu: 'У каждого баса есть легенда, у каждой легенды — цена.', textEn: 'Every bass has a legend, and every legend has a price.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' },
        { id: 'q5', textRu: 'Шип на стебле — не злоба, а память о том, что кто-то пытался сорвать.', textEn: 'A thorn on the stem is not malice but a memory of someone who tried to pick it.', srcRu: 'Книга I, глава …', srcEn: 'Book I, chapter …' }
      ]
    },

    /* ---------------------------- ВСЕЛЕННАЯ ---------------------------- */
    {
      id: 'top7', n: 7, page: 'universe', type: 'list', badge: 'author',
      titleRu: 'Топ опаснейших локаций мира', titleEn: 'Top Most Dangerous Locations of the World',
      subRu: 'Чем выше место, тем меньше шансов вернуться прежним.', subEn: 'The higher the place, the smaller the chance of coming back the same.',
      items: [
        { id: 'l1', titleRu: 'Алая Бездна', titleEn: 'The Crimson Abyss', subRu: 'Глубинный ярус', subEn: 'Deep tier', level: 5,
          descRu: 'Здесь у крови есть частота, а у частоты — цена.', descEn: 'Here blood has a frequency, and the frequency has a price.' },
        { id: 'l2', titleRu: 'Ядро — золотая воронка', titleEn: 'The Core — the golden funnel', subRu: 'Сердце мира', subEn: 'The heart of the world', level: 5,
          descRu: 'Источник энергии и частот; там обитает Тень.', descEn: 'The source of energy and frequencies; Shadow dwells there.' },
        { id: 'l3', titleRu: 'Храм Ритма', titleEn: 'The Temple of Rhythm', subRu: 'Окраина Пустошей', subEn: 'Edge of the Wastelands', level: 4,
          descRu: 'Алые звуковые волны бьют в такт баса.', descEn: 'Crimson sound waves strike in time with the bass.' },
        { id: 'l4', titleRu: 'Бункер Они', titleEn: 'Oni’s Bunker', subRu: 'Скалистая расщелина', subEn: 'A rocky crevice', level: 4,
          descRu: 'Убежище, хранящее технологии и тайны прошлого.', descEn: 'A refuge that keeps technologies and secrets of the past.' },
        { id: 'l5', titleRu: 'Неоновые Кварталы', titleEn: 'The Neon Quarters', subRu: 'Нижний Мир', subEn: 'The Lower World', level: 3,
          descRu: 'Душный техногенный муравейник без настоящего неба.', descEn: 'A stifling techno anthill with no real sky.' }
      ]
    },
    {
      id: 'top8', n: 8, page: 'universe', type: 'list', badge: 'author',
      titleRu: 'Топ ключевых фигур и сил Вселенной', titleEn: 'Top Key Figures and Forces of the Universe',
      subRu: 'Те, от кого зависит, как прозвучит финал.', subEn: 'Those on whom the sound of the finale depends.',
      items: [
        { id: 'f1', titleRu: 'Золотой Стержень', titleEn: 'The Golden Rod', subRu: 'Сила', subEn: 'Force', tagRu: 'СИЛА', tagEn: 'FORCE',
          descRu: 'Ось мироздания, на частоте которой звучит всё.', descEn: 'The axis of creation on whose frequency everything sounds.' },
        { id: 'f2', titleRu: 'Тень', titleEn: 'Shadow', subRu: 'Обитель Ядра', subEn: 'Dweller of the Core', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER',
          descRu: 'Хранитель источника, единственный оставшийся там.', descEn: 'The keeper of the source, the only one who remained there.' },
        { id: 'f3', titleRu: 'Эхо', titleEn: 'Echo', subRu: 'Рождённая в Ядре', subEn: 'Born in the Core', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER',
          descRu: 'Голос, который отражает саму частоту.', descEn: 'A voice that reflects the frequency itself.' },
        { id: 'f4', titleRu: 'Кастер', titleEn: 'Caster', subRu: 'Певчий с золотой жилой', subEn: 'The cantor with the golden vein', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER',
          descRu: 'Носитель Первой частоты.', descEn: 'The bearer of the First Frequency.' },
        { id: 'f5', titleRu: 'Они', titleEn: 'Oni', subRu: 'Хранитель Бункера', subEn: 'Keeper of the Bunker', tagRu: 'ПЕРСОНАЖ', tagEn: 'CHARACTER',
          descRu: 'Тот, кто опустил клинок из любопытства.', descEn: 'The one who lowered the blade out of curiosity.' }
      ]
    },

    /* ------------------------------ МЕДИА ------------------------------ */
    {
      id: 'top9', n: 9, page: 'media', type: 'vote',
      titleRu: 'Топ-5 артов и обложек', titleEn: 'Top 5 Artworks and Covers',
      subRu: 'Голосуйте за лучший визуал проекта.', subEn: 'Vote for the best visual of the project.',
      items: [
        { id: 'a1', titleRu: 'Арт 1 — название', titleEn: 'Artwork 1 — title', subRu: 'Обложка', subEn: 'Cover', image: 'assets/images/art-1.jpg', votes: 0 },
        { id: 'a2', titleRu: 'Арт 2 — название', titleEn: 'Artwork 2 — title', subRu: 'Иллюстрация', subEn: 'Illustration', image: 'assets/images/art-2.jpg', votes: 0 },
        { id: 'a3', titleRu: 'Арт 3 — название', titleEn: 'Artwork 3 — title', subRu: 'Персонаж', subEn: 'Character', image: 'assets/images/art-3.jpg', votes: 0 },
        { id: 'a4', titleRu: 'Арт 4 — название', titleEn: 'Artwork 4 — title', subRu: 'Локация', subEn: 'Location', image: 'assets/images/art-4.jpg', votes: 0 },
        { id: 'a5', titleRu: 'Арт 5 — название', titleEn: 'Artwork 5 — title', subRu: 'Обложка', subEn: 'Cover', image: 'assets/images/art-5.jpg', votes: 0 }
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
      top: 'ТОП', author: 'ВЫБОР АВТОРА', people: 'ГОЛОСОВАНИЕ ЧИТАТЕЛЕЙ', vote: '✦ ГОЛОС', voted: '✓ ВАШ ГОЛОС', votes: 'голосов',
      open: 'ОТКРЫТЬ →', copy: 'Скопировать цитату', copied: '✓ Скопировано', copyFail: 'Выделите и скопируйте вручную',
      threat: 'УРОВЕНЬ УГРОЗЫ', free: 'СВОБОДНОЕ МЕСТО', seat: 'Ваше имя может быть здесь', local: 'Голоса сохраняются в вашем браузере.',
      nom: 'НОМИНАЦИЯ', ariaVote: 'Проголосовать за «{n}»', ariaUnvote: 'Снять голос за «{n}»'
    },
    en: {
      top: 'TOP', author: 'AUTHOR’S PICK', people: 'READERS’ VOTE', vote: '✦ VOTE', voted: '✓ YOUR VOTE', votes: 'votes',
      open: 'OPEN →', copy: 'Copy the quote', copied: '✓ Copied', copyFail: 'Select it and copy manually',
      threat: 'THREAT LEVEL', free: 'OPEN SEAT', seat: 'Your name could be here', local: 'Votes are saved in your browser.',
      nom: 'NOMINATION', ariaVote: 'Vote for “{n}”', ariaUnvote: 'Remove the vote for “{n}”'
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

  function D() { return window.GildspineData || null; }

  function trData(v) {
    var d = D();
    if (d && typeof d.tr === 'function') { try { return String(d.tr(v) || ''); } catch (e) { /* дальше */ } }
    if (typeof v === 'string') return v;
    return v ? String(v[lang()] || v.ru || '') : '';
  }

  function pageKey() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase().replace(/\.html?$/, '');
    if (!f) f = 'index';
    if (f === 'lore') f = 'universe';
    return f;
  }

  /* ---------- хранилище голосов ---------- */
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

  /* ---------- пункты и названия ---------- */
  function fromSource(src) {
    var d = D();
    if (!d) return [];
    var list = src === 'tracks' ? d.tracks : (src === 'chapters' ? d.chapters : null);
    if (!Array.isArray(list)) return [];
    return list.filter(function (x) { return src !== 'chapters' || !x.status || x.status === 'readable' || x.status === 'available'; })
      .slice(0, 12)
      .map(function (x) {
        return { id: x.id, _data: x, votes: 0, url: (src === 'tracks' ? 'track.html?id=' : 'chapter.html?id=') + x.id };
      });
  }

  function itemsOf(top) {
    if (top.source) {
      var built = fromSource(top.source);
      if (built.length) return built;
    }
    return top.items || [];
  }

  function nameOf(it) {
    if (it.titleRu || it.titleEn) return pick(it, 'titleRu', 'titleEn');
    if (it._data) return trData(it._data.title) || String(it.id);
    return String(it.id || '');
  }

  function subOf(it) { return pick(it, 'subRu', 'subEn'); }

  /* ==========================================================================
     СТИЛИ: лёгкие, без blur; имена классов подобраны так, чтобы глобальный
     css/luxe-override.css не перекрашивал рамки и кнопки
     ========================================================================== */
  var CSS = [
    ".gt-wrap,.gt-wrap *{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important}",
    '.gt-wrap{display:block;width:100%;padding:clamp(1.6rem,4vw,3rem) 0;color:#d9cfa8}',
    '.gt-wrap *{box-sizing:border-box}',
    '.gt-in{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '.gt-sec{margin:0 0 clamp(2.4rem,5vw,3.6rem)}',
    '.gt-sec:last-child{margin-bottom:0}',

    /* шапка топа */
    '.gt-top{margin:0 0 1.4rem}',
    '.gt-no{display:inline-block;margin:0 0 .6rem;padding:.2rem .7rem;font-size:.62rem;font-weight:800;letter-spacing:.24em;color:#0a0a0f;border-radius:2px;background:linear-gradient(135deg,#fff6d6,#ffd700 55%,#c9a227)}',
    ".gt-wrap .gt-hd{margin:0!important;font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:clamp(1.2rem,1rem + 1.2vw,1.8rem)!important;font-weight:700!important;letter-spacing:.08em!important;line-height:1.3!important;color:#f1ece0!important;overflow-wrap:anywhere}",
    '.gt-wrap .gt-hd::after{content:"";display:block;width:56px;height:2px;margin-top:.7rem;background:linear-gradient(90deg,#c9a227,transparent)}',
    '.gt-wrap .gt-sub{margin:.8rem 0 0!important;max-width:64ch!important;font-size:.8rem;line-height:1.65;color:#a09eae}',
    '.gt-flag{display:inline-block;margin-left:.6rem;font-size:.58rem;font-weight:700;letter-spacing:.2em;color:#c9a227;vertical-align:middle}',

    /* строки рейтинга */
    '.gt-ol{display:grid;gap:.7rem;margin:0;padding:0;list-style:none}',
    '.gt-r{position:relative;display:flex;align-items:center;gap:1rem;padding:.9rem 1rem;min-width:0;will-change:transform;',
    'background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.3)!important;border-radius:6px!important;box-shadow:none!important;transition:border-color .25s}',
    '@media (hover:hover){.gt-r:hover{border-color:rgba(201,162,39,.75)!important}}',
    '.gt-r.is-1{border-color:rgba(255,215,0,.65)!important;background:linear-gradient(90deg,rgba(255,215,0,.09),rgba(15,15,22,.85) 45%)!important}',
    '.gt-r.is-2{border-color:rgba(216,211,196,.5)!important}',
    '.gt-r.is-3{border-color:rgba(184,115,51,.55)!important}',
    '.gt-rk{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:.25rem;min-width:3.2rem;font-size:1.25rem;font-weight:800;line-height:1;color:#c9a227}',
    '.gt-r.is-1 .gt-rk{color:#ffd700}.gt-r.is-2 .gt-rk{color:#d8d3c4}.gt-r.is-3 .gt-rk{color:#b87333}',
    '.gt-mk{display:block;width:20px;height:20px;line-height:0}',
    '.gt-mk svg{display:block;width:100%;height:100%}',
    '.gt-pic{flex:0 0 auto;position:relative;width:96px;aspect-ratio:16/9;overflow:hidden;border:1px solid rgba(201,162,39,.4);border-radius:3px;background:#0a0a0f}',
    '.gt-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.gt-ph{position:absolute;inset:0;display:grid;place-items:center;font-size:.9rem;color:#c9a227;background:radial-gradient(70% 90% at 50% 0%,rgba(201,162,39,.15),transparent 70%),#0a0a0f}',
    '.gt-bd{flex:1 1 auto;min-width:0}',
    '.gt-nm{display:block;margin:0;font-size:.92rem;font-weight:700;letter-spacing:.03em;line-height:1.35;color:#f1e6bb;overflow-wrap:anywhere;text-decoration:none}',
    'a.gt-nm:hover{color:#ffd700}',
    '.gt-sb{display:block;margin:.25rem 0 0;font-size:.68rem;letter-spacing:.06em;color:#8d8670}',
    '.gt-ds{display:block;margin:.45rem 0 0;font-size:.76rem;line-height:1.6;color:#a09eae}',
    '.gt-tg{display:inline-block;margin-right:.5rem;padding:.1rem .5rem;font-size:.54rem;font-weight:800;letter-spacing:.16em;color:#c9a227;border:1px solid rgba(201,162,39,.5);border-radius:2px}',
    '.gt-ct{flex:0 0 auto;min-width:4.4rem;text-align:right;font-size:1.1rem;font-weight:800;color:#ffd700;font-variant-numeric:tabular-nums}',
    '.gt-ct small{display:block;font-size:.54rem;font-weight:500;letter-spacing:.14em;color:#8d8670}',

    /* кнопки */
    'html body .gt-wrap button.gt-v{flex:0 0 auto;min-width:7.2rem;min-height:42px;padding:0 .9rem;font-size:.7rem;font-weight:800;letter-spacing:.08em;cursor:pointer;color:#c9a227!important;',
    'background:rgba(10,10,15,.9)!important;border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;box-shadow:none!important;transition:background .25s,color .25s,border-color .25s;-webkit-tap-highlight-color:transparent}',
    'html body .gt-wrap button.gt-v:hover{border-color:#ffd700!important;color:#fff!important}',
    'html body .gt-wrap button.gt-v.is-on{color:#0a0a0f!important;border-color:#fff0b8!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important}',
    'html body .gt-wrap button.gt-v:focus-visible,html body .gt-wrap a.gt-go:focus-visible,html body .gt-wrap button.gt-cp:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',
    'html body .gt-wrap a.gt-go{flex:0 0 auto;display:inline-flex;align-items:center;min-height:42px;padding:0 .9rem;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-decoration:none;color:#c9a227!important;',
    'border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;background:rgba(10,10,15,.9)!important}',
    'html body .gt-wrap a.gt-go:hover{border-color:#ffd700!important;color:#fff!important}',

    /* уровень угрозы */
    '.gt-thr{display:flex;align-items:center;gap:.6rem;margin-top:.55rem;font-size:.58rem;font-weight:700;letter-spacing:.16em;color:#8d8670}',
    '.gt-bars{display:inline-flex;gap:3px}',
    '.gt-bars i{display:block;width:16px;height:6px;border-radius:1px;background:rgba(255,255,255,.1)}',
    '.gt-bars i.on{background:#c9a227}.gt-bars.hot i.on{background:#c0392b}',

    /* номинации */
    '.gt-nomgrid{display:grid;gap:1.2rem;grid-template-columns:1fr}',
    '@media (min-width:980px){.gt-nomgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '.gt-nh{margin:0 0 .8rem;font-size:.72rem;font-weight:800;letter-spacing:.2em;color:#e6c457}',
    '.gt-nomgrid .gt-r{flex-wrap:wrap;gap:.6rem .8rem;padding:.8rem}',
    '.gt-nomgrid .gt-rk{min-width:2.6rem;font-size:1.05rem}',
    '.gt-nomgrid .gt-ct{min-width:3.4rem}',
    '.gt-nomgrid button.gt-v{min-width:100%!important}',

    /* цитаты */
    '.gt-qs{display:grid;gap:.9rem;grid-template-columns:1fr}',
    '@media (min-width:820px){.gt-qs{grid-template-columns:1fr 1fr}.gt-q:first-child{grid-column:1 / -1}}',
    '.gt-q{display:flex;flex-direction:column;gap:.9rem;padding:1.1rem 1.2rem;min-width:0;background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.3)!important;border-radius:6px!important;box-shadow:none!important}',
    '.gt-q .gt-qn{font-size:1.9rem;font-weight:800;line-height:1;color:#c9a227}',
    '.gt-q:first-child .gt-qn{color:#ffd700}',
    '.gt-q p{margin:0!important;max-width:none!important;font-size:1rem;line-height:1.65;color:#efe6c4}',
    '.gt-q cite{font-size:.68rem;font-style:normal;letter-spacing:.08em;color:#8d8670}',
    'html body .gt-wrap button.gt-cp{align-self:flex-start;min-height:40px;padding:0 .9rem;font-size:.68rem;font-weight:800;letter-spacing:.06em;cursor:pointer;color:#c9a227!important;',
    'background:rgba(10,10,15,.9)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important}',
    'html body .gt-wrap button.gt-cp:hover{border-color:#ffd700!important;color:#fff!important}',

    /* пьедестал меценатов */
    '.gt-pod{display:grid;gap:.9rem;grid-template-columns:1fr;margin-bottom:.9rem}',
    '@media (min-width:760px){.gt-pod{grid-template-columns:1fr 1.15fr 1fr;align-items:end}.gt-pod .p2{order:1}.gt-pod .p1{order:2}.gt-pod .p3{order:3}.gt-pod .p1{padding-top:2.2rem;padding-bottom:2.2rem}}',
    '.gt-ps{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:1.4rem 1rem;text-align:center;min-width:0;background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.35)!important;border-radius:6px!important;box-shadow:none!important}',
    '.gt-ps.p1{border-color:rgba(255,215,0,.7)!important;background:linear-gradient(180deg,rgba(255,215,0,.1),rgba(15,15,22,.85) 60%)!important}',
    '.gt-ps.p2{border-color:rgba(216,211,196,.55)!important}.gt-ps.p3{border-color:rgba(184,115,51,.6)!important}',
    '.gt-ps .gt-mk{width:30px;height:30px}',
    '.gt-ps .gt-rk{min-width:0;font-size:1.6rem}',
    '.gt-ps.p1 .gt-rk,.gt-ps.p1 .gt-mk{color:#ffd700}.gt-ps.p2 .gt-rk,.gt-ps.p2 .gt-mk{color:#d8d3c4}.gt-ps.p3 .gt-rk,.gt-ps.p3 .gt-mk{color:#b87333}',
    '.gt-pn{margin:0;font-size:1rem;font-weight:800;letter-spacing:.05em;color:#f1e6bb;overflow-wrap:anywhere}',
    '.gt-pst{margin:0;font-size:.66rem;font-weight:700;letter-spacing:.14em;color:#c9a227}',
    '.gt-pa{margin:0;font-size:.74rem;color:#a09eae}',
    '.gt-fr{opacity:.7}.gt-fr .gt-pn{color:#8d8670;font-weight:600}',

    '.gt-note{margin:.9rem 0 0;font-size:.62rem;line-height:1.6;color:#6e6650}',

    '@media (max-width:640px){.gt-r{flex-wrap:wrap;gap:.6rem .8rem}.gt-pic{width:84px}.gt-rk{min-width:2.8rem;font-size:1.1rem}.gt-bd{flex:1 1 55%}html body .gt-wrap button.gt-v{min-width:100%}}',
    '@media (prefers-reduced-motion:reduce){.gt-r,.gt-v{transition-duration:.01ms!important}}',
    '@media print{.gt-wrap{display:none!important}}'
  ].join('');

  function injectStyle() {
    if (doc.getElementById('gt-style')) return;
    var s = doc.createElement('style');
    s.id = 'gt-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ЗНАКИ ОТЛИЧИЯ: корона (#01), ромбы (#02, #03)
     ========================================================================== */
  var CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 18h18l1-11-5 4-5-7-5 7-5-4z" fill="currentColor"/><rect x="4" y="19.5" width="16" height="2" rx="1" fill="currentColor"/></svg>';
  var GEM = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l8 10-8 10-8-10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 7l4 5-4 5-4-5z" fill="currentColor"/></svg>';

  function rankNode(rank) {
    var box = h('div', 'gt-rk');
    if (rank <= 3) {
      var mk = h('span', 'gt-mk');
      mk.setAttribute('aria-hidden', 'true');
      mk.innerHTML = rank === 1 ? CROWN : GEM;           // константная разметка
      box.appendChild(mk);
    }
    box.appendChild(h('span', null, '#' + pad(rank)));
    return box;
  }

  function badgeFlag(top) {
    if (top.badge === 'author') return h('span', 'gt-flag', '· ' + t('author'));
    if (top.type === 'vote' || top.type === 'nominations') return h('span', 'gt-flag', '· ' + t('people'));
    return null;
  }

  function head(top) {
    var box = h('header', 'gt-top');
    box.appendChild(h('span', 'gt-no', t('top') + ' #' + top.n));
    var title = h('h2', 'gt-hd', pick(top, 'titleRu', 'titleEn'));
    var flag = badgeFlag(top);
    if (flag) title.appendChild(flag);
    box.appendChild(title);
    var sub = pick(top, 'subRu', 'subEn');
    if (sub) box.appendChild(h('p', 'gt-sub', sub));
    return box;
  }

  /* ==========================================================================
     ТИП «list»: рейтинг выбора автора (с необязательным уровнем угрозы)
     ========================================================================== */
  function threatNode(level) {
    var w = h('div', 'gt-thr');
    w.appendChild(h('span', null, t('threat') + ' ' + level + '/5'));
    var bars = h('span', 'gt-bars' + (level >= 4 ? ' hot' : ''));
    for (var i = 1; i <= 5; i++) bars.appendChild(h('i', i <= level ? 'on' : ''));
    w.appendChild(bars);
    return w;
  }

  function renderList(top) {
    var ol = h('ol', 'gt-ol');
    (top.items || []).forEach(function (it, i) {
      var rank = i + 1;
      var li = h('li', 'gt-r' + (rank <= 3 ? ' is-' + rank : ''));
      li.appendChild(rankNode(rank));
      var body = h('div', 'gt-bd');
      var tag = pick(it, 'tagRu', 'tagEn');
      var name = it.url ? h('a', 'gt-nm', nameOf(it)) : h('span', 'gt-nm', nameOf(it));
      if (it.url) name.href = it.url;
      if (tag) body.appendChild(h('span', 'gt-tg', tag));
      body.appendChild(name);
      if (subOf(it)) body.appendChild(h('span', 'gt-sb', subOf(it)));
      var d = pick(it, 'descRu', 'descEn');
      if (d) body.appendChild(h('span', 'gt-ds', d));
      if (it.level) body.appendChild(threatNode(it.level));
      li.appendChild(body);
      if (it.url) {
        var go = h('a', 'gt-go', t('open'));
        go.href = it.url;
        li.appendChild(go);
      }
      ol.appendChild(li);
    });
    return ol;
  }

  /* ==========================================================================
     ТИП «vote» и «nominations»: голосование с живой пересортировкой
     ========================================================================== */
  function mineOf(key) {
    if (!store.mine[key]) store.mine[key] = {};
    return store.mine[key];
  }

  // единая «живая» таблица: single = один голос на список (номинации), иначе по голосу за каждый пункт
  function voteList(key, items, single) {
    var ol = h('ol', 'gt-ol');
    var rows = {};

    function totals() {
      var mine = mineOf(key);
      return items.map(function (it, idx) {
        var base = parseInt(it.votes, 10) || 0;
        return { it: it, idx: idx, count: base + (mine[it.id] ? 1 : 0), on: !!mine[it.id] };
      }).sort(function (a, b) { return b.count - a.count || a.idx - b.idx; });
    }

    function paint() {
      var order = totals();
      order.forEach(function (o, i) {
        var r = rows[o.it.id];
        var rank = i + 1;
        r.className = 'gt-r' + (rank <= 3 ? ' is-' + rank : '');
        var rk = r.querySelector('.gt-rk');
        rk.parentNode.replaceChild(rankNode(rank), rk);
        r.querySelector('.gt-num').textContent = String(o.count);
        var btn = r.querySelector('button.gt-v');
        btn.classList.toggle('is-on', o.on);
        btn.textContent = o.on ? t('voted') : t('vote');
        btn.setAttribute('aria-pressed', o.on ? 'true' : 'false');
        btn.setAttribute('aria-label', t(o.on ? 'ariaUnvote' : 'ariaVote', { n: nameOf(o.it) }));
      });
      return order;
    }

    function reorder(order) {
      var before = {};
      order.forEach(function (o) { before[o.it.id] = rows[o.it.id].getBoundingClientRect().top; });
      order.forEach(function (o) { ol.appendChild(rows[o.it.id]); });
      if (reduced()) return;
      order.forEach(function (o) {                                   // плавная перестановка мест (FLIP)
        var r = rows[o.it.id];
        var dy = before[o.it.id] - r.getBoundingClientRect().top;
        if (!dy) return;
        r.style.transition = 'none';
        r.style.transform = 'translateY(' + dy + 'px)';
        void r.offsetHeight;
        r.style.transition = 'transform .35s ease, border-color .25s';
        r.style.transform = '';
      });
    }

    items.forEach(function (it) {
      var li = h('li', 'gt-r');
      li.setAttribute('data-id', it.id);
      li.appendChild(h('div', 'gt-rk'));
      if (it.image !== undefined) {
        var pic = h('div', 'gt-pic');
        pic.appendChild(h('span', 'gt-ph', '✦'));
        if (it.image) {
          var img = new Image();
          img.alt = nameOf(it);
          img.decoding = 'async';
          img.loading = 'lazy';
          img.onload = function () { pic.textContent = ''; pic.appendChild(img); };
          img.src = it.image;
        }
        li.appendChild(pic);
      }
      var body = h('div', 'gt-bd');
      var name = it.url ? h('a', 'gt-nm', nameOf(it)) : h('span', 'gt-nm', nameOf(it));
      if (it.url) name.href = it.url;
      body.appendChild(name);
      if (subOf(it)) body.appendChild(h('span', 'gt-sb', subOf(it)));
      li.appendChild(body);

      var ct = h('div', 'gt-ct');
      ct.appendChild(h('span', 'gt-num', '0'));
      ct.appendChild(h('small', null, t('votes')));
      li.appendChild(ct);

      var btn = h('button', 'gt-v');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        var mine = mineOf(key);
        if (single) {
          if (mine[it.id]) delete mine[it.id];
          else { Object.keys(mine).forEach(function (k) { delete mine[k]; }); mine[it.id] = 1; }
        } else if (mine[it.id]) delete mine[it.id];
        else mine[it.id] = 1;
        saveStore();
        reorder(paint());
      });
      li.appendChild(btn);

      rows[it.id] = li;
      ol.appendChild(li);
    });

    reorder(paint());
    return ol;
  }

  function renderVote(top) {
    var wrap = h('div');
    wrap.appendChild(voteList(top.id, itemsOf(top), false));
    wrap.appendChild(h('p', 'gt-note', t('local')));
    return wrap;
  }

  function renderNominations(top) {
    var wrap = h('div');
    var grid = h('div', 'gt-nomgrid');
    var items = itemsOf(top);
    (top.nominations || []).forEach(function (nom) {
      var col = h('div');
      col.appendChild(h('h3', 'gt-nh', t('nom') + ' · ' + pick(nom, 'titleRu', 'titleEn')));
      col.appendChild(voteList(top.id + ':' + nom.id, items, true));
      grid.appendChild(col);
    });
    wrap.appendChild(grid);
    wrap.appendChild(h('p', 'gt-note', t('local')));
    return wrap;
  }

  /* ==========================================================================
     ТИП «quotes»
     ========================================================================== */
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

  function renderQuotes(top) {
    var grid = h('div', 'gt-qs');
    (top.items || []).forEach(function (q, i) {
      var card = h('blockquote', 'gt-q');
      card.appendChild(h('span', 'gt-qn', '#' + pad(i + 1)));
      var text = pick(q, 'textRu', 'textEn');
      var src = pick(q, 'srcRu', 'srcEn');
      card.appendChild(h('p', null, '«' + text + '»'));
      if (src) card.appendChild(h('cite', null, '— ' + src));
      var btn = h('button', 'gt-cp', t('copy'));
      btn.type = 'button';
      btn.addEventListener('click', function () {
        copyText('«' + text + '»' + (src ? ' — ' + src : '') + ' · GILDSPINE').then(function () {
          btn.textContent = t('copied');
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

  /* ==========================================================================
     ТИП «patrons»: пьедестал #01–#03 и список #04–#10
     ========================================================================== */
  function patronNode(p, rank, podium) {
    var free = !!p.isFree;
    var node = h(podium ? 'div' : 'li', podium ? 'gt-ps p' + rank + (free ? ' gt-fr' : '') : 'gt-r' + (free ? ' gt-fr' : ''));
    if (podium) {
      node.appendChild(rankNode(rank));
      node.appendChild(h('p', 'gt-pn', free ? t('free') : p.name));
      node.appendChild(h('p', 'gt-pst', pick(p, 'statusRu', 'statusEn')));
      node.appendChild(h('p', 'gt-pa', free ? t('seat') : (p.amount || '')));
    } else {
      node.appendChild(rankNode(rank));
      var body = h('div', 'gt-bd');
      body.appendChild(h('span', 'gt-nm', free ? t('free') : p.name));
      body.appendChild(h('span', 'gt-sb', pick(p, 'statusRu', 'statusEn') + (free ? ' · ' + t('seat') : (p.amount ? ' · ' + p.amount : ''))));
      node.appendChild(body);
    }
    return node;
  }

  function renderPatrons(top) {
    var wrap = h('div');
    var items = (top.items || []).slice(0, 10);
    var pod = h('div', 'gt-pod');
    items.slice(0, 3).forEach(function (p, i) { pod.appendChild(patronNode(p, i + 1, true)); });
    wrap.appendChild(pod);
    if (items.length > 3) {
      var ol = h('ol', 'gt-ol');
      items.slice(3).forEach(function (p, i) { ol.appendChild(patronNode(p, i + 4, false)); });
      wrap.appendChild(ol);
    }
    return wrap;
  }

  /* ==========================================================================
     СБОРКА СТРАНИЦЫ
     ========================================================================== */
  var RENDER = { list: renderList, vote: renderVote, nominations: renderNominations, quotes: renderQuotes, patrons: renderPatrons };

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
    tops.forEach(function (tp) {
      var fn = RENDER[tp.type];
      if (!fn) return;
      var sec = h('section', 'gt-sec');
      sec.setAttribute('data-top', tp.id);
      sec.appendChild(head(tp));
      sec.appendChild(fn(tp));
      inner.appendChild(sec);
    });
    wrap.appendChild(inner);
    root.appendChild(wrap);
  }

  function init() {
    if (started) return;
    var key = pageKey();
    var hasTops = (CFG.tops || []).some(function (tp) { return tp.page === key; });
    if (!hasTops) return;                                         // на этой странице топов нет
    root = doc.getElementById(ROOT_ID);
    if (!root) {
      root = doc.createElement('div');
      root.id = ROOT_ID;
      var footer = doc.querySelector('.site-footer, footer');
      if (footer && footer.parentNode) footer.parentNode.insertBefore(root, footer);       // перед футером
      else (doc.querySelector('main') || doc.body).appendChild(root);
    }
    started = true;
    loadStore();
    injectStyle();
    render();
  }

  // язык сайта изменился: названия, подписи и кнопки перерисовываются, голоса сохраняются
  function onLang() { if (started) render(); }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) {
    if (LANG_KEYS.indexOf(e.key) !== -1) onLang();
    else if (e.key === CFG.storageKey && started) { loadStore(); render(); }
  });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineTops = {
    version: '1.0.0',
    config: CFG,
    resetVotes: function () { store = { mine: {} }; saveStore(); if (started) render(); }
  };
})();
