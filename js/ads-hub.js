/* ==========================================================================
   GILDSPINE — Stay Gold
   js/ads-hub.js  ·  Прайс-лист услуг и бриф-калькулятор (partners.html → #ads-hub-root)

   • Вкладки рынка: ВЕСЬ МИР ($) — открыта по умолчанию — и РОССИЯ (₽).
     URL-параметры: ?market=ru | world, ?slot=vip | card | integration | collab, якорь #brief —
     выбранный слот подставляется в бриф, страница прокручивается к форме.
   • Прайс-лист: рамки-тарифы с ценой за 1 день (для Мира цены заметно выше).
   • Бриф-калькулятор: любое число дней (быстрые кнопки 7 / 14 / 30 + своё поле), способ оплаты,
     подробные поля; для РФ — блок маркировки erid. Итог пересчитывается в реальном времени.
   • Окно с готовым брифом: отправка в Telegram, на Email или копирование.
   • Юридический дисклеймер: РФ — ФЗ-38 «О рекламе» и erid, мир — стандартный отказ от ответственности.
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

  // Способы оплаты по рынкам (в мире — только криптовалюта)
  paymentMethods: {
    world: ['Криптовалюта (USDT TRC-20 / TON / BTC / SOL)'],
    ru: ['По реквизитам / СБП (РФ)', 'Криптовалюта (USDT TRC-20 / TON / BTC / SOL)']
  },

  /* УСЛУГИ (рамки-тарифы).
     pricePerDayUsd — цена за 1 день в долларах для ВСЕГО МИРА (намеренно заметно выше:
                      примерно в 2 раза больше, чем эквивалент рублёвой цены по курсу ≈ 90 ₽/$);
     pricePerDayRub — цена за 1 день в рублях для РФ.
     isPopular: true — рамка выделяется золотом и получает метку «ПОПУЛЯРНОЕ».
     id (vip | card | integration | collab) менять нельзя: по нему работают ссылки ?slot=… */
  services: [
    {
      id: 'vip',
      titleRu: 'VIP-слот на Главной', titleEn: 'VIP Slot on the Home Page',
      badgeRu: 'ТОП', badgeEn: 'TOP',
      descRu: 'Крупный закреплённый слот в самом верху главной страницы — первое, что видит каждый посетитель.',
      descEn: 'A large pinned slot at the very top of the home page — the first thing every visitor sees.',
      pricePerDayUsd: 69, pricePerDayRub: 3000,
      featuresRu: ['Закреплённый баннер 16:9 над сеткой партнёров', 'Заголовок, описание и кнопка перехода', 'Первый экран главной страницы', 'Маркировка по требованиям рынка'],
      featuresEn: ['A pinned 16:9 banner above the partner grid', 'Headline, description and a link button', 'The first screen of the home page', 'Labelling in line with the market rules'],
      isPopular: false
    },
    {
      id: 'card',
      titleRu: 'Карточка партнёра на Главной', titleEn: 'Partner Card on the Home Page',
      badgeRu: 'СЕТКА', badgeEn: 'GRID',
      descRu: 'Аккуратная карточка в сетке партнёров на главной: обложка, короткий текст и ссылка.',
      descEn: 'A neat card in the partner grid on the home page: a cover, a short text and a link.',
      pricePerDayUsd: 29, pricePerDayRub: 1200,
      featuresRu: ['Обложка, заголовок и краткое описание', 'Ссылка на ваш проект или канал', 'Постоянное место в сетке на весь срок', 'Лучшее соотношение цены и охвата'],
      featuresEn: ['A cover, a headline and a short description', 'A link to your project or channel', 'A permanent place in the grid for the whole term', 'The best balance of price and reach'],
      isPopular: true
    },
    {
      id: 'integration',
      titleRu: 'Нативная интеграция / Упоминание', titleEn: 'Native Integration / Mention',
      badgeRu: 'ЛОР', badgeEn: 'LORE',
      descRu: 'Упоминание или интеграция в материалы и лор проекта — бережно, в стилистике вселенной, без грубой рекламы.',
      descEn: 'A mention or integration in the project’s materials and lore — tactfully, in the style of the universe, with no crude advertising.',
      pricePerDayUsd: 89, pricePerDayRub: 4000,
      featuresRu: ['Текст пишется в стиле проекта', 'Размещение в материалах и на страницах вселенной', 'Согласование формулировок до выхода', 'Максимальное доверие аудитории'],
      featuresEn: ['The text is written in the project’s style', 'Placement in the materials and on the universe pages', 'Wording approved before publication', 'The highest trust of the audience'],
      isPopular: false
    },
    {
      id: 'collab',
      titleRu: 'Спецпроект / Коллаборация', titleEn: 'Special Project / Collaboration',
      badgeRu: 'ИНДИВИДУАЛЬНО', badgeEn: 'CUSTOM',
      descRu: 'Индивидуальный формат продвижения: совместный релиз, акция, тематическая неделя. Расчёт ниже — предварительный.',
      descEn: 'An individual promotion format: a joint release, a campaign, a themed week. The calculation below is preliminary.',
      pricePerDayUsd: 149, pricePerDayRub: 7000,
      featuresRu: ['Формат придумываем вместе', 'Несколько площадок и форматов сразу', 'Личный менеджер проекта', 'Итоговая стоимость согласуется индивидуально'],
      featuresEn: ['We design the format together', 'Several platforms and formats at once', 'A personal project manager', 'The final price is agreed individually'],
      isPopular: false
    }
  ]
};

