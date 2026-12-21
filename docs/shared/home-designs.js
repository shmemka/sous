(function () {
  const VALID = new Set(["graphite", "luminous", "bili", "aurora"]);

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
      num: "01",
      icon: "i-store",
      label: "Руководитель",
      desc: "Мастера на смену, клиенты из заявок, закупки и прогноз спроса в одном кабинете",
      points: ["Вакансии и срочные подмены", "Мультиаккаунт для команды", "Прогноз потока по локации"],
      ctaText: "Зарегистрировать компанию",
      ctaHref: "login/?role=employer#/register",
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
      icon: "i-car",
      label: "Автовладелец",
      desc: "Проверенные студии рядом, прямые заявки с ценой и скидки по QR",
      points: ["Компании с отметкой ФНС", "Студии сами называют цену", "Скидки и кросс-промо по QR"],
      ctaText: "Войти как автовладелец",
      ctaHref: "login/?role=client#/register",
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
      icon: "i-wrench",
      label: "Специалист",
      desc: "Вакансии с открытой оплатой, смены с расчётом в конце дня и прямые заказы",
      points: ["Ставка за смену видна сразу", "Прямые заказы автовладельцев", "Сертификат Учебного центра"],
      ctaText: "Войти как специалист",
      ctaHref: "login/?role=worker#/register",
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
      icon: "i-box",
      label: "Поставщик",
      desc: "Прямые запросы студий на материалы и сбор коллективных оптовых партий",
      points: ["Запросы исполнителей на химию", "Коллективные партии без посредников", "Аналитика спроса по районам"],
      ctaText: "Стать поставщиком",
      ctaHref: "login/?role=supplier#/register",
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
      icon: "i-puzzle",
      label: "Партнёр другой сферы",
      desc: "QR-скидки и кросс-промо для автовладельцев рядом с вашей локацией",
      points: ["QR-коды с проверкой на кассе", "Показ по городу и роли", "Статистика сканирований"],
      ctaText: "Стать партнёром",
      ctaHref: "login/?role=partner#/register",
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
      img: "assets/home-bili-step1.jpg",
      alt: "Салон автомобиля и ключ в студийном медном свете",
    },
    {
      n: "02",
      title: "Проверка бизнеса по ФНС",
      short: "Только для юрлиц и ИП — сверка за один рабочий день",
      img: "assets/home-bili-step2.jpg",
      alt: "Премиальная студия детейлинга в тёплом освещении",
    },
    {
      n: "03",
      title: "Единый кабинет",
      short: "Заявки, вакансии, смены, закупки и обучение в одном окне",
      img: "assets/home-bili-detail.jpg",
      alt: "Студийный детейлинг и зеркальная полировка кузова",
    },
  ];

  const DIRECTORY = [
    {
      id: "work",
      title: "Работа",
      items: [
        { icon: "i-brief", title: "Вакансии", desc: "Постоянная работа и найм мастеров", href: "vacancies/" },
        { icon: "i-users", title: "Специалисты", desc: "Резюме с опытом и сертификатами", href: "specialists/" },
        { icon: "i-clock", title: "Подмены", desc: "Срочные смены с оплатой в тот же день", href: "gigs/" },
      ],
    },
    {
      id: "owners",
      title: "Автовладельцам",
      items: [
        { icon: "i-send", title: "Заявки на услуги", desc: "Студии откликаются со своей ценой", href: "orders/" },
        { icon: "i-tag", title: "Акции и скидки", desc: "Скидки и кросс-промо по QR", href: "promos/" },
        { icon: "i-store", title: "Точки обслуживания", desc: "Автомойки, детейлинг и автосервисы", href: "companies/" },
        { icon: "i-pin", title: "СОУС Карты", desc: "Исполнители на карте города", href: "sous-map/" },
      ],
    },
    {
      id: "supply",
      title: "Закупки",
      items: [
        { icon: "i-doc", title: "Заявки на закупку", desc: "Запросы студий на автохимию", href: "supply-requests/" },
        { icon: "i-box", title: "Коллективный опт", desc: "Совместные партии со скидкой", href: "suppliers/" },
        { icon: "i-cart", title: "Поставщики", desc: "Дистрибьюторы и прайсы", href: "suppliers/?tab=suppliers" },
      ],
    },
    {
      id: "services",
      title: "Сервисы",
      items: [
        { icon: "i-calc", title: "Калькулятор химии", desc: "Расчёт расхода на месяц или авто", href: "calculator/" },
        { icon: "i-chart", title: "Аналитика бизнеса", desc: "Прогноз потока и загрузки по адресу", href: "analytics/" },
      ],
    },
    {
      id: "community",
      title: "Сообщество",
      items: [
        { icon: "i-layers", title: "Лента новостей", desc: "Главное в отрасли и у участников", href: "feed/" },
        { icon: "i-chat", title: "Чаты", desc: "Личные диалоги и каналы", href: "chats/" },
        { icon: "i-shield", title: "Чёрные списки", desc: "Предупреждения по городам и ролям", href: "blacklist/" },
        { icon: "i-cap", title: "Учебный центр", desc: "Обучение и сертификация мастеров", href: "training/" },
        { icon: "i-cal", title: "Мероприятия", desc: "Выставки, встречи и форумы", href: "events/" },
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

  const ORG_BADGE_SVG = `<svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="flex:none"><circle cx="16" cy="16" r="15" fill="rgba(255,134,66,.14)" stroke="rgba(255,134,66,.36)" stroke-width="1.2"/><path d="M16 7.8L23.5 11.6V13H8.5V11.6L16 7.8Z" fill="#ff8442"/><rect x="10.2" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#ff8442"/><rect x="14.9" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#ff8442"/><rect x="19.6" y="14.2" width="2.2" height="6.8" rx="0.6" fill="#ff8442"/><rect x="8.5" y="22" width="15" height="1.8" rx="0.7" fill="#ff8442"/></svg>`;
  const sym = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;

  function faqMarkup(cls) {
    const first = FAQ.slice(0, 3).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    const rest = FAQ.slice(3).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("");
    return `<div class="${cls}">${first}<div class="hd-rest" hidden>${rest}</div><button class="hd-more" type="button" data-hd-more>Показать все ${FAQ.length} вопросов</button></div>`;
  }

  /* ---------- 1. ЖУРНАЛ (Тёплая редакционная классика с медным светом) ---------- */
  function renderGraphite() {
    return `
    <section class="e-hero">
      <div class="wrap e-hero-top">
        <h1 class="e-h1">
          Экосистема сферы автоуслуг
          <span class="e-h1-accent">Детейлинг. Автомойка. Автосервис</span>
        </h1>
        <div class="e-hero-side">
          <p>Заявки на услуги, поиск мастеров, оптовые закупки и проверенные компании в одном пространстве</p>
          <div class="e-acts">
            <a class="e-btn" href="login/#/register">Создать профиль</a>
            <a class="e-link" href="#roles">Выбрать роль →</a>
          </div>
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
                      <span class="e-row-ic">${sym(t.icon)}</span>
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
      <div class="wrap e-steps-split">
        <div class="e-sticky">
          <h2 class="e-h2">Начать в три шага</h2>
          <p class="e-sub">Вход по телефону, а просмотр разделов открыт сразу</p>
        </div>
        <div class="e-chapters">
          ${STEPS.map((s) => `<div class="e-chapter"><span class="e-step-num">${s.n}</span><div><h3>${s.title}</h3><p>${s.short}</p></div></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="e-sec" id="e-dir">
      <div class="wrap">
        <div class="e-sec-head">
          <h2 class="e-h2">Что есть на платформе</h2>
          <p class="e-sub">Оглавление всех разделов — любой открыт без регистрации</p>
        </div>
        <div class="e-toc-tabs" role="tablist" aria-label="Категории разделов">
          ${DIRECTORY.map((c, i) => `<button class="e-toc-tab" type="button" role="tab" data-etoc-tab="${c.id}" aria-selected="${i === 0 ? "true" : "false"}">${c.title}</button>`).join("")}
        </div>
        <div class="e-toc">
          ${DIRECTORY.map((c, i) => `
            <div class="e-toc-group${i === 0 ? " is-active" : ""}" data-etoc-panel="${c.id}">
              <div class="e-toc-cat">${c.title}</div>
              <div class="e-toc-links" data-hd-deck>
                ${c.items.map((it) => `<a class="e-toc-link" href="${it.href}"><span class="e-toc-ic" aria-hidden="true">${sym(it.icon)}</span><b>${it.title}</b><span>${it.desc}</span><i aria-hidden="true">→</i></a>`).join("")}
              </div>
            </div>`).join("")}
        </div>
      </div>
    </section>

    <section class="e-sec e-sec-tint">
      <div class="wrap">
        <div class="e-sec-head"><h2 class="e-h2">На чём строится доверие</h2></div>
        <div class="e-trust-split">
          <div class="e-cross-grid">
            ${TRUST.map((t) => `<div class="e-cross-cell">${sym(t.icon)}<h3>${t.title}</h3><p>${t.text}</p></div>`).join("")}
          </div>
          <div class="e-trust-side">
            <div class="e-org"><img src="assets/logo.png?v=20261214v102" alt="" width="30" height="30"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
            <div class="e-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
            <details class="e-manifest">
              <summary><span>Манифест СОУС</span>${sym("i-down")}</summary>
              <div class="e-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
            </details>
          </div>
        </div>
      </div>
    </section>

    <section class="e-sec" id="faq">
      <div class="wrap e-faq-split">
        <div class="e-sticky">
          <h2 class="e-h2">Частые вопросы</h2>
          <p class="e-sub">Верификация, сертификация, закупки и защита данных</p>
          <a class="e-role-cta" href="contacts/">Задать вопрос поддержке →</a>
        </div>
        ${faqMarkup("e-faq")}
      </div>
    </section>

    <div class="wrap">
      <section class="e-end">
        <h2 class="e-end-title">Вступайте в российское сообщество автоуслуг</h2>
        <div class="e-end-foot">
          <p>Заявки, работа, закупки и аналитика в одном кабинете</p>
          <a class="e-btn" id="end-auth-btn" href="login/#/register">Создать профиль</a>
        </div>
      </section>
    </div>`;
  }

  /* ---------- 2. ТЁПЛЫЙ ПРОСТОР (Светящийся бронзовый минимализм, без мокапов) ---------- */
  function renderLuminous() {
    return `
    <section class="r-hero">
      <div class="wrap">
        <p class="r-kicker">Детейлинг · Автомойка · Автосервис</p>
        <h1 class="r-h1">Экосистема сферы автоуслуг</h1>
        <p class="r-lead">Заявки на услуги, поиск мастеров, оптовые закупки и проверенные компании в одном пространстве</p>
        <div class="r-hero-acts">
          <a class="r-btn-grad" href="login/#/register">Создать профиль</a>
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
                <h2 class="r-stage-title">${r.label}</h2>
                <p class="r-stage-desc">${r.desc}</p>
                <ul class="r-points">${r.points.map((p) => `<li>${sym("i-check")}<span>${p}</span></li>`).join("")}</ul>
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
          <p class="r-note">Просмотр всех разделов открыт без регистрации</p>
        </div>
        <div class="r-steps">
          ${STEPS.map((s, idx) => `<div class="r-step${idx === 2 ? " is-lit" : ""}"><span class="r-step-n">${s.n}</span><h3>${s.title}</h3><p>${s.short}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="r-sec">
      <div class="wrap">
        <div class="r-sec-head">
          <h2 class="r-h2">Что есть на платформе</h2>
          <p class="r-note">Выберите направление, чтобы перейти в нужный раздел</p>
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
          <a class="r-btn-grad" id="end-auth-btn" href="login/#/register">Создать профиль</a>
        </div>
      </div>
    </section>`;
  }

  /* ---------- 3. ШОУРУМ (Полноэкранный авто-шоурум, ОДИН переключатель ролей) ---------- */
  function renderBili() {
    return `
    <section class="a-hero">
      <div class="a-hero-media">
        <img src="assets/home-bili-car.jpg" width="1408" height="768" alt="Спортивное купе в студийном медном свете">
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
            <p>Заявки на услуги, работа, закупки и проверенные студии в одном пространстве</p>
            <div class="a-hero-acts">
              <a class="a-btn-pri" href="login/#/register">Создать профиль</a>
              <a class="a-btn-sec" href="#roles">Выбрать роль</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="a-sec" id="roles">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Услуга в одно касание</h2>
          <p class="a-note">Выберите вашу роль, чтобы перейти к нужным задачам</p>
        </div>
        <div class="a-tabs" role="tablist" aria-label="Выберите вашу роль">
          ${ROLES.map((r, i) => `<button class="a-tab" type="button" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${r.label}</button>`).join("")}
        </div>
        ${ROLES.map((r, i) => {
          const mainTile = r.tiles[0];
          const restTiles = r.tiles.slice(1);
          return `
          <div class="a-role-stage" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
            <div class="a-role-banner">
              <div>
                <h3>${r.label}</h3>
                <p>${r.desc}</p>
              </div>
              <div class="a-role-banner-acts">
                <a class="a-btn-pri" href="${mainTile.href}" style="background:#fff;color:#14100d;box-shadow:none">${mainTile.title} →</a>
                <a class="a-btn-sec" href="${r.ctaHref}">${r.ctaText}</a>
              </div>
            </div>
            <div class="a-tiles-4">
              ${restTiles.map((t) => `
                <a class="a-tile" href="${t.href}">
                  <div class="a-tile-top">
                    <span class="a-tile-ic" aria-hidden="true">${sym(t.icon)}</span>
                    <span class="a-tile-go">Перейти →</span>
                  </div>
                  <div><b>${t.title}</b><small>${t.desc}</small></div>
                </a>`).join("")}
            </div>
          </div>`;
        }).join("")}
      </div>
    </section>

    <section class="a-sec">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Начать в три шага</h2>
          <p class="a-note">Вход по телефону и автоматическая сверка бизнеса по ФНС</p>
        </div>
        <div class="a-split">
          <div class="a-step-cards">
            ${STEPS.map((s, i) => `
              <button class="a-step-item${i === 0 ? " is-on" : ""}" type="button" data-a-step="${i}">
                <strong>${s.n}</strong>
                <div><b>${s.title}</b><small>${s.short}</small></div>
              </button>`).join("")}
          </div>
          <div class="a-photo">
            <div class="a-photo-stage">
              ${STEPS.map((s, i) => `<img class="a-photo-slide${i === 0 ? " is-on" : ""}" data-a-slide="${i}" src="${s.img}" width="1280" height="960" alt="${s.alt}"${i === 0 ? "" : ' loading="lazy"'}>`).join("")}
            </div>
            <div class="a-photo-cap" data-a-step-cap>
              <b>${STEPS[0].title}</b>
              <small>${STEPS[0].short}</small>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="a-sec" id="a-dir">
      <div class="wrap">
        <div class="a-sec-head">
          <h2 class="a-h2">Что есть на платформе</h2>
          <p class="a-note">Раскройте нужное направление — любой раздел открыт без входа</p>
        </div>
        <div class="a-chapters">
          ${DIRECTORY.map((c, idx) => `
            <details class="a-chap"${idx === 0 ? " open" : ""}>
              <summary>
                <span class="a-chap-title">${c.title}</span>
                ${sym("i-plus")}
              </summary>
              <div class="a-chap-grid">
                ${c.items.map((it) => `<a class="a-chap-card" href="${it.href}"><div class="a-tile-top"><span class="a-tile-ic" aria-hidden="true">${sym(it.icon)}</span><span class="a-tile-go">Открыть →</span></div><div><b>${it.title}</b><small>${it.desc}</small></div></a>`).join("")}
              </div>
            </details>`).join("")}
        </div>
      </div>
    </section>

    <section class="a-sec">
      <div class="wrap">
        <div class="a-trust-head">
          <h2 class="a-h2">На чём строится доверие</h2>
          <p class="a-note" style="margin-inline:auto">Отраслевые стандарты и верификация бизнеса</p>
        </div>
        <div class="a-trust-open">
          ${TRUST.map((t) => `<div class="a-trust-pillar">${sym(t.icon)}<b>${t.title}</b><p>${t.text}</p></div>`).join("")}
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
      <div class="wrap">
        <div class="a-sec-head"><h2 class="a-h2">Частые вопросы</h2></div>
        <div class="a-faq-cols">
          ${FAQ.slice(0, 6).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("")}
        </div>
        <div class="hd-rest a-faq-cols" style="border-top:0" hidden>
          ${FAQ.slice(6).map(([q, a]) => `<details><summary><span>${q}</span>${sym("i-plus")}</summary><p>${a}</p></details>`).join("")}
        </div>
        <button class="hd-more" type="button" data-hd-more>Показать все ${FAQ.length} вопросов</button>
      </div>
    </section>

    <section class="a-cta-band">
      <div class="wrap a-cta-in">
        <div>
          <h2 class="a-h2">Вступайте в сообщество автоуслуг</h2>
          <p>Заявки, работа, закупки и аналитика в одном кабинете</p>
        </div>
        <a class="a-btn-pri" id="end-auth-btn" href="login/#/register" style="background:#fff;color:#14100d;box-shadow:none">Создать профиль</a>
      </div>
    </section>`;
  }

  /* ---------- 4. ФИРМЕННЫЙ СВЕТ (AURORA — флагман в духе СОУС с Onest и градиентами) ---------- */
  function renderAurora() {
    return `
    <section class="s-hero">
      <div class="wrap">
        <div class="s-hero-head">
          <h1 class="s-h1">
            Экосистема сферы автоуслуг
            <span class="s-h1-grad">Детейлинг. Автомойка. Автосервис</span>
          </h1>
          <p class="s-lead">Заявки на услуги, поиск мастеров, оптовые закупки и проверенные студии в одном кабинете</p>
          <div class="s-hero-acts">
            <a class="s-btn-pri" href="login/#/register">Создать профиль</a>
            <a class="s-btn-sec" href="#s-dir">Все разделы платформы</a>
          </div>
        </div>

        <div class="s-stage-shell" id="roles">
          <div class="s-pill-bar-wrap">
            <div class="s-pill-track" data-slider-track data-slider-cls="s-pill-slider" role="tablist" aria-label="Выберите вашу роль">
              <span class="s-pill-slider" aria-hidden="true"></span>
              ${ROLES.map((r, i) => `<button class="s-tab" type="button" role="tab" data-hd-tab="${r.id}" aria-selected="${i === 0 ? "true" : "false"}">${sym(r.icon)}<span>${r.label}</span></button>`).join("")}
            </div>
          </div>

          ${ROLES.map((r, i) => {
            const mainTile = r.tiles[0];
            const restTiles = r.tiles.slice(1);
            return `
            <div class="s-role-grid" role="tabpanel" data-hd-panel="${r.id}"${i === 0 ? "" : " hidden"}>
              <div class="s-role-hero-card">
                <div class="s-watermark" aria-hidden="true">${sym(r.icon)}</div>
                <div>
                  <h3>${r.label}</h3>
                  <p>${r.desc}</p>
                </div>
                <div class="s-role-hero-acts">
                  <a class="s-white-pill" href="${mainTile.href}"><span>${mainTile.title}</span><span aria-hidden="true">→</span></a>
                  <a class="s-glass-pill" href="${r.ctaHref}">${r.ctaText}</a>
                </div>
              </div>
              <div class="s-sub-tiles">
                ${restTiles.map((t) => `
                  <a class="s-tile s-spot" href="${t.href}">
                    <div class="s-tile-top">
                      <span class="s-tile-ic">${sym(t.icon)}</span>
                      <span class="s-tile-arr" aria-hidden="true">→</span>
                    </div>
                    <div>
                      <b>${t.title}</b>
                      <small>${t.desc}</small>
                    </div>
                  </a>`).join("")}
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>
    </section>

    <section class="s-sec">
      <div class="wrap">
        <div class="s-sec-head">
          <h2 class="s-h2">Начать в три шага</h2>
          <p class="s-note">Регистрация по номеру телефона, а просмотр разделов открыт сразу</p>
        </div>
        <div class="s-staircase">
          ${STEPS.map((s) => `<div class="s-tcard s-spot"><span class="s-tnum">${s.n}</span><h3>${s.title}</h3><p>${s.short}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="s-sec" id="s-dir">
      <div class="wrap">
        <div class="s-sec-head">
          <h2 class="s-h2">Что есть на платформе</h2>
          <p class="s-note">Выберите направление слева — каждый раздел открыт без входа</p>
        </div>
        <div class="s-dir-layout">
          <div class="s-dir-nav" role="tablist" aria-label="Категории разделов">
            ${DIRECTORY.map((c, i) => `<button class="s-dir-navbtn" role="tab" type="button" data-cat-tab="${c.id}" aria-selected="${i === 0 ? "true" : "false"}"><span>${c.title}</span></button>`).join("")}
          </div>
          <div class="s-dir-bento">
            ${DIRECTORY.flatMap((c, ci) => c.items.map((it, ii) => `
              <a class="s-dcard s-spot${ii === 0 ? " is-feat" : ""}" href="${it.href}" data-cat-item="${c.id}"${ci === 0 ? "" : " hidden"}>
                <div class="s-dcard-top">
                  <span class="s-dcard-ic" aria-hidden="true">${sym(it.icon)}</span>
                  <span class="s-dcard-go">Открыть →</span>
                </div>
                <div><b>${it.title}</b><small>${it.desc}</small></div>
              </a>`)).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="s-sec">
      <div class="wrap s-trust-split">
        <div class="s-trust-shield">
          <div>
            <h2 class="s-h2">На чём строится доверие</h2>
            <p>Единое верифицированное пространство с понятными правилами, проверкой компаний и сертификацией мастеров</p>
          </div>
          <div>
            <div class="s-orgs">
              <div class="s-org"><img src="assets/logo.png?v=20261214v102" alt="" width="30" height="30"><span>Всероссийская Общественная Организация развития сферы Автоуслуг</span></div>
              <div class="s-org">${ORG_BADGE_SVG}<span>Национальное Профессиональное Сообщество Автомойки и Детейлинга</span></div>
            </div>
            <details class="s-manifest">
              <summary><span>Читать манифест СОУС</span>${sym("i-down")}</summary>
              <div class="s-manifest-body">${MANIFEST.map((p) => `<p>${p}</p>`).join("")}</div>
            </details>
          </div>
        </div>
        <div class="s-trust-grid">
          ${TRUST.map((t) => `<div class="s-trust-item s-spot"><span class="s-trust-ic">${sym(t.icon)}</span><div><b>${t.title}</b><p>${t.text}</p></div></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="s-sec" id="faq">
      <div class="wrap s-faq-wrap">
        <div class="s-sec-head"><h2 class="s-h2">Частые вопросы</h2></div>
        ${faqMarkup("s-faq")}
      </div>
    </section>

    <section class="s-sec" style="padding-top:12px">
      <div class="wrap">
        <div class="s-cta">
          <div>
            <h2>Вступайте в российское сообщество автоуслуг</h2>
            <p>Заявки, работа, закупки и аналитика в одном кабинете</p>
          </div>
          <a class="s-white-pill" id="end-auth-btn" href="login/#/register" style="min-height:52px;padding:0 28px;font-size:15px">Создать профиль</a>
        </div>
      </div>
    </section>`;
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
    else if (design === "aurora") app.innerHTML = renderAurora();

    app.querySelectorAll('[role="tablist"]').forEach(wireTablistKeyboard);

    // 1. Role tabs (single switcher per concept — ZERO duplicates)
    const tabs = Array.from(app.querySelectorAll("[data-hd-tab]"));
    const panels = Array.from(app.querySelectorAll("[data-hd-panel]"));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const id = tab.dataset.hdTab;
        tabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        updateSlider(tab.closest("[data-slider-track]"));
        tab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        panels.forEach((p) => { p.hidden = p.dataset.hdPanel !== id; });
      });
    });

    // 2. Concept 3 step switcher with silky multi-photo crossfade
    const aStepBtns = Array.from(app.querySelectorAll("[data-a-step]"));
    const aStepSlides = Array.from(app.querySelectorAll("[data-a-slide]"));
    const aStepCap = app.querySelector("[data-a-step-cap]");
    aStepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.aStep);
        aStepBtns.forEach((b) => b.classList.toggle("is-on", b === btn));
        aStepSlides.forEach((sl) => sl.classList.toggle("is-on", Number(sl.dataset.aSlide) === idx));
        if (aStepCap && STEPS[idx]) {
          aStepCap.style.animation = "none";
          aStepCap.innerHTML = `<b>${STEPS[idx].title}</b><small>${STEPS[idx].short}</small>`;
          void aStepCap.offsetWidth;
          aStepCap.style.animation = "";
        }
      });
    });

    // 3. Category directory switcher (1 category at a time)
    const deckUpdaters = [];
    const catTabs = Array.from(app.querySelectorAll("[data-cat-tab]"));
    const catItems = Array.from(app.querySelectorAll("[data-cat-item]"));
    catTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.catTab;
        catTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        updateSlider(tab.closest("[data-slider-track]"));
        tab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        let visIdx = 0;
        catItems.forEach((it) => {
          const show = it.dataset.catItem === cat;
          it.hidden = !show;
          if (show) {
            it.style.animationDelay = (visIdx++ * 110) + "ms";
          }
        });
        deckUpdaters.forEach((fn) => fn(true));
      });
    });

    // 3b. Concept 1 mobile TOC category tabs (desktop shows full monograph)
    const etocTabs = Array.from(app.querySelectorAll("[data-etoc-tab]"));
    const etocPanels = Array.from(app.querySelectorAll("[data-etoc-panel]"));
    etocTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.etocTab;
        etocTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        tab.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        etocPanels.forEach((p) => {
          const active = p.dataset.etocPanel === cat;
          p.classList.toggle("is-active", active);
          if (active) {
            const deck = p.querySelector("[data-hd-deck]");
            if (deck) deck.scrollLeft = 0;
          }
        });
        deckUpdaters.forEach((fn) => fn(false));
      });
    });

    // 4. FAQ expand with unhurried blur-glide stagger
    const moreBtn = app.querySelector("[data-hd-more]");
    const rest = app.querySelector(".hd-rest");
    if (moreBtn && rest) {
      moreBtn.addEventListener("click", () => {
        rest.hidden = false;
        Array.from(rest.children).forEach((el, idx) => {
          el.style.animation = `hdEnter 1100ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 105}ms backwards`;
        });
        moreBtn.remove();
      });
    }

    // 5. Dreamy interruptible Web Animations API accordion (3x smoother + blur-fade)
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      app.addEventListener("click", (e) => {
        const sum = e.target.closest("details > summary");
        if (!sum) return;
        const det = sum.parentElement;
        if (!det || typeof det.animate !== "function") return;
        e.preventDefault();
        if (det._hdAnim) { det._hdAnim.cancel(); det._hdAnim = null; }
        if (det._hdBodyAnim) { det._hdBodyAnim.cancel(); det._hdBodyAnim = null; }
        const body = sum.nextElementSibling;
        const isClosing = det.open && !det._hdClosing;
        if (isClosing) {
          det._hdClosing = true;
          det.classList.add("hd-animating");
          const startH = det.offsetHeight;
          const endH = sum.offsetHeight;
          if (body) {
            det._hdBodyAnim = body.animate(
              [
                { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
                { opacity: 0, filter: "blur(6px)", transform: "translateY(-8px)" },
              ],
              { duration: 540, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
            );
          }
          const anim = det.animate(
            [{ height: startH + "px" }, { height: endH + "px" }],
            { duration: 720, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
          );
          det._hdAnim = anim;
          anim.onfinish = () => {
            det.open = false;
            det._hdClosing = false;
            det.classList.remove("hd-animating");
            det.style.height = "";
            if (det._hdBodyAnim) { det._hdBodyAnim.cancel(); det._hdBodyAnim = null; }
            det._hdAnim = null;
          };
        } else {
          det._hdClosing = false;
          det.classList.add("hd-animating");
          const startH = det.open ? det.offsetHeight : sum.offsetHeight;
          det.open = true;
          const endH = det.offsetHeight;
          if (body) {
            det._hdBodyAnim = body.animate(
              [
                { opacity: 0, filter: "blur(8px)", transform: "translateY(-10px)" },
                { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
              ],
              { duration: 880, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
            );
          }
          const anim = det.animate(
            [{ height: startH + "px" }, { height: endH + "px" }],
            { duration: 920, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
          );
          det._hdAnim = anim;
          anim.onfinish = () => {
            det.classList.remove("hd-animating");
            det.style.height = "";
            det._hdAnim = null;
          };
        }
      });
    }

    // 6. Scroll progress ribbon + silky lerped parallax across all 4 designs
    if (!reduced) {
      let bar = document.querySelector(".hd-progress");
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "hd-progress";
        bar.setAttribute("aria-hidden", "true");
        document.body.appendChild(bar);
      }
      let progTarget = 0;
      let progCur = 0;
      let carTargetY = 0;
      let carCurY = 0;
      let detailTargetY = 0;
      let detailCurY = 0;
      let rafScroll = 0;
      const isDesktop = () => window.matchMedia && window.matchMedia("(min-width: 761px)").matches;
      const carImg = design === "bili" ? app.querySelector(".a-hero-media img") : null;
      const detailImg = design === "bili" ? app.querySelector(".a-photo-stage") : null;

      const tickScroll = () => {
        progCur += (progTarget - progCur) * 0.085;
        bar.style.transform = `scaleX(${Math.max(0, Math.min(1, progCur)).toFixed(4)})`;
        let keep = Math.abs(progTarget - progCur) > 0.0008;

        if (carImg && isDesktop()) {
          carCurY += (carTargetY - carCurY) * 0.065;
          carImg.style.transform = `translate3d(0, ${carCurY.toFixed(2)}px, 0) scale(1.04)`;
          if (Math.abs(carTargetY - carCurY) > 0.15) keep = true;
        }
        if (detailImg && isDesktop()) {
          detailCurY += (detailTargetY - detailCurY) * 0.065;
          detailImg.style.transform = `translate3d(0, ${detailCurY.toFixed(2)}px, 0) scale(1.06)`;
          if (Math.abs(detailTargetY - detailCurY) > 0.15) keep = true;
        }
        rafScroll = keep ? requestAnimationFrame(tickScroll) : 0;
      };

      const onScroll = () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progTarget = Math.max(0, Math.min(1, (window.scrollY || 0) / docH));
        if (carImg && isDesktop()) {
          carTargetY = Math.min(window.scrollY || 0, 760) * 0.16;
        }
        if (detailImg && isDesktop()) {
          const rect = detailImg.parentElement.getBoundingClientRect();
          const rel = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
          detailTargetY = Math.max(-24, Math.min(24, rel * -22));
        }
        if (!rafScroll) rafScroll = requestAnimationFrame(tickScroll);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // 7. Ultra-smooth Cursor Spotlight + Subtle 3D Magnetic Card Tilt (desktop fine pointer)
    if (!reduced && window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const TILT_SEL = ".s-tile, .s-dcard, .s-tcard, .s-role-hero-card, .r-tile, .r-dir-card, .r-step, .a-tile, .a-chap-card";
      let activeCard = null;
      let tx = 0, ty = 0, cx = 0, cy = 0, tiltRaf = 0;

      const tickTilt = () => {
        if (!activeCard) { tiltRaf = 0; return; }
        cx += (tx - cx) * 0.09;
        cy += (ty - cy) * 0.09;
        activeCard.style.transform = `perspective(900px) rotateX(${cy.toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg) translate3d(0, -3px, 0)`;
        if (Math.abs(tx - cx) > 0.03 || Math.abs(ty - cy) > 0.03) {
          tiltRaf = requestAnimationFrame(tickTilt);
        } else {
          tiltRaf = 0;
        }
      };

      const releaseCard = (el) => {
        if (!el) return;
        if (el._hdTiltTimer) clearTimeout(el._hdTiltTimer);
        el.style.transition = "transform 950ms cubic-bezier(0.16, 1, 0.3, 1), background-color 760ms cubic-bezier(0.16, 1, 0.3, 1)";
        el.style.transform = "";
        el._hdTiltTimer = setTimeout(() => {
          if (el !== activeCard) {
            el.style.transition = "";
            el.classList.remove("hd-tilt");
          }
          el._hdTiltTimer = 0;
        }, 980);
      };

      app.addEventListener("pointermove", (e) => {
        const spot = e.target.closest(".s-spot, .r-tile, .r-dir-card, .r-step");
        if (spot) {
          const r = spot.getBoundingClientRect();
          spot.style.setProperty("--mx", (e.clientX - r.left) + "px");
          spot.style.setProperty("--my", (e.clientY - r.top) + "px");
        }
        const hit = e.target.closest(TILT_SEL);
        const card = hit && hit.dataset.hdReveal !== "wait" ? hit : null;
        if (card !== activeCard) {
          if (activeCard) releaseCard(activeCard);
          activeCard = card;
          cx = 0; cy = 0;
          if (activeCard) {
            if (activeCard._hdTiltTimer) {
              clearTimeout(activeCard._hdTiltTimer);
              activeCard._hdTiltTimer = 0;
            }
            activeCard.classList.add("hd-tilt");
            activeCard.style.transition = "background-color 760ms cubic-bezier(0.16, 1, 0.3, 1)";
          }
        }
        if (activeCard) {
          const r = activeCard.getBoundingClientRect();
          const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
          const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
          tx = px * 4.2;
          ty = -py * 4.2;
          if (!tiltRaf) tiltRaf = requestAnimationFrame(tickTilt);
        }
      });

      app.addEventListener("pointerleave", () => {
        if (activeCard) {
          const prev = activeCard;
          activeCard = null;
          releaseCard(prev);
        }
      });
    }

    // 8. Sliding pills, mobile swipe-deck pagination dots & scrollability hints
    const syncSliders = () => app.querySelectorAll("[data-slider-track]").forEach(updateSlider);
    requestAnimationFrame(syncSliders);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncSliders);
    window.addEventListener("resize", syncSliders, { passive: true });

    // Mobile horizontal snap decks with live pill dots (visible <= 760px only)
    const DECK_SEL = ".e-chapters, .e-toc-links, .r-steps, .r-dir-cards, .a-tiles-4, .a-chap-grid, .s-staircase, .s-dir-bento";
    app.querySelectorAll(DECK_SEL).forEach((deck) => {
      const dotsNav = document.createElement("nav");
      dotsNav.className = "hd-dots";
      dotsNav.setAttribute("aria-label", "Навигация по карточкам");
      deck.insertAdjacentElement("afterend", dotsNav);

      let visSlides = [];
      let dotBtns = [];
      let activeIdx = 0;
      let scrollRaf = 0;

      const setActive = (idx) => {
        if (idx === activeIdx && dotBtns[idx] && dotBtns[idx].getAttribute("aria-current") === "true") return;
        activeIdx = idx;
        dotBtns.forEach((b, i) => {
          if (i === idx) b.setAttribute("aria-current", "true");
          else b.removeAttribute("aria-current");
        });
      };

      const syncFromScroll = () => {
        scrollRaf = 0;
        if (!visSlides.length) return;
        const left = deck.scrollLeft + 24;
        let best = 0;
        let bestDist = Infinity;
        visSlides.forEach((sl, i) => {
          const d = Math.abs(sl.offsetLeft - left);
          if (d < bestDist) { bestDist = d; best = i; }
        });
        setActive(best);
      };

      const rebuild = (resetScroll) => {
        visSlides = Array.from(deck.children).filter((el) => !el.hidden);
        if (resetScroll) deck.scrollLeft = 0;
        activeIdx = 0;
        dotsNav.innerHTML = "";
        dotBtns = [];
        if (visSlides.length < 2) {
          dotsNav.hidden = true;
          return;
        }
        dotsNav.hidden = false;
        visSlides.forEach((sl, i) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hd-dot";
          btn.setAttribute("aria-label", `Карточка ${i + 1} из ${visSlides.length}`);
          if (i === 0) btn.setAttribute("aria-current", "true");
          btn.addEventListener("click", () => {
            setActive(i);
            const pad = parseFloat(getComputedStyle(deck).paddingLeft) || 16;
            deck.scrollTo({ left: Math.max(0, sl.offsetLeft - pad), behavior: reduced ? "auto" : "smooth" });
          });
          dotsNav.appendChild(btn);
          dotBtns.push(btn);
        });
      };

      deck.addEventListener("scroll", () => {
        if (!scrollRaf) scrollRaf = requestAnimationFrame(syncFromScroll);
      }, { passive: true });

      rebuild(false);
      deckUpdaters.push(rebuild);
    });

    // Scrollability fade hints fallback for horizontal tab rails (when scroll() timeline unsupported)
    if (typeof IntersectionObserver !== "undefined" && (!window.CSS || !CSS.supports("animation-timeline", "scroll()"))) {
      app.querySelectorAll(".e-role-rail, .e-toc-tabs, .r-pill-track, .a-tabs, .s-pill-track, .s-dir-nav").forEach((rail) => {
        const items = Array.from(rail.querySelectorAll('[role="tab"]'));
        if (items.length < 2) return;
        const first = items[0];
        const last = items[items.length - 1];
        const obs = new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            if (en.target === first) rail.classList.toggle("hd-more-start", en.intersectionRatio < 0.98);
            if (en.target === last) rail.classList.toggle("hd-more-end", en.intersectionRatio < 0.98);
          });
        }, { root: rail, threshold: 0.98, rootMargin: "1px" });
        obs.observe(first);
        obs.observe(last);
      });
    }

    if (!reduced && typeof IntersectionObserver !== "undefined") {
      const vh = window.innerHeight || 800;
      const mobileDeck = window.matchMedia && window.matchMedia("(max-width: 760px)").matches;
      const revealSel = [
        // Concept 1 (Graphite)
        ".e-sec-head", ".e-role-split", ".e-sticky",
        mobileDeck ? ".e-chapters" : ".e-chapter",
        ".e-toc-tabs", ".e-toc-group", ".e-cross-cell", ".e-trust-side", ".e-faq", ".e-end",
        // Concept 2 (Luminous)
        ".r-sec-head", ".r-role-box",
        mobileDeck ? ".r-steps" : ".r-step",
        ".r-dir-shell", ".r-trust-band", ".r-trust-item", ".r-orgs", ".r-manifest", ".r-faq", ".r-cta",
        // Concept 3 (Bili)
        ".a-sec-head", ".a-tabs", ".a-role-banner", ".a-tiles-4",
        ".a-step-cards", ".a-photo", ".a-chap",
        ".a-trust-head", ".a-trust-pillar", ".a-orgs", ".a-manifest", ".a-faq-cols", ".a-cta-band",
        // Concept 4 (Aurora)
        ".s-sec-head",
        mobileDeck ? ".s-staircase" : ".s-tcard",
        ".s-dir-layout", ".s-trust-shield", ".s-trust-item", ".s-faq", ".s-cta",
      ].join(", ");

      const targets = Array.from(app.querySelectorAll(revealSel));
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.dataset.hdReveal = "in";
          setTimeout(() => { en.target.style.transitionDelay = ""; }, 2300);
          io.unobserve(en.target);
        });
      }, { rootMargin: "0px 0px -2% 0px", threshold: 0.02 });

      targets.forEach((el) => {
        if (el.hidden) return;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && rect.width === 0) return;
        if (rect.top > vh * 0.86) {
          const sibIdx = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
          el.dataset.hdReveal = "wait";
          el.style.transitionDelay = ((Math.max(0, sibIdx) % 4) * 135) + "ms";
          io.observe(el);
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
