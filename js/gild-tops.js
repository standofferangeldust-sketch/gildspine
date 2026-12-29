/* ==========================================================================
   GILDSPINE — Stay Gold
   js/gild-tops.js  ·  Четыре главных рейтинга сайта

   index  → Топ #1 «Вход в мир: 3 главных трека для старта»
   music  → Топ #2 «Народный чарт треков»      (по голосам со страниц треков)
   book   → Топ #3 «Народный рейтинг глав»     (по голосам со страниц глав)
   donate → Топ #4 «Топ-10 Свидетелей и Меценатов GILDSPINE»
   Остальные страницы топов не показывают. Кнопка голоса есть только на track.html и chapter.html.
   Подключение (после js/data.js):  <script src="js/gild-tops.js" defer></script>
   ========================================================================== */

var GILD_TOPS_CONFIG = {
  storageKey: 'gildspine-tops-votes',
  siteUrl: '',                                   // адрес сайта для ссылок шеринга; пусто — адрес текущей страницы
  chartSize: 10,
  baseVotes: { tracks: {}, chapters: {} },       // стартовые очки: { tracks: { 'track-1': 12 }, chapters: { 'b1-ch1': 30 } }
  tracks: [],                                    // ручные записи, если трека нет в data.js: { id, titleRu, titleEn, cover }
  chapters: [],

  picks: [                                       // Топ #1: три трека автора
    { id: 'track-4', descRu: 'Самый свежий вход во вселенную.', descEn: 'The freshest way into the universe.' },
    { id: 'track-3', descRu: 'Здесь слышна тишина Бездны.', descEn: 'Here you can hear the silence of the Abyss.' },
    { id: 'track-2', descRu: 'Самый прямой разговор на языке баса.', descEn: 'The most direct conversation in the language of bass.' }
  ],

  patrons: [                                     // Топ #4: меценаты (isFree: true — место свободно)
    { name: '', statusRu: 'Хранитель Золотого Стержня', statusEn: 'Keeper of the Golden Rod', amount: '', isFree: true },
    { name: '', statusRu: 'Страж Бездны', statusEn: 'Guardian of the Abyss', amount: '', isFree: true },
    { name: '', statusRu: 'Свидетель Раскола', statusEn: 'Witness of the Rift', amount: '', isFree: true },
    { name: '', statusRu: 'Певчий Первой частоты', statusEn: 'Cantor of the First Frequency', amount: '', isFree: true },
    { name: '', statusRu: 'Эхо Ядра', statusEn: 'Echo of the Core', amount: '', isFree: true },
    { name: '', statusRu: 'Тень Кварталов', statusEn: 'Shadow of the Quarters', amount: '', isFree: true },
    { name: '', statusRu: 'Хранитель Бункера', statusEn: 'Keeper of the Bunker', amount: '', isFree: true },
    { name: '', statusRu: 'Странник Пустошей', statusEn: 'Wanderer of the Wastelands', amount: '', isFree: true },
    { name: '', statusRu: 'Слушатель Храма', statusEn: 'Listener of the Temple', amount: '', isFree: true },
    { name: '', statusRu: 'Золотая искра', statusEn: 'A Golden Spark', amount: '', isFree: true }
  ],

  tops: [
    { id: 'top1', n: 1, page: 'index', type: 'picks', kind: 'track',
      titleRu: 'Вход в мир: 3 главных трека для старта', titleEn: 'Entering the World: 3 Essential Tracks to Start With',
      subRu: 'С этих треков лучше всего начать знакомство со вселенной.', subEn: 'The best tracks to begin getting to know the universe.' },
    { id: 'top2', n: 2, page: 'music', type: 'chart', kind: 'track',
      titleRu: 'Народный чарт треков', titleEn: 'The People’s Track Chart',
      subRu: 'Места зависят от голосов слушателей.', subEn: 'The places depend on the listeners’ votes.' },
    { id: 'top3', n: 3, page: 'book', type: 'chart', kind: 'chapter',
      titleRu: 'Народный рейтинг глав', titleEn: 'The Readers’ Chapter Ranking',
      subRu: 'Места зависят от голосов читателей.', subEn: 'The places depend on the readers’ votes.' },
    { id: 'top4', n: 4, page: 'donate', type: 'patrons',
      titleRu: 'Топ-10 Свидетелей и Меценатов GILDSPINE', titleEn: 'Top 10 Witnesses and Patrons of GILDSPINE',
      subRu: 'Те, благодаря кому вселенная продолжает звучать.', subEn: 'Those thanks to whom the universe keeps sounding.' }
  ]
};

