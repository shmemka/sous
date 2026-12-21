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

  const ROLES = [
    {
      id: "biz",
      label: "Руководитель",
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
        { main: true, title: "Разместить вакансию", desc: "Постоянная работа, отклики мастеров с сертификатами", href: "vacancies/#/new" },
        { title: "Найти подмену", desc: "Мастер на смену", href: "gigs/#/new" },
        { title: "База специалистов", desc: "Резюме и квалификация", href: "specialists/" },
        { title: "Заявки автовладельцев", desc: "Откликайтесь со своей ценой", href: "orders/" },
        { title: "Калькулятор расхода", desc: "Расчёт химии на месяц или на одно авто", href: "calculator/" },
      ],
    },
    {
      id: "own",
      label: "Автовладелец",
      desc: "Надёжные студии рядом, прямые заявки на обслуживание и скидки по QR-коду.",
      checks: [
        "У компаний отметка проверки ЕГРЮЛ и реальные отзывы",
        "Студии сами откликаются на заявку со своей ценой",
        "Акции, кросс-промо и скидки по QR-коду",
      ],
      ctaText: "Зарегистрироваться как автовладелец",
      ctaHref: "login/?role=client#/register",
      tiles: [
        { main: true, title: "Создать заявку на услугу", desc: "Опишите задачу, студии предложат цену и время", href: "orders/#/new" },
        { title: "Исполнители на карте", desc: "Репутация и отзывы", href: "sous-map/" },
        { title: "Каталог исполнителей", desc: "Надёжная база", href: "companies/" },
        { title: "Акции и скидки", desc: "Скидки и кросс-промо на локации", href: "promos/" },
        { title: "Мои заявки", desc: "Отклики студий", href: "orders/" },
      ],
    },
    {
      id: "pro",
      label: "Специалист",
      desc: "Вакансии с открытой оплатой, смены с расчётом в конце дня и прямые заказы.",
      checks: [
        "Руководители и студии проверены по ЕГРЮЛ",
        "Ставка за смену видна сразу",
        "Сертификаты Учебного центра в профиле",
      ],
      ctaText: "Зарегистрироваться как специалист",
      ctaHref: "login/?role=worker#/register",
      tiles: [
        { main: true, title: "Найти работу", desc: "Вакансии автомоек, детейлинга и автосервисов", href: "vacancies/" },
        { title: "Взять подменную смену", desc: "Расчёт в конце дня", href: "gigs/" },
        { title: "Создать резюме", desc: "Его увидят студии", href: "resume/#/new" },
        { title: "Прямые заказы", desc: "Заявки автовладельцев", href: "orders/" },
        { title: "Учебный центр", desc: "Курсы с сертификатом", href: "training/" },
      ],
    },
    {
      id: "sup",
      label: "Поставщик",
      desc: "Прямые запросы исполнителей на материалы и сбор коллективных оптовых партий.",
      checks: [
        "Исполнители сами публикуют, что им нужно купить",
        "Коллективные партии без посредников",
        "Спрос по районам в аналитике",
      ],
      ctaText: "Зарегистрироваться как поставщик",
      ctaHref: "login/?role=supplier#/register",
      tiles: [
        { main: true, title: "Заявки исполнителей на закупку", desc: "Откликайтесь на запросы бизнеса", href: "supply-requests/" },
        { title: "Предложить оптовую партию", desc: "Коллективная закупка", href: "purchases/#/new" },
        { title: "Каталог поставщиков", desc: "Ваша карточка", href: "suppliers/" },
        { title: "Аналитика спроса", desc: "По районам", href: "analytics/" },
        { title: "Создать акцию", desc: "Предложение для исполнителей", href: "promos/#/new" },
      ],
    },
    {
      id: "par",
      label: "Партнёр другой сферы",
      desc: "Кофейни, фитнес, салоны и другие бизнесы запускают акции для автовладельцев.",
      checks: [
        "QR-промокоды с проверкой на кассе",
        "Показ по региону и статусу участника",
        "Статистика показов и сканирований",
      ],
      ctaText: "Стать партнёром",
      ctaHref: "login/?role=partner#/register",
      tiles: [
        { main: true, title: "Разместить промокод", desc: "Предложение для автовладельцев", href: "promos/#/new" },
        { title: "Создать кросс-промо", desc: "Предложить исполнителям акцию на локации", href: "promos/#/new" },
        { title: "Обсудить сотрудничество", desc: "Контакты сообщества", href: "contacts/" },
        { title: "Акции участников", desc: "Что уже предлагают", href: "promos/" },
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
      items: [
        { title: "Вакансии и работа", desc: "Постоянная работа и поиск сотрудников", href: "vacancies/" },
        { title: "Специалисты и резюме", desc: "Мастера с подтверждённым опытом", href: "specialists/" },
        { title: "Подработки и подмены", desc: "Смены с оплатой в тот же день", href: "gigs/" },
      ],
    },
    {
      id: "owners",
      title: "Автовладельцам",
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
      items: [
        { title: "Заявки на закупку", desc: "Запросы исполнителей на товары", href: "supply-requests/" },
        { title: "Коллективные закупки", desc: "Предложения от поставщиков", href: "suppliers/" },
        { title: "Каталог поставщиков", desc: "Прайсы и дистрибьюторы", href: "suppliers/?tab=suppliers" },
      ],
    },
    {
      id: "services",
      title: "Сервисы",
      items: [
        { title: "Калькулятор расхода химии", desc: "Расчёт химии на месяц или на одно авто", href: "calculator/" },
        { title: "Аналитика для бизнеса", desc: "Прогнозирование спроса и доходов по локации", href: "analytics/" },
      ],
    },
    {
      id: "community",
      title: "Сообщество",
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
    { title: "Подтверждение компаний по ФНС", text: "Юридические лица и ИП проходят сверку по реестрам ФНС и документам." },
    { title: "Сертификация мастеров", text: "Программы согласованы с профессиональными стандартами отрасли." },
    { title: "Единые стандарты", text: "Отраслевой кодекс, справедливые тарифы и защита от демпинга." },
    { title: "Закрытое сообщество", text: "Раздельная видимость данных между ролями и участниками." },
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

  const ORG_BADGE_SVG = `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none"><circle cx="16" cy="16" r="15" fill="rgba(232,88,30,.12)" stroke="rgba(232,88,30,.32)" stroke-width="1.2"/><path d="M16 7.8L23.5 11.6V13H8.5V11.6L16 7.8Z" fill="#e8581e"/><rect x="10.2" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#e8581e"/><rect x="14.9" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#e8581e"/><rect x="19.6" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#e8581e"/><rect x="8.5" y="22" width="15" height="1.8" rx="0.7" fill="#e8581e"/></svg>`;

  const sym = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;

  function faqMarkup(cls) {
    const first = FAQ.slice(0, 5).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    const rest = FAQ.slice(5).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    return `<div class="${cls}">${first}<div class="hd-rest" hidden>${rest}</div><button class="hd-more" type="button" data-hd-more>Показать ещё 6 вопросов</button></div>`;
  }

  /* ---------- 1. РЕДАКЦИОННЫЙ (Linear + Spade, тёплый уголь без коробок) ---------- */
  function renderGraphite() {
    const allDir = DIRECTORY.flatMap((c) => c.items.map((it) => ({ ...it, catId: c.id, catTitle: c.title })));
    return `
    <section class="e-hero">
      <div class="wrap e-hero-grid">
        <h1 class="e-h1">
          Экосистема сферы автоуслуг
          <span>Детейлинг. Автомойка. Автосервис</span>
        </h1>
        <div class="e-hero-side">
          <p>Объединяющая автовладельцев, руководителей, работодателей, мастеров, сотрудников, поставщиков и партнёров. Заявки на услуги, работа, закупки и проверенные компании в одном месте.</p>
          <div class="e-acts">
            <a class="e-btn" href="login/#/register">Создать профиль</a>
            <a class="e-link" href="#roles">Выбрать роль →</a>
          </div>
        </div>
      </div>
    </section>

    <section class="e-sec" id="roles">
      <div class="wrap">
        <div class="e-tabs" role="tablist" aria-label="Выберите вашу роль">
          ${ROLES.map((r, i) => `<button class="e-tab" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${r.label}</button>`).join("")}
        </div>
        ${ROLES.map((r, i) => `
          <div class="e-role-panel" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
            <div>
              <p class="e-role-lead">${r.desc}</p>
              <ul class="e-role-list">${r.checks.map((c) => `<li>${c}</li>`).join("")}</ul>
              <a class="e-role-cta" href="${r.ctaHref}">${r.ctaText} →</a>
            </div>
            <div class="e-action-rows">
              ${r.tiles.map((t) => `
                <a class="e-action-row${t.main ? " is-main" : ""}" href="${t.href}">
                  <span><b>${t.title}</b><small>${t.desc}</small></span>
                  <span class="e-row-arr">→</span>
                </a>`).join("")}
            </div>
          </div>`).join("")}
      </div>
    </section>

    <section class="e-sec e-sec-tint">
      <div class="wrap">
        <div class="e-sec-head">
          <h2 class="e-h2">Начать в три шага</h2>
          <p class="e-sub">Любой раздел открыт для просмотра без регистрации. Телефон понадобится только при отправке заявки, отклика или сообщения.</p>
        </div>
        <div class="e-cols-3">
          ${STEPS.map((s) => `<div class="e-col"><span class="e-col-num">${s.n}</span><h3>${s.title}</h3><p>${s.text}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="e-sec" id="e-dir">
      <div class="wrap">
        <div class="e-sec-head">
          <h2 class="e-h2">Что есть на платформе</h2>
          <p class="e-sub">Все 17 разделов сгруппированы по задачам бизнеса, специалистов и автовладельцев.</p>
        </div>
        <div class="e-tabs" role="tablist" aria-label="Категории разделов">
          <button class="e-tab" type="button" data-g-cat="all" aria-selected="true">Все разделы</button>
          ${DIRECTORY.map((c) => `<button class="e-tab" type="button" data-g-cat="${c.id}" aria-selected="false">${c.title}</button>`).join("")}
        </div>
        <div class="e-dir-list">
          ${allDir.map((it) => `
            <a class="e-dir-row" href="${it.href}" data-g-item="${it.catId}">
              <b>${it.title}</b>
              <span>${it.desc}</span>
              <em>${it.catTitle}</em>
              <i>→</i>
            </a>`).join("")}
        </div>
      </div>
    </section>

    <section class="e-sec e-sec-tint">
      <div class="wrap">
        <div class="e-sec-head">
          <h2 class="e-h2">На чём строится доверие</h2>
          <p class="e-sub">Единые правила сообщества, проверка компаний по реестрам ФНС и сертификация мастеров.</p>
        </div>
        <div class="e-cols-4">
          ${TRUST.map((t, idx) => `<div class="e-col"><span class="e-col-num">0${idx + 1}</span><h3>${t.title}</h3><p>${t.text}</p></div>`).join("")}
        </div>
        <div class="e-orgs">
          <div class="e-org"><img src="assets/logo.png?v=20261214v102" alt="" width="32" height="32"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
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
          <h2 class="e-h2">Вступайте в российское сообщество автоуслуг</h2>
          <p>Зарегистрируйтесь по своей роли и получите доступ к заявкам, работе, закупкам и аналитике.</p>
        </div>
        <a class="e-btn" id="end-auth-btn" href="login/#/register">Создать профиль</a>
      </section>
    </div>`;
  }

  /* ---------- 2. ТЁПЛЫЙ ПРОСТОР (Rivian, мягкий тёплый тёмный без белых плашек и рамок) ---------- */
  function renderLuminous() {
    return `
    <section class="r-hero">
      <div class="wrap">
        <p class="r-kicker">Детейлинг · Автомойка · Автосервис</p>
        <h1 class="r-h1">Экосистема сферы автоуслуг</h1>
        <p class="r-lead">Объединяющая автовладельцев, руководителей, работодателей, мастеров, сотрудников, поставщиков и партнёров. Заявки на услуги, работа, закупки и проверенные компании в одном месте.</p>
        <div class="r-hero-acts">
          <a class="r-btn-light" href="login/#/register">Создать профиль</a>
          <a class="r-btn-ghost" href="#roles">Выбрать роль</a>
        </div>
      </div>
    </section>

    <section class="r-sec" id="roles">
      <div class="wrap">
        <div class="r-role-box">
          <div class="r-tabs" role="tablist" aria-label="Выберите вашу роль">
            ${ROLES.map((r, i) => `<button class="r-tab" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${r.label}</button>`).join("")}
          </div>
          ${ROLES.map((r, i) => `
            <div class="r-stage" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
              <div>
                <p class="r-stage-desc">${r.desc}</p>
                <ul class="r-checks">${r.checks.map((c) => `<li>${sym("i-check")}<span>${c}</span></li>`).join("")}</ul>
                <div class="r-stage-cta"><a class="r-btn-light" href="${r.ctaHref}">${r.ctaText}</a></div>
              </div>
              <div class="r-tiles">
                ${r.tiles.map((t) => `
                  <a class="r-tile${t.main ? " is-main" : ""}" href="${t.href}">
                    <div><b>${t.title}</b><small>${t.desc}</small></div>
                    <span class="r-tile-arr">→</span>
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
          <p class="r-note">Просмотр всех разделов доступен без регистрации.</p>
        </div>
        <div class="r-steps">
          ${STEPS.map((s) => `<div class="r-step"><span>Шаг ${s.n}</span><h3>${s.title}</h3><p>${s.text}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="r-sec">
      <div class="wrap">
        <div class="r-sec-head">
          <h2 class="r-h2">Что есть на платформе</h2>
          <p class="r-note">Телефон понадобится только при отправке заявки, отклика или сообщения.</p>
        </div>
        <div class="r-dir">
          ${DIRECTORY.map((c, idx) => `
            <div class="r-dir-group${idx >= 3 ? " is-wide" : ""}">
              <h3>${c.title}</h3>
              <div class="r-dir-links">
                ${c.items.map((it) => `<a href="${it.href}"><span><b>${it.title}</b><small>${it.desc}</small></span><span>→</span></a>`).join("")}
              </div>
            </div>`).join("")}
        </div>
      </div>
    </section>

    <section class="r-sec">
      <div class="wrap">
        <div class="r-trust-band">
          <h2 class="r-h2">На чём строится доверие</h2>
          <div class="r-trust-grid">
            ${TRUST.map((t) => `<div class="r-trust-item"><b>${t.title}</b><p>${t.text}</p></div>`).join("")}
          </div>
          <div class="r-orgs">
            <div class="r-org"><img src="assets/logo.png?v=20261214v102" alt="" width="32" height="32"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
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
            <h2 class="r-h2">Вступайте в российское сообщество автоуслуг</h2>
            <p>Зарегистрируйтесь по своей роли и получите доступ к заявкам, работе, закупкам и аналитике.</p>
          </div>
          <a class="r-btn-light" id="end-auth-btn" href="login/#/register">Создать профиль</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- 3. АВТОМОБИЛЬНЫЙ (Full-bleed Hero без фрейма + единая тёплая структура) ---------- */
  function renderBili() {
    return `
    <section class="a-hero">
      <div class="a-hero-media">
        <img src="assets/home-bili-car.jpg" alt="Спортивное купе в студийном медном свете">
      </div>
      <div class="a-hero-inner">
        <div class="wrap a-hero-grid">
          <div>
            <p class="a-hero-sub">Экосистема сферы автоуслуг</p>
            <h1 class="a-h1">
              Детейлинг.<br>
              Автомойка.<br>
              <em>Автосервис</em>
            </h1>
          </div>
          <div class="a-hero-right">
            <p>Объединяющая автовладельцев, руководителей, работодателей, мастеров, сотрудников, поставщиков и партнёров. Заявки на услуги, работа, закупки и проверенные компании в одном месте.</p>
            <div class="a-hero-acts">
              <a class="a-btn-pri" href="#roles">Выбрать роль</a>
              <a class="a-btn-sec" href="login/#/register">Создать профиль</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="a-sec" id="roles">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Услуга в одно касание</h2>
          <p class="a-note">Выберите вашу роль, чтобы сразу перейти к нужным инструментам.</p>
        </div>
        <div class="a-tabs" role="tablist" aria-label="Выберите вашу роль">
          ${ROLES.map((r, i) => `<button class="a-tab" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${r.label}</button>`).join("")}
        </div>
        ${ROLES.map((r, i) => `
          <div class="a-role-grid" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
            <div>
              <p class="a-role-desc">${r.desc}</p>
              <ul class="a-role-checks">${r.checks.map((c) => `<li>${c}</li>`).join("")}</ul>
              <a class="a-btn-pri" href="${r.ctaHref}">${r.ctaText}</a>
            </div>
            <div class="a-tiles">
              ${r.tiles.map((t) => `
                <a class="a-tile${t.main ? " is-main" : ""}" href="${t.href}">
                  <div><b>${t.title}</b><small>${t.desc}</small></div>
                  <span>→</span>
                </a>`).join("")}
            </div>
          </div>`).join("")}
      </div>
    </section>

    <section class="a-sec">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Начать в три шага</h2>
          <p class="a-note">Понятный вход по номеру телефона и проверка юридических лиц по ФНС.</p>
        </div>
        <div class="a-steps-grid">
          ${STEPS.map((s) => `<div class="a-step-card"><strong>${s.n}</strong><h3>${s.title}</h3><p>${s.text}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="a-sec">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">На чём строится доверие</h2>
          <p class="a-note">Единые отраслевые стандарты, проверка компаний и сертификация мастеров.</p>
        </div>
        <div class="a-split">
          <div class="a-photo">
            <img src="assets/home-bili-detail.jpg" alt="Студийный детейлинг и контроль качества" loading="lazy">
          </div>
          <div class="a-trust-grid">
            ${TRUST.map((t) => `<div class="a-trust-card"><b>${t.title}</b><p>${t.text}</p></div>`).join("")}
          </div>
        </div>
        <div class="a-orgs">
          <div class="a-org"><img src="assets/logo.png?v=20261214v102" alt="" width="32" height="32"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
          <div class="a-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
        </div>
        <details class="a-manifest">
          <summary><span>Читать манифест СОУС</span>${sym("i-down")}</summary>
          <div class="a-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
        </details>
      </div>
    </section>

    <section class="a-sec" id="a-dir">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Что есть на платформе</h2>
          <p class="a-note">Любой раздел открыт для просмотра без регистрации.</p>
        </div>
        <div class="a-dir-grid">
          ${DIRECTORY.map((c) => `
            <div class="a-dir-col">
              <h3>${c.title}</h3>
              ${c.items.map((it) => `<a href="${it.href}"><span>${it.title}<small>${it.desc}</small></span><span>→</span></a>`).join("")}
            </div>`).join("")}
        </div>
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
          <h2 class="a-h2">Вступайте в российское сообщество автоуслуг</h2>
          <p>Зарегистрируйтесь по своей роли и получите доступ к заявкам, работе, закупкам и аналитике.</p>
        </div>
        <a class="a-btn-pri" id="end-auth-btn" href="login/#/register">Создать профиль</a>
      </section>
    </div>`;
  }

  function mount() {
    const app = document.getElementById("app");
    if (!app) return;
    if (design === "graphite") app.innerHTML = renderGraphite();
    else if (design === "luminous") app.innerHTML = renderLuminous();
    else if (design === "bili") app.innerHTML = renderBili();

    const tabs = Array.from(app.querySelectorAll("[data-hd-tab]"));
    const panels = Array.from(app.querySelectorAll("[data-hd-panel]"));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const id = tab.dataset.hdTab;
        tabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        panels.forEach((p) => { p.hidden = p.dataset.hdPanel !== id; });
      });
    });

    const catBtns = Array.from(app.querySelectorAll("[data-g-cat]"));
    const dirItems = Array.from(app.querySelectorAll("[data-g-item]"));
    catBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.gCat;
        catBtns.forEach((b) => b.setAttribute("aria-selected", b === btn ? "true" : "false"));
        dirItems.forEach((it) => { it.hidden = cat !== "all" && it.dataset.gItem !== cat; });
      });
    });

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
