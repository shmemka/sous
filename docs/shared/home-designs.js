(function () {
  const VALID = new Set(["graphite", "luminous", "bili"]);

  function getActiveHomeDesign() {
    const sp = new URLSearchParams(location.search).get("design");
    if (sp && VALID.has(sp)) return sp;
    const hash = location.hash || "";
    const qIdx = hash.indexOf("?");
    if (qIdx >= 0) {
      const hp = new URLSearchParams(hash.slice(qIdx + 1)).get("design");
      if (hp && VALID.has(hp)) return hp;
    }
    return "";
  }

  const design = getActiveHomeDesign();
  if (!design) return;

  document.documentElement.dataset.theme = "dark";
  document.body.dataset.homeDesign = design;

  const FONT_HREFS = {
    graphite: "https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&display=swap",
    luminous: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap",
    bili: "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap",
  };
  if (FONT_HREFS[design]) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREFS[design];
    document.head.appendChild(link);
  }

  /* Honest domain truths (unslop: zero invented vanity metrics, zero trailing periods on labels) */
  const DIRECTIONS = {
    detailing: {
      label: "Детейлинг",
      lead: "Полировка, керамика, плёнка и проверенные мастера рядом",
      facts: [
        ["Сверка по ФНС", "Юрлица и ИП подтверждаются за один рабочий день"],
        ["Сертификаты IDA", "Подтверждённая квалификация мастеров в профиле"],
        ["Прямые заявки", "Студии сами предлагают цену и время работы"],
      ],
    },
    wash: {
      label: "Автомойка",
      lead: "Срочные подмены на смену, расчёт химии и акции для клиентов",
      facts: [
        ["Подмены в тот же день", "Открытая ставка и расчёт сразу после смены"],
        ["Калькулятор расхода", "Точный расчёт автохимии на авто и на месяц"],
        ["Прогноз загрузки", "Аналитика потока по вашему адресу без ИНН"],
      ],
    },
    service: {
      label: "Автосервис",
      lead: "Заявки автовладельцев, найм механиков и коллективный опт",
      facts: [
        ["Без посредников", "Прямой контакт со специалистами и клиентами"],
        ["Коллективный опт", "Общие закупки расходников по цене поставщика"],
        ["Мультиаккаунт", "Администраторы работают без пароля владельца"],
      ],
    },
  };

  const ROLES = [
    {
      id: "biz",
      num: "01",
      label: "Руководитель",
      desc: "Мастера на смену, клиенты из заявок, закупки и прогноз спроса",
      points: ["Вакансии и срочные подмены", "Мультиаккаунт для команды", "Аналитика потока по локации"],
      ctaText: "Зарегистрировать компанию",
      ctaHref: "login/?role=employer#/register",
      mock: {
        kicker: "Кабинет студии · Сегодня",
        badge: "ФНС ✓",
        badgeOk: true,
        rows: [
          ["Полировщик на подмену", "Отклики мастеров с сертификатом", "6 500 ₽"],
          ["Заявка · Керамика 9H", "Кроссовер · рядом с локацией", "Отклик"],
        ],
        footL: "Мультиаккаунт для администраторов",
        footR: "Активно",
      },
      tiles: [
        { main: true, icon: "i-brief", title: "Разместить вакансию", desc: "Постоянная работа и отклики мастеров", href: "vacancies/#/new" },
        { icon: "i-clock", title: "Найти подмену", desc: "Мастер на горящую смену", href: "gigs/#/new" },
        { icon: "i-users", title: "База специалистов", desc: "Резюме и сертификаты", href: "specialists/" },
        { icon: "i-send", title: "Заявки клиентов", desc: "Предложите свою цену", href: "orders/" },
        { icon: "i-calc", title: "Калькулятор химии", desc: "Расчёт на авто и месяц", href: "calculator/" },
      ],
    },
    {
      id: "own",
      num: "02",
      label: "Автовладелец",
      desc: "Проверенные студии рядом, отклики с ценой и скидки по QR",
      points: ["Компании с отметкой ФНС", "Студии сами называют цену", "Скидки и кросс-промо по QR"],
      ctaText: "Войти как автовладелец",
      ctaHref: "login/?role=client#/register",
      mock: {
        kicker: "Отклики на заявку · Химчистка",
        badge: "Предложения",
        rows: [
          ["Детейлинг Центр", "Завтра в 11:00 · отметка ФНС", "9 500 ₽"],
          ["АвтоПрофи", "Сегодня в 16:00 · реальные отзывы", "8 900 ₽"],
        ],
        footL: "Выбор по цене, отзывам и адресу",
        footR: "Открыть →",
      },
      tiles: [
        { main: true, icon: "i-send", title: "Создать заявку", desc: "Студии предложат цену и время", href: "orders/#/new" },
        { icon: "i-pin", title: "Исполнители на карте", desc: "Рейтинг и отзывы рядом", href: "sous-map/" },
        { icon: "i-shield", title: "Каталог студий", desc: "Проверенная база", href: "companies/" },
        { icon: "i-tag", title: "Акции и скидки", desc: "Промокоды по QR", href: "promos/" },
        { icon: "i-doc", title: "Мои заявки", desc: "Статус и отклики", href: "orders/" },
      ],
    },
    {
      id: "pro",
      num: "03",
      label: "Специалист",
      desc: "Вакансии с открытой оплатой, смены с расчётом день в день",
      points: ["Ставка за смену видна сразу", "Прямые заказы автовладельцев", "Сертификат Учебного центра"],
      ctaText: "Войти как специалист",
      ctaHref: "login/?role=worker#/register",
      mock: {
        kicker: "Смены и вакансии рядом",
        badge: "Оплата сразу",
        badgeOk: true,
        rows: [
          ["Срочная подмена · Детейлер", "10:00–20:00 · расчёт в конце дня", "6 800 ₽"],
          ["Мастер автомойки · 2/2", "Открытая ставка · проверенная студия", "115 000 ₽"],
        ],
        footL: "Регистрация по номеру телефона",
        footR: "Откликнуться →",
      },
      tiles: [
        { main: true, icon: "i-brief", title: "Найти работу", desc: "Вакансии автомоек, детейлинга и СТО", href: "vacancies/" },
        { icon: "i-clock", title: "Взять подмену", desc: "Расчёт в конце смены", href: "gigs/" },
        { icon: "i-doc", title: "Создать резюме", desc: "Его увидят студии", href: "resume/#/new" },
        { icon: "i-send", title: "Прямые заказы", desc: "Заявки автовладельцев", href: "orders/" },
        { icon: "i-cap", title: "Учебный центр", desc: "Курсы с сертификатом", href: "training/" },
      ],
    },
    {
      id: "sup",
      num: "04",
      label: "Поставщик",
      desc: "Прямые запросы студий на материалы и коллективный опт",
      points: ["Запросы исполнителей на химию", "Сбор коллективных партий", "Спрос по районам"],
      ctaText: "Стать поставщиком",
      ctaHref: "login/?role=supplier#/register",
      mock: {
        kicker: "Коллективная партия · Керамика",
        badge: "Набор объёма",
        progress: 76,
        rows: [
          ["Партия автохимии · 380 из 500 л", "Студии заявляют объём напрямую", "Опт"],
        ],
        footL: "Эскроу-расчёт и контроль отгрузки",
        footR: "Без посредников",
      },
      tiles: [
        { main: true, icon: "i-doc", title: "Заявки на закупку", desc: "Откликайтесь на запросы студий", href: "supply-requests/" },
        { icon: "i-box", title: "Предложить опт", desc: "Собрать коллективную партию", href: "purchases/#/new" },
        { icon: "i-cart", title: "Каталог поставщиков", desc: "Ваша витрина и прайс", href: "suppliers/" },
        { icon: "i-chart", title: "Аналитика спроса", desc: "Данные по районам", href: "analytics/" },
        { icon: "i-tag", title: "Создать акцию", desc: "Спецусловия для студий", href: "promos/#/new" },
      ],
    },
    {
      id: "par",
      num: "05",
      label: "Партнёр другой сферы",
      desc: "QR-скидки и кросс-промо для автовладельцев на вашей локации",
      points: ["QR-коды с проверкой на кассе", "Показ по городу и роли", "Статистика сканирований"],
      ctaText: "Стать партнёром",
      ctaHref: "login/?role=partner#/register",
      mock: {
        kicker: "Кросс-промо · QR на кассе",
        badge: "Активно",
        badgeOk: true,
        qr: { title: "Кофе −15% после мойки", sub: "Проверка кода на кассе за пару секунд" },
        footL: "Таргет по локации рядом со студиями",
        footR: "Учёт активаций",
      },
      tiles: [
        { main: true, icon: "i-tag", title: "Разместить промокод", desc: "Предложение для автовладельцев", href: "promos/#/new" },
        { icon: "i-percent", title: "Создать кросс-промо", desc: "Совместная акция со студиями", href: "promos/#/new" },
        { icon: "i-chat", title: "Обсудить партнёрство", desc: "Связаться с командой", href: "contacts/" },
        { icon: "i-tag", title: "Акции участников", desc: "Посмотреть примеры", href: "promos/" },
      ],
    },
  ];

  const STEPS = [
    {
      n: "01",
      title: "Регистрация по роли",
      short: "Вход по номеру телефона без лишних анкет",
      preview: {
        kicker: "Шаг 01 · Вход по номеру",
        badge: "SMS-код",
        rows: [
          ["+7 (916) •••-••-01", "Подтверждение входа по SMS", "Готово"],
        ],
        chips: ["Руководитель", "Автовладелец", "Специалист", "Поставщик"],
        footL: "Просмотр разделов открыт без входа",
        footR: "30 сек",
      },
    },
    {
      n: "02",
      title: "Проверка бизнеса по ФНС",
      short: "Только для юрлиц и ИП — сверка за один рабочий день",
      preview: {
        kicker: "Шаг 02 · Верификация бизнеса",
        badge: "ФНС ✓",
        badgeOk: true,
        rows: [
          ["Юрлица и ИП", "Сверка ИНН/ОГРН по реестрам ФНС", "1 день"],
          ["Автовладельцы и мастера", "Проверка документов не нужна", "Сразу"],
        ],
        footL: "Отметка появляется в профиле и на карте",
        footR: "ЕГРЮЛ",
      },
    },
    {
      n: "03",
      title: "Единый кабинет",
      short: "Заявки, вакансии, смены, закупки и обучение в одном окне",
      preview: {
        kicker: "Шаг 03 · Рабочий кабинет",
        badge: "Всё вместе",
        rows: [
          ["Заявки и чаты", "Прямые отклики без посредников", "Онлайн"],
          ["Вакансии и подмены", "Поиск мастеров и смен рядом", "Без комиссий"],
          ["Закупки и аналитика", "Оптовые партии и прогноз потока", "В кабинете"],
        ],
        footL: "Доступно с телефона и компьютера",
        footR: "Единый вход",
      },
    },
  ];

  const DIRECTORY = [
    {
      id: "work",
      title: "Работа",
      items: [
        { title: "Вакансии", desc: "Постоянная работа и найм мастеров", href: "vacancies/" },
        { title: "Специалисты", desc: "Резюме с опытом и сертификатами", href: "specialists/" },
        { title: "Подмены", desc: "Срочные смены с оплатой в тот же день", href: "gigs/" },
      ],
    },
    {
      id: "owners",
      title: "Автовладельцам",
      items: [
        { title: "Заявки на услуги", desc: "Студии откликаются со своей ценой", href: "orders/" },
        { title: "Акции и скидки", desc: "Скидки и кросс-промо по QR", href: "promos/" },
        { title: "Точки обслуживания", desc: "Автомойки, детейлинг и автосервисы", href: "companies/" },
        { title: "СОУС Карты", desc: "Исполнители на карте города", href: "sous-map/" },
      ],
    },
    {
      id: "supply",
      title: "Закупки",
      items: [
        { title: "Заявки на закупку", desc: "Запросы студий на автохимию", href: "supply-requests/" },
        { title: "Коллективный опт", desc: "Совместные партии со скидкой", href: "suppliers/" },
        { title: "Поставщики", desc: "Дистрибьюторы и прайсы", href: "suppliers/?tab=suppliers" },
      ],
    },
    {
      id: "services",
      title: "Сервисы",
      items: [
        { title: "Калькулятор химии", desc: "Расчёт расхода на месяц или авто", href: "calculator/" },
        { title: "Аналитика бизнеса", desc: "Прогноз потока и загрузки по адресу", href: "analytics/" },
      ],
    },
    {
      id: "community",
      title: "Сообщество",
      items: [
        { title: "Лента новостей", desc: "Главное в отрасли и у участников", href: "feed/" },
        { title: "Чаты", desc: "Личные диалоги и каналы", href: "chats/" },
        { title: "Чёрные списки", desc: "Предупреждения по городам и ролям", href: "blacklist/" },
        { title: "Учебный центр", desc: "Обучение и сертификация мастеров", href: "training/" },
        { title: "Мероприятия", desc: "Выставки, встречи и форумы", href: "events/" },
      ],
    },
  ];

  const TRUST = [
    { icon: "i-shield", title: "Сверка по ФНС", text: "Юрлица и ИП проходят проверку по реестрам" },
    { icon: "i-cap", title: "Сертификация", text: "Обучение и экзамены по стандартам IDA" },
    { icon: "i-doc", title: "Кодекс отрасли", text: "Единые правила и защита от демпинга" },
    { icon: "i-lock", title: "Приватность ролей", text: "Раздельная видимость данных участников" },
  ];

  const MANIFEST = [
    "На протяжении десятилетий российская индустрия Автоуслуг существовала как совокупность разрозненных игроков: сервисные предприятия, мастера, поставщики и клиенты действовали в информационной изоляции друг от друга.",
    "СОУС создаёт единое верифицированное пространство, в котором участники взаимодействуют по понятным правилам, подтверждают полномочия документально и несут обязательства по качеству перед сообществом и клиентом.",
    "Наша миссия — зрелая профессиональная среда, где добросовестная работа, квалификация и репутация дают системное преимущество.",
  ];

  const FAQ = [
    ["Как проходит верификация участников?", "Подтверждение по ФНС касается только юрлиц и ИП (1 рабочий день). Автовладельцы и специалисты регистрируются просто по номеру телефона."],
    ["Какие критерии сертификации мастеров?", "Очное или дистанционное обучение, теоретический экзамен и практика перед комиссией по стандартам IDA. Сертификат действует 1 год."],
    ["Что входит в аналитические расчёты?", "Прогноз потока, пиков загрузки, динамики чеков и рекомендации по вашей локации без раскрытия ИНН и точной выручки."],
    ["Как устроены коллективные закупки?", "Поставщик публикует оптовую партию с порогом объёма. Студии заявляют нужный литраж и выкупают партию напрямую по оптовой цене."],
    ["Какие гарантии качества предоставляет платформа?", "Резиденты работают по SOUS Detailing Standard. При споре служба модерации проводит разбор с независимыми экспертами."],
    ["Как стать отраслевым партнёром?", "Оставьте запрос через раздел «Контакты» — согласуем формат акций, кросс-промо или обучающих программ."],
    ["Какие международные стандарты применяются?", "ISO 9001, ISO 14001, рекомендации IDA и регламенты RCWA, адаптированные к требованиям ГОСТ и законодательства РФ."],
    ["Есть ли программы для учебных заведений?", "Да, действует меморандум с техническими колледжами и вузами: бесплатный доступ к материалам и стажировки у резидентов."],
    ["Какие юридические инструменты доступны?", "Типовые договоры (трудовой, подряда, поставки, услуг), шаблоны претензий и профильные консультации."],
    ["Как защищены данные?", "Соответствие 152-ФЗ, размещение в Yandex Cloud, платежи через «Точка банк» (PCI DSS) и раздельная видимость между ролями."],
    ["За что могут отозвать доступ?", "За подтверждённое нарушение отраслевого кодекса, подделку документов, систематические претензии или демпинг."],
  ];

  const ORG_BADGE_SVG = `<svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none"><circle cx="16" cy="16" r="15" fill="rgba(232,88,30,.12)" stroke="rgba(232,88,30,.32)" stroke-width="1.2"/><path d="M16 7.8L23.5 11.6V13H8.5V11.6L16 7.8Z" fill="#e8581e"/><rect x="10.2" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#e8581e"/><rect x="14.9" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#e8581e"/><rect x="19.6" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#e8581e"/><rect x="8.5" y="22" width="15" height="1.8" rx="0.7" fill="#e8581e"/></svg>`;
  const sym = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;

  function renderMock(m) {
    const qrCells = [1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1]
      .map((v) => `<span${v ? "" : ' class="o"'}></span>`)
      .join("");
    return `
      <div class="hd-mock">
        <div class="hd-mock-top">
          <span class="hd-mock-kicker">${m.kicker}</span>
          <span class="hd-mock-badge${m.badgeOk ? " is-ok" : ""}">${m.badge}</span>
        </div>
        ${m.qr ? `<div class="hd-mock-qr"><div class="hd-mock-qr-box" aria-hidden="true">${qrCells}</div><div><b style="display:block;font-size:14px">${m.qr.title}</b><small style="display:block;margin-top:3px;font-size:12px;color:var(--mock-muted)">${m.qr.sub}</small></div></div>` : ""}
        ${m.rows ? `<div class="hd-mock-rows">${m.rows.map(([t, s, v]) => `<div class="hd-mock-row"><div><b>${t}</b><small>${s}</small></div><span class="hd-mock-val">${v}</span></div>`).join("")}</div>` : ""}
        ${m.progress ? `<div class="hd-mock-bar"><i style="width:${m.progress}%"></i></div>` : ""}
        ${m.chips ? `<div class="hd-mock-chips">${m.chips.map((c) => `<span class="hd-mock-chip">${c}</span>`).join("")}</div>` : ""}
        <div class="hd-mock-foot"><span>${m.footL}</span><span>${m.footR}</span></div>
      </div>`;
  }

  function faqMarkup(cls) {
    const first = FAQ.slice(0, 3).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    const rest = FAQ.slice(3).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    return `<div class="${cls}">${first}<div class="hd-rest" hidden>${rest}</div><button class="hd-more" type="button" data-hd-more>Показать все ${FAQ.length} вопросов</button></div>`;
  }

  /* ---------- 1. ЖУРНАЛ (Editorial Swiss Monograph — no boxes) ---------- */
  function renderGraphite() {
    const d0 = DIRECTIONS.detailing;
    return `
    <section class="e-hero">
      <div class="wrap">
        <div class="e-hero-top">
          <div>
            <h1 class="e-h1">Экосистема сферы автоуслуг</h1>
            <div class="e-dir-row" role="tablist" aria-label="Направления">
              ${Object.entries(DIRECTIONS).map(([k, v], i) => `<button class="e-dir-btn${i === 0 ? " is-on" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" type="button" data-dir-pick="${k}">${v.label}</button>`).join("")}
            </div>
          </div>
          <div class="e-hero-side">
            <p data-dir-lead>${d0.lead}</p>
            <div class="e-acts">
              <a class="e-btn" href="login/#/register">Создать профиль</a>
              <a class="e-link" href="#roles">Выбрать роль →</a>
            </div>
          </div>
        </div>
        <div class="e-facts" data-dir-facts>
          ${d0.facts.map(([t, s]) => `<div class="e-fact"><b>${t}</b><span>${s}</span></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="e-sec" id="roles">
      <div class="wrap">
        <div class="e-sec-head">
          <h2 class="e-h2">Выберите вашу роль</h2>
          <p class="e-sub">Инструменты для каждого участника отрасли</p>
        </div>
        <div class="e-role-split">
          <div class="e-role-rail" role="tablist" aria-label="Роли на платформе">
            ${ROLES.map((r, i) => `
              <button class="e-role-item" type="button" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">
                <span>${r.num}</span>
                <span>${r.label}</span>
                <i aria-hidden="true">→</i>
              </button>`).join("")}
          </div>
          <div>
            ${ROLES.map((r, i) => `
              <div class="e-role-detail" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
                <p class="e-role-lead">${r.desc}</p>
                <div class="e-action-rows">
                  ${r.tiles.map((t) => `
                    <a class="e-action-row${t.main ? " is-main" : ""}" href="${t.href}">
                      <span><b>${t.title}</b><small>${t.desc}</small></span>
                      <span class="e-row-arr" aria-hidden="true">→</span>
                    </a>`).join("")}
                </div>
                <a class="e-role-cta" href="${r.ctaHref}">${r.ctaText} →</a>
              </div>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="e-sec e-sec-tint">
      <div class="wrap">
        <div class="e-sec-head">
          <h2 class="e-h2">Начать в три шага</h2>
        </div>
        <div class="e-spec-grid">
          ${STEPS.map((s) => `<div class="e-spec-col"><span class="e-spec-num">${s.n}</span><h3>${s.title}</h3><p>${s.short}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="e-sec" id="e-dir">
      <div class="wrap">
        <div class="e-sec-head">
          <h2 class="e-h2">Что есть на платформе</h2>
          <p class="e-sub">Любой раздел открыт для просмотра без регистрации</p>
        </div>
        <div class="e-tabs" role="tablist" aria-label="Категории разделов">
          ${DIRECTORY.map((c, i) => `<button class="e-tab" role="tab" type="button" data-cat-tab="${c.id}" aria-selected="${i === 0 ? "true" : "false"}">${c.title}</button>`).join("")}
        </div>
        <div class="e-dir-list">
          ${DIRECTORY.flatMap((c, ci) => c.items.map((it) => `
            <a class="e-dir-row" href="${it.href}" data-cat-item="${c.id}"${ci === 0 ? "" : " hidden"}>
              <div><b>${it.title}</b><span>${it.desc}</span></div>
              <i aria-hidden="true">→</i>
            </a>`)).join("")}
        </div>
      </div>
    </section>

    <section class="e-sec e-sec-tint">
      <div class="wrap">
        <div class="e-sec-head"><h2 class="e-h2">На чём строится доверие</h2></div>
        <div class="e-cols-4">
          ${TRUST.map((t, idx) => `<div class="e-spec-col"><span class="e-spec-num">0${idx + 1}</span><h3>${t.title}</h3><p>${t.text}</p></div>`).join("")}
        </div>
        <div class="e-orgs">
          <div class="e-org"><img src="assets/logo.png?v=20261214v102" alt="" width="30" height="30"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
          <div class="e-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
        </div>
        <details class="e-manifest">
          <summary><span>Манифест СОУС</span>${sym("i-down")}</summary>
          <div class="e-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
        </details>
      </div>
    </section>

    <section class="e-sec" id="faq">
      <div class="wrap e-faq-wrap">
        <h2 class="e-h2">Частые вопросы</h2>
        ${faqMarkup("e-faq")}
      </div>
    </section>

    <div class="wrap">
      <section class="e-end">
        <div>
          <h2 class="e-h2">Вступайте в сообщество автоуслуг</h2>
          <p>Заявки, работа, закупки и аналитика в одном кабинете</p>
        </div>
        <a class="e-btn" id="end-auth-btn" href="login/#/register">Создать профиль</a>
      </section>
    </div>`;
  }

  /* ---------- 2. ТЁПЛЫЙ ПРОСТОР (ФАВОРИТ — скользящие пилюли + живая витрина) ---------- */
  function renderLuminous() {
    const d0 = DIRECTIONS.detailing;
    return `
    <section class="r-hero">
      <div class="wrap">
        <div class="r-kicker-track" data-slider-track data-slider-cls="r-kicker-slider" role="tablist" aria-label="Направления">
          <span class="r-kicker-slider" aria-hidden="true"></span>
          ${Object.entries(DIRECTIONS).map(([k, v], i) => `<button class="r-kicker-chip" role="tab" aria-selected="${i === 0 ? "true" : "false"}" type="button" data-dir-pick="${k}">${v.label}</button>`).join("")}
        </div>
        <h1 class="r-h1">Экосистема сферы автоуслуг</h1>
        <p class="r-lead" data-dir-lead>${d0.lead}</p>
        <div class="r-hero-acts">
          <a class="r-btn-light" href="login/#/register">Создать профиль</a>
          <a class="r-btn-ghost" href="#roles">Выбрать роль</a>
        </div>
      </div>
    </section>

    <section class="r-sec" id="roles">
      <div class="wrap">
        <div class="r-role-box">
          <div class="r-role-top">
            <div class="r-pill-track" data-slider-track data-slider-cls="r-pill-slider" role="tablist" aria-label="Выберите вашу роль">
              <span class="r-pill-slider" aria-hidden="true"></span>
              ${ROLES.map((r, i) => `<button class="r-tab" type="button" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${r.label}</button>`).join("")}
            </div>
          </div>
          ${ROLES.map((r, i) => `
            <div class="r-stage" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
              <div class="r-stage-left">
                <p class="r-stage-desc">${r.desc}</p>
                ${renderMock(r.mock)}
                <div><a class="r-btn-light" href="${r.ctaHref}">${r.ctaText}</a></div>
              </div>
              <div class="r-tiles">
                ${r.tiles.map((t) => `
                  <a class="r-tile${t.main ? " is-main" : ""}" href="${t.href}">
                    ${t.main
                      ? `<span class="r-tile-ic">${sym(t.icon)}</span><div style="flex:1;min-width:0"><b>${t.title}</b><small>${t.desc}</small></div><span class="r-tile-arr" aria-hidden="true">→</span>`
                      : `<div class="r-tile-head"><span class="r-tile-ic">${sym(t.icon)}</span><span class="r-tile-arr" aria-hidden="true">→</span></div><div><b>${t.title}</b><small>${t.desc}</small></div>`}
                  </a>`).join("")}
              </div>
            </div>`).join("")}
        </div>
      </div>
    </section>

    <section class="r-sec">
      <div class="wrap">
        <div class="r-sec-head">
          <h2 class="r-h2">Начать в три шага</h2>
          <p class="r-note">Нажмите на шаг, чтобы посмотреть, как устроен вход</p>
        </div>
        <div class="r-steps-stage">
          <div class="r-step-nav">
            ${STEPS.map((s, i) => `
              <button class="r-step-btn${i === 0 ? " is-on" : ""}" type="button" data-step-pick="${i}">
                <span>${s.n}</span>
                <div><b>${s.title}</b><small>${s.short}</small></div>
              </button>`).join("")}
          </div>
          <div class="r-step-preview" data-step-preview>${renderMock(STEPS[0].preview)}</div>
        </div>
      </div>
    </section>

    <section class="r-sec">
      <div class="wrap">
        <div class="r-sec-head">
          <h2 class="r-h2">Что есть на платформе</h2>
          <p class="r-note">Все разделы открыты для просмотра без регистрации</p>
        </div>
        <div class="r-dir-shell">
          <div class="r-pill-track" data-slider-track data-slider-cls="r-pill-slider" role="tablist" aria-label="Категории разделов">
            <span class="r-pill-slider" aria-hidden="true"></span>
            ${DIRECTORY.map((c, i) => `<button class="r-tab" role="tab" type="button" data-cat-tab="${c.id}" aria-selected="${i === 0 ? "true" : "false"}">${c.title}</button>`).join("")}
          </div>
          <div class="r-dir-cards">
            ${DIRECTORY.flatMap((c, ci) => c.items.map((it) => `
              <a class="r-dir-card" href="${it.href}" data-cat-item="${c.id}"${ci === 0 ? "" : " hidden"}>
                <div><b>${it.title}</b><small>${it.desc}</small></div>
                <span class="r-dir-card-go">Открыть →</span>
              </a>`)).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="r-sec">
      <div class="wrap">
        <div class="r-trust-band">
          <h2 class="r-h2">На чём строится доверие</h2>
          <div class="r-trust-grid">
            ${TRUST.map((t) => `<div class="r-trust-item">${sym(t.icon)}<b>${t.title}</b><p>${t.text}</p></div>`).join("")}
          </div>
          <div class="r-orgs">
            <div class="r-org"><img src="assets/logo.png?v=20261214v102" alt="" width="30" height="30"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
            <div class="r-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
          </div>
          <details class="r-manifest">
            <summary><span>Читать манифест СОУС</span>${sym("i-down")}</summary>
            <div class="r-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
          </details>
        </div>
      </div>
    </section>

    <section class="r-sec" id="faq">
      <div class="wrap r-faq-wrap">
        <div class="r-sec-head"><h2 class="r-h2">Частые вопросы</h2></div>
        ${faqMarkup("r-faq")}
      </div>
    </section>

    <section class="r-sec">
      <div class="wrap">
        <div class="r-cta">
          <div>
            <h2 class="r-h2">Вступайте в сообщество автоуслуг</h2>
            <p>Заявки, работа, закупки и аналитика в одном кабинете</p>
          </div>
          <a class="r-btn-light" id="end-auth-btn" href="login/#/register">Создать профиль</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- 3. ШОУРУМ (Full-Bleed студийное авто + чистая упаковка) ---------- */
  function renderBili() {
    return `
    <section class="a-hero">
      <div class="a-hero-media">
        <img src="assets/home-bili-car.jpg" width="1408" height="768" alt="Спортивное купе в студийном медном свете">
      </div>
      <div class="a-hero-inner">
        <div class="wrap">
          <div class="a-hero-grid">
            <div>
              <p class="a-hero-sub">Экосистема сферы автоуслуг</p>
              <h1 class="a-h1">
                Детейлинг.<br>
                Автомойка.<br>
                <em>Автосервис</em>
              </h1>
            </div>
            <div class="a-hero-right">
              <p>Заявки на услуги, работа, закупки и проверенные студии в одном пространстве</p>
              <div class="a-hero-acts">
                <a class="a-btn-pri" href="#roles">Выбрать роль</a>
                <a class="a-btn-sec" href="login/#/register">Создать профиль</a>
              </div>
            </div>
          </div>
          <div class="a-dock" aria-label="Быстрый выбор роли">
            ${ROLES.map((r, i) => `<button class="a-dock-btn${i === 0 ? " is-on" : ""}" type="button" data-hero-role="${r.id}">${r.label}</button>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="a-sec" id="roles">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Услуга в одно касание</h2>
          <p class="a-note">Выберите роль, чтобы сразу перейти к задачам</p>
        </div>
        <div class="a-tabs" role="tablist" aria-label="Выберите вашу роль">
          ${ROLES.map((r, i) => `<button class="a-tab" type="button" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${r.label}</button>`).join("")}
        </div>
        ${ROLES.map((r, i) => `
          <div class="a-role-grid" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
            <div class="a-role-left">
              <p class="a-role-desc">${r.desc}</p>
              <ul class="a-role-points">${r.points.map((p) => `<li>${p}</li>`).join("")}</ul>
              <div><a class="a-btn-pri" href="${r.ctaHref}">${r.ctaText}</a></div>
            </div>
            <div class="a-tiles">
              ${r.tiles.map((t) => `
                <a class="a-tile${t.main ? " is-main" : ""}" href="${t.href}">
                  <div><b>${t.title}</b><small>${t.desc}</small></div>
                  <span aria-hidden="true">→</span>
                </a>`).join("")}
            </div>
          </div>`).join("")}
      </div>
    </section>

    <section class="a-sec">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Начать в три шага</h2>
          <p class="a-note">Вход по телефону и автоматическая сверка бизнеса по ФНС</p>
        </div>
        <div class="a-split">
          <div class="a-photo">
            <img src="assets/home-bili-detail.jpg" width="896" height="1152" alt="Студийный детейлинг и контроль качества" loading="lazy">
            <div class="a-photo-cap" data-a-step-cap>
              <b>${STEPS[0].title}</b>
              <small>${STEPS[0].short}</small>
            </div>
          </div>
          <div class="a-step-cards">
            ${STEPS.map((s, i) => `
              <button class="a-step-item${i === 0 ? " is-on" : ""}" type="button" data-a-step="${i}">
                <strong>${s.n}</strong>
                <div><b>${s.title}</b><small>${s.short}</small></div>
              </button>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="a-sec" id="a-dir">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Что есть на платформе</h2>
          <p class="a-note">Просмотр всех разделов открыт без регистрации</p>
        </div>
        <div class="a-tabs" role="tablist" aria-label="Категории разделов">
          ${DIRECTORY.map((c, i) => `<button class="a-tab" role="tab" type="button" data-cat-tab="${c.id}" aria-selected="${i === 0 ? "true" : "false"}">${c.title}</button>`).join("")}
        </div>
        <div class="a-dir-cards">
          ${DIRECTORY.flatMap((c, ci) => c.items.map((it) => `
            <a class="a-dir-card" href="${it.href}" data-cat-item="${c.id}"${ci === 0 ? "" : " hidden"}>
              <div><b>${it.title}</b><small>${it.desc}</small></div>
              <span>Открыть →</span>
            </a>`)).join("")}
        </div>
      </div>
    </section>

    <section class="a-sec">
      <div class="wrap">
        <div class="a-sec-head"><h2 class="a-h2">На чём строится доверие</h2></div>
        <div class="a-trust-grid">
          ${TRUST.map((t) => `<div class="a-trust-card"><b>${t.title}</b><p>${t.text}</p></div>`).join("")}
        </div>
        <div class="a-orgs">
          <div class="a-org"><img src="assets/logo.png?v=20261214v102" alt="" width="30" height="30"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
          <div class="a-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
        </div>
        <details class="a-manifest">
          <summary><span>Читать манифест СОУС</span>${sym("i-down")}</summary>
          <div class="a-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
        </details>
      </div>
    </section>

    <section class="a-sec" id="faq">
      <div class="wrap a-faq-wrap">
        <div class="a-sec-head"><h2 class="a-h2">Частые вопросы</h2></div>
        ${faqMarkup("a-faq")}
      </div>
    </section>

    <div class="wrap">
      <section class="a-cta">
        <div>
          <h2 class="a-h2">Вступайте в сообщество автоуслуг</h2>
          <p>Заявки, работа, закупки и аналитика в одном кабинете</p>
        </div>
        <a class="a-btn-pri" id="end-auth-btn" href="login/#/register">Создать профиль</a>
      </section>
    </div>`;
  }

  function updateSlider(track) {
    if (!track) return;
    const cls = track.dataset.sliderCls || "r-pill-slider";
    const slider = track.querySelector("." + cls);
    const active = track.querySelector('[aria-selected="true"]');
    if (!slider || !active) return;
    slider.style.width = active.offsetWidth + "px";
    slider.style.transform = `translate3d(${active.offsetLeft}px,0,0)`;
  }

  function wireTablistKeyboard(tablist) {
    const items = Array.from(tablist.querySelectorAll('[role="tab"]'));
    if (items.length < 2) return;
    tablist.addEventListener("keydown", (e) => {
      const idx = items.indexOf(document.activeElement);
      if (idx < 0) return;
      let next = -1;
      if (e.key === "ArrowRight") next = (idx + 1) % items.length;
      else if (e.key === "ArrowLeft") next = (idx - 1 + items.length) % items.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = items.length - 1;
      if (next >= 0) {
        e.preventDefault();
        items[next].focus();
        items[next].click();
      }
    });
  }

  function mount() {
    const app = document.getElementById("app");
    if (!app) return;
    if (design === "graphite") app.innerHTML = renderGraphite();
    else if (design === "luminous") app.innerHTML = renderLuminous();
    else if (design === "bili") app.innerHTML = renderBili();

    app.querySelectorAll('[role="tablist"]').forEach(wireTablistKeyboard);

    // 1. Direction switcher in Hero (concepts 1 & 2)
    const dirBtns = Array.from(app.querySelectorAll("[data-dir-pick]"));
    const dirLead = app.querySelector("[data-dir-lead]");
    const dirFacts = app.querySelector("[data-dir-facts]");
    dirBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = DIRECTIONS[btn.dataset.dirPick];
        if (!d) return;
        dirBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        updateSlider(btn.closest("[data-slider-track]"));
        if (dirLead) dirLead.textContent = d.lead;
        if (dirFacts) {
          dirFacts.innerHTML = d.facts.map(([t, s]) => `<div class="e-fact"><b>${t}</b><span>${s}</span></div>`).join("");
        }
      });
    });

    // 2. Role tabs (all 3 concepts)
    const tabs = Array.from(app.querySelectorAll("[data-hd-tab]"));
    const panels = Array.from(app.querySelectorAll("[data-hd-panel]"));
    const dockBtns = Array.from(app.querySelectorAll("[data-hero-role]"));

    function selectRole(id, userInitiated) {
      tabs.forEach((t) => {
        const on = t.dataset.hdTab === id;
        t.setAttribute("aria-selected", on ? "true" : "false");
        if (on) {
          updateSlider(t.closest("[data-slider-track]"));
          if (userInitiated) t.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      });
      dockBtns.forEach((b) => b.classList.toggle("is-on", b.dataset.heroRole === id));
      panels.forEach((p) => { p.hidden = p.dataset.hdPanel !== id; });
    }
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => selectRole(tab.dataset.hdTab, true));
    });
    dockBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectRole(btn.dataset.heroRole, false);
        document.getElementById("roles")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // 3. Interactive 3-step switcher (concept 2)
    const stepBtns = Array.from(app.querySelectorAll("[data-step-pick]"));
    const stepPrev = app.querySelector("[data-step-preview]");
    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.stepPick);
        stepBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
        if (stepPrev && STEPS[idx]) stepPrev.innerHTML = renderMock(STEPS[idx].preview);
      });
    });

    // Concept 3 step switcher over detailing photo
    const aStepBtns = Array.from(app.querySelectorAll("[data-a-step]"));
    const aStepCap = app.querySelector("[data-a-step-cap]");
    aStepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.aStep);
        aStepBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
        if (aStepCap && STEPS[idx]) {
          aStepCap.innerHTML = `<b>${STEPS[idx].title}</b><small>${STEPS[idx].short}</small>`;
        }
      });
    });

    // 4. Category directory switcher (1 category at a time)
    const catTabs = Array.from(app.querySelectorAll("[data-cat-tab]"));
    const catItems = Array.from(app.querySelectorAll("[data-cat-item]"));
    catTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.catTab;
        catTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        updateSlider(tab.closest("[data-slider-track]"));
        tab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        catItems.forEach((it) => { it.hidden = it.dataset.catItem !== cat; });
      });
    });

    // 5. FAQ expand
    const moreBtn = app.querySelector("[data-hd-more]");
    const rest = app.querySelector(".hd-rest");
    if (moreBtn && rest) {
      moreBtn.addEventListener("click", () => {
        rest.hidden = false;
        moreBtn.remove();
      });
    }

    // 6. Sliding pills & clean scroll reveal
    const syncSliders = () => app.querySelectorAll("[data-slider-track]").forEach(updateSlider);
    requestAnimationFrame(syncSliders);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncSliders);
    window.addEventListener("resize", syncSliders, { passive: true });

    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && typeof IntersectionObserver !== "undefined") {
      const vh = window.innerHeight || 800;
      const sections = Array.from(app.querySelectorAll("section"));
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.dataset.hdReveal = "in";
          io.unobserve(en.target);
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
      sections.forEach((sec) => {
        if (sec.getBoundingClientRect().top > vh * 0.92) {
          sec.dataset.hdReveal = "wait";
          io.observe(sec);
        }
      });
    }
  }

  if (document.getElementById("app")) {
    mount();
  } else {
    document.addEventListener("DOMContentLoaded", mount);
  }
})();