(function () {
  'use strict';

  var root = document.getElementById('ads-hub-root');
  if (!root || window.GildspineAdsHub) return;

  var doc = document;
  var html = doc.documentElement;
  var CFG = ADS_HUB_CONFIG;
  var LANG_KEYS = ['gildspine-lang', 'gildspine_lang', 'lang'];
  var QUICK_DAYS = [7, 14, 30];
  var MAX_DAYS = 99999;

  /* ==========================================================================
     ТЕКСТЫ (RU / EN)
     ========================================================================== */
  var TXT = {
    ru: {
      eyebrow: 'РЕКЛАМА И ПАРТНЁРСТВО', title: 'ПРАЙС-ЛИСТ УСЛУГ', sub: 'ADS HUB',
      lead: 'Выберите рынок, услугу и срок — расчёт пересчитывается сразу. Затем заполните бриф и отправьте заявку.',
      tabWorld: '🌐 ВЕСЬ МИР (WORLD / $)', tabRu: '🇷🇺 РОССИЯ (РФ / ₽)', tabs: 'Рынок размещения',
      s1: 'ПРАЙС-ЛИСТ', perDay: 'за 1 день', choose: 'ВЫБРАТЬ ТАРИФ → К БРИФУ', popular: 'ПОПУЛЯРНОЕ', priceNote: 'Цены указаны за 1 день размещения в {cur}.',
      s2: 'БРИФ-КАЛЬКУЛЯТОР', fService: 'Услуга', fPay: 'Способ оплаты', payOnly: 'Для рынка «Весь мир» доступна только криптовалюта.',
      fTerm: 'Срок размещения', days: 'дн.', fCustom: 'Своё количество дней (любое: 1, 11, 111, 1111...)', fCustomPh: 'например, 45',
      total: 'ИТОГО', totalCalc: '{days} дн. × {price} = {sum}', totalPrelim: 'Предварительный расчёт — итог согласуется индивидуально.',
      fStart: 'Желаемая дата старта', fProject: 'Название проекта / бренда', fCategory: 'Категория',
      cMusic: 'Музыка', cBook: 'Книга', cGames: 'Игры', cBrand: 'Бренд', cChannel: 'Канал', cOther: 'Другое',
      fUrl: 'Целевая ссылка перехода (URL)', fText: 'Текст / описание для размещения', fCreative: 'Ссылка на креатив / медиа (Google Drive / Яндекс Диск / Dropbox) — необязательно',
      fPerson: 'Ваше имя', fTg: '@Telegram', fEmail: 'Email', fComments: 'Комментарии и пожелания',
      marking: 'МАРКИРОВКА РЕКЛАМЫ (ТОЛЬКО РФ)', eridHave: 'Уже есть токен erid', eridNeed: 'Требуется оформление erid в ОРД',
      eridToken: 'Токен erid', advHave: 'ИНН / наименование рекламодателя', advNeed: 'ИНН / ФИО ИП или наименование ООО',
      eridNote: 'Без токена erid и данных рекламодателя реклама для российской аудитории не размещается.',
      make: 'СФОРМИРОВАТЬ ЗАЯВКУ', fix: 'Проверьте выделенные поля.',
      eReq: 'Заполните это поле', eUrl: 'Укажите корректную ссылку (https://…)', eMail: 'Укажите корректный email', eDays: 'Введите число дней от 1 до {max}',
      modalTitle: 'БРИФ-ЗАЯВКА', close: 'Закрыть', toTg: 'ОТПРАВИТЬ В TELEGRAM', toMail: 'ОТПРАВИТЬ НА ПОЧТУ (EMAIL)',
      copy: 'СКОПИРОВАТЬ БРИФ', copied: '✓ СКОПИРОВАНО', copyFail: 'Выделите текст и скопируйте вручную',
      tgLong: 'Бриф длинный: он скопирован в буфер — вставьте его в открывшийся чат.',
      s3: 'ЮРИДИЧЕСКИЙ ДИСКЛЕЙМЕР',
      legalRu: 'Размещение рекламы для российской аудитории осуществляется в соответствии с Федеральным законом от 13.03.2006 № 38-ФЗ «О рекламе», ' +
        'включая требования к маркировке интернет-рекламы (токен erid) и передаче сведений в ЕРИР через оператора рекламных данных. ' +
        'Ответственность за достоверность рекламы, получение токена erid и своевременную передачу сведений несёт рекламодатель. ' +
        'Площадка вправе отказать в размещении, если реклама не промаркирована или нарушает закон. Прайс-лист не является публичной офертой: условия и стоимость подтверждаются отдельно.',
      legalWorld: 'The advertiser is solely responsible for the content, accuracy and legality of the advertisement in every jurisdiction in which it is shown. ' +
        'GILDSPINE does not endorse advertised products or services and is not liable for any loss, damage or claim arising from their use or from third-party websites. ' +
        'GILDSPINE may refuse or remove any placement at its sole discretion. The price list is not a public offer: prices and terms are confirmed separately.'
    },
    en: {
      eyebrow: 'ADVERTISING & PARTNERSHIP', title: 'PRICE LIST OF SERVICES', sub: 'ADS HUB',
      lead: 'Choose a market, a service and a term — the calculation updates instantly. Then fill in the brief and send the request.',
      tabWorld: '🌐 WORLD (WORLD / $)', tabRu: '🇷🇺 RUSSIA (RF / ₽)', tabs: 'Placement market',
      s1: 'PRICE LIST', perDay: 'per 1 day', choose: 'CHOOSE THIS PLAN → TO THE BRIEF', popular: 'POPULAR', priceNote: 'Prices are per 1 day of placement in {cur}.',
      s2: 'BRIEF CALCULATOR', fService: 'Service', fPay: 'Payment method', payOnly: 'Only cryptocurrency is available for the World market.',
      fTerm: 'Placement term', days: 'd', fCustom: 'Your own number of days (any: 1, 11, 111, 1111...)', fCustomPh: 'e.g. 45',
      total: 'TOTAL', totalCalc: '{days} d × {price} = {sum}', totalPrelim: 'A preliminary calculation — the final price is agreed individually.',
      fStart: 'Desired start date', fProject: 'Project / brand name', fCategory: 'Category',
      cMusic: 'Music', cBook: 'Book', cGames: 'Games', cBrand: 'Brand', cChannel: 'Channel', cOther: 'Other',
      fUrl: 'Target link (URL)', fText: 'Text / description for the placement', fCreative: 'Link to the creative / media (Google Drive / Yandex Disk / Dropbox) — optional',
      fPerson: 'Your name', fTg: '@Telegram', fEmail: 'Email', fComments: 'Comments and wishes',
      marking: 'ADVERTISING LABELLING (RUSSIA ONLY)', eridHave: 'I already have an erid token', eridNeed: 'An erid token must be obtained via an ORD',
      eridToken: 'erid token', advHave: 'Tax ID / name of the advertiser', advNeed: 'Tax ID / name of the sole proprietor or company',
      eridNote: 'Without an erid token and advertiser details, advertising for a Russian audience is not placed.',
      make: 'GENERATE THE REQUEST', fix: 'Please check the highlighted fields.',
      eReq: 'Please fill in this field', eUrl: 'Enter a valid link (https://…)', eMail: 'Enter a valid email', eDays: 'Enter a number of days from 1 to {max}',
      modalTitle: 'BRIEF', close: 'Close', toTg: 'SEND TO TELEGRAM', toMail: 'SEND BY EMAIL',
      copy: 'COPY THE BRIEF', copied: '✓ COPIED', copyFail: 'Select the text and copy it manually',
      tgLong: 'The brief is long: it was copied to the clipboard — paste it into the chat that just opened.',
      s3: 'LEGAL DISCLAIMER',
      legalRu: 'Advertising for a Russian audience is placed in accordance with Federal Law No. 38-FZ of 13 March 2006 “On Advertising”, ' +
        'including the requirements to label online advertising (erid token) and to report data to the ERIR through an advertising data operator. ' +
        'The advertiser is responsible for the accuracy of the advertisement, for obtaining the erid token and for timely reporting. ' +
        'The platform may refuse a placement if the advertisement is not labelled or breaks the law. The price list is not a public offer: prices and terms are confirmed separately.',
      legalWorld: 'The advertiser is solely responsible for the content, accuracy and legality of the advertisement in every jurisdiction in which it is shown. ' +
        'GILDSPINE does not endorse advertised products or services and is not liable for any loss, damage or claim arising from their use or from third-party websites. ' +
        'GILDSPINE may refuse or remove any placement at its sole discretion. The price list is not a public offer: prices and terms are confirmed separately.'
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

  function t(k, vars) {
    var s = (TXT[lang()] || TXT.ru)[k];
    if (s === undefined) s = k;
    if (vars) Object.keys(vars).forEach(function (n) { s = s.replace('{' + n + '}', vars[n]); });
    return s;
  }

  function L(ru, en) { return lang() === 'en' ? en : ru; }
  function pick(o, ruKey, enKey) { return lang() === 'en' ? (o[enKey] || o[ruKey] || '') : (o[ruKey] || o[enKey] || ''); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function svc(id) {
    for (var i = 0; i < CFG.services.length; i++) if (CFG.services[i].id === id) return CFG.services[i];
    return CFG.services[0];
  }

  function priceDay(s, market) { return market === 'ru' ? s.pricePerDayRub : s.pricePerDayUsd; }

  function num(n) {
    try { return new Intl.NumberFormat(lang() === 'ru' ? 'ru-RU' : 'en-US', { maximumFractionDigits: 2 }).format(n); } catch (e) { return String(n); }
  }

  function money(n, market) { return market === 'ru' ? num(n) + ' ₽' : '$' + num(n); }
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
     СТИЛИ (родной стиль сайта: #0a0a0f, золото #c9a227, багровый #8b0000, JetBrains Mono)
     ========================================================================== */
  var CSS = [
    "#ads-hub-root,#ads-hub-root *,.hb-veil,.hb-veil *{font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important}",
    "#ads-hub-root .hb-ttl,.hb-veil .hb-ttl{font-family:'Cinzel','Cormorant SC',Georgia,serif!important}",
    '#ads-hub-root{display:block;width:100%}',
    '#ads-hub-root .hb{color:#d9cfa8;padding:clamp(1.6rem,4vw,3rem) 0}',
    '#ads-hub-root .hb *,.hb-veil *{box-sizing:border-box}',
    '#ads-hub-root .hb [hidden]{display:none!important}',
    '#ads-hub-root .hb p{max-width:none}',

    /* заголовок */
    '#ads-hub-root .hb-head{text-align:center;margin-bottom:1.6rem}',
    '#ads-hub-root .hb-eyebrow{margin:0 0 .6rem;font-size:.7rem;font-weight:500;letter-spacing:.3em;color:#a45ee0}',
    '#ads-hub-root .hb-h1{margin:0;font-size:clamp(1.6rem,1rem + 2.6vw,2.8rem);font-weight:700;letter-spacing:.14em;line-height:1.25;color:#e9e6df}',
    '#ads-hub-root .hb-sub{margin:.5rem 0 0;font-size:.78rem;font-weight:600;letter-spacing:.34em;color:#c9a227}',
    '#ads-hub-root .hb-lead{max-width:64ch;margin:1rem auto 0!important;font-size:.88rem;line-height:1.7;color:#a09eae}',

    /* переключатель рынка */
    '#ads-hub-root .hb-mkts{display:flex;flex-wrap:wrap;justify-content:center;gap:.6rem;margin:0 0 2.2rem}',
    '#ads-hub-root .hb-mk{min-height:46px;padding:0 1.3rem;font-size:.76rem;font-weight:800;letter-spacing:.06em;color:#c9a227!important;cursor:pointer;background:rgba(10,10,15,.85)!important;',
    'border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important;transition:background .25s,color .25s,border-color .25s;-webkit-tap-highlight-color:transparent}',
    '#ads-hub-root .hb-mk:hover{border-color:#e6c457!important;color:#fff0b8!important}',
    '#ads-hub-root .hb-mk[aria-selected="true"]{color:#0a0a0f!important;border-color:#fff0b8!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important}',
    '#ads-hub-root .hb-mk:focus-visible,#ads-hub-root .hb-go:focus-visible,#ads-hub-root .hb-alt:focus-visible,#ads-hub-root .hb-d:focus-visible,#ads-hub-root .hb-i:focus-visible,.hb-veil button:focus-visible{outline:2px solid #e6c457!important;outline-offset:3px!important}',

    '#ads-hub-root .hb-sec{margin:0 0 clamp(2.4rem,5vw,3.6rem)}',
    '#ads-hub-root .hb-h2{margin:0 0 1.3rem;font-size:.82rem;font-weight:800;letter-spacing:.26em;color:#e6c457}',
    '#ads-hub-root .hb-h2::after{content:"";display:block;width:56px;height:2px;margin-top:.6rem;background:linear-gradient(90deg,#c9a227,transparent)}',

    /* рамки-тарифы */
    '#ads-hub-root .hb-plans{display:grid;gap:1rem;grid-template-columns:1fr}',
    '@media (min-width:700px){#ads-hub-root .hb-plans{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '@media (min-width:1180px){#ads-hub-root .hb-plans{grid-template-columns:repeat(4,minmax(0,1fr))}}',
    '#ads-hub-root .hb-plan{position:relative;display:flex;flex-direction:column;gap:.85rem;padding:1.5rem 1.3rem 1.3rem;min-width:0;',
    'background:linear-gradient(160deg,rgba(201,162,39,.08),#0e0d14 55%)!important;border:1px solid rgba(201,162,39,.38)!important;border-radius:6px!important;',
    'box-shadow:none!important;transition:border-color .3s,transform .3s}',
    '@media (hover:hover){#ads-hub-root .hb-plan:hover{border-color:#e6c457!important;transform:translateY(-3px)}}',
    '#ads-hub-root .hb-plan.is-pop{border-color:#c9a227!important;box-shadow:0 0 28px rgba(201,162,39,.16)!important}',
    '#ads-hub-root .hb-plan.is-sel{border-color:#ffd700!important}',
    '#ads-hub-root .hb-pop{position:absolute;top:-1px;right:14px;padding:.25rem .7rem;font-size:.58rem;font-weight:800;letter-spacing:.16em;color:#0a0a0f;border-radius:0 0 4px 4px;background:linear-gradient(135deg,#fff0b8,#c9a227)}',
    '#ads-hub-root .hb-ribbon{align-self:flex-start;padding:.2rem .65rem;font-size:.6rem;font-weight:800;letter-spacing:.2em;color:#c9a227;border:1px solid rgba(201,162,39,.55);border-radius:2px}',
    '#ads-hub-root .hb-plan h3{margin:0;font-size:1.05rem;font-weight:700;letter-spacing:.06em;line-height:1.3;color:#f1e6bb;overflow-wrap:anywhere}',
    '#ads-hub-root .hb-plan .hb-pd{margin:0;font-size:.78rem;line-height:1.65;color:#a09eae}',
    '#ads-hub-root .hb-price{display:flex;flex-wrap:wrap;align-items:baseline;gap:.3rem .5rem;margin:.2rem 0;padding:.8rem 0;border-top:1px solid rgba(201,162,39,.25);border-bottom:1px solid rgba(201,162,39,.25)}',
    '#ads-hub-root .hb-price b{font-size:clamp(1.6rem,1.2rem + 1vw,2.1rem);font-weight:800;line-height:1;color:#ffd700}',
    '#ads-hub-root .hb-price span{font-size:.68rem;letter-spacing:.08em;color:#8d8670}',
    '#ads-hub-root .hb-feat{margin:0;padding:0;list-style:none;display:grid;gap:.5rem;flex:1 1 auto}',
    '#ads-hub-root .hb-feat li{position:relative;padding-left:1.3rem;font-size:.76rem;line-height:1.55;color:#cfc8ae}',
    '#ads-hub-root .hb-feat li::before{content:"◈";position:absolute;left:0;top:0;font-size:.72rem;color:#c9a227}',
    '#ads-hub-root .hb-note{margin:.9rem 0 0;font-size:.64rem;line-height:1.6;color:#8d8670}',

    /* кнопки */
    '#ads-hub-root .hb-go,.hb-veil .hb-go{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.6rem 1.1rem;font-size:.72rem;font-weight:800;letter-spacing:.1em;line-height:1.3;text-align:center;text-decoration:none;cursor:pointer;',
    'color:#0a0a0f!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important;border:1px solid #fff0b8!important;border-radius:3px!important;box-shadow:none!important;text-transform:none!important;',
    'transition:transform .25s,box-shadow .3s}',
    '@media (hover:hover){#ads-hub-root .hb-go:hover,.hb-veil .hb-go:hover{transform:translateY(-2px);box-shadow:0 0 22px rgba(201,162,39,.5)!important}}',
    '#ads-hub-root .hb-go:active,.hb-veil .hb-go:active{transform:scale(.98)}',
    '#ads-hub-root .hb-alt,.hb-veil .hb-alt{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:.6rem 1.1rem;font-size:.72rem;font-weight:800;letter-spacing:.1em;cursor:pointer;',
    'color:#e6c457!important;background:rgba(10,10,15,.85)!important;border:1px solid rgba(201,162,39,.55)!important;border-radius:3px!important;box-shadow:none!important;transition:border-color .25s,color .25s}',
    '#ads-hub-root .hb-alt:hover,.hb-veil .hb-alt:hover{border-color:#ffd700!important;color:#fff!important}',

    /* бриф */
    '#ads-hub-root .hb-form{padding:clamp(1.1rem,3vw,1.9rem);border:1px solid rgba(201,162,39,.4);border-radius:6px;background:linear-gradient(160deg,rgba(255,255,255,.03),#0e0d14 50%)}',
    '#ads-hub-root .hb-fg{display:grid;gap:1.1rem;grid-template-columns:1fr}',
    '@media (min-width:780px){#ads-hub-root .hb-fg{grid-template-columns:1fr 1fr}#ads-hub-root .hb-wide{grid-column:1 / -1}}',
    '#ads-hub-root .hb-f{display:flex;flex-direction:column;gap:.4rem;min-width:0}',
    '#ads-hub-root .hb-l{font-size:.64rem;font-weight:700;letter-spacing:.1em;color:#c9a227;line-height:1.5}',
    '#ads-hub-root .hb-i{width:100%;min-height:46px;padding:.65rem .8rem;font-size:16px;color:#f1e6bb!important;background:rgba(10,10,15,.92)!important;border:1px solid rgba(201,162,39,.4)!important;border-radius:3px!important;caret-color:#c9a227;box-shadow:none!important}',
    '#ads-hub-root textarea.hb-i{min-height:100px;resize:vertical;line-height:1.55}',
    '@media (min-width:780px){#ads-hub-root .hb-i{font-size:.84rem}}',
    '#ads-hub-root .hb-i:focus{border-color:#ffd700!important;outline:none!important}',
    '#ads-hub-root .hb-i.is-bad{border-color:#e03a3a!important}',
    '#ads-hub-root .hb-err{margin:0;font-size:.62rem;color:#ff6a6a}',

    /* оплата и срок */
    '#ads-hub-root .hb-pay{display:grid;gap:.5rem}',
    '#ads-hub-root .hb-radio{display:flex;align-items:flex-start;gap:.65rem;padding:.7rem .8rem;font-size:.76rem;line-height:1.5;color:#d9cfa8;cursor:pointer;border:1px solid rgba(201,162,39,.3);border-radius:3px;background:rgba(10,10,15,.6)}',
    '#ads-hub-root .hb-radio input{margin-top:.15rem;accent-color:#c9a227;width:18px;height:18px;flex:0 0 18px}',
    '#ads-hub-root .hb-radio.is-on{border-color:#c9a227;background:rgba(201,162,39,.07)}',
    '#ads-hub-root .hb-days{display:flex;flex-wrap:wrap;gap:.5rem}',
    '#ads-hub-root .hb-d{min-height:44px;min-width:88px;padding:0 1rem;font-size:.74rem;font-weight:800;letter-spacing:.06em;color:#c9a227!important;cursor:pointer;background:rgba(10,10,15,.85)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important}',
    '#ads-hub-root .hb-d:hover{border-color:#ffd700!important}',
    '#ads-hub-root .hb-d[aria-pressed="true"]{color:#0a0a0f!important;border-color:#fff0b8!important;background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227)!important}',

    '#ads-hub-root .hb-erid{grid-column:1 / -1;display:grid;gap:.9rem;padding:1.1rem;border:1px solid rgba(139,0,0,.65);border-radius:4px;background:rgba(139,0,0,.08)}',
    '#ads-hub-root .hb-h4{margin:0;font-size:.68rem;font-weight:800;letter-spacing:.2em;color:#ff8a8a}',

    '#ads-hub-root .hb-sum{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.6rem 1rem;margin:1.3rem 0 1rem;padding:1rem 1.2rem;border:1px solid rgba(255,215,0,.5);border-radius:4px;background:rgba(255,215,0,.05)}',
    '#ads-hub-root .hb-sum span{font-size:.68rem;font-weight:800;letter-spacing:.22em;color:#c9a227}',
    '#ads-hub-root .hb-sum b{display:block;text-align:right;font-size:clamp(1.4rem,1rem + 1.4vw,2rem);font-weight:800;color:#ffd700}',
    '#ads-hub-root .hb-sum small{display:block;text-align:right;font-size:.64rem;letter-spacing:.04em;color:#8d8670}',
    '#ads-hub-root .hb-fix{margin:.8rem 0 0;font-size:.7rem;color:#ff6a6a}',

    /* окно с брифом */
    'html.hb-lock,html.hb-lock body{overflow:hidden}',
    '.hb-veil{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100060;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(6,5,10,.94);',
    'opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}',
    '.hb-veil.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.hb-win{position:relative;display:flex;flex-direction:column;width:780px;max-width:calc(100vw - 24px);max-height:100%;overflow:hidden;border-radius:6px;color:#d9cfa8;',
    'background:#0d0c13!important;border:1px solid rgba(201,162,39,.65)!important;box-shadow:0 20px 56px rgba(0,0,0,.7)!important;transform:translate3d(0,14px,0) scale(.97);transition:transform .32s cubic-bezier(.22,1,.36,1)}',
    '.hb-veil.is-open .hb-win{transform:none}',
    '.hb-mh{display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:1rem 1.1rem;border-bottom:1px solid rgba(201,162,39,.3)}',
    '.hb-mh h2{margin:0;font-size:.9rem;font-weight:800;letter-spacing:.2em;color:#ffd700;overflow-wrap:anywhere}',
    '.hb-x{display:grid;place-items:center;width:40px;height:40px;padding:0;font-size:1.3rem;line-height:1;color:#c9a227!important;cursor:pointer;background:rgba(10,10,15,.85)!important;border:1px solid rgba(201,162,39,.5)!important;border-radius:3px!important;box-shadow:none!important}',
    '.hb-x:hover{color:#fff!important;border-color:#c9a227!important}',
    '.hb-brief{flex:1 1 auto;min-height:0;margin:0;padding:1rem 1.1rem;overflow:auto;-webkit-overflow-scrolling:touch;white-space:pre-wrap;word-break:break-word;font-size:.74rem;line-height:1.7;color:#e9e0c0;background:rgba(0,0,0,.28)}',
    '.hb-ma{display:flex;flex-wrap:wrap;gap:.6rem;padding:.9rem 1.1rem 1.1rem;border-top:1px solid rgba(201,162,39,.3)}',
    '.hb-ma .hb-go,.hb-ma .hb-alt{flex:1 1 200px}',
    '.hb-toast{flex:1 0 100%;margin:0;min-height:1em;font-size:.68rem;color:#e6c457}',

    /* дисклеймер */
    '#ads-hub-root .hb-legal{padding:1.1rem 1.2rem;border:1px solid rgba(139,0,0,.6);border-radius:4px;background:rgba(139,0,0,.08)}',
    '#ads-hub-root .hb-legal p{margin:0;font-size:.74rem;line-height:1.75;color:#bdb8a3}',

    '@media (prefers-reduced-motion:reduce){#ads-hub-root *,.hb-veil,.hb-win{transition-duration:.01ms!important}}',
    '@media print{.hb-veil{display:none!important}}'
  ].join('');

  function injectStyle() {
    if (doc.getElementById('hb-style')) return;
    var s = doc.createElement('style');
    s.id = 'hb-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     СОСТОЯНИЕ И ПАРАМЕТРЫ URL
     ========================================================================== */
  var st = {
    market: 'world',                                   // по умолчанию открыт рынок «ВЕСЬ МИР»
    orderNo: '',
    form: {
      service: 'card', payment: '', days: '14', start: '', project: '', category: 'music', url: '', adText: '', creative: '',
      person: '', tg: '', email: '', eridMode: 'have', erid: '', advertiser: '', comments: ''
    }
  };
  var ui = {};
  var lastFocus = null;
  var wantScroll = false;

  function readUrl() {
    var q = null;
    try { q = new URLSearchParams(window.location.search); } catch (e) { q = null; }
    if (q) {
      var m = (q.get('market') || '').toLowerCase();
      st.market = m === 'ru' ? 'ru' : 'world';
      var slot = (q.get('slot') || '').toLowerCase();
      for (var i = 0; i < CFG.services.length; i++) {
        if (CFG.services[i].id === slot) { st.form.service = slot; wantScroll = true; }
      }
    }
    if ((window.location.hash || '').toLowerCase() === '#brief') wantScroll = true;
  }

  function syncUrl() {
    try {
      var u = new URL(window.location.href);
      u.searchParams.set('market', st.market);
      window.history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { /* адрес не обновляем */ }
  }

  function methods() { return CFG.paymentMethods[st.market] || []; }

  function ensurePayment() {
    var list = methods();
    if (list.indexOf(st.form.payment) === -1) st.form.payment = list[0] || '';
  }

  function daysValue() {
    var n = parseInt(st.form.days, 10);
    return isFinite(n) && n >= 1 && n <= MAX_DAYS ? n : 0;
  }

  function totalValue() {
    return priceDay(svc(st.form.service), st.market) * daysValue();
  }

  /* ==========================================================================
     ПРАЙС-ЛИСТ
     ========================================================================== */
  function plans() {
    var sec = el('section', 'hb-sec');
    sec.appendChild(el('h2', 'hb-h2', t('s1')));
    var grid = el('div', 'hb-plans');
    CFG.services.forEach(function (s) {
      var c = el('article', 'hb-plan' + (s.isPopular ? ' is-pop' : '') + (s.id === st.form.service ? ' is-sel' : ''));
      if (s.isPopular) c.appendChild(el('span', 'hb-pop', t('popular')));
      c.appendChild(el('span', 'hb-ribbon', pick(s, 'badgeRu', 'badgeEn')));
      c.appendChild(el('h3', 'hb-ttl', pick(s, 'titleRu', 'titleEn')));
      c.appendChild(el('p', 'hb-pd', pick(s, 'descRu', 'descEn')));

      var price = el('div', 'hb-price');
      price.appendChild(el('b', null, money(priceDay(s, st.market), st.market)));
      price.appendChild(el('span', null, t('perDay')));
      c.appendChild(price);

      var ul = el('ul', 'hb-feat');
      (lang() === 'en' ? s.featuresEn : s.featuresRu).forEach(function (f) { ul.appendChild(el('li', null, f)); });
      c.appendChild(ul);

      var b = el('button', 'hb-go', t('choose'));
      b.type = 'button';
      b.addEventListener('click', function () { st.form.service = s.id; render(); scrollToBrief(); });
      c.appendChild(b);
      grid.appendChild(c);
    });
    sec.appendChild(grid);
    sec.appendChild(el('p', 'hb-note', t('priceNote', { cur: st.market === 'ru' ? 'RUB (₽)' : 'USD ($)' })));
    return sec;
  }

  function scrollToBrief() {
    var node = doc.getElementById('brief');
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });     // намеренная прокрутка страницы к форме
  }

  /* ==========================================================================
     БРИФ-КАЛЬКУЛЯТОР
     ========================================================================== */
  function field(name, labelText, control, wide) {
    var w = el('div', 'hb-f' + (wide ? ' hb-wide' : ''));
    var l = el('label', 'hb-l', labelText);
    l.setAttribute('for', 'hb-' + name);
    control.id = 'hb-' + name;
    control.name = name;
    w.appendChild(l);
    w.appendChild(control);
    var err = el('p', 'hb-err');
    err.setAttribute('data-err', name);
    w.appendChild(err);
    return w;
  }

  function clearErr(name, control) {
    var p = root.querySelector('[data-err="' + name + '"]');
    if (p) p.textContent = '';
    if (control) control.classList.remove('is-bad');
  }

  function inputEl(name, type, ph) {
    var i = el('input', 'hb-i');
    i.type = type || 'text';
    i.value = st.form[name] || '';
    if (ph) i.placeholder = ph;
    i.addEventListener('input', function () { st.form[name] = i.value; clearErr(name, i); });
    return i;
  }

  function areaEl(name, rows) {
    var a = el('textarea', 'hb-i');
    a.rows = rows || 3;
    a.value = st.form[name] || '';
    a.addEventListener('input', function () { st.form[name] = a.value; clearErr(name, a); });
    return a;
  }

  function selectEl(options, value, onChange) {
    var s = el('select', 'hb-i');
    options.forEach(function (o) {
      var op = el('option', null, o[1]);
      op.value = o[0];
      if (String(o[0]) === String(value)) op.selected = true;
      s.appendChild(op);
    });
    s.addEventListener('change', function () { onChange(s.value); });
    return s;
  }

  // способ оплаты: для Мира — только криптовалюта; для РФ — реквизиты / СБП или криптовалюта
  function paymentField() {
    var wrap = el('div', 'hb-f hb-wide');
    wrap.appendChild(el('span', 'hb-l', t('fPay')));
    var box = el('div', 'hb-pay');
    var list = methods();
    list.forEach(function (m, idx) {
      var lab = el('label', 'hb-radio' + (st.form.payment === m ? ' is-on' : ''));
      var r = doc.createElement('input');
      r.type = 'radio';
      r.name = 'payment';
      r.value = String(idx);
      r.checked = st.form.payment === m;
      r.disabled = list.length === 1;
      r.addEventListener('change', function () {
        st.form.payment = m;
        Array.prototype.forEach.call(box.children, function (c) { c.classList.toggle('is-on', c === lab); });
      });
      lab.appendChild(r);
      lab.appendChild(el('span', null, m));
      box.appendChild(lab);
    });
    wrap.appendChild(box);
    if (list.length === 1) wrap.appendChild(el('p', 'hb-note', t('payOnly')));
    return wrap;
  }

  function termField() {
    var wrap = el('div', 'hb-f hb-wide');
    wrap.appendChild(el('span', 'hb-l', t('fTerm')));
    var row = el('div', 'hb-days');
    ui.quick = [];
    QUICK_DAYS.forEach(function (d) {
      var b = el('button', 'hb-d', d + ' ' + t('days'));
      b.type = 'button';
      b.addEventListener('click', function () {
        st.form.days = String(d);
        ui.days.value = String(d);
        clearErr('days', ui.days);
        syncDays();
        updateTotal();
      });
      b.setAttribute('data-d', String(d));
      row.appendChild(b);
      ui.quick.push(b);
    });
    wrap.appendChild(row);

    var custom = el('div', 'hb-f');
    var lab = el('label', 'hb-l', t('fCustom'));
    lab.setAttribute('for', 'hb-days');
    ui.days = el('input', 'hb-i');
    ui.days.id = 'hb-days';
    ui.days.name = 'days';
    ui.days.type = 'text';
    ui.days.inputMode = 'numeric';
    ui.days.setAttribute('pattern', '[0-9]*');
    ui.days.placeholder = t('fCustomPh');
    ui.days.value = st.form.days;
    ui.days.addEventListener('input', function () {
      var v = ui.days.value.replace(/\D/g, '').slice(0, 5);          // только цифры, любое число дней
      if (v !== ui.days.value) ui.days.value = v;
      st.form.days = v;
      clearErr('days', ui.days);
      syncDays();
      updateTotal();
    });
    var err = el('p', 'hb-err');
    err.setAttribute('data-err', 'days');
    custom.appendChild(lab);
    custom.appendChild(ui.days);
    custom.appendChild(err);
    wrap.appendChild(custom);
    return wrap;
  }

  function syncDays() {
    if (!ui.quick) return;
    ui.quick.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-d') === String(st.form.days) ? 'true' : 'false');
    });
  }

  function updateTotal() {
    if (!ui.sumVal) return;
    var s = svc(st.form.service);
    var d = daysValue();
    var p = priceDay(s, st.market);
    ui.sumVal.textContent = d ? money(p * d, st.market) : '—';
    ui.sumSub.textContent = d ? t('totalCalc', { days: d, price: money(p, st.market), sum: money(p * d, st.market) }) : '';
    ui.sumNote.hidden = s.id !== 'collab';
  }

  function syncErid() {
    var have = st.form.eridMode === 'have';
    if (ui.eridField) ui.eridField.hidden = !have;
    if (ui.advLabel) ui.advLabel.textContent = have ? t('advHave') : t('advNeed');
  }

  // маркировка рекламы — только для рынка РФ
  function eridBlock() {
    var box = el('div', 'hb-erid');
    box.appendChild(el('h4', 'hb-h4', t('marking')));
    ['have', 'need'].forEach(function (mode) {
      var lab = el('label', 'hb-radio' + (st.form.eridMode === mode ? ' is-on' : ''));
      var r = doc.createElement('input');
      r.type = 'radio';
      r.name = 'eridMode';
      r.value = mode;
      r.checked = st.form.eridMode === mode;
      r.addEventListener('change', function () {
        st.form.eridMode = mode;
        Array.prototype.forEach.call(box.querySelectorAll('.hb-radio'), function (c) { c.classList.toggle('is-on', c === lab); });
        syncErid();
      });
      lab.appendChild(r);
      lab.appendChild(el('span', null, t(mode === 'have' ? 'eridHave' : 'eridNeed')));
      box.appendChild(lab);
    });
    ui.eridField = field('erid', t('eridToken'), inputEl('erid', 'text'), false);
    var advField = field('advertiser', t('advHave'), inputEl('advertiser', 'text'), false);
    ui.advLabel = advField.querySelector('label');
    box.appendChild(ui.eridField);
    box.appendChild(advField);
    box.appendChild(el('p', 'hb-note', t('eridNote')));
    syncErid();
    return box;
  }

  function briefForm() {
    var sec = el('section', 'hb-sec');
    sec.id = 'brief';
    sec.appendChild(el('h2', 'hb-h2', t('s2')));
    var form = el('div', 'hb-form');
    var g = el('div', 'hb-fg');

    g.appendChild(field('service', t('fService'), selectEl(CFG.services.map(function (s) {
      return [s.id, pick(s, 'titleRu', 'titleEn') + ' — ' + money(priceDay(s, st.market), st.market) + ' / ' + t('perDay')];
    }), st.form.service, function (v) { st.form.service = v; render(); }), true));

    g.appendChild(paymentField());
    g.appendChild(termField());

    var start = inputEl('start', 'date');
    start.min = todayIso();
    g.appendChild(field('start', t('fStart'), start, false));
    g.appendChild(field('project', t('fProject'), inputEl('project', 'text'), false));
    g.appendChild(field('category', t('fCategory'), selectEl([
      ['music', t('cMusic')], ['book', t('cBook')], ['games', t('cGames')], ['brand', t('cBrand')], ['channel', t('cChannel')], ['other', t('cOther')]
    ], st.form.category, function (v) { st.form.category = v; }), false));
    g.appendChild(field('url', t('fUrl'), inputEl('url', 'url', 'https://'), false));
    g.appendChild(field('adText', t('fText'), areaEl('adText', 4), true));
    g.appendChild(field('creative', t('fCreative'), inputEl('creative', 'url', 'https://'), true));
    g.appendChild(field('person', t('fPerson'), inputEl('person', 'text'), false));
    g.appendChild(field('tg', t('fTg'), inputEl('tg', 'text', '@username'), false));
    g.appendChild(field('email', t('fEmail'), inputEl('email', 'email', 'name@example.com'), false));

    if (st.market === 'ru') g.appendChild(eridBlock());
    else { ui.eridField = null; ui.advLabel = null; }

    g.appendChild(field('comments', t('fComments'), areaEl('comments', 3), true));
    form.appendChild(g);

    // итоговая цена пересчитывается при любом изменении услуги, срока и рынка
    var sum = el('div', 'hb-sum');
    sum.appendChild(el('span', null, t('total')));
    var right = el('div');
    ui.sumVal = el('b');
    ui.sumSub = el('small');
    ui.sumNote = el('small', null, t('totalPrelim'));
    right.appendChild(ui.sumVal);
    right.appendChild(ui.sumSub);
    right.appendChild(ui.sumNote);
    sum.appendChild(right);
    form.appendChild(sum);
    syncDays();
    updateTotal();

    var go = el('button', 'hb-go', t('make'));
    go.type = 'button';
    go.style.width = '100%';
    go.style.minHeight = '56px';
    go.addEventListener('click', onMake);
    form.appendChild(go);
    ui.fix = el('p', 'hb-fix');
    ui.fix.hidden = true;
    form.appendChild(ui.fix);

    sec.appendChild(form);
    return sec;
  }

  /* ---------- проверка формы ---------- */
  function validate() {
    var f = st.form;
    var e = {};
    function req(n) { if (!String(f[n] || '').trim()) e[n] = t('eReq'); }
    if (!daysValue()) e.days = t('eDays', { max: MAX_DAYS });
    req('start'); req('project'); req('adText'); req('person');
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
    if (first) first.focus();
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
    var s = svc(f.service);
    var ru = st.market === 'ru';
    var d = daysValue();
    var p = priceDay(s, st.market);
    var tg = String(f.tg || '').trim();
    if (tg && tg.charAt(0) !== '@') tg = '@' + tg;
    var nowStr = '';
    try { nowStr = new Date().toLocaleString(lang() === 'ru' ? 'ru-RU' : 'en-US'); } catch (e) { nowStr = new Date().toISOString(); }
    var bar = '════════════════════════════════════════';
    var line = '────────────────────────────────────────';
    var o = [];

    o.push(bar);
    o.push(L('ЗАЯВКА НА РЕКЛАМУ · GILDSPINE', 'ADVERTISING REQUEST · GILDSPINE'));
    o.push(bar);
    o.push(L('№ заявки: ', 'Request No.: ') + st.orderNo);
    o.push(L('Дата формирования: ', 'Created: ') + nowStr);
    o.push('');

    o.push(L('1. РЫНОК И ВАЛЮТА', '1. MARKET AND CURRENCY'));
    o.push(line);
    o.push('   ' + (ru ? L('Россия (РФ), валюта: RUB (₽)', 'Russia (RF), currency: RUB (₽)') : L('Весь мир (WORLD), валюта: USD ($)', 'World, currency: USD ($)')));
    o.push('');

    o.push(L('2. УСЛУГА И РАСЧЁТ СТОИМОСТИ', '2. SERVICE AND PRICE CALCULATION'));
    o.push(line);
    o.push('   ' + L('Услуга: ', 'Service: ') + pick(s, 'titleRu', 'titleEn'));
    o.push('   ' + L('Цена за 1 день: ', 'Price per 1 day: ') + money(p, st.market));
    o.push('   ' + L('Срок размещения: ', 'Term: ') + d + ' ' + L('дн.', 'days'));
    o.push('   ' + L('Желаемая дата старта: ', 'Desired start date: ') + fmtDate(f.start));
    o.push('   ' + L('ИТОГО: ', 'TOTAL: ') + d + ' × ' + money(p, st.market) + ' = ' + money(p * d, st.market));
    if (s.id === 'collab') o.push('   ' + t('totalPrelim'));
    o.push('');

    o.push(L('3. СПОСОБ ОПЛАТЫ', '3. PAYMENT METHOD'));
    o.push(line);
    o.push('   ' + f.payment);
    o.push('');

    o.push(L('4. ОБЪЕКТ РЕКЛАМЫ', '4. ADVERTISED OBJECT'));
    o.push(line);
    o.push('   ' + L('Проект / бренд: ', 'Project / brand: ') + f.project);
    o.push('   ' + L('Категория: ', 'Category: ') + categoryLabel(f.category));
    o.push('   ' + L('Целевая ссылка: ', 'Target link: ') + f.url);
    o.push('');

    o.push(L('5. ТЕКСТ / ОПИСАНИЕ ДЛЯ РАЗМЕЩЕНИЯ', '5. TEXT / DESCRIPTION FOR THE PLACEMENT'));
    o.push(line);
    o.push('   ' + f.adText);
    o.push('');

    o.push(L('6. КРЕАТИВ / МЕДИА', '6. CREATIVE / MEDIA'));
    o.push(line);
    o.push('   ' + (String(f.creative || '').trim() || L('не указан', 'not provided')));
    o.push('');

    o.push(L('7. КОНТАКТЫ ЗАКАЗЧИКА', '7. CUSTOMER CONTACTS'));
    o.push(line);
    o.push('   ' + L('Имя: ', 'Name: ') + f.person);
    o.push('   Telegram: ' + (tg || '—'));
    o.push('   Email: ' + f.email);
    o.push('');

    var n = 8;
    if (ru) {
      o.push(n + '. МАРКИРОВКА РЕКЛАМЫ (ФЗ-38 «О РЕКЛАМЕ»)');
      o.push(line);
      if (f.eridMode === 'have') {
        o.push('   Статус: токен erid уже есть');
        o.push('   Токен erid: ' + f.erid);
        o.push('   Рекламодатель (ИНН / наименование): ' + f.advertiser);
      } else {
        o.push('   Статус: требуется оформление токена erid в ОРД');
        o.push('   Рекламодатель (ИНН / ФИО ИП или наименование ООО): ' + f.advertiser);
      }
      o.push('');
      n++;
    }

    o.push(n + '. ' + L('КОММЕНТАРИИ', 'COMMENTS'));
    o.push(line);
    o.push('   ' + (String(f.comments || '').trim() || L('нет', 'none')));
    o.push('');
    n++;

    o.push(n + '. ' + L('ЮРИДИЧЕСКОЕ ПОДТВЕРЖДЕНИЕ', 'LEGAL CONFIRMATION'));
    o.push(line);
    if (ru) {
      o.push('   Заказчик подтверждает, что несёт ответственность за соответствие рекламы ФЗ-38 «О рекламе», в том числе за маркировку (токен erid) и передачу сведений в ЕРИР. Реклама без токена erid не размещается.');
    } else {
      o.push('   The customer confirms sole responsibility for the content and legality of the advertisement. GILDSPINE is not liable for any loss or claim arising from the placement.');
    }
    o.push(bar);
    return o.join('\n');
  }

  /* ==========================================================================
     ОКНО С БРИФОМ
     ========================================================================== */
  function buildModal() {
    if (ui.veil) return;
    ui.veil = el('div', 'hb-veil');
    ui.veil.setAttribute('aria-hidden', 'true');
    ui.win = el('div', 'hb-win');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    var head = el('div', 'hb-mh');
    ui.mTitle = el('h2', 'hb-ttl');
    ui.mX = el('button', 'hb-x', '×');
    ui.mX.type = 'button';
    ui.mX.addEventListener('click', closeModal);
    head.appendChild(ui.mTitle);
    head.appendChild(ui.mX);

    ui.pre = el('pre', 'hb-brief');
    ui.pre.tabIndex = 0;

    var act = el('div', 'hb-ma');
    ui.bTg = el('button', 'hb-go');
    ui.bTg.type = 'button';
    ui.bTg.addEventListener('click', sendTelegram);
    ui.bMail = el('button', 'hb-alt');
    ui.bMail.type = 'button';
    ui.bMail.addEventListener('click', sendEmail);
    ui.bCopy = el('button', 'hb-alt');
    ui.bCopy.type = 'button';
    ui.bCopy.addEventListener('click', copyBrief);
    ui.toast = el('p', 'hb-toast');
    ui.toast.setAttribute('aria-live', 'polite');
    act.appendChild(ui.bTg);
    act.appendChild(ui.bMail);
    act.appendChild(ui.bCopy);
    act.appendChild(ui.toast);

    ui.win.appendChild(head);
    ui.win.appendChild(ui.pre);
    ui.win.appendChild(act);
    ui.veil.appendChild(ui.win);
    doc.body.appendChild(ui.veil);

    ui.veil.addEventListener('pointerdown', function (e) { if (e.target === ui.veil) closeModal(); });
    ui.veil.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(ui.veil.querySelectorAll('button, [tabindex="0"]'), function (n) { return n.offsetParent !== null; });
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

  function onMake() {
    var e = validate();
    if (showErrors(e)) { ui.fix.textContent = t('fix'); ui.fix.hidden = false; return; }
    ui.fix.hidden = true;
    if (!st.orderNo) st.orderNo = makeOrderNo();
    ui.briefText = buildBrief();
    buildModal();
    lastFocus = doc.activeElement;
    fillModal();
    ui.toast.textContent = '';
    ui.veil.setAttribute('aria-hidden', 'false');
    html.classList.add('hb-lock');
    window.requestAnimationFrame(function () {
      ui.veil.classList.add('is-open');
      window.setTimeout(function () { if (ui.veil.classList.contains('is-open')) ui.bTg.focus({ preventScroll: true }); }, 120);
    });
  }

  function closeModal() {
    if (!ui.veil || !ui.veil.classList.contains('is-open')) return;
    ui.veil.classList.remove('is-open');
    ui.veil.setAttribute('aria-hidden', 'true');
    html.classList.remove('hb-lock');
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
     СБОРКА СТРАНИЦЫ
     ========================================================================== */
  function head() {
    var h = el('header', 'hb-head');
    h.appendChild(el('p', 'hb-eyebrow', t('eyebrow')));
    h.appendChild(el('h1', 'hb-h1 hb-ttl', t('title')));
    h.appendChild(el('p', 'hb-sub', t('sub')));
    h.appendChild(el('p', 'hb-lead', t('lead')));
    return h;
  }

  function market() {
    var wrap = el('div', 'hb-mkts');
    wrap.setAttribute('role', 'tablist');
    wrap.setAttribute('aria-label', t('tabs'));
    [['world', t('tabWorld')], ['ru', t('tabRu')]].forEach(function (m) {
      var b = el('button', 'hb-mk', m[1]);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', st.market === m[0] ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (st.market === m[0]) return;
        st.market = m[0];
        ensurePayment();
        syncUrl();
        render();
      });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function legal() {
    var sec = el('section', 'hb-sec');
    sec.appendChild(el('h2', 'hb-h2', t('s3')));
    var box = el('div', 'hb-legal');
    box.appendChild(el('p', null, st.market === 'ru' ? t('legalRu') : t('legalWorld')));
    sec.appendChild(box);
    return sec;
  }

  function render() {
    ensurePayment();
    root.textContent = '';
    var wrap = el('div', 'hb');
    wrap.appendChild(head());
    wrap.appendChild(market());
    wrap.appendChild(plans());
    wrap.appendChild(briefForm());
    wrap.appendChild(legal());
    root.appendChild(wrap);
  }

  function init() {
    injectStyle();
    readUrl();
    ensurePayment();
    render();
    if (wantScroll) window.setTimeout(scrollToBrief, 120);   // слот из ссылки уже подставлен — показываем форму
  }

  // язык изменился: страница перерисовывается, введённые данные сохраняются; бриф в открытом окне переводится
  function onLang() {
    render();
    if (ui.veil && ui.veil.classList.contains('is-open')) {
      ui.briefText = buildBrief();
      fillModal();
    }
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (LANG_KEYS.indexOf(e.key) !== -1) onLang(); });

  init();

  window.GildspineAdsHub = {
    version: '2.0.0',
    config: CFG,
    setMarket: function (m) { st.market = m === 'ru' ? 'ru' : 'world'; ensurePayment(); syncUrl(); render(); },
    selectService: function (id) { st.form.service = svc(id).id; render(); scrollToBrief(); }
  };
   // Синхронизация прайса и брифа с верхними кнопками смены языка RU / EN
(function () {
  function syncAdsLang() {
    var lang = (window.GildspineI18n && window.GildspineI18n.getLang)
      ? window.GildspineI18n.getLang()
      : (localStorage.getItem('gildspine-lang') || localStorage.getItem('gildspine_lang') || 'ru');

    // Если в ads-hub.js есть функция перерисовки render() — вызываем её
    if (typeof render === 'function') {
      try { render(); } catch (e) {}
    }

    // Переводим юридический дисклеймер для вкладки World на русский, если выбран язык RU
    if (lang === 'ru') {
      document.querySelectorAll('#ads-hub-root p, #ads-hub-root div').forEach(function (el) {
        if (el.children.length === 0 && el.textContent && el.textContent.indexOf('The advertiser is solely responsible') !== -1) {
          el.textContent = 'Рекламодатель несёт полную ответственность за содержание, достоверность и законность рекламы в каждой юрисдикции, где она демонстрируется. GILDSPINE не гарантирует качество рекламируемых продуктов или услуг и не несёт ответственности за любой ущерб, возникший в результате их использования. GILDSPINE вправе отказать в размещении или удалить его по собственному усмотрению. Прайс-лист не является публичной офертой: итоговая стоимость и условия подтверждаются отдельно.';
        }
      });
    }
  }

  document.addEventListener('gildspine:languagechange', function () {
    setTimeout(syncAdsLang, 30);
  });
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-set-lang]')) {
      setTimeout(syncAdsLang, 40);
    }
  });
  setTimeout(syncAdsLang, 120);
})();
})();
