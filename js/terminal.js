/* ==========================================================================
   GILDSPINE — Stay Gold
   js/terminal.js  ·  Секретный Терминал Бездны (ARG-пасхалка для фанатов)

   КАК ОТКРЫТЬ
     • 5 быстрых кликов / тапов подряд по логотипу GILDSPINE в шапке
       (пауза между кликами — не дольше ~0.5 с; одиночный клик по логотипу
       по-прежнему ведёт на главную — с короткой задержкой);
     • клавиша ~ (тильда) на клавиатуре;
     • еле заметный символ [ ◈ ] в самом низу футера.

   КОМАНДЫ:  help · scan · lore · frequency · clear · exit
     frequency — головоломка: нужно ввести код доступа
                 (GILDSPINE, ЯДРО или CORE). Верный код открывает Секретный Сектор —
                 тизер 2-й книги «Кровь и частота» и награду (промокод + ссылка).

   ПОДКЛЮЧЕНИЕ (на любой странице, в конце <body> или в <head> с defer):
     <script src="js/terminal.js" defer></script>

   Скрипт полностью автономен: сам внедряет стили и разметку. Язык (RU / EN)
   берётся из localStorage («gildspine-lang», как в js/i18n.js) и обновляется
   при смене языка на сайте. Уважает prefers-reduced-motion.
   ========================================================================== */

