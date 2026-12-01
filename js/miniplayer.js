/* ==========================================================================
   GILDSPINE — Stay Gold
   js/miniplayer.js  ·  Мини-плеер «Liquid Water / Liquid Glass»

   Свёрнутая «жидкая» капсула слева внизу («▶ СЛУШАТЬ») плавно раскрывается
   в стриминг-плеер с вкладками площадок. Только официальные embed-виджеты —
   прослушивания и роялти засчитываются площадкам. Язык RU / EN берётся из
   localStorage («gildspine-lang», как в js/i18n.js).

   Что учтено для телефонов:
     • вкладки прокручиваются только внутри своей панели (tabsEl.scrollTo) —
       страница и окно плеера никогда не сдвигаются;
     • на экранах < 600px раскрытое окно жёстко прижато к низу:
       left/right/bottom: 12px, width: auto, max-width: calc(100vw - 24px);
     • лёгкий Liquid Water: blur 8px на мобильных (16px на ПК), без постоянных
       анимаций box-shadow / filter, will-change: transform, opacity;
     • при смене площадки старый iframe полностью уничтожается
       (src = 'about:blank' + удаление из DOM), пауза 100 мс, затем создаётся новый.

   Подключение (на любой странице):  <script src="js/miniplayer.js" defer></script>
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
     openUrl (необязательно) — обычная ссылка на релиз: появится кнопка «Открыть».
     ========================================================================== */
  var STREAMING_EMBEDS = {
    // Яндекс Музыка: пример формата https://music.yandex.ru/iframe/album/ID_АЛЬБОМА
    yandex: { name: { ru: 'Яндекс Музыка', en: 'Yandex Music' }, embedUrl: '', height: 244, openUrl: '' },

    // VK Музыка: src из embed-кода плейлиста / альбома (кнопка «Поделиться» → «Встроить»)
    vk: { name: { ru: 'VK Музыка', en: 'VK Music' }, embedUrl: '', height: 300, openUrl: '' },

    // Звук (Zvuk): src из embed-кода релиза на zvuk.com
    zvuk: { name: { ru: 'Звук', en: 'Zvuk' }, embedUrl: '', height: 352, openUrl: '' },

    // Spotify: пример формата https://open.spotify.com/embed/album/ID_АЛЬБОМА
    spotify: { name: { ru: 'Spotify', en: 'Spotify' }, embedUrl: '', height: 352, openUrl: '' },

    // Apple Music: пример формата https://embed.music.apple.com/ru/album/НАЗВАНИЕ/ID
    //   (для альбома 450, для одного трека 175)
    apple: { name: { ru: 'Apple Music', en: 'Apple Music' }, embedUrl: '', height: 300, openUrl: '' },

    // SoundCloud: пример формата
    //   https://w.soundcloud.com/player/?url=https%3A//soundcloud.com/ВАШ_АККАУНТ/ТРЕК&color=%23c9a227
    soundcloud: { name: { ru: 'SoundCloud', en: 'SoundCloud' }, embedUrl: '', height: 300, openUrl: '' },

    // Deezer: пример формата https://widget.deezer.com/widget/dark/album/ID_АЛЬБОМА
    deezer: { name: { ru: 'Deezer', en: 'Deezer' }, embedUrl: '', height: 300, openUrl: '' }
  };

  var STORAGE = { lang: 'gildspine-lang', tab: 'gildspine-miniplayer-tab' };
  var SWAP_PAUSE = 100; // мс между уничтожением старого iframe и созданием нового

  var doc = document;
  var html = doc.documentElement;

  /* ------------------------------------------------------------------------
     ТЕКСТЫ
     ------------------------------------------------------------------------ */
  var T = {
    ru: {
      capsule: 'СЛУШАТЬ', title: 'СТРИМИНГ // GILDSPINE', open: 'Открыть мини-плеер', minimize: 'Свернуть плеер',
      tabs: 'Стриминговые площадки', soon: 'Скоро здесь зазвучит GILDSPINE на {name}.',
      dev: 'Вставьте embed-ссылку в STREAMING_EMBEDS.{id}.embedUrl (js/miniplayer.js).',
      openIn: 'Открыть в {name} ↗', note: 'Официальные плееры: прослушивания засчитываются площадкам и роялти.',
      frame: 'Плеер {name}'
    },
    en: {
      capsule: 'LISTEN', title: 'STREAMING // GILDSPINE', open: 'Open the mini player', minimize: 'Minimize the player',
      tabs: 'Streaming platforms', soon: 'GILDSPINE will sound here on {name} soon.',
      dev: 'Paste the embed URL into STREAMING_EMBEDS.{id}.embedUrl (js/miniplayer.js).',
      openIn: 'Open in {name} ↗', note: 'Official players: listens count toward the platforms and royalties.',
      frame: '{name} player'
    }
  };

  function lang() {
    try {
      var s = window.localStorage.getItem(STORAGE.lang);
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

  function pname(id) { return STREAMING_EMBEDS[id].name[lang()] || STREAMING_EMBEDS[id].name.ru; }
  function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function validUrl(u) { return typeof u === 'string' && /^https:\/\//i.test(u.trim()) ? u.trim() : ''; }
  function isDev() { return location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  /* ------------------------------------------------------------------------
     СТИЛИ: Liquid Glass (ПК — полный эффект, телефоны — облегчённый)
     ------------------------------------------------------------------------ */
  var CSS = [
    '@property --lq-a{syntax:"<angle>";inherits:false;initial-value:0deg}',
    '.lq{--lq-blur:16px;--lq-sat:165%;position:fixed;left:max(1rem,env(safe-area-inset-left,0px));bottom:max(1rem,env(safe-area-inset-bottom,0px));z-index:9000;',
    "max-width:100vw;font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#e9e6df}",
    '.lq *{box-sizing:border-box}',

    /* общее стекло: размытие, насыщенность, золотой контур */
    '.lq__glass{position:relative;isolation:isolate;overflow:hidden;border-radius:24px;',
    'background:linear-gradient(135deg,rgba(255,255,255,.12),rgba(255,255,255,.03) 42%,rgba(201,162,39,.08)),rgba(10,10,15,.5);',
    '-webkit-backdrop-filter:blur(var(--lq-blur)) saturate(var(--lq-sat));backdrop-filter:blur(var(--lq-blur)) saturate(var(--lq-sat));',
    'box-shadow:0 22px 60px rgba(0,0,0,.6),0 6px 18px rgba(0,0,0,.4),0 0 0 1px rgba(201,162,39,.16),',
    'inset 0 1px 0 rgba(255,255,255,.28),inset 0 -26px 46px rgba(123,44,191,.1)}',
    /* анимированный градиентный контур */
    '.lq__glass::before{content:"";position:absolute;inset:0;z-index:2;border-radius:inherit;padding:1.5px;pointer-events:none;',
    'background:conic-gradient(from var(--lq-a),rgba(201,162,39,0),#c9a227 12%,rgba(255,236,170,.9) 18%,rgba(201,162,39,0) 34%,',
    'rgba(123,44,191,.6) 58%,rgba(139,0,0,.55) 70%,rgba(201,162,39,0) 84%);',
    '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;',
    'mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:lq-spin 7s linear infinite}',
    /* водяные переливы внутри (анимируется только transform) */
    '.lq__glass::after{content:"";position:absolute;inset:-30%;z-index:0;pointer-events:none;will-change:transform;',
    'background:radial-gradient(48% 42% at 18% 12%,rgba(255,255,255,.2),transparent 62%),',
    'radial-gradient(44% 50% at 88% 92%,rgba(201,162,39,.2),transparent 62%),radial-gradient(40% 40% at 60% 40%,rgba(123,44,191,.14),transparent 65%);',
    'animation:lq-drift 11s ease-in-out infinite alternate}',
    '.lq__glass>*{position:relative;z-index:1}',
    '@keyframes lq-spin{to{--lq-a:360deg}}',
    '@keyframes lq-drift{0%{transform:translate3d(-4%,-2%,0) scale(1)}100%{transform:translate3d(5%,-3%,0) scale(1.06)}}',
    '@keyframes lq-float{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-4px,0)}}',
    '@keyframes lq-morph{0%,100%{border-radius:999px}50%{border-radius:48% 52% 55% 45%/60% 45% 55% 40%}}',
    '@keyframes lq-ring{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.7);opacity:0}}',
    '@keyframes lq-load{0%,100%{opacity:.25}50%{opacity:.7}}',
    '@keyframes lq-eq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}',

    /* капсула */
    '.lq__capsule{display:inline-flex;align-items:center;gap:.65rem;height:50px;padding:0 1.15rem 0 .5rem;border-radius:999px;cursor:pointer;',
    'font:inherit;font-size:.74rem;font-weight:600;letter-spacing:.14em;color:#f1e6bb;border:0;will-change:transform,opacity;',
    'transition:transform .45s cubic-bezier(.34,1.56,.64,1),opacity .35s,visibility 0s;animation:lq-float 5s ease-in-out infinite;-webkit-tap-highlight-color:transparent}',
    '.lq__capsule:hover{transform:scale(1.06);animation:lq-float 5s ease-in-out infinite,lq-morph 2.4s ease-in-out infinite}',
    '.lq__capsule:active{transform:scale(.96)}',
    '.lq__capsule:focus-visible,.lq__min:focus-visible,.lq__tab:focus-visible,.lq__open:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',
    '.lq__play{position:relative;display:grid;place-items:center;width:38px;height:38px;flex:0 0 auto;border-radius:50%;color:#0a0a0f;font-size:.85rem;padding-left:2px;',
    'background:radial-gradient(circle at 30% 25%,#fff3c4,#e6c457 40%,#c9a227 70%,#8a6d12);box-shadow:0 0 14px rgba(201,162,39,.55),inset 0 1px 1px rgba(255,255,255,.7)}',
    '.lq__play::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(230,196,87,.8);opacity:0;pointer-events:none}',
    '.lq.is-live .lq__play::after{animation:lq-ring 1.8s ease-out infinite}',
    '.lq__eq{display:none;align-items:flex-end;gap:2px;height:12px}',
    '.lq.is-live .lq__eq{display:inline-flex}',
    '.lq__eq i{display:block;width:2px;height:12px;background:#e6c457;border-radius:1px;transform-origin:50% 100%;animation:lq-eq .8s ease-in-out infinite alternate}',
    '.lq__eq i:nth-child(2){animation-delay:-.25s}.lq__eq i:nth-child(3){animation-delay:-.5s}',
    '.lq.is-open .lq__capsule{opacity:0;visibility:hidden;transform:scale(.6);pointer-events:none;transition:transform .3s,opacity .25s,visibility 0s .3s}',

    /* панель: на ПК раскрывается из угла капсулы */
    '.lq__panel{position:absolute;left:0;bottom:0;width:min(400px,calc(100vw - 2rem));max-width:calc(100vw - 2rem);max-height:calc(100vh - 2.5rem);',
    'display:flex;flex-direction:column;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;will-change:transform,opacity;',
    'transform-origin:0 100%;transform:scale(.28,.12);opacity:0;visibility:hidden;border-radius:999px;',
    'transition:transform .55s cubic-bezier(.22,1.1,.36,1),opacity .3s ease,border-radius .55s ease,visibility 0s .55s}',
    '.lq.is-open .lq__panel{transform:none;opacity:1;visibility:visible;border-radius:24px;',
    'transition:transform .55s cubic-bezier(.22,1.1,.36,1),opacity .3s ease .05s,border-radius .55s ease,visibility 0s}',
    '.lq__head{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.8rem .85rem .4rem 1.1rem}',
    '.lq__title{display:flex;align-items:center;gap:.55rem;min-width:0;margin:0;font-size:.66rem;font-weight:600;letter-spacing:.16em;color:#e6c457;text-shadow:0 0 10px rgba(201,162,39,.5)}',
    '.lq__title::before{content:"";flex:0 0 7px;width:7px;height:7px;border-radius:50%;background:#c9a227;box-shadow:0 0 10px #c9a227}',
    '.lq__min{display:grid;place-items:center;width:34px;height:34px;flex:0 0 auto;padding:0;font:inherit;font-size:1.1rem;line-height:1;color:#e6c457;cursor:pointer;',
    'background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);border-radius:50%;transition:background .25s}',
    '.lq__min:hover{background:rgba(201,162,39,.2)}',

    /* прокручиваемая панель вкладок (прокручивается только она сама) */
    '.lq__tabs{position:relative;display:flex;gap:.45rem;width:100%;min-width:0;padding:.35rem 1.1rem .75rem;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;',
    'scrollbar-width:none;cursor:grab;-webkit-overflow-scrolling:touch;',
    '-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 22px),transparent)}',
    '.lq__tabs::-webkit-scrollbar{display:none}',
    '.lq__tabs.is-drag{cursor:grabbing}',
    '.lq__tab{flex:0 0 auto;min-height:36px;padding:0 .95rem;font:inherit;font-size:.7rem;font-weight:500;letter-spacing:.05em;white-space:nowrap;',
    'color:#bdb8a3;cursor:pointer;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:999px;',
    'transition:color .25s,background .3s,border-color .3s}',
    '.lq__tab:hover{color:#fff;border-color:rgba(201,162,39,.55)}',
    '.lq__tab[aria-selected="true"]{color:#0a0a0f;font-weight:700;border-color:rgba(255,236,170,.8);',
    'background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);box-shadow:0 0 14px rgba(201,162,39,.45),inset 0 1px 0 rgba(255,255,255,.7)}',

    /* сцена с iframe */
    '.lq__stage{position:relative;width:calc(100% - 1.7rem);margin:0 .85rem;overflow:hidden;border-radius:18px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.1);',
    'contain:layout paint;transition:height .4s cubic-bezier(.22,1,.36,1),opacity .18s ease}',
    '.lq__stage.is-swap{opacity:.35}',
    '.lq__stage.is-loading::after{content:"";position:absolute;inset:0;pointer-events:none;background:rgba(201,162,39,.16);animation:lq-load 1.2s ease-in-out infinite}',
    '.lq__frame{display:block;width:100%;height:100%;max-width:100%;border:0;background:transparent}',
    '.lq__soon{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.7rem;height:100%;padding:1.2rem;text-align:center;',
    'background:radial-gradient(70% 60% at 50% 0%,rgba(123,44,191,.22),transparent 70%),radial-gradient(60% 60% at 90% 100%,rgba(139,0,0,.22),transparent 70%)}',
    '.lq__soon b{font-size:.95rem;letter-spacing:.14em;text-transform:uppercase;color:#e6c457;text-shadow:0 0 14px rgba(201,162,39,.5)}',
    '.lq__soon p{margin:0;max-width:30ch;font-size:.76rem;line-height:1.6;color:#bdb8a3}',
    '.lq__soon code{font-size:.66rem;color:#8d8670;overflow-wrap:anywhere}',
    '.lq__ring{width:52px;height:52px;border-radius:50%;border:1px solid rgba(201,162,39,.6);box-shadow:0 0 18px rgba(201,162,39,.3),inset 0 0 14px rgba(201,162,39,.2)}',

    /* подвал */
    '.lq__foot{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.7rem 1.1rem .9rem}',
    '.lq__note{margin:0;min-width:0;font-size:.62rem;line-height:1.5;color:#8d8670}',
    '.lq__open{flex:0 0 auto;padding:.4rem .75rem;font-size:.66rem;color:#e6c457;text-decoration:none;border:1px solid rgba(201,162,39,.45);border-radius:999px}',
    '.lq__open:hover{background:rgba(201,162,39,.18);color:#fff}',
    '.lq__open[hidden]{display:none}',

    /* ТЕЛЕФОНЫ: облегчённое стекло, только transform / opacity, без постоянных анимаций */
    '@media (max-width:599px),(pointer:coarse){',
    '.lq{--lq-blur:8px;--lq-sat:130%}',
    '.lq__glass{box-shadow:0 10px 28px rgba(0,0,0,.5),0 0 0 1px rgba(201,162,39,.18),inset 0 1px 0 rgba(255,255,255,.2)}',
    '.lq__glass::before{animation:none;background:conic-gradient(from 30deg,rgba(201,162,39,0),#c9a227 14%,rgba(255,236,170,.9) 22%,rgba(201,162,39,0) 38%,rgba(123,44,191,.55) 62%,rgba(139,0,0,.5) 74%,rgba(201,162,39,0) 88%)}',
    '.lq__glass::after{animation:none}',
    '.lq__capsule{animation:none;transition:transform .3s ease,opacity .25s,visibility 0s}',
    '.lq__capsule:hover{animation:none;transform:none}',
    '.lq__tab{min-height:44px}.lq__min{width:40px;height:40px}',
    '.lq__tabs{-webkit-mask-image:none;mask-image:none}',
    '.lq__panel{border-radius:24px;transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .25s ease,visibility 0s .4s}',
    '.lq.is-open .lq__panel{transition:transform .4s cubic-bezier(.22,1,.36,1),opacity .25s ease,visibility 0s}',
    '}',

    /* ТЕЛЕФОНЫ < 600px: окно строго внизу по центру, никогда не вылезает за экран */
    '@media (max-width:599px){',
    '.lq__panel{position:fixed;left:max(12px,env(safe-area-inset-left,0px));right:max(12px,env(safe-area-inset-right,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));',
    'width:auto;max-width:calc(100vw - 24px);box-sizing:border-box;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);',
    'transform-origin:50% 100%;transform:translate3d(0,24px,0) scale(.96)}',
    '.lq.is-open .lq__panel{transform:none}',
    '}',

    '@media (prefers-reduced-motion:reduce){.lq *,.lq *::before,.lq *::after{animation:none!important;transition-duration:.01ms!important}}',
    '@media print{.lq{display:none!important}}'
  ].join('');

  /* ------------------------------------------------------------------------
     РАЗМЕТКА
     ------------------------------------------------------------------------ */
  var IDS = Object.keys(STREAMING_EMBEDS);
  var root, capsule, capLabel, panel, titleEl, minBtn, tabsEl, stage, noteEl, openLink;
  var tabBtns = {};
  var active = null;
  var isOpen = false;
  var token = 0;
  var swapTimer = 0;
  var firstOpen = true;

  function build() {
    var style = doc.createElement('style');
    style.id = 'lq-style';
    style.textContent = CSS;
    (doc.head || html).appendChild(style);

    root = el('div', 'lq');

    // свёрнутая «жидкая» капсула
    capsule = el('button', 'lq__glass lq__capsule');
    capsule.type = 'button';
    capsule.setAttribute('aria-expanded', 'false');
    capsule.setAttribute('aria-controls', 'lq-panel');
    var play = el('span', 'lq__play', '▶');
    play.setAttribute('aria-hidden', 'true');
    capLabel = el('span', 'lq__label');
    var eq = el('span', 'lq__eq');
    eq.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) eq.appendChild(doc.createElement('i'));
    capsule.appendChild(play);
    capsule.appendChild(capLabel);
    capsule.appendChild(eq);
    capsule.addEventListener('click', open);

    // раскрытый плеер
    panel = el('div', 'lq__glass lq__panel');
    panel.id = 'lq-panel';
    panel.setAttribute('role', 'region');

    var head = el('div', 'lq__head');
    titleEl = el('h2', 'lq__title');
    minBtn = el('button', 'lq__min', '–');
    minBtn.type = 'button';
    minBtn.addEventListener('click', close);
    head.appendChild(titleEl);
    head.appendChild(minBtn);

    tabsEl = el('div', 'lq__tabs');
    tabsEl.setAttribute('role', 'tablist');
    IDS.forEach(function (id) {
      var b = el('button', 'lq__tab');
      b.type = 'button';
      b.id = 'lq-tab-' + id;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'lq-stage');
      b.setAttribute('aria-selected', 'false');
      b.tabIndex = -1;
      b.addEventListener('click', function () { if (!dragged) select(id, true); });
      tabsEl.appendChild(b);
      tabBtns[id] = b;
    });
    tabsEl.addEventListener('keydown', onTabKey);
    enableTabScroll();

    stage = el('div', 'lq__stage');
    stage.id = 'lq-stage';
    stage.setAttribute('role', 'tabpanel');

    var foot = el('div', 'lq__foot');
    noteEl = el('p', 'lq__note');
    openLink = el('a', 'lq__open');
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.hidden = true;
    foot.appendChild(noteEl);
    foot.appendChild(openLink);

    panel.appendChild(head);
    panel.appendChild(tabsEl);
    panel.appendChild(stage);
    panel.appendChild(foot);
    root.appendChild(capsule);
    root.appendChild(panel);
    doc.body.appendChild(root);

    labels();
    var saved = null;
    try { saved = window.localStorage.getItem(STORAGE.tab); } catch (e) { /* без сохранения */ }
    if (!STREAMING_EMBEDS[saved]) {
      saved = IDS.filter(function (id) { return validUrl(STREAMING_EMBEDS[id].embedUrl); })[0] || IDS[0];
    }
    active = saved;
    markTabs();
    stage.style.height = (STREAMING_EMBEDS[active].height || 300) + 'px';
  }

  function labels() {
    capLabel.textContent = t('capsule');
    capsule.setAttribute('aria-label', t('open'));
    titleEl.textContent = t('title');
    panel.setAttribute('aria-label', t('title'));
    minBtn.setAttribute('aria-label', t('minimize'));
    tabsEl.setAttribute('aria-label', t('tabs'));
    noteEl.textContent = t('note');
    IDS.forEach(function (id) { tabBtns[id].textContent = pname(id); });
    refreshFooter();
    var soon = stage && stage.firstChild;
    if (soon && soon.className === 'lq__soon') {      // заглушка перерисовывается на новом языке
      stage.textContent = '';
      stage.appendChild(placeholder(active));
    }
  }

  function markTabs() {
    IDS.forEach(function (id) {
      var on = id === active;
      tabBtns[id].setAttribute('aria-selected', on ? 'true' : 'false');
      tabBtns[id].tabIndex = on ? 0 : -1;
    });
  }

  function refreshFooter() {
    var cfg = STREAMING_EMBEDS[active];
    var u = validUrl(cfg && cfg.openUrl);
    openLink.hidden = !u;
    if (u) {
      openLink.href = u;
      openLink.textContent = t('openIn', pname(active));
    }
  }

  /* ------------------------------------------------------------------------
     ПРОКРУТКА ВКЛАДОК: только внутри панели вкладок (страница не двигается)
     ------------------------------------------------------------------------ */
  function centerTab(id) {
    var b = tabBtns[id];
    if (!b || !tabsEl) return;
    var left = b.offsetLeft - (tabsEl.clientWidth - b.offsetWidth) / 2;
    left = Math.max(0, Math.min(left, tabsEl.scrollWidth - tabsEl.clientWidth));
    if (typeof tabsEl.scrollTo === 'function') {
      try { tabsEl.scrollTo({ left: left, behavior: reduced() ? 'auto' : 'smooth' }); return; } catch (e) { /* ниже */ }
    }
    tabsEl.scrollLeft = left;
  }

  var dragged = false;
  function enableTabScroll() {
    var down = false;
    var startX = 0;
    var startLeft = 0;
    tabsEl.addEventListener('wheel', function (e) {
      if (tabsEl.scrollWidth <= tabsEl.clientWidth || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      tabsEl.scrollLeft += e.deltaY;
    }, { passive: false });
    tabsEl.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true;
      dragged = false;
      startX = e.clientX;
      startLeft = tabsEl.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { dragged = true; tabsEl.classList.add('is-drag'); }
      if (dragged) tabsEl.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      tabsEl.classList.remove('is-drag');
      window.setTimeout(function () { dragged = false; }, 0);
    });
  }

  function onTabKey(e) {
    var i = IDS.indexOf(active);
    if (e.key === 'ArrowRight') i = (i + 1) % IDS.length;
    else if (e.key === 'ArrowLeft') i = (i + IDS.length - 1) % IDS.length;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = IDS.length - 1;
    else return;
    e.preventDefault();
    select(IDS[i], true);
    tabBtns[IDS[i]].focus({ preventScroll: true }); // фокус не должен прокручивать страницу
  }

  /* ------------------------------------------------------------------------
     ВЫБОР ПЛОЩАДКИ: уничтожить старый iframe → пауза 100 мс → создать новый
     ------------------------------------------------------------------------ */
  function placeholder(id) {
    var box = el('div', 'lq__soon');
    box.appendChild(el('span', 'lq__ring'));
    box.appendChild(el('b', null, pname(id)));
    box.appendChild(el('p', null, t('soon', pname(id))));
    if (isDev()) box.appendChild(el('code', null, t('dev', '', id)));
    return box;
  }

  // полная очистка: iframe.src = 'about:blank' и удаление из DOM — память плеера освобождается
  function destroyFrames() {
    var frames = stage.querySelectorAll('iframe');
    for (var i = 0; i < frames.length; i++) {
      try { frames[i].src = 'about:blank'; } catch (e) { /* не критично */ }
      if (frames[i].parentNode) frames[i].parentNode.removeChild(frames[i]);
    }
    stage.textContent = '';
  }

  function select(id, remember) {
    if (!STREAMING_EMBEDS[id]) return;
    var my = ++token;
    window.clearTimeout(swapTimer);
    active = id;
    markTabs();
    refreshFooter();
    if (remember) { try { window.localStorage.setItem(STORAGE.tab, id); } catch (e) { /* без сохранения */ } }
    centerTab(id); // прокручиваем только панель вкладок, не страницу

    var cfg = STREAMING_EMBEDS[id];
    var url = validUrl(cfg.embedUrl);
    stage.style.height = (cfg.height || 300) + 'px';
    stage.classList.add('is-swap');
    stage.classList.remove('is-loading');
    root.classList.remove('is-live');
    destroyFrames();

    swapTimer = window.setTimeout(function () {
      if (my !== token) return;
      if (!url) {
        stage.appendChild(placeholder(id));
        stage.classList.remove('is-swap');
        return;
      }
      var f = el('iframe', 'lq__frame');
      f.title = t('frame', pname(id));
      f.allow = 'autoplay; encrypted-media; clipboard-write; fullscreen';
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      stage.classList.add('is-loading');
      f.addEventListener('load', function () {
        if (my !== token || f.getAttribute('src') === 'about:blank') return;
        stage.classList.remove('is-loading');
        stage.classList.remove('is-swap');
        root.classList.add('is-live'); // капсула «дышит», пока плеер загружен
      });
      stage.appendChild(f);
      f.src = url;
    }, SWAP_PAUSE);
  }

  /* ------------------------------------------------------------------------
     ОТКРЫТИЕ / СВОРАЧИВАНИЕ (iframe остаётся живым — музыка не прерывается)
     ------------------------------------------------------------------------ */
  function open() {
    if (isOpen) return;
    isOpen = true;
    root.classList.add('is-open');
    capsule.setAttribute('aria-expanded', 'true');
    if (firstOpen) {
      firstOpen = false;
      select(active, false);
    } else {
      centerTab(active);
    }
    window.setTimeout(function () { if (isOpen) tabBtns[active].focus({ preventScroll: true }); }, 350);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    root.classList.remove('is-open');
    capsule.setAttribute('aria-expanded', 'false');
    capsule.focus({ preventScroll: true });
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) close();
  });

  // клик вне виджета сворачивает панель
  doc.addEventListener('pointerdown', function (e) {
    if (isOpen && root && !root.contains(e.target)) close();
  });

  /* ------------------------------------------------------------------------
     ЯЗЫК: localStorage / смена языка на сайте
     ------------------------------------------------------------------------ */
  doc.addEventListener('gildspine:languagechange', function () { if (root) labels(); });
  window.addEventListener('storage', function (e) { if (e.key === STORAGE.lang && root) labels(); });

  function init() {
    if (!doc.body || root) return;
    build();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();

  window.GildspineMiniPlayer = {
    version: '1.1.0',
    open: function () { init(); open(); },
    close: close,
    select: function (id) { init(); select(id, true); }
  };
})();
