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

  // All 3 concepts are strictly in dark theme
  document.documentElement.dataset.theme = "dark";
  document.body.dataset.homeDesign = design;

  // Load Google Fonts on demand for the active concept
  const FONT_HREFS = {
    graphite: "https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap",
    luminous: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Unbounded:wght@600;700&display=swap",
    bili: "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;0,800;1,300;1,400&display=swap",
  };
  if (FONT_HREFS[design]) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FONT_HREFS[design];
    document.head.appendChild(link);
  }

  const ROLES = [
    {
      id: "biz",
      label: "Руководитель",
      icon: "i-store",
      desc: "Подбор мастеров, клиенты из заявок, закупки и учёт расхода химии в одном кабинете.",
      checks: [
        "Вакансии и срочные подмены на смену",
        "Мультиаккаунт: администратор работает без вашего пароля",
        "Бесплатное продвижение через акции",
        "Аналитика и прогноз спроса, трафика и загрузки по локации",
      ],
      ctaText: "Зарегистрировать компанию",
      ctaHref: "login/?role=employer#/register",
      tiles: [
        { main: true, icon: "i-brief", title: "Разместить вакансию", desc: "Постоянная работа, отклики мастеров с сертификатами", href: "vacancies/#/new" },
        { icon: "i-clock", title: "Найти подмену", desc: "Мастер на смену", href: "gigs/#/new" },
        { icon: "i-users", title: "База специалистов", desc: "Резюме и квалификация", href: "specialists/" },
        { icon: "i-send", title: "Заявки автовладельцев", desc: "Откликайтесь со своей ценой", href: "orders/" },
        { icon: "i-calc", title: "Калькулятор расхода", desc: "Расчёт химии на месяц или на одно авто", href: "calculator/" },
      ],
    },
    {
      id: "own",
      label: "Автовладелец",
      icon: "i-car",
      desc: "Надёжные студии рядом, прямые заявки на обслуживание и скидки по QR-коду.",
      checks: [
        "У компаний отметка проверки ЕГРЮЛ и реальные отзывы",
        "Студии сами откликаются на заявку со своей ценой",
        "Акции, кросс-промо и скидки по QR-коду",
      ],
      ctaText: "Зарегистрироваться как автовладелец",
      ctaHref: "login/?role=client#/register",
      tiles: [
        { main: true, icon: "i-send", title: "Создать заявку на услугу", desc: "Опишите задачу, студии предложат цену и время", href: "orders/#/new" },
        { icon: "i-pin", title: "Исполнители на карте", desc: "Репутация и отзывы", href: "sous-map/" },
        { icon: "i-shield", title: "Каталог исполнителей", desc: "Надёжная база", href: "companies/" },
        { icon: "i-tag", title: "Акции и скидки", desc: "Скидки и кросс-промо на локации", href: "promos/" },
        { icon: "i-doc", title: "Мои заявки", desc: "Отклики студий", href: "orders/" },
      ],
    },
    {
      id: "pro",
      label: "Специалист",
      icon: "i-wrench",
      desc: "Вакансии с открытой оплатой, смены с расчётом в конце дня и прямые заказы.",
      checks: [
        "Руководители и студии проверены по ЕГРЮЛ",
        "Ставка за смену видна сразу",
        "Сертификаты Учебного центра в профиле",
      ],
      ctaText: "Зарегистрироваться как специалист",
      ctaHref: "login/?role=worker#/register",
      tiles: [
        { main: true, icon: "i-brief", title: "Найти работу", desc: "Вакансии автомоек, детейлинга и автосервисов", href: "vacancies/" },
        { icon: "i-clock", title: "Взять подменную смену", desc: "Расчёт в конце дня", href: "gigs/" },
        { icon: "i-doc", title: "Создать резюме", desc: "Его увидят студии", href: "resume/#/new" },
        { icon: "i-send", title: "Прямые заказы", desc: "Заявки автовладельцев", href: "orders/" },
        { icon: "i-cap", title: "Учебный центр", desc: "Курсы с сертификатом", href: "training/" },
      ],
    },
    {
      id: "sup",
      label: "Поставщик",
      icon: "i-box",
      desc: "Прямые запросы исполнителей на материалы и сбор коллективных оптовых партий.",
      checks: [
        "Исполнители сами публикуют, что им нужно купить",
        "Коллективные партии без посредников",
        "Спрос по районам в аналитике",
      ],
      ctaText: "Зарегистрироваться как поставщик",
      ctaHref: "login/?role=supplier#/register",
      tiles: [
        { main: true, icon: "i-doc", title: "Заявки исполнителей на закупку", desc: "Откликайтесь на запросы бизнеса", href: "supply-requests/" },
        { icon: "i-box", title: "Предложить оптовую партию", desc: "Коллективная закупка", href: "purchases/#/new" },
        { icon: "i-cart", title: "Каталог поставщиков", desc: "Ваша карточка", href: "suppliers/" },
        { icon: "i-chart", title: "Аналитика спроса", desc: "По районам", href: "analytics/" },
        { icon: "i-tag", title: "Создать акцию", desc: "Предложение для исполнителей", href: "promos/#/new" },
      ],
    },
    {
      id: "par",
      label: "Партнёр другой сферы",
      icon: "i-puzzle",
      desc: "Кофейни, фитнес, салоны и другие бизнесы запускают акции для автовладельцев.",
      checks: [
        "QR-промокоды с проверкой на кассе",
        "Показ по региону и статусу участника",
        "Статистика показов и сканирований",
      ],
      ctaText: "Стать партнёром",
      ctaHref: "login/?role=partner#/register",
      tiles: [
        { main: true, icon: "i-tag", title: "Разместить промокод", desc: "Предложение для автовладельцев", href: "promos/#/new" },
        { icon: "i-percent", title: "Создать кросс-промо", desc: "Предложить исполнителям акцию на локации", href: "promos/#/new" },
        { icon: "i-chat", title: "Обсудить сотрудничество", desc: "Контакты сообщества", href: "contacts/" },
        { icon: "i-tag", title: "Акции участников", desc: "Что уже предлагают", href: "promos/" },
      ],
    },
  ];

  const STEPS = [
    { n: "01", title: "Регистрация по роли", text: "Автовладелец, компания, специалист, поставщик или партнёр. Вход по номеру телефона." },
    { n: "02", title: "Подтверждение статуса для бизнеса", text: "Для юридических лиц и ИП сверка по реестрам ФНС занимает один рабочий день. Автовладельцев и специалистов это не касается." },
    { n: "03", title: "Личный кабинет и работа на платформе", text: "Заявки, вакансии, смены, закупки и обучение собраны в едином кабинете." },
  ];

  const DIRECTORY = [
    {
      id: "work",
      title: "Работа",
      icon: "i-brief",
      items: [
        { title: "Вакансии и работа", desc: "Постоянная работа и поиск сотрудников", href: "vacancies/" },
        { title: "Специалисты и резюме", desc: "Мастера с подтверждённым опытом", href: "specialists/" },
        { title: "Подработки и подмены", desc: "Смены с оплатой в тот же день", href: "gigs/" },
      ],
    },
    {
      id: "owners",
      title: "Автовладельцам",
      icon: "i-car",
      items: [
        { title: "Заявки на услуги", desc: "Исполнители откликаются со своей ценой", href: "orders/" },
        { title: "Акции и скидки", desc: "Скидки по QR-коду", href: "promos/" },
        { title: "Точки обслуживания", desc: "Автомойки, детейлинг, автосервисы", href: "companies/" },
        { title: "СОУС Карты", desc: "Исполнители на карте", href: "sous-map/" },
      ],
    },
    {
      id: "supply",
      title: "Закупки",
      icon: "i-box",
      items: [
        { title: "Заявки на закупку", desc: "Запросы исполнителей на товары", href: "supply-requests/" },
        { title: "Коллективные закупки", desc: "Предложения от поставщиков", href: "suppliers/" },
        { title: "Каталог поставщиков", desc: "Прайсы и дистрибьюторы", href: "suppliers/?tab=suppliers" },
      ],
    },
    {
      id: "services",
      title: "Сервисы",
      icon: "i-layers",
      items: [
        { title: "Калькулятор расхода химии", desc: "Расчёт химии на месяц или на одно авто", href: "calculator/" },
        { title: "Аналитика для бизнеса", desc: "Прогнозирование спроса и доходов по локации", href: "analytics/" },
      ],
    },
    {
      id: "community",
      title: "Сообщество и общение",
      icon: "i-chat",
      items: [
        { title: "Лента новостей", desc: "Новости участников и отрасли", href: "feed/" },
        { title: "Чаты и общение", desc: "Личные диалоги и каналы", href: "chats/" },
        { title: "Чёрные списки", desc: "Предупреждения по городам и ролям", href: "blacklist/" },
        { title: "Учебный центр", desc: "Курсы и сертификация мастеров", href: "training/" },
        { title: "Мероприятия и события", desc: "Выставки, встречи, обучение", href: "events/" },
      ],
    },
  ];

  const TRUST = [
    { icon: "i-shield", title: "Подтверждение компаний по ФНС", text: "Юридические лица и ИП проходят сверку по реестрам ФНС и документам." },
    { icon: "i-cap", title: "Сертификация мастеров", text: "Программы согласованы с профессиональными стандартами отрасли." },
    { icon: "i-doc", title: "Единые стандарты", text: "Отраслевой кодекс, справедливые тарифы и защита от демпинга." },
    { icon: "i-lock", title: "Закрытое сообщество", text: "Раздельная видимость данных между ролями и участниками." },
  ];

  const MANIFEST = [
    "На протяжении десятилетий российская индустрия Автоуслуг существовала как совокупность разрозненных игроков: сервисные предприятия, мастера, поставщики и клиенты действовали в информационной изоляции друг от друга.",
    "СОУС отвечает на эти системные вызовы индустрии. Мы создаём единое верифицированное пространство, в котором все участники взаимодействуют по понятным правилам, подтверждают свои полномочия документально и несут обязательства по качеству услуг и товаров перед сообществом и конечным потребителем.",
    "Наша миссия состоит в формировании зрелой профессиональной среды, в которой добросовестная работа, квалификация и репутация получают системное преимущество.",
  ];

  const FAQ = [
    ["Как проходит верификация участников?", "Подтверждение по реестрам ФНС и документам касается только юридических лиц и ИП (компаний, поставщиков и партнёров); автовладельцы и специалисты регистрируются просто по номеру телефона без проверки документов. Для бизнеса процедура проходит в два этапа: автоматическая сверка ИНН/ОГРН по реестрам ФНС и проверка загруженных документов модерацией. Средний срок: один рабочий день."],
    ["Какие критерии сертификации мастеров?", "Сертификационные программы предполагают очное и дистанционное обучение с аккредитованными преподавателями, итоговый теоретический экзамен и практическую работу под наблюдением комиссии. Критерии согласованы с Профессиональным Сообществом и соответствуют международным стандартам IDA. Сертификат действителен 1 год."],
    ["Что входит в аналитические расчёты?", "Ежеквартальные отчёты содержат агрегированные данные по рынку: динамика средних чеков в разрезе регионов и сегментов, benchmark-ставки оплаты труда, индексы спроса, сезонные коэффициенты и методология расчёта справедливых тарифов."],
    ["Какие гарантии качества услуг предоставляет платформа?", "Все резиденты принимают на себя обязательства по SOUS Detailing Standard и единому отраслевому кодексу. При потребительском споре клиент оформляет претензию через платформу, а служба модерации организует разбирательство с независимыми экспертами."],
    ["Как стать отраслевым партнёром?", "Партнёрство доступно производителям автохимии, автомобильным брендам, страховым компаниям, профильным ассоциациям и образовательным учреждениям. Запрос направляется через раздел «Контакты», соглашение оформляется договором с фиксированными KPI."],
    ["Какие международные стандарты применяются?", "Платформа опирается на стандарты ISO 9001 и ISO 14001, методические рекомендации International Detailing Association и отраслевые регламенты RCWA, адаптированные с учётом ГОСТ и законодательства РФ."],
    ["Есть ли программы для учебных заведений?", "Да, действует меморандум с профильными техническими университетами и колледжами: безвозмездный доступ к учебному центру и стажировки у компаний-резидентов с последующим трудоустройством."],
    ["Как устроена система коллективных закупок?", "Поставщик публикует предложение с минимальным порогом набора. Резиденты заявляют свой объём; при достижении порога сделка переходит в согласование документов и эскроу-оплату напрямую с продавцом."],
    ["Какие юридические инструменты доступны резидентам?", "Типовые договоры (трудовой, подряда, поставки, оказания услуг), консультации по трудовым и потребительским спорам, шаблоны претензий и процессуальных документов."],
    ["Как обеспечить безопасность данных?", "Платформа соответствует требованиям 152-ФЗ и размещена на сертифицированных мощностях Yandex Cloud. Платёжный шлюз — «Точка банк» (PCI DSS). Реализована раздельная видимость данных между ролями."],
    ["Какие условия отзыва доступа к платформе?", "Подтверждённое нарушение отраслевого кодекса, фальсификация документов, многократные подтверждённые претензии или демпинг. Предусмотрено предварительное уведомление и апелляционная комиссия."],
  ];

  const ORG_BADGE_SVG = `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none"><circle cx="16" cy="16" r="15" fill="rgba(255,112,51,.14)" stroke="rgba(255,112,51,.36)" stroke-width="1.2"/><path d="M16 7.8L23.5 11.6V13H8.5V11.6L16 7.8Z" fill="#ff6624"/><rect x="10.2" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#ff6624"/><rect x="14.9" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#ff6624"/><rect x="19.6" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#ff6624"/><rect x="8.5" y="22" width="15" height="1.8" rx="0.7" fill="#ff6624"/></svg>`;

  const sym = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;

  function faqMarkup(cls) {
    const first = FAQ.slice(0, 5).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    const rest = FAQ.slice(5).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    return `<div class="${cls}">${first}<div class="hd-rest" hidden>${rest}</div><button class="hd-more" type="button" data-hd-more>Показать ещё 6 вопросов</button></div>`;
  }

  /* ---------- 1. GRAPHITE ---------- */
  function renderGraphite() {
    const allDir = DIRECTORY.flatMap((c) => c.items.map((it) => ({ ...it, catId: c.id, catTitle: c.title })));
    return `
    <section class="g-hero">
      <div class="wrap">
        <div class="g-kicker"><i></i>Экосистема автоуслуг · Детейлинг · Автомойка · Автосервис</div>
        <div class="g-hero-grid">
          <div>
            <h1 class="g-h1">
              Экосистема сферы автоуслуг
              <span class="g-subline">Детейлинг. Автомойка. Автосервис</span>
            </h1>
            <p class="g-lead">Объединяющая автовладельцев, руководителей, работодателей, мастеров, сотрудников, поставщиков и партнёров. Заявки на услуги, работа, закупки и проверенные компании в одном месте.</p>
            <div class="g-pillars">
              <div class="g-pillar"><strong>5 ролей</strong><span>Единое пространство участников</span></div>
              <div class="g-pillar"><strong>ФНС</strong><span>Проверка компаний за 1 день</span></div>
              <div class="g-pillar"><strong>0 ₽</strong><span>Просмотр разделов без входа</span></div>
            </div>
            <div class="g-hero-acts">
              <a class="g-btn-pri" href="login/#/register">Создать профиль ${sym("i-arrow")}</a>
              <a class="g-btn-sec" href="#g-dir">Все разделы платформы</a>
            </div>
          </div>

          <div class="g-console" id="roles">
            <div class="g-console-bar">
              <span class="g-console-label">Выберите вашу роль · быстрый старт</span>
              <span class="g-console-dots" aria-hidden="true"><span></span><span></span><span></span></span>
            </div>
            <div class="g-tabs" role="tablist" aria-label="Выберите вашу роль">
              ${ROLES.map((r, i) => `<button class="g-tab" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${sym(r.icon)}<span>${r.label}</span></button>`).join("")}
            </div>
            ${ROLES.map((r, i) => `
              <div class="g-panel" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
                <p class="g-panel-desc">${r.desc}</p>
                <ul class="g-checks">${r.checks.map((c) => `<li>${sym("i-check")}<span>${c}</span></li>`).join("")}</ul>
                <p class="g-tiles-label">Услуга в одно касание</p>
                <div class="g-tiles">
                  ${r.tiles.map((t) => `
                    <a class="g-tile${t.main ? " is-main" : ""}" href="${t.href}">
                      <span class="g-tile-ic">${sym(t.icon)}</span>
                      <span><b>${t.title}</b><small>${t.desc}</small></span>
                      ${sym("i-chev")}
                    </a>`).join("")}
                </div>
                <div class="g-panel-foot">
                  <a class="g-reg-link" href="${r.ctaHref}">${r.ctaText} ${sym("i-arrow")}</a>
                </div>
              </div>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="g-sec">
      <div class="wrap">
        <div class="g-sec-head">
          <div><div class="g-eyebrow">Как начать</div><h2 class="g-h2">Начать в три шага</h2></div>
        </div>
        <div class="g-steps">
          ${STEPS.map((s) => `<article class="g-step"><span class="g-step-n">${s.n}</span><h3>${s.title}</h3><p>${s.text}</p></article>`).join("")}
        </div>
      </div>
    </section>

    <section class="g-sec" id="g-dir">
      <div class="wrap">
        <div class="g-sec-head">
          <div><div class="g-eyebrow">Навигация</div><h2 class="g-h2">Что есть на платформе</h2></div>
          <p class="g-note">Любой раздел открыт для просмотра без регистрации. Телефон понадобится только при отправке заявки, отклика или сообщения.</p>
        </div>
        <div class="g-cat-bar" role="tablist" aria-label="Категории разделов">
          <button class="g-cat-btn is-on" type="button" data-g-cat="all">Все разделы (${allDir.length})</button>
          ${DIRECTORY.map((c) => `<button class="g-cat-btn" type="button" data-g-cat="${c.id}">${c.title}</button>`).join("")}
        </div>
        <div class="g-dir-grid">
          ${allDir.map((it) => `
            <a class="g-dir-card" href="${it.href}" data-g-item="${it.catId}">
              <span class="g-dir-cat">${it.catTitle}</span>
              <b><span>${it.title}</span>${sym("i-chev")}</b>
              <small>${it.desc}</small>
            </a>`).join("")}
        </div>
      </div>
    </section>

    <section class="g-sec">
      <div class="wrap">
        <div class="g-sec-head">
          <div><div class="g-eyebrow">Стандарты</div><h2 class="g-h2">На чём строится доверие</h2></div>
        </div>
        <div class="g-trust-grid">
          ${TRUST.map((t) => `<div class="g-trust-item">${sym(t.icon)}<b>${t.title}</b><p>${t.text}</p></div>`).join("")}
        </div>
        <div class="g-orgs">
          <div class="g-org"><img src="assets/logo.png?v=20261214v102" alt="" width="32" height="32"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
          <div class="g-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
        </div>
        <details class="g-manifest">
          <summary><span>Манифест СОУС</span>${sym("i-down")}</summary>
          <div class="g-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
        </details>
      </div>
    </section>

    <section class="g-sec" id="faq">
      <div class="wrap g-faq-grid">
        <div>
          <div class="g-eyebrow">База знаний</div>
          <h2 class="g-h2">Частые вопросы</h2>
          <p class="g-note" style="margin-top:12px">Правила верификации, сертификации, коллективных закупок и защиты данных в сообществе.</p>
          <a class="g-reg-link" style="margin-top:16px" href="contacts/">Задать вопрос поддержке ${sym("i-arrow")}</a>
        </div>
        ${faqMarkup("g-faq-list")}
      </div>
    </section>

    <section class="g-sec" style="border-top:0;padding-top:12px">
      <div class="wrap">
        <div class="g-cta">
          <div>
            <h2 class="g-h2">Вступайте в российское сообщество автоуслуг</h2>
            <p>Зарегистрируйтесь по своей роли и получите доступ к заявкам, работе, закупкам и аналитике.</p>
          </div>
          <a class="g-btn-pri" id="end-auth-btn" href="login/#/register">Создать профиль ${sym("i-arrow")}</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- 2. LUMINOUS ---------- */
  function renderLuminous() {
    return `
    <section class="l-hero">
      <div class="wrap">
        <div class="l-hero-head">
          <div class="l-pills">
            <span class="l-pill is-warm">Детейлинг</span>
            <span class="l-pill">Автомойка</span>
            <span class="l-pill">Автосервис</span>
          </div>
          <h1 class="l-h1">Экосистема <span>сферы автоуслуг</span></h1>
          <p class="l-lead">Объединяющая автовладельцев, руководителей, работодателей, мастеров, сотрудников, поставщиков и партнёров. Заявки на услуги, работа, закупки и проверенные компании в одном месте.</p>
        </div>

        <div class="l-tabs-wrap" id="roles">
          <div class="l-tabs" role="tablist" aria-label="Выберите вашу роль">
            ${ROLES.map((r, i) => `<button class="l-tab" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${sym(r.icon)}<span>${r.label}</span></button>`).join("")}
          </div>
        </div>

        ${ROLES.map((r, i) => `
          <div class="l-stage" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
            <div class="l-cream-card">
              <div>
                <span class="l-cream-tag">${sym(r.icon)}<span>${r.label}</span></span>
                <h3 style="margin-top:16px">Услуга в одно касание</h3>
                <p>${r.desc}</p>
                <ul class="l-cream-checks">${r.checks.map((c) => `<li>${sym("i-check")}<span>${c}</span></li>`).join("")}</ul>
              </div>
              <a class="l-dark-btn" href="${r.ctaHref}">${r.ctaText} ${sym("i-arrow")}</a>
            </div>
            <div class="l-actions-panel">
              ${r.tiles.map((t) => `
                <a class="l-act-tile${t.main ? " is-main" : ""}" href="${t.href}">
                  <div class="l-act-top">
                    <span class="l-act-ic">${sym(t.icon)}</span>
                    ${t.main ? "" : `<span class="l-act-arrow">${sym("i-chev")}</span>`}
                  </div>
                  <div style="flex:1">
                    <b>${t.title}</b>
                    <small>${t.desc}</small>
                  </div>
                  ${t.main ? `<span class="l-act-arrow">${sym("i-arrow")}</span>` : ""}
                </a>`).join("")}
            </div>
          </div>`).join("")}
      </div>
    </section>

    <section class="l-sec">
      <div class="wrap">
        <div class="l-sec-head"><h2 class="l-h2">Начать в три шага</h2></div>
        <div class="l-steps">
          ${STEPS.map((s, idx) => `
            <article class="l-step${idx === 1 ? " is-glow" : idx === 2 ? " is-light" : ""}">
              <span class="l-step-n">${s.n}</span>
              <h3>${s.title}</h3>
              <p>${s.text}</p>
            </article>`).join("")}
        </div>
      </div>
    </section>

    <section class="l-sec">
      <div class="wrap">
        <div class="l-sec-head">
          <h2 class="l-h2">Что есть на платформе</h2>
          <p class="l-sec-note">Любой раздел открыт для просмотра без регистрации. Телефон понадобится только при отправке заявки, отклика или сообщения.</p>
        </div>
        <div class="l-bento">
          ${DIRECTORY.map((c, idx) => `
            <div class="l-bcard${idx >= 3 ? " span-3" : ""}">
              <div class="l-bcard-head">${sym(c.icon)}<span>${c.title}</span></div>
              <div class="l-blinks">
                ${c.items.map((it) => `<a class="l-blink" href="${it.href}"><span><b>${it.title}</b><small>${it.desc}</small></span>${sym("i-chev")}</a>`).join("")}
              </div>
            </div>`).join("")}
        </div>
      </div>
    </section>

    <section class="l-sec">
      <div class="wrap">
        <div class="l-trust-sheet">
          <h2 class="l-h2">На чём строится доверие</h2>
          <div class="l-trust-grid">
            ${TRUST.map((t) => `<div class="l-tcell">${sym(t.icon)}<b>${t.title}</b><p>${t.text}</p></div>`).join("")}
          </div>
          <div class="l-orgs">
            <div class="l-org"><img src="assets/logo.png?v=20261214v102" alt="" width="32" height="32"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
            <div class="l-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
          </div>
          <details class="l-manifest">
            <summary><span>Манифест СОУС</span>${sym("i-down")}</summary>
            <div class="l-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
          </details>
        </div>
      </div>
    </section>

    <section class="l-sec" id="faq">
      <div class="wrap">
        <div class="l-sec-head">
          <h2 class="l-h2">Частые вопросы</h2>
          <a class="l-pill is-warm" href="contacts/">Задать вопрос поддержке →</a>
        </div>
        ${faqMarkup("l-faq")}
      </div>
    </section>

    <section class="l-sec" style="padding-top:12px">
      <div class="wrap">
        <div class="l-cta">
          <div>
            <h2 class="l-h2">Вступайте в российское сообщество автоуслуг</h2>
            <p>Зарегистрируйтесь по своей роли и получите доступ к заявкам, работе, закупкам и аналитике.</p>
          </div>
          <a class="l-white-btn" id="end-auth-btn" href="login/#/register">Создать профиль ${sym("i-arrow")}</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- 3. BILI REFERENCE ---------- */
  function renderBili() {
    const dirThemes = ["is-cream", "is-orange", "is-dark", "is-dark", "is-cream"];
    return `
    <section class="b-hero-sec">
      <div class="wrap">
        <div class="b-frame">
          <div class="b-frame-bg">
            <img src="assets/home-v3-hero.jpg" alt="Специалист индустрии автоуслуг">
          </div>

          <div class="b-hero-top">
            <span class="b-tag"><i></i>Экосистема сферы автоуслуг — СОУС</span>
          </div>

          <div class="b-hero-mid">
            <h1 class="b-h1">
              Детейлинг.<br>
              Автомойка.<br>
              <em>Автосервис</em>
            </h1>

            <aside class="b-float-card">
              <div class="b-float-status"><i></i>Открыто без регистрации</div>
              <div class="b-float-img"><img src="assets/works/w2.jpg" alt="Студия детейлинга"></div>
              <strong>Услуга в одно касание</strong>
              <span>Заявки, вакансии, закупки и карта студий</span>
              <a class="b-float-cta" href="login/#/register"><span>Создать профиль</span><span class="b-circle-arr">↗</span></a>
            </aside>
          </div>

          <div class="b-hero-bot">
            <div class="b-kpis">
              <div class="b-kpi is-cream">
                <strong>5 ролей</strong>
                <span>От автовладельца до поставщика</span>
              </div>
              <div class="b-kpi is-glass">
                <strong>17</strong>
                <span>Рабочих разделов в одном кабинете</span>
              </div>
            </div>
            <div class="b-hero-lead-box">
              <p>Объединяющая автовладельцев, руководителей, работодателей, мастеров, сотрудников, поставщиков и партнёров. Заявки, работа, закупки и проверенные компании в одном месте.</p>
              <div class="b-btn-row">
                <a class="b-pill-btn is-white" href="#roles"><span>Выбрать роль</span><span class="b-circle-arr is-orange">↗</span></a>
                <a class="b-pill-btn is-outline" href="#b-dir"><span>Все разделы</span><span class="b-circle-arr">↗</span></a>
              </div>
            </div>
          </div>
        </div>

        <div class="b-strip">
          <span class="b-strip-cap">Единая цифровая инфраструктура отрасли автоуслуг</span>
          <div class="b-strip-items">
            <span>детейлинг</span><span>автомойка</span><span>автосервис</span><span>закупки</span><span>аналитика</span><span>обучение</span>
          </div>
        </div>
      </div>
    </section>

    <section class="b-sec" id="roles">
      <div class="wrap">
        <div class="b-sec-top">
          <span class="b-tag"><i></i>Выберите роль</span>
          <h2 class="b-h2">Услуга в одно касание <span>для каждой роли</span></h2>
        </div>

        <div class="b-role-bar" role="tablist" aria-label="Выберите вашу роль">
          ${ROLES.map((r, i) => `<button class="b-role-pill" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${r.label}</button>`).join("")}
        </div>

        ${ROLES.map((r, i) => `
          <div class="b-role-grid" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
            <div class="b-rcard is-cream is-summary">
              <div>
                <div class="b-rcard-top">
                  <h3>${r.label}</h3>
                  <span class="b-circle-arr is-dark">↗</span>
                </div>
                <p>${r.desc}</p>
                <ul>${r.checks.map((c) => `<li>• ${c}</li>`).join("")}</ul>
              </div>
              <div>
                <a class="b-pill-btn is-orange" href="${r.ctaHref}"><span>${r.ctaText}</span><span class="b-circle-arr">↗</span></a>
              </div>
            </div>

            ${r.tiles.map((t, idx) => {
              const cls = t.main ? "is-orange" : idx % 2 === 1 ? "is-dark" : "is-cream";
              const arrCls = cls === "is-cream" ? "is-dark" : "";
              return `
                <a class="b-rcard ${cls}" href="${t.href}">
                  <div class="b-rcard-top">
                    <h3>${t.title}</h3>
                    <span class="b-circle-arr ${arrCls}">↗</span>
                  </div>
                  <p>${t.desc}</p>
                </a>`;
            }).join("")}
          </div>`).join("")}
      </div>
    </section>

    <section class="b-sec">
      <div class="wrap">
        <div class="b-sec-top">
          <span class="b-tag"><i></i>Доверие и стандарты</span>
          <h2 class="b-h2">Мы строим среду <span>с понятными правилами</span></h2>
        </div>

        <div class="b-about-grid">
          <div class="b-about-photo">
            <img src="assets/works/w3.jpg" alt="Процесс детейлинга автомобиля" loading="lazy">
            <div class="b-photo-badge"><span class="b-circle-arr is-orange" style="width:22px;height:22px;font-size:11px">✓</span><span>Сверка компаний по реестрам ФНС</span></div>
          </div>

          <div class="b-about-right">
            <div>
              <p class="b-about-lead">Начать в три шага: регистрация по роли по номеру телефона, подтверждение статуса для бизнеса за 1 рабочий день и единый личный кабинет для всех задач.</p>
              <div style="margin-top:18px;display:grid;gap:10px">
                ${STEPS.map((s) => `<div style="display:flex;gap:12px;font-size:13.5px;line-height:1.5;color:var(--b-muted)"><strong style="color:var(--b-orange)">${s.n}</strong><span><strong style="color:#fff">${s.title}.</strong> ${s.text}</span></div>`).join("")}
              </div>
            </div>

            <div class="b-about-cards">
              <div class="b-stat-box is-cream">
                <div>
                  <strong>ФНС + IDA</strong>
                  <p>Подтверждение юрлиц и ИП по реестрам ФНС, сертификация мастеров по отраслевым стандартам и раздельная видимость ролей.</p>
                </div>
                <div style="display:flex;align-items:center;gap:10px;font-size:12px;font-weight:700">
                  <img src="assets/logo.png?v=20261214v102" alt="" width="28" height="28">
                  <span>ВОО развития сферы Автоуслуг и НПСАиД</span>
                </div>
              </div>

              <div class="b-stat-box is-amber">
                <div>
                  <strong>4 опоры</strong>
                  <p>${TRUST.map((t) => t.title).join(" · ")}</p>
                </div>
                <a class="b-pill-btn is-white" style="align-self:flex-start" href="login/#/register"><span>Присоединиться</span><span class="b-circle-arr is-orange">↗</span></a>
              </div>
            </div>
          </div>
        </div>

        <details class="b-manifest">
          <summary><span>Манифест СОУС</span>${sym("i-down")}</summary>
          <div class="b-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
        </details>
      </div>
    </section>

    <section class="b-sec" id="b-dir">
      <div class="wrap">
        <div class="b-sec-top">
          <span class="b-tag"><i></i>Разделы платформы</span>
          <h2 class="b-h2">Что есть <span>на платформе</span></h2>
        </div>
        <div class="b-dir-grid">
          ${DIRECTORY.map((c, idx) => `
            <div class="b-dir-card ${dirThemes[idx % dirThemes.length]}">
              <h3><span>${c.title}</span><span class="b-circle-arr ${dirThemes[idx % dirThemes.length] === "is-cream" ? "is-dark" : ""}" style="width:26px;height:26px;font-size:12px">↗</span></h3>
              <div class="b-dir-links">
                ${c.items.map((it) => `<a href="${it.href}"><span>${it.title}<small>${it.desc}</small></span><span>→</span></a>`).join("")}
              </div>
            </div>`).join("")}
        </div>
      </div>
    </section>

    <section class="b-sec" id="faq">
      <div class="wrap">
        <div class="b-sec-top">
          <span class="b-tag"><i></i>Вопросы</span>
          <div>
            <h2 class="b-h2" style="margin-bottom:24px">Частые <span>вопросы</span></h2>
            ${faqMarkup("b-faq")}
          </div>
        </div>
      </div>
    </section>

    <section class="b-sec" style="padding-top:12px">
      <div class="wrap">
        <div class="b-cta">
          <div>
            <h2>Вступайте в российское сообщество автоуслуг</h2>
            <p>Зарегистрируйтесь по своей роли и получите доступ к заявкам, работе, закупкам и аналитике.</p>
          </div>
          <a class="b-pill-btn is-white" id="end-auth-btn" href="login/#/register"><span>Создать профиль</span><span class="b-circle-arr is-orange">↗</span></a>
        </div>
      </div>
    </section>`;
  }

  function mount() {
    const app = document.getElementById("app");
    if (!app) return;
    if (design === "graphite") app.innerHTML = renderGraphite();
    else if (design === "luminous") app.innerHTML = renderLuminous();
    else if (design === "bili") app.innerHTML = renderBili();

    // Role tab switcher
    const tabs = Array.from(app.querySelectorAll("[data-hd-tab]"));
    const panels = Array.from(app.querySelectorAll("[data-hd-panel]"));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const id = tab.dataset.hdTab;
        tabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        panels.forEach((p) => { p.hidden = p.dataset.hdPanel !== id; });
      });
    });

    // Graphite directory category filter
    const catBtns = Array.from(app.querySelectorAll("[data-g-cat]"));
    const dirItems = Array.from(app.querySelectorAll("[data-g-item]"));
    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.gCat;
        catBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
        dirItems.forEach((it) => { it.hidden = cat !== "all" && it.dataset.gItem !== cat; });
      });
    });

    // FAQ show more
    const moreBtn = app.querySelector("[data-hd-more]");
    const rest = app.querySelector(".hd-rest");
    if (moreBtn && rest) {
      moreBtn.addEventListener("click", () => {
        rest.hidden = false;
        moreBtn.remove();
      });
    }
  }

  if (document.getElementById("app")) {
    mount();
  } else {
    document.addEventListener("DOMContentLoaded", mount);
  }
})();
