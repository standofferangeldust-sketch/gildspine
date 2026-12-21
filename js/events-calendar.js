/* ==========================================================================
   GILDSPINE — Stay Gold
   js/events-calendar.js  ·  «КАЛЕНДАРЬ СОБЫТИЙ // CHRONO CALENDAR»

   Автоматический календарь событий и праздников вселенной:
     • ежегодные события сами переезжают на следующий год, как только дата прошла;
     • все даты считаются по часам устройства посетителя и сортируются по близости;
     • «БЛИЖАЙШЕЕ СОБЫТИЕ» — крупный блок со счётчиком дней / часов / минут,
       а если событие сегодня — золотой статус «СЕГОДНЯ / HAPPENING NOW»;
     • фильтры: Все · Праздники · Дни героев / Лор · Релизы;
     • для любого события — кнопка «+ В МОЙ КАЛЕНДАРЬ (.ics)» (у ежегодных — с повтором раз в год);
     • прошедшие разовые релизы остаются в архиве со статусом «ВЫШЛО / RELEASED».
   Встраивается на главную (после Hero-блока) и на страницу Вселенной.
   Язык RU / EN — из localStorage («gildspine-lang»).

   Подключение:  <script src="js/events-calendar.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineCalendar) return;

  /* ==========================================================================
     ★★★ СОБЫТИЯ — РЕДАКТИРУЙТЕ И ПОПОЛНЯЙТЕ ЗДЕСЬ ★★★

     Как добавить своё событие — скопируйте любой блок { … }, поставьте запятую и поменяйте поля:

     ЕЖЕГОДНОЕ событие (праздник, день рождения героя, годовщина):
        recurring: true, month: 12, day: 31
        — месяц 1–12 и день. Год НЕ нужен: когда дата в этом году проходит, календарь
          сам подставляет следующий год. 29 февраля в невисокосный год → 28 февраля.

     РАЗОВОЕ событие (релиз):
        recurring: false, year: 2027, month: 3, day: 15
        — после наступления даты остаётся в архиве со статусом «ВЫШЛО / RELEASED»
          и кнопкой перехода url.

     Поля:
        id          — уникальное имя (латиницей, без пробелов);
        type        — 'holiday' (праздник) | 'lore' (день героя / лор) | 'release' (релиз);
        titleRu / titleEn, descRu / descEn — название и описание;
        accentColor — цвет акцента карточки (#c9a227, #ffd700, #8b0000, #7b2cbf …);
        url         — (необязательно) ссылка на страницу или релиз;
        time        — (необязательно) время 'HH:MM' по часам посетителя; без него событие — на весь день.
     ========================================================================== */
  var EVENTS_LIST = [
    /* ----- ЕЖЕГОДНЫЕ ----- */
    {
      id: 'new-year', type: 'holiday', recurring: true, month: 12, day: 31, accentColor: '#ffd700',
      titleRu: 'Новый год', titleEn: 'New Year’s Eve',
      descRu: 'Ночь, когда частоты года сливаются в одну ноту. Загляните в футер сайта — Снеговик-Хранитель ждёт с поздравлением.',
      descEn: 'The night when the frequencies of the year merge into one note. Look in the footer — the Snowman Keeper waits with a greeting.'
    },
    {
      id: 'shadow-night', type: 'holiday', recurring: true, month: 10, day: 31, accentColor: '#7b2cbf',
      titleRu: 'Ночь Теней', titleEn: 'Night of Shadows',
      descRu: 'Хэллоуин вселенной GILDSPINE: грань между Бездной и миром истончается, а Тень выходит из Ядра послушать, как звучит тишина.',
      descEn: 'The Halloween of the GILDSPINE universe: the line between the Abyss and the world grows thin, and Shadow rises from the Core to listen to how silence sounds.'
    },
    {
      // ← ПОСТАВЬТЕ НАСТОЯЩУЮ ДАТУ основания GILDSPINE
      id: 'founding-day', type: 'holiday', recurring: true, month: 5, day: 21, accentColor: '#c9a227',
      titleRu: 'День Основания GILDSPINE', titleEn: 'GILDSPINE Founding Day',
      descRu: 'День, когда была выкована Первая частота и впервые прозвучал девиз «Stay Gold». Праздник для всех адептов.',
      descEn: 'The day the First Frequency was forged and the motto “Stay Gold” first rang out. A holiday for every adept.',
      url: 'about.html'
    },
    {
      // ← ПОСТАВЬТЕ НАСТОЯЩУЮ ДАТУ дня рождения Эхо
      id: 'echo-birthday', type: 'lore', recurring: true, month: 11, day: 2, accentColor: '#fff0b8',
      titleRu: 'День рождения Эхо', titleEn: 'Echo’s Birthday',
      descRu: 'День, когда в золотой воронке Ядра вспыхнул аномальный всплеск и родилась Эхо.',
      descEn: 'The day an anomalous surge flared in the golden funnel of the Core and Echo was born.',
      url: 'lore.html'
    },
    {
      // ← ПОСТАВЬТЕ НАСТОЯЩУЮ ДАТУ дня рождения Кастера
      id: 'caster-birthday', type: 'lore', recurring: true, month: 8, day: 3, accentColor: '#c9a227',
      titleRu: 'День рождения Кастера', titleEn: 'Caster’s Birthday',
      descRu: 'День, когда на руке певчего впервые вспыхнула золотая жила — Первая частота нашла хозяина.',
      descEn: 'The day the golden vein first flared on the cantor’s arm — the First Frequency found its master.',
      url: 'lore.html'
    },

    /* ----- РАЗОВЫЕ РЕЛИЗЫ ----- */
    {
      id: 'book-2', type: 'release', recurring: false, year: 2027, month: 3, day: 15, accentColor: '#8b0000',
      titleRu: 'Книга II · «Кровь и частота»', titleEn: 'Book II · “Blood and Frequency”',
      descRu: 'Алая Бездна отвечает на зов. Продолжение саги о золотой жиле и цене частоты.',
      descEn: 'The Crimson Abyss answers the call. The continuation of the saga of the golden vein and the price of frequency.',
      url: 'book.html'
    },
    {
      // ← ПОСТАВЬТЕ НАСТОЯЩУЮ ДАТУ выхода первой книги (пример прошедшего релиза в архиве)
      id: 'book-1', type: 'release', recurring: false, year: 2026, month: 6, day: 9, accentColor: '#ffd700',
      titleRu: 'Книга I · «Первая частота»', titleEn: 'Book I · “The First Frequency”',
      descRu: 'Первая книга вселенной: пути восьми героев пересекаются в поисках утраченного резонанса. Читается бесплатно на сайте.',
      descEn: 'The first book of the universe: the paths of eight heroes cross in search of the lost resonance. Free to read on the site.',
      url: 'book.html'
    }
  ];

  // На каких страницах показывать календарь (ключ — имя файла без .html). null — везде.
  var CALENDAR_PAGES = ['index', 'lore', 'universe'];

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';

  /* ==========================================================================
     ТЕКСТЫ
     ========================================================================== */
  var TXT = {
    ru: {
      eyebrow: ' ', title: 'КАЛЕНДАРЬ СОБЫТИЙ', sub: 'CHRONO CALENDAR',
      lead: 'Праздники, дни героев и релизы вселенной. Даты сами переезжают на следующий год.',
      all: 'Все', holiday: 'Праздники', lore: 'Дни героев / Лор', release: 'Релизы', filters: 'Фильтр событий',
      next: 'БЛИЖАЙШЕЕ СОБЫТИЕ', today: 'СЕГОДНЯ', todayFull: 'СЕГОДНЯ / HAPPENING NOW', upcoming: 'ПРЕДСТОЯЩИЕ',
      archive: 'АРХИВ', released: 'ВЫШЛО', past: 'ПРОШЛО', days: 'ДНИ', hours: 'ЧАСЫ', mins: 'МИН',
      ics: '+ В МОЙ КАЛЕНДАРЬ (.ics)', added: '✓ СКАЧАНО', go: 'ПЕРЕЙТИ →', empty: 'В этой категории пока нет событий.',
      in: 'через', yearly: 'ежегодно', dayShort: 'дн.', type_holiday: 'ПРАЗДНИК', type_lore: 'ЛОР', type_release: 'РЕЛИЗ'
    },
    en: {
      eyebrow: ' ', title: 'CHRONO CALENDAR', sub: 'CALENDAR OF EVENTS',
      lead: 'Holidays, heroes’ days and releases of the universe. Dates move to the next year on their own.',
      all: 'All', holiday: 'Holidays', lore: 'Heroes / Lore', release: 'Releases', filters: 'Event filter',
      next: 'NEXT EVENT', today: 'TODAY', todayFull: 'HAPPENING NOW / СЕГОДНЯ', upcoming: 'UPCOMING',
      archive: 'ARCHIVE', released: 'RELEASED', past: 'PAST', days: 'DAYS', hours: 'HOURS', mins: 'MINS',
      ics: '+ ADD TO MY CALENDAR (.ics)', added: '✓ DOWNLOADED', go: 'OPEN →', empty: 'There are no events in this category yet.',
      in: 'in', yearly: 'yearly', dayShort: 'd', type_holiday: 'HOLIDAY', type_lore: 'LORE', type_release: 'RELEASE'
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
  function pick(ev, ru, en) { return lang() === 'en' ? (ev[en] || ev[ru] || '') : (ev[ru] || ev[en] || ''); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function pageKey() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return f.replace(/\.html?$/, '') || 'index';
  }

  function hexRgb(hex) {
    var n = parseInt(String(hex || '#c9a227').replace('#', ''), 16);
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }

  /* ==========================================================================
     ДАТЫ: автоматический сдвиг ежегодных событий
     ========================================================================== */
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysIn(y, m) { return new Date(y, m, 0).getDate(); }          // m: 1–12

  function make(y, m, d, time) {
    var day = Math.min(d, daysIn(y, m));                                 // 29 февраля → 28 в невисокосный год
    var hh = 0;
    var mm = 0;
    if (time && /^\d{1,2}:\d{2}$/.test(time)) {
      hh = parseInt(time.split(':')[0], 10);
      mm = parseInt(time.split(':')[1], 10);
    }
    return new Date(y, m - 1, day, hh, mm, 0);
  }

  function resolve(ev, now) {
    var today0 = startOfDay(now);
    var date;
    if (ev.recurring) {
      date = make(now.getFullYear(), ev.month, ev.day, ev.time);
      if (startOfDay(date) < today0) date = make(now.getFullYear() + 1, ev.month, ev.day, ev.time);   // дата прошла → следующий год
    } else {
      date = make(ev.year, ev.month, ev.day, ev.time);
    }
    var diff = Math.round((startOfDay(date) - today0) / 86400000);
    var status = diff < 0 ? (ev.type === 'release' ? 'released' : 'past') : (diff === 0 ? 'today' : 'upcoming');
    return { ev: ev, date: date, diff: diff, status: status };
  }

  function buildList(now) {
    var all = EVENTS_LIST.map(function (ev) { return resolve(ev, now); });
    var up = all.filter(function (r) { return r.status === 'today' || r.status === 'upcoming'; })
      .sort(function (a, b) { return a.date - b.date; });                                 // ближайшие — первыми
    var arch = all.filter(function (r) { return r.status === 'released' || r.status === 'past'; })
      .sort(function (a, b) { return b.date - a.date; });
    return { up: up, arch: arch };
  }

  function plural(n, f) {                                                                 // «1 день, 2 дня, 5 дней»
    var a = Math.abs(n) % 100;
    var b = a % 10;
    if (a > 10 && a < 20) return f[2];
    if (b > 1 && b < 5) return f[1];
    if (b === 1) return f[0];
    return f[2];
  }

  function fmtDate(d) {
    try {
      return new Intl.DateTimeFormat(lang() === 'ru' ? 'ru-RU' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) { return d.toLocaleDateString(); }
  }

  function fmtShort(d) {
    var month = '';
    try { month = new Intl.DateTimeFormat(lang() === 'ru' ? 'ru-RU' : 'en-US', { month: 'short' }).format(d); } catch (e) { month = String(d.getMonth() + 1); }
    return { day: pad(d.getDate()), month: month.replace('.', '').toUpperCase() };
  }

  function inLabel(r) {
    if (lang() === 'ru') return t('in') + ' ' + r.diff + ' ' + plural(r.diff, ['день', 'дня', 'дней']);
    return t('in') + ' ' + r.diff + ' ' + (r.diff === 1 ? 'day' : 'days');
  }

  /* ==========================================================================
     .ICS: «+ В МОЙ КАЛЕНДАРЬ»
     ========================================================================== */
  function icsEscape(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  function fold(line) {                                  // строки ≤ 75 октетов
    var out = '';
    var bytes = 0;
    for (var i = 0; i < line.length; i++) {
      var c = line.charCodeAt(i);
      var b = c < 128 ? 1 : (c < 2048 ? 2 : 3);
      if (bytes + b > 73) { out += '\r\n '; bytes = 1; }
      out += line.charAt(i);
      bytes += b;
    }
    return out;
  }

  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function utc(d) {
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }

  function buildIcs(r) {
    var ev = r.ev;
    var url = '';
    if (ev.url) { try { url = new URL(ev.url, location.href).href; } catch (e) { url = ''; } }
    var title = pick(ev, 'titleRu', 'titleEn');
    var desc = pick(ev, 'descRu', 'descEn') + (url ? '\n' + url : '');
    var timed = !!ev.time;
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GILDSPINE//Chrono Calendar//' + lang().toUpperCase(), 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:ec-' + ev.id + '-' + r.date.getFullYear() + '@gildspine',
      'DTSTAMP:' + utc(new Date())
    ];
    if (timed) {
      lines.push('DTSTART:' + utc(r.date), 'DTEND:' + utc(new Date(r.date.getTime() + 3600000)));
    } else {
      var next = new Date(r.date.getFullYear(), r.date.getMonth(), r.date.getDate() + 1);
      lines.push('DTSTART;VALUE=DATE:' + ymd(r.date), 'DTEND;VALUE=DATE:' + ymd(next));      // событие на весь день
    }
    if (ev.recurring) lines.push('RRULE:FREQ=YEARLY');                                    // повтор раз в год
    lines.push('SUMMARY:' + icsEscape(title), 'DESCRIPTION:' + icsEscape(desc));
    if (url) lines.push('URL:' + url);
    lines.push('TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(title), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  function downloadIcs(r, btn) {
    var text = buildIcs(r);
    var a = doc.createElement('a');
    a.download = 'gildspine-' + r.ev.id + '.ics';
    var blobUrl = null;
    try {
      blobUrl = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
      a.href = blobUrl;
    } catch (e) {
      a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text);
    }
    doc.body.appendChild(a);
    a.click();
    doc.body.removeChild(a);
    if (blobUrl) window.setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 5000);
    if (btn) {
      btn.textContent = t('added');
      window.setTimeout(function () { btn.textContent = t('ics'); }, 2200);
    }
  }

  /* ==========================================================================
     СТИЛИ (лёгкие: без blur, из анимаций — только мягкая пульсация статуса «сегодня»)
     ========================================================================== */
  var CSS = [
    ".ec{position:relative;padding:clamp(2.4rem,6vw,4.5rem) 0;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8}",
    '.ec *{box-sizing:border-box}',
    '.ec__inner{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '.ec__head{text-align:center;margin-bottom:1.4rem}',
    '.ec__eyebrow{margin:0 0 .6rem;font-size:.7rem;font-weight:500;letter-spacing:.3em;color:#7b2cbf;text-shadow:0 0 12px rgba(123,44,191,.7)}',
    ".ec__title{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.5rem,1rem + 2.4vw,2.6rem);font-weight:700;letter-spacing:.14em;line-height:1.25;color:#e9e6df;text-shadow:0 0 28px rgba(201,162,39,.3)}",
    '.ec__sub{margin:.5rem 0 0;font-size:.78rem;font-weight:600;letter-spacing:.34em;color:#ffd700;text-shadow:0 0 14px rgba(255,215,0,.45)}',
    '.ec__lead{max-width:62ch;margin:1rem auto 0;font-size:.88rem;line-height:1.7;color:#a09eae}',

    /* фильтры */
    '.ec__filters{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem;margin:0 0 1.6rem}',
    '.ec-pill{min-height:40px;padding:0 1.1rem;font:inherit;font-size:.72rem;font-weight:700;letter-spacing:.08em;color:#e6c457;cursor:pointer;background:rgba(10,10,15,.8);',
    'border:1px solid rgba(201,162,39,.4);border-radius:999px;transition:background .25s,color .25s,border-color .25s;-webkit-tap-highlight-color:transparent}',
    '.ec-pill:hover{border-color:#e6c457;color:#fff0b8}',
    '.ec-pill[aria-pressed="true"]{color:#0a0a0f;border-color:#fff0b8;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)}',
    '.ec-pill:focus-visible,.ec-btn:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',

    /* ближайшее событие */
    '.ec-next{position:relative;margin-bottom:1.6rem;padding:clamp(1.2rem,4vw,2.2rem);border-radius:18px;overflow:hidden;border:1px solid rgba(var(--rgb),.55);',
    'background:linear-gradient(135deg,rgba(var(--rgb),.14),rgba(10,10,15,.96) 55%),#0d0c12;box-shadow:0 18px 50px rgba(0,0,0,.5),0 0 34px rgba(var(--rgb),.16),inset 0 1px 0 rgba(255,255,255,.08)}',
    '.ec-next::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c);box-shadow:0 0 18px var(--c)}',
    '.ec-next__label{margin:0 0 .6rem;font-size:.68rem;font-weight:700;letter-spacing:.3em;color:var(--c);text-shadow:0 0 12px rgba(var(--rgb),.6)}',
    ".ec-next__title{margin:0 0 .4rem;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.3rem,1rem + 1.8vw,2.1rem);font-weight:700;letter-spacing:.06em;line-height:1.3;color:#f1ece0;overflow-wrap:anywhere}",
    '.ec-next__meta{display:flex;flex-wrap:wrap;gap:.5rem .9rem;align-items:center;margin:0 0 .9rem;font-size:.76rem;letter-spacing:.04em;color:#a09eae}',
    '.ec-tag{padding:.18rem .6rem;font-size:.6rem;font-weight:700;letter-spacing:.16em;color:var(--c);border:1px solid rgba(var(--rgb),.6);border-radius:999px;background:rgba(var(--rgb),.1)}',
    '.ec-next__desc{max-width:70ch;margin:0 0 1.2rem;font-size:.9rem;line-height:1.75;color:#cfc8ae}',
    '.ec-count{display:grid;grid-template-columns:repeat(3,minmax(0,92px));gap:.6rem;margin:0 0 1.2rem}',
    '.ec-cell{padding:.7rem .3rem .55rem;text-align:center;border-radius:12px;background:rgba(10,10,15,.65);border:1px solid rgba(var(--rgb),.35)}',
    '.ec-cell b{display:block;font-size:clamp(1.5rem,6vw,2.3rem);font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums;color:#ffd700}',
    '.ec-cell span{display:block;margin-top:.25rem;font-size:.56rem;font-weight:600;letter-spacing:.22em;color:#8d8670}',
    '.ec-now{display:inline-flex;align-items:center;gap:.6rem;margin:0 0 1.2rem;padding:.7rem 1.2rem;font-size:clamp(.8rem,.7rem + .6vw,1rem);font-weight:800;letter-spacing:.18em;color:#0a0a0f;border-radius:12px;',
    'background:linear-gradient(135deg,#fff6d6,#ffd700 50%,#c9a227);box-shadow:0 0 28px rgba(255,215,0,.55);animation:ec-pulse 2.2s ease-in-out infinite}',
    '@keyframes ec-pulse{0%,100%{opacity:1}50%{opacity:.82}}',

    '.ec-actions{display:flex;flex-wrap:wrap;gap:.6rem}',
    '.ec-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 1.1rem;font:inherit;font-size:.7rem;font-weight:800;letter-spacing:.1em;text-decoration:none;cursor:pointer;',
    'color:#e6c457;background:rgba(10,10,15,.8);border:1px solid rgba(201,162,39,.55);border-radius:10px;transition:background .25s,color .25s,box-shadow .3s}',
    '.ec-btn:hover{color:#0a0a0f;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227);box-shadow:0 0 18px rgba(201,162,39,.4)}',
    '.ec-btn--go{color:#0a0a0f;border-color:#fff0b8;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)}',

    /* списки */
    '.ec__h{margin:1.6rem 0 .9rem;font-size:.68rem;font-weight:700;letter-spacing:.28em;color:#8d8670}',
    '.ec__grid{display:grid;gap:.8rem;grid-template-columns:1fr}',
    '@media (min-width:820px){.ec__grid{grid-template-columns:1fr 1fr}}',
    '.ec-card{position:relative;display:flex;gap:.9rem;padding:.95rem 1rem;border-radius:14px;border:1px solid rgba(255,255,255,.08);border-left:3px solid var(--c);',
    'background:linear-gradient(135deg,rgba(var(--rgb),.07),rgba(14,13,20,.95) 60%)}',
    '.ec-card.is-arch{opacity:.8}',
    '.ec-date{flex:0 0 58px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:.4rem 0;text-align:center;border-radius:10px;background:rgba(10,10,15,.7);border:1px solid rgba(var(--rgb),.4)}',
    '.ec-date b{font-size:1.4rem;font-weight:800;line-height:1;color:#ffd700}',
    '.ec-date span{margin-top:.2rem;font-size:.58rem;font-weight:700;letter-spacing:.16em;color:var(--c)}',
    '.ec-card__body{min-width:0;flex:1 1 auto}',
    '.ec-card__top{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem .6rem;margin-bottom:.35rem}',
    '.ec-card__title{margin:0;font-size:.92rem;font-weight:800;letter-spacing:.04em;line-height:1.35;color:#f1e6bb;overflow-wrap:anywhere}',
    '.ec-chip{padding:.12rem .55rem;font-size:.58rem;font-weight:800;letter-spacing:.12em;color:#0a0a0f;border-radius:999px;background:#c9a227}',
    '.ec-chip--today{background:linear-gradient(135deg,#fff6d6,#ffd700)}',
    '.ec-chip--out{color:#e6c457;background:transparent;border:1px solid rgba(201,162,39,.5)}',
    '.ec-card__desc{margin:0 0 .6rem;font-size:.76rem;line-height:1.6;color:#a09eae}',
    '.ec-card .ec-btn{min-height:36px;font-size:.62rem;padding:0 .8rem}',
    '.ec__empty{margin:1rem 0;text-align:center;font-size:.86rem;color:#8d8670}',
    '@media (prefers-reduced-motion:reduce){.ec-now{animation:none}.ec *{transition-duration:.01ms!important}}',
    '@media print{.ec{display:none!important}}'
  ].join('');

  var styled = false;
  function injectStyle() {
    if (styled) return;
    styled = true;
    var s = doc.createElement('style');
    s.id = 'ec-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ОТРИСОВКА
     ========================================================================== */
  var ui = {};
  var filter = 'all';
  var data = { up: [], arch: [] };
  var dayKey = '';
  var timer = 0;
  var nextRef = null;
  var cells = {};

  function matches(r) { return filter === 'all' || r.ev.type === filter; }

  function styleVars(node, ev) {
    node.style.setProperty('--c', ev.accentColor || '#c9a227');
    node.style.setProperty('--rgb', hexRgb(ev.accentColor));
  }

  function typeTag(ev) { return el('span', 'ec-tag', t('type_' + ev.type) || ev.type.toUpperCase()); }

  function icsButton(r) {
    var b = el('button', 'ec-btn', t('ics'));
    b.type = 'button';
    b.addEventListener('click', function () { downloadIcs(r, b); });
    return b;
  }

  function goButton(ev, primary) {
    if (!ev.url) return null;
    var a = el('a', 'ec-btn' + (primary ? ' ec-btn--go' : ''), t('go'));
    a.href = ev.url;
    if (/^https?:\/\//i.test(ev.url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }

  function renderNext(r) {
    var box = ui.next;
    box.textContent = '';
    cells = {};
    nextRef = null;
    if (!r) { box.hidden = true; return; }
    box.hidden = false;
    nextRef = r;
    styleVars(box, r.ev);

    box.appendChild(el('p', 'ec-next__label', t('next')));
    box.appendChild(el('h3', 'ec-next__title', pick(r.ev, 'titleRu', 'titleEn')));
    var meta = el('p', 'ec-next__meta');
    meta.appendChild(typeTag(r.ev));
    meta.appendChild(doc.createTextNode(fmtDate(r.date)));
    if (r.ev.recurring) meta.appendChild(doc.createTextNode('· ' + t('yearly')));
    box.appendChild(meta);
    box.appendChild(el('p', 'ec-next__desc', pick(r.ev, 'descRu', 'descEn')));

    // сегодня → золотой статус; иначе — счётчик дней / часов / минут
    var ms = r.date - new Date();
    if (r.status === 'today' && ms <= 0) {
      box.appendChild(el('div', 'ec-now', '✦ ' + t('todayFull')));
    } else {
      var grid = el('div', 'ec-count');
      grid.setAttribute('role', 'timer');
      ['days', 'hours', 'mins'].forEach(function (k) {
        var c = el('div', 'ec-cell');
        var b = el('b', null, '0');
        c.appendChild(b);
        c.appendChild(el('span', null, t(k)));
        grid.appendChild(c);
        cells[k] = b;
      });
      box.appendChild(grid);
      updateCounter();
    }

    var act = el('div', 'ec-actions');
    var go = goButton(r.ev, true);
    if (go) act.appendChild(go);
    act.appendChild(icsButton(r));
    box.appendChild(act);
  }

  function updateCounter() {
    if (!nextRef || !cells.days) return;
    var ms = Math.max(0, nextRef.date - new Date());
    var d = Math.floor(ms / 86400000);
    var h = Math.floor((ms % 86400000) / 3600000);
    var m = Math.floor((ms % 3600000) / 60000);
    cells.days.textContent = String(d);
    cells.hours.textContent = pad(h);
    cells.mins.textContent = pad(m);
  }

  function card(r, archived) {
    var ev = r.ev;
    var c = el('article', 'ec-card' + (archived ? ' is-arch' : ''));
    styleVars(c, ev);

    var date = el('div', 'ec-date');
    var sh = fmtShort(r.date);
    date.appendChild(el('b', null, sh.day));
    date.appendChild(el('span', null, sh.month));

    var body = el('div', 'ec-card__body');
    var top = el('div', 'ec-card__top');
    top.appendChild(el('h4', 'ec-card__title', pick(ev, 'titleRu', 'titleEn')));
    var chip;
    if (r.status === 'today') chip = el('span', 'ec-chip ec-chip--today', t('today'));
    else if (r.status === 'upcoming') chip = el('span', 'ec-chip ec-chip--out', inLabel(r));
    else chip = el('span', 'ec-chip', r.status === 'released' ? t('released') : t('past'));
    top.appendChild(chip);
    body.appendChild(top);
    body.appendChild(el('p', 'ec-card__desc', pick(ev, 'descRu', 'descEn')));

    var act = el('div', 'ec-actions');
    var go = goButton(ev, false);
    if (go) act.appendChild(go);
    if (!archived) act.appendChild(icsButton(r));
    body.appendChild(act);

    c.appendChild(date);
    c.appendChild(body);
    return c;
  }

  function render() {
    var now = new Date();
    dayKey = now.getFullYear() + '-' + now.getMonth() + '-' + now.getDate();
    data = buildList(now);
    var up = data.up.filter(matches);
    var arch = data.arch.filter(matches);

    // фильтры
    Array.prototype.forEach.call(ui.filters.children, function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-f') === filter ? 'true' : 'false');
      b.textContent = t(b.getAttribute('data-f'));
    });
    ui.filters.setAttribute('aria-label', t('filters'));
    ui.eyebrow.textContent = t('eyebrow');
    ui.title.textContent = t('title');
    ui.sub.textContent = t('sub');
    ui.lead.textContent = t('lead');

    renderNext(up[0] || null);

    ui.list.textContent = '';
    var rest = up.slice(1);
    if (rest.length) {
      ui.list.appendChild(el('h3', 'ec__h', t('upcoming')));
      var g = el('div', 'ec__grid');
      rest.forEach(function (r) { g.appendChild(card(r, false)); });
      ui.list.appendChild(g);
    }
    if (arch.length) {
      ui.list.appendChild(el('h3', 'ec__h', t('archive')));
      var ga = el('div', 'ec__grid');
      arch.forEach(function (r) { ga.appendChild(card(r, true)); });
      ui.list.appendChild(ga);
    }
    if (!up.length && !arch.length) ui.list.appendChild(el('p', 'ec__empty', t('empty')));
  }

  // раз в 15 секунд: обновляем счётчик; при смене суток или наступлении события — пересчитываем всё
  function tick() {
    var now = new Date();
    var key = now.getFullYear() + '-' + now.getMonth() + '-' + now.getDate();
    if (key !== dayKey) { render(); return; }
    if (nextRef && nextRef.date - now <= 0 && !ui.next.querySelector('.ec-now')) { render(); return; }
    updateCounter();
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ И ЗАПУСК
     ========================================================================== */
  function insertAfter(anchor, node) {
    var host = anchor.closest ? (anchor.closest('section') || anchor) : anchor;
    if (!host.parentNode) return false;
    host.parentNode.insertBefore(node, host.nextSibling);
    return true;
  }

  function place(section) {
    var key = pageKey();
    var anchor = null;
    if (key === 'index') {
      anchor = doc.querySelector('.hero, #hero, .hero-section');                          // сразу после Hero-блока
      if (!anchor) anchor = doc.querySelector('main > section:first-of-type');
    } else {
      anchor = doc.getElementById('chronicles') || doc.getElementById('abysses') || doc.getElementById('archive');
    }
    if (anchor && insertAfter(anchor, section)) return;
    var footer = doc.querySelector('.site-footer, footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(section, footer);
    else (doc.querySelector('main') || doc.body).appendChild(section);
  }

  var started = false;
  function init() {
    if (started || doc.getElementById('events-calendar')) return;
    if (CALENDAR_PAGES && CALENDAR_PAGES.indexOf(pageKey()) === -1) return;
    started = true;
    injectStyle();

    var section = el('section', 'ec');
    section.id = 'events-calendar';
    section.setAttribute('aria-labelledby', 'ec-title');
    var inner = el('div', 'ec__inner');
    var head = el('header', 'ec__head');
    ui.eyebrow = el('p', 'ec__eyebrow');
    ui.title = el('h2', 'ec__title');
    ui.title.id = 'ec-title';
    ui.sub = el('p', 'ec__sub');
    ui.lead = el('p', 'ec__lead');
    head.appendChild(ui.eyebrow);
    head.appendChild(ui.title);
    head.appendChild(ui.sub);
    head.appendChild(ui.lead);

    ui.filters = el('div', 'ec__filters');
    ui.filters.setAttribute('role', 'group');
    ['all', 'holiday', 'lore', 'release'].forEach(function (f) {
      var b = el('button', 'ec-pill');
      b.type = 'button';
      b.setAttribute('data-f', f);
      b.addEventListener('click', function () { filter = f; render(); });
      ui.filters.appendChild(b);
    });

    ui.next = el('div', 'ec-next');
    ui.list = el('div', 'ec__list');

    inner.appendChild(head);
    inner.appendChild(ui.filters);
    inner.appendChild(ui.next);
    inner.appendChild(ui.list);
    section.appendChild(inner);
    place(section);

    render();
    timer = window.setInterval(tick, 15000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) tick(); });
  }

  doc.addEventListener('gildspine:languagechange', function () { if (started) render(); });
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY && started) render(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineCalendar = {
    version: '1.0.0',
    events: EVENTS_LIST,
    // для проверки: показать список так, как он выглядел бы в заданный день, например new Date(2026, 11, 31)
    preview: function (date) { return buildList(date || new Date()); }
        };
     var centerStyle = document.createElement('style');
centerStyle.textContent = [
  '#gild-calendar-root [class*="eyebrow"], [id*="calendar"] [class*="eyebrow"] { display: none !important; }',
  '#gild-calendar-root [class*="sub"], [id*="calendar"] [class*="sub"] { display: block !important; width: 100% !important; text-align: center !important; margin: 6px auto 14px !important; }',
  '#gild-calendar-root header, [id*="calendar"] header, [id*="calendar"] [class*="head"], [id*="calendar"] [class*="top"] { text-align: center !important; align-items: center !important; justify-content: center !important; flex-direction: column !important; }',
  '#gild-calendar-root h2, [id*="calendar"] h2, [id*="calendar"] [class*="title"] { text-align: center !important; width: 100% !important; margin-left: auto !important; margin-right: auto !important; }',
  '#gild-calendar-root p, [id*="calendar"] p, [id*="calendar"] [class*="lead"] { text-align: center !important; margin-left: auto !important; margin-right: auto !important; max-width: 680px !important; }',
  '#gild-calendar-root [class*="filter"], [id*="calendar"] [class*="filter"] { justify-content: center !important; }'
].join('\n');
document.head.appendChild(centerStyle);
})();