(function () {
  'use strict';

  if (window.GildspineTerminal) return;

  var doc = document;
  var html = doc.documentElement;

  /* ==========================================================================
     ★★★ НАСТРОЙКИ АВТОРА — МЕНЯЙТЕ ЗДЕСЬ ★★★
     ========================================================================== */

  // Коды доступа для головоломки frequency (регистр не важен)
  var ACCESS_CODES = ['GILDSPINE', 'ЯДРО', 'CORE'];

  /* НАГРАДА ЗА ВЗЛОМ СЕКРЕТНОГО СЕКТОРА.
     Замените промокод, ссылку и тексты на свои — остальной код трогать не нужно. */
  var REWARD = {
    // ← ВАШ ПРОМОКОД
    promoCode: 'STAYGOLD-BLOOD-0001',

    // ← ВАША ССЫЛКА НА ЗАКРЫТЫЙ БОНУС (скачивание, закрытый плейлист, Telegram-канал и т. д.)
    link: 'https://example.com/REPLACE_SECRET_BONUS',

    // Подписи к промокоду и ссылке
    promoLabel: { ru: 'ПРОМОКОД', en: 'PROMO CODE' },
    linkLabel: { ru: 'ЗАКРЫТЫЙ БОНУС', en: 'SEALED BONUS' },
    linkText: { ru: 'Открыть закрытый бонус →', en: 'Open the sealed bonus →' },
    note: {
      ru: 'Награда для тех, кто услышал Ядро. Не делитесь ею вслух — Бездны слушают.',
      en: 'A reward for those who heard the Core. Do not share it aloud — the Abysses are listening.'
    },

    // Тизер 2-й книги «Кровь и частота» (абзацы печатаются по буквам)
    title: { ru: 'КНИГА II · КРОВЬ И ЧАСТОТА — ЗАКРЫТЫЙ ФРАГМЕНТ', en: 'BOOK II · BLOOD AND FREQUENCY — SEALED EXCERPT' },
    teaser: {
      ru: [
        'Алая Бездна не гремела — она билась. Кастер понял это на третьей ступени спуска, когда камни под ладонью начали отзываться тихим, ровным, живым стуком. Там, где у людей сердце, у этого мира был барабан, и он отсчитывал время до чьей-то последней ноты.',
        '— Кровь тоже имеет частоту, певчий, — сказал голос из темноты, и в нём не было ни злобы, ни жалости. — Ты просто никогда не пробовал её услышать.',
        'Золотая жила на его руке вспыхнула сама. Первая частота искала хозяина. Алая — искала цену.',
        '[ ПРОДОЛЖЕНИЕ СКРЫТО // ДАННЫЕ ПОВРЕЖДЕНЫ ]'
      ],
      en: [
        'The Crimson Abyss did not thunder — it beat. Caster understood this on the third step of the descent, when the stone under his palm began to answer with a quiet, even, living knock. Where people have a heart, this world had a drum, and it counted down the time to someone’s last note.',
        '“Blood has a frequency too, cantor,” said a voice from the dark, and there was neither malice nor pity in it. “You simply never tried to hear it.”',
        'The golden vein on his arm flared on its own. The First Frequency was looking for a master. The crimson one was looking for a price.',
        '[ CONTINUATION HIDDEN // DATA CORRUPTED ]'
      ]
    }
  };

  var CONFIG = {
    langKey: 'gildspine-lang',               // тот же ключ, что в js/i18n.js
    unlockKey: 'gildspine-terminal-sector',  // запоминает, что сектор уже открыт
    tapsToOpen: 5,                           // сколько кликов по логотипу
    tapGapMs: 520                            // максимальная пауза между кликами
  };

  /* ==========================================================================
     ТЕКСТЫ (RU / EN)
     ========================================================================== */
  var T = {
    ru: {
      title: 'АРХИВ ЧЕТЫРЁХ БЕЗДН // ТЕРМИНАЛ',
      dialog: 'Секретный Терминал Бездны',
      close: 'Закрыть терминал',
      placeholder: 'введите команду…',
      chipAria: 'Быстрая команда: {cmd}',
      greet1: 'CONNECTION ESTABLISHED // ARCHIVE OF THE FOUR ABYSSES...',
      greet2: "Введите 'help' для списка команд.",
      helpTitle: 'ДОСТУПНЫЕ КОМАНДЫ:',
      help: [
        ['help', 'список команд'],
        ['scan', 'просканировать вашу частоту'],
        ['lore', 'тайная запись из дневника'],
        ['frequency', 'головоломка: код доступа к Секретному Сектору'],
        ['clear', 'очистить экран'],
        ['exit', 'закрыть терминал']
      ],
      helpSector: ['sector', 'повторно открыть Секретный Сектор'],
      unknown: "Неизвестная команда: «{cmd}». Введите 'help'.",
      scanStart: 'СКАНИРОВАНИЕ ВАШЕЙ ЧАСТОТЫ...',
      scanFreq: 'ЧАСТОТА',
      scanRes: 'РЕЗОНАНС',
      scanAbyss: 'ПРИНАДЛЕЖНОСТЬ',
      scanProphecy: 'ПРОРОЧЕСТВО',
      loreStart: 'РАСШИФРОВКА СКРЫТОЙ ЗАПИСИ...',
      freqIntro: 'ЗАПРОС ДОСТУПА К СЕКРЕТНОМУ СЕКТОРУ.',
      freqPrompt: 'Введите код доступа.',
      freqHint: 'Подсказка: «Имя главной оси мироздания».',
      freqCancel: "Введите код или 'cancel', чтобы отступить.",
      freqHint2: 'Дополнительная подсказка: ось пронизывает все ярусы — от Верхнего Мира до сердца мира. Её имя можно назвать по-разному.',
      denied: 'ACCESS DENIED // код не принят. Попытка {n}.',
      cancelled: 'ЗАПРОС ОТМЕНЁН. Сектор остаётся запечатанным.',
      unlocked: 'ACCESS GRANTED // КОД ПРИНЯТ.',
      sectorTitle: 'СЕКРЕТНЫЙ СЕКТОР РАЗБЛОКИРОВАН',
      alreadyUnlocked: 'Секретный Сектор уже открыт. Повторяю запись:',
      sectorLocked: "Сектор запечатан. Введите 'frequency' и найдите код.",
      copy: '[ копировать ]',
      copied: '[ скопировано ✓ ]',
      bye: 'CONNECTION TERMINATED // Stay Gold.',
      langChanged: 'ЯЗЫК ТЕРМИНАЛА: RU'
    },
    en: {
      title: 'ARCHIVE OF THE FOUR ABYSSES // TERMINAL',
      dialog: 'Secret Terminal of the Abyss',
      close: 'Close the terminal',
      placeholder: 'type a command…',
      chipAria: 'Quick command: {cmd}',
      greet1: 'CONNECTION ESTABLISHED // ARCHIVE OF THE FOUR ABYSSES...',
      greet2: "Type 'help' for the list of commands.",
      helpTitle: 'AVAILABLE COMMANDS:',
      help: [
        ['help', 'list of commands'],
        ['scan', 'scan your frequency'],
        ['lore', 'a secret diary entry'],
        ['frequency', 'puzzle: access code to the Secret Sector'],
        ['clear', 'clear the screen'],
        ['exit', 'close the terminal']
      ],
      helpSector: ['sector', 'reopen the Secret Sector'],
      unknown: "Unknown command: “{cmd}”. Type 'help'.",
      scanStart: 'SCANNING YOUR FREQUENCY...',
      scanFreq: 'FREQUENCY',
      scanRes: 'RESONANCE',
      scanAbyss: 'AFFILIATION',
      scanProphecy: 'PROPHECY',
      loreStart: 'DECRYPTING A HIDDEN ENTRY...',
      freqIntro: 'ACCESS REQUEST TO THE SECRET SECTOR.',
      freqPrompt: 'Enter the access code.',
      freqHint: 'Hint: “The name of the world’s main axis”.',
      freqCancel: "Enter the code, or 'cancel' to step back.",
      freqHint2: 'Extra hint: the axis runs through every tier — from the Upper World to the heart of the world. It can be named in more than one way.',
      denied: 'ACCESS DENIED // code rejected. Attempt {n}.',
      cancelled: 'REQUEST CANCELLED. The sector remains sealed.',
      unlocked: 'ACCESS GRANTED // CODE ACCEPTED.',
      sectorTitle: 'SECRET SECTOR UNLOCKED',
      alreadyUnlocked: 'The Secret Sector is already open. Replaying the record:',
      sectorLocked: "The sector is sealed. Type 'frequency' and find the code.",
      copy: '[ copy ]',
      copied: '[ copied ✓ ]',
      bye: 'CONNECTION TERMINATED // Stay Gold.',
      langChanged: 'TERMINAL LANGUAGE: EN'
    }
  };

  /* Четыре Бездны для команды scan (названия берутся из js/data.js, если он подключён) */
  var ABYSS_FALLBACK = {
    crimson: { name: { ru: 'Алая Бездна', en: 'The Crimson Abyss' }, color: '#e25858' },
    gilded: { name: { ru: 'Позолоченная Бездна', en: 'The Gilded Abyss' }, color: '#c9a227' },
    violet: { name: { ru: 'Фиолетовая Бездна', en: 'The Violet Abyss' }, color: '#a45ee0' },
    silent: { name: { ru: 'Бездна Безмолвия', en: 'The Abyss of Silence' }, color: '#8fa1b8' }
  };

  var PROPHECIES = {
    crimson: {
      ru: ['Твой пульс станет барабаном, и мир шагнёт в такт.', 'Ты заплатишь кровью за ноту — и не пожалеешь о сделке.', 'Тот, кто боится гула, однажды станет его эхом.'],
      en: ['Your pulse will become a drum, and the world will step in time.', 'You will pay for a note in blood — and never regret the deal.', 'He who fears the hum will one day become its echo.']
    },
    gilded: {
      ru: ['Золото запомнит твоё имя дольше, чем ты сам.', 'Не бери больше света, чем сможешь отдать тьме.', 'Хор позовёт тебя трижды; на третий раз — откликнись.'],
      en: ['Gold will remember your name longer than you will.', 'Take no more light than you can give back to the dark.', 'The choir will call you three times; answer on the third.']
    },
    violet: {
      ru: ['Зеркало ответит не твоими словами — прислушайся к ним.', 'Сон, который ты продал, вернётся с процентами.', 'Одно эхо в тебе лжёт. Найди, какое.'],
      en: ['The mirror will answer in words not your own — listen to them.', 'The dream you sold will return with interest.', 'One echo inside you is lying. Find out which.']
    },
    silent: {
      ru: ['Тишина — не пустота, а ответ, к которому ты ещё не готов.', 'Последняя нота ждёт тебя не в конце, а посередине.', 'Карта, которую ты ищешь, нарисована отсутствием звука.'],
      en: ['Silence is not emptiness but an answer you are not ready for.', 'The last note waits for you not at the end, but in the middle.', 'The map you seek is drawn in the absence of sound.']
    }
  };

  var LORE = [
    {
      who: { ru: 'ДНЕВНИК КАСТЕРА · запись 07', en: 'CASTER’S DIARY · entry 07' },
      text: {
        ru: 'Я больше не пою. Нота поёт мной. Утром я проснулся, и на языке был вкус золота, а в ушах — чужой голос, который называл меня по имени, которого я ещё не получил. Лира говорит: Хребет выбирает тех, кто громче всех молчит. Не уверен, что это комплимент.',
        en: 'I no longer sing. The note sings me. This morning I woke with the taste of gold on my tongue and a stranger’s voice in my ears, calling me by a name I have not yet been given. Lyra says the Spine chooses those who are loudest in their silence. I am not sure that is a compliment.'
      }
    },
    {
      who: { ru: 'ЗАПИСЬ ОНИ · фрагмент 03', en: 'ONI’S RECORD · fragment 03' },
      text: {
        ru: 'Приказ был прост: привести приговор в исполнение. Но когда я увидел его руку — жилу, горящую золотом, — я впервые за сто лет опустил клинок. Не из жалости. Из любопытства. Кто-то должен узнать, чем кончается песня, которую не должны были услышать.',
        en: 'The order was simple: carry out the sentence. But when I saw his arm — the vein burning gold — I lowered my blade for the first time in a hundred years. Not out of pity. Out of curiosity. Someone has to learn how a song ends that was never meant to be heard.'
      }
    },
    {
      who: { ru: 'ДНЕВНИК КАСТЕРА · запись 12', en: 'CASTER’S DIARY · entry 12' },
      text: {
        ru: 'Бездны не такие, как их рисуют. Алая не злая — она голодная. Позолоченная не добрая — она помнит. Если однажды я сорвусь, найдите меня на мосту из костей и меди и просто помолчите рядом. Этого хватит.',
        en: 'The Abysses are not what they are painted to be. The Crimson is not evil — it is hungry. The Gilded is not kind — it remembers. If I ever break, find me on the bridge of bone and copper and simply keep silent beside me. That will be enough.'
      }
    },
    {
      who: { ru: 'ЗАПИСЬ ОНИ · фрагмент 09', en: 'ONI’S RECORD · fragment 09' },
      text: {
        ru: 'Бункер хранит не оружие. Он хранит тишину, которую я украл у Безмолвия. Иногда я включаю её на минуту и слушаю, как в ней растёт частота. Страшно подумать, что будет, когда она заговорит.',
        en: 'The bunker keeps no weapons. It keeps a silence I stole from the Abyss of Silence. Sometimes I play it for a minute and listen to a frequency growing inside it. I dread to think what happens when it starts to speak.'
      }
    }
  ];

  /* ==========================================================================
     УТИЛИТЫ
     ========================================================================== */
  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // язык: localStorage («gildspine-lang») → API i18n → атрибут lang
  function lang() {
    try {
      var s = window.localStorage.getItem(CONFIG.langKey);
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

  function t(key) {
    var pack = T[lang()] || T.ru;
    return pack[key] !== undefined ? pack[key] : key;
  }

  function loc(field) {
    if (field && typeof field === 'object') return field[lang()] || field.ru;
    return field;
  }

  function readUnlocked() {
    try { return window.localStorage.getItem(CONFIG.unlockKey) === '1'; } catch (e) { return false; }
  }

  function saveUnlocked() {
    try { window.localStorage.setItem(CONFIG.unlockKey, '1'); } catch (e) { /* без сохранения */ }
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
     СТИЛИ
     ========================================================================== */
  var CSS = [
    /* скрытый символ в футере */
    '.tm-rune{display:block;margin:1.1rem auto 0;padding:.7rem 1.2rem;font:500 .72rem/1 \'JetBrains Mono\',ui-monospace,monospace;',
    'letter-spacing:.24em;color:#c9a227;background:none;border:0;opacity:.16;cursor:pointer;transition:opacity .4s,text-shadow .4s}',
    '.tm-rune:hover,.tm-rune:focus-visible{opacity:.9;text-shadow:0 0 12px rgba(201,162,39,.7)}',
    '.tm-rune:focus-visible{outline:1px dashed #c9a227;outline-offset:3px}',

    /* окно */
    'html.tm-lock,html.tm-lock body{overflow:hidden}',
    '.tm-overlay{position:fixed;left:0;top:0;width:100%;height:100%;z-index:100100;display:flex;align-items:center;justify-content:center;',
    'padding:clamp(.4rem,2.5vw,2rem);box-sizing:border-box;background:rgba(3,2,7,.9);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);',
    'opacity:0;visibility:hidden;transition:opacity .3s ease,visibility 0s linear .3s}',
    '.tm-overlay.is-open{opacity:1;visibility:visible;transition-delay:0s}',
    '.tm-window{position:relative;width:min(980px,100%);height:min(86vh,720px);display:flex;flex-direction:column;overflow:hidden;',
    "font-family:'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9cfa8;",
    'background:radial-gradient(90% 70% at 50% 0%,rgba(123,44,191,.16),transparent 70%),radial-gradient(80% 60% at 100% 100%,rgba(139,0,0,.2),transparent 70%),#07060b;',
    'border:1px solid rgba(201,162,39,.6);border-radius:6px;',
    'box-shadow:0 0 0 1px rgba(10,10,15,.9),0 0 36px rgba(201,162,39,.18),0 0 90px rgba(139,0,0,.2),inset 0 0 70px rgba(0,0,0,.65);',
    'transform:translateY(12px) scale(.985);transition:transform .35s cubic-bezier(.22,.61,.36,1),box-shadow .6s}',
    '.tm-overlay.is-open .tm-window{transform:none}',
    '.tm-window.tm-unlock{box-shadow:0 0 0 1px rgba(10,10,15,.9),0 0 60px rgba(201,162,39,.55),0 0 120px rgba(201,162,39,.25),inset 0 0 70px rgba(0,0,0,.65)}',

    /* эффект старого монитора: сканлайны, виньетка, мерцание */
    '.tm-window::before{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;',
    'background:repeating-linear-gradient(0deg,rgba(0,0,0,.3) 0 1px,transparent 1px 3px)}',
    '.tm-window::after{content:"";position:absolute;inset:0;z-index:6;pointer-events:none;',
    'background:radial-gradient(120% 100% at 50% 50%,transparent 55%,rgba(0,0,0,.55));animation:tm-flicker 6s steps(1) infinite}',
    '@keyframes tm-flicker{0%,100%{opacity:1}46%{opacity:1}47%{opacity:.82}48%{opacity:1}83%{opacity:.9}84%{opacity:1}}',
    '@keyframes tm-blink{50%{opacity:0}}',

    /* шапка окна */
    '.tm-bar{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:.8rem;padding:.55rem .8rem .55rem 1rem;',
    'border-bottom:1px solid rgba(201,162,39,.3);background:rgba(10,10,15,.7)}',
    '.tm-title{margin:0;font-size:.72rem;font-weight:500;letter-spacing:.14em;color:#c9a227;text-shadow:0 0 8px rgba(201,162,39,.45);',
    'overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.tm-dots{display:flex;gap:.35rem;flex:0 0 auto}',
    '.tm-dots i{display:block;width:8px;height:8px;border-radius:50%;background:#8b0000;box-shadow:0 0 6px rgba(139,0,0,.8)}',
    '.tm-dots i:nth-child(2){background:#c9a227;box-shadow:0 0 6px rgba(201,162,39,.8)}',
    '.tm-dots i:nth-child(3){background:#7b2cbf;box-shadow:0 0 6px rgba(123,44,191,.8)}',
    '.tm-x{flex:0 0 auto;display:grid;place-items:center;width:36px;height:36px;padding:0;font:500 1.2rem/1 inherit;color:#c9a227;',
    'background:transparent;border:1px solid rgba(201,162,39,.4);border-radius:3px;cursor:pointer;transition:color .2s,border-color .2s,box-shadow .3s}',
    '.tm-x:hover{color:#e6c457;border-color:#c9a227;box-shadow:0 0 12px rgba(201,162,39,.4)}',
    '.tm-x:focus-visible,.tm-chip:focus-visible{outline:2px solid #e6c457;outline-offset:2px}',

    /* журнал */
    '.tm-log{position:relative;z-index:2;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:1rem 1.1rem;',
    'font-size:.86rem;line-height:1.6;color:#d9cfa8;text-shadow:0 0 6px rgba(201,162,39,.28);scrollbar-width:thin;scrollbar-color:#8a6d12 transparent}',
    '.tm-line{margin:0 0 .35rem;white-space:pre-wrap;word-break:break-word}',
    '.tm-gold{color:#e6c457;text-shadow:0 0 10px rgba(201,162,39,.55)}',
    '.tm-red{color:#e25858;text-shadow:0 0 10px rgba(139,0,0,.7)}',
    '.tm-neon{color:#a45ee0;text-shadow:0 0 10px rgba(123,44,191,.7)}',
    '.tm-ok{color:#7dffa0;text-shadow:0 0 10px rgba(46,204,113,.6)}',
    '.tm-dim{color:#8d8670;text-shadow:none}',
    '.tm-echo{color:#a09eae;text-shadow:none}',
    '.tm-link{color:#e6c457;border-bottom:1px dashed rgba(201,162,39,.7);text-decoration:none}',
    '.tm-link:hover{color:#fff}',
    '.tm-caret{display:inline-block;width:.55em;height:1em;margin-left:1px;vertical-align:-.15em;background:#c9a227;animation:tm-blink 1s steps(1) infinite}',
    '.tm-btn{display:inline-block;margin-left:.6rem;padding:.1rem .45rem;font:inherit;font-size:.78rem;color:#c9a227;background:transparent;',
    'border:1px solid rgba(201,162,39,.5);border-radius:2px;cursor:pointer}',
    '.tm-btn:hover{color:#fff;border-color:#c9a227}',

    /* строка ввода */
    '.tm-prompt{position:relative;z-index:2;display:flex;align-items:center;gap:.6rem;padding:.65rem 1rem;border-top:1px solid rgba(201,162,39,.3);background:rgba(10,10,15,.8)}',
    '.tm-ps{flex:0 0 auto;font-size:.86rem;font-weight:700;color:#c9a227;text-shadow:0 0 8px rgba(201,162,39,.5)}',
    '.tm-input{flex:1 1 auto;min-width:0;padding:.35rem 0;font:inherit;font-size:16px;color:#e6c457;background:transparent;border:0;outline:none;',
    'caret-color:#c9a227;text-shadow:0 0 8px rgba(201,162,39,.4)}',
    '.tm-input::placeholder{color:#5f5a48}',
    '@media (min-width:700px){.tm-input{font-size:.9rem}}',

    /* быстрые кнопки-подсказки */
    '.tm-quick{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:.45rem;padding:.55rem 1rem .85rem;background:rgba(10,10,15,.8)}',
    '.tm-chip{min-height:38px;padding:.3rem .8rem;font:500 .76rem/1 inherit;letter-spacing:.04em;color:#c9a227;background:rgba(201,162,39,.06);',
    'border:1px solid rgba(201,162,39,.4);border-radius:2px;cursor:pointer;transition:color .2s,border-color .2s,box-shadow .3s,background-color .2s}',
    '.tm-chip:hover{color:#fff;border-color:#c9a227;box-shadow:0 0 12px rgba(201,162,39,.35);background:rgba(201,162,39,.12)}',
    '.tm-chip[hidden]{display:none}',
    '@media (pointer:coarse){.tm-chip{min-height:44px}}',
    '@media (prefers-reduced-motion:reduce){.tm-window::after,.tm-caret{animation:none}}',
    '@media print{.tm-overlay,.tm-rune{display:none!important}}'
  ].join('');

  var styleInjected = false;
  function injectStyle() {
    if (styleInjected) return;
    styleInjected = true;
    var s = doc.createElement('style');
    s.id = 'tm-style';
    s.textContent = CSS;
    (doc.head || html).appendChild(s);
  }

  /* ==========================================================================
     СОСТОЯНИЕ И DOM
     ========================================================================== */
  var overlay, win, titleEl, log, input, quick, closeBtn, cancelChip;
  var built = false;
  var isOpen = false;
  var lastFocus = null;
  var mode = 'cmd';          // 'cmd' | 'code' (ждём код доступа)
  var fails = 0;
  var unlocked = readUnlocked();
  var session = 0;           // увеличивается при закрытии — обрывает печать
  var queue = Promise.resolve();
  var busy = 0;
  var skip = false;
  var history = [];
  var histPos = -1;
  var loreIndex = Math.floor(Math.random() * LORE.length);
  var COMMANDS = ['help', 'scan', 'lore', 'frequency', 'clear', 'exit'];

  function build() {
    if (built) return;
    built = true;
    injectStyle();

    overlay = el('div', 'tm-overlay');
    overlay.setAttribute('aria-hidden', 'true');

    win = el('div', 'tm-window');
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');

    var bar = el('div', 'tm-bar');
    var dots = el('div', 'tm-dots');
    for (var i = 0; i < 3; i++) dots.appendChild(doc.createElement('i'));
    dots.setAttribute('aria-hidden', 'true');
    titleEl = el('h2', 'tm-title');
    titleEl.id = 'tm-title';
    win.setAttribute('aria-labelledby', 'tm-title');
    closeBtn = el('button', 'tm-x', '×');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', close);
    bar.appendChild(dots);
    bar.appendChild(titleEl);
    bar.appendChild(closeBtn);

    log = el('div', 'tm-log');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');
    log.addEventListener('click', function () { if (busy) skip = true; });

    var prompt = el('form', 'tm-prompt');
    prompt.setAttribute('autocomplete', 'off');
    var ps = el('span', 'tm-ps', 'ABYSS>');
    ps.setAttribute('aria-hidden', 'true');
    input = el('input', 'tm-input');
    input.type = 'text';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'send');
    prompt.appendChild(ps);
    prompt.appendChild(input);
    prompt.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value;
      input.value = '';
      if (busy) skip = true; // Enter во время печати — показать текст сразу
      run(value);
    });

    // быстрые кликабельные подсказки (удобно с телефона)
    quick = el('div', 'tm-quick');
    quick.setAttribute('role', 'group');
    COMMANDS.concat(['cancel']).forEach(function (cmd) {
      var b = el('button', 'tm-chip', cmd);
      b.type = 'button';
      b.setAttribute('data-cmd', cmd);
      b.addEventListener('click', function () {
        if (busy) skip = true;
        run(cmd);
        if (isOpen) input.focus();
      });
      if (cmd === 'cancel') { b.hidden = true; cancelChip = b; }
      quick.appendChild(b);
    });

    win.appendChild(bar);
    win.appendChild(log);
    win.appendChild(prompt);
    win.appendChild(quick);
    overlay.appendChild(win);
    doc.body.appendChild(overlay);

    // клик по фону закрывает окно
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
    overlay.addEventListener('keydown', onOverlayKey);
    overlay.addEventListener('pointerdown', function () { if (busy) skip = true; });

    // история и автодополнение
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        if (history.length) { histPos = Math.min(history.length - 1, histPos + 1); input.value = history[history.length - 1 - histPos]; }
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        histPos = Math.max(-1, histPos - 1);
        input.value = histPos < 0 ? '' : history[history.length - 1 - histPos];
        e.preventDefault();
      } else if (e.key === 'Tab') {
        var v = input.value.trim().toLowerCase();
        if (v) {
          var m = COMMANDS.filter(function (c) { return c.indexOf(v) === 0; });
          if (m.length === 1) { input.value = m[0]; e.preventDefault(); }
        }
      }
    });

    // на мобильных клавиатура уменьшает видимую область — подгоняем высоту окна
    if (window.visualViewport) {
      var fit = function () {
        if (!isOpen) return;
        var vv = window.visualViewport;
        overlay.style.height = vv.height + 'px';
        overlay.style.top = vv.offsetTop + 'px';
        win.style.height = 'min(86vh,720px)';
        win.style.maxHeight = '100%';
      };
      window.visualViewport.addEventListener('resize', fit);
      window.visualViewport.addEventListener('scroll', fit);
    }

    refreshLabels();
  }

  function refreshLabels() {
    if (!built) return;
    titleEl.textContent = t('title');
    win.setAttribute('aria-label', t('dialog'));
    closeBtn.setAttribute('aria-label', t('close'));
    input.placeholder = t('placeholder');
    Array.prototype.forEach.call(quick.children, function (b) {
      b.setAttribute('aria-label', t('chipAria').replace('{cmd}', b.getAttribute('data-cmd')));
    });
  }

  function onOverlayKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (busy && e.key.length === 1) skip = true;
    if (e.key !== 'Tab') return;
    var focusables = Array.prototype.filter.call(
      overlay.querySelectorAll('button:not([hidden]), input, a[href]'),
      function (n) { return !n.disabled && n.offsetParent !== null; }
    );
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ==========================================================================
     ПЕЧАТЬ ПО БУКВАМ
     ========================================================================== */
  function scroll() { log.scrollTop = log.scrollHeight; }

  function enqueue(fn) {
    var my = session;
    busy++;
    queue = queue.then(function () {
      if (my !== session) return null;
      return fn(my);
    }).then(function () {
      busy = Math.max(0, busy - 1);
      if (busy === 0) skip = false;
    }, function () {
      busy = Math.max(0, busy - 1);
      if (busy === 0) skip = false;
    });
    return queue;
  }

  // parts: строка или массив { t: текст, c: класс, color, href }
  function normParts(p) {
    if (typeof p === 'string') return [{ t: p }];
    return p.map(function (x) { return typeof x === 'string' ? { t: x } : x; });
  }

  function typeLine(parts, cls, speed, my) {
    return new Promise(function (resolve) {
      var arr = normParts(parts);
      var line = el('div', 'tm-line' + (cls ? ' ' + cls : ''));
      log.appendChild(line);
      var spans = arr.map(function (p) {
        var s = p.href ? el('a', 'tm-link') : el('span', p.c ? 'tm-' + p.c : '');
        if (p.href) { s.href = p.href; s.target = '_blank'; s.rel = 'noopener noreferrer'; }
        if (p.color) s.style.color = p.color;
        line.appendChild(s);
        return s;
      });

      function fillAll() {
        for (var k = 0; k < arr.length; k++) spans[k].textContent = arr[k].t;
        scroll();
      }

      var delay = speed === undefined ? 14 : speed;
      if (delay === 0 || reduced()) { fillAll(); resolve(); return; }

      var caret = el('span', 'tm-caret');
      line.appendChild(caret);
      var si = 0;
      var ci = 0;
      var step = delay < 10 ? 3 : (delay < 16 ? 2 : 1);

      (function tick() {
        if (my !== session) { resolve(); return; }
        if (skip) { fillAll(); if (caret.parentNode) caret.parentNode.removeChild(caret); resolve(); return; }
        for (var n = 0; n < step; n++) {
          while (si < arr.length && ci >= arr[si].t.length) { si++; ci = 0; }
          if (si >= arr.length) break;
          ci++;
          spans[si].textContent = arr[si].t.slice(0, ci);
        }
        scroll();
        while (si < arr.length && ci >= arr[si].t.length) { si++; ci = 0; }
        if (si >= arr.length) {
          if (caret.parentNode) caret.parentNode.removeChild(caret);
          resolve();
          return;
        }
        window.setTimeout(tick, delay);
      })();
    });
  }

  function out(parts, cls, speed) {
    return enqueue(function (my) { return typeLine(parts, cls, speed, my); });
  }

  function instant(parts, cls) {
    return enqueue(function (my) { return typeLine(parts, cls, 0, my); });
  }

  function blank() { return instant(' ', 'tm-dim'); }

  // произвольный элемент в журнале (кнопка копирования и т. п.)
  function appendNode(node) {
    return enqueue(function () {
      log.appendChild(node);
      scroll();
    });
  }

  /* ==========================================================================
     КОМАНДЫ
     ========================================================================== */
  function greet() {
    out(t('greet1'), 'gold', 24);
    out(t('greet2'), 'dim', 18);
  }

  function cmdHelp() {
    out(t('helpTitle'), 'gold', 10);
    var rows = t('help').slice();
    if (unlocked) rows.push(t('helpSector'));
    rows.forEach(function (r) {
      var pad = r[0] + new Array(Math.max(1, 12 - r[0].length)).join(' ');
      out([{ t: '  ' + pad, c: 'gold' }, { t: '— ' + r[1], c: 'dim' }], '', 6);
    });
  }

  function abyssList() {
    var data = window.GildspineData;
    var ids = ['crimson', 'gilded', 'violet', 'silent'];
    return ids.map(function (id) {
      var fb = ABYSS_FALLBACK[id];
      var name = fb.name;
      if (data && typeof data.getAbyssById === 'function') {
        var a = data.getAbyssById(id);
        if (a && a.name) name = a.name;
      }
      return { id: id, name: name, color: fb.color };
    });
  }

  function progressBar(p) {
    var n = Math.round(p / 10);
    return '[' + new Array(n + 1).join('█') + new Array(11 - n).join('░') + '] ' + p + '%';
  }

  function cmdScan() {
    out(t('scanStart'), 'gold', 14);
    enqueue(function (my) {
      return new Promise(function (resolve) {
        var line = el('div', 'tm-line tm-neon');
        log.appendChild(line);
        var p = 0;
        var inc = reduced() ? 100 : 8;
        (function tick() {
          if (my !== session) { resolve(); return; }
          p = Math.min(100, p + (skip ? 100 : inc));
          line.textContent = progressBar(p);
          scroll();
          if (p >= 100) { resolve(); return; }
          window.setTimeout(tick, 70);
        })();
      });
    });

    // частота → принадлежность к Бездне (низкие — Алая, … высокие — Безмолвие)
    var freq = 40 + Math.random() * 1500;
    var bands = [180, 480, 900];
    var idx = freq < bands[0] ? 0 : (freq < bands[1] ? 1 : (freq < bands[2] ? 2 : 3));
    var abyss = abyssList()[idx];
    var res = 61 + Math.floor(Math.random() * 39);
    var L = lang();
    var prophecy = pick(PROPHECIES[abyss.id][L]);

    out([{ t: t('scanFreq') + ': ', c: 'dim' }, { t: freq.toFixed(1) + ' Hz', c: 'gold' }], '', 12);
    out([{ t: t('scanRes') + ': ', c: 'dim' }, { t: res + '%', c: 'gold' }], '', 12);
    out([{ t: t('scanAbyss') + ': ', c: 'dim' }, { t: String(loc(abyss.name)).toUpperCase(), color: abyss.color }], '', 12);
    out([{ t: t('scanProphecy') + ': ', c: 'dim' }, { t: '«' + prophecy + '»', c: 'gold' }], '', 18);
  }

  function cmdLore() {
    var entry = LORE[loreIndex % LORE.length];
    loreIndex++;
    out(t('loreStart'), 'dim', 10);
    out(loc(entry.who), 'gold', 12);
    out(loc(entry.text), '', 9);
  }

  function setMode(next) {
    mode = next;
    if (cancelChip) cancelChip.hidden = next !== 'code';
  }

  function cmdFrequency() {
    if (unlocked) {
      out(t('alreadyUnlocked'), 'dim', 10);
      revealSector(false);
      return;
    }
    fails = 0;
    setMode('code');
    out(t('freqIntro'), 'red', 14);
    out(t('freqPrompt'), 'gold', 14);
    out(t('freqHint'), 'dim', 14);
    out(t('freqCancel'), 'dim', 10);
  }

  function normCode(s) {
    return String(s).toUpperCase().replace(/Ё/g, 'Е').replace(/[^A-ZА-Я0-9]/g, '');
  }

  function isAccessCode(s) {
    var v = normCode(s);
    return ACCESS_CODES.some(function (c) { return normCode(c) === v; });
  }

  function handleCode(text) {
    if (isAccessCode(text)) {
      setMode('cmd');
      unlocked = true;
      saveUnlocked();
      win.classList.add('tm-unlock');
      window.setTimeout(function () { win.classList.remove('tm-unlock'); }, 1600);
      out(t('unlocked'), 'ok', 14);
      revealSector(true);
      return;
    }
    fails++;
    out(t('denied').replace('{n}', String(fails)), 'red', 12);
    if (fails === 3) out(t('freqHint2'), 'dim', 10);
  }

  // Секретный Сектор: тизер 2-й книги + награда (настраивается в REWARD вверху файла)
  function revealSector() {
    blank();
    out('▓▒░ ' + t('sectorTitle') + ' ░▒▓', 'gold', 14);
    out(loc(REWARD.title), 'neon', 12);
    loc(REWARD.teaser).forEach(function (p, i, arr) {
      out(p, i === arr.length - 1 ? 'dim' : '', 8);
    });
    blank();
    out([{ t: loc(REWARD.promoLabel) + ': ', c: 'dim' }, { t: REWARD.promoCode, c: 'gold' }], '', 18);

    var copyBtn = el('button', 'tm-btn', t('copy'));
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', function () {
      copyText(REWARD.promoCode).then(function () {
        copyBtn.textContent = t('copied');
        window.setTimeout(function () { copyBtn.textContent = t('copy'); }, 1800);
      }, function () { /* выделите код вручную */ });
    });
    var codeLine = el('div', 'tm-line');
    codeLine.appendChild(copyBtn);
    appendNode(codeLine);

    out([
      { t: loc(REWARD.linkLabel) + ': ', c: 'dim' },
      { t: loc(REWARD.linkText), href: REWARD.link }
    ], '', 10);
    out(loc(REWARD.note), 'dim', 8);
  }

  function cmdSector() {
    if (!unlocked) { out(t('sectorLocked'), 'red', 10); return; }
    revealSector(false);
  }

  function clearScreen() {
    session++;           // обрываем текущую печать
    queue = Promise.resolve();
    busy = 0;
    skip = false;
    log.textContent = '';
  }

  var ALIASES = {
    help: 'help', '?': 'help', помощь: 'help',
    scan: 'scan', скан: 'scan', сканировать: 'scan',
    lore: 'lore', лор: 'lore',
    frequency: 'frequency', частота: 'frequency', freq: 'frequency',
    clear: 'clear', cls: 'clear', очистить: 'clear',
    exit: 'exit', quit: 'exit', выход: 'exit',
    cancel: 'cancel', отмена: 'cancel',
    sector: 'sector', сектор: 'sector'
  };

  function run(raw) {
    var text = String(raw || '').trim();
    if (!text) return;
    instant([{ t: 'ABYSS> ', c: 'dim' }, { t: text, c: 'echo' }], 'tm-echo');
    history.push(text);
    histPos = -1;

    var word = text.toLowerCase().split(/\s+/)[0];
    var cmd = ALIASES[word] || null;

    // в режиме ввода кода служебные команды всё равно работают, остальное — попытка кода
    if (mode === 'code') {
      if (cmd === 'cancel') { setMode('cmd'); out(t('cancelled'), 'dim', 10); return; }
      if (cmd === 'exit') { cmdExit(); return; }
      if (cmd === 'clear') { clearScreen(); return; }
      if (cmd === 'help') { cmdHelp(); return; }
      handleCode(text);
      return;
    }

    switch (cmd) {
      case 'help': cmdHelp(); break;
      case 'scan': cmdScan(); break;
      case 'lore': cmdLore(); break;
      case 'frequency': cmdFrequency(); break;
      case 'sector': cmdSector(); break;
      case 'clear': clearScreen(); break;
      case 'exit': cmdExit(); break;
      case 'cancel': out(t('cancelled'), 'dim', 10); break;
      default: out(t('unknown').replace('{cmd}', text), 'red', 10);
    }
  }

  function cmdExit() {
    out(t('bye'), 'gold', 12);
    enqueue(function (my) {
      return new Promise(function (resolve) {
        window.setTimeout(function () { if (my === session) close(); resolve(); }, 450);
      });
    });
  }

  /* ==========================================================================
     ОТКРЫТИЕ / ЗАКРЫТИЕ
     ========================================================================== */
  function open() {
    if (isOpen) return;
    build();
    isOpen = true;
    lastFocus = doc.activeElement;
    session++;
    queue = Promise.resolve();
    busy = 0;
    skip = false;
    log.textContent = '';
    setMode('cmd');
    refreshLabels();

    overlay.setAttribute('aria-hidden', 'false');
    html.classList.add('tm-lock');
    window.requestAnimationFrame(function () {
      overlay.classList.add('is-open');
      window.setTimeout(function () { if (isOpen) input.focus(); }, 60);
    });
    greet();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    session++;           // обрываем печать
    queue = Promise.resolve();
    busy = 0;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    html.classList.remove('tm-lock');
    overlay.style.height = '';
    overlay.style.top = '';
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus(); } catch (e) { /* элемент мог исчезнуть */ }
    }
  }

  function toggle() { if (isOpen) close(); else open(); }

  /* ==========================================================================
     СПОСОБЫ ОТКРЫТИЯ
     ========================================================================== */

  // 1. Пять быстрых кликов по логотипу в шапке.
  //    Одиночный клик по-прежнему ведёт по ссылке логотипа — после короткой паузы.
  var taps = 0;
  var tapTimer = 0;
  var navTimer = 0;

  doc.addEventListener('click', function (e) {
    var logo = e.target && e.target.closest ? e.target.closest('.site-header .logo') : null;
    if (!logo) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    var href = logo.getAttribute('href');
    e.preventDefault();
    taps++;
    window.clearTimeout(tapTimer);
    window.clearTimeout(navTimer);

    if (taps >= CONFIG.tapsToOpen) {
      taps = 0;
      open();
      return;
    }
    tapTimer = window.setTimeout(function () { taps = 0; }, CONFIG.tapGapMs + 120);
    if (href) {
      navTimer = window.setTimeout(function () {
        taps = 0;
        window.location.href = href;
      }, CONFIG.tapGapMs);
    }
  }, true);

  // 2. Клавиша ~ (не срабатывает, пока пользователь печатает в поле формы)
  doc.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key !== '~' && e.code !== 'Backquote') return;
    var tgt = e.target;
    var typing = tgt && (tgt.tagName === 'TEXTAREA' || tgt.isContentEditable ||
      (tgt.tagName === 'INPUT' && tgt !== input));
    if (typing) return;
    e.preventDefault();
    toggle();
  });

  // 3. Скрытый символ [ ◈ ] внизу футера
  function injectRune() {
    var footer = doc.querySelector('.site-footer');
    if (!footer || footer.querySelector('.tm-rune')) return;
    injectStyle();
    var rune = el('button', 'tm-rune', '[ ◈ ]');
    rune.type = 'button';
    rune.setAttribute('aria-label', 'Terminal');
    rune.addEventListener('click', open);
    (footer.querySelector('.container') || footer).appendChild(rune);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', injectRune);
  else injectRune();

  // смена языка сайта: обновляем подписи терминала
  doc.addEventListener('gildspine:languagechange', function () {
    refreshLabels();
    if (isOpen) instant(t('langChanged'), 'tm-dim');
  });
  window.addEventListener('storage', function (e) {
    if (e.key === CONFIG.langKey) refreshLabels();
  });

  window.GildspineTerminal = {
    version: '1.0.0',
    open: open,
    close: close,
    toggle: toggle,
    run: function (cmd) { if (!isOpen) open(); run(cmd); },
    isOpen: function () { return isOpen; }
  };
})();
