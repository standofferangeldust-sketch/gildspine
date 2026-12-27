/* ==========================================================================
   GILDSPINE — Stay Gold
   js/social-icons.js · Золотые логотипы соцсетей + окно-шлюз с документами и согласием
                          (index.html, about.html — контейнер #social-groups)

   • Сохраняет строчный вид кнопок в блоках «РОССИЯ» и «ВЕСЬ МИР»;
   • вместо буквенных квадратиков (VK, TG, YT, TT, DC, PI) ставит золотой SVG-логотип
     (#c9a227, ~20×20 px) рядом с чистым названием;
   • клик по ЛЮБОЙ ссылке внутри #social-groups перехватывается в фазе захвата:
     переход останавливается и открывается окно-шлюз — описание, картинка / GIF,
     дисклеймер, документы (.docx / .pdf) для скачивания, обязательная галочка согласия
     и кнопка «ПЕРЕЙТИ НА ВНЕШНИЙ РЕСУРС», недоступная, пока галочка не поставлена;
   • MutationObserver следит за перерисовкой блока и оформляет новые кнопки заново;
   • язык RU / EN — из localStorage («gildspine-lang»).

   Подключение: <script src="js/social-icons.js" defer></script>
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineSocialIcons) return;

  /* ==========================================================================
     ★★★ НАСТРОЙКИ: SOCIAL_GATE_DATA — МЕНЯЙТЕ ЗДЕСЬ ★★★

     Ключи: vk, telegramRu, telegramGlobal, youtube, tiktok, discord, pinterest и
     fallback (для любых других ссылок внутри #social-groups).
     Telegram различается по блоку: telegramRu — в блоке «РОССИЯ», telegramGlobal — в
     «ВЕСЬ МИР». Для остальных площадок можно задать отдельные настройки по регионам,
     добавив ключи с суффиксом Ru / Global (например, youtubeRu и youtubeGlobal);
     если такого ключа нет — берётся общий (youtube).

     Поля каждой соцсети:
       name — чистое название: "VK", "Telegram", "YouTube", "TikTok", "Discord", "Pinterest";
       image — путь к вашей картинке или GIF ('assets/images/social/tg.jpg' или .gif).
                  Пока файла нет — окно покажет стильную рамку-заглушку;
       descRu / descEn — ваше описание площадки;
       legalRu / legalEn — текст дисклеймера и отказа от ответственности в окне;
       docs — прикреплённые документы для скачивания. Формат одного файла:
                  { titleRu: 'Дисклеймер (DOCX)', titleEn: 'Disclaimer (DOCX)',
                    fileUrl: 'assets/docs/disclaimer.docx', tag: 'DOCX' }
                  Можно указать свои пути для каждой площадки (РФ и мир) или оставить [].
       url — (необязательно) адрес для кнопки перехода; по умолчанию — ссылка самой кнопки.
     ВАЖНО: тексты дисклеймера ниже — шаблон; покажите их юристу перед публикацией.
     ========================================================================== */
  var LEGAL_RU = 'Переходя по ссылке, вы покидаете сайт GILDSPINE и попадаете на внешний информационный ресурс третьей стороны. ' +
    'Автор не контролирует содержимое, правила, политику конфиденциальности и доступность этого ресурса и не несёт ответственности ' +
    'за любые прямые или косвенные убытки, возникшие в связи с его использованием. Все действия на внешней площадке вы совершаете ' +
    'самостоятельно, на свой риск и в соответствии с правилами этой площадки и законодательством вашей страны.';
  var LEGAL_EN = 'By following the link you leave the GILDSPINE website and enter an external third-party information resource. ' +
    'The author does not control the content, rules, privacy policy or availability of that resource and is not liable ' +
    'for any direct or indirect losses arising from its use. You act on the external platform on your own initiative, at your own risk ' +
    'and in accordance with that platform’s rules and the laws of your country.';

  // стандартный набор документов; замените пути на свои .docx / .pdf (или поставьте [])
  function stdDocs() {
    return [
      { titleRu: 'Дисклеймер (DOCX)', titleEn: 'Disclaimer (DOCX)', fileUrl: 'assets/docs/disclaimer.docx', tag: 'DOCX' },
      { titleRu: 'Отказ от ответственности (DOCX)', titleEn: 'Limitation of Liability (DOCX)', fileUrl: 'assets/docs/liability.docx', tag: 'DOCX' }
    ];
  }

  var SOCIAL_GATE_DATA = {
    vk: {
      name: 'VK', image: 'assets/images/social/vk.jpg',
      descRu: 'Главный очаг сообщества: новости, закрытые заметки, обсуждения и первые анонсы релизов для русскоязычных адептов.',
      descEn: 'The hearth of the community: news, sealed notes, discussions and first release announcements for Russian-speaking adepts.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: stdDocs()
    },
    telegramRu: {
      name: 'Telegram', image: 'assets/images/social/tg.jpg',
      descRu: 'Быстрый сигнал из мира GILDSPINE: анонсы, фрагменты глав, голосовые заметки и закрытые находки.',
      descEn: 'The fastest signal from the world of GILDSPINE: announcements, chapter fragments, voice notes and sealed finds.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: stdDocs()
    },
    telegramGlobal: {
      name: 'Telegram', image: 'assets/images/social/tg.jpg',
      descRu: 'Международный канал GILDSPINE: анонсы, фрагменты глав и закрытые находки для читателей по всему миру.',
      descEn: 'The international GILDSPINE channel: announcements, chapter fragments and sealed finds for readers around the world.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: stdDocs()
    },
    youtube: {
      name: 'YouTube', image: 'assets/images/social/youtube.jpg',
      descRu: 'Клипы, лирик-видео, длинные миры и записи творческого процесса — всё, что требует экрана и тишины.',
      descEn: 'Music videos, lyric videos, long-form worlds and recordings of the creative process — all that needs a screen and silence.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: stdDocs()
    },
    tiktok: {
      name: 'TikTok', image: 'assets/images/social/tiktok.gif',
      descRu: 'Короткие вспышки частот: обрывки треков, визуальные ритуалы и закулисье создания вселенной.',
      descEn: 'Short flashes of frequency: track snippets, visual rituals and a glimpse behind the making of the universe.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: stdDocs()
    },
    discord: {
      name: 'Discord', image: 'assets/images/social/discord.gif',
      descRu: 'Живое святилище фанатов: голосовые комнаты, теории, ролевые ритуалы и разговоры допоздна.',
      descEn: 'The living sanctuary of fans: voice rooms, theories, role-play rituals and conversations deep into the night.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: stdDocs()
    },
    pinterest: {
      name: 'Pinterest', image: 'assets/images/social/pinterest.jpg',
      descRu: 'Мудборды вселенной: арты, референсы и атмосфера Раскола, собранные в доски для вдохновения.',
      descEn: 'Mood boards of the universe: art, references and the atmosphere of the Rift, gathered into boards of inspiration.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: stdDocs()
    },
    // универсальный запасной вариант для любых других ссылок внутри #social-groups
    fallback: {
      name: '', image: '',
      descRu: 'Официальная площадка проекта GILDSPINE за пределами этого сайта.',
      descEn: 'An official GILDSPINE platform outside this website.',
      legalRu: LEGAL_RU, legalEn: LEGAL_EN, docs: []
    }
  };

  var CONTAINER_SELECTOR = '#social-groups';

  var doc = document;
  var html = doc.documentElement;
  var LANG_KEY = 'gildspine-lang';

  /* ==========================================================================
     ТЕКСТЫ И УТИЛИТЫ
     ========================================================================== */
  var T = {
    ru: {
      ru: 'РОССИЯ', world: 'ВЕСЬ МИР', close: 'Закрыть', dialog: 'Переход на {name}', imgAlt: 'Изображение площадки {name}', soon: 'МЕДИА СКОРО',
      legalH: 'ДИСКЛЕЙМЕР И ОТКАЗ ОТ ОТВЕТСТВЕННОСТИ', docsH: 'ПРИКРЕПЛЁННЫЕ ДОКУМЕНТЫ', download: 'СКАЧАТЬ ↓',
      consent: 'Настоящим подтверждаю, что ознакомился(ась) с прикреплённой документацией, в полном объёме согласен(на) с условиями Дисклеймера и Отказа от ответственности, осознаю факт перехода на внешний информационный ресурс и принимаю на себя все сопутствующие риски.',
      go: 'ПЕРЕЙТИ НА ВНЕШНИЙ РЕСУРС', need: 'Поставьте галочку согласия, чтобы продолжить.', open: '{name}: открыть окно перехода'
    },
    en: {
      ru: 'RUSSIA', world: 'WORLD', close: 'Close', dialog: 'Leaving for {name}', imgAlt: 'Image of the {name} platform', soon: 'MEDIA SOON',
      legalH: 'DISCLAIMER & LIMITATION OF LIABILITY', docsH: 'ATTACHED DOCUMENTS', download: 'DOWNLOAD ↓',
      consent: 'I hereby confirm that I have reviewed the attached documentation, fully agree to the Disclaimer and Limitation of Liability, acknowledge redirection to an external third-party resource, and assume all associated risks.',
      go: 'PROCEED TO EXTERNAL SITE', need: 'Tick the consent box to continue.', open: '{name}: open the redirect window'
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

  function t(key, name) {
    var s = (T[lang()] || T.ru)[key] || key;
    return name ? s.replace('{name}', name) : s;
  }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  }

  function filename(u) {
    var p = String(u || '').split('?')[0].split('#')[0].split('/');
    return p[p.length - 1] || '';
  }

  /* ==========================================================================
     ЗОЛОТЫЕ ЛОГОТИПЫ (SVG, #c9a227 через currentColor; знак вырезается маской)
     ========================================================================== */
  var S9 = ' fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"';

  var LOGOS = {
    vk: { d: '<path d="M-39,-23 L-21,24 L-3,-23"' + S9 + '/><path d="M9,-23 V24 M37,-23 L11,0 L37,24"' + S9 + '/>' },
    telegram: {
      d: '<path d="M44,-38 L-44,-4 L-16,7 L-8,36 L8,17 L30,34Z"/>',
      cut: '<path d="M-16,7 L44,-38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'
    },
    tiktok: { d: '<path d="M10,-40 V20"' + S9 + '/><path d="M10,-40 C12,-22 25,-16 40,-16"' + S9 + '/><circle cx="-6" cy="24" r="17"' + S9 + '/>' },
    youtube: { d: '<rect x="-46" y="-32" width="92" height="64" rx="19"/>', cut: '<path d="M-11,-17 L-11,17 L19,0Z"/>' },
    pinterest: {
      d: '<circle cx="0" cy="0" r="45"/>',
      cut: '<g fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M-7,-26 V36"/><path d="M-7,-26 H7 C28,-26 28,7 7,7 H-7"/></g>'
    },
    discord: {
      d: '<path d="M-40,-27 Q-22,-38 -9,-34 H9 Q22,-38 40,-27 Q47,-7 45,20 Q29,33 20,33 L13,24 Q0,28 -13,24 L-20,33 Q-29,33 -45,20 Q-47,-7 -40,-27Z"/>',
      cut: '<ellipse cx="-16" cy="2" rx="9" ry="11"/><ellipse cx="16" cy="2" rx="9" ry="11"/>'
    },
     bandlink: {
  d: '<path d="M-12,-28 H8 C24,-28 24,-4 8,-4 H-12 Z M-12,-2 H12 C28,-2 28,26 12,26 H-12 Z"' + S9 + '/>'
},
hypeddit: {
  d: '<path d="M-24,-28 V28 M24,-28 V28 M-24,0 H24"' + S9 + '/>'
}
  };

  var maskUid = 0;
  function logoSvg(iconKey, nameForLetter) {
    var g = LOGOS[iconKey];
    var id = 'sgm' + (++maskUid);
    var d;
    var cut = '';
    if (g) { d = g.d; cut = g.cut || ''; }
    else {
      d = '<text x="0" y="24" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="70" stroke="none">' +
        String(nameForLetter || '?').charAt(0).toUpperCase().replace(/[&<>"]/g, '') + '</text>';
    }
    return '<svg viewBox="-50 -50 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-50" y="-50" width="100" height="100">' +
      '<rect x="-50" y="-50" width="100" height="100" fill="#000"/>' +
      '<g color="#fff" fill="currentColor" stroke="none">' + d + '</g>' +
      '<g color="#000" fill="currentColor" stroke="none">' + cut + '</g></mask></defs>' +
      '<rect x="-50" y="-50" width="100" height="100" fill="currentColor" mask="url(#' + id + ')"/></svg>';
  }

  function iconNode(iconKey, name, cls) {
    var s = el('span', cls || 'sg-ico');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = logoSvg(iconKey, name); // SVG строится кодом из встроенных знаков
    return s;
  }

  var DOC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 2h8l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M14 2v5h5M9 13h7M9 17h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ==========================================================================
     СТИЛИ (без blur — лёгкие для телефонов)
     ========================================================================== */
  var CSS = [
    '.sg-row{display:flex;align-items:center;gap:.75rem;cursor:pointer}',
    '.sg-ico{display:inline-block;flex:0 0 20px;width:20px;height:20px;min-width:20px;padding:0;margin:0;color:#c9a227;line-height:0;background:none!important;border:0!important;box-shadow:none!important;font-size:0}',
    '.sg-ico svg{display:block;width:100%;height:100%}',
    '.sg-row:hover .sg-ico{color:#e6c457}',

    'html.sg-lock,html.sg-lock body{overflow:hidden}',
    ".sg-modal{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;z-index:100065;display:flex;align-items:center;justify-content:center;padding:12px;",
    "background:rgba(6,5,10,.92);font-family:'JetBrains Mono',ui-monospace,monospace;opacity:0;visibility:hidden;transition:opacity .28s ease,visibility 0s linear .28s}",
    '.sg-modal.is-open{opacity:1;visibility:visible;transition-delay:0s}',

    /* окно: одинаковая ширина; при длинном тексте прокручивается само окно, а не сжимаются блоки */
    '.sg-win{position:relative;display:flex;flex-direction:column;width:520px;max-width:calc(100vw - 24px);box-sizing:border-box;max-height:100%;',
    'overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;border-radius:18px;color:#d9cfa8;will-change:transform,opacity;',
    'background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,.01) 40%,rgba(139,0,0,.08)),#0d0c13;border:1px solid rgba(201,162,39,.65);',
    'box-shadow:0 20px 56px rgba(0,0,0,.7),0 0 0 1px rgba(10,10,15,.9),0 0 30px rgba(201,162,39,.16);',
    'transform:translate3d(0,14px,0) scale(.97);transition:transform .32s cubic-bezier(.22,1,.36,1)}',
    '.sg-modal.is-open .sg-win{transform:none}',
    '.sg-scroll{flex:0 0 auto;padding:1.3rem 1.1rem .8rem;display:flex;flex-direction:column;gap:1rem}',
    '.sg-scroll>*{flex-shrink:0}',
    '.sg-x{position:sticky;top:.55rem;align-self:flex-end;flex:0 0 auto;margin:.55rem .55rem -48px 0;z-index:3;display:grid;place-items:center;width:40px;height:40px;padding:0;font:inherit;font-size:1.3rem;line-height:1;color:#c9a227;cursor:pointer;',
    'background:rgba(10,10,15,.8);border:1px solid rgba(201,162,39,.45);border-radius:50%;transition:color .2s,border-color .2s}',
    '.sg-x:hover{color:#fff;border-color:#c9a227}',
    '.sg-x:focus-visible,.sg-go:focus-visible,.sg-doc:focus-visible,.sg-check:focus-within{outline:2px solid #e6c457;outline-offset:3px}',

    '.sg-head{display:flex;align-items:center;gap:.8rem;padding-right:2.8rem}',
    '.sg-head .sg-ico{flex:0 0 34px;width:34px;height:34px;min-width:34px}',
    '.sg-title{margin:0;font-size:1.15rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#f1e6bb;text-shadow:0 0 14px rgba(201,162,39,.4);overflow-wrap:anywhere}',
    '.sg-tag{display:block;margin-top:.2rem;font-size:.6rem;font-weight:600;letter-spacing:.26em;color:#8d8670;text-shadow:none}',

    /* рамка под картинку / GIF: размеры жёстко зафиксированы — не сплющивается ни на RU, ни на EN */
    '.sg-media{position:relative;flex-shrink:0!important;min-height:150px!important;height:150px!important;width:100%!important;box-sizing:border-box!important;',
    'border-radius:12px;overflow:hidden;background:#0a0a0f;border:1px solid rgba(201,162,39,.45);box-shadow:inset 0 0 24px rgba(0,0,0,.5)}',
    '.sg-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.sg-soon{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:.4rem;color:#c9a227;',
    'background:radial-gradient(70% 90% at 50% 0%,rgba(201,162,39,.1),transparent 70%),radial-gradient(60% 80% at 90% 100%,rgba(139,0,0,.22),transparent 70%),#0a0a0f}',
    '.sg-soon i{position:absolute;width:22px;height:22px;border:3px solid #c9a227}',
    '.sg-soon i:nth-child(1){left:12px;top:12px;border-right:0;border-bottom:0;border-top-left-radius:6px}',
    '.sg-soon i:nth-child(2){right:12px;top:12px;border-left:0;border-bottom:0;border-top-right-radius:6px}',
    '.sg-soon i:nth-child(3){left:12px;bottom:12px;border-right:0;border-top:0;border-bottom-left-radius:6px}',
    '.sg-soon i:nth-child(4){right:12px;bottom:12px;border-left:0;border-top:0;border-bottom-right-radius:6px}',
    '.sg-soon .sg-ico{flex:none;width:34px;height:34px;opacity:.9}',
    '.sg-soon span{font-size:.62rem;letter-spacing:.28em;color:#8d8670}',

    '.sg-desc{margin:0;font-size:.86rem;line-height:1.75;color:#cfc8ae}',

    /* юридический блок */
    '.sg-legal{padding:.9rem 1rem;border-radius:12px;background:rgba(139,0,0,.1);border:1px solid rgba(139,0,0,.55)}',
    '.sg-h{margin:0 0 .5rem;font-size:.62rem;font-weight:800;letter-spacing:.2em;color:#e6c457}',
    '.sg-legal p{margin:0;font-size:.74rem;line-height:1.65;color:#bdb8a3}',

    /* документы */
    '.sg-docs{display:flex;flex-direction:column;gap:.55rem}',
    '.sg-docs[hidden]{display:none}',
    '.sg-doc{display:flex;align-items:center;gap:.75rem;padding:.65rem .75rem;text-decoration:none;color:#f1e6bb;border-radius:12px;background:rgba(201,162,39,.06);border:1px solid rgba(201,162,39,.35);transition:border-color .25s,background .25s}',
    '.sg-doc:hover{border-color:#e6c457;background:rgba(201,162,39,.12)}',
    '.sg-doc__ic{position:relative;flex:0 0 28px;width:28px;height:28px;color:#c9a227}',
    '.sg-doc__ic svg{display:block;width:100%;height:100%}',
    '.sg-doc__badge{padding:.12rem .45rem;font-size:.54rem;font-weight:800;letter-spacing:.12em;color:#0a0a0f;border-radius:5px;background:linear-gradient(135deg,#fff0b8,#c9a227)}',
    '.sg-doc__t{display:flex;flex-direction:column;align-items:flex-start;gap:.25rem;min-width:0;flex:1 1 auto}',
    '.sg-doc__n{font-size:.78rem;font-weight:600;line-height:1.35;overflow-wrap:anywhere}',
    '.sg-doc__d{flex:0 0 auto;padding:.4rem .65rem;font-size:.62rem;font-weight:800;letter-spacing:.1em;color:#e6c457;border:1px solid rgba(201,162,39,.55);border-radius:8px}',

    /* нижняя панель: галочка + кнопка (прилипает к низу окна) */
    '.sg-foot{position:sticky;bottom:0;z-index:2;flex:0 0 auto;display:flex;flex-direction:column;gap:.7rem;padding:.8rem 1.1rem 1.1rem;border-top:1px solid rgba(201,162,39,.3);background:#0d0c13}',
    '.sg-check{display:flex;align-items:flex-start;gap:.75rem;cursor:pointer;font-size:.7rem;line-height:1.55;color:#cfc8ae;border-radius:8px}',
    '.sg-check input{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}',
    '.sg-box{position:relative;flex:0 0 24px;width:24px;height:24px;margin-top:.05rem;border-radius:6px;border:2px solid #c9a227;background:rgba(10,10,15,.9);transition:background .2s,box-shadow .25s}',
    '.sg-box::after{content:"";position:absolute;left:6px;top:1px;width:7px;height:13px;border:solid #0a0a0f;border-width:0 3px 3px 0;transform:rotate(45deg) scale(0);transition:transform .18s}',
    '.sg-check input:checked+.sg-box{background:linear-gradient(135deg,#fff0b8,#e6c457 50%,#c9a227);box-shadow:0 0 14px rgba(201,162,39,.6)}',
    '.sg-check input:checked+.sg-box::after{transform:rotate(45deg) scale(1)}',
    '.sg-check input:focus-visible+.sg-box{outline:2px solid #e6c457;outline-offset:3px}',
    '.sg-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;padding:0 1rem;font:inherit;font-size:.82rem;font-weight:800;letter-spacing:.12em;text-align:center;cursor:pointer;',
    'color:#0a0a0f;border:1px solid #fff0b8;border-radius:14px;background:linear-gradient(135deg,#fff0b8,#e6c457 45%,#c9a227);',
    'box-shadow:0 0 24px rgba(201,162,39,.55),inset 0 1px 0 rgba(255,255,255,.75);transition:transform .25s,box-shadow .3s,opacity .3s,filter .3s}',
    '.sg-go:disabled{cursor:not-allowed;opacity:.38;filter:grayscale(.6);box-shadow:none}',
    '.sg-go:not(:disabled):active{transform:scale(.98)}',
    '@media (hover:hover){.sg-go:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 0 34px rgba(201,162,39,.85),inset 0 1px 0 rgba(255,255,255,.75)}}',
    '.sg-need{margin:0;font-size:.62rem;letter-spacing:.04em;text-align:center;color:#8d8670}',
    '.sg-need[hidden]{display:none}',

    '@media (prefers-reduced-motion:reduce){.sg-modal,.sg-win,.sg-box,.sg-box::after{transition-duration:.01ms!important}}',
    '@media print{.sg-modal{display:none!important}}'
  ].join('');

  var styleOn = false;
  function injectStyle() {
    if (styleOn) return;
    styleOn = true;
    var s = doc.createElement('style');
    s.id = 'sg-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     ОПРЕДЕЛЕНИЕ СОЦСЕТИ И ЕЁ БЛОКА (РОССИЯ / ВЕСЬ МИР)
     ========================================================================== */

  // домены (самый надёжный признак)
  var HOST_TESTS = [
    ['telegram', /(^|\.)(t\.me|telegram\.(me|org|dog))$/],
    ['youtube', /(^|\.)(youtube\.com|youtu\.be)$/],
    ['tiktok', /(^|\.)tiktok\.com$/],
    ['discord', /(^|\.)(discord\.(gg|com|gift)|discordapp\.com)$/],
    ['pinterest', /(^|\.)(pinterest\.[a-z.]+|pin\.it)$/],
    ['vk', /(^|\.)(vk\.com|vk\.ru|vk\.cc|vkontakte\.ru)$/],
    ['bandlink', /band\.link|bandlink/],
    ['hypeddit', /hypeddit/]
  ];

  // названия в тексте, href, data-атрибутах (без учёта регистра); VK проверяется последним,
  // чтобы он никогда не «перехватывал» другие площадки
  var WORD_TESTS = [
    ['telegram', /telegram|телеграм|(^|[^a-z0-9])t\.me\//],
    ['youtube', /youtube|youtu\.be|ютуб/],
    ['tiktok', /tik\s?tok|тикток/],
    ['discord', /discord|дискорд/],
    ['pinterest', /pinterest|пинтерест/],
    ['vk', /(^|[^a-z0-9])vk([^a-z0-9]|$)|vkontakte|вконтакте|(^|[^а-яё])вк([^а-яё]|$)/]
  ];

  var ABBR = { vk: 'vk', tg: 'telegram', yt: 'youtube', tt: 'tiktok', dc: 'discord', pi: 'pinterest' };
  var CLASS_TOKENS = { vk: 'vk', telegram: 'telegram', tg: 'telegram', youtube: 'youtube', yt: 'youtube', tiktok: 'tiktok', tt: 'tiktok', discord: 'discord', dc: 'discord', pinterest: 'pinterest' };

  var RE_RU = /^\s*(россия|russia)\b/i;
  var RE_WORLD = /^\s*(весь\s+мир|world|worldwide|global)\b/i;

  function matchWords(str) {
    var v = String(str || '').toLowerCase();
    if (!v) return null;
    for (var i = 0; i < WORD_TESTS.length; i++) if (WORD_TESTS[i][1].test(v)) return WORD_TESTS[i][0];
    return null;
  }

  function matchHost(a) {
    var host = '';
    try { host = new URL(a.getAttribute('href') || '', location.href).hostname.toLowerCase(); } catch (e) { return null; }
    for (var i = 0; i < HOST_TESTS.length; i++) if (HOST_TESTS[i][1].test(host)) return HOST_TESTS[i][0];
    return null;
  }

  // каждый источник проверяется отдельно и по порядку надёжности:
  // data-social → домен → href → видимое название → aria-label / title → буквенный бейдж → классы → сохранённый ключ
  function identify(a) {
    var k = matchWords([a.getAttribute('data-social'), a.getAttribute('data-network'), a.getAttribute('data-platform'), a.getAttribute('data-name')].join(' '));
    if (k) return k;
    k = matchHost(a);
    if (k) return k;
    k = matchWords(a.getAttribute('href'));
    if (k) return k;
    k = matchWords((a.textContent || '').replace(/\([^)]*\)/g, ' ')); // «Telegram (Global)» → «Telegram»
    if (k) return k;
    k = matchWords((a.getAttribute('aria-label') || '') + ' ' + (a.getAttribute('title') || ''));
    if (k) return k;

    var leaves = a.querySelectorAll('*');
    for (var i = 0; i < leaves.length; i++) { // бейдж VK / TG / YT / TT / DC / PI целиком
      if (leaves[i].children.length) continue;
      var ab = (leaves[i].textContent || '').trim().toLowerCase();
      if (ABBR[ab]) return ABBR[ab];
    }
    var tokens = String(a.className && a.className.baseVal === undefined ? a.className : '').toLowerCase().split(/[^a-z0-9]+/);
    for (var j = 0; j < tokens.length; j++) if (CLASS_TOKENS[tokens[j]]) return CLASS_TOKENS[tokens[j]];

    return a.getAttribute('data-sg-key') || null;
  }

  // блок ссылки: подпись в самой кнопке → data-атрибуты и классы предков (внутри контейнера) →
  // ближайший предшествующий заголовок → ранее сохранённый блок → «ВЕСЬ МИР»
  function sectionOf(a, container, stored) {
    var own = (a.textContent || '') + ' ' + (a.getAttribute('data-region') || '') + ' ' + (a.getAttribute('data-group') || '');
    if (/\((ru|рф)\)|(^|[^a-z])ru([^a-z]|$)|росси/i.test(own) && !/global|world|мир/i.test(own)) return 'ru';
    if (/\((global|world)\)|global|worldwide|весь\s+мир/i.test(own)) return 'world';

    var node = a.parentNode;
    while (node && node !== container && node.nodeType === 1) {
      var cls = node.className && node.className.baseVal === undefined ? node.className : '';
      var meta = ((node.getAttribute('data-region') || node.getAttribute('data-group')) || '') + ' ' + (node.id || '') + ' ' + cls;
      if (/(^|[\s_-])(ru|russia|рф)([\s_-]|$)/i.test(meta)) return 'ru';
      if (/(^|[\s_-])(world|global|worldwide|int|intl)([\s_-]|$)/i.test(meta)) return 'world';
      node = node.parentNode;
    }

    var heads = container.querySelectorAll('h1,h2,h3,h4,h5,h6,[class*="title"],[class*="heading"],[class*="label"],legend,summary');
    var found = '';
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i];
      if (h.contains(a) || a.contains(h)) continue;
      var tx = (h.textContent || '').trim();
      if (tx.length > 40) continue;
      var kind = RE_RU.test(tx) ? 'ru' : (RE_WORLD.test(tx) ? 'world' : '');
      if (!kind) continue;
      if (h.compareDocumentPosition(a) & 4) found = kind; // ссылка идёт после этого заголовка
    }
    return found || stored || 'world';
  }

  function resolveConfig(base, section, a) {
    var d = SOCIAL_GATE_DATA;
    var cfg = null;
    var cap = section === 'ru' ? 'Ru' : 'Global';
    if (base && d[base + cap]) cfg = d[base + cap]; // telegramRu / telegramGlobal и т. п.
    else if (base && d[base]) cfg = d[base];
    else cfg = d.fallback;
    if (!cfg.name) { // запасной вариант: имя из текста кнопки или домена
      var nm = (a.textContent || '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      nm = nm.replace(/^[A-ZА-Я]{2}(?=[A-ZА-Я][a-zа-я])/, '');
      if (!nm || nm.length > 24) { try { nm = new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) { nm = 'Link'; } }
      cfg = Object.assign({}, cfg, { name: nm });
    }
    return cfg;
  }

  /* ==========================================================================
     ОФОРМЛЕНИЕ КНОПОК: золотой логотип слева, чистое название справа
     ========================================================================== */
  var registry = {};
  var seq = 0;
  var RE_BADGE = /^[A-ZА-Я]{1,3}$/;
  var RE_ARROW = /^[→↗›»>↦➜➔⟶]$/;
  var RE_TAIL = /^\(?\s*(ru|global|world|рф|мир|россия|russia)\s*\)?$/i;

  function stripI18n(node) {
    ['data-i18n', 'data-i18n-html', 'data-i18n-attr'].forEach(function (a) { if (node.hasAttribute(a)) node.removeAttribute(a); });
  }

  function enhance(a, container) {
    var base = identify(a);
    var section = sectionOf(a, container, '');
    var cfg = resolveConfig(base, section, a);
    var iconKey = base || '';
    var id = 'sg' + (++seq);
    registry[id] = { cfg: cfg, section: section, iconKey: iconKey, base: base, href: a.getAttribute('href') || '' };
    a.setAttribute('data-sg', id);
    a.setAttribute('data-sg-key', base || '');
    a.setAttribute('data-sg-sec', section);
    a.classList.add('sg-row');
    a.setAttribute('aria-label', t('open', cfg.name));

    // 1) буквенный бейдж → золотой логотип
    var badge = null;
    var kids = a.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      var tx = (k.textContent || '').trim();
      if (!k.children.length && RE_BADGE.test(tx) && !RE_ARROW.test(tx)) { badge = k; break; }
    }
    if (!badge) { // бейдж по классу, если буквы не нашлись
      for (var j = 0; j < kids.length; j++) {
        if (/(badge|icon|ico|abbr|mark)/i.test(kids[j].className || '') && !/arrow|chev/i.test(kids[j].className || '')) { badge = kids[j]; break; }
      }
    }
    var ico = iconNode(iconKey, cfg.name);
    if (badge && badge.parentNode) { stripI18n(badge); badge.parentNode.replaceChild(ico, badge); }
    else a.insertBefore(ico, a.firstChild);

    // 2) чистое название (без приписок RU / Global)
    var nameEl = null;
    kids = a.querySelectorAll('*');
    for (var n = 0; n < kids.length; n++) {
      var c = kids[n];
      if (c === ico || ico.contains(c) || c.children.length) continue;
      var ct = (c.textContent || '').trim();
      if (RE_ARROW.test(ct)) { c.classList.add('sg-arrow'); continue; }
      if (RE_TAIL.test(ct)) { c.parentNode.removeChild(c); continue; }
      if (!nameEl && ct.length > 1) nameEl = c;
    }
    if (nameEl) {
      stripI18n(nameEl);
      nameEl.textContent = cfg.name;
    } else {
      var hasText = false;
      Array.prototype.forEach.call(a.childNodes, function (nd) {
        if (nd.nodeType === 3 && nd.nodeValue.trim().length > 1) { nd.nodeValue = hasText ? '' : cfg.name; hasText = true; }
      });
      if (!hasText) a.appendChild(el('span', 'sg-name', cfg.name));
    }
    stripI18n(a);
  }

  function scan() {
    var container = doc.querySelector(CONTAINER_SELECTOR);
    if (!container) return;
    injectStyle();
    Array.prototype.forEach.call(container.querySelectorAll('a'), function (a) {
      if (a.hasAttribute('data-sg') || a.closest('.sg-modal')) return;
      enhance(a, container);
    });
  }

  /* ==========================================================================
     ОКНО-ШЛЮЗ
     ========================================================================== */
  var ui = {};
  var cur = null;
  var lastFocus = null;

  function fillMedia() {
    var cfg = cur.cfg;
    ui.media.textContent = '';
    var soon = el('div', 'sg-soon');
    for (var i = 0; i < 4; i++) soon.appendChild(doc.createElement('i'));
    soon.appendChild(iconNode(cur.iconKey, cfg.name));
    soon.appendChild(el('span', null, t('soon')));
    ui.media.appendChild(soon); // пока файла нет — стильная рамка-заглушка
    if (!cfg.image) return;
    var img = new Image(); // и обычные картинки, и анимированные .gif
    img.className = 'sg-img';
    img.alt = t('imgAlt', cfg.name);
    img.decoding = 'async';
    img.onload = function () {
      if (!cur || cur.cfg !== cfg) return;
      ui.media.textContent = '';
      ui.media.appendChild(img);
    };
    img.onerror = function () { /* остаётся заглушка */ };
    img.src = cfg.image;
  }

  function fillDocs() {
    var docs = Array.isArray(cur.cfg.docs) ? cur.cfg.docs : [];
    ui.docs.hidden = docs.length === 0;
    ui.docs.textContent = '';
    if (!docs.length) return;
    ui.docs.appendChild(el('h3', 'sg-h', t('docsH')));
    var L = lang();
    docs.forEach(function (f) {
      var a = el('a', 'sg-doc');
      a.href = f.fileUrl || '#';
      a.setAttribute('download', filename(f.fileUrl) || '');
      a.rel = 'noopener';
      var ic = el('span', 'sg-doc__ic');
      ic.setAttribute('aria-hidden', 'true');
      ic.innerHTML = DOC_SVG;
      var tx = el('span', 'sg-doc__t');
      tx.appendChild(el('span', 'sg-doc__n', (L === 'en' ? (f.titleEn || f.titleRu) : (f.titleRu || f.titleEn)) || filename(f.fileUrl)));
      tx.appendChild(el('span', 'sg-doc__badge', f.tag || 'DOCX'));
      a.appendChild(ic);
      a.appendChild(tx);
      a.appendChild(el('span', 'sg-doc__d', t('download')));
      ui.docs.appendChild(a);
    });
  }

  function syncGo() {
    var ok = ui.check.checked;
    ui.go.disabled = !ok;
    ui.go.setAttribute('aria-disabled', ok ? 'false' : 'true');
    ui.need.hidden = ok;
  }

  function fillModal() {
    if (!cur) return;
    var cfg = cur.cfg;
    var L = lang();
    ui.win.setAttribute('aria-label', t('dialog', cfg.name));
    ui.x.setAttribute('aria-label', t('close'));
    ui.head.textContent = '';
    ui.head.appendChild(iconNode(cur.iconKey, cfg.name));
    var title = el('h2', 'sg-title', cfg.name);
    title.appendChild(el('span', 'sg-tag', t(cur.section))); // подпись региона: РОССИЯ или ВЕСЬ МИР
    ui.head.appendChild(title);
    ui.desc.textContent = L === 'en' ? (cfg.descEn || cfg.descRu || '') : (cfg.descRu || cfg.descEn || '');
    ui.legalH.textContent = t('legalH');
    ui.legalP.textContent = L === 'en' ? (cfg.legalEn || cfg.legalRu || '') : (cfg.legalRu || cfg.legalEn || '');
    fillDocs();
    ui.consent.textContent = t('consent');
    ui.go.textContent = t('go');
    ui.need.textContent = t('need');
    syncGo();
  }

  function build() {
    if (ui.modal) return;
    ui.modal = el('div', 'sg-modal');
    ui.modal.setAttribute('aria-hidden', 'true');
    ui.win = el('div', 'sg-win');
    ui.win.setAttribute('role', 'dialog');
    ui.win.setAttribute('aria-modal', 'true');

    ui.x = el('button', 'sg-x', '×');
    ui.x.type = 'button';
    ui.x.addEventListener('click', close);

    var scroll = el('div', 'sg-scroll');
    ui.head = el('div', 'sg-head');
    ui.media = el('div', 'sg-media');
    ui.desc = el('p', 'sg-desc');
    var legal = el('div', 'sg-legal');
    ui.legalH = el('h3', 'sg-h');
    ui.legalP = el('p');
    legal.appendChild(ui.legalH);
    legal.appendChild(ui.legalP);
    ui.docs = el('div', 'sg-docs');
    scroll.appendChild(ui.head);
    scroll.appendChild(ui.media);
    scroll.appendChild(ui.desc);
    scroll.appendChild(legal);
    scroll.appendChild(ui.docs);

    // обязательное согласие и кнопка перехода (блокируется, пока нет галочки)
    var foot = el('div', 'sg-foot');
    var label = el('label', 'sg-check');
    ui.check = doc.createElement('input');
    ui.check.type = 'checkbox';
    ui.check.addEventListener('change', syncGo);
    var box = el('span', 'sg-box');
    ui.consent = el('span');
    label.appendChild(ui.check);
    label.appendChild(box);
    label.appendChild(ui.consent);
    ui.go = el('button', 'sg-go');
    ui.go.type = 'button';
    ui.go.disabled = true;
    ui.go.addEventListener('click', proceed);
    ui.need = el('p', 'sg-need');
    foot.appendChild(label);
    foot.appendChild(ui.go);
    foot.appendChild(ui.need);

    ui.win.appendChild(ui.x);
    ui.win.appendChild(scroll);
    ui.win.appendChild(foot);
    ui.modal.appendChild(ui.win);
    doc.body.appendChild(ui.modal);

    ui.modal.addEventListener('pointerdown', function (e) { if (e.target === ui.modal) close(); }); // клик мимо окна
    ui.modal.addEventListener('keydown', onKey);
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(ui.modal.querySelectorAll('button, a[href], input'), function (n) { return !n.disabled && n.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0];
    var last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open(rec, trigger) {
    build();
    cur = rec;
    lastFocus = trigger || doc.activeElement;
    ui.check.checked = false; // согласие даётся заново при каждом открытии
    ui.win.scrollTop = 0;
    fillModal();
    fillMedia();
    ui.modal.setAttribute('aria-hidden', 'false');
    html.classList.add('sg-lock');
    window.requestAnimationFrame(function () {
      ui.modal.classList.add('is-open');
      window.setTimeout(function () { if (cur) ui.x.focus({ preventScroll: true }); }, 120);
    });
  }

  function close() {
    if (!ui.modal || !cur) return;
    cur = null;
    ui.modal.classList.remove('is-open');
    ui.modal.setAttribute('aria-hidden', 'true');
    html.classList.remove('sg-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* элемент мог исчезнуть */ } }
  }

  // переход — только при поставленной галочке; ссылка открывается в новой вкладке
  function proceed() {
    if (!cur || !ui.check.checked) return;
    var url = safeUrl(cur.cfg.url) || safeUrl(cur.href) || (function () {
      try { return new URL(cur.href, location.href).href; } catch (e) { return ''; }
    })();
    if (!url) return;
    var a = doc.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    doc.body.appendChild(a);
    a.click();
    doc.body.removeChild(a);
    close();
  }

  /* ==========================================================================
     ПЕРЕХВАТ КЛИКОВ (фаза захвата) И НАБЛЮДЕНИЕ ЗА СТРАНИЦЕЙ
     ========================================================================== */
  function gate(e) {
    var tg = e.target;
    var a = tg && tg.closest ? tg.closest(CONTAINER_SELECTOR + ' a') : null;
    if (!a) return;
    if (e.type === 'auxclick' && e.button !== 1) return;
    e.preventDefault(); // переход остановлен — сначала окно-шлюз
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (!a.hasAttribute('data-sg')) scan(); // ссылка появилась только что — оформляем сразу

    // площадка и блок определяются заново по самой нажатой кнопке, а не по устаревшей записи
    var stored = registry[a.getAttribute('data-sg')];
    var container = doc.querySelector(CONTAINER_SELECTOR);
    var base = identify(a) || (stored && stored.base) || null;
    var section = container
      ? sectionOf(a, container, a.getAttribute('data-sg-sec') || (stored && stored.section))
      : (stored ? stored.section : 'world');
    var rec = {
      cfg: resolveConfig(base, section, a), section: section, iconKey: base || '', base: base,
      href: a.getAttribute('href') || (stored ? stored.href : '')
    };
    injectStyle();
    open(rec, a);
  }

  doc.addEventListener('click', gate, true);
  doc.addEventListener('auxclick', gate, true); // средняя кнопка мыши тоже не обходит окно

  var timer = 0;
  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(scan, 120);
  }

  function init() {
    scan();
    if (typeof window.MutationObserver === 'function') {
      new window.MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var tg = list[i].target;
          if (tg && tg.closest && tg.closest('.sg-modal')) return;
        }
        schedule(); // блок перерисовали (язык, данные) — оформляем заново
      }).observe(doc.body, { childList: true, subtree: true });
    }
  }

  // язык сайта изменился: обновляем окно, а страница пусть перерисуется — потом оформим заново
  function onLang() {
    if (cur) { fillModal(); fillMedia(); }
    window.setTimeout(scan, 200);
  }
  doc.addEventListener('gildspine:languagechange', onLang);
  window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) onLang(); });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', scan);

  window.GildspineSocialIcons = {
    version: '2.1.0',
    data: SOCIAL_GATE_DATA,
    close: close
  };
  // Железное упрощение модального окна соцсетей (оставляем превью-картинку, убираем только дисклеймер, документы и рамку галочки)
