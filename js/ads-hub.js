/* ==========================================================================
   GILDSPINE — Stay Gold
   js/ads-hub.js  ·  «БИРЖА КОНТРАКТОВ» — рекламный и партнёрский хаб

   Рендерится в <div id="ads-hub-root"></div> (partners.html):
     • переключатель рынка: РОССИЯ (РФ / RUB) и ВЕСЬ МИР (WORLD / USD);
     • витрина активных контрактов: VIP-баннер, карточки, строки;
       в РФ у каждой рекламы видны «Реклама», erid и рекламодатель, в мире — только «AD»;
     • тарифы и форматы с ценами (₽ или $) на 7 / 14 / 30 дней;
     • подробный бриф и калькулятор заявки; в РФ — блок маркировки erid / ИНН;
     • окно с готовым брифом: отправка в Telegram, на Email или копирование;
     • юридический дисклеймер (РФ — ФЗ-38 «О рекламе», мир — стандартный отказ от ответственности).
   Язык RU / EN — из localStorage («gildspine-lang» / «gildspine_lang» / «lang»).

   Подключение:  <script src="js/ads-hub.js"></script>
   ========================================================================== */

/* ==========================================================================
   ★★★ НАСТРОЙКИ: ADS_HUB_CONFIG — МЕНЯЙТЕ ЗДЕСЬ ★★★
   ========================================================================== */
var ADS_HUB_CONFIG = {

  // Куда уходят заявки
  contactTelegram: 'ваш_ник_без_собачки',     // ник в Telegram БЕЗ символа @
  contactEmail: 'ваша_почта@example.com',     // почта для заявок

  // Сроки размещения (дни). Цены в tariffs ниже должны быть заданы для каждого срока.
  terms: [7, 14, 30],

  /* ТАРИФЫ. Цены: ru — в рублях (RUB), world — в долларах (USD).
     id: 'vip' | 'card' | 'line' (менять нельзя — по ним скрипт различает формат). */
  tariffs: [
    {
      id: 'vip',
      nameRu: 'ВЕРХНИЙ УРОВЕНЬ', nameEn: 'TOP TIER',
      formatRu: 'VIP-баннер', formatEn: 'VIP banner',
      descRu: 'Крупная карточка с обложкой 16:9 в самом верху витрины: заголовок, описание и кнопка. Максимум внимания.',
      descEn: 'A large card with a 16:9 cover at the very top of the showcase: title, description and a button. Maximum attention.',
      prices: {
        ru: { 7: 15000, 14: 27000, 30: 50000 },
        world: { 7: 150, 14: 270, 30: 500 }
      }
    },
    {
      id: 'card',
      nameRu: 'СИГНАЛ КВАРТАЛОВ', nameEn: 'SIGNAL OF THE QUARTERS',
      formatRu: 'Карточка', formatEn: 'Card',
      descRu: 'Стандартная карточка в сетке партнёров: обложка, короткий текст и ссылка.',
      descEn: 'A standard card in the partner grid: a cover, a short text and a link.',
      prices: {
        ru: { 7: 6000, 14: 11000, 30: 20000 },
        world: { 7: 60, 14: 110, 30: 200 }
      }
    },
    {
      id: 'line',
      nameRu: 'ИМПУЛЬС ЭФИРА', nameEn: 'PULSE OF THE AIR',
      formatRu: 'Строка', formatEn: 'Line',
      descRu: 'Текстовый анонс с золотой меткой — быстрый и недорогой способ напомнить о себе.',
      descEn: 'A text announcement with a golden tag — a quick and affordable way to make yourself known.',
      prices: {
        ru: { 7: 2500, 14: 4500, 30: 8000 },
        world: { 7: 25, 14: 45, 30: 80 }
      }
    }
  ],

  /* АКТИВНЫЕ РЕКЛАМЫ.
     slot: 'vip' | 'card' | 'line'; isFree: true — показывается «СВОБОДНЫЙ СЛОТ / AVAILABLE SLOT».
     Чтобы занять слот: поставьте isFree: false и заполните поля.
       РФ (ru): title, desc, image, url, erid, advertiser (ИНН / наименование рекламодателя по закону РФ).
       Мир (world): title, desc, image, url (БЕЗ erid и ИНН).
     Пример занятого слота в РФ:
       { slot: 'card', isFree: false, title: 'Название', desc: 'Короткое описание.',
         image: 'assets/images/ads/brand.jpg', url: 'https://example.com',
         erid: '2VtzqwP3xxx', advertiser: 'ООО «Пример», ИНН 7700000000' }
     Чтобы добавить строку «ИМПУЛЬС ЭФИРА», добавьте объект со slot: 'line'. */
  activeAds: {
    ru: [
      { slot: 'vip', isFree: true, title: '', desc: '', image: '', url: '', erid: '', advertiser: '' },
      { slot: 'card', isFree: true, title: '', desc: '', image: '', url: '', erid: '', advertiser: '' },
      { slot: 'card', isFree: true, title: '', desc: '', image: '', url: '', erid: '', advertiser: '' }
    ],
    world: [
      { slot: 'vip', isFree: true, title: '', desc: '', image: '', url: '' },
      { slot: 'card', isFree: true, title: '', desc: '', image: '', url: '' },
      { slot: 'card', isFree: true, title: '', desc: '', image: '', url: '' }
    ]
  }
};

