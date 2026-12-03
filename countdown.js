/* ==========================================================================
   GILDSPINE — Stay Gold
   js/countdown.js  ·  Таймер обратного отсчёта до релиза с авторазблокировкой

   • Встраивает компактный блок-артефакт (Dark Fantasy / Liquid Glass) на главную
     страницу после Hero-блока и на страницы книги / музыки;
   • четыре золотых счётчика (ДНИ · ЧАСЫ · МИНУТЫ · СЕКУНДЫ) с плавной сменой цифр;
   • кнопка «НАПОМНИТЬ» — в один клик создаёт и скачивает .ics-файл
     (Google Календарь, Apple Календарь, Outlook);
   • в секунду релиза блок сам, без перезагрузки страницы, делает золотую вспышку
     и превращается в крупную светящуюся кнопку «СЛУШАТЬ / ЧИТАТЬ РЕЛИЗ»;
     если дата уже прошла — сразу показывает кнопку;
   • язык RU / EN — из localStorage («gildspine-lang», как в js/i18n.js).

   Подключение (на нужных страницах, в конце <body> или с defer):
     <script src="js/countdown.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineCountdown) return;

  /* ==========================================================================
     ★★★ НАСТРОЙКИ РЕЛИЗА — МЕНЯЙТЕ ЗДЕСЬ ★★★
     ========================================================================== */
  var RELEASE_CONFIG = {

    // ДАТА И ВРЕМЯ РЕЛИЗА в формате ISO 8601 с часовым поясом:
    //   '2026-12-31T00:00:00+03:00'  — полночь по Москве
    //   '2026-12-31T21:00:00Z'       — время по UTC
    // Оставьте пустую строку '' — включится ТЕСТОВЫЙ РЕЖИМ: релиз через 14 дней от первого
    // визита посетителя (дата запоминается в браузере, чтобы таймер не «сбрасывался»).
    releaseDate: '',

    testDays: 14, // длина тестового отсчёта (дней), пока releaseDate пустой

    // НАЗВАНИЕ РЕЛИЗА и подзаголовок (RU / EN)
    title: { ru: 'НОВЫЙ РЕЛИЗ // КРОВЬ И ЧАСТОТА', en: 'NEW RELEASE // BLOOD AND FREQUENCY' },
    subtitle: {
      ru: 'Алая Бездна отвечает на зов. До выхода — совсем немного.',
      en: 'The Crimson Abyss answers the call. Not long until the release.'
    },

    // ИТОГОВАЯ ССЫЛКА: куда ведёт кнопка после разблокировки (страница сайта или внешняя ссылка)
    releaseUrl: 'book.html',
    openInNewTab: false, // true — открывать ссылку в новой вкладке

    // ТЕКСТЫ ПОСЛЕ РАЗБЛОКИРОВКИ
    unlockedTitle: { ru: 'РЕЛИЗ ДОСТУПЕН', en: 'THE RELEASE IS LIVE' },
    unlockedSubtitle: { ru: 'Печать снята. Частота ждёт вас.', en: 'The seal is broken. The frequency awaits.' },
    unlockedLabel: { ru: 'СЛУШАТЬ / ЧИТАТЬ РЕЛИЗ', en: 'LISTEN / READ THE RELEASE' },

    // НАПОМИНАНИЕ В КАЛЕНДАРЕ (.ics)
    eventDurationMin: 60,          // длительность события в календаре
    remindBeforeMin: [60, 1440],   // напоминания: за 1 час и за 1 день

    // ГДЕ ПОКАЗЫВАТЬ: ключи страниц (имя файла без .html). null — на всех страницах.
    showOn: ['index', 'book', 'music'],

    // КУДА ВСТРАИВАТЬ: первый найденный селектор → блок вставляется ПОСЛЕ его секции.
    placement: ['.hero', '#hero', '.book-hero', '.music-hero', '.page-hero', 'main > section:first-of-type']
  };

  /* ==========================================================================
     ТЕКСТЫ ИНТЕРФЕЙСА
     ========================================================================== */
  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';
  var TEST_KEY = 'gildspine-countdown-test';

  var T = {
    ru: {
      eyebrow: '// ОБРАТНЫЙ ОТСЧЁТ', days: 'ДНИ', hours: 'ЧАСЫ', mins: 'МИНУТЫ', secs: 'СЕКУНДЫ',
      remind: 'НАПОМНИТЬ', reminded: 'ДОБАВЛЕНО ✓', remindAria: 'Скачать напоминание в календарь (.ics)',
      when: 'Релиз:', test: 'ТЕСТОВЫЙ РЕЖИМ: укажите releaseDate в js/countdown.js',
      left: 'До релиза осталось: {d} д. {h} ч. {m} мин.', live: 'Релиз доступен.', region: 'Обратный отсчёт до релиза'
    },
    en: {
      eyebrow: '// COUNTDOWN', days: 'DAYS', hours: 'HOURS', mins: 'MINS', secs: 'SECS',
      remind: 'REMIND ME', reminded: 'ADDED ✓', remindAria: 'Download a calendar reminder (.ics)',
      when: 'Release:', test: 'TEST MODE: set releaseDate in js/countdown.js',
      left: 'Time to release: {d} d {h} h {m} min.', live: 'The release is live.', region: 'Countdown to the release'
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

  function t(key) { return (T[lang()] || T.ru)[key] || key; }
  function loc(f) { return f && typeof f === 'object' ? (f[lang()] || f.ru) : f; }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function isDev() { return location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  /* ==========================================================================
     ДАТА РЕЛИЗА
     ========================================================================== */
  var testMode = false;

  function resolveTarget() {
    var raw = String(RELEASE_CONFIG.releaseDate || '').trim();
    if (raw) {
      var d = new Date(raw);
      if (!isNaN(d.getTime())) return d.getTime();
      if (window.console && console.warn) console.warn('[countdown] неверный формат releaseDate:', raw, '— включён тестовый режим');
    }
    // тестовый режим: через N дней от первого визита (дата запоминается)
    testMode = true;
    var stored = NaN;
    try { stored = parseInt(window.localStorage.getItem(TEST_KEY), 10); } catch (e) { /* без хранилища */ }
    if (!isFinite(stored) || stored <= 0) {
      stored = Date.now() + RELEASE_CONFIG.testDays * 86400000;
      try { window.localStorage.setItem(TEST_KEY, String(stored)); } catch (e) { /* без сохранения */ }
    }
    return stored;
  }

  var target = resolveTarget();

  /* ==========================================================================
     .ICS: НАПОМИНАНИЕ В КАЛЕНДАРЬ
     ========================================================================== */
  function icsDate(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' +
      pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }

  function icsEscape(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  // строки в .ics не длиннее 75 октетов: переносим с пробелом в начале продолжения
  function fold(line) {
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

  function buildIcs() {
    var L = lang();
    var url = '';
    try { url = new URL(RELEASE_CONFIG.releaseUrl, location.href).href; } catch (e) { url = location.href; }
    var title = RELEASE_CONFIG.title[L] || RELEASE_CONFIG.title.ru;
    var sub = RELEASE_CONFIG.subtitle[L] || RELEASE_CONFIG.subtitle.ru;
    var end = target + RELEASE_CONFIG.eventDurationMin * 60000;
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//GILDSPINE//Release Countdown//' + L.toUpperCase(),
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:release-' + target + '@gildspine',
      'DTSTAMP:' + icsDate(Date.now()),
      'DTSTART:' + icsDate(target),
      'DTEND:' + icsDate(end),
      'SUMMARY:' + icsEscape(title),
      'DESCRIPTION:' + icsEscape(sub + '\n' + url),
      'URL:' + url,
      'STATUS:CONFIRMED',
      'TRANSP:TRANSPARENT'
    ];
    (RELEASE_CONFIG.remindBeforeMin || []).forEach(function (m) {
      lines.push('BEGIN:VALARM', 'TRIGGER:-PT' + m + 'M', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(title), 'END:VALARM');
    });
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }

  function downloadIcs() {
    var text = buildIcs();
    var name = 'gildspine-release.ics';
    var a = doc.createElement('a');
    a.download = name;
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
  }

  /* ==========================================================================
     СТИЛИ (лёгкие: на телефонах без blur и без постоянных анимаций)
     ========================================================================== */
  var CSS = [
    '@property --cd-a{syntax:"<angle>";inherits:false;initial-value:0deg}',
    ".cd{position:relative;padding:clamp(1.6rem,5vw,3rem) 0;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8}",
    '.cd *{box-sizing:border-box}',
    '.cd__inner{width:100%;max-width:880px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.5rem)}',

    /* стеклянная карточка-артефакт */
    '.cd__card{position:relative;isolation:isolate;overflow:hidden;border-radius:24px;padding:clamp(1.3rem,4vw,2.2rem);text-align:center;',
    'background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.02) 42%,rgba(201,162,39,.07)),rgba(10,10,15,.55);',
    '-webkit-backdrop-filter:blur(14px) saturate(150%);backdrop-filter:blur(14px) saturate(150%);',
    'box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 1px rgba(201,162,39,.2),inset 0 1px 0 rgba(255,255,255,.22),inset 0 -24px 44px rgba(123,44,191,.08)}',
    '.cd__card::before{content:"";position:absolute;inset:0;z-index:2;border-radius:inherit;padding:1.5px;pointer-events:none;',
    'background:conic-gradient(from var(--cd-a),rgba(201,162,39,0),#c9a227 12%,rgba(255,236,170,.9) 18%,rgba(201,162,39,0) 34%,rgba(123,44,191,.6) 58%,rgba(139,0,0,.55) 70%,rgba(201,162,39,0) 84%);',
    '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;',
    'mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:cd-spin 8s linear infinite}',
    '.cd__card::after{content:"";position:absolute;left:50%;top:-40%;z-index:0;width:120%;height:90%;margin-left:-60%;pointer-events:none;',
    'background:radial-gradient(50% 60% at 50% 50%,rgba(201,162,39,.2),transparent 70%)}',
    '.cd__card>*{position:relative;z-index:1}',
    '@keyframes cd-spin{to{--cd-a:360deg}}',

    '.cd__eyebrow{margin:0 0 .6rem;font-size:.68rem;font-weight:500;letter-spacing:.3em;color:#a45ee0;text-shadow:0 0 12px rgba(123,44,191,.7)}',
    ".cd__title{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.15rem,.9rem + 1.6vw,1.9rem);font-weight:700;letter-spacing:.1em;line-height:1.35;",
    'color:#f1ece0;text-shadow:0 0 24px rgba(201,162,39,.35);overflow-wrap:anywhere}',
    '.cd__sub{max-width:56ch;margin:.7rem auto 0;font-size:.84rem;line-height:1.65;color:#a09eae}',

    /* четыре счётчика */
    '.cd__grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(.4rem,1.6vw,.9rem);margin:1.5rem 0 1.3rem}',
    '.cd-unit{padding:.8rem .2rem .65rem;border-radius:14px;background:rgba(10,10,15,.6);border:1px solid rgba(201,162,39,.26);',
    'box-shadow:inset 0 0 18px rgba(201,162,39,.07)}',
    '.cd-num{display:flex;justify-content:center;font-size:clamp(1.7rem,7vw,3.4rem);font-weight:800;line-height:1.15}',
    '.cd-d{position:relative;display:inline-block;width:.64em;height:1.15em;overflow:hidden;text-align:center}',
    '.cd-c{position:absolute;left:0;right:0;top:0;line-height:1.15;color:#e6c457;',
    'background:linear-gradient(180deg,#fff3c4,#e6c457 45%,#a67f14);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
    '.cd-in{animation:cd-in .45s cubic-bezier(.22,1,.36,1) both}',
    '.cd-out{animation:cd-out .45s ease both}',
    '@keyframes cd-in{from{transform:translate3d(0,100%,0);opacity:0}to{transform:none;opacity:1}}',
    '@keyframes cd-out{from{transform:none;opacity:1}to{transform:translate3d(0,-100%,0);opacity:0}}',
    '.cd-lab{margin-top:.35rem;font-size:clamp(.5rem,1.9vw,.64rem);font-weight:600;letter-spacing:.2em;color:#8d8670}',

    /* кнопка «напомнить» */
    '.cd__actions{display:flex;flex-direction:column;align-items:center;gap:.8rem}',
    '.cd-remind{display:inline-flex;align-items:center;gap:.6rem;min-height:48px;padding:0 1.5rem;font:inherit;font-size:.78rem;font-weight:700;letter-spacing:.16em;color:#e6c457;cursor:pointer;',
    'background:rgba(201,162,39,.08);border:1px solid rgba(201,162,39,.55);border-radius:999px;transition:background .25s,box-shadow .3s,color .25s,transform .25s}',
    '.cd-remind:hover{color:#fff;background:rgba(201,162,39,.2);box-shadow:0 0 22px rgba(201,162,39,.4);transform:translateY(-2px)}',
    '.cd-remind:focus-visible,.cd-cta:focus-visible{outline:2px solid #e6c457;outline-offset:4px}',
    '.cd-remind__g{font-size:1rem;color:#c9a227}',
    '.cd__when{margin:0;font-size:.68rem;line-height:1.6;letter-spacing:.04em;color:#8d8670}',
    '.cd__test{margin:0;font-size:.62rem;letter-spacing:.06em;color:#8b0000;opacity:.9}',
    '.cd__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',

    /* разблокировка: крупная светящаяся кнопка */
    '.cd-cta{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:68px;max-width:100%;padding:0 clamp(1.4rem,5vw,3rem);margin-top:1.4rem;',
    'font-size:clamp(.9rem,.75rem + .9vw,1.2rem);font-weight:800;letter-spacing:.16em;text-align:center;text-decoration:none;color:#0a0a0f;',
    'border:1px solid #fff0b8;border-radius:18px;background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);',
    'box-shadow:0 0 34px rgba(201,162,39,.65),0 0 90px rgba(201,162,39,.28),inset 0 1px 0 rgba(255,255,255,.75);transition:transform .3s cubic-bezier(.34,1.56,.64,1)}',
    '.cd-cta::after{content:"";position:absolute;inset:-2px;border-radius:inherit;border:2px solid rgba(255,240,184,.8);opacity:0;pointer-events:none;animation:cd-ring 2s ease-out infinite}',
    '.cd-cta:hover{transform:translateY(-3px) scale(1.04)}',
    '.cd-cta[hidden],.cd__grid[hidden],.cd-remind[hidden],.cd__when[hidden]{display:none}',
    '.cd__card.is-live .cd-cta{animation:cd-pop .8s cubic-bezier(.34,1.56,.64,1) both}',
    '@keyframes cd-ring{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.18,1.4);opacity:0}}',
    '@keyframes cd-pop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}',

    /* золотая вспышка (только opacity — дёшево на телефонах) */
    '.cd__flash{position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 55%,#fff6cf,#ffd76a 40%,rgba(201,162,39,.6) 75%)}',
    '.cd__card.is-flash .cd__flash{animation:cd-flash 1.2s ease-out both}',
    '@keyframes cd-flash{0%{opacity:0}28%{opacity:.95}100%{opacity:0}}',
    '.cd-pageflash{position:fixed;inset:0;z-index:100040;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,226,138,.55),rgba(201,162,39,.12) 70%,transparent)}',
    '.cd-pageflash.is-on{animation:cd-flash 1.3s ease-out both}',

    /* ТЕЛЕФОНЫ: без blur и без вращающейся рамки */
    '@media (max-width:767px),(pointer:coarse){',
    '.cd__card{-webkit-backdrop-filter:none;backdrop-filter:none;background:linear-gradient(135deg,rgba(255,255,255,.07),rgba(255,255,255,.015) 42%,rgba(201,162,39,.06)),rgba(10,10,15,.9);',
    'box-shadow:0 10px 28px rgba(0,0,0,.5),0 0 0 1px rgba(201,162,39,.22),inset 0 1px 0 rgba(255,255,255,.15)}',
    '.cd__card::before{animation:none;background:conic-gradient(from 30deg,rgba(201,162,39,0),#c9a227 14%,rgba(255,236,170,.9) 22%,rgba(201,162,39,0) 38%,rgba(123,44,191,.55) 62%,rgba(139,0,0,.5) 74%,rgba(201,162,39,0) 88%)}',
    '.cd-cta{box-shadow:0 0 26px rgba(201,162,39,.55),inset 0 1px 0 rgba(255,255,255,.7)}',
    '.cd-cta:hover{transform:none}',
    '}',
    '@media (prefers-reduced-motion:reduce){.cd *,.cd *::before,.cd *::after{animation:none!important;transition-duration:.01ms!important}.cd-pageflash{display:none}}',
    '@media print{.cd{display:none!important}}'
  ].join('');

  /* ==========================================================================
     РАЗМЕТКА
     ========================================================================== */
  var ui = {};
  var units = {};
  var timer = 0;
  var unlocked = false;
  var remindTimer = 0;

  function makeUnit(key) {
    var wrap = el('div', 'cd-unit');
    var num = el('div', 'cd-num');
    num.setAttribute('aria-hidden', 'true');
    var lab = el('div', 'cd-lab');
    wrap.appendChild(num);
    wrap.appendChild(lab);
    return { key: key, wrap: wrap, num: num, lab: lab, digits: [], value: null };
  }

  function build() {
    var style = doc.createElement('style');
    style.id = 'cd-style';
    style.textContent = CSS;
    (doc.head || html).appendChild(style);

    var section = el('section', 'cd');
    section.id = 'release-countdown';
    var inner = el('div', 'cd__inner');
    var card = el('div', 'cd__card');
    card.setAttribute('role', 'timer');
    card.setAttribute('aria-live', 'off');

    ui.eyebrow = el('p', 'cd__eyebrow');
    ui.title = el('h2', 'cd__title');
    ui.sub = el('p', 'cd__sub');

    ui.grid = el('div', 'cd__grid');
    ['days', 'hours', 'mins', 'secs'].forEach(function (k) {
      units[k] = makeUnit(k);
      ui.grid.appendChild(units[k].wrap);
    });

    ui.actions = el('div', 'cd__actions');
    ui.remind = el('button', 'cd-remind');
    ui.remind.type = 'button';
    ui.remindG = el('span', 'cd-remind__g', '◈');
    ui.remindG.setAttribute('aria-hidden', 'true');
    ui.remindT = el('span', 'cd-remind__t');
    ui.remind.appendChild(ui.remindG);
    ui.remind.appendChild(ui.remindT);
    ui.remind.addEventListener('click', onRemind);

    ui.when = el('p', 'cd__when');
    ui.testNote = el('p', 'cd__test');
    ui.testNote.hidden = !(testMode && isDev());

    ui.cta = el('a', 'cd-cta');
    ui.cta.hidden = true;
    ui.cta.href = RELEASE_CONFIG.releaseUrl;
    if (RELEASE_CONFIG.openInNewTab) { ui.cta.target = '_blank'; ui.cta.rel = 'noopener noreferrer'; }

    ui.sr = el('p', 'cd__sr');
    ui.sr.setAttribute('aria-live', 'polite');

    ui.actions.appendChild(ui.remind);
    ui.actions.appendChild(ui.when);
    ui.actions.appendChild(ui.testNote);

    ui.flash = el('div', 'cd__flash');
    ui.flash.setAttribute('aria-hidden', 'true');

    card.appendChild(ui.eyebrow);
    card.appendChild(ui.title);
    card.appendChild(ui.sub);
    card.appendChild(ui.grid);
    card.appendChild(ui.actions);
    card.appendChild(ui.cta);
    card.appendChild(ui.sr);
    card.appendChild(ui.flash);
    inner.appendChild(card);
    section.appendChild(inner);

    ui.section = section;
    ui.card = card;
  }

  function labels() {
    var L = lang();
    ui.eyebrow.textContent = t('eyebrow');
    ui.card.setAttribute('aria-label', t('region'));
    ui.remindT.textContent = remindTimer ? t('reminded') : t('remind');
    ui.remind.setAttribute('aria-label', t('remindAria'));
    units.days.lab.textContent = t('days');
    units.hours.lab.textContent = t('hours');
    units.mins.lab.textContent = t('mins');
    units.secs.lab.textContent = t('secs');
    ui.testNote.textContent = t('test');

    if (unlocked) {
      ui.title.textContent = loc(RELEASE_CONFIG.unlockedTitle);
      ui.sub.textContent = loc(RELEASE_CONFIG.unlockedSubtitle) || '';
      ui.sub.hidden = !ui.sub.textContent;
      ui.cta.textContent = loc(RELEASE_CONFIG.unlockedLabel);
    } else {
      ui.title.textContent = loc(RELEASE_CONFIG.title);
      ui.sub.textContent = loc(RELEASE_CONFIG.subtitle) || '';
      ui.sub.hidden = !ui.sub.textContent;
      // дата релиза в часовом поясе посетителя
      var when = '';
      try {
        when = new Intl.DateTimeFormat(L === 'ru' ? 'ru-RU' : 'en-US', {
          dateStyle: 'long', timeStyle: 'short', timeZoneName: 'short'
        }).format(new Date(target));
      } catch (e) { when = new Date(target).toLocaleString(); }
      ui.when.textContent = t('when') + ' ' + when;
    }
  }

  /* ==========================================================================
     ЦИФРЫ: плавная смена (анимируется только transform / opacity)
     ========================================================================== */
  function flip(d, ch) {
    if (reduced()) { d.cur.textContent = ch; d.ch = ch; return; }
    var old = d.cur;
    var nw = el('span', 'cd-c cd-in', ch);
    old.classList.add('cd-out');
    d.slot.appendChild(nw);
    d.cur = nw;
    d.ch = ch;
    window.setTimeout(function () {
      if (old.parentNode) old.parentNode.removeChild(old);
      nw.classList.remove('cd-in');
    }, 480);
  }

  function setUnit(u, value) {
    var str = String(value);
    while (str.length < 2) str = '0' + str;
    if (u.value === str) return;
    if (u.digits.length !== str.length) {            // число разрядов изменилось — пересобираем ячейки
      u.num.textContent = '';
      u.digits = [];
      for (var i = 0; i < str.length; i++) {
        var slot = el('span', 'cd-d');
        var cur = el('span', 'cd-c', str.charAt(i));
        slot.appendChild(cur);
        u.num.appendChild(slot);
        u.digits.push({ slot: slot, cur: cur, ch: str.charAt(i) });
      }
    } else {
      for (var j = 0; j < str.length; j++) {
        if (u.digits[j].ch !== str.charAt(j)) flip(u.digits[j], str.charAt(j));
      }
    }
    u.value = str;
  }

  function render(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    var d = Math.floor(total / 86400);
    var h = Math.floor((total % 86400) / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    setUnit(units.days, d);
    setUnit(units.hours, h);
    setUnit(units.mins, m);
    setUnit(units.secs, s);
    if (s === 0 || ui.sr.textContent === '') {         // экранным читалкам — раз в минуту
      ui.sr.textContent = t('left').replace('{d}', d).replace('{h}', h).replace('{m}', m);
    }
  }

  /* ==========================================================================
     ТАЙМЕР И АВТОРАЗБЛОКИРОВКА
     ========================================================================== */
  function tick(first) {
    window.clearTimeout(timer);
    if (unlocked) return;
    var now = Date.now();
    var left = target - now;
    if (left <= 0) {
      render(0);
      unlock(!first);                                   // вспышка только если секунда нуля наступила на глазах
      return;
    }
    render(left);
    timer = window.setTimeout(function () { tick(false); }, 1000 - (now % 1000) + 8); // ровно по границе секунды
  }

  function applyUnlocked() {
    ui.card.classList.add('is-live');
    ui.grid.hidden = true;
    ui.remind.hidden = true;
    ui.when.hidden = true;
    ui.testNote.hidden = true;
    ui.cta.hidden = false;
    labels();
    ui.sr.textContent = t('live');
  }

  function unlock(animate) {
    if (unlocked) return;
    unlocked = true;
    window.clearTimeout(timer);
    if (!animate || reduced()) { applyUnlocked(); return; }

    // мягкая золотая вспышка, на пике которой блок превращается в кнопку
    var pf = doc.createElement('div');
    pf.className = 'cd-pageflash';
    pf.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(pf);
    ui.card.classList.add('is-flash');
    pf.classList.add('is-on');
    window.setTimeout(applyUnlocked, 340);
    window.setTimeout(function () {
      ui.card.classList.remove('is-flash');
      if (pf.parentNode) pf.parentNode.removeChild(pf);
    }, 1400);
  }

  function onRemind() {
    downloadIcs();
    window.clearTimeout(remindTimer);
    remindTimer = window.setTimeout(function () { remindTimer = 0; labels(); }, 2600);
    labels();
  }

  /* ==========================================================================
     ВСТРАИВАНИЕ В СТРАНИЦУ
     ========================================================================== */
  function pageKey() {
    var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return file.replace(/\.html?$/, '') || 'index';
  }

  function allowedHere() {
    var list = RELEASE_CONFIG.showOn;
    return !list || list.indexOf(pageKey()) !== -1;
  }

  function place(section) {
    var sels = RELEASE_CONFIG.placement || [];
    for (var i = 0; i < sels.length; i++) {
      var node = doc.querySelector(sels[i]);
      if (!node) continue;
      var host = node.closest ? (node.closest('section') || node) : node;
      if (host.parentNode) { host.parentNode.insertBefore(section, host.nextSibling); return; }
    }
    var main = doc.querySelector('main');
    if (main) { main.insertBefore(section, main.firstChild); return; }
    var footer = doc.querySelector('.site-footer, footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(section, footer);
    else doc.body.appendChild(section);
  }

  var started = false;
  function init() {
    if (started || doc.getElementById('release-countdown') || !allowedHere()) return;
    started = true;
    build();
    labels();
    place(ui.section);
    tick(true);
  }

  // вкладка снова видна — сразу пересчитываем (таймеры в фоне замедляются)
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden && started) tick(false); });
  doc.addEventListener('gildspine:languagechange', function () { if (started) labels(); });
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY && started) labels(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', init);

  window.GildspineCountdown = {
    version: '1.0.0',
    getTarget: function () { return target; },
    // для проверки: window.GildspineCountdown.setDate(Date.now() + 8000) — разблокировка через 8 секунд
    setDate: function (msOrIso) {
      var v = typeof msOrIso === 'number' ? msOrIso : new Date(msOrIso).getTime();
      if (!isFinite(v)) return;
      target = v;
      if (started) { unlocked = false; ui.card.classList.remove('is-live'); ui.grid.hidden = false; ui.remind.hidden = false; ui.when.hidden = false; ui.cta.hidden = true; labels(); tick(false); }
    },
    unlock: function () { if (started) unlock(true); }
  };
})();
