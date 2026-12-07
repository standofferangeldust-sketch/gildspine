/* ==========================================================================
   GILDSPINE — Stay Gold
   js/miniplayer.js  ·  Стриминг-модуль + Dynamic Island (Black Frosted Liquid Glass)

   Старая плавающая кнопка слева внизу УДАЛЕНА. Теперь:
     • music.html — широкий модуль из чёрного матового стекла перед списком треков:
       панель из 7 площадок (кнопки-пилюли), встроенный iframe-плеер и кнопка
       «СВЕРНУТЬ В ОСТРОВ / MINIMIZE TO ISLAND»;
     • Dynamic Island — капсула сверху по центру (fixed, top: 12px). На остальных
       страницах она скрыта, пока вы не запустили плеер на music.html (состояние
       хранится в sessionStorage). Нажатие на остров раскрывает его вниз в компактное
       окно с плеером поверх страницы; кнопки капсулы: раскрыть, следующая площадка, закрыть.
     • один и тот же iframe живёт на странице music.html и при сворачивании в остров
       не перезагружается — музыка не прерывается.

   Только чёрный и золото (rgba(8,8,12,.88) + #c9a227). Язык RU / EN — из localStorage.
   Подключение (на всех страницах):  <script src="js/miniplayer.js" defer></script>

   ВАЖНО: при переходе на другую страницу сайта браузер выгружает страницу вместе с
   плеером — на новой странице остров покажет ту же площадку, а воспроизведение нужно
   запустить заново (это ограничение многостраничных сайтов).
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineMiniPlayer) return;

  /* ==========================================================================
     ★★★ НАСТРОЙКА: ССЫЛКИ НА EMBED-ПЛЕЕРЫ ★★★

     Для каждой площадки вставьте в embedUrl значение src из её embed-кода:
       откройте свой релиз на площадке → «Поделиться» → «Встроить / Embed» →
       из кода <iframe src="…"> скопируйте только адрес из src="…".
     Адрес должен начинаться с https://. Пока embedUrl пустой, вкладка показывает
     аккуратную заглушку «скоро».
     height — высота плеера в пикселях (подберите под свой виджет).
     ========================================================================== */
  var STREAMING_EMBEDS = {
    // Яндекс Музыка: пример формата https://music.yandex.ru/iframe/album/ID_АЛЬБОМА
    yandex: { name: { ru: 'Яндекс Музыка', en: 'Yandex Music' }, embedUrl: '', height: 244 },

    // VK Музыка: src из embed-кода плейлиста / альбома (кнопка «Поделиться» → «Встроить»)
    vk: { name: { ru: 'VK Музыка', en: 'VK Music' }, embedUrl: '', height: 300 },

    // Звук (Zvuk): src из embed-кода релиза на zvuk.com
    zvuk: { name: { ru: 'Звук', en: 'Zvuk' }, embedUrl: '', height: 352 },

    // Spotify: пример формата https://open.spotify.com/embed/album/ID_АЛЬБОМА
    spotify: { name: { ru: 'Spotify', en: 'Spotify' }, embedUrl: '', height: 352 },

    // Apple Music: пример формата https://embed.music.apple.com/ru/album/НАЗВАНИЕ/ID
    //   (для альбома 450, для одного трека 175)
    apple: { name: { ru: 'Apple Music', en: 'Apple Music' }, embedUrl: '', height: 300 },

    // SoundCloud: пример формата
    //   https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/ВАШ_АККАУНТ/ТРЕК&color=%23c9a227
    soundcloud: { name: { ru: 'SoundCloud', en: 'SoundCloud' }, embedUrl: '', height: 300 },

    // Deezer: пример формата https://widget.deezer.com/widget/dark/album/ID_АЛЬБОМА
    deezer: { name: { ru: 'Deezer', en: 'Deezer' }, embedUrl: '', height: 300 }
  };

  var SWAP_PAUSE = 100;                       // мс между уничтожением старого iframe и созданием нового
  var STATE_KEY = 'gildspine-island';         // sessionStorage: активная площадка и видимость острова
  var LANG_KEY = 'gildspine-lang';

  var doc = document;
  var html = doc.documentElement;

  /* ==========================================================================
     ТЕКСТЫ И УТИЛИТЫ
     ========================================================================== */
  var T = {
    ru: {
      title: 'СТРИМИНГ', lead: 'Официальные плееры: прослушивания засчитываются площадкам и роялти.',
      minimize: 'СВЕРНУТЬ В ОСТРОВ', platforms: 'Стриминговые площадки', sub: 'СТРИМИНГ',
      expand: 'Раскрыть плеер', collapse: 'Свернуть в капсулу', next: 'Следующая площадка', close: 'Закрыть плеер',
      toPage: 'К ПЛЕЕРУ НА СТРАНИЦЕ', docked: 'Плеер свёрнут в Dynamic Island наверху экрана.', back: 'ВЕРНУТЬ СЮДА',
      soon: 'Скоро здесь зазвучит GILDSPINE на {name}.', dev: 'Вставьте embed-ссылку в STREAMING_EMBEDS.{id}.embedUrl (js/miniplayer.js).',
      frame: 'Плеер {name}', island: 'Мини-плеер'
    },
    en: {
      title: 'STREAMING', lead: 'Official players: listens count toward the platforms and royalties.',
      minimize: 'MINIMIZE TO ISLAND', platforms: 'Streaming platforms', sub: 'STREAMING',
      expand: 'Expand the player', collapse: 'Collapse to the capsule', next: 'Next platform', close: 'Close the player',
      toPage: 'TO THE PAGE PLAYER', docked: 'The player is minimized to the Dynamic Island at the top of the screen.', back: 'RETURN HERE',
      soon: 'GILDSPINE will sound here on {name} soon.', dev: 'Paste the embed URL into STREAMING_EMBEDS.{id}.embedUrl (js/miniplayer.js).',
      frame: '{name} player', island: 'Mini player'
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

  function t(key, name, id) {
    var s = (T[lang()] || T.ru)[key] || key;
    return s.replace('{name}', name || '').replace('{id}', id || '');
  }

  var IDS = Object.keys(STREAMING_EMBEDS);
  function pname(id) { return STREAMING_EMBEDS[id].name[lang()] || STREAMING_EMBEDS[id].name.ru; }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function validUrl(u) { return typeof u === 'string' && /^https:\/\//i.test(u.trim()) ? u.trim() : ''; }
  function isDev() { return location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname); }

  function pageKey() {
    var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return file.replace(/\.html?$/, '') || 'index';
  }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  var IS_MUSIC = pageKey() === 'music';

  /* ==========================================================================
     СОСТОЯНИЕ (sessionStorage)
     ========================================================================== */
  var st = { a: false, p: '' };   // a — плеер запускали / остров активен; p — id площадки

  function loadState() {
    try {
      var raw = window.sessionStorage.getItem(STATE_KEY);
      if (raw) {
        var v = JSON.parse(raw);
        st.a = !!v.a;
        st.p = STREAMING_EMBEDS[v.p] ? v.p : '';
      }
    } catch (e) { /* без сохранения */ }
    if (!st.p) {
      st.p = IDS.filter(function (id) { return validUrl(STREAMING_EMBEDS[id].embedUrl); })[0] || IDS[0];
    }
  }

  function saveState() {
    try { window.sessionStorage.setItem(STATE_KEY, JSON.stringify(st)); } catch (e) { /* без сохранения */ }
  }

  /* ==========================================================================
     СТИЛИ: только чёрный и золото
     ========================================================================== */
  var CSS = [
    ".mp-module,.mp-island,.mp-stage{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#e9e4d2}",
    '.mp-module *,.mp-island *{box-sizing:border-box}',

    /* общие кнопки-пилюли */
    '.mp-pills{display:flex;flex-wrap:wrap;justify-content:center;gap:.45rem}',
    '.mp-pill{min-height:36px;padding:0 .9rem;font:inherit;font-size:.7rem;font-weight:700;letter-spacing:.06em;white-space:nowrap;color:#e6c457;cursor:pointer;',
    'background:rgba(8,8,12,.92);border:1px solid rgba(201,162,39,.5);border-radius:999px;transition:background .25s,color .25s,border-color .25s;-webkit-tap-highlight-color:transparent}',
    '.mp-pill:hover{border-color:#e6c457;color:#fff0b8}',
    '.mp-pill[aria-selected="true"]{color:#0a0a0f;border-color:#fff0b8;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)}',
    '.mp-pill:focus-visible,.mp-btn:focus-visible,.mp-cap__main:focus-visible,.mp-ib:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '@media (pointer:coarse){.mp-pill{min-height:42px}}',

    /* модуль на music.html */
    '.mp-module{position:relative;width:calc(100% - 2rem);max-width:1100px;margin:1.6rem auto 2rem;padding:clamp(1rem,3vw,1.6rem);border-radius:24px;',
    'background:rgba(8,8,12,.88);border:1px solid rgba(201,162,39,.55);box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08),inset 0 0 40px rgba(201,162,39,.04)}',
    '.mp-module__head{display:flex;flex-direction:column;align-items:center;gap:.4rem;margin-bottom:1rem;text-align:center}',
    '.mp-module__title{margin:0;font-size:.82rem;font-weight:800;letter-spacing:.3em;color:#e6c457;text-shadow:0 0 14px rgba(201,162,39,.4)}',
    '.mp-module__lead{margin:0;font-size:.68rem;line-height:1.6;letter-spacing:.04em;color:#8d8670}',
    '.mp-slot{position:relative;width:100%;margin:1rem 0;border-radius:14px;background:rgba(0,0,0,.35)}',
    '.mp-docknote{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:.8rem;padding:1rem;text-align:center;font-size:.76rem;line-height:1.6;color:#8d8670;',
    'border:1px dashed rgba(201,162,39,.4);border-radius:14px}',
    '.mp-module.is-docked .mp-docknote{display:flex}',
    '.mp-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.8rem}',
    '.mp-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:46px;padding:0 1.4rem;font:inherit;font-size:.74rem;font-weight:800;letter-spacing:.14em;color:#e6c457;cursor:pointer;',
    'background:rgba(8,8,12,.92);border:1px solid #c9a227;border-radius:999px;transition:background .25s,color .25s,box-shadow .3s}',
    '.mp-btn:hover{color:#0a0a0f;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227);box-shadow:0 0 20px rgba(201,162,39,.45)}',
    '.mp-btn[hidden]{display:none}',

    /* сцена: один iframe, который следует за «слотом» (модуль или остров) и не перезагружается */
    '.mp-stage{position:fixed;left:0;top:0;width:300px;height:200px;z-index:30;overflow:hidden;border-radius:14px;background:#000;border:1px solid rgba(201,162,39,.4);',
    'opacity:0;pointer-events:none;transform:translate3d(-200vw,0,0);will-change:transform;transition:opacity .25s ease}',
    '.mp-stage.is-on{opacity:1;pointer-events:auto}',
    '.mp-stage.is-top{z-index:100045}',
    '.mp-stage.is-loading::after{content:"";position:absolute;inset:0;pointer-events:none;background:rgba(201,162,39,.12);animation:mp-load 1.2s ease-in-out infinite}',
    '.mp-frame{display:block;width:100%;height:100%;max-width:100%;border:0;background:transparent}',
    '.mp-soon{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.7rem;height:100%;padding:1rem;text-align:center;background:radial-gradient(70% 60% at 50% 0%,rgba(201,162,39,.12),transparent 70%),#050507}',
    '.mp-soon b{font-size:.95rem;letter-spacing:.14em;text-transform:uppercase;color:#e6c457}',
    '.mp-soon p{margin:0;max-width:30ch;font-size:.74rem;line-height:1.6;color:#8d8670}',
    '.mp-soon code{font-size:.64rem;color:#6e6650;overflow-wrap:anywhere}',
    '.mp-ring{width:48px;height:48px;border-radius:50%;border:1px solid rgba(201,162,39,.6);box-shadow:0 0 16px rgba(201,162,39,.3),inset 0 0 12px rgba(201,162,39,.2)}',

    /* Dynamic Island */
    '.mp-island{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;z-index:100040;width:min(340px,calc(100vw - 24px));max-width:calc(100vw - 24px);overflow:hidden;',
    'border-radius:26px;background:rgba(8,8,12,.88);border:1px solid rgba(201,162,39,.55);box-shadow:0 14px 40px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08);',
    'transform:translate(-50%,-170%);opacity:0;visibility:hidden;will-change:transform;',
    'transition:transform .5s cubic-bezier(.22,1.1,.36,1),opacity .3s ease,width .45s cubic-bezier(.22,1,.36,1),visibility 0s .5s}',
    '.mp-island.is-show{transform:translate(-50%,0);opacity:1;visibility:visible;transition-delay:0s}',
    '.mp-island.is-open{width:min(440px,calc(100vw - 24px))}',
    '@media (max-width:600px){.mp-island.is-open{width:calc(100vw - 24px)}}',
    '@media (hover:hover) and (min-width:768px){.mp-island,.mp-module{-webkit-backdrop-filter:blur(12px) saturate(120%);backdrop-filter:blur(12px) saturate(120%)}}',

    '.mp-cap{display:flex;align-items:center;gap:.4rem;min-height:48px;padding:.35rem .4rem .35rem .45rem}',
    '.mp-cap__main{display:flex;align-items:center;gap:.7rem;flex:1 1 auto;min-width:0;padding:.2rem .4rem;font:inherit;text-align:left;color:inherit;cursor:pointer;background:none;border:0;border-radius:999px}',
    '.mp-cap__txt{display:flex;flex-direction:column;min-width:0}',
    '.mp-cap__name{font-size:.76rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#f1e6bb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.mp-cap__sub{font-size:.58rem;font-weight:600;letter-spacing:.24em;color:#8d8670}',
    '.mp-eq{display:inline-flex;align-items:flex-end;gap:2px;height:16px;flex:0 0 auto}',
    '.mp-eq i{display:block;width:3px;height:100%;background:#c9a227;border-radius:2px;transform-origin:50% 100%;transform:scaleY(.35)}',
    '.mp-island.is-live .mp-eq i,.mp-module.is-live .mp-eq i{animation:mp-eq .9s ease-in-out infinite alternate}',
    '.mp-eq i:nth-child(2){animation-delay:-.3s}.mp-eq i:nth-child(3){animation-delay:-.6s}',
    '.mp-cap__act{display:flex;align-items:center;gap:.3rem;flex:0 0 auto}',
    '.mp-ib{display:grid;place-items:center;width:34px;height:34px;padding:0;font:inherit;font-size:.9rem;line-height:1;color:#e6c457;cursor:pointer;background:rgba(255,255,255,.04);',
    'border:1px solid rgba(201,162,39,.45);border-radius:50%;transition:background .25s,color .25s,border-color .25s}',
    '.mp-ib:hover{color:#0a0a0f;background:#c9a227;border-color:#fff0b8}',
    '@media (pointer:coarse){.mp-ib{width:38px;height:38px}}',

    '.mp-pw{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.22,1,.36,1)}',
    '.mp-island.is-open .mp-pw{grid-template-rows:1fr}',
    '.mp-pi{min-height:0;overflow:hidden}',
    '.mp-pbody{display:flex;flex-direction:column;gap:.7rem;padding:.2rem .7rem .8rem}',
    '.mp-islot{position:relative;width:100%;border-radius:14px;background:rgba(0,0,0,.4)}',
    '.mp-prow{display:flex;flex-wrap:wrap;justify-content:center;gap:.5rem}',
    '.mp-prow .mp-btn{min-height:40px;padding:0 1rem;font-size:.68rem}',

    '@keyframes mp-eq{from{transform:scaleY(.3)}to{transform:scaleY(1)}}',
    '@keyframes mp-load{0%,100%{opacity:.2}50%{opacity:.7}}',
    '@media (prefers-reduced-motion:reduce){.mp-island,.mp-pw,.mp-stage,.mp-pill,.mp-btn{transition-duration:.01ms!important}.mp-eq i,.mp-stage::after{animation:none!important}}',
    '@media print{.mp-island,.mp-stage,.mp-module{display:none!important}}'
  ].join('');

  /* ==========================================================================
     ЭЛЕМЕНТЫ
     ========================================================================== */
  var ui = {};
  var stage = null;
  var frame = null;
  var mode = 'none';          // none | module | island-min | island-open
  var userMin = false;        // пользователь сам свернул плеер в остров
  var inView = true;          // модуль на странице виден
  var live = false;           // с плеером взаимодействовали — индикатор «играет»
  var token = 0;
  var swapTimer = 0;
  var holdTimer = 0;
  var hold = false;
  var framePlatform = '';
  var placeRaf = 0;
  var burstRaf = 0;
  var burstUntil = 0;
  var tabSets = [];           // все панели пилюль (в модуле и в острове)

  function makeTabs() {
    var wrap = el('div', 'mp-pills');
    wrap.setAttribute('role', 'tablist');
    var btns = {};
    IDS.forEach(function (id) {
      var b = el('button', 'mp-pill');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', 'false');
      b.addEventListener('click', function () { select(id); });
      wrap.appendChild(b);
      btns[id] = b;
    });
    wrap.addEventListener('keydown', function (e) {
      var i = IDS.indexOf(st.p);
      if (e.key === 'ArrowRight') i = (i + 1) % IDS.length;
      else if (e.key === 'ArrowLeft') i = (i + IDS.length - 1) % IDS.length;
      else return;
      e.preventDefault();
      select(IDS[i]);
      var b = tabSets.reduce(function (acc, s) { return s.wrap.contains(doc.activeElement) ? s.btns[IDS[i]] : acc; }, null);
      if (b) b.focus({ preventScroll: true });
    });
    var set = { wrap: wrap, btns: btns };
    tabSets.push(set);
    return set;
  }

  function buildStage() {
    stage = el('div', 'mp-stage');
    doc.body.appendChild(stage);
  }

  function buildModule() {
    var section = el('section', 'mp-module');
    section.id = 'streaming';
    var head = el('div', 'mp-module__head');
    var row = el('div', 'mp-cap__main');
    row.style.cursor = 'default';
    var eq = el('span', 'mp-eq');
    eq.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) eq.appendChild(doc.createElement('i'));
    ui.mTitle = el('h2', 'mp-module__title');
    row.appendChild(eq);
    row.appendChild(ui.mTitle);
    ui.mLead = el('p', 'mp-module__lead');
    head.appendChild(row);
    head.appendChild(ui.mLead);

    ui.mTabs = makeTabs();
    ui.mSlot = el('div', 'mp-slot');
    ui.docknote = el('div', 'mp-docknote');
    ui.docknoteT = el('span');
    ui.docknoteB = el('button', 'mp-btn');
    ui.docknoteB.type = 'button';
    ui.docknoteB.addEventListener('click', toModule);
    ui.docknote.appendChild(ui.docknoteT);
    ui.docknote.appendChild(ui.docknoteB);
    ui.mSlot.appendChild(ui.docknote);

    var foot = el('div', 'mp-foot');
    ui.minBtn = el('button', 'mp-btn');
    ui.minBtn.type = 'button';
    ui.minBtn.addEventListener('click', minimize);
    foot.appendChild(ui.minBtn);

    section.appendChild(head);
    section.appendChild(ui.mTabs.wrap);
    section.appendChild(ui.mSlot);
    section.appendChild(foot);
    ui.module = section;

    // перед списком треков (или после шапки страницы)
    var list = null;
    ['#track-list', '#tracks', '.track-list', '.tracks-list', '.tracks', '#music-list', '.music-list', '#tracks-grid', '.tracks-grid'].forEach(function (s) {
      if (!list) list = doc.querySelector(s);
    });
    if (list && list.parentNode) {
      list.parentNode.insertBefore(section, list);
    } else {
      var host = doc.querySelector('.page-hero, .music-hero, .hero, main > section:first-of-type');
      var anchor = host && host.closest ? (host.closest('section') || host) : host;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(section, anchor.nextSibling);
      else (doc.querySelector('main') || doc.body).insertBefore(section, (doc.querySelector('main') || doc.body).firstChild);
    }
  }

  function buildIsland() {
    ui.island = el('div', 'mp-island');
    ui.island.setAttribute('role', 'region');

    var cap = el('div', 'mp-cap');
    ui.capMain = el('button', 'mp-cap__main');
    ui.capMain.type = 'button';
    var eq = el('span', 'mp-eq');
    eq.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) eq.appendChild(doc.createElement('i'));
    var txt = el('span', 'mp-cap__txt');
    ui.capName = el('span', 'mp-cap__name');
    ui.capSub = el('span', 'mp-cap__sub');
    txt.appendChild(ui.capName);
    txt.appendChild(ui.capSub);
    ui.capMain.appendChild(eq);
    ui.capMain.appendChild(txt);
    ui.capMain.addEventListener('click', toggleOpen);

    var act = el('div', 'mp-cap__act');
    ui.bNext = el('button', 'mp-ib', '⇄');
    ui.bExp = el('button', 'mp-ib', '⌄');
    ui.bClose = el('button', 'mp-ib', '×');
    [ui.bNext, ui.bExp, ui.bClose].forEach(function (b) { b.type = 'button'; act.appendChild(b); });
    ui.bNext.addEventListener('click', nextPlatform);
    ui.bExp.addEventListener('click', toggleOpen);
    ui.bClose.addEventListener('click', closeIsland);
    cap.appendChild(ui.capMain);
    cap.appendChild(act);

    var pw = el('div', 'mp-pw');
    var pi = el('div', 'mp-pi');
    var body = el('div', 'mp-pbody');
    ui.iTabs = makeTabs();
    ui.iSlot = el('div', 'mp-islot');
    var prow = el('div', 'mp-prow');
    ui.bCollapse = el('button', 'mp-btn', '⌃');
    ui.bCollapse.type = 'button';
    ui.bCollapse.addEventListener('click', function () { setMode('island-min'); });
    ui.bPage = el('button', 'mp-btn');
    ui.bPage.type = 'button';
    ui.bPage.hidden = !IS_MUSIC;
    ui.bPage.addEventListener('click', toModule);
    prow.appendChild(ui.bCollapse);
    prow.appendChild(ui.bPage);
    body.appendChild(ui.iTabs.wrap);
    body.appendChild(ui.iSlot);
    body.appendChild(prow);
    pi.appendChild(body);
    pw.appendChild(pi);

    ui.island.appendChild(cap);
    ui.island.appendChild(pw);
    doc.body.appendChild(ui.island);
  }

  /* ==========================================================================
     ПОДПИСИ
     ========================================================================== */
  function labels() {
    tabSets.forEach(function (s) {
      s.wrap.setAttribute('aria-label', t('platforms'));
      IDS.forEach(function (id) {
        s.btns[id].textContent = pname(id);
        s.btns[id].setAttribute('aria-selected', id === st.p ? 'true' : 'false');
        s.btns[id].tabIndex = id === st.p ? 0 : -1;
      });
    });
    if (ui.module) {
      ui.mTitle.textContent = t('title');
      ui.mLead.textContent = t('lead');
      ui.minBtn.textContent = lang() === 'en' ? '⌃  MINIMIZE TO ISLAND' : '⌃  СВЕРНУТЬ В ОСТРОВ';
      ui.docknoteT.textContent = t('docked');
      ui.docknoteB.textContent = t('back');
    }
    ui.island.setAttribute('aria-label', t('island'));
    ui.capName.textContent = pname(st.p);
    ui.capSub.textContent = t('sub');
    ui.bNext.setAttribute('aria-label', t('next'));
    ui.bNext.title = t('next');
    ui.bClose.setAttribute('aria-label', t('close'));
    ui.bClose.title = t('close');
    var open = mode === 'island-open';
    ui.bExp.setAttribute('aria-label', open ? t('collapse') : t('expand'));
    ui.bExp.title = open ? t('collapse') : t('expand');
    ui.bExp.textContent = open ? '⌃' : '⌄';
    ui.capMain.setAttribute('aria-expanded', open ? 'true' : 'false');
    ui.bCollapse.textContent = '⌃  ' + t('collapse');
    ui.bPage.textContent = t('toPage');
  }

  /* ==========================================================================
     IFRAME: один на всё; следует за слотом, при смене площадки уничтожается и создаётся заново
     ========================================================================== */
  function placeholder(id) {
    var box = el('div', 'mp-soon');
    box.appendChild(el('span', 'mp-ring'));
    box.appendChild(el('b', null, pname(id)));
    box.appendChild(el('p', null, t('soon', pname(id))));
    if (isDev()) box.appendChild(el('code', null, t('dev', '', id)));
    return box;
  }

  // полная очистка: iframe.src = 'about:blank' и удаление из DOM — память плеера освобождается
  function destroyFrame() {
    if (frame) {
      try { frame.src = 'about:blank'; } catch (e) { /* не критично */ }
      if (frame.parentNode) frame.parentNode.removeChild(frame);
      frame = null;
    }
    stage.textContent = '';
    framePlatform = '';
  }

  function loadPlatform() {
    var my = ++token;
    window.clearTimeout(swapTimer);
    stage.classList.remove('is-loading');
    destroyFrame();
    framePlatform = '…';
    swapTimer = window.setTimeout(function () {
      if (my !== token) return;
      var id = st.p;
      var cfg = STREAMING_EMBEDS[id];
      var url = validUrl(cfg.embedUrl);
      framePlatform = id;
      if (!url) { stage.appendChild(placeholder(id)); return; }
      frame = el('iframe', 'mp-frame');
      frame.title = t('frame', pname(id));
      frame.allow = 'autoplay; encrypted-media; clipboard-write; fullscreen';
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      stage.classList.add('is-loading');
      frame.addEventListener('load', function () {
        if (my !== token || frame.getAttribute('src') === 'about:blank') return;
        stage.classList.remove('is-loading');
      });
      stage.appendChild(frame);
      frame.src = url;
    }, SWAP_PAUSE);
  }

  // iframe нужен, только когда виден плеер (в модуле или в раскрытом острове)
  function ensureFrame() {
    if (!framePlatform) loadPlatform();
  }

  function slotHeight() {
    var h = STREAMING_EMBEDS[st.p].height || 300;
    return h;
  }

  function layoutSlots() {
    var h = slotHeight();
    if (ui.mSlot) ui.mSlot.style.height = h + 'px';
    ui.iSlot.style.height = Math.min(h, Math.round(window.innerHeight * 0.52)) + 'px';
  }

  /* ---------- сцена следует за слотом ---------- */
  function place() {
    placeRaf = 0;
    var target = null;
    var top = false;
    if (mode === 'module' && ui.mSlot) target = ui.mSlot;
    else if (mode === 'island-open' && !hold) { target = ui.iSlot; top = true; }
    if (!target) { stage.classList.remove('is-on'); return; }
    var r = target.getBoundingClientRect();
    stage.style.width = r.width + 'px';
    stage.style.height = r.height + 'px';
    stage.style.transform = 'translate3d(' + r.left + 'px,' + r.top + 'px,0)';
    stage.classList.toggle('is-top', top);
    stage.classList.add('is-on');
  }

  function schedulePlace() {
    if (!placeRaf) placeRaf = window.requestAnimationFrame(place);
  }

  function burst(ms) {
    burstUntil = performance.now() + (ms || 700);
    if (burstRaf) return;
    (function tick() {
      place();
      if (performance.now() < burstUntil) burstRaf = window.requestAnimationFrame(tick);
      else burstRaf = 0;
    })();
  }

  /* ==========================================================================
     РЕЖИМЫ: none · module · island-min · island-open
     ========================================================================== */
  function setMode(m) {
    mode = m;
    window.clearTimeout(holdTimer);
    hold = m === 'island-open';                       // сцена появится, когда остров дораскроется
    if (hold) holdTimer = window.setTimeout(function () { hold = false; place(); }, reduced() ? 20 : 480);

    var show = m === 'island-min' || m === 'island-open';
    ui.island.classList.toggle('is-show', show);
    ui.island.classList.toggle('is-open', m === 'island-open');
    if (ui.module) ui.module.classList.toggle('is-docked', m !== 'module');

    if (m === 'module' || m === 'island-open') { layoutSlots(); ensureFrame(); }
    labels();
    place();
    burst(700);
    saveState();
  }

  function toggleOpen() {
    if (mode === 'island-open') setMode('island-min');
    else if (mode === 'island-min') setMode('island-open');
  }

  function minimize() {
    userMin = true;
    st.a = true;
    setMode('island-min');
  }

  function toModule() {
    if (!IS_MUSIC || !ui.module) return;
    userMin = false;
    setMode('module');
    ui.module.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
  }

  function closeIsland() {
    st.a = false;
    userMin = false;
    live = false;
    ui.island.classList.remove('is-live');
    if (ui.module) ui.module.classList.remove('is-live');
    if (IS_MUSIC && ui.module) {
      setMode('module');                              // на music.html плеер остаётся в модуле
    } else {
      token++;
      destroyFrame();
      setMode('none');
    }
    saveState();
  }

  function select(id) {
    if (!STREAMING_EMBEDS[id]) return;
    st.p = id;
    saveState();
    labels();
    layoutSlots();
    window.clearTimeout(swapTimer);
    token++;
    destroyFrame();
    if (mode === 'module' || mode === 'island-open') loadPlatform();   // в свёрнутом виде плеер подгрузится при раскрытии
    burst(600);
  }

  function nextPlatform() {
    select(IDS[(IDS.indexOf(st.p) + 1) % IDS.length]);
  }

  // взаимодействие с плеером: фокус уходит в iframe → «играет», при уходе модуля с экрана — появляется остров
  function onInteract() {
    live = true;
    st.a = true;
    saveState();
    ui.island.classList.add('is-live');
    if (ui.module) ui.module.classList.add('is-live');
    reconcile();
  }

  function reconcile() {
    if (!IS_MUSIC || !ui.module) return;
    if (mode === 'module' && !inView && st.a) setMode('island-min');           // модуль ушёл с экрана — остров выплывает
    else if (mode === 'island-min' && inView && !userMin) setMode('module');   // вернулись к модулю — остров прячется
  }

  /* ==========================================================================
     СОБЫТИЯ
     ========================================================================== */
  function bind() {
    window.addEventListener('scroll', function () { if (mode === 'module') schedulePlace(); }, { passive: true });
    window.addEventListener('resize', function () { layoutSlots(); schedulePlace(); });

    if (ui.module && typeof window.IntersectionObserver === 'function') {
      new window.IntersectionObserver(function (entries) {
        inView = entries[0].intersectionRatio > 0.15;
        reconcile();
      }, { threshold: [0, 0.15, 0.4] }).observe(ui.module);
    }

    // клик внутрь iframe вызывает blur окна — так узнаём, что плеер запустили
    window.addEventListener('blur', function () {
      window.setTimeout(function () { if (frame && doc.activeElement === frame) onInteract(); }, 0);
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mode === 'island-open') setMode('island-min');
    });

    // клик мимо раскрытого острова сворачивает его в капсулу
    doc.addEventListener('pointerdown', function (e) {
      if (mode !== 'island-open') return;
      if (ui.island.contains(e.target) || stage.contains(e.target)) return;
      setMode('island-min');
    });

    doc.addEventListener('gildspine:languagechange', function () { labels(); });
    window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) labels(); });
  }

  /* ==========================================================================
     ЗАПУСК
     ========================================================================== */
  var started = false;
  function init() {
    if (started || !doc.body) return;
    started = true;

    // убираем остатки старой плавающей кнопки слева внизу (если остались от прежней версии)
    var old = doc.querySelectorAll('.lq, #lq-style');
    for (var i = 0; i < old.length; i++) if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);

    var style = doc.createElement('style');
    style.id = 'mp-style';
    style.textContent = CSS;
    (doc.head || html).appendChild(style);

    loadState();
    buildStage();
    if (IS_MUSIC) buildModule();
    buildIsland();
    labels();
    layoutSlots();
    bind();

    if (IS_MUSIC && ui.module) setMode('module');                 // на music.html плеер сразу в странице
    else if (st.a) setMode('island-min');                         // на остальных страницах остров только если плеер запускали
    else setMode('none');
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  window.GildspineMiniPlayer = {
    version: '2.0.0',
    select: function (id) { init(); select(id); },
    minimize: function () { init(); minimize(); },
    close: function () { init(); closeIsland(); }
  };
})();