(function () {
  'use strict';
  if (window.GildspineTops) return;

  var doc = document;
  var html = doc.documentElement;
  var CFG = GILD_TOPS_CONFIG;
  var LANG_KEYS = ['gildspine-lang', 'gildspine_lang', 'lang'];

  var TXT = {
    ru: {
      top: 'ТОП', share: '✦ ПОДЕЛИТЬСЯ', shareTitle: 'ПОДЕЛИТЬСЯ ТОПОМ', close: 'Закрыть', download: 'СКАЧАТЬ КАРТОЧКУ ДЛЯ ПОСТА / СТОРИС',
      downloadFail: 'Не удалось сохранить картинку. Сделайте скриншот карточки.', sys: 'ПОДЕЛИТЬСЯ ЧЕРЕЗ ТЕЛЕФОН',
      drawing: 'Рисуем карточку…', poster: 'Карточка-постер топа', votes: 'голосов', open: 'ОТКРЫТЬ →', soon: 'СКОРО',
      empty: 'Пока здесь пусто.', free: 'СВОБОДНОЕ МЕСТО', seat: 'Ваше имя может быть здесь', shareText: 'ТОП #{n}: {title} — GILDSPINE',
      voteTrack: '✦ ОТДАТЬ ГОЛОС ЗА ТРЕК ({n})', votedTrack: '✓ ВАШ ГОЛОС ЗА ТРЕК ({n})',
      voteChapter: '✦ ОТДАТЬ ГОЛОС ЗА ГЛАВУ ({n})', votedChapter: '✓ ВАШ ГОЛОС ЗА ГЛАВУ ({n})'
    },
    en: {
      top: 'TOP', share: '✦ SHARE', shareTitle: 'SHARE THIS TOP', close: 'Close', download: 'DOWNLOAD THE CARD FOR A POST / STORY',
      downloadFail: 'Could not save the image. Take a screenshot of the card.', sys: 'SHARE VIA PHONE',
      drawing: 'Drawing the card…', poster: 'Poster card of the top', votes: 'votes', open: 'OPEN →', soon: 'SOON',
      empty: 'Nothing here yet.', free: 'OPEN SEAT', seat: 'Your name could be here', shareText: 'TOP #{n}: {title} — GILDSPINE',
      voteTrack: '✦ VOTE FOR THIS TRACK ({n})', votedTrack: '✓ YOUR VOTE FOR THIS TRACK ({n})',
      voteChapter: '✦ VOTE FOR THIS CHAPTER ({n})', votedChapter: '✓ YOUR VOTE FOR THIS CHAPTER ({n})'
    }
  };

  function lang() {
    for (var i = 0; i < LANG_KEYS.length; i++) {
      try { var v = window.localStorage.getItem(LANG_KEYS[i]); if (v === 'ru' || v === 'en') return v; } catch (e) { /* без storage */ }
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
  function h(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function pageKey() {
    var f = (location.pathname.split('/').pop() || 'index.html').toLowerCase().replace(/\.html?$/, '');
    return f || 'index';
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var ta = h('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      doc.body.appendChild(ta);
      ta.select();
      var done = false;
      try { done = doc.execCommand('copy'); } catch (e) { done = false; }
      doc.body.removeChild(ta);
      if (done) ok(); else fail(new Error('copy'));
    });
  }

  /* ---------- данные: треки и главы из js/data.js + ручные записи ---------- */
  function sources() { return [window.GILDSPINE_DATA, window.GildspineData].filter(Boolean); }

  function trData(v) {
    var s = sources();
    for (var i = 0; i < s.length; i++) {
      if (typeof s[i].tr === 'function') { try { var r = s[i].tr(v); if (r) return String(r); } catch (e) { /* дальше */ } }
    }
    if (typeof v === 'string') return v;
    return v && typeof v === 'object' ? String(v[lang()] || v.ru || v.en || '') : '';
  }

  function rawList(kind) {
    var out = [];
    var seen = {};
    function add(x) { if (x && x.id !== undefined && !seen[x.id]) { seen[x.id] = 1; out.push(x); } }
    sources().forEach(function (s) {
      var l = kind === 'track' ? (s.tracks || s.TRACKS) : (s.chapters || s.CHAPTERS);
      if (Array.isArray(l)) l.forEach(add);
    });
    var g = kind === 'track' ? window.TRACKS : window.CHAPTERS;
    if (Array.isArray(g)) g.forEach(add);
    (kind === 'track' ? CFG.tracks : CFG.chapters).forEach(add);
    return out;
  }
  function findRaw(kind, id) {
    var l = rawList(kind);
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i];
    return null;
  }
  function readable(r) { return !(r.status === 'soon' || r.status === 'locked' || r.status === 'draft' || r.available === false || r.readable === false); }

  function coverOf(x) {
    var c = x.cover || x.image || x.artwork || x.coverUrl || (x.covers && (x.covers.small || x.covers.main)) || (x.media && (x.media.cover || x.media.image)) || '';
    if (c && typeof c === 'object') c = c.src || c.url || '';
    return typeof c === 'string' ? c : '';
  }
  function entity(kind, raw) {
    var id = String(raw.id);
    var name = (raw.titleRu || raw.titleEn) ? pick(raw, 'titleRu', 'titleEn') : (trData(raw.title) || raw.name || id);
    return {
      kind: kind, id: id, raw: raw, name: name, cover: coverOf(raw), soon: kind === 'chapter' && !readable(raw),
      url: raw.pageUrl || ((kind === 'track' ? 'track.html?id=' : 'chapter.html?id=') + encodeURIComponent(id))
    };
  }

  /* ---------- голоса ---------- */
  var store = { mine: {} };
  function loadStore() {
    try { var v = JSON.parse(window.localStorage.getItem(CFG.storageKey) || 'null'); if (v && typeof v.mine === 'object') store = v; } catch (e) { /* пусто */ }
    if (!store.mine) store.mine = {};
  }
  function saveStore() { try { window.localStorage.setItem(CFG.storageKey, JSON.stringify(store)); } catch (e) { /* без сохранения */ } }
  function mk(kind, id) { return kind + ':' + id; }
  function baseOf(kind, id, raw) {
    var g = CFG.baseVotes[kind === 'track' ? 'tracks' : 'chapters'];
    if (g && typeof g[id] === 'number') return g[id];
    var v = raw ? parseInt(raw.votes, 10) : NaN;
    return isFinite(v) ? v : 0;
  }
  function totalOf(kind, id, raw) { return baseOf(kind, id, raw) + (store.mine[mk(kind, id)] ? 1 : 0); }

  /* ---------- строки топов ---------- */
  function rowOf(e, extra) {
    var r = { id: e.id, name: e.name, cover: e.cover, hasCover: e.kind === 'track', url: e.url, soon: e.soon, votes: totalOf(e.kind, e.id, e.raw) };
    return Object.assign(r, extra || {});
  }

  function rowsOf(top) {
    if (top.type === 'picks') {
      return CFG.picks.map(function (p) {
        var raw = findRaw(top.kind, p.id) || { id: p.id, titleRu: p.id, titleEn: p.id };
        return rowOf(entity(top.kind, raw), { desc: pick(p, 'descRu', 'descEn'), noVotes: true });
      });
    }
    if (top.type === 'chart') {
      var list = rawList(top.kind).filter(function (r) { return top.kind === 'track' || readable(r); }).map(function (r, i) {
        var e = entity(top.kind, r);
        e.idx = i;
        e.base = baseOf(top.kind, e.id, r);
        e.votes = totalOf(top.kind, e.id, r);
        return e;
      });
      list.sort(function (a, b) { return b.votes - a.votes || b.base - a.base || a.idx - b.idx; });
      return list.slice(0, CFG.chartSize || 10).map(function (e) { return rowOf(e); });
    }
    return CFG.patrons.slice(0, 10).map(function (p) {
      return { name: p.isFree || !p.name ? t('free') : p.name, status: pick(p, 'statusRu', 'statusEn'), amount: p.isFree ? t('seat') : (p.amount || ''), free: !!(p.isFree || !p.name) };
    });
  }

  /* ---------- стили ---------- */
  var CSS = [
    ".gt-wrap,.gt-wrap *,.gt-vote,.gt-vote *,.gt-sh,.gt-sh *{font-family:'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace!important}",
    '.gt-wrap{display:block;width:100%;padding:clamp(1.6rem,4vw,3rem) 0;color:#d9cfa8}',
    '.gt-wrap *,.gt-vote *,.gt-sh *{box-sizing:border-box}',
    '.gt-in{width:100%;max-width:1180px;margin:0 auto;padding:0 clamp(.9rem,3vw,1.6rem)}',
    '.gt-top{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:.8rem 1.2rem;margin:0 0 1.4rem}',
    '.gt-tt{min-width:0;flex:1 1 320px}',
    '.gt-no{display:inline-block;margin:0 0 .6rem;padding:.2rem .7rem;font-size:.62rem;font-weight:800;letter-spacing:.24em;color:#0a0a0f;border-radius:2px;background:linear-gradient(135deg,#fff6d6,#ffd700 55%,#c9a227)}',
    ".gt-wrap .gt-hd{margin:0!important;font-family:'Cinzel','Cormorant SC',Georgia,serif!important;font-size:clamp(1.2rem,1rem + 1.2vw,1.8rem)!important;font-weight:700!important;letter-spacing:.08em!important;line-height:1.3!important;color:#f1ece0!important;overflow-wrap:anywhere}",
    '.gt-wrap .gt-hd::after{content:"";display:block;width:56px;height:2px;margin-top:.7rem;background:linear-gradient(90deg,#c9a227,transparent)}',
    '.gt-wrap .gt-sub{margin:.8rem 0 0!important;max-width:64ch!important;font-size:.8rem;line-height:1.65;color:#a09eae}',
    'html body .gt-wrap button.gt-shb{flex:0 0 auto;min-height:42px;padding:0 1.1rem;font-size:.7rem;font-weight:800;letter-spacing:.1em;cursor:pointer;color:#c9a227!important;',
    'background:rgba(10,10,15,.9)!important;border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;box-shadow:none!important;transition:border-color .25s,color .25s}',
    'html body .gt-wrap button.gt-shb:hover{border-color:#ffd700!important;color:#fff!important}',

    '.gt-ol{display:grid;gap:.7rem;margin:0;padding:0;list-style:none}',
    '.gt-r{display:flex;align-items:center;gap:1rem;padding:.8rem 1rem;min-width:0;background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.3)!important;border-radius:6px!important;box-shadow:none!important;transition:border-color .25s}',
    '@media (hover:hover){.gt-r:hover{border-color:rgba(201,162,39,.75)!important}}',
    '.gt-r.is-1{border-color:rgba(255,215,0,.65)!important;background:linear-gradient(90deg,rgba(255,215,0,.09),rgba(15,15,22,.85) 45%)!important}',
    '.gt-r.is-2{border-color:rgba(216,211,196,.5)!important}.gt-r.is-3{border-color:rgba(184,115,51,.55)!important}',
    '.gt-rk{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:.25rem;min-width:3.2rem;font-size:1.25rem;font-weight:800;line-height:1;color:#c9a227}',
    '.is-1 .gt-rk{color:#ffd700}.is-2 .gt-rk{color:#d8d3c4}.is-3 .gt-rk{color:#b87333}',
    '.gt-mk{display:block;width:20px;height:20px;line-height:0}.gt-mk svg{display:block;width:100%;height:100%}',
    '.gt-cv{flex:0 0 52px;position:relative;display:block;width:52px;height:52px;overflow:hidden;border:1px solid rgba(201,162,39,.45);border-radius:3px;background:#12100a;line-height:0}',
    '.gt-cv svg,.gt-cv img{display:block;width:100%;height:100%;object-fit:cover}',
    '.gt-bd{flex:1 1 auto;min-width:0}',
    '.gt-nm{display:block;margin:0;font-size:.92rem;font-weight:700;letter-spacing:.03em;line-height:1.35;color:#f1e6bb!important;overflow-wrap:anywhere;text-decoration:none}',
    'a.gt-nm:hover{color:#ffd700!important}',
    '.gt-sb{display:block;margin:.3rem 0 0;font-size:.74rem;line-height:1.6;color:#8d8670}',
    '.gt-tg{display:inline-block;margin:0 0 .3rem;padding:.1rem .5rem;font-size:.54rem;font-weight:800;letter-spacing:.16em;color:#c9a227;border:1px solid rgba(201,162,39,.5);border-radius:2px}',
    '.gt-ct{flex:0 0 auto;min-width:4.4rem;text-align:right;font-size:1.1rem;font-weight:800;color:#ffd700;font-variant-numeric:tabular-nums}',
    '.gt-ct small{display:block;font-size:.54rem;font-weight:500;letter-spacing:.14em;color:#8d8670}',
    'html body .gt-wrap a.gt-go{flex:0 0 auto;display:inline-flex;align-items:center;min-height:42px;padding:0 .9rem;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-decoration:none;color:#c9a227!important;border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;background:rgba(10,10,15,.9)!important}',
    'html body .gt-wrap a.gt-go:hover{border-color:#ffd700!important;color:#fff!important}',
    '.gt-wrap a:focus-visible,.gt-wrap button:focus-visible,.gt-sh button:focus-visible,.gt-sh a:focus-visible,.gt-vote button:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',
    '.gt-empty{margin:0;font-size:.84rem;color:#8d8670}',

    '.gt-pod{display:grid;gap:.9rem;grid-template-columns:1fr;margin-bottom:.9rem}',
    '@media (min-width:760px){.gt-pod{grid-template-columns:1fr 1.15fr 1fr;align-items:end}.gt-pod .p2{order:1}.gt-pod .p1{order:2;padding-top:2.2rem;padding-bottom:2.2rem}.gt-pod .p3{order:3}}',
    '.gt-ps{display:flex;flex-direction:column;align-items:center;gap:.5rem;padding:1.4rem 1rem;text-align:center;min-width:0;background:rgba(15,15,22,.85)!important;border:1px solid rgba(201,162,39,.35)!important;border-radius:6px!important}',
    '.gt-ps.p1{border-color:rgba(255,215,0,.7)!important;background:linear-gradient(180deg,rgba(255,215,0,.1),rgba(15,15,22,.85) 60%)!important}',
    '.gt-ps.p2{border-color:rgba(216,211,196,.55)!important}.gt-ps.p3{border-color:rgba(184,115,51,.6)!important}',
    '.gt-ps .gt-mk{width:30px;height:30px}.gt-ps .gt-rk{min-width:0;font-size:1.6rem}',
    '.gt-ps.p1 .gt-rk{color:#ffd700}.gt-ps.p2 .gt-rk{color:#d8d3c4}.gt-ps.p3 .gt-rk{color:#b87333}',
    '.gt-pn{margin:0;font-size:1rem;font-weight:800;letter-spacing:.05em;color:#f1e6bb;overflow-wrap:anywhere}',
    '.gt-pst{margin:0;font-size:.66rem;font-weight:700;letter-spacing:.14em;color:#c9a227}',
    '.gt-pa{margin:0;font-size:.74rem;color:#a09eae}',
    '.gt-fr{opacity:.7}.gt-fr .gt-pn,.gt-fr .gt-nm{color:#8d8670!important;font-weight:600}',
    '@media (max-width:640px){.gt-r{gap:.7rem}.gt-rk{min-width:2.6rem;font-size:1.1rem}.gt-ct{min-width:3.4rem}html body .gt-wrap a.gt-go{display:none}}',

    '.gt-vote{display:block;margin:1.2rem 0}',
    'html body .gt-vote button.gv-btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;max-width:100%;padding:.6rem 1.3rem;font-size:.78rem;font-weight:800;letter-spacing:.08em;line-height:1.3;text-align:center;cursor:pointer;',
    'color:#0a0a0f!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important;border:1px solid #fff0b8!important;border-radius:3px!important;box-shadow:none!important;text-transform:none!important;transition:transform .2s,box-shadow .3s}',
    '@media (hover:hover){html body .gt-vote button.gv-btn:hover{transform:translateY(-2px);box-shadow:0 0 22px rgba(201,162,39,.5)!important}}',
    'html body .gt-vote button.gv-btn.is-on{color:#ffd700!important;background:rgba(10,10,15,.92)!important;border-color:#ffd700!important}',

    'html.gt-lock,html.gt-lock body{overflow:hidden}',
    '.gt-sh{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100062;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,5,10,.94);opacity:0;visibility:hidden;transition:opacity .28s,visibility 0s linear .28s}',
    '.gt-sh.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.gt-sw{display:flex;flex-direction:column;width:560px;max-width:calc(100vw - 24px);max-height:100%;overflow:hidden;border-radius:6px;color:#d9cfa8;background:#0d0c13!important;border:1px solid rgba(201,162,39,.65)!important;box-shadow:0 20px 56px rgba(0,0,0,.7)!important;transform:translate3d(0,14px,0) scale(.97);transition:transform .32s cubic-bezier(.22,1,.36,1)}',
    '.gt-sh.is-open .gt-sw{transform:none}',
    '.gt-sh-h{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.9rem 1rem;border-bottom:1px solid rgba(201,162,39,.3)}',
    '.gt-sh-h h2{margin:0;font-size:.84rem;font-weight:800;letter-spacing:.18em;color:#ffd700}',
    'html body .gt-sh button.gt-x{display:grid;place-items:center;width:40px;height:40px;padding:0;font-size:1.3rem;line-height:1;color:#c9a227!important;cursor:pointer;background:rgba(10,10,15,.85)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important}',
    '.gt-sb-body{flex:1 1 auto;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:1rem;display:flex;flex-direction:column;align-items:center;gap:1rem}',
    '.gt-pv{position:relative;display:grid;place-items:center;width:100%}',
    '.gt-pv canvas{display:block;width:auto;max-width:100%;height:auto;max-height:min(58vh,560px);aspect-ratio:4/5;border:1px solid rgba(201,162,39,.5);border-radius:3px;background:#0a0a0f}',
    '.gt-wait{position:absolute;font-size:.72rem;letter-spacing:.12em;color:#c9a227}',
    '.gt-acts{display:grid;gap:.6rem;width:100%}',
    '.gt-soc{display:grid;gap:.5rem;grid-template-columns:repeat(3,minmax(0,1fr))}',
    'html body .gt-sh .gt-b{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.5rem .9rem;font-size:.7rem;font-weight:800;letter-spacing:.08em;line-height:1.3;text-align:center;text-decoration:none;cursor:pointer;',
    'color:#c9a227!important;background:rgba(10,10,15,.9)!important;border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;box-shadow:none!important;transition:border-color .25s,color .25s}',
    'html body .gt-sh .gt-b:hover{border-color:#ffd700!important;color:#fff!important}',
    'html body .gt-sh .gt-b.gt-main{color:#0a0a0f!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important;border-color:#fff0b8!important}',
    '.gt-toast{margin:0;min-height:1em;font-size:.68rem;text-align:center;color:#e6c457}',
    '@media (prefers-reduced-motion:reduce){.gt-r,.gt-sh,.gt-sw{transition-duration:.01ms!important}}',
    '@media print{.gt-wrap,.gt-vote,.gt-sh{display:none!important}}'
  ].join('');

  /* ---------- герб GILDSPINE: запасная обложка ---------- */
  var SIGIL = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="64" height="64" fill="#12100a"/>' +
    '<rect x="1.5" y="1.5" width="61" height="61" fill="none" stroke="#c9a227" stroke-opacity=".45"/><g fill="none" stroke="#c9a227" stroke-width="1.6">' +
    '<path d="M32 7 L53 32 L32 57 L11 32Z"/><path d="M32 18 L43 32 L32 46 L21 32Z" opacity=".85"/><path d="M32 7V57M11 32H53" opacity=".4"/></g><circle cx="32" cy="32" r="2.4" fill="#ffd700"/></svg>';
  var CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l1-11-5 4-5-7-5 7-5-4z" fill="currentColor"/><rect x="4" y="19.5" width="16" height="2" rx="1" fill="currentColor"/></svg>';
  var GEM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 10-8 10-8-10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 7l4 5-4 5-4-5z" fill="currentColor"/></svg>';

  function coverNode(src) {
    var box = h('span', 'gt-cv');
    box.innerHTML = SIGIL;                                          // константная разметка
    if (src) {
      var img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.loading = 'lazy';
      img.onload = function () { box.textContent = ''; box.appendChild(img); };
      img.src = src;                                                // при ошибке остаётся герб
    }
    return box;
  }

  function rankNode(rank) {
    var box = h('div', 'gt-rk');
    if (rank <= 3) {
      var m = h('span', 'gt-mk');
      m.setAttribute('aria-hidden', 'true');
      m.innerHTML = rank === 1 ? CROWN : GEM;
      box.appendChild(m);
    }
    box.appendChild(h('span', null, '#' + pad(rank)));
    return box;
  }

  /* ---------- отрисовка топов ---------- */
  function rowNode(rank, r) {
    var li = h('li', 'gt-r' + (rank <= 3 ? ' is-' + rank : ''));
    li.appendChild(rankNode(rank));
    if (r.hasCover) li.appendChild(coverNode(r.cover));
    var body = h('div', 'gt-bd');
    if (r.soon) body.appendChild(h('span', 'gt-tg', t('soon')));
    var linked = r.url && !r.soon;
    var nm = h(linked ? 'a' : 'span', 'gt-nm', r.name);
    if (linked) nm.href = r.url;
    body.appendChild(nm);
    if (r.desc) body.appendChild(h('span', 'gt-sb', r.desc));
    li.appendChild(body);
    if (!r.noVotes) {
      var ct = h('div', 'gt-ct');
      ct.appendChild(h('span', null, String(r.votes)));
      ct.appendChild(h('small', null, t('votes')));
      li.appendChild(ct);
    }
    if (linked) {
      var go = h('a', 'gt-go', t('open'));
      go.href = r.url;
      li.appendChild(go);
    }
    return li;
  }

  function patronsNode(rows) {
    var wrap = h('div');
    var pod = h('div', 'gt-pod');
    rows.slice(0, 3).forEach(function (p, i) {
      var n = h('div', 'gt-ps p' + (i + 1) + (p.free ? ' gt-fr' : ''));
      n.appendChild(rankNode(i + 1));
      n.appendChild(h('p', 'gt-pn', p.name));
      n.appendChild(h('p', 'gt-pst', p.status));
      n.appendChild(h('p', 'gt-pa', p.amount));
      pod.appendChild(n);
    });
    wrap.appendChild(pod);
    if (rows.length > 3) {
      var ol = h('ol', 'gt-ol');
      rows.slice(3).forEach(function (p, i) {
        var li = h('li', 'gt-r' + (p.free ? ' gt-fr' : ''));
        li.appendChild(rankNode(i + 4));
        var b = h('div', 'gt-bd');
        b.appendChild(h('span', 'gt-nm', p.name));
        b.appendChild(h('span', 'gt-sb', p.status + (p.amount ? ', ' + p.amount : '')));
        li.appendChild(b);
        ol.appendChild(li);
      });
      wrap.appendChild(ol);
    }
    return wrap;
  }

  function topNode(top) {
    var sec = h('section', 'gt-sec');
    sec.id = 'gt-' + top.id;
    var head = h('header', 'gt-top');
    var left = h('div', 'gt-tt');
    left.appendChild(h('span', 'gt-no', t('top') + ' #' + top.n));
    left.appendChild(h('h2', 'gt-hd', pick(top, 'titleRu', 'titleEn')));
    var sub = pick(top, 'subRu', 'subEn');
    if (sub) left.appendChild(h('p', 'gt-sub', sub));
    head.appendChild(left);
    var sh = h('button', 'gt-shb', t('share'));
    sh.type = 'button';
    sh.addEventListener('click', function () { openShare(top); });
    head.appendChild(sh);
    sec.appendChild(head);

    var rows = rowsOf(top);
    if (top.type === 'patrons') sec.appendChild(patronsNode(rows));
    else if (!rows.length) sec.appendChild(h('p', 'gt-empty', t('empty')));
    else {
      var ol = h('ol', 'gt-ol');
      rows.forEach(function (r, i) { ol.appendChild(rowNode(i + 1, r)); });
      sec.appendChild(ol);
    }
    return sec;
  }

  var root = null;
  var started = false;

  function render() {
    if (!root) return;
    root.textContent = '';
    var key = pageKey();
    var tops = CFG.tops.filter(function (tp) { return tp.page === key; });
    if (!tops.length) return;
    var wrap = h('div', 'gt-wrap');
    var inner = h('div', 'gt-in');
    tops.forEach(function (tp) { inner.appendChild(topNode(tp)); });
    wrap.appendChild(inner);
    root.appendChild(wrap);
  }

  /* ---------- кнопка голоса на track.html и chapter.html ---------- */
  var voteBox = null;

  function idFromUrl(kind) {
    try {
      var q = new URLSearchParams(location.search);
      var keys = kind === 'track' ? ['id', 'track'] : ['id', 'chapter', 'ch'];
      for (var i = 0; i < keys.length; i++) { var v = q.get(keys[i]); if (v) return v; }
    } catch (e) { /* дальше */ }
    return '';
  }

  function idFromTitle(kind) {
    var el = doc.querySelector('main h1, h1');
    var text = el ? (el.textContent || '').trim().toLowerCase() : '';
    if (!text) return '';
    var list = rawList(kind);
    for (var i = 0; i < list.length; i++) {
      var c = entity(kind, list[i]).name.trim().toLowerCase();
      if (c && text.indexOf(c) !== -1) return String(list[i].id);
    }
    return '';
  }

  function buildVote(kind, id) {
    var raw = findRaw(kind, id);
    var box = h('div', 'gt-vote');
    var btn = h('button', 'gv-btn');
    btn.type = 'button';
    box.paint = function () {
      var mine = !!store.mine[mk(kind, id)];
      btn.classList.toggle('is-on', mine);
      btn.setAttribute('aria-pressed', mine ? 'true' : 'false');
      btn.textContent = t((mine ? 'voted' : 'vote') + (kind === 'track' ? 'Track' : 'Chapter'), { n: totalOf(kind, id, raw) });
    };
    btn.addEventListener('click', function () {
      var k = mk(kind, id);
      if (store.mine[k]) delete store.mine[k]; else store.mine[k] = 1;
      saveStore();
      box.paint();
    });
    box.appendChild(btn);
    box.paint();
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
        var host = doc.getElementById('gild-vote-root');
        if (host) host.appendChild(voteBox);
        else if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(voteBox, anchor.nextSibling);
        else (doc.querySelector('main') || doc.body).insertBefore(voteBox, (doc.querySelector('main') || doc.body).firstChild);
      } else if (tries > 40) window.clearInterval(timer);
    }, 250);
  }

  /* ---------- шеринг: постер 800×1000 ---------- */
  var SERIF = '"Cinzel","Cormorant Garamond",Georgia,serif';
  var MONO = '"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
  var ui = {};
  var cur = null;
  var lastFocus = null;

  function baseUrl() {
    var file = location.pathname.split('/').pop() || 'index.html';
    return CFG.siteUrl ? String(CFG.siteUrl).replace(/\/+$/, '') + '/' + file : location.href.split('#')[0];
  }

  function shareModel(top) {
    var all = rowsOf(top);
    var rows = all.slice(0, 3).map(function (r) {
      return { name: r.name, right: top.type === 'chart' ? r.votes + ' ' + t('votes') : '', sub: r.status || '' };
    });
    var title = pick(top, 'titleRu', 'titleEn');
    return {
      top: top, n: top.n, title: title, rows: rows, cover: all[0] && all[0].cover ? all[0].cover : '', url: baseUrl() + '#gt-' + top.id,
      text: t('shareText', { n: top.n, title: title }) + '\n' + rows.map(function (r, i) { return (i + 1) + '. ' + r.name; }).join('\n')
    };
  }

  function loadImg(src) {
    return new Promise(function (resolve) {
      if (!src) { resolve(null); return; }
      var img = new Image();
      try {
        var a = h('a');
        a.href = src;
        if (a.origin && a.origin !== location.origin && /^https?:/i.test(a.href)) img.crossOrigin = 'anonymous';
      } catch (e) { /* без crossOrigin */ }
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function fit(c, text, maxW) {
    var s = String(text);
    if (c.measureText(s).width <= maxW) return s;
    while (s.length > 1 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  function wrap(c, text, maxW, maxLines) {
    var words = String(text).split(/\s+/);
    var lines = [];
    var line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (c.measureText(test).width <= maxW || !line) line = test; else { lines.push(line); line = w; }
    });
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = fit(c, lines[maxLines - 1] + '…', maxW); }
    return lines;
  }

  function drawSigil(c, x, y, s) {
    var k = s / 64;
    c.save();
    c.fillStyle = '#12100a';
    c.fillRect(x, y, s, s);
    c.strokeStyle = '#c9a227';
    c.lineWidth = Math.max(1.5, 1.6 * k);
    [[[32, 7], [53, 32], [32, 57], [11, 32]], [[32, 18], [43, 32], [32, 46], [21, 32]]].forEach(function (pts) {
      c.beginPath();
      pts.forEach(function (p, i) { if (i) c.lineTo(x + p[0] * k, y + p[1] * k); else c.moveTo(x + p[0] * k, y + p[1] * k); });
      c.closePath();
      c.stroke();
    });
    c.fillStyle = '#ffd700';
    c.beginPath();
    c.arc(x + 32 * k, y + 32 * k, 2.6 * k, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawPoster(canvas, m, img) {
    var W = 800;
    var H = 1000;
    var i;
    canvas.width = W;
    canvas.height = H;
    var c = canvas.getContext('2d');
    c.fillStyle = '#0a0a0f';
    c.fillRect(0, 0, W, H);
    var g1 = c.createRadialGradient(W / 2, 0, 0, W / 2, 0, 620);
    g1.addColorStop(0, 'rgba(201,162,39,.22)');
    g1.addColorStop(1, 'rgba(201,162,39,0)');
    c.fillStyle = g1;
    c.fillRect(0, 0, W, H);
    var g2 = c.createRadialGradient(W, H, 0, W, H, 640);
    g2.addColorStop(0, 'rgba(139,0,0,.38)');
    g2.addColorStop(1, 'rgba(139,0,0,0)');
    c.fillStyle = g2;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#c9a227';
    c.lineWidth = 2;
    c.strokeRect(24, 24, W - 48, H - 48);
    c.strokeStyle = 'rgba(201,162,39,.4)';
    c.lineWidth = 1;
    c.strokeRect(36, 36, W - 72, H - 72);

    c.textAlign = 'center';
    c.fillStyle = '#f1e6bb';
    c.font = '700 46px ' + SERIF;
    c.fillText('GILDSPINE', W / 2, 112);
    c.fillStyle = '#c9a227';
    c.font = '500 16px ' + MONO;
    c.fillText('S T A Y   G O L D', W / 2, 142);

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

    c.fillStyle = '#f1ece0';
    c.font = '700 38px ' + SERIF;
    var lines = wrap(c, m.title, 640, 3);
    for (i = 0; i < lines.length; i++) c.fillText(lines[i], W / 2, 262 + i * 46);

    var size = 250;
    var cx = (W - size) / 2;
    var cy = Math.min(262 + lines.length * 46 + 4, 690 - size);
    if (img) {
      var s = Math.min(img.width, img.height);
      c.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, cx, cy, size, size);
    } else drawSigil(c, cx, cy, size);
    c.strokeStyle = '#ffd700';
    c.lineWidth = 3;
    c.strokeRect(cx - 5, cy - 5, size + 10, size + 10);

    for (i = 0; i < m.rows.length; i++) {
      var r = m.rows[i];
      var y = 716 + i * 68;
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
      c.fillText(fit(c, r.name, r.right ? 400 : 560), 176, y - 4);
      if (r.sub) { c.fillStyle = '#8d8670'; c.font = '500 15px ' + MONO; c.fillText(fit(c, r.sub, 520), 176, y + 18); }
      if (r.right) { c.textAlign = 'right'; c.fillStyle = '#ffd700'; c.font = '800 22px ' + MONO; c.fillText(r.right, W - 72, y - 2); }
    }
    c.textAlign = 'center';
    c.fillStyle = '#8d8670';
    c.font = '500 16px ' + MONO;
    var host = 'gildspine';
    try { host = new URL(m.url).host || host; } catch (e) { /* адрес по умолчанию */ }
    c.fillText(host, W / 2, 950);
  }

  function toast(msg) { if (ui.toast) ui.toast.textContent = msg; }

  function download() {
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
    } catch (e) { toast(t('downloadFail')); }
  }

  function systemShare() {
    var data = { title: cur.title, text: cur.text, url: cur.url };
    try {
      ui.cv.toBlob(function (blob) {
        if (blob && window.File && navigator.canShare) {
          var f = new File([blob], 'gildspine-top-' + cur.n + '.png', { type: 'image/png' });
          if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: cur.title, text: cur.text + '\n' + cur.url }).catch(function () { /* закрыли */ }); return; }
        }
        navigator.share(data).catch(function () { /* закрыли */ });
      }, 'image/png');
    } catch (e) { navigator.share(data).catch(function () { /* закрыли */ }); }
  }

  function fillShare() {
    ui.win.setAttribute('aria-label', t('shareTitle'));
    ui.title.textContent = t('shareTitle') + ' #' + cur.n;
    ui.x.setAttribute('aria-label', t('close'));
    ui.cv.setAttribute('role', 'img');
    ui.cv.setAttribute('aria-label', t('poster'));
    ui.toast.textContent = '';
    ui.acts.textContent = '';
    var dl = h('button', 'gt-b gt-main', t('download'));
    dl.type = 'button';
    dl.addEventListener('click', download);
    ui.acts.appendChild(dl);
    var u = encodeURIComponent(cur.url);
    var soc = h('div', 'gt-soc');
    [['Telegram', 'https://t.me/share/url?url=' + u + '&text=' + encodeURIComponent(cur.text)],
      ['VK', 'https://vk.com/share.php?url=' + u + '&title=' + encodeURIComponent(cur.text)],
      ['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(cur.text + '\n' + cur.url)]].forEach(function (s) {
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
  }

  function paintPoster() {
    ui.wait.textContent = t('drawing');
    var token = {};
    ui.token = token;
    var fonts = doc.fonts && doc.fonts.load ? Promise.race([Promise.all([doc.fonts.load('700 28px "JetBrains Mono"'), doc.fonts.load('700 40px "Cinzel"')]).catch(function () { /* системный шрифт */ }), new Promise(function (r) { window.setTimeout(r, 1200); })]) : Promise.resolve();
    Promise.all([fonts, loadImg(cur.cover)]).then(function (r) {
      if (ui.token !== token || !cur) return;
      drawPoster(ui.cv, cur, r[1]);
      ui.wait.textContent = '';
    });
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
      if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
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

  /* ---------- запуск ---------- */
  function init() {
    if (started) return;
    var key = pageKey();
    var hasTops = CFG.tops.some(function (tp) { return tp.page === key; });
    var votePage = key === 'track' || key === 'chapter';
    if (!hasTops && !votePage) return;                              // на остальных страницах топов нет
    started = true;
    loadStore();
    var s = h('style');
    s.id = 'gt-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
    if (votePage) { mountVote(key); return; }
    root = doc.getElementById('gild-tops-root');
    if (!root) {
      root = h('div');
      root.id = 'gild-tops-root';
      var footer = doc.querySelector('.site-footer, footer');
      if (footer && footer.parentNode) footer.parentNode.insertBefore(root, footer);
      else (doc.querySelector('main') || doc.body).appendChild(root);
    }
    render();
    var target = (location.hash || '').indexOf('#gt-') === 0 ? doc.getElementById(location.hash.slice(1)) : null;
    if (target) window.setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 200);
  }

  function onLang() {
    if (!started) return;
    if (voteBox && voteBox.paint) voteBox.paint();
    if (root) render();
    if (cur && ui.modal && ui.modal.classList.contains('is-open')) { cur = shareModel(cur.top); fillShare(); paintPoster(); }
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
    version: '3.0.0',
    resetVotes: function () { store = { mine: {} }; saveStore(); if (voteBox && voteBox.paint) voteBox.paint(); if (root) render(); }
  };
})();