(function () {
  'use strict';

  var root = document.getElementById('ads-hub-root');
  if (!root || window.GildspineAdsHub) return;

  var doc = document;
  var html = doc.documentElement;
  var CFG = ADS_HUB_CONFIG;
  var LANG_KEYS = ['gildspine-lang', 'gildspine_lang', 'lang'];

  /* ==========================================================================
     ТЕКСТЫ (RU / EN)
     ========================================================================== */
  var TXT = {
    ru: {
      eyebrow: '// РЕКЛАМНЫЙ ХАБ', title: 'БИРЖА КОНТРАКТОВ', sub: 'ADS HUB',
      lead: 'Партнёрства, реклама и размещения во вселенной GILDSPINE. Выберите рынок, формат и срок — и отправьте готовый бриф.',
      tabRu: '🇷🇺 РОССИЯ (РФ / RUB)', tabWorld: '🌐 ВЕСЬ МИР (WORLD / USD)', tabs: 'Рынок размещения',
      s1: 'АКТИВНЫЕ КОНТРАКТЫ // PARTNER SHOWCASE',
      free: 'СВОБОДНЫЙ СЛОТ / AVAILABLE SLOT', freeText: 'Здесь может быть ваш проект. Оформите заявку — и слот ваш.', take: 'ЗАНЯТЬ СЛОТ',
      open: 'ПЕРЕЙТИ →', adRu: 'Реклама', advertiser: 'Рекламодатель', missing: 'не указан',
      s2: 'ТАРИФЫ И ФОРМАТЫ', days: 'дн.', order: 'ЗАКАЗАТЬ', priceNote: 'Цены указаны в {cur}.',
      s3: 'ПОДРОБНЫЙ БРИФ И КАЛЬКУЛЯТОР ЗАЯВКИ',
      fMarket: 'Рынок размещения', mRu: 'РФ (RUB)', mWorld: 'Весь мир (USD)',
      fFormat: 'Формат слота', fTerm: 'Срок размещения', fStart: 'Желаемая дата старта размещения',
      fProject: 'Название проекта / бренда / трека / книги', fCategory: 'Категория объекта рекламы',
      cMusic: 'Музыка', cBook: 'Книга', cGames: 'Игры', cBrand: 'Бренд', cChannel: 'Канал', cOther: 'Другое',
      fUrl: 'Целевая ссылка перехода (URL)', fAdTitle: 'Рекламное объявление: заголовок', fAdDesc: 'Рекламное объявление: краткое описание для карточки',
      fCreative: 'Ссылка на креатив / обложку (Google Drive / Яндекс Диск / Dropbox) — необязательно',
      fPerson: 'Контактное лицо', fTg: '@Telegram заказчика', fEmail: 'Email заказчика',
      marking: 'МАРКИРОВКА РЕКЛАМЫ (ТОЛЬКО РФ)', eridHave: '1. Токен erid уже есть', eridNeed: '2. Требуется оформление токена erid в ОРД',
      eridToken: 'Токен erid', advHave: 'ИНН / наименование рекламодателя', advNeed: 'ИНН / ФИО ИП или наименование ООО',
      eridNote: 'Без токена erid и данных рекламодателя реклама для российской аудитории не размещается.',
      fComments: 'Дополнительные пожелания и комментарии', total: 'ИТОГО К ОПЛАТЕ', totalFor: '{fmt} · {term} дн.',
      btnBrief: 'СФОРМИРОВАТЬ БРИФ-ЗАЯВКУ', fix: 'Проверьте выделенные поля.',
      eReq: 'Заполните это поле', eUrl: 'Укажите корректную ссылку (https://…)', eMail: 'Укажите корректный email',
      modalTitle: 'БРИФ-ЗАЯВКА', close: 'Закрыть', toTg: 'ОТПРАВИТЬ В TELEGRAM', toMail: 'ОТПРАВИТЬ НА ПОЧТУ (EMAIL)',
      copy: 'СКОПИРОВАТЬ ВЕСЬ БРИФ', copied: '✓ СКОПИРОВАНО', copyFail: 'Выделите текст и скопируйте вручную',
      tgLong: 'Бриф длинный: он скопирован в буфер — вставьте его в открывшийся чат.',
      s5: 'ЮРИДИЧЕСКИЙ ДИСКЛЕЙМЕР',
      legal: 'Размещение рекламы для российской аудитории осуществляется в соответствии с Федеральным законом от 13.03.2006 № 38-ФЗ «О рекламе», ' +
        'включая требования к маркировке интернет-рекламы (токен erid) и передаче сведений в ЕРИР через оператора рекламных данных. ' +
        'Ответственность за достоверность рекламы, получение токена erid и своевременную передачу сведений несёт рекламодатель. ' +
        'Площадка GILDSPINE вправе отказать в размещении, если реклама не промаркирована или нарушает закон. ' +
        'Рекламные материалы не являются публичной офертой. Условия и стоимость подтверждаются отдельно.',
      legalW: 'The advertiser is solely responsible for the content, accuracy and legality of the advertisement in every jurisdiction in which it is shown. ' +
        'GILDSPINE does not endorse advertised products or services and is not liable for any loss, damage or claim arising from their use ' +
        'or from third-party websites. GILDSPINE may refuse or remove any placement at its sole discretion. Prices and terms are confirmed separately and are not a public offer.'
    },
    en: {
      eyebrow: '// ADS HUB', title: 'CONTRACT EXCHANGE', sub: 'ADS HUB',
      lead: 'Partnerships, advertising and placements in the GILDSPINE universe. Pick a market, a format and a term — and send a ready brief.',
      tabRu: '🇷🇺 RUSSIA (RF / RUB)', tabWorld: '🌐 WORLD (WORLD / USD)', tabs: 'Placement market',
      s1: 'PARTNER SHOWCASE // ACTIVE CONTRACTS',
      free: 'AVAILABLE SLOT / СВОБОДНЫЙ СЛОТ', freeText: 'Your project could be here. Send a request and the slot is yours.', take: 'BOOK THIS SLOT',
      open: 'OPEN →', adRu: 'Advertisement', advertiser: 'Advertiser', missing: 'not specified',
      s2: 'RATES & FORMATS', days: 'd', order: 'ORDER', priceNote: 'Prices are in {cur}.',
      s3: 'DETAILED BRIEF & ORDER CALCULATOR',
      fMarket: 'Placement market', mRu: 'Russia (RUB)', mWorld: 'World (USD)',
      fFormat: 'Slot format', fTerm: 'Placement term', fStart: 'Desired start date',
      fProject: 'Project / brand / track / book name', fCategory: 'Category of the advertised object',
      cMusic: 'Music', cBook: 'Book', cGames: 'Games', cBrand: 'Brand', cChannel: 'Channel', cOther: 'Other',
      fUrl: 'Target link (URL)', fAdTitle: 'Advertisement: headline', fAdDesc: 'Advertisement: short description for the card',
      fCreative: 'Link to the creative / cover (Google Drive / Yandex Disk / Dropbox) — optional',
      fPerson: 'Contact person', fTg: 'Customer @Telegram', fEmail: 'Customer email',
      marking: 'ADVERTISING LABELLING (RUSSIA ONLY)', eridHave: '1. I already have an erid token', eridNeed: '2. An erid token must be obtained via an ORD',
      eridToken: 'erid token', advHave: 'Tax ID / name of the advertiser', advNeed: 'Tax ID / name of the sole proprietor or company',
      eridNote: 'Without an erid token and advertiser details, advertising for a Russian audience is not placed.',
      fComments: 'Additional wishes and comments', total: 'TOTAL', totalFor: '{fmt} · {term} d',
      btnBrief: 'GENERATE THE BRIEF', fix: 'Please check the highlighted fields.',
      eReq: 'Please fill in this field', eUrl: 'Enter a valid link (https://…)', eMail: 'Enter a valid email',
      modalTitle: 'BRIEF', close: 'Close', toTg: 'SEND TO TELEGRAM', toMail: 'SEND BY EMAIL',
      copy: 'COPY THE WHOLE BRIEF', copied: '✓ COPIED', copyFail: 'Select the text and copy it manually',
      tgLong: 'The brief is long: it was copied to the clipboard — paste it into the chat that just opened.',
      s5: 'LEGAL DISCLAIMER',
      legal: 'Advertising for a Russian audience is placed in accordance with Federal Law No. 38-FZ of 13 March 2006 “On Advertising”, ' +
        'including the requirements to label online advertising (erid token) and to report data to the ERIR through an advertising data operator. ' +
        'The advertiser is responsible for the accuracy of the advertisement, for obtaining the erid token and for timely reporting. ' +
        'GILDSPINE may refuse a placement if the advertisement is not labelled or breaks the law. Advertising materials are not a public offer. Terms and prices are confirmed separately.',
      legalW: 'The advertiser is solely responsible for the content, accuracy and legality of the advertisement in every jurisdiction in which it is shown. ' +
        'GILDSPINE does not endorse advertised products or services and is not liable for any loss, damage or claim arising from their use ' +
        'or from third-party websites. GILDSPINE may refuse or remove any placement at its sole discretion. Prices and terms are confirmed separately and are not a public offer.'
    }
  };

  /* ==========================================================================
     УТИЛИТЫ
     ========================================================================== */
  function lang() {
    for (var i = 0; i < LANG_KEYS.length; i++) {
      try {
        var v = window.localStorage.getItem(LANG_KEYS[i]);
        if (v === 'ru' || v === 'en') return v;
      } catch (e) { /* localStorage недоступен */ }
    }
    return (html.getAttribute('lang') || '').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ru';
  }

  function t(k) { var p = TXT[lang()] || TXT.ru; return p[k] !== undefined ? p[k] : k; }
  function L(ru, en) { return lang() === 'en' ? en : ru; }
  function pick(o, ruKey, enKey) { return lang() === 'en' ? (o[enKey] || o[ruKey] || '') : (o[ruKey] || o[enKey] || ''); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function tariff(id) {
    for (var i = 0; i < CFG.tariffs.length; i++) if (CFG.tariffs[i].id === id) return CFG.tariffs[i];
    return CFG.tariffs[0];
  }

  function priceOf(id, market, term) {
    var p = tariff(id).prices[market];
    return p ? (p[term] || 0) : 0;
  }

  function money(n, market) {
    var s = '';
    try { s = new Intl.NumberFormat(lang() === 'ru' ? 'ru-RU' : 'en-US').format(n); } catch (e) { s = String(n); }
    return market === 'ru' ? s + ' ₽' : '$' + s;
  }

  function isUrl(v) { return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(String(v || '').trim()); }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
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
     СТИЛИ (лёгкие: без blur на телефонах)
     ========================================================================== */
  var CSS = [
    ".ah{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8;padding:clamp(1.6rem,4vw,3rem) 0}",
    '.ah *{box-sizing:border-box}',
    '.ah [hidden]{display:none!important}',
    '.ah-head{text-align:center;margin-bottom:1.6rem}',
    '.ah-eyebrow{margin:0 0 .6rem;font-size:.7rem;font-weight:500;letter-spacing:.3em;color:#7b2cbf;text-shadow:0 0 12px rgba(123,44,191,.7)}',
    ".ah-title{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.6rem,1rem + 2.6vw,2.8rem);font-weight:700;letter-spacing:.14em;line-height:1.25;color:#e9e6df;text-shadow:0 0 28px rgba(201,162,39,.3)}",
    '.ah-sub{margin:.5rem 0 0;font-size:.78rem;font-weight:600;letter-spacing:.34em;color:#ffd700;text-shadow:0 0 14px rgba(255,215,0,.45)}',
    '.ah-lead{max-width:64ch;margin:1rem auto 0;font-size:.88rem;line-height:1.7;color:#a09eae}',

    /* вкладки рынка */
    '.ah-tabs{display:flex;flex-wrap:wrap;justify-content:center;gap:.6rem;margin:0 0 2.2rem}',
    '.ah-tab{min-height:46px;padding:0 1.3rem;font:inherit;font-size:.76rem;font-weight:800;letter-spacing:.06em;color:#e6c457;cursor:pointer;background:rgba(10,10,15,.8);',
    'border:1px solid rgba(201,162,39,.45);border-radius:999px;transition:background .25s,color .25s,border-color .25s,box-shadow .3s;-webkit-tap-highlight-color:transparent}',
    '.ah-tab:hover{border-color:#e6c457;color:#fff0b8}',
    '.ah-tab[aria-selected="true"]{color:#0a0a0f;border-color:#fff0b8;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227);box-shadow:0 0 22px rgba(201,162,39,.45)}',
    '.ah-tab:focus-visible,.ah-btn:focus-visible,.ah-i:focus-visible,.ah-x:focus-visible{outline:2px solid #e6c457;outline-offset:3px}',

    '.ah-sec{margin:0 0 clamp(2.2rem,5vw,3.4rem)}',
    '.ah-h2{margin:0 0 1.2rem;font-size:.8rem;font-weight:800;letter-spacing:.26em;color:#e6c457;text-shadow:0 0 12px rgba(201,162,39,.4)}',
    '.ah-h2::after{content:"";display:block;width:56px;height:2px;margin-top:.6rem;border-radius:2px;background:linear-gradient(90deg,#c9a227,transparent)}',

    /* витрина */
    '.ah-media{position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#0a0a0f;border:1px solid rgba(201,162,39,.45);flex-shrink:0}',
    '.ah-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.ah-ph{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:.4rem;padding:.6rem;text-align:center;color:#c9a227;',
    'background:radial-gradient(70% 90% at 50% 0%,rgba(201,162,39,.12),transparent 70%),radial-gradient(60% 80% at 90% 100%,rgba(139,0,0,.22),transparent 70%),#0a0a0f}',
    '.ah-ph i{position:absolute;width:20px;height:20px;border:3px solid #c9a227}',
    '.ah-ph i:nth-child(1){left:10px;top:10px;border-right:0;border-bottom:0;border-top-left-radius:6px}',
    '.ah-ph i:nth-child(2){right:10px;top:10px;border-left:0;border-bottom:0;border-top-right-radius:6px}',
    '.ah-ph i:nth-child(3){left:10px;bottom:10px;border-right:0;border-top:0;border-bottom-left-radius:6px}',
    '.ah-ph i:nth-child(4){right:10px;bottom:10px;border-left:0;border-top:0;border-bottom-right-radius:6px}',
    '.ah-ph b{font-size:.82rem;letter-spacing:.16em}',
    '.ah-ph span{font-size:.6rem;letter-spacing:.24em;color:#8d8670}',

    '.ah-vip{display:grid;grid-template-columns:1fr;gap:1.1rem;padding:1rem;margin-bottom:1rem;border-radius:20px;border:1px solid rgba(255,215,0,.5);',
    'background:linear-gradient(135deg,rgba(255,215,0,.08),rgba(14,13,20,.95) 55%),#0e0d14;box-shadow:0 16px 44px rgba(0,0,0,.5),0 0 30px rgba(255,215,0,.1)}',
    '@media (min-width:860px){.ah-vip{grid-template-columns:1.15fr 1fr;align-items:center;padding:1.2rem}}',
    '.ah-body{display:flex;flex-direction:column;gap:.7rem;min-width:0}',
    '.ah-tier{align-self:flex-start;padding:.2rem .7rem;font-size:.58rem;font-weight:800;letter-spacing:.2em;color:#0a0a0f;border-radius:999px;background:linear-gradient(135deg,#fff6d6,#ffd700)}',
    ".ah-card-t{margin:0;font-family:'Cinzel','Cormorant SC',Georgia,serif;font-size:clamp(1.1rem,.95rem + .9vw,1.55rem);font-weight:700;letter-spacing:.06em;line-height:1.3;color:#f1ece0;overflow-wrap:anywhere}",
    '.ah-card-d{margin:0;font-size:.84rem;line-height:1.7;color:#cfc8ae}',
    '.ah-mark{display:flex;flex-wrap:wrap;gap:.3rem .7rem;align-items:center;font-size:.62rem;letter-spacing:.04em;color:#8d8670}',
    '.ah-ad{padding:.1rem .5rem;font-size:.58rem;font-weight:800;letter-spacing:.14em;color:#0a0a0f;border-radius:5px;background:#c9a227}',
    '.ah-erid{color:#e6c457}.ah-erid.is-miss{color:#ff6a6a}',
    '.ah-grid{display:grid;gap:.9rem;grid-template-columns:repeat(2,minmax(0,1fr))}',
    '@media (max-width:560px){.ah-grid{grid-template-columns:1fr}}',
    '@media (min-width:1000px){.ah-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '.ah-card{display:flex;flex-direction:column;gap:.8rem;padding:.9rem;border-radius:16px;border:1px solid rgba(201,162,39,.3);background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(14,13,20,.95) 55%)}',
    '.ah-lines{display:flex;flex-direction:column;gap:.6rem;margin-top:1rem}',
    '.ah-line{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .9rem;padding:.8rem 1rem;border-radius:12px;border:1px solid rgba(201,162,39,.3);border-left:3px solid #ffd700;background:rgba(14,13,20,.9)}',
    '.ah-line .ah-card-t{font-size:.9rem;letter-spacing:.04em}',

    '.ah-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 1.2rem;font:inherit;font-size:.72rem;font-weight:800;letter-spacing:.12em;text-decoration:none;cursor:pointer;',
    'color:#0a0a0f;border:1px solid #fff0b8;border-radius:12px;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227);box-shadow:0 0 18px rgba(201,162,39,.35);transition:transform .25s,box-shadow .3s}',
    '.ah-btn:active{transform:scale(.98)}',
    '@media (hover:hover){.ah-btn:hover{transform:translateY(-2px);box-shadow:0 0 28px rgba(201,162,39,.7)}}',
    '.ah-btn--ghost{color:#e6c457;background:rgba(10,10,15,.8);border-color:rgba(201,162,39,.55);box-shadow:none}',
    '.ah-btn--big{min-height:56px;font-size:.82rem}',
    '.ah-self{align-self:flex-start}',

    /* тарифы */
    '.ah-tar{display:grid;gap:1rem;grid-template-columns:1fr}',
    '@media (min-width:860px){.ah-tar{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '.ah-t{display:flex;flex-direction:column;gap:.7rem;padding:1.2rem;border-radius:18px;border:1px solid rgba(201,162,39,.35);background:linear-gradient(160deg,rgba(201,162,39,.07),rgba(14,13,20,.95) 55%)}',
    '.ah-t--vip{border-color:rgba(255,215,0,.6);box-shadow:0 0 26px rgba(255,215,0,.12)}',
    '.ah-t h3{margin:0;font-size:1rem;font-weight:800;letter-spacing:.12em;color:#f1e6bb}',
    '.ah-t .ah-fmt{font-size:.64rem;font-weight:700;letter-spacing:.2em;color:#c9a227}',
    '.ah-t p{margin:0;font-size:.78rem;line-height:1.65;color:#a09eae}',
    '.ah-prices{margin:.3rem 0;padding:0;list-style:none;display:grid;gap:.4rem}',
    '.ah-prices li{display:flex;justify-content:space-between;gap:.6rem;padding:.5rem .7rem;font-size:.8rem;border-radius:9px;background:rgba(10,10,15,.7);border:1px solid rgba(201,162,39,.25)}',
    '.ah-prices b{color:#ffd700;font-variant-numeric:tabular-nums}',
    '.ah-note{margin:.8rem 0 0;font-size:.64rem;line-height:1.6;color:#8d8670}',

    /* бриф */
    '.ah-form{padding:clamp(1rem,3vw,1.8rem);border-radius:20px;border:1px solid rgba(201,162,39,.4);background:linear-gradient(160deg,rgba(255,255,255,.04),rgba(14,13,20,.96) 50%),#0e0d14}',
    '.ah-fg{display:grid;gap:1rem;grid-template-columns:1fr}',
    '@media (min-width:760px){.ah-fg{grid-template-columns:1fr 1fr}.ah-wide{grid-column:1 / -1}}',
    '.ah-f{display:flex;flex-direction:column;gap:.4rem;min-width:0}',
    '.ah-l{font-size:.64rem;font-weight:700;letter-spacing:.1em;color:#c9a227}',
    '.ah-i{width:100%;min-height:46px;padding:.65rem .8rem;font:inherit;font-size:16px;color:#f1e6bb;background:rgba(10,10,15,.9);border:1px solid rgba(201,162,39,.4);border-radius:10px;caret-color:#c9a227}',
    'textarea.ah-i{min-height:96px;resize:vertical;line-height:1.55}',
    '@media (min-width:760px){.ah-i{font-size:.84rem}}',
    '.ah-i:focus{border-color:#ffd700;outline:none;box-shadow:0 0 0 2px rgba(255,215,0,.2)}',
    '.ah-i.is-bad{border-color:#e03a3a}',
    '.ah-err{margin:0;min-height:0;font-size:.62rem;color:#ff6a6a}',
    '.ah-erid-box{grid-column:1 / -1;display:grid;gap:.8rem;padding:1rem;border-radius:14px;border:1px solid rgba(139,0,0,.6);background:rgba(139,0,0,.08)}',
    '.ah-h4{margin:0;font-size:.68rem;font-weight:800;letter-spacing:.2em;color:#ff8a8a}',
    '.ah-radio{display:flex;align-items:flex-start;gap:.6rem;font-size:.78rem;line-height:1.5;color:#d9cfa8;cursor:pointer}',
    '.ah-radio input{margin-top:.2rem;accent-color:#c9a227;width:18px;height:18px;flex:0 0 18px}',
    '.ah-total{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.6rem 1rem;margin:1.2rem 0 1rem;padding:1rem 1.2rem;border-radius:14px;border:1px solid rgba(255,215,0,.5);background:rgba(255,215,0,.06)}',
    '.ah-total span{font-size:.68rem;font-weight:800;letter-spacing:.22em;color:#c9a227}',
    '.ah-total b{font-size:clamp(1.3rem,1rem + 1.4vw,1.9rem);font-weight:800;color:#ffd700;text-shadow:0 0 16px rgba(255,215,0,.4)}',
    '.ah-total small{display:block;font-size:.62rem;font-weight:500;letter-spacing:.06em;color:#8d8670}',
    '.ah-fix{margin:.7rem 0 0;font-size:.7rem;color:#ff6a6a}',

    /* модальное окно брифа */
    'html.ah-lock,html.ah-lock body{overflow:hidden}',
    '.ah-modal{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100060;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,5,10,.92);',
    "font-family:'JetBrains Mono',ui-monospace,monospace;opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}",
    '.ah-modal.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.ah-win{position:relative;display:flex;flex-direction:column;width:760px;max-width:calc(100vw - 24px);max-height:100%;overflow:hidden;border-radius:18px;color:#d9cfa8;',
    'background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,.01) 40%,rgba(139,0,0,.08)),#0d0c13;border:1px solid rgba(201,162,39,.65);',
    'box-shadow:0 20px 56px rgba(0,0,0,.7),0 0 30px rgba(201,162,39,.16);transform:translate3d(0,14px,0) scale(.97);transition:transform .32s cubic-bezier(.22,1,.36,1)}',
    '.ah-modal.is-open .ah-win{transform:none}',
    '.ah-mh{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:1rem 1.1rem;border-bottom:1px solid rgba(201,162,39,.3)}',
    '.ah-mh h2{margin:0;font-size:.9rem;font-weight:800;letter-spacing:.2em;color:#ffd700}',
    '.ah-x{display:grid;place-items:center;width:40px;height:40px;padding:0;font:inherit;font-size:1.3rem;line-height:1;color:#c9a227;cursor:pointer;background:rgba(10,10,15,.8);border:1px solid rgba(201,162,39,.45);border-radius:50%}',
    '.ah-x:hover{color:#fff;border-color:#c9a227}',
    '.ah-brief{flex:1 1 auto;min-height:0;margin:0;padding:1rem 1.1rem;overflow:auto;-webkit-overflow-scrolling:touch;white-space:pre-wrap;word-break:break-word;font:inherit;font-size:.74rem;line-height:1.7;color:#e9e0c0;background:rgba(0,0,0,.25)}',
    '.ah-ma{display:flex;flex-wrap:wrap;gap:.6rem;padding:.9rem 1.1rem 1.1rem;border-top:1px solid rgba(201,162,39,.3)}',
    '.ah-ma .ah-btn{flex:1 1 200px}',
    '.ah-toast{flex:1 0 100%;margin:0;min-height:1em;font-size:.68rem;color:#e6c457}',

    /* дисклеймер */
    '.ah-legal{padding:1.1rem 1.2rem;border-radius:14px;border:1px solid rgba(139,0,0,.55);background:rgba(139,0,0,.08)}',
    '.ah-legal p{margin:0;font-size:.74rem;line-height:1.75;color:#bdb8a3}',

    '@media (prefers-reduced-motion:reduce){.ah *,.ah-modal,.ah-win{transition-duration:.01ms!important}}',
    '@media print{.ah-modal{display:none!important}}'
  ].join('');

  function injectStyle() {
    if (doc.getElementById('ah-style')) return;
    var s = doc.createElement('style');
    s.id = 'ah-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     СОСТОЯНИЕ
     ========================================================================== */
  var st = {
    market: 'ru',
    orderNo: '',
    form: {
      format: 'vip', term: '14', start: '', project: '', category: 'music', url: '', adTitle: '', adDesc: '',
      creative: '', person: '', tg: '', email: '', eridMode: 'have', erid: '', advertiser: '', comments: ''
    }
  };
  var ui = {};
  var lastFocus = null;

  /* ==========================================================================
     ВИТРИНА
     ========================================================================== */
  function placeholder(title, sub) {
    var box = el('div', 'ah-ph');
    for (var i = 0; i < 4; i++) box.appendChild(doc.createElement('i'));
    box.appendChild(el('b', null, title));
    if (sub) box.appendChild(el('span', null, sub));
    return box;
  }

  function media(ad) {
    var m = el('div', 'ah-media');
    if (ad.isFree) { m.appendChild(placeholder('GILDSPINE', 'AVAILABLE SLOT')); return m; }
    var ph = placeholder(ad.title || 'GILDSPINE', 'AD');
    m.appendChild(ph);
    if (ad.image) {
      var img = new Image();
      img.alt = ad.title || '';
      img.decoding = 'async';
      img.onload = function () { m.textContent = ''; m.appendChild(img); };
      img.onerror = function () { /* остаётся заглушка */ };
      img.src = ad.image;
    }
    return m;
  }

  // маркировка: в РФ — «Реклама», erid и рекламодатель; в мире — только «AD»
  function mark(ad) {
    var box = el('div', 'ah-mark');
    if (st.market === 'ru') {
      box.appendChild(el('span', 'ah-ad', t('adRu')));
      box.appendChild(el('span', 'ah-erid' + (ad.erid ? '' : ' is-miss'), 'erid: ' + (ad.erid || t('missing'))));
      box.appendChild(el('span', null, t('advertiser') + ': ' + (ad.advertiser || '—')));
    } else {
      box.appendChild(el('span', 'ah-ad', 'AD'));
    }
    return box;
  }

  function adLink(ad, primary) {
    var a = el('a', 'ah-btn ah-self' + (primary ? '' : ' ah-btn--ghost'), t('open'));
    a.href = ad.url || '#';
    a.target = '_blank';
    a.rel = 'sponsored noopener noreferrer';
    return a;
  }

  function takeButton(slot) {
    var b = el('button', 'ah-btn ah-self', t('take'));
    b.type = 'button';
    b.addEventListener('click', function () { st.form.format = slot; scrollToBrief(true); });
    return b;
  }

  function adBody(ad, tierLabel) {
    var body = el('div', 'ah-body');
    if (tierLabel) body.appendChild(el('span', 'ah-tier', tierLabel));
    if (ad.isFree) {
      body.appendChild(el('h3', 'ah-card-t', t('free')));
      body.appendChild(el('p', 'ah-card-d', t('freeText')));
      body.appendChild(takeButton(ad.slot));
    } else {
      body.appendChild(el('h3', 'ah-card-t', ad.title));
      body.appendChild(el('p', 'ah-card-d', ad.desc));
      body.appendChild(mark(ad));
      body.appendChild(adLink(ad, true));
    }
    return body;
  }

  function showcase() {
    var sec = el('section', 'ah-sec');
    sec.appendChild(el('h2', 'ah-h2', t('s1')));
    var ads = (CFG.activeAds && CFG.activeAds[st.market]) || [];
    var vip = ads.filter(function (a) { return a.slot === 'vip'; });
    var cards = ads.filter(function (a) { return a.slot === 'card'; });
    var lines = ads.filter(function (a) { return a.slot === 'line'; });

    vip.forEach(function (ad) {
      var box = el('div', 'ah-vip');
      box.appendChild(media(ad));
      box.appendChild(adBody(ad, pick(tariff('vip'), 'nameRu', 'nameEn')));
      sec.appendChild(box);
    });

    if (cards.length) {
      var grid = el('div', 'ah-grid');
      cards.forEach(function (ad) {
        var c = el('article', 'ah-card');
        c.appendChild(media(ad));
        c.appendChild(adBody(ad, pick(tariff('card'), 'nameRu', 'nameEn')));
        grid.appendChild(c);
      });
      sec.appendChild(grid);
    }

    if (lines.length) {
      var list = el('div', 'ah-lines');
      lines.forEach(function (ad) {
        var row = el('div', 'ah-line');
        row.appendChild(el('span', 'ah-tier', pick(tariff('line'), 'nameRu', 'nameEn')));
        row.appendChild(el('h3', 'ah-card-t', ad.isFree ? t('free') : ad.title));
        if (!ad.isFree) {
          if (ad.desc) row.appendChild(el('span', 'ah-card-d', ad.desc));
          row.appendChild(mark(ad));
          row.appendChild(adLink(ad, false));
        } else {
          row.appendChild(takeButton('line'));
        }
        list.appendChild(row);
      });
      sec.appendChild(list);
    }
    return sec;
  }

  /* ==========================================================================
     ТАРИФЫ
     ========================================================================== */
  function tariffs() {
    var sec = el('section', 'ah-sec');
    sec.appendChild(el('h2', 'ah-h2', t('s2')));
    var grid = el('div', 'ah-tar');
    CFG.tariffs.forEach(function (tr) {
      var c = el('article', 'ah-t' + (tr.id === 'vip' ? ' ah-t--vip' : ''));
      c.appendChild(el('span', 'ah-fmt', pick(tr, 'formatRu', 'formatEn').toUpperCase()));
      c.appendChild(el('h3', null, pick(tr, 'nameRu', 'nameEn')));
      c.appendChild(el('p', null, pick(tr, 'descRu', 'descEn')));
      var ul = el('ul', 'ah-prices');
      CFG.terms.forEach(function (d) {
        var li = el('li');
        li.appendChild(el('span', null, d + ' ' + t('days')));
        li.appendChild(el('b', null, money(priceOf(tr.id, st.market, d), st.market)));
        ul.appendChild(li);
      });
      c.appendChild(ul);
      var b = el('button', 'ah-btn', t('order'));
      b.type = 'button';
      b.addEventListener('click', function () { st.form.format = tr.id; scrollToBrief(true); });
      c.appendChild(b);
      grid.appendChild(c);
    });
    sec.appendChild(grid);
    sec.appendChild(el('p', 'ah-note', t('priceNote').replace('{cur}', st.market === 'ru' ? 'RUB (₽)' : 'USD ($)')));
    return sec;
  }

  /* ==========================================================================
     БРИФ-ФОРМА
     ========================================================================== */
  function fieldWrap(name, labelText, control, wide) {
    var w = el('div', 'ah-f' + (wide ? ' ah-wide' : ''));
    var l = el('label', 'ah-l', labelText);
    l.setAttribute('for', 'ah-' + name);
    control.id = 'ah-' + name;
    control.name = name;
    w.appendChild(l);
    w.appendChild(control);
    var err = el('p', 'ah-err');
    err.setAttribute('data-err', name);
    w.appendChild(err);
    return w;
  }

  function clearErr(name, control) {
    var p = root.querySelector('[data-err="' + name + '"]');
    if (p) p.textContent = '';
    if (control) control.classList.remove('is-bad');
  }

  function inputEl(name, type, placeholderText) {
    var i = el('input', 'ah-i');
    i.type = type || 'text';
    i.value = st.form[name] || '';
    if (placeholderText) i.placeholder = placeholderText;
    i.addEventListener('input', function () { st.form[name] = i.value; clearErr(name, i); });
    return i;
  }

  function areaEl(name, rows) {
    var a = el('textarea', 'ah-i');
    a.rows = rows || 3;
    a.value = st.form[name] || '';
    a.addEventListener('input', function () { st.form[name] = a.value; clearErr(name, a); });
    return a;
  }

  function selectEl(name, options, value, onChange) {
    var s = el('select', 'ah-i');
    options.forEach(function (o) {
      var op = el('option', null, o[1]);
      op.value = o[0];
      if (String(o[0]) === String(value)) op.selected = true;
      s.appendChild(op);
    });
    s.addEventListener('change', function () { onChange(s.value); });
    return s;
  }

  function syncErid() {
    var have = st.form.eridMode === 'have';
    if (ui.eridField) ui.eridField.hidden = !have;
    if (ui.advLabel) ui.advLabel.textContent = have ? t('advHave') : t('advNeed');
  }

  function eridBlock() {
    var box = el('div', 'ah-erid-box');
    box.appendChild(el('h4', 'ah-h4', t('marking')));
    ['have', 'need'].forEach(function (mode) {
      var lab = el('label', 'ah-radio');
      var r = doc.createElement('input');
      r.type = 'radio';
      r.name = 'eridMode';
      r.value = mode;
      r.checked = st.form.eridMode === mode;
      r.addEventListener('change', function () { st.form.eridMode = mode; syncErid(); });
      lab.appendChild(r);
      lab.appendChild(el('span', null, t(mode === 'have' ? 'eridHave' : 'eridNeed')));
      box.appendChild(lab);
    });
    ui.eridField = fieldWrap('erid', t('eridToken'), inputEl('erid', 'text'), false);
    ui.advField = fieldWrap('advertiser', t('advHave'), inputEl('advertiser', 'text'), false);
    ui.advLabel = ui.advField.querySelector('label');
    box.appendChild(ui.eridField);
    box.appendChild(ui.advField);
    box.appendChild(el('p', 'ah-note', t('eridNote')));
    syncErid();
    return box;
  }

  function updateTotal() {
    if (!ui.total) return;
    var f = st.form;
    var sum = priceOf(f.format, st.market, f.term);
    ui.totalVal.textContent = money(sum, st.market);
    ui.totalSub.textContent = t('totalFor').replace('{fmt}', pick(tariff(f.format), 'nameRu', 'nameEn')).replace('{term}', f.term);
  }

  function briefForm() {
    var sec = el('section', 'ah-sec');
    sec.id = 'ah-brief-sec';
    sec.appendChild(el('h2', 'ah-h2', t('s3')));
    var form = el('div', 'ah-form');
    var grid = el('div', 'ah-fg');

    grid.appendChild(fieldWrap('market', t('fMarket'), selectEl('market', [['ru', t('mRu')], ['world', t('mWorld')]], st.market, function (v) {
      st.market = v;
      render('market');
    })));

    grid.appendChild(fieldWrap('format', t('fFormat'), selectEl('format', CFG.tariffs.map(function (tr) {
      return [tr.id, pick(tr, 'nameRu', 'nameEn') + ' — ' + pick(tr, 'formatRu', 'formatEn')];
    }), st.form.format, function (v) { st.form.format = v; updateTotal(); })));

    grid.appendChild(fieldWrap('term', t('fTerm'), selectEl('term', CFG.terms.map(function (d) {
      return [String(d), d + ' ' + t('days')];
    }), st.form.term, function (v) { st.form.term = v; updateTotal(); })));

    var start = inputEl('start', 'date');
    start.min = todayIso();
    grid.appendChild(fieldWrap('start', t('fStart'), start));

    grid.appendChild(fieldWrap('project', t('fProject'), inputEl('project', 'text')));
    grid.appendChild(fieldWrap('category', t('fCategory'), selectEl('category', [
      ['music', t('cMusic')], ['book', t('cBook')], ['games', t('cGames')], ['brand', t('cBrand')], ['channel', t('cChannel')], ['other', t('cOther')]
    ], st.form.category, function (v) { st.form.category = v; })));

    grid.appendChild(fieldWrap('url', t('fUrl'), inputEl('url', 'url', 'https://'), true));
    grid.appendChild(fieldWrap('adTitle', t('fAdTitle'), inputEl('adTitle', 'text'), true));
    grid.appendChild(fieldWrap('adDesc', t('fAdDesc'), areaEl('adDesc', 3), true));
    grid.appendChild(fieldWrap('creative', t('fCreative'), inputEl('creative', 'url', 'https://'), true));

    grid.appendChild(fieldWrap('person', t('fPerson'), inputEl('person', 'text')));
    grid.appendChild(fieldWrap('tg', t('fTg'), inputEl('tg', 'text', '@username')));
    grid.appendChild(fieldWrap('email', t('fEmail'), inputEl('email', 'email', 'name@example.com')));

    if (st.market === 'ru') grid.appendChild(eridBlock());
    else { ui.eridField = null; ui.advField = null; ui.advLabel = null; }

    grid.appendChild(fieldWrap('comments', t('fComments'), areaEl('comments', 3), true));
    form.appendChild(grid);

    // калькулятор: итоговая сумма пересчитывается при смене формата, срока и рынка
    ui.total = el('div', 'ah-total');
    var left = el('span', null, t('total'));
    var right = el('div');
    ui.totalVal = el('b');
    ui.totalSub = el('small');
    right.appendChild(ui.totalVal);
    right.appendChild(ui.totalSub);
    ui.total.appendChild(left);
    ui.total.appendChild(right);
    form.appendChild(ui.total);
    updateTotal();

    var go = el('button', 'ah-btn ah-btn--big', t('btnBrief'));
    go.type = 'button';
    go.style.width = '100%';
    go.addEventListener('click', onBrief);
    form.appendChild(go);
    ui.fix = el('p', 'ah-fix');
    ui.fix.hidden = true;
    form.appendChild(ui.fix);

    sec.appendChild(form);
    return sec;
  }

  function scrollToBrief(rerender) {
    if (rerender) render();
    var sec = doc.getElementById('ah-brief-sec');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });   // намеренная прокрутка страницы к форме
  }

  /* ---------- проверка формы ---------- */
  function validate() {
    var f = st.form;
    var e = {};
    function req(n) { if (!String(f[n] || '').trim()) e[n] = t('eReq'); }
    req('start'); req('project'); req('adTitle'); req('adDesc'); req('person');
    if (!isUrl(f.url)) e.url = t('eUrl');
    if (f.creative && !isUrl(f.creative)) e.creative = t('eUrl');
    if (!isEmail(f.email)) e.email = t('eMail');
    if (st.market === 'ru') {
      if (f.eridMode === 'have') req('erid');
      req('advertiser');
    }
    return e;
  }

  function showErrors(e) {
    var first = null;
    Array.prototype.forEach.call(root.querySelectorAll('[data-err]'), function (p) {
      var n = p.getAttribute('data-err');
      p.textContent = e[n] || '';
      var c = root.querySelector('[name="' + n + '"]');
      if (c) c.classList.toggle('is-bad', !!e[n]);
      if (e[n] && !first && c) first = c;
    });
    if (first) first.focus({ preventScroll: false });
    return !!first;
  }

  /* ==========================================================================
     ТЕКСТ БРИФА
     ========================================================================== */
  function categoryLabel(v) {
    var map = { music: 'cMusic', book: 'cBook', games: 'cGames', brand: 'cBrand', channel: 'cChannel', other: 'cOther' };
    return t(map[v] || 'cOther');
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    try { return d.toLocaleDateString(lang() === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; }
  }

  function makeOrderNo() {
    var d = new Date();
    var rnd = Math.floor(Math.random() * 36 * 36 * 36 * 36).toString(36).toUpperCase();
    while (rnd.length < 4) rnd = '0' + rnd;
    return 'GS-AD-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + rnd;
  }

  function buildBrief() {
    var f = st.form;
    var tr = tariff(f.format);
    var ru = st.market === 'ru';
    var sum = priceOf(f.format, st.market, f.term);
    var tg = String(f.tg || '').trim();
    if (tg && tg.charAt(0) !== '@') tg = '@' + tg;
    var now = new Date();
    var nowStr = '';
    try { nowStr = now.toLocaleString(lang() === 'ru' ? 'ru-RU' : 'en-US'); } catch (e) { nowStr = now.toISOString(); }
    var bar = '════════════════════════════════════════';
    var line = '────────────────────────────────────────';
    var out = [];

    out.push(bar);
    out.push(L('ЗАЯВКА НА РЕКЛАМУ · GILDSPINE', 'ADVERTISING REQUEST · GILDSPINE'));
    out.push(bar);
    out.push(L('№ заявки: ', 'Request No.: ') + st.orderNo);
    out.push(L('Дата формирования: ', 'Created: ') + nowStr);
    out.push('');

    out.push(L('1. РЫНОК РАЗМЕЩЕНИЯ', '1. PLACEMENT MARKET'));
    out.push(line);
    out.push('   ' + (ru ? L('Россия (РФ), валюта: RUB', 'Russia (RF), currency: RUB') : L('Весь мир (WORLD), валюта: USD', 'World, currency: USD')));
    out.push('');

    out.push(L('2. ТАРИФ, СРОК И РАСЧЁТ СТОИМОСТИ', '2. RATE, TERM AND PRICE CALCULATION'));
    out.push(line);
    out.push('   ' + L('Формат: ', 'Format: ') + pick(tr, 'nameRu', 'nameEn') + ' (' + pick(tr, 'formatRu', 'formatEn') + ')');
    out.push('   ' + L('Срок: ', 'Term: ') + f.term + ' ' + L('дн.', 'days'));
    out.push('   ' + L('Желаемая дата старта: ', 'Desired start date: ') + fmtDate(f.start));
    out.push('   ' + L('ИТОГО К ОПЛАТЕ: ', 'TOTAL: ') + money(sum, st.market));
    out.push('');

    out.push(L('3. ОБЪЕКТ РЕКЛАМЫ', '3. ADVERTISED OBJECT'));
    out.push(line);
    out.push('   ' + L('Проект / бренд / трек / книга: ', 'Project / brand / track / book: ') + f.project);
    out.push('   ' + L('Категория: ', 'Category: ') + categoryLabel(f.category));
    out.push('   ' + L('Целевая ссылка: ', 'Target link: ') + f.url);
    out.push('');

    out.push(L('4. РЕКЛАМНОЕ ОБЪЯВЛЕНИЕ', '4. ADVERTISEMENT'));
    out.push(line);
    out.push('   ' + L('Заголовок: ', 'Headline: ') + f.adTitle);
    out.push('   ' + L('Описание: ', 'Description: ') + f.adDesc);
    out.push('');

    out.push(L('5. КРЕАТИВ / ОБЛОЖКА', '5. CREATIVE / COVER'));
    out.push(line);
    out.push('   ' + (String(f.creative || '').trim() || L('не указан', 'not provided')));
    out.push('');

    out.push(L('6. КОНТАКТЫ ЗАКАЗЧИКА', '6. CUSTOMER CONTACTS'));
    out.push(line);
    out.push('   ' + L('Контактное лицо: ', 'Contact person: ') + f.person);
    out.push('   Telegram: ' + (tg || '—'));
    out.push('   Email: ' + f.email);
    out.push('');

    if (ru) {
      out.push('7. МАРКИРОВКА РЕКЛАМЫ (ФЗ-38 «О РЕКЛАМЕ»)');
      out.push(line);
      if (f.eridMode === 'have') {
        out.push('   Статус: токен erid уже есть');
        out.push('   Токен erid: ' + f.erid);
        out.push('   Рекламодатель (ИНН / наименование): ' + f.advertiser);
      } else {
        out.push('   Статус: требуется оформление токена erid в ОРД');
        out.push('   Рекламодатель (ИНН / ФИО ИП или наименование ООО): ' + f.advertiser);
      }
      out.push('');
    }

    out.push((ru ? '8. ' : '7. ') + L('ДОПОЛНИТЕЛЬНЫЕ ПОЖЕЛАНИЯ', 'ADDITIONAL WISHES'));
    out.push(line);
    out.push('   ' + (String(f.comments || '').trim() || L('нет', 'none')));
    out.push('');

    out.push((ru ? '9. ' : '8. ') + L('ЮРИДИЧЕСКОЕ ПОДТВЕРЖДЕНИЕ', 'LEGAL CONFIRMATION'));
    out.push(line);
    if (ru) {
      out.push('   Заказчик подтверждает, что несёт ответственность за соответствие рекламы ФЗ-38 «О рекламе», ' +
        'в том числе за маркировку (токен erid) и передачу сведений в ЕРИР. Реклама без токена erid не размещается.');
    } else {
      out.push('   The customer confirms sole responsibility for the content and legality of the advertisement. ' +
        'GILDSPINE is not liable for any loss or claim arising from the placement.');
    }
    out.push(bar);
    return out.join('\n');
  }

  /* ==========================================================================
     ОКНО С БРИФОМ
     ========================================================================== */
  function buildModal() {
    if (ui.modal) return;
    ui.modal = el('div', 'ah-modal');
    ui.modal.setAttribute('aria-hidden', 'true');
    ui.win = el('div', 'ah-win');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    var head = el('div', 'ah-mh');
    ui.mTitle = el('h2');
    ui.mX = el('button', 'ah-x', '×');
    ui.mX.type = 'button';
    ui.mX.addEventListener('click', closeModal);
    head.appendChild(ui.mTitle);
    head.appendChild(ui.mX);

    ui.pre = el('pre', 'ah-brief');
    ui.pre.tabIndex = 0;

    var act = el('div', 'ah-ma');
    ui.bTg = el('button', 'ah-btn');
    ui.bTg.type = 'button';
    ui.bTg.addEventListener('click', sendTelegram);
    ui.bMail = el('button', 'ah-btn ah-btn--ghost');
    ui.bMail.type = 'button';
    ui.bMail.addEventListener('click', sendEmail);
    ui.bCopy = el('button', 'ah-btn ah-btn--ghost');
    ui.bCopy.type = 'button';
    ui.bCopy.addEventListener('click', copyBrief);
    ui.toast = el('p', 'ah-toast');
    ui.toast.setAttribute('aria-live', 'polite');
    act.appendChild(ui.bTg);
    act.appendChild(ui.bMail);
    act.appendChild(ui.bCopy);
    act.appendChild(ui.toast);

    ui.win.appendChild(head);
    ui.win.appendChild(ui.pre);
    ui.win.appendChild(act);
    ui.modal.appendChild(ui.win);
    doc.body.appendChild(ui.modal);

    ui.modal.addEventListener('pointerdown', function (e) { if (e.target === ui.modal) closeModal(); });
    ui.modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(ui.modal.querySelectorAll('button, [tabindex="0"]'), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function fillModal() {
    ui.mTitle.textContent = t('modalTitle') + ' · ' + st.orderNo;
    ui.win.setAttribute('aria-label', t('modalTitle'));
    ui.mX.setAttribute('aria-label', t('close'));
    ui.pre.textContent = ui.briefText;
    ui.bTg.textContent = t('toTg');
    ui.bMail.textContent = t('toMail');
    ui.bCopy.textContent = t('copy');
  }

  function onBrief() {
    var e = validate();
    if (showErrors(e)) { ui.fix.textContent = t('fix'); ui.fix.hidden = false; return; }
    ui.fix.hidden = true;
    if (!st.orderNo) st.orderNo = makeOrderNo();
    ui.briefText = buildBrief();
    buildModal();
    lastFocus = doc.activeElement;
    fillModal();
    ui.toast.textContent = '';
    ui.modal.setAttribute('aria-hidden', 'false');
    html.classList.add('ah-lock');
    window.requestAnimationFrame(function () {
      ui.modal.classList.add('is-open');
      window.setTimeout(function () { if (ui.modal.classList.contains('is-open')) ui.bTg.focus({ preventScroll: true }); }, 120);
    });
  }

  function closeModal() {
    if (!ui.modal || !ui.modal.classList.contains('is-open')) return;
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    html.classList.remove('ah-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  function toast(msg) { if (ui.toast) ui.toast.textContent = msg; }

  function sendTelegram() {
    var nick = String(CFG.contactTelegram || '').replace(/^@/, '').trim();
    var text = ui.briefText;
    if (text.length > 3200) {                       // слишком длинный текст для ссылки — копируем и открываем чат
      window.open('https://t.me/' + encodeURIComponent(nick), '_blank', 'noopener');
      copyText(text).then(function () { toast(t('tgLong')); }, function () { toast(t('copyFail')); });
      return;
    }
    window.open('https://t.me/' + encodeURIComponent(nick) + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }

  function sendEmail() {
    var subject = L('Заявка на рекламу GILDSPINE — ', 'GILDSPINE advertising request — ') + (st.form.project || '');
    var body = ui.briefText.replace(/\n/g, '\r\n');
    window.location.href = 'mailto:' + CFG.contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function copyBrief() {
    copyText(ui.briefText).then(function () {
      ui.bCopy.textContent = t('copied');
      window.setTimeout(function () { if (ui.bCopy) ui.bCopy.textContent = t('copy'); }, 2200);
    }, function () {
      toast(t('copyFail'));
      var r = doc.createRange();
      r.selectNodeContents(ui.pre);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
    });
  }

  /* ==========================================================================
     ДИСКЛЕЙМЕР И СБОРКА СТРАНИЦЫ
     ========================================================================== */
  function legal() {
    var sec = el('section', 'ah-sec');
    sec.appendChild(el('h2', 'ah-h2', t('s5')));
    var box = el('div', 'ah-legal');
    box.appendChild(el('p', null, st.market === 'ru' ? t('legal') : t('legalW')));
    sec.appendChild(box);
    return sec;
  }

  function head() {
    var h = el('header', 'ah-head');
    h.appendChild(el('p', 'ah-eyebrow', t('eyebrow')));
    h.appendChild(el('h1', 'ah-title', t('title')));
    h.appendChild(el('p', 'ah-sub', t('sub')));
    h.appendChild(el('p', 'ah-lead', t('lead')));
    return h;
  }

  function tabs() {
    var wrap = el('div', 'ah-tabs');
    wrap.setAttribute('role', 'tablist');
    wrap.setAttribute('aria-label', t('tabs'));
    [['ru', t('tabRu')], ['world', t('tabWorld')]].forEach(function (m) {
      var b = el('button', 'ah-tab', m[1]);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', st.market === m[0] ? 'true' : 'false');
      b.addEventListener('click', function () { if (st.market !== m[0]) { st.market = m[0]; render(); } });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function render(focusName) {
    root.textContent = '';
    var wrap = el('div', 'ah');
    wrap.appendChild(head());
    wrap.appendChild(tabs());
    wrap.appendChild(showcase());
    wrap.appendChild(tariffs());
    wrap.appendChild(briefForm());
    wrap.appendChild(legal());
    root.appendChild(wrap);
    if (focusName) {
      var f = root.querySelector('[name="' + focusName + '"]');
      if (f) f.focus({ preventScroll: true });
    }
  }

  function init() {
    injectStyle();
    if (!/^(ru|world)$/.test(st.market)) st.market = 'ru';
    render();
  }

  // язык изменился: страница перерисовывается, введённые данные сохраняются; бриф в открытом окне переводится
  function onLang() {
    render();
    if (ui.modal && ui.modal.classList.contains('is-open')) {
      ui.briefText = buildBrief();
      fillModal();
    }
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (LANG_KEYS.indexOf(e.key) !== -1) onLang(); });

  init();

  window.GildspineAdsHub = { version: '1.0.0', config: CFG, setMarket: function (m) { st.market = m === 'world' ? 'world' : 'ru'; render(); } };
})();