(function () {
  function cleanSocialGate() {
    var overlays = document.querySelectorAll('[role="dialog"], [class*="modal"], [id*="modal"], [class*="gate"], [id*="gate"]');
    overlays.forEach(function (modal) {
      if (modal.offsetParent === null && getComputedStyle(modal).display === 'none') return;

      // 1. Прячем ТОЛЬКО текстовый блок дисклеймера и блок прикреплённых документов (картинку-превью не трогаем!)
      modal.querySelectorAll('div, section').forEach(function (box) {
        if (box.querySelector('input[type="checkbox"]') !== null) return;
        // Если внутри есть превью-картинка или заголовок платформы — не трогаем этот блок
        if (box.querySelector('[class*="preview"], [class*="media"], [class*="cover"], img') !== null) return;

        var txt = (box.textContent || '').trim();
        var startsWithDisclaimer = txt.indexOf('ДИСКЛЕЙМЕР И ОТКАЗ') === 0 || txt.indexOf('DISCLAIMER AND') === 0;
        var startsWithDocs = txt.indexOf('ПРИКРЕПЛЁННЫЕ ДОКУМЕНТЫ') === 0 || txt.indexOf('ATTACHED DOCUMENTS') === 0;

        if (startsWithDisclaimer || startsWithDocs) {
          box.style.setProperty('display', 'none', 'important');
        }
      });

      // 2. Убираем рамку, подсветку и фон вокруг текста при нажатии на галочку
      var cb = modal.querySelector('input[type="checkbox"]');
      if (cb) {
        var wrap = cb.closest('label') || cb.parentElement;
        if (wrap) {
          wrap.style.setProperty('border', 'none', 'important');
          wrap.style.setProperty('background', 'transparent', 'important');
          wrap.style.setProperty('box-shadow', 'none', 'important');
          wrap.style.setProperty('outline', 'none', 'important');
          wrap.style.setProperty('padding', '6px 0', 'important');
        }
        if (!cb.dataset.gildCleanBound) {
          cb.dataset.gildCleanBound = '1';
          cb.addEventListener('change', function () {
            if (wrap) {
              wrap.style.setProperty('border', 'none', 'important');
              wrap.style.setProperty('background', 'transparent', 'important');
              wrap.style.setProperty('box-shadow', 'none', 'important');
            }
          });
        }
      }
    });
  }

  var obs = new MutationObserver(cleanSocialGate);
  if (document.body) obs.observe(document.body, { childList: true, subtree: true, attributes: true });
  else document.addEventListener('DOMContentLoaded', function () { obs.observe(document.body, { childList: true, subtree: true, attributes: true }); });
  document.addEventListener('click', function () { setTimeout(cleanSocialGate, 10); });
})();
// Встроенные чёрно-золотые векторные баннеры-превью (SVG) для каждой соцсети
(function () {
  function makeBanner(title, subtitle, artSvg) {
    var svg = [
      '<svg xmlns="http://w3.org" viewBox="0 0 520 150" width="520" height="150">',
      '<defs>',
      '<radialGradient id="gGlow" cx="50%" cy="50%" r="60%">',
      '<stop offset="0%" stop-color="#c9a227" stop-opacity="0.22"/>',
      '<stop offset="65%" stop-color="#8b0000" stop-opacity="0.14"/>',
      '<stop offset="100%" stop-color="#0a0a0f" stop-opacity="1"/>',
      '</radialGradient>',
      '<linearGradient id="gGold" x1="0%" y1="0%" x2="100%" y2="0%">',
      '<stop offset="0%" stop-color="#8c6d19"/>',
      '<stop offset="50%" stop-color="#ffd700"/>',
      '<stop offset="100%" stop-color="#c9a227"/>',
      '</linearGradient>',
      '</defs>',
      '<rect width="520" height="150" fill="#0a0a0f"/>',
      '<rect width="520" height="150" fill="url(#gGlow)"/>',
      // Тонкая сетка на фоне
      '<g stroke="#c9a227" stroke-opacity="0.08" stroke-width="1">',
      '<line x1="0" y1="30" x2="520" y2="30"/><line x1="0" y1="75" x2="520" y2="75"/><line x1="0" y1="120" x2="520" y2="120"/>',
      '<line x1="130" y1="0" x2="130" y2="150"/><line x1="260" y1="0" x2="260" y2="150"/><line x1="390" y1="0" x2="390" y2="150"/>',
      '</g>',
      // Угловые золотые скобки
      '<g fill="none" stroke="url(#gGold)" stroke-width="2">',
      '<path d="M12,30 V12 H30"/><path d="M490,12 H508 V30"/>',
      '<path d="M12,120 V138 H30"/><path d="M490,138 H508 V120"/>',
      '</g>',
      // Уникальная графика соцсети слева
      '<g transform="translate(88, 75)">' + artSvg + '</g>',
      // Разделительная вертикальная линия
      '<line x1="158" y1="28" x2="158" y2="122" stroke="#c9a227" stroke-opacity="0.35" stroke-width="1"/>',
      // Текстовый блок справа
      '<text x="182" y="54" fill="#c9a227" font-family="monospace" font-size="10" letter-spacing="3" opacity="0.85">GILDSPINE // OFFICIAL NODE</text>',
      '<text x="182" y="84" fill="#ffd700" font-family="monospace" font-size="20" font-weight="bold" letter-spacing="3">' + title + '</text>',
      '<text x="182" y="108" fill="#cfc8ae" font-family="monospace" font-size="11" letter-spacing="1.5" opacity="0.9">' + subtitle + '</text>',
      '</svg>'
    ].join('');
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  var BANNERS = {
    vk: makeBanner(
      'VK COMMUNITY',
      'ОЧАГ СООБЩЕСТВА · АНОНСЫ И АРХИВ',
      '<circle r="40" fill="none" stroke="#c9a227" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<polygon points="0,-32 28,0 0,32 -28,0" fill="none" stroke="#ffd700" stroke-width="2"/>' +
      '<path d="M-16,-10 L-7,12 L2,-10 M7,-10 V12 M18,-10 L8,1 L18,12" fill="none" stroke="#ffd700" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
    ),
    telegramRu: makeBanner(
      'TELEGRAM · RU',
      'ПРЯМОЙ СИГНАЛ · ЗАКРЫТЫЕ НАХОДКИ',
      '<circle r="42" fill="none" stroke="#c9a227" stroke-opacity="0.35" stroke-width="1"/>' +
      '<circle r="28" fill="none" stroke="#c9a227" stroke-opacity="0.6" stroke-width="1.2"/>' +
      '<path d="M20,-16 L-22,0 L-8,6 L-4,20 L4,11 L15,19 Z" fill="none" stroke="#ffd700" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<line x1="-8" y1="6" x2="20" y2="-16" stroke="#ffd700" stroke-width="1.5"/>'
    ),
    telegramGlobal: makeBanner(
      'TELEGRAM · GLOBAL',
      'WORLDWIDE SIGNAL · CHAPTER FRAGMENTS',
      '<circle r="38" fill="none" stroke="#c9a227" stroke-width="1.4"/>' +
      '<ellipse rx="18" ry="38" fill="none" stroke="#c9a227" stroke-opacity="0.55" stroke-width="1"/>' +
      '<line x1="-38" y1="0" x2="38" y2="0" stroke="#c9a227" stroke-opacity="0.55" stroke-width="1"/>' +
      '<path d="M18,-15 L-18,0 L-6,5 L-3,17 L4,9 L13,16 Z" fill="#0a0a0f" stroke="#ffd700" stroke-width="2" stroke-linejoin="round"/>'
    ),
    youtube: makeBanner(
      'YOUTUBE ARCHIVE',
      'КЛИПЫ · ЛИРИК-ВИДЕО · ХРОНИКИ МИРА',
      '<rect x="-42" y="-28" width="84" height="56" rx="10" fill="none" stroke="#c9a227" stroke-width="1.8"/>' +
      '<rect x="-35" y="-21" width="70" height="42" rx="6" fill="none" stroke="#8b0000" stroke-width="1.5"/>' +
      '<polygon points="-8,-13 -8,13 15,0" fill="none" stroke="#ffd700" stroke-width="2.4" stroke-linejoin="round"/>'
    ),
    tiktok: makeBanner(
      'TIKTOK FREQUENCIES',
      'ВСПЫШКИ ЧАСТОТ · РИТМ И ЗАКУЛИСЬЕ',
      '<g stroke="#ffd700" stroke-width="3" stroke-linecap="round">' +
      '<line x1="-32" y1="-8" x2="-32" y2="8"/><line x1="-20" y1="-22" x2="-20" y2="22"/>' +
      '<line x1="-8" y1="-34" x2="-8" y2="34"/><line x1="4" y1="-16" x2="4" y2="16"/>' +
      '<line x1="16" y1="-28" x2="16" y2="28"/><line x1="28" y1="-12" x2="28" y2="12"/>' +
      '</g>' +
      '<circle r="40" fill="none" stroke="#c9a227" stroke-opacity="0.4" stroke-width="1"/>'
    ),
    discord: makeBanner(
      'DISCORD SANCTUARY',
      'СВЯТИЛИЩЕ ФАНАТОВ · ТЕОРИИ И ЭФИР',
      '<polygon points="0,-40 35,-20 35,20 0,40 -35,20 -35,-20" fill="none" stroke="#c9a227" stroke-width="1.6"/>' +
      '<polygon points="0,-26 23,-13 23,13 0,26 -23,13 -23,-13" fill="none" stroke="#8b0000" stroke-width="1.5"/>' +
      '<circle cx="-10" cy="0" r="4.5" fill="#ffd700"/><circle cx="10" cy="0" r="4.5" fill="#ffd700"/>'
    ),
    pinterest: makeBanner(
      'PINTEREST BOARDS',
      'МУДБОРДЫ РАСКОЛА · ВИЗУАЛЬНЫЙ КОД',
// Железная вставка чёрно-золотых SVG-баннеров прямо в рамку .sg-media при открытии окна соцсети
(function () {
  var NS = 'http://' + 'www.w3.org/2000/svg';

  function makeBanner(title, subtitle, artSvg) {
    var svg = [
      '<svg xmlns="' + NS + '" viewBox="0 0 520 150" width="520" height="150">',
      '<defs>',
      '<radialGradient id="gGlow" cx="50%" cy="50%" r="60%">',
      '<stop offset="0%" stop-color="#c9a227" stop-opacity="0.24"/>',
      '<stop offset="65%" stop-color="#8b0000" stop-opacity="0.16"/>',
      '<stop offset="100%" stop-color="#0a0a0f" stop-opacity="1"/>',
      '</radialGradient>',
      '<linearGradient id="gGold" x1="0%" y1="0%" x2="100%" y2="0%">',
      '<stop offset="0%" stop-color="#8c6d19"/>',
      '<stop offset="50%" stop-color="#ffd700"/>',
      '<stop offset="100%" stop-color="#c9a227"/>',
      '</linearGradient>',
      '</defs>',
      '<rect width="520" height="150" fill="#0a0a0f"/>',
      '<rect width="520" height="150" fill="url(#gGlow)"/>',
      '<g stroke="#c9a227" stroke-opacity="0.09" stroke-width="1">',
      '<line x1="0" y1="30" x2="520" y2="30"/><line x1="0" y1="75" x2="520" y2="75"/><line x1="0" y1="120" x2="520" y2="120"/>',
      '<line x1="130" y1="0" x2="130" y2="150"/><line x1="260" y1="0" x2="260" y2="150"/><line x1="390" y1="0" x2="390" y2="150"/>',
      '</g>',
      '<g fill="none" stroke="url(#gGold)" stroke-width="2">',
      '<path d="M12,30 V12 H30"/><path d="M490,12 H508 V30"/>',
      '<path d="M12,120 V138 H30"/><path d="M490,138 H508 V120"/>',
      '</g>',
      '<g transform="translate(88, 75)">' + artSvg + '</g>',
      '<line x1="158" y1="28" x2="158" y2="122" stroke="#c9a227" stroke-opacity="0.35" stroke-width="1"/>',
      '<text x="182" y="54" fill="#c9a227" font-family="monospace" font-size="10" letter-spacing="3" opacity="0.85">GILDSPINE // OFFICIAL NODE</text>',
      '<text x="182" y="84" fill="#ffd700" font-family="monospace" font-size="20" font-weight="bold" letter-spacing="3">' + title + '</text>',
      '<text x="182" y="108" fill="#cfc8ae" font-family="monospace" font-size="11" letter-spacing="1.5" opacity="0.9">' + subtitle + '</text>',
      '</svg>'
    ].join('');
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  var BANNERS = {
    vk: makeBanner('VK COMMUNITY', 'ОЧАГ СООБЩЕСТВА · АНОНСЫ И АРХИВ',
      '<circle r="40" fill="none" stroke="#c9a227" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<polygon points="0,-32 28,0 0,32 -28,0" fill="none" stroke="#ffd700" stroke-width="2"/>' +
      '<path d="M-16,-10 L-7,12 L2,-10 M7,-10 V12 M18,-10 L8,1 L18,12" fill="none" stroke="#ffd700" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
    telegramRu: makeBanner('TELEGRAM · RU', 'ПРЯМОЙ СИГНАЛ · ЗАКРЫТЫЕ НАХОДКИ',
      '<circle r="42" fill="none" stroke="#c9a227" stroke-opacity="0.35" stroke-width="1"/>' +
      '<circle r="28" fill="none" stroke="#c9a227" stroke-opacity="0.6" stroke-width="1.2"/>' +
      '<path d="M20,-16 L-22,0 L-8,6 L-4,20 L4,11 L15,19 Z" fill="none" stroke="#ffd700" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<line x1="-8" y1="6" x2="20" y2="-16" stroke="#ffd700" stroke-width="1.5"/>'),
    telegramGlobal: makeBanner('TELEGRAM · GLOBAL', 'WORLDWIDE SIGNAL · CHAPTER FRAGMENTS',
      '<circle r="38" fill="none" stroke="#c9a227" stroke-width="1.4"/>' +
      '<ellipse rx="18" ry="38" fill="none" stroke="#c9a227" stroke-opacity="0.55" stroke-width="1"/>' +
      '<line x1="-38" y1="0" x2="38" y2="0" stroke="#c9a227" stroke-opacity="0.55" stroke-width="1"/>' +
      '<path d="M18,-15 L-18,0 L-6,5 L-3,17 L4,9 L13,16 Z" fill="#0a0a0f" stroke="#ffd700" stroke-width="2" stroke-linejoin="round"/>'),
    youtube: makeBanner('YOUTUBE ARCHIVE', 'КЛИПЫ · ЛИРИК-ВИДЕО · ХРОНИКИ МИРА',
      '<rect x="-42" y="-28" width="84" height="56" rx="10" fill="none" stroke="#c9a227" stroke-width="1.8"/>' +
      '<rect x="-35" y="-21" width="70" height="42" rx="6" fill="none" stroke="#8b0000" stroke-width="1.5"/>' +
      '<polygon points="-8,-13 -8,13 15,0" fill="none" stroke="#ffd700" stroke-width="2.4" stroke-linejoin="round"/>'),
    tiktok: makeBanner('TIKTOK FREQUENCIES', 'ВСПЫШКИ ЧАСТОТ · РИТМ И ЗАКУЛИСЬЕ',
      '<g stroke="#ffd700" stroke-width="3" stroke-linecap="round">' +
      '<line x1="-32" y1="-8" x2="-32" y2="8"/><line x1="-20" y1="-22" x2="-20" y2="22"/>' +
      '<line x1="-8" y1="-34" x2="-8" y2="34"/><line x1="4" y1="-16" x2="4" y2="16"/>' +
      '<line x1="16" y1="-28" x2="16" y2="28"/><line x1="28" y1="-12" x2="28" y2="12"/>' +
      '</g><circle r="40" fill="none" stroke="#c9a227" stroke-opacity="0.4" stroke-width="1"/>'),
    discord: makeBanner('DISCORD SANCTUARY', 'СВЯТИЛИЩЕ ФАНАТОВ · ТЕОРИИ И ЭФИР',
      '<polygon points="0,-40 35,-20 35,20 0,40 -35,20 -35,-20" fill="none" stroke="#c9a227" stroke-width="1.6"/>' +
      '<polygon points="0,-26 23,-13 23,13 0,26 -23,13 -23,-13" fill="none" stroke="#8b0000" stroke-width="1.5"/>' +
      '<circle cx="-10" cy="0" r="4.5" fill="#ffd700"/><circle cx="10" cy="0" r="4.5" fill="#ffd700"/>'),
    pinterest: makeBanner('PINTEREST BOARDS', 'МУДБОРДЫ РАСКОЛА · ВИЗУАЛЬНЫЙ КОД',
      '<rect x="-34" y="-34" width="30" height="30" rx="4" fill="none" stroke="#c9a227" stroke-width="1.6"/>' +
      '<rect x="4" y="-34" width="30" height="20" rx="4" fill="none" stroke="#ffd700" stroke-width="1.6"/>' +
      '<rect x="-34" y="4" width="30" height="30" rx="4" fill="none" stroke="#8b0000" stroke-width="1.8"/>' +
      '<rect x="4" y="-6" width="30" height="40" rx="4" fill="none" stroke="#c9a227" stroke-width="1.6"/>' +
      '<circle cx="0" cy="0" r="7" fill="#0a0a0f" stroke="#ffd700" stroke-width="2"/>')
  };

  function injectGateBanner() {
    var modal = document.getElementById('sg-modal') || document.querySelector('.sg-modal');
    if (!modal || getComputedStyle(modal).display === 'none') return;

    var mediaBox = modal.querySelector('.sg-media');
    if (!mediaBox) return;

    var txt = (modal.textContent || '').toLowerCase();
    var key = null;
    if (txt.indexOf('vk') !== -1 || txt.indexOf('вконтакте') !== -1) key = 'vk';
    else if (txt.indexOf('telegram') !== -1 && (txt.indexOf('рф') !== -1 || txt.indexOf('ru') !== -1)) key = 'telegramRu';
    else if (txt.indexOf('telegram') !== -1) key = 'telegramGlobal';
    else if (txt.indexOf('youtube') !== -1) key = 'youtube';
    else if (txt.indexOf('tiktok') !== -1) key = 'tiktok';
    else if (txt.indexOf('discord') !== -1) key = 'discord';
    else if (txt.indexOf('pinterest') !== -1) key = 'pinterest';

    if (!key || !BANNERS[key]) return;

    var img = mediaBox.querySelector('img[data-gild-svg-banner]');
    if (!img) {
      mediaBox.innerHTML = '';
      mediaBox.style.padding = '0';
      img = document.createElement('img');
      img.setAttribute('data-gild-svg-banner', '1');
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;border-radius:6px;';
      mediaBox.appendChild(img);
    }
    if (img.getAttribute('src') !== BANNERS[key]) {
      img.src = BANNERS[key];
      img.alt = key;
    }
  }

  var obs = new MutationObserver(injectGateBanner);
  if (document.body) obs.observe(document.body, { childList: true, subtree: true, attributes: true });
  document.addEventListener('click', function () { setTimeout(injectGateBanner, 15); setTimeout(injectGateBanner, 90); });
})();
})();
