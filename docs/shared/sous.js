/* =========================================================
   СОУС · общий скрипт прототипов
   Подключение на странице:
     <script src="../shared/pages.js"></script>
     <script src="../shared/sous.js"></script>
     <script> ...данные и виды страницы...; const PAGE = {...}; start(); </script>

   Страница описывает объект PAGE:
     section       путь раздела из pages.js, например "/vacancies" (подсветка в меню)
     currentPath() путь текущего экрана для панели страниц, например "/vacancies/:id"
     render()      рисует содержимое #app
     actions       { "имя-действия": (el, e, id) => {} } для кнопок с data-act
     onDD(key, v, el)    выбор в кастомном списке; вернуть true, если обработано
     onRoute()           вызывается при смене #адреса перед перерисовкой
     authText(kind, id)  [заголовок, подзаголовок] окна входа для действия
     loginRole(pending)  роль после входа ("worker", "employer"...)
     afterLogin(pending) продолжить действие после входа
     roleHints           { роль: "подпись в панели ролей" }
   ========================================================= */

/* Экраны, которые ещё не готовы: клик показывает подсказку, а не уводит на другой сайт */
const STAND = "#!";

const ROLES = {
  guest:    { label: "Гость",        name: "",                  initials: "" },
  worker:   { label: "Специалист",   name: "Михаил Соколов",    initials: "МС" },
  employer: { label: "Руководитель", name: "Shine&Go",          initials: "SG" },
  client:   { label: "Автовладелец", name: "Иван Михайлов",     initials: "ИМ" },
  supplier: { label: "Поставщик",    name: "Koch Chemie",       initials: "KC" },
  partner:  { label: "Партнёр",      name: "Детейлинг Партнёр", initials: "ДП" },
};

/* Шапка: 5 групп (Работа, Автовладельцам, Закупки, Сервисы, Сообщество) + СОУС Карты */
const NAV_ICONS = {
  "/vacancies": "briefcase",
  "/specialists": "user",
  "/gigs": "zap",
  "/supply-requests": "pages",
  "/suppliers": "apps",
  "/purchases/new": "plus",
  "/suppliers?tab=suppliers": "cart",
  "/orders": "edit",
  "/orders?from=work": "edit",
  "/orders#/new": "edit",
  "/promos": "star",
  "/companies": "car",
  "/sous-map": "pin",
  "/calculator": "sliders",
  "/analytics": "info",
  "/feed": "pages",
  "/chats": "message",
  "/blacklist": "warning",
  "/training": "school",
  "/events": "calendar",
};
const navIcon = (path) => NAV_ICONS[path] ? icon(NAV_ICONS[path]) : "";
const NAV = [
  ["Работа", [
    ["/vacancies", "Вакансии и работа"],
    ["/specialists", "Специалисты и резюме"],
    ["/gigs", "Подработки и подмены"],
    ["/orders?from=work", "Заявки автовладельцев"],
  ]],
  ["Автовладельцам", [
    ["/orders", "Заявки на услуги"],
    ["/promos", "Акции и скидки"],
    ["/companies", "Точки обслуживания"],
  ]],
  ["Закупки и поставщики", [
    ["/supply-requests", "Заявки на закупку", "Запросы исполнителей на товары"],
    ["/suppliers", "Коллективные закупки", "Предложения от поставщиков"],
    ["/suppliers?tab=suppliers", "Каталог поставщиков", "Прайсы и дистрибьюторы"],
  ]],
  ["Сервисы", [
    ["/calculator", "Калькулятор расхода химии"],
    ["/analytics", "Аналитика для бизнеса", "Прогнозирование спроса и доходов по локации"],
  ]],
  ["Сообщество и общение", [
    ["/feed", "Лента новостей"],
    ["/chats", "Чаты и общение"],
    ["/blacklist", "Чёрные списки"],
    ["/training", "Учебный центр"],
    ["/events", "Мероприятия и события"],
  ]],
];

const SOUS_CONTACTS = {
  phone: "+7 (800) 555-35-35",
  tel: "tel:+78005553535",
  email: "support@sous.pro",
  partnersEmail: "partners@sous.pro",
  telegram: "https://t.me/sous_support",
  telegramLabel: "@sous_support",
};

const CREATE_ACCESS = {
  "/vacancies#/new": ["guest", "employer"],
  "/gigs#/new": ["guest", "employer"],
  "/resume/new": ["guest", "worker"],
  "/orders#/new": ["guest", "client"],
  "/supply-requests#/new": ["guest", "client", "employer"],
  "/purchases/new": ["guest", "supplier"],
  "/promos#/new": ["guest", "employer", "partner"],
};
function canCreateAt(path, role = state.role) {
  const norm = String(path || "").replace(/\/+$/, "");
  const allowed = CREATE_ACCESS[norm] || CREATE_ACCESS[norm.split("#")[0]];
  return !allowed || allowed.includes(role);
}
const DEMO_CONTACTS = [
  { id: "worker-001", name: "Михаил Соколов", phone: "+7 999 521-22-51", role: "Специалист, Москва", href: "/specialists/worker-001" },
  { id: "worker-002", name: "Александр Волков", phone: "+7 916 440-18-09", role: "Оклейщик PPF, Москва", href: "/specialists/worker-002" },
  { id: "worker-004", name: "Руслан Галиев", phone: "+7 905 312-44-70", role: "Специалист по керамике, Казань", href: "/specialists/worker-004" },
  { id: "company-001", name: "Shine&Go", phone: "+7 843 210-14-25", role: "Детейлинг-центр, Казань", href: "/companies/company-001" },
  { id: "company-002", name: "CleanLab", phone: "+7 495 780-11-34", role: "Сеть автомоек, Москва", href: "/companies/company-002" },
  { id: "client-001", name: "Иван Михайлов", phone: "+7 900 000-01-02", role: "Автовладелец", href: "/orders/order-001" },
  { id: "sup-001", name: "Koch Chemie Россия", phone: "+7 495 770-20-30", role: "Поставщик автохимии", href: "/suppliers/sup-001" },
];
function searchDemoContacts(query) {
  const clean = String(query || "").trim().toLowerCase();
  const normPhone = (v) => String(v || "").replace(/\D/g, "").replace(/^8(?=\d{10}$)/, "7");
  const qPhone = normPhone(clean);
  const phoneLike = clean && /^[+\d\s()-]+$/.test(clean) && qPhone.length >= 2;
  return DEMO_CONTACTS.filter((c) => {
    if (!clean) return true;
    if (c.name.toLowerCase().includes(clean) || c.role.toLowerCase().includes(clean)) return true;
    if (phoneLike && c.phone && normPhone(c.phone).includes(qPhone)) return true;
    return false;
  });
}

const CITIES = [
  "Все города",
  "Москва", "Санкт-Петербург", "Казань", "Екатеринбург",
  "Новосибирск", "Нижний Новгород", "Челябинск", "Красноярск", "Самара",
  "Уфа", "Ростов-на-Дону", "Омск", "Краснодар", "Воронеж", "Пермь",
  "Волгоград", "Саратов", "Тюмень", "Тольятти", "Барнаул", "Ижевск",
  "Махачкала", "Хабаровск", "Ульяновск", "Иркутск", "Владивосток",
  "Ярославль", "Ставрополь", "Севастополь", "Набережные Челны", "Томск",
  "Балашиха", "Кемерово", "Оренбург", "Новокузнецк", "Рязань",
  "Астрахань", "Пенза", "Киров", "Липецк", "Чебоксары", "Калининград",
  "Тула", "Сочи", "Курск", "Улан-Удэ", "Тверь", "Магнитогорск", "Сургут",
  "Брянск", "Иваново", "Якутск", "Владимир", "Белгород", "Нижний Тагил",
  "Калуга", "Чита", "Грозный", "Волжский", "Смоленск", "Мурманск",
  "Архангельск", "Череповец", "Саранск", "Вологда", "Орёл", "Тамбов",
  "Петрозаводск", "Нижневартовск", "Новороссийск"
];

/* ---------- Состояние (страница дополняет его через Object.assign) ---------- */
function read(k, d) {
  try { return localStorage.getItem(k) || d; } catch {}
  try { return (window.parent.__SOUS_STORE__ && window.parent.__SOUS_STORE__[k]) || d; } catch { return d; }
}
function write(k, v) {
  try { localStorage.setItem(k, v); return; } catch {}
  try { window.parent.__SOUS_STORE__ = window.parent.__SOUS_STORE__ || {}; window.parent.__SOUS_STORE__[k] = v; } catch {}
}
const TEAM_ROLE_PERMS = {
  "Администратор": ["Заявки", "Вакансии", "Сканер QR", "Закупки"],
  "Старший мастер": ["Отклики", "Смены", "Портфолио"],
  "Мастер": ["Смены", "Сканер QR"],
  "Специалист автомойки": ["Смены", "Сканер QR"],
};

function normalizeRuPhone(raw) {
  const s = String(raw || "").trim();
  if (!s || /[a-zа-яё]/i.test(s)) return "";
  let d = s.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("8")) d = "7" + d.slice(1);
  else if (d.length === 10 && d.startsWith("9")) d = "7" + d;
  return /^7\d{10}$/.test(d) ? d : "";
}
function isValidRuPhone(raw) {
  return Boolean(normalizeRuPhone(raw));
}
function formatRuPhone(raw) {
  const d = normalizeRuPhone(raw);
  if (!d) return String(raw || "").trim();
  return `+7 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9, 11)}`;
}

const SousStore = (() => {
  const KEY = "sous-store-v2";
  const DEMO_IDS = {
    worker: { acc: "acc-worker-1", prof: "prof-worker-1", org: null },
    employer: { acc: "acc-employer-1", prof: "prof-employer-1", org: "org-employer-1" },
    client: { acc: "acc-client-1", prof: "prof-client-1", org: null },
    supplier: { acc: "acc-supplier-1", prof: "prof-supplier-1", org: "org-supplier-1" },
    partner: { acc: "acc-partner-1", prof: "prof-partner-1", org: "org-partner-1" },
  };
  const safeParse = (raw, fallback) => {
    try {
      const v = JSON.parse(raw || "null");
      return v && typeof v === "object" ? v : fallback;
    } catch { return fallback; }
  };
  function seed() {
    const accounts = {
      "acc-worker-1": { id: "acc-worker-1", loginPhone: "+7 (916) 555-01-01", loginPhoneNorm: "79165550101", loginPhoneStatus: "verified", activeSessions: [{ id: "sess-cur", label: "Этот браузер, активна сейчас", current: true }] },
      "acc-employer-1": { id: "acc-employer-1", loginPhone: "+7 (843) 210-14-25", loginPhoneNorm: "78432101425", loginPhoneStatus: "verified", activeSessions: [{ id: "sess-cur", label: "Этот браузер, активна сейчас", current: true }] },
      "acc-client-1": { id: "acc-client-1", loginPhone: "+7 (925) 555-02-02", loginPhoneNorm: "79255550202", loginPhoneStatus: "verified", activeSessions: [{ id: "sess-cur", label: "Этот браузер, активна сейчас", current: true }] },
      "acc-supplier-1": { id: "acc-supplier-1", loginPhone: "+7 (495) 555-03-03", loginPhoneNorm: "74955550303", loginPhoneStatus: "verified", activeSessions: [{ id: "sess-cur", label: "Этот браузер, активна сейчас", current: true }] },
      "acc-partner-1": { id: "acc-partner-1", loginPhone: "+7 (495) 555-04-04", loginPhoneNorm: "74955550404", loginPhoneStatus: "verified", activeSessions: [{ id: "sess-cur", label: "Этот браузер, активна сейчас", current: true }] },
    };
    const organizations = {
      "org-employer-1": {
        id: "org-employer-1", ownerProfileId: "prof-employer-1", role: "employer", publicId: "company-001",
        name: "Shine&Go", city: "Казань", contactPhone: "+7 (843) 210-14-25", email: "hr@shinego.ru",
        bio: "Детейлинг-центр полного цикла в Казани: PPF, керамика, полировка и химчистка.",
        avatar: "", avatarRemoved: false, verifiedStatus: "verified",
        branches: [
          { id: "br1", name: "Центральный", city: "Казань", address: "ул. Пушкина, 24", phone: "+7 (843) 210-14-25", status: "Активен" },
          { id: "br2", name: "Северный", city: "Казань", address: "пр. Ямашева, 71", phone: "+7 (843) 210-14-26", status: "Активен" },
        ],
        works: [
          { id: "wk1", title: "Porsche 911: оклейка PPF + керамика", service: "Оклейка плёнкой", note: "Полная защита кузова, 3 дня работы", img: "works/w1.jpg" },
          { id: "wk2", title: "BMW X5: глубокая химчистка кожи", service: "Химчистка", note: "Восстановление матовости и пропитка салона", img: "works/w2.jpg" },
        ],
        members: [
          { id: "tm1", name: "Анна Морозова", phone: "+7 (999) 412-10-88", phoneNorm: "79994121088", role: "Администратор", branch: "Центральный", perms: [...TEAM_ROLE_PERMS["Администратор"]], status: "active" },
          { id: "tm2", name: "Сергей Крылов", phone: "+7 (916) 705-33-19", phoneNorm: "79167053319", role: "Старший мастер", branch: "Северный", perms: [...TEAM_ROLE_PERMS["Старший мастер"]], status: "active" },
        ],
      },
      "org-supplier-1": {
        id: "org-supplier-1", ownerProfileId: "prof-supplier-1", role: "supplier", publicId: "sup-001",
        name: "Koch Chemie Россия", city: "Москва", contactPhone: "+7 (495) 555-03-03", email: "b2b@kochchemie.ru",
        bio: "Официальный дистрибьютор профессиональной автохимии и составов для студий.",
        avatar: "", avatarRemoved: false, verifiedStatus: "verified",
        branches: [
          { id: "br-sup-1", name: "Основной склад", city: "Москва", address: "ул. Складочная, 6", phone: "+7 (495) 555-03-03", status: "Активен" },
        ],
        works: [],
        members: [],
      },
      "org-partner-1": {
        id: "org-partner-1", ownerProfileId: "prof-partner-1", role: "partner", publicId: "partner-001",
        name: "Детейлинг Партнёр", city: "Москва", contactPhone: "+7 (495) 555-04-04", email: "promo@partner.ru",
        bio: "Партнёрские акции, кросс-промо и скидки по QR-коду для автовладельцев.",
        avatar: "", avatarRemoved: false, verifiedStatus: "verified",
        branches: [
          { id: "br-par-1", name: "Точка на Тверской", city: "Москва", address: "ул. Тверская, 18", phone: "+7 (495) 555-04-04", status: "Активен" },
        ],
        works: [],
        members: [],
      },
    };
    const profiles = {
      "prof-worker-1": {
        id: "prof-worker-1", accountId: "acc-worker-1", role: "worker", organizationId: null, publicId: "worker-001", publicHidden: false, isDemo: true,
        name: "Михаил Соколов", city: "Москва", contactPhone: "+7 (916) 555-01-01", email: "m.sokolov@sous.pro",
        bio: "Опыт работы в детейлинге и автосервисе, аккуратный подход к материалам и срокам.",
        avatar: "avatars/p4.jpg", avatarRemoved: false, verifiedStatus: "verified",
        tariff: "Профессиональный", autoPay: true, phoneVisibility: "after_confirm",
        privacy: { online: true, messages: true }, prefs: {}, blocked: [], doneTasks: [], pausedIds: [],
      },
      "prof-employer-1": {
        id: "prof-employer-1", accountId: "acc-employer-1", role: "employer", organizationId: "org-employer-1", publicId: "company-001", publicHidden: false, isDemo: true,
        name: "Shine&Go", city: "Казань", contactPhone: "+7 (843) 210-14-25", email: "hr@shinego.ru",
        bio: "Детейлинг-центр полного цикла в Казани: PPF, керамика, полировка и химчистка.",
        avatar: "", avatarRemoved: false, verifiedStatus: "verified",
        tariff: "Профессиональный", autoPay: true, phoneVisibility: "all",
        privacy: { online: true, messages: true }, prefs: {}, blocked: [], doneTasks: [], pausedIds: [],
      },
      "prof-client-1": {
        id: "prof-client-1", accountId: "acc-client-1", role: "client", organizationId: null, publicId: "client-001", publicHidden: true, isDemo: true,
        name: "Иван Михайлов", city: "Москва", contactPhone: "+7 (925) 555-02-02", email: "ivan@sous.pro",
        bio: "", avatar: "avatars/p1.jpg", avatarRemoved: false, verifiedStatus: "none",
        tariff: "Базовый", autoPay: false, phoneVisibility: "after_confirm",
        privacy: { online: true, messages: true }, prefs: {}, blocked: [], doneTasks: [], pausedIds: [],
      },
      "prof-supplier-1": {
        id: "prof-supplier-1", accountId: "acc-supplier-1", role: "supplier", organizationId: "org-supplier-1", publicId: "sup-001", publicHidden: false, isDemo: true,
        name: "Koch Chemie Россия", city: "Москва", contactPhone: "+7 (495) 555-03-03", email: "b2b@kochchemie.ru",
        bio: "Официальный дистрибьютор профессиональной автохимии и составов для студий.",
        avatar: "", avatarRemoved: false, verifiedStatus: "verified",
        tariff: "Профессиональный", autoPay: true, phoneVisibility: "all",
        privacy: { online: true, messages: true }, prefs: {}, blocked: [], doneTasks: [], pausedIds: [],
      },
      "prof-partner-1": {
        id: "prof-partner-1", accountId: "acc-partner-1", role: "partner", organizationId: "org-partner-1", publicId: "partner-001", publicHidden: false, isDemo: true,
        name: "Детейлинг Партнёр", city: "Москва", contactPhone: "+7 (495) 555-04-04", email: "promo@partner.ru",
        bio: "Партнёрские акции, кросс-промо и скидки по QR-коду для автовладельцев.",
        avatar: "", avatarRemoved: false, verifiedStatus: "verified",
        tariff: "Профессиональный", autoPay: true, phoneVisibility: "all",
        privacy: { online: true, messages: true }, prefs: {}, blocked: [], doneTasks: [], pausedIds: [],
      },
    };
    return {
      version: 2,
      migrated: true,
      accounts,
      profiles,
      organizations,
      session: { accountId: null, profileId: null, organizationId: null, membershipId: null, role: "guest", isEmployee: false, isModerator: false },
    };
  }
  function migrate(store) {
    const legacyAcc = safeParse(read("sous-demo-account", ""), null);
    if (legacyAcc && legacyAcc.role && DEMO_IDS[legacyAcc.role]) {
      const ids = DEMO_IDS[legacyAcc.role];
      const p = store.profiles[ids.prof];
      if (p) {
        const cleanPhone = isValidRuPhone(legacyAcc.phone) ? formatRuPhone(legacyAcc.phone) : p.contactPhone;
        Object.assign(p, {
          ...legacyAcc,
          id: p.id,
          accountId: p.accountId,
          role: p.role,
          organizationId: p.organizationId,
          name: String(legacyAcc.name || p.name).trim() || p.name,
          city: String(legacyAcc.city || p.city).trim() || p.city,
          contactPhone: cleanPhone,
        });
        if (ids.org && store.organizations[ids.org]) {
          store.organizations[ids.org].name = p.name;
          store.organizations[ids.org].city = p.city;
          store.organizations[ids.org].contactPhone = p.contactPhone;
          store.organizations[ids.org].bio = p.bio;
        }
      }
    }
    for (const [role, ids] of Object.entries(DEMO_IDS)) {
      const p = store.profiles[ids.prof];
      if (!p) continue;
      const t = read(`sous-tariff-${role}`, "");
      if (t) p.tariff = t;
      const ap = read(`sous-autopay-${role}`, "");
      if (ap) p.autoPay = ap !== "0";
      const prefs = safeParse(read(`sous-role-prefs-${role}`, ""), null);
      if (prefs) p.prefs = { ...p.prefs, ...prefs };
      const priv = safeParse(read(`sous-privacy-${role}`, ""), null);
      if (priv) {
        p.privacy = { ...p.privacy, ...priv };
        if (typeof priv.phoneAfter === "boolean") p.phoneVisibility = priv.phoneAfter ? "after_confirm" : "all";
      }
      const blk = safeParse(read(`sous-blocked-${role}`, ""), null);
      if (Array.isArray(blk)) p.blocked = blk;
      if (ids.org && store.organizations[ids.org]) {
        const org = store.organizations[ids.org];
        const tm = safeParse(read(`sous-team-${role}`, ""), null);
        if (Array.isArray(tm)) org.members = tm.map((m) => ({ ...m, phoneNorm: normalizeRuPhone(m.phone), status: m.status || "active" }));
        const br = safeParse(read(`sous-branches-${role}`, ""), null);
        if (Array.isArray(br)) org.branches = br;
        const wk = safeParse(read(`sous-works-${role}`, ""), null);
        if (Array.isArray(wk)) org.works = wk;
      }
    }
    const legacyRole = read("sous-role", "guest");
    const legacyEmp = read("sous-employee-mode", "0") === "1";
    if (legacyRole !== "guest" && DEMO_IDS[legacyRole]) {
      const ids = DEMO_IDS[legacyRole];
      store.session = {
        accountId: ids.acc,
        profileId: ids.prof,
        organizationId: ids.org,
        membershipId: legacyEmp && ids.org ? (store.organizations[ids.org]?.members?.[0]?.id || null) : null,
        role: legacyRole,
        isEmployee: legacyEmp && Boolean(ids.org),
        isModerator: false,
      };
    }
    return store;
  }
  let cache = null;
  function load() {
    if (cache) return cache;
    const raw = safeParse(read(KEY, ""), null);
    if (raw && raw.version === 2 && raw.profiles && raw.accounts) {
      cache = raw;
      return cache;
    }
    cache = migrate(seed());
    write(KEY, JSON.stringify(cache));
    return cache;
  }
  function save() {
    if (!cache) return;
    write(KEY, JSON.stringify(cache));
    const s = cache.session || {};
    write("sous-role", s.role || "guest");
    write("sous-employee-mode", s.isEmployee ? "1" : "0");
    const prof = currentProfile();
    write("sous-sub", prof && prof.tariff !== "Базовый" ? "1" : "0");
  }
  function getSession() { return load().session; }
  function currentAccount() { const st = load(); return st.session.accountId ? st.accounts[st.session.accountId] || null : null; }
  function currentProfile() { const st = load(); return st.session.profileId ? st.profiles[st.session.profileId] || null : null; }
  function currentOrg() {
    const st = load();
    const orgId = st.session.organizationId || currentProfile()?.organizationId;
    return orgId ? st.organizations[orgId] || null : null;
  }
  function currentMembership() {
    const st = load();
    if (!st.session.isEmployee || !st.session.membershipId) return null;
    const org = currentOrg();
    return org?.members?.find((m) => m.id === st.session.membershipId) || null;
  }
  function switchDemoRole(role) {
    const st = load();
    if (role === "guest" || !DEMO_IDS[role]) {
      st.session = { accountId: null, profileId: null, organizationId: null, membershipId: null, role: "guest", isEmployee: false, isModerator: false };
      save();
      return;
    }
    const ids = DEMO_IDS[role];
    st.session = { accountId: ids.acc, profileId: ids.prof, organizationId: ids.org, membershipId: null, role, isEmployee: false, isModerator: st.session.isModerator || false };
    save();
  }
  function findProfilesByPhone(phone) {
    const norm = normalizeRuPhone(phone);
    if (!norm) return [];
    const st = load();
    return Object.values(st.profiles).filter((p) => {
      if (p.deleted) return false;
      const acc = st.accounts[p.accountId];
      return acc?.loginPhoneNorm === norm || normalizeRuPhone(p.contactPhone) === norm;
    });
  }
  function findMemberByPhone(phone) {
    const norm = normalizeRuPhone(phone);
    if (!norm) return null;
    const st = load();
    for (const org of Object.values(st.organizations)) {
      const mem = (org.members || []).find((m) => normalizeRuPhone(m.phoneNorm || m.phone) === norm && m.status !== "revoked");
      if (mem) return { org, member: mem };
    }
    return null;
  }
  function loginAsProfile(profileId) {
    const st = load();
    const p = st.profiles[profileId];
    if (!p || p.deleted) return false;
    st.session = { accountId: p.accountId, profileId: p.id, organizationId: p.organizationId || null, membershipId: null, role: p.role, isEmployee: false, isModerator: false };
    save();
    return true;
  }
  function loginAsEmployee(phone) {
    const hit = findMemberByPhone(phone);
    if (!hit) return null;
    const st = load();
    if (hit.member.status === "pending") hit.member.status = "active";
    const owner = st.profiles[hit.org.ownerProfileId];
    st.session = {
      accountId: owner?.accountId || null,
      profileId: owner?.id || null,
      organizationId: hit.org.id,
      membershipId: hit.member.id,
      role: hit.org.role || "employer",
      isEmployee: true,
      isModerator: false,
    };
    save();
    return hit;
  }
  function registerProfile({ role, name, city = "", phone, hasEgrul = false }) {
    const st = load();
    const norm = normalizeRuPhone(phone);
    const fmtPh = formatRuPhone(phone);
    const ts = Date.now();
    const existingAcc = Object.values(st.accounts).find((a) => a.loginPhoneNorm === norm);
    const accId = existingAcc ? existingAcc.id : `acc-${ts}`;
    if (!existingAcc) {
      st.accounts[accId] = { id: accId, loginPhone: fmtPh, loginPhoneNorm: norm, loginPhoneStatus: "verified", activeSessions: [{ id: "sess-cur", label: "Этот браузер, активна сейчас", current: true }] };
    }
    const profId = `prof-${ts}`;
    const isBiz = ["employer", "supplier", "partner"].includes(role);
    const orgId = isBiz ? `org-${ts}` : null;
    const verifiedStatus = isBiz ? (hasEgrul ? "pending" : "unverified") : "unverified";
    const cleanName = String(name || "").trim() || ROLES[role]?.name || "Пользователь";
    const cleanCity = String(city || "").trim() || "Москва";
    const pubPrefix = role === "worker" ? "worker" : role === "employer" ? "company" : role === "supplier" ? "sup" : role === "partner" ? "partner" : "client";
    const publicId = `${pubPrefix}-${ts}`;
    if (orgId) {
      st.organizations[orgId] = {
        id: orgId, ownerProfileId: profId, role, publicId,
        name: cleanName, city: cleanCity, contactPhone: fmtPh, email: "", bio: "",
        avatar: "", avatarRemoved: false, verifiedStatus,
        branches: [], works: [], members: [],
      };
    }
    st.profiles[profId] = {
      id: profId, accountId: accId, role, organizationId: orgId, publicId,
      publicHidden: role === "client", isDemo: false,
      name: cleanName, city: cleanCity, contactPhone: fmtPh, email: "", bio: "",
      avatar: "", avatarRemoved: role === "worker" || role === "client",
      verifiedStatus, tariff: "Базовый", autoPay: false, phoneVisibility: "after_confirm",
      privacy: { online: true, messages: true }, prefs: {}, blocked: [], doneTasks: [], pausedIds: [],
    };
    st.session = { accountId: accId, profileId: profId, organizationId: orgId, membershipId: null, role, isEmployee: false, isModerator: false };
    save();
    return st.profiles[profId];
  }
  function updateProfile(patch) {
    const p = currentProfile();
    if (!p) return null;
    Object.assign(p, patch);
    const org = currentOrg();
    if (org && !getSession().isEmployee) {
      if (patch.name !== undefined) org.name = patch.name;
      if (patch.city !== undefined) org.city = patch.city;
      if (patch.contactPhone !== undefined) org.contactPhone = patch.contactPhone;
      if (patch.email !== undefined) org.email = patch.email;
      if (patch.bio !== undefined) org.bio = patch.bio;
      if (patch.avatar !== undefined) org.avatar = patch.avatar;
      if (patch.avatarRemoved !== undefined) org.avatarRemoved = patch.avatarRemoved;
    }
    save();
    return p;
  }
  function logoutAccount() {
    const st = load();
    st.session = { accountId: null, profileId: null, organizationId: null, membershipId: null, role: "guest", isEmployee: false, isModerator: false };
    save();
  }
  function deleteActiveAccount() {
    const st = load();
    const p = currentProfile();
    if (p) { p.deleted = true; p.publicHidden = true; }
    const org = currentOrg();
    if (org && org.ownerProfileId === p?.id) org.publicHidden = true;
    logoutAccount();
  }
  function getProfileSub() {
    const p = currentProfile();
    const tariff = p ? (p.tariff || "Базовый") : "Базовый";
    return { tariff, active: tariff !== "Базовый", autoPay: Boolean(p?.autoPay) };
  }
  function setProfileTariff(tariff) {
    const p = currentProfile();
    if (p) {
      p.tariff = tariff;
      if (tariff === "Базовый") p.autoPay = false;
      save();
    }
  }
  function setProfileAutoPay(val) {
    const p = currentProfile();
    if (p) { p.autoPay = Boolean(val); save(); }
  }
  function toggleModerator(val) {
    const st = load();
    st.session.isModerator = typeof val === "boolean" ? val : !st.session.isModerator;
    save();
    return st.session.isModerator;
  }
  return {
    load, save, getSession, currentAccount, currentProfile, currentOrg, currentMembership,
    switchDemoRole, findProfilesByPhone, findMemberByPhone, loginAsProfile, loginAsEmployee,
    registerProfile, updateProfile, logoutAccount, deleteActiveAccount, getProfileSub,
    setProfileTariff, setProfileAutoPay, toggleModerator, DEMO_IDS,
  };
})();

const initialSession = SousStore.getSession();
const state = {
  role: initialSession.role || "guest",
  subActive: SousStore.getProfileSub().active,
  protoOpen: false,
  pagesOpen: false,
  pendingAction: null,
};

/* ---------- Утилиты ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (n) => (n == null || n === "" || Number.isNaN(Number(n))) ? "0" : Number(n).toLocaleString("ru-RU").replace(/\u00a0/g, "\u202f");
const salary = (a, b) => (!a && !b) ? "По договорённости" : b ? `${fmt(a)}–${fmt(b)}\u00a0₽` : `от ${fmt(a)}\u00a0₽`;
const ago = (d) => d === 0 ? "Сегодня" : d === 1 ? "Вчера" : d < 5 ? `${d} дня назад` : d < 7 ? `${d} дней назад` : d < 14 ? "Неделю назад" : "Две недели назад";
const initials = (s) => s.replace(/[«»"]/g, "").split(/[\s&]+/).filter(Boolean).map((p) => p[0]).join("").slice(0, 2).toUpperCase();
function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  return `${n} ${m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? few : many}`;
}
const countHtml = (n, one, few, many, emptyText = "На данный момент актуальных объявлений нет") => n
  ? `<p class="count"><b class="num">${n}</b> ${plural(n, one, few, many).split(" ").slice(1).join(" ")}</p>`
  : `<p class="count is-empty">${emptyText}</p>`;
function route() {
  const h = (window.parent !== window && window.__SOUS_HASH__) ? window.__SOUS_HASH__ : (location.hash || window.__SOUS_HASH__ || "");
  return h.replace(/^#!?/, "") || "/";
}

/* ---------- Иконки: Tabler Icons (tabler.io/icons, MIT), outline, сетка 24, обводка 2.6 (1.75 px при 16 px) ---------- */
const ICONS = {
  search: '<path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/><path d="M21 21l-6 -6"/>', // search
  share: '<path d="M6 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M18 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M8.7 10.7l6.6 -3.4"/><path d="M8.7 13.3l6.6 3.4"/>', // share
  link: '<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>', // link
  pin: '<path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0"/>', // map-pin
  clock: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 7v5l3 3"/>', // clock
  briefcase: '<path d="M3 9a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -9"/><path d="M8 7v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2"/><path d="M12 12l0 .01"/><path d="M3 13a20 20 0 0 0 18 0"/>', // briefcase
  briefcaseFilled: '<path fill="currentColor" stroke="none" d="M10 3a2 2 0 0 0-2 2v1H5a3 3 0 0 0-3 3v3.2a22 22 0 0 0 20 0V9a3 3 0 0 0-3-3h-3V5a2 2 0 0 0-2-2h-4Zm0 3h4V5h-4v1Zm12 7.8a23.8 23.8 0 0 1-9 1.98v.22a1 1 0 1 1-2 0v-.22a23.8 23.8 0 0 1-9-1.98V18a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-4.2Z"/>', // briefcase-filled
  bookmark: '<path d="M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v16l-6 -4l-6 4z"/>', // bookmark
  badge: '<path fill="currentColor" stroke="none" d="M12.01 2.011a3.2 3.2 0 0 1 2.113 .797l.154 .145l.698 .698a1.2 1.2 0 0 0 .71 .341l.135 .008h1a3.2 3.2 0 0 1 3.195 3.018l.005 .182v1c0 .27 .092 .533 .258 .743l.09 .1l.697 .698a3.2 3.2 0 0 1 .147 4.382l-.145 .154l-.698 .698a1.2 1.2 0 0 0 -.341 .71l-.008 .135v1a3.2 3.2 0 0 1 -3.018 3.195l-.182 .005h-1a1.2 1.2 0 0 0 -.743 .258l-.1 .09l-.698 .697a3.2 3.2 0 0 1 -4.382 .147l-.154 -.145l-.698 -.698a1.2 1.2 0 0 0 -.71 -.341l-.135 -.008h-1a3.2 3.2 0 0 1 -3.195 -3.018l-.005 -.182v-1a1.2 1.2 0 0 0 -.258 -.743l-.09 -.1l-.697 -.698a3.2 3.2 0 0 1 -.147 -4.382l.145 -.154l.698 -.698a1.2 1.2 0 0 0 .341 -.71l.008 -.135v-1l.005 -.182a3.2 3.2 0 0 1 3.013 -3.013l.182 -.005h1a1.2 1.2 0 0 0 .743 -.258l.1 -.09l.698 -.697a3.2 3.2 0 0 1 2.269 -.944zm3.697 7.282a1 1 0 0 0 -1.414 0l-3.293 3.292l-1.293 -1.292l-.094 -.083a1 1 0 0 0 -1.32 1.497l2 2l.094 .083a1 1 0 0 0 1.32 -.083l4 -4l.083 -.094a1 1 0 0 0 -.083 -1.32z"/>', // rosette-discount-check (filled)
  down: '<path d="M6 9l6 6l6 -6"/>', // chevron-down
  back: '<path d="M15 6l-6 6l6 6"/>', // chevron-left
  right: '<path d="M9 6l6 6l-6 6"/>', // chevron-right
  x: '<path d="M18 6l-12 12"/><path d="M6 6l12 12"/>', // x
  sliders: '<path d="M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M4 6l8 0"/><path d="M16 6l4 0"/><path d="M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M4 12l2 0"/><path d="M10 12l10 0"/><path d="M15 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M4 18l11 0"/><path d="M19 18l1 0"/>', // adjustments-horizontal
  plus: '<path d="M12 5l0 14"/><path d="M5 12l14 0"/>', // plus
  sun: '<path d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/><path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7"/>', // sun
  moon: '<path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008"/>', // moon
  bell: '<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/>', // bell
  message: '<path d="M8 9h8"/><path d="M8 13h6"/><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12"/>', // message
  menu: '<path d="M4 6l16 0"/><path d="M4 12l16 0"/><path d="M4 18l16 0"/>', // menu-2
  check: '<path d="M5 12l5 5l10 -10"/>', // check
  checks: '<path d="M7 12l5 5l10 -10"/><path d="M2 12l5 5m5 -5l5 -5"/>', // checks
  arrowUp: '<path d="M12 5l0 14"/><path d="M18 11l-6 -6"/><path d="M6 11l6 -6"/>', // arrow-up
  creditCard: '<path d="M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z"/><path d="M3 10l18 0"/><path d="M7 15l.01 0"/><path d="M11 15l2 0"/>', // credit-card
  buildingBank: '<path d="M3 21l18 0"/><path d="M3 10l18 0"/><path d="M5 6l7 -3l7 3"/><path d="M4 10l0 11"/><path d="M20 10l0 11"/><path d="M8 14l0 3"/><path d="M12 14l0 3"/><path d="M16 14l0 3"/>', // building-bank
  login: '<path d="M9 8v-2a2 2 0 0 1 2 -2h7a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-7a2 2 0 0 1 -2 -2v-2"/><path d="M3 12h13l-3 -3"/><path d="M13 15l3 -3"/>', // login-2
  dot: '<path fill="currentColor" stroke="none" d="M12 7a5 5 0 1 1 -4.995 5.217l-.005 -.217l.005 -.217a5 5 0 0 1 4.995 -4.783z"/>', // point (filled)
  info: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 9h.01"/><path d="M11 12h1v4h1"/>', // info-circle
  warning: '<path d="M12 9v4"/><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z"/><path d="M12 16h.01"/>', // alert-triangle
  flag: '<path d="M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1 -7 0a5 5 0 0 0 -7 0v-9"/><path d="M5 21v-7"/>', // flag
  send: '<path d="M12 5l0 14"/><path d="M18 11l-6 -6"/><path d="M6 11l6 -6"/>', // arrow-up (вместо самолётика)
  users: '<path d="M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0 -3 -3.85"/>', // users
  edit: '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>', // pencil
  zap: '<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11"/>', // bolt
  zapFilled: '<path fill="currentColor" stroke="none" d="M13 2a1 1 0 0 1 .993.883L14 3v6h5a1 1 0 0 1 .857 1.514l-.072.104-8 11A1 1 0 0 1 10 21v-6H5a1 1 0 0 1-.857-1.514l.072-.104 8-11A1 1 0 0 1 13 2Z"/>', // bolt-filled
  calendar: '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/>', // calendar
  star: '<path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245"/>', // star
  certificate: '<path d="M15 3v4a1 1 0 0 0 1 1h4"/><path d="M18 17v2a2 2 0 0 1 -2 2h-9a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v9"/><path d="M9 14l2 2l4 -4"/>', // file-check
  school: '<path d="M22 9l-10 -4l-10 4l10 4l10 -4v6"/><path d="M6 10.6v5.4a6 3 0 0 0 12 0v-5.4"/>', // school
  image: '<path d="M15 8h.01"/><path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12"/><path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5"/><path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3"/>', // photo
  phone: '<path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2"/>', // phone
  user: '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/>', // user
  minus: '<path d="M5 12l14 0"/>', // minus
  circle: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/>', // circle
  done: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/>', // circle-check
  trash: '<path d="M4 7l16 0"/><path d="M10 11l0 6"/><path d="M14 11l0 6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>', // trash
  upload: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 9l5 -5l5 5"/><path d="M12 4l0 12"/>', // upload
  camera: '<path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/>', // camera
  pages: '<path d="M15 3v4a1 1 0 0 0 1 1h4"/><path d="M18 17h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h4l5 5v7a2 2 0 0 1 -2 2"/><path d="M16 17v2a2 2 0 0 1 -2 2h-7a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h2"/>', // files
  receipt: '<path d="M5 21v-16a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v16l-3 -2l-2 2l-2 -2l-2 2l-2 -2l-3 2"/><path d="M9 7l6 0"/><path d="M9 11l6 0"/><path d="M13 15l2 0"/>', // receipt
  copy: '<path d="M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>', // copy
  refresh: '<path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>', // refresh
  download: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 11l5 5l5 -5"/><path d="M12 4l0 12"/>', // download
  eye: '<path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"/>', // eye
  eyeOff: '<path d="M10.585 10.587a2 2 0 0 0 2.829 2.828"/><path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87"/><path d="M3 3l18 18"/>', // eye-off
  dots: '<path d="M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/>', // dots
  apps: '<path d="M4 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M14 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M4 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M14 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/>', // layout-grid
  car: '<path d="M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5"/>', // car
  sparkles: '<path d="M12 3l1.8 4.2l4.2 1.8l-4.2 1.8l-1.8 4.2l-1.8 -4.2l-4.2 -1.8l4.2 -1.8z"/><path d="M19 15l.9 2.1l2.1 .9l-2.1 .9l-.9 2.1l-.9 -2.1l-2.1 -.9l2.1 -.9z"/>', // sparkles
  wrench: '<path d="M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5"/>', // wrench
  flame: '<path d="M12 12c2 -2.96 0 -7 -1 -8c0 3.038 -1.773 4.741 -3 6c-1.226 1.26 -2 3.24 -2 5a6 6 0 1 0 12 0c0 -1.532 -1.056 -3.94 -2 -5c-1.786 3 -2.791 3 -4 2"/>', // flame
  droplet: '<path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546"/>', // droplet
  shield: '<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"/>', // shield
  cart: '<path d="M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M17 17h-11v-14h-2"/><path d="M6 5l14 1l-1 7h-13"/>', // shopping-cart
  qr: '<path d="M4 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M7 17l0 .01"/><path d="M14 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M7 7l0 .01"/><path d="M4 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M17 7l0 .01"/><path d="M14 14l3 0"/><path d="M20 14l0 .01"/><path d="M14 14l0 3"/><path d="M14 20l3 0"/><path d="M17 17l3 0"/><path d="M20 17l0 3"/>', // qrcode
  chart: '<path d="M3 13a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M15 9a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M9 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M4 20h14"/>', // chart-bar
};
/* Filled-варианты Tabler: в кнопках иконки всегда залитые (CSS в sous.css, «Иконки в кнопках»).
   Линейные знаки (x, plus, check, стрелки, меню) остаются линейными: их filled-версии те же линии, только тоньше. */
const ICONS_FILLED = {
  search: '<path d="M14 3.072a8 8 0 0 1 2.32 11.834l5.387 5.387a1 1 0 0 1 -1.414 1.414l-5.388 -5.387a8 8 0 1 1 -.905 -13.249"/>', // search
  pin: '<path d="M18.364 4.636a9 9 0 0 1 .203 12.519l-.203 .21l-4.243 4.242a3 3 0 0 1 -4.097 .135l-.144 -.135l-4.244 -4.243a9 9 0 0 1 12.728 -12.728zm-6.364 3.364a3 3 0 1 0 0 6a3 3 0 0 0 0 -6"/>', // map-pin
  clock: '<path d="M17 3.34a10 10 0 1 1 -14.995 8.984l-.005 -.324l.005 -.324a10 10 0 0 1 14.995 -8.336zm-5 2.66a1 1 0 0 0 -.993 .883l-.007 .117v5l.009 .131a1 1 0 0 0 .197 .477l.087 .1l3 3l.094 .082a1 1 0 0 0 1.226 0l.094 -.083l.083 -.094a1 1 0 0 0 0 -1.226l-.083 -.094l-2.707 -2.708v-4.585l-.007 -.117a1 1 0 0 0 -.993 -.883z"/>', // clock
  briefcase: '<path d="M22 13.478v4.522a3 3 0 0 1 -3 3h-14a3 3 0 0 1 -3 -3v-4.522l.553 .277a20.999 20.999 0 0 0 18.897 -.002l.55 -.275zm-8 -11.478a3 3 0 0 1 3 3v1h2a3 3 0 0 1 3 3v2.242l-1.447 .724a19.002 19.002 0 0 1 -16.726 .186l-.647 -.32l-1.18 -.59v-2.242a3 3 0 0 1 3 -3h2v-1a3 3 0 0 1 3 -3h4zm-2 8a1 1 0 0 0 -1 1a1 1 0 1 0 2 .01c0 -.562 -.448 -1.01 -1 -1.01zm2 -6h-4a1 1 0 0 0 -1 1v1h6v-1a1 1 0 0 0 -1 -1z"/>', // briefcase
  bookmark: '<path d="M8 2h8a3 3 0 0 1 3 3v16a1 1 0 0 1 -1.55 .83L12 18.2l-5.45 3.63A1 1 0 0 1 5 21V5a3 3 0 0 1 3 -3z"/>', // bookmark
  sliders: '<path d="M17 15c1.306 0 2.418 .835 2.83 2h.17a1 1 0 0 1 0 2h-.171a3.001 3.001 0 0 1 -5.658 0h-10.171a1 1 0 0 1 0 -2h10.173c.41 -1.165 1.52 -2 2.827 -2m-9 -6c1.306 0 2.418 .835 2.83 2h9.17a1 1 0 0 1 0 2h-9.171a3.001 3.001 0 0 1 -5.658 0h-1.171a1 1 0 0 1 0 -2h1.173c.41 -1.165 1.52 -2 2.827 -2m6 -6c1.306 0 2.418 .835 2.83 2h3.17a1 1 0 0 1 0 2h-3.171a3.001 3.001 0 0 1 -5.658 0h-7.171a1 1 0 1 1 0 -2h7.173c.41 -1.165 1.52 -2 2.827 -2"/>', // adjustments-horizontal
  sun: '<path d="M12 19a1 1 0 0 1 .993 .883l.007 .117v1a1 1 0 0 1 -1.993 .117l-.007 -.117v-1a1 1 0 0 1 1 -1z"/><path d="M18.313 16.91l.094 .083l.7 .7a1 1 0 0 1 -1.32 1.497l-.094 -.083l-.7 -.7a1 1 0 0 1 1.218 -1.567l.102 .07z"/><path d="M7.007 16.993a1 1 0 0 1 .083 1.32l-.083 .094l-.7 .7a1 1 0 0 1 -1.497 -1.32l.083 -.094l.7 -.7a1 1 0 0 1 1.414 0z"/><path d="M4 11a1 1 0 0 1 .117 1.993l-.117 .007h-1a1 1 0 0 1 -.117 -1.993l.117 -.007h1z"/><path d="M21 11a1 1 0 0 1 .117 1.993l-.117 .007h-1a1 1 0 0 1 -.117 -1.993l.117 -.007h1z"/><path d="M6.213 4.81l.094 .083l.7 .7a1 1 0 0 1 -1.32 1.497l-.094 -.083l-.7 -.7a1 1 0 0 1 1.217 -1.567l.102 .07z"/><path d="M19.107 4.893a1 1 0 0 1 .083 1.32l-.083 .094l-.7 .7a1 1 0 0 1 -1.497 -1.32l.083 -.094l.7 -.7a1 1 0 0 1 1.414 0z"/><path d="M12 2a1 1 0 0 1 .993 .883l.007 .117v1a1 1 0 0 1 -1.993 .117l-.007 -.117v-1a1 1 0 0 1 1 -1z"/><path d="M12 7a5 5 0 1 1 -4.995 5.217l-.005 -.217l.005 -.217a5 5 0 0 1 4.995 -4.783z"/>', // sun
  moon: '<path d="M12 1.992a10 10 0 1 0 9.236 13.838c.341 -.82 -.476 -1.644 -1.298 -1.31a6.5 6.5 0 0 1 -6.864 -10.787l.077 -.08c.551 -.63 .113 -1.653 -.758 -1.653h-.266l-.068 -.006l-.06 -.002z"/>', // moon
  bell: '<path d="M14.235 19c.865 0 1.322 1.024 .745 1.668a3.992 3.992 0 0 1 -2.98 1.332a3.992 3.992 0 0 1 -2.98 -1.332c-.552 -.616 -.158 -1.579 .634 -1.661l.11 -.006h4.471z"/><path d="M12 2c1.358 0 2.506 .903 2.875 2.141l.046 .171l.008 .043a8.013 8.013 0 0 1 4.024 6.069l.028 .287l.019 .289v2.931l.021 .136a3 3 0 0 0 1.143 1.847l.167 .117l.162 .099c.86 .487 .56 1.766 -.377 1.864l-.116 .006h-16c-1.028 0 -1.387 -1.364 -.493 -1.87a3 3 0 0 0 1.472 -2.063l.021 -.143l.001 -2.97a8 8 0 0 1 3.821 -6.454l.248 -.146l.01 -.043a3.003 3.003 0 0 1 2.562 -2.29l.182 -.017l.176 -.004z"/>', // bell
  message: '<path d="M18 3a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-4.724l-4.762 2.857a1 1 0 0 1 -1.508 -.743l-.006 -.114v-2h-1a4 4 0 0 1 -3.995 -3.8l-.005 -.2v-8a4 4 0 0 1 4 -4zm-4 9h-6a1 1 0 0 0 0 2h6a1 1 0 0 0 0 -2m2 -4h-8a1 1 0 1 0 0 2h8a1 1 0 0 0 0 -2"/>', // message
  info: '<path d="M12 2c5.523 0 10 4.477 10 10a10 10 0 0 1 -19.995 .324l-.005 -.324l.004 -.28c.148 -5.393 4.566 -9.72 9.996 -9.72zm0 9h-1l-.117 .007a1 1 0 0 0 0 1.986l.117 .007v3l.007 .117a1 1 0 0 0 .876 .876l.117 .007h1l.117 -.007a1 1 0 0 0 .876 -.876l.007 -.117l-.007 -.117a1 1 0 0 0 -.764 -.857l-.112 -.02l-.117 -.006v-3l-.007 -.117a1 1 0 0 0 -.876 -.876l-.117 -.007zm.01 -3l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007z"/>', // info-circle
  warning: '<path d="M12 1.67c.955 0 1.845 .467 2.39 1.247l.105 .16l8.114 13.548a2.914 2.914 0 0 1 -2.307 4.363l-.195 .008h-16.225a2.914 2.914 0 0 1 -2.582 -4.2l.099 -.185l8.11 -13.538a2.914 2.914 0 0 1 2.491 -1.403zm.01 13.33l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007zm-.01 -7a1 1 0 0 0 -.993 .883l-.007 .117v4l.007 .117a1 1 0 0 0 1.986 0l.007 -.117v-4l-.007 -.117a1 1 0 0 0 -.993 -.883z"/>', // alert-triangle
  users: '<path d="M9 3a4 4 0 1 0 0 8a4 4 0 0 0 0 -8z"/><path d="M3 20a6 6 0 0 1 12 0v1h-12v-1z"/><path d="M16 4.1a3.5 3.5 0 0 1 0 6.6a5.5 5.5 0 0 0 0 -6.6z"/><path d="M16.5 14.3a7.5 7.5 0 0 1 4.5 5.7v1h-4v-1a7.9 7.9 0 0 0 -1.5 -4.6z"/>', // users-filled
  flag: '<path d="M4 5a1 1 0 0 1 .3 -.714a6 6 0 0 1 8.213 -.176l.351 .328a4 4 0 0 0 5.272 0l.249 -.227c.61 -.483 1.527 -.097 1.61 .676l.005 .113v9a1 1 0 0 1 -.3 .714a6 6 0 0 1 -8.213 .176l-.351 -.328a4 4 0 0 0 -5.136 -.114v6.552a1 1 0 0 1 -1.993 .117l-.007 -.117v-16z"/>', // flag
  edit: '<path d="M12.085 6.5l5.415 5.415l-8.793 8.792a1 1 0 0 1 -.707 .293h-4a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 .293 -.707zm5.406 -2.698a3.828 3.828 0 0 1 1.716 6.405l-.292 .293l-5.415 -5.415l.293 -.292a3.83 3.83 0 0 1 3.698 -.991"/>', // pencil
  zap: '<path d="M13 2l.018 .001l.016 .001l.083 .005l.011 .002h.011l.038 .009l.052 .008l.016 .006l.011 .001l.029 .011l.052 .014l.019 .009l.015 .004l.028 .014l.04 .017l.021 .012l.022 .01l.023 .015l.031 .017l.034 .024l.018 .011l.013 .012l.024 .017l.038 .034l.022 .017l.008 .01l.014 .012l.036 .041l.026 .027l.006 .009c.12 .147 .196 .322 .218 .513l.001 .012l.002 .041l.004 .064v6h5a1 1 0 0 1 .868 1.497l-.06 .091l-8 11c-.568 .783 -1.808 .38 -1.808 -.588v-6h-5a1 1 0 0 1 -.868 -1.497l.06 -.091l8 -11l.01 -.013l.018 -.024l.033 -.038l.018 -.022l.009 -.008l.013 -.014l.04 -.036l.028 -.026l.008 -.006a1 1 0 0 1 .402 -.199l.011 -.001l.027 -.005l.074 -.013l.011 -.001l.041 -.002z"/>', // bolt
  calendar: '<path d="M16 2a1 1 0 0 1 .993 .883l.007 .117v1h1a3 3 0 0 1 2.995 2.824l.005 .176v12a3 3 0 0 1 -2.824 2.995l-.176 .005h-12a3 3 0 0 1 -2.995 -2.824l-.005 -.176v-12a3 3 0 0 1 2.824 -2.995l.176 -.005h1v-1a1 1 0 0 1 1.993 -.117l.007 .117v1h6v-1a1 1 0 0 1 1 -1zm3 7h-14v9.625c0 .705 .386 1.286 .883 1.366l.117 .009h12c.513 0 .936 -.53 .993 -1.215l.007 -.16v-9.625z"/>', // calendar
  star: '<path d="M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z"/>', // star
  certificate: '<path d="M12 2l.117 .007l3 5.293l-.117 .7h-5a1 1 0 0 1 -.993 -.883l-.007 -.117v-5zm-6 0h1v5a3 3 0 0 0 2.824 2.995l.176 .005h5v8a3 3 0 0 1 -2.824 2.995l-.176 .005h-8a3 3 0 0 1 -2.995 -2.824l-.005 -.176v-14a3 3 0 0 1 2.824 -2.995l.176 -.005h2zm7.707 10.293a1 1 0 0 0 -1.414 0l-3.293 3.292l-1.293 -1.292l-.094 -.083a1 1 0 0 0 -1.32 1.497l2 2l.094 .083a1 1 0 0 0 1.32 -.083l4 -4l.083 -.094a1 1 0 0 0 -.083 -1.32z"/>', // file-check
  school: '<path d="M12.373 4.072l10 4a1 1 0 0 1 0 1.856l-1.373 .549v4.523a1 1 0 0 1 -1.993 .117l-.007 -.117v-3.722l-6.627 2.65a1 1 0 0 1 -.746 0l-10 -4a1 1 0 0 1 0 -1.856l10 -4a1 1 0 0 1 .746 0z"/><path d="M18 12.677v3.323c0 2.139 -2.885 3.66 -6.09 3.972l-.41 .028c-3.368 0 -6.5 -1.61 -6.5 -4v-3.323l5.884 2.354a3 3 0 0 0 2.232 0l5.884 -2.354z"/>', // school
  image: '<path d="M8.813 11.612c.457 -.38 .918 -.38 1.386 .011l.108 .098l4.986 4.986l.094 .083a1 1 0 0 0 1.403 -1.403l-.083 -.094l-1.292 -1.293l.292 -.293l.106 -.095c.457 -.38 .918 -.38 1.386 .011l.108 .098l4.674 4.675a4 4 0 0 1 -3.775 3.599l-.206 .005h-12a4 4 0 0 1 -3.98 -3.603l6.687 -6.69l.106 -.095zm9.187 -9.612a4 4 0 0 1 3.995 3.8l.005 .2v9.585l-3.293 -3.292l-.15 -.137c-1.256 -1.095 -2.85 -1.097 -4.096 -.017l-.154 .14l-.307 .306l-2.293 -2.292l-.15 -.137c-1.256 -1.095 -2.85 -1.097 -4.096 -.017l-.154 .14l-5.307 5.306v-9.585a4 4 0 0 1 3.8 -3.995l.2 -.005h12zm-2.99 5l-.127 .007a1 1 0 0 0 0 1.986l.117 .007l.127 -.007a1 1 0 0 0 0 -1.986l-.117 -.007z"/>', // photo
  phone: '<path d="M9 3a1 1 0 0 1 .877 .519l.051 .11l2 5a1 1 0 0 1 -.313 1.16l-.1 .068l-1.674 1.004l.063 .103a10 10 0 0 0 3.132 3.132l.102 .062l1.005 -1.672a1 1 0 0 1 1.113 -.453l.115 .039l5 2a1 1 0 0 1 .622 .807l.007 .121v4c0 1.657 -1.343 3 -3.06 2.998c-8.579 -.521 -15.418 -7.36 -15.94 -15.998a3 3 0 0 1 2.824 -2.995l.176 -.005h4z"/>', // phone
  user: '<path d="M12 2a5 5 0 1 1 -5 5l.005 -.217a5 5 0 0 1 4.995 -4.783z"/><path d="M14 14a5 5 0 0 1 5 5v1a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-1a5 5 0 0 1 5 -5h4z"/>', // user
  circle: '<path d="M7 3.34a10 10 0 1 1 -4.995 8.984l-.005 -.324l.005 -.324a10 10 0 0 1 4.995 -8.336z"/>', // circle
  done: '<path d="M17 3.34a10 10 0 1 1 -14.995 8.984l-.005 -.324l.005 -.324a10 10 0 0 1 14.995 -8.336zm-1.293 5.953a1 1 0 0 0 -1.32 -.083l-.094 .083l-3.293 3.292l-1.293 -1.292l-.094 -.083a1 1 0 0 0 -1.403 1.403l.083 .094l2 2l.094 .083a1 1 0 0 0 1.226 0l.094 -.083l4 -4l.083 -.094a1 1 0 0 0 -.083 -1.32z"/>', // circle-check
  trash: '<path d="M20 6a1 1 0 0 1 .117 1.993l-.117 .007h-.081l-.919 11a3 3 0 0 1 -2.824 2.995l-.176 .005h-8c-1.598 0 -2.904 -1.249 -2.992 -2.75l-.005 -.167l-.923 -11.083h-.08a1 1 0 0 1 -.117 -1.993l.117 -.007zm-10 4a1 1 0 0 0 -1 1v6a1 1 0 0 0 2 0v-6a1 1 0 0 0 -1 -1m4 0a1 1 0 0 0 -1 1v6a1 1 0 0 0 2 0v-6a1 1 0 0 0 -1 -1"/><path d="M14 2a2 2 0 0 1 2 2a1 1 0 0 1 -1.993 .117l-.007 -.117h-4l-.007 .117a1 1 0 0 1 -1.993 -.117a2 2 0 0 1 1.85 -1.995l.15 -.005z"/>', // trash
  camera: '<path d="M15 3a2 2 0 0 1 1.995 1.85l.005 .15a1 1 0 0 0 .883 .993l.117 .007h1a3 3 0 0 1 2.995 2.824l.005 .176v9a3 3 0 0 1 -2.824 2.995l-.176 .005h-14a3 3 0 0 1 -2.995 -2.824l-.005 -.176v-9a3 3 0 0 1 2.824 -2.995l.176 -.005h1a1 1 0 0 0 1 -1a2 2 0 0 1 1.85 -1.995l.15 -.005h6zm-3 7a3 3 0 0 0 -2.985 2.698l-.011 .152l-.004 .15l.004 .15a3 3 0 1 0 2.996 -3.15z"/>', // camera
  pages: '<path d="M11 2l3 .001v5.999a1 1 0 0 0 .883 .993l.117 .007h6v6a3 3 0 0 1 -3 3h-1v1a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v-10a3 3 0 0 1 3 -3h1v-1a3 3 0 0 1 3 -3m-3 6h-1a1 1 0 0 0 -1 1v10a1 1 0 0 0 1 1h7a1 1 0 0 0 1 -1v-1h-4a3 3 0 0 1 -3 -3zm12.415 -1h-4.415v-4.415z"/>', // files
  copy: '<path d="M18.333 6a3.667 3.667 0 0 1 3.667 3.667v8.666a3.667 3.667 0 0 1 -3.667 3.667h-8.666a3.667 3.667 0 0 1 -3.667 -3.667v-8.666a3.667 3.667 0 0 1 3.667 -3.667z"/><path d="M14 2c1.094 0 1.828 .533 2.374 1.514a1 1 0 1 1 -1.748 .972c-.221 -.398 -.342 -.486 -.626 -.486h-10c-.548 0 -1 .452 -1 1v9.998c0 .32 .154 .618 .407 .805l.1 .065a1 1 0 1 1 -.99 1.738a3 3 0 0 1 -1.517 -2.606v-10c0 -1.652 1.348 -3 3 -3z"/>', // copy
  dots: '<path d="M5 10a2 2 0 1 0 0 4a2 2 0 0 0 0 -4m7 0a2 2 0 1 0 0 4a2 2 0 0 0 0 -4m7 0a2 2 0 1 0 0 4a2 2 0 0 0 0 -4"/>', // dots
  apps: '<path d="M9 3a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z"/><path d="M19 3a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z"/><path d="M9 13a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z"/><path d="M19 13a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z"/>', // layout-grid
  car: '<path d="M14 5a1 1 0 0 1 .694 .28l.087 .095l3.699 4.625h.52a3 3 0 0 1 2.995 2.824l.005 .176v4a1 1 0 0 1 -1 1h-1.171a3.001 3.001 0 0 1 -5.658 0h-4.342a3.001 3.001 0 0 1 -5.658 0h-1.171a1 1 0 0 1 -1 -1v-6l.007 -.117l.008 -.056l.017 -.078l.012 -.036l.014 -.05l2.014 -5.034a1 1 0 0 1 .928 -.629zm-7 11a1 1 0 1 0 0 2a1 1 0 0 0 0 -2m10 0a1 1 0 1 0 0 2a1 1 0 0 0 0 -2m-6 -9h-5.324l-1.2 3h6.524zm2.52 0h-.52v3h2.92z"/>', // car
  creditCard: '<path d="M22 10v6a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-6h20zm-14.99 4h-.01a1 1 0 1 0 .01 2a1 1 0 0 0 0 -2zm5.99 0h-2a1 1 0 0 0 0 2h2a1 1 0 0 0 0 -2zm5 -10a4 4 0 0 1 4 4h-20a4 4 0 0 1 4 -4h12z"/>', // credit-card
  shield: '<path d="M11.884 2.007l.114 -.007l.118 .007l.059 .008l.061 .013l.111 .034a.993 .993 0 0 1 .217 .112l.104 .082l.255 .218a11 11 0 0 0 7.189 2.537l.342 -.01a1 1 0 0 1 1.005 .717a13 13 0 0 1 -9.208 16.25a1 1 0 0 1 -.502 0a13 13 0 0 1 -9.209 -16.25a1 1 0 0 1 1.005 -.717a11 11 0 0 0 7.531 -2.527l.263 -.225l.096 -.075a.993 .993 0 0 1 .217 -.112l.112 -.034a.97 .97 0 0 1 .119 -.021z"/>', // shield
  cart: '<path d="M6 2a1 1 0 0 1 .993 .883l.007 .117v1.068l13.071 .935a1 1 0 0 1 .929 1.024l-.01 .114l-1 7a1 1 0 0 1 -.877 .853l-.113 .006h-12v2h10a3 3 0 1 1 -2.995 3.176l-.005 -.176l.005 -.176c.017 -.288 .074 -.564 .166 -.824h-5.342a3 3 0 1 1 -5.824 1.176l-.005 -.176l.005 -.176a3.002 3.002 0 0 1 1.995 -2.654v-12.17h-1a1 1 0 0 1 -.993 -.883l-.007 -.117a1 1 0 0 1 .883 -.993l.117 -.007h2zm0 16a1 1 0 1 0 0 2a1 1 0 0 0 0 -2m11 0a1 1 0 1 0 0 2a1 1 0 0 0 0 -2"/>', // shopping-cart
};
/* cls "line" оставляет линейную иконку и в кнопке: для значков состояния, где заливка поменяет смысл */
const icon = (n, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS_FILLED[n] && !/\bline\b/.test(cls) ? `<g class="i-o">${ICONS[n]}</g><g class="i-f">${ICONS_FILLED[n]}</g>` : ICONS[n] || ""}</svg>`;

/* Профиль компании по названию: ссылки «Профиль компании» из вакансий и подработок */
const COMPANY_IDS = { "Shine&Go": "company-001", "CleanLab": "company-002", "АвтоПрофи": "company-003", "Detail House": "company-004", "Гараж 77": "company-005", "Wrap Lab": "company-006", "Автомойка 24": "company-007" };
const companyHref = (org) => pageHref(`/companies/${COMPANY_IDS[org] || "company-001"}`);

/* Отметка проверки в карточке списка: иконка с подсказкой вместо слова «Проверена» */
const VERIFIED = {
  company: ["Проверено по ЕГРЮЛ", "Подтверждена только регистрация компании или ИП в ФНС (ЕГРЮЛ). Отзывы о качестве услуг приведены отдельно"],
  person: ["Документы проверены", "Модерация СОУС проверила документы специалиста"],
  cert: ["Подлинность подтверждена", "Сертификат выдан Учебным центром СОУС, номер есть в реестре"],
};
function verifiedMark(kind = "company") {
  const [title, text] = VERIFIED[kind];
  return `<button type="button" class="v-mark" data-act="verification" data-kind="${kind}" aria-label="${esc(title)}. ${esc(text)}">${icon("badge", "lg")}</button>`;
}

/* ---------- Ссылки на экраны ---------- */
/* ссылка на экран в этой же папке превращается в якорь, чтобы не перезагружать страницу */
function localHref(href) {
  const m = href.match(/^\.\.\/([^/]+)\/(#.*)$/);
  const folder = window.parent !== window && typeof PAGE !== "undefined"
    ? (PAGE.section || "").replace(/^\//, "")
    : location.pathname.split("/").slice(-2, -1)[0];
  return m && m[1] === folder ? m[2] : href;
}
/* адрес пункта меню: готовый экран из pages.js или подсказка «ещё в работе» */
/* для экранов с параметром (/specialists/:id) последний сегмент ссылки заменяется на нужный id */
function siteRoot() { return PAGE.section === "/" ? "./" : "../"; }
function pageHref(path) {
  const [beforeHash, hashPart = ""] = String(path || "/").split("#");
  const [rawPath, queryPart = ""] = beforeHash.split("?");
  const cleanPath = rawPath.replace(/\/+$/, "") || "/";
  if (cleanPath === "/") return window.parent !== window ? "../home/#/" : siteRoot();
  const p = window.SOUS_FIND_PAGE(cleanPath);
  if (!p || !p.href || !["done", "review"].includes(p.status)) return STAND + cleanPath;
  const href = p.path.includes(":") ? p.href.replace(/[^/]+$/, cleanPath.replace(/\/+$/, "").split("/").pop()) : p.href;
  const targetMatch = href.match(/^\.\.\/([^/]+)\/(#.*)$/);
  const dir = targetMatch ? targetMatch[1] : href.replace(/^\.\.\//, "").split("/")[0];
  const folder = window.parent !== window && typeof PAGE !== "undefined"
    ? (PAGE.section || "").replace(/^\//, "")
    : location.pathname.split("/").slice(-2, -1)[0];
  const sameFolder = dir === folder;
  const finalHash = hashPart ? (hashPart.startsWith("#") ? hashPart : "#" + hashPart) : (targetMatch ? targetMatch[2] : "#/");
  if (window.parent !== window) {
    const bundleHash = queryPart === "tab=suppliers" && !hashPart ? "#/suppliers" : finalHash;
    return sameFolder ? bundleHash : `../${dir}/${bundleHash}`;
  }
  if (queryPart) {
    const base = `${siteRoot()}${dir}/`;
    const fileBase = location.protocol === "file:" ? `${base}index.html` : base;
    return `${fileBase}?${queryPart}${finalHash}`;
  }
  if (sameFolder) return finalHash;
  return `${siteRoot()}${dir}/${finalHash}`;
}
function soon(path) {
  const page = window.SOUS_FIND_PAGE(path);
  const name = page ? page.title : "Этот экран";
  toast(`«${name}» ещё в работе`, "Раздел готовится к запуску", "info");
}

/* ---------- Кастомный выпадающий список ---------- */
const DD = {};
const DD_ACT = {};
const SBP_SVG = `<svg class="icon icon-brand" viewBox="0 0 98 120" aria-hidden="true"><path d="M0 26.12l14.532 25.975v15.844L.017 93.863 0 26.12z" fill="#5B57A2"/><path d="M55.797 42.643l13.617-8.346 27.868-.026-41.485 25.414V42.643z" fill="#D90751"/><path d="M55.72 25.967l.077 34.39-14.566-8.95V0l14.49 25.967z" fill="#FAB718"/><path d="M97.282 34.271l-27.869.026-13.693-8.33L41.231 0l56.05 34.271z" fill="#ED6F26"/><path d="M55.797 94.007V77.322l-14.566-8.78.008 51.458 14.558-25.993z" fill="#63B22F"/><path d="M69.38 85.737L14.531 52.095 0 26.12l97.223 59.583-27.843.034z" fill="#00AEEF"/></svg>`;
const ddOptIcon = (k) => !k ? "" : k === "sbp" ? SBP_SVG : icon(k);
function dd({ key, name = key, value, options, variant = "", iconName = "", label = "", action = null }) {
  const opts = options.map((o) => Array.isArray(o) ? o : [o, o]);
  DD[key] = opts;
  DD_ACT[key] = action || null;
  const cur = opts.find(([v]) => v === value) || opts[0];
  const leadIco = cur[3] ? `<span class="dd-ico">${ddOptIcon(cur[3])}</span>` : (iconName ? icon(iconName, "lg") : "");
  return `<div class="dd ${variant}" data-dd="${key}" data-value="${esc(cur[0])}">
    <input type="hidden" name="${name}" value="${esc(cur[0])}">
    <button type="button" class="dd-btn" data-act="dd" aria-haspopup="listbox" aria-expanded="false"${label ? ` aria-label="${label}"` : ""}>${leadIco}<span class="dd-val">${esc(cur[1])}</span>${icon("down", "chev")}</button>
  </div>`;
}
let ddOpen = null;
function ddOptsHtml(opts, selectedVal) {
  if (!opts.length) return `<div class="dd-empty">Ничего не найдено</div>`;
  return opts.map(([v, l, sub, ico]) => `<button type="button" class="dd-opt" role="option" data-act="dd-opt" data-v="${esc(v)}" aria-selected="${v === selectedVal}"><span class="dd-opt-l">${ico ? ddOptIcon(ico) : ""}<span>${esc(l)}${sub ? `<small>${esc(sub)}</small>` : ""}</span></span>${icon("check")}</button>`).join("");
}
function openDD(el) {
  closeDD();
  const btn = $(".dd-btn", el), opts = DD[el.dataset.dd];
  const searchable = opts.length >= 10;
  const pop = document.createElement("div");
  pop.className = searchable ? "dd-pop has-search" : "dd-pop";
  pop.setAttribute("role", "listbox");
  if (searchable) {
    const isCity = /city/i.test(el.dataset.dd || "") || opts.some(([v]) => v === "Москва");
    pop.innerHTML = `<div class="dd-search">${icon("search")}<input type="search" class="dd-search-in" placeholder="${isCity ? "Поиск города" : "Поиск..."}" autocomplete="off" aria-label="${isCity ? "Поиск города" : "Поиск по списку"}"></div><div class="dd-list">${ddOptsHtml(opts, el.dataset.value)}</div>`;
    const inp = $(".dd-search-in", pop);
    const listBox = $(".dd-list", pop);
    const syncScroll = () => pop.classList.toggle("is-scrolled", pop.scrollTop > 2);
    pop.addEventListener("scroll", syncScroll, { passive: true });
    inp.addEventListener("input", () => {
      const q = inp.value.trim().toLowerCase();
      const filtered = q ? opts.filter(([v, l, sub]) => `${l} ${sub || ""} ${v}`.toLowerCase().includes(q)) : opts;
      listBox.innerHTML = ddOptsHtml(filtered, el.dataset.value);
      const first = $(".dd-opt[aria-selected=true]", listBox) || $(".dd-opt", listBox);
      if (first) first.classList.add("active");
      syncScroll();
    });
  } else {
    pop.innerHTML = ddOptsHtml(opts, el.dataset.value);
  }
  const act = DD_ACT[el.dataset.dd];
  if (act) {
    const wrap = document.createElement("div");
    wrap.className = "dd-act-wrap";
    wrap.innerHTML = `<button type="button" class="dd-opt dd-act-btn" data-act="${esc(act.act)}"${act.id != null ? ` data-id="${esc(act.id)}"` : ""}><span class="dd-opt-l">${icon("plus")}<span>${esc(act.label)}</span></span></button>`;
    pop.appendChild(wrap);
  }
  document.body.appendChild(pop);
  el.classList.add("open"); btn.setAttribute("aria-expanded", "true");
  ddOpen = { el, pop };
  placeDD();
  const curOpt = $(".dd-opt[aria-selected=true]", pop) || $(".dd-opt", pop);
  if (curOpt) { curOpt.classList.add("active"); curOpt.scrollIntoView({ block: "nearest" }); }
  if (searchable) pop.classList.toggle("is-scrolled", pop.scrollTop > 2);
  if (searchable && matchMedia("(hover: hover)").matches) {
    $(".dd-search-in", pop)?.focus({ preventScroll: true });
  }
}
function placeDD() {
  if (!ddOpen) return;
  const { el, pop } = ddOpen, r = $(".dd-btn", el).getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return closeDD();
  const maxW = Math.max(180, window.innerWidth - 16);
  pop.style.maxWidth = maxW + "px";
  const w = ddOpen.dp ? pop.offsetWidth : Math.min(maxW, Math.max(r.width, 200));
  if (!ddOpen.dp) pop.style.minWidth = w + "px";
  const actualW = Math.min(maxW, pop.offsetWidth || w);
  const below = window.innerHeight - r.bottom;
  pop.style.left = Math.max(8, Math.min(r.right - actualW, window.innerWidth - actualW - 8)) + "px";
  const up = below < (ddOpen.dp ? pop.offsetHeight + 12 : Math.min(pop.offsetHeight + 12, 240)) && r.top > below;
  pop.style.top = up ? "" : (r.bottom + 6) + "px";
  pop.style.bottom = up ? (window.innerHeight - r.top + 6) + "px" : "";
}
function closeDD() {
  if (!ddOpen) return;
  ddOpen.pop.remove(); ddOpen.el.classList.remove("open");
  $(".dd-btn", ddOpen.el)?.setAttribute("aria-expanded", "false");
  ddOpen = null;
}
function setDD(el, v) {
  const opt = DD[el.dataset.dd]?.find(([x]) => x === v);
  if (!opt) return;
  el.dataset.value = v; $("input", el).value = v; $(".dd-val", el).textContent = opt[1];
  const icoSlot = $(".dd-ico", el);
  if (icoSlot) icoSlot.innerHTML = ddOptIcon(opt[3] || "");
}
function pickDD(v) {
  const { el } = ddOpen; const key = el.dataset.dd;
  closeDD(); $(".dd-btn", el).focus();
  setDD(el, v);
  PAGE.onDD?.(key, v, el);
}

function isEmployeeSession() { return Boolean(SousStore.getSession().isEmployee); }
function canAct(action) {
  const s = SousStore.getSession();
  if (s.role === "guest") return action === "view";
  if (s.isEmployee) {
    const m = SousStore.currentMembership();
    if (!m || m.status !== "active") return action === "view" || action === "logout";
    if (["manageBilling", "manageTeam", "manageOrg", "deleteAccount"].includes(action)) return false;
    const perms = Array.isArray(m.perms) ? m.perms : [];
    if (action === "manageVacancies") return perms.includes("Вакансии") || perms.includes("Публикации");
    if (action === "manageOrders") return perms.includes("Заявки");
    if (action === "scanQr") return perms.includes("Сканер QR");
    if (action === "manageSupply") return perms.includes("Закупки");
    if (action === "manageResponses") return perms.includes("Отклики");
    if (action === "manageGigs") return perms.includes("Смены");
    if (action === "managePortfolio") return perms.includes("Портфолио");
    return action === "view" || action === "logout" || action === "editSelf";
  }
  return true;
}
function buildCanonicalUrl(path) {
  const href = pageHref(path);
  try { return new URL(href, location.href).href; } catch { return href; }
}
async function copyTextSafe(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      toast("Ссылка скопирована", "");
      return true;
    }
  } catch {}
  openModal(`${mHead("Скопируйте ссылку", "Скопируйте адрес вручную")}
    <div class="m-body"><input class="input" value="${esc(text)}" readonly onclick="this.select()"></div>
    <div class="m-foot"><button type="button" class="btn primary" data-act="close">Готово</button></div>`);
  return false;
}
function roleAccountProfile(role) {
  const base = ROLES[role] || ROLES.client;
  const sess = SousStore.getSession();
  const active = SousStore.currentProfile();
  if (active && active.role === role) {
    const mem = sess.isEmployee ? SousStore.currentMembership() : null;
    const org = SousStore.currentOrg();
    const displayName = mem ? mem.name : (active.name || base.name);
    return {
      ...base,
      ...active,
      name: displayName,
      orgName: org?.name || active.name || base.name,
      memberRole: mem?.role || "",
      memberBranch: mem?.branch || "",
      initials: initials(displayName || base.name || "СО"),
    };
  }
  const st = SousStore.load();
  const demoId = SousStore.DEMO_IDS[role]?.prof;
  const demo = demoId ? st.profiles[demoId] : null;
  if (demo) return { ...base, ...demo, initials: initials(demo.name || base.name || "СО") };
  return base;
}

/* ---------- Кастомный выбор даты: datePick({ key, name, value, min, max }) ----------
   Значение в скрытом поле в формате ГГГГ-ММ-ДД, на кнопке «Чт, 26 ноября».
   Окно календаря живёт в той же системе, что и dd: позиция, закрытие кликом мимо, Esc. */
const MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseDate = (v) => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (v, n) => { const d = parseDate(v); d.setDate(d.getDate() + n); return isoDate(d); };
function dateLabel(v) {
  const d = parseDate(v), wd = d.toLocaleDateString("ru-RU", { weekday: "short" });
  const opts = { day: "numeric", month: "long" };
  if (d.getFullYear() !== new Date().getFullYear()) opts.year = "numeric";
  return `${wd[0].toUpperCase()}${wd.slice(1)}, ${d.toLocaleDateString("ru-RU", opts).replace(" г.", "")}`;
}
function checkPick({ name = "", value = "", label, checked = false, attrs = "", count = "" } = {}) {
  return `<label class="check"><input type="checkbox"${name ? ` name="${esc(name)}"` : ""}${value !== "" ? ` value="${esc(value)}"` : ""}${checked ? " checked" : ""}${attrs ? ` ${attrs}` : ""}><span>${label}</span>${count !== "" ? `<span class="c num">${count}</span>` : ""}</label>`;
}

function filePick({ name = "file", accept = "", multiple = false, label = "Выбрать файл" } = {}) {
  return `<div class="file-pick" data-file-pick>
    <label class="file-pick-btn">
      <input class="sr-only" type="file" name="${esc(name)}"${accept ? ` accept="${esc(accept)}"` : ""}${multiple ? " multiple" : ""} data-fp-input>
      ${icon("upload")}
      <span class="file-pick-text" data-fp-text="${esc(label)}">${esc(label)}</span>
    </label>
    <button type="button" class="file-pick-clear" data-fp-clear hidden aria-label="Убрать файл">${icon("x")}</button>
  </div>`;
}
document.addEventListener("change", (e) => {
  const input = e.target.closest("[data-fp-input]");
  if (!input) return;
  const wrap = input.closest("[data-file-pick]");
  const text = $("[data-fp-text]", wrap), clear = $("[data-fp-clear]", wrap);
  const files = [...(input.files || [])];
  if (files.length) {
    text.textContent = files.length === 1 ? files[0].name : `${files.length} ${plural(files.length, "файл", "файла", "файлов").split(" ").slice(1).join(" ")}`;
    wrap.classList.add("has-file");
    clear.hidden = false;
  } else {
    text.textContent = text.dataset.fpText;
    wrap.classList.remove("has-file");
    clear.hidden = true;
  }
});
document.addEventListener("click", (e) => {
  const clear = e.target.closest("[data-fp-clear]");
  if (!clear) return;
  const wrap = clear.closest("[data-file-pick]");
  const input = $("[data-fp-input]", wrap), text = $("[data-fp-text]", wrap);
  input.value = "";
  text.textContent = text.dataset.fpText;
  wrap.classList.remove("has-file");
  clear.hidden = true;
});
document.addEventListener("dragover", (e) => {
  const wrap = e.target.closest("[data-file-pick]");
  if (!wrap) return;
  e.preventDefault();
  wrap.classList.add("is-drag");
});
document.addEventListener("dragleave", (e) => {
  const wrap = e.target.closest("[data-file-pick]");
  if (wrap && !wrap.contains(e.relatedTarget)) wrap.classList.remove("is-drag");
});
document.addEventListener("drop", (e) => {
  const wrap = e.target.closest("[data-file-pick]");
  if (!wrap) return;
  e.preventDefault();
  wrap.classList.remove("is-drag");
  const input = $("[data-fp-input]", wrap);
  if (e.dataTransfer?.files?.length) {
    input.files = e.dataTransfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
});

function numPick({ name, value = 1, min = 1, max = 99999, step = 1, label = "", autofocus = false } = {}) {
  return `<div class="num-step" data-min="${min}" data-max="${max}" data-step="${step}">
    <button type="button" data-act="num-step" data-d="-1" aria-label="Уменьшить${label ? ` «${esc(label)}»` : ""}">${icon("minus")}</button>
    <input class="num" name="${name}" inputmode="numeric" required value="${esc(value)}"${label ? ` aria-label="${esc(label)}"` : ""}${autofocus ? " autofocus" : ""}>
    <button type="button" data-act="num-step" data-d="1" aria-label="Увеличить${label ? ` «${esc(label)}»` : ""}">${icon("plus")}</button>
  </div>`;
}

function datePick({ key, name = key, value, min = "", max = "", label = "" }) {
  return `<div class="dd dp" data-dp="${key}" data-value="${value}" data-min="${min}" data-max="${max}">
    <input type="hidden" name="${name}" value="${value}">
    <button type="button" class="dd-btn" data-act="dp" aria-haspopup="dialog" aria-expanded="false"${label ? ` aria-label="${label}"` : ""}>${icon("calendar", "lg")}<span class="dd-val">${dateLabel(value)}</span>${icon("down", "chev")}</button>
  </div>`;
}
function openDP(el) {
  closeDD();
  const pop = document.createElement("div");
  pop.className = "dd-pop dp-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Выбор даты");
  document.body.appendChild(pop);
  el.classList.add("open"); $(".dd-btn", el).setAttribute("aria-expanded", "true");
  ddOpen = { el, pop, dp: true, focus: el.dataset.value };
  renderDP();
  placeDD();
}
const dpAllowed = (el, v) => (!el.dataset.min || v >= el.dataset.min) && (!el.dataset.max || v <= el.dataset.max);
function renderDP(keepFocus) {
  const { el, pop, focus } = ddOpen, f = parseDate(focus), today = isoDate(new Date());
  const first = new Date(f.getFullYear(), f.getMonth(), 1);
  const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const prevEnd = isoDate(new Date(f.getFullYear(), f.getMonth(), 0)), nextStart = isoDate(new Date(f.getFullYear(), f.getMonth() + 1, 1));
  let cells = "";
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const v = isoDate(d), out = d.getMonth() !== f.getMonth(), ok = dpAllowed(el, v);
    cells += `<button type="button" class="dp-day${out ? " out" : ""}${v === today ? " today" : ""}" data-act="dp-day" data-v="${v}" tabindex="${v === focus ? 0 : -1}" aria-selected="${v === el.dataset.value}" aria-label="${dateLabel(v)}"${ok ? "" : " disabled"}>${d.getDate()}</button>`;
  }
  const tomorrow = addDays(today, 1);
  const quick = [[today, "Сегодня"], [tomorrow, "Завтра"]].filter(([v]) => dpAllowed(el, v));
  pop.innerHTML = `<div class="dp-head"><b>${MONTHS[f.getMonth()][0].toUpperCase()}${MONTHS[f.getMonth()].slice(1)} ${f.getFullYear()}</b>
      <button type="button" class="btn sm ghost icon-only" data-act="dp-month" data-v="-1" aria-label="Предыдущий месяц"${dpAllowed(el, prevEnd) ? "" : " disabled"}>${icon("back")}</button>
      <button type="button" class="btn sm ghost icon-only" data-act="dp-month" data-v="1" aria-label="Следующий месяц"${dpAllowed(el, nextStart) ? "" : " disabled"}>${icon("right")}</button></div>
    <div class="dp-grid">${WEEKDAYS.map((w, i) => `<span class="dp-wd${i > 4 ? " we" : ""}">${w}</span>`).join("")}${cells}</div>
    ${quick.length ? `<div class="dp-quick">${quick.map(([v, l]) => `<button type="button" class="btn sm" data-act="dp-day" data-v="${v}">${l}</button>`).join("")}</div>` : ""}`;
  if (keepFocus) $(`.dp-day[data-v="${focus}"]`, pop)?.focus();
}
function moveDP(v) {
  if (!dpAllowed(ddOpen.el, v)) return;
  ddOpen.focus = v; renderDP(true);
}
function setDP(el, v) { el.dataset.value = v; $("input", el).value = v; $(".dd-val", el).textContent = dateLabel(v); }
function pickDP(v) {
  const { el } = ddOpen; const key = el.dataset.dp;
  closeDD(); $(".dd-btn", el).focus();
  if (!PAGE.onDD?.(key, v, el)) setDP(el, v);
}
function dpKey(e) {
  const f = ddOpen.focus, step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (step) { e.preventDefault(); moveDP(addDays(f, step)); return true; }
  if (e.key === "PageUp" || e.key === "PageDown") {
    e.preventDefault(); const d = parseDate(f); d.setMonth(d.getMonth() + (e.key === "PageUp" ? -1 : 1)); moveDP(isoDate(d)); return true;
  }
  if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("dp-day")) { e.preventDefault(); pickDP(e.target.dataset.v); return true; }
  return false;
}

window.addEventListener("resize", closeDD);
document.addEventListener("scroll", (e) => { if (ddOpen && !ddOpen.pop.contains(e.target)) placeDD(); }, true);

/* ---------- Шапка, мобильное меню, футер ---------- */
const navPaths = (items) => Array.isArray(items) && items[0]?.group ? items.flatMap((g) => g.items) : items;
const SOON_NAV = new Set();
const navBasePath = (path) => String(path || "").split("?")[0].split("#")[0];
function navItemHere(path) {
  if (typeof PAGE === "undefined") return false;
  if (PAGE.section === "/orders") {
    if (route() === "/new") return path === "/orders#/new";
    const fromWork = location.search.includes("from=work");
    return fromWork ? path === "/orders?from=work" : path === "/orders";
  }
  if (PAGE.section === "/suppliers") {
    const isSup = (typeof state !== "undefined" && state.tab === "suppliers") || location.search.includes("tab=suppliers") || route() === "/suppliers";
    return isSup ? path === "/suppliers?tab=suppliers" : path === "/suppliers";
  }
  if (PAGE.section === "/purchases") return path === "/suppliers";
  return navBasePath(path) === PAGE.section;
}
function navCurrent() {
  if (PAGE.section === "/resume") return 0;
  if (PAGE.section === "/purchases") return 2;
  if (PAGE.section === "/orders") return (route() === "/new" || state.role === "client") ? 1 : 0;
  return NAV.findIndex(([, items]) => typeof items === "string"
    ? items === PAGE.section
    : navPaths(items).some(([path]) => navBasePath(path) === PAGE.section));
}
function renderHeader() {
  const r = state.role, user = roleAccountProfile(r), cur = navCurrent();
  const isDesignLight = document.documentElement.dataset.theme === "light";
  const prof = SousStore.currentProfile();
  const avId = prof?.publicId || prof?.id || r;
  const avAttrs = prof?.avatarRemoved ? ' data-av-removed="1"' : (prof?.avatar ? ` data-av-src="${esc(prof.avatar)}"` : "");
  const right = r === "guest"
    ? `<a class="btn sm hide-m top-login" href="${pageHref("/login")}" data-act="auth-full">${icon("login")}Войти</a>`
    : `<a class="btn ghost icon-only hide-m" href="${pageHref("/chats")}" aria-label="Чаты и сообщения" title="Чаты и сообщения">${icon("message", "lg")}</a>
       <a class="btn ghost icon-only hide-m" href="${pageHref("/notifications")}" aria-label="Уведомления">${icon("bell", "lg")}</a>
       <a class="avatar" href="${pageHref("/dashboard")}" data-av-id="${esc(avId)}"${avAttrs} title="Кабинет: ${esc(user.name)}" aria-label="Личный кабинет: ${esc(user.name)}">${esc(user.initials || "СО")}</a>`;
  const menuHtml = (items) => `<div class="menu" role="menu">${items.map(([path, label, sub]) => {
    const here = navItemHere(path);
    return `<a role="menuitem" class="${here ? "here" : ""}${sub ? " has-sub" : ""}"${here ? ' aria-current="page"' : ""} href="${pageHref(path)}">${navIcon(path)}<span class="menu-txt"><b>${label}</b>${sub ? `<small class="menu-sub">${esc(sub)}</small>` : ""}</span>${SOON_NAV.has(path) ? `<span class="menu-soon">скоро</span>` : ""}</a>`;
  }).join("")}</div>`;
  $("#top").innerHTML = `<div class="top-in">
    <a class="logo" href="${pageHref("/")}">${PAGE.textLogo ? "" : `<img src="${siteRoot()}assets/logo.png?v=2" alt="">`}<span>СОУС</span></a>
    <nav class="nav" aria-label="Разделы">${NAV.map(([title, items], i) => typeof items === "string"
      ? `<div class="nav-item"><a class="nav-btn ${i === cur ? "current" : ""}"${i === cur ? ' aria-current="true"' : ""} href="${pageHref(items)}">${title}</a></div>`
      : `<div class="nav-item" data-nav="${i}">
        <button class="nav-btn ${i === cur ? "current" : ""}"${i === cur ? ' aria-current="true"' : ""} aria-expanded="false" data-act="nav" data-i="${i}">${title}${icon("down")}</button>
        ${menuHtml(items)}
      </div>`).join("")}
    </nav>
    <div class="top-actions">
      <a class="btn ghost icon-only" href="${pageHref("/sous-map")}" title="СОУС Карты" aria-label="СОУС Карты">${icon("pin", "lg")}</a>
      <button class="btn ghost icon-only" data-act="theme" aria-label="${isDesignLight ? "Тёмная тема" : "Светлая тема"}">${icon(isDesignLight ? "moon" : "sun", "lg")}</button>
      ${right}
      <button class="btn icon-only burger" data-act="burger" aria-label="Меню">${icon("menu", "lg")}</button>
    </div>
  </div>`;
  $("#tabbar-root")?.remove();
}
const NAV_GROUP_ICONS = ["briefcase", "edit", "buildingBank", "apps", "message"];
function closeNav() { $$(".nav-item.open").forEach((n) => { n.classList.remove("open"); $("button", n).setAttribute("aria-expanded", "false"); }); }
let drawerPrevFocus = null;
function mobileMenu() {
  $$(".drawer-wrap").forEach((d) => d.remove());
  drawerPrevFocus = document.activeElement;
  const wrap = document.createElement("div");
  wrap.className = "drawer-wrap";
  wrap.dataset.act = "close-drawer";
  const r = state.role, cur = navCurrent();
  /* Все группы в общем меню всегда свёрнуты по умолчанию (включая «Работа»): раскрываются только по клику пользователя */
  const acc = (title, itemsHtml, isCurrent = false) => `<div class="m-acc">
    <button type="button" class="m-acc-btn${isCurrent ? " is-current" : ""}" data-act="m-acc" aria-expanded="false"${isCurrent ? ' aria-current="true"' : ""}><span class="m-acc-title"><span>${title}</span>${isCurrent ? '<span class="sr-only"> (текущий раздел)</span>' : ""}</span>${icon("down", "chev")}</button>
    <div class="m-acc-body" inert><div class="m-acc-in">${itemsHtml}</div></div>
  </div>`;
  const mItems = (items) => items[0]?.group
    ? items.map((g) => `<span class="m-group">${g.group}</span>${g.items.map(([path, l, sub]) => {
        const here = navItemHere(path);
        return `<a href="${pageHref(path)}" class="${here ? "here" : ""}${sub ? " has-sub" : ""}"${here ? ' aria-current="page"' : ""} data-act="drawer-go"><span class="m-item-txt"><span>${l}</span>${sub ? `<small class="menu-sub">${esc(sub)}</small>` : ""}</span></a>`;
      }).join("")}`).join("")
    : items.map(([path, l, sub]) => {
        const here = navItemHere(path);
        return `<a href="${pageHref(path)}" class="${here ? "here" : ""}${sub ? " has-sub" : ""}"${here ? ' aria-current="page"' : ""} data-act="drawer-go"><span class="m-item-txt"><span>${l}</span>${sub ? `<small class="menu-sub">${esc(sub)}</small>` : ""}</span></a>`;
      }).join("");
  const mapHere = PAGE.section === "/sous-map";
  wrap.innerHTML = `<aside class="drawer" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer-head"><a class="logo" href="${pageHref("/")}">${PAGE.textLogo ? "" : `<img src="${siteRoot()}assets/logo.png?v=2" alt="">`}<span>СОУС</span></a><button class="btn icon-only" data-act="close-drawer" aria-label="Закрыть">${icon("x", "lg")}</button></div>
    <div class="drawer-body">
      ${r === "guest" ? `<div class="grid2 drawer-auth"><a class="btn" href="${pageHref("/login")}" data-act="auth-full">Войти</a><a class="btn primary" href="${pageHref("/register")}" data-act="auth-full">Регистрация</a></div><a class="btn sm" style="width:100%;min-height:48px;padding:10px 14px;white-space:normal;text-align:center;line-height:1.35;margin-bottom:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px" href="${pageHref("/login/#/employee")}" data-act="auth-full"><span>Вход для сотрудника</span><span>в мультиаккаунт руководителя</span></a>`
        : `<div class="drawer-auth-list">
            <div class="drawer-quick">
              <a class="drawer-q-card${PAGE.section === "/chats" ? " is-current" : ""}" href="${pageHref("/chats")}" data-act="drawer-go">
                <span class="drawer-q-ico">${icon("message")}</span>
                <b>Чаты</b>
              </a>
              <a class="drawer-q-card${PAGE.section === "/notifications" ? " is-current" : ""}" href="${pageHref("/notifications")}" data-act="drawer-go">
                <span class="drawer-q-ico">${icon("bell")}</span>
                <b>Уведомления</b>
              </a>
            </div>
            <a class="btn primary drawer-cab" href="${pageHref("/dashboard")}" data-act="drawer-go">Кабинет</a>
            <button type="button" class="btn sm ghost" style="width:100%;justify-content:center;color:var(--text-2)" data-act="logout">${icon("login")}${isEmployeeSession() ? "Выйти из рабочего профиля" : "Выйти из аккаунта"}</button>
          </div>`}
      ${NAV.map(([t, items], i) => typeof items === "string"
        ? `<a class="m-map-link m-acc-link${items === PAGE.section ? " here" : ""}"${items === PAGE.section ? ' aria-current="page"' : ""} href="${pageHref(items)}" data-act="drawer-go"><span>${t}</span></a>`
        : acc(t, mItems(items), i === cur)).join("")}
      ${acc("Правовая информация", [
        ["/contacts", "Контакты"],
        ["/terms", "Оферта"],
        ["/privacy", "Конфиденциальность"],
        ["/consent", "Согласие на обработку"],
      ].map(([path, l]) => `<a href="${pageHref(path)}" class="${navItemHere(path) ? "here" : ""}" data-act="drawer-go"><span>${l}</span></a>`).join(""), false)}
    </div></aside>`;
  document.body.appendChild(wrap);
  document.body.classList.add("lock");
  setTimeout(() => $(".drawer button, .drawer a", wrap)?.focus(), 30);
}
function finishRemove(el, fallbackMs = 200) {
  if (!el || !el.isConnected) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduced) { el.remove(); return; }
  const anims = typeof el.getAnimations === "function" ? el.getAnimations({ subtree: true }) : [];
  if (!anims.length) { setTimeout(() => { if (el.classList.contains("is-closing")) el.remove(); }, fallbackMs); return; }
  Promise.race([
    Promise.allSettled(anims.map((a) => a.finished)),
    new Promise((r) => setTimeout(r, fallbackMs + 40)),
  ]).then(() => { if (el.classList.contains("is-closing")) el.remove(); });
}
function closeDrawer(immediate = false) {
  const wrap = $(".drawer-wrap:not(.is-closing)");
  document.body.classList.remove("lock");
  if (drawerPrevFocus && document.contains(drawerPrevFocus)) { drawerPrevFocus.focus({ preventScroll: true }); }
  drawerPrevFocus = null;
  if (!wrap) return;
  if (immediate || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    wrap.remove();
    return;
  }
  wrap.classList.add("is-closing");
  finishRemove(wrap, 280);
}
function sectionDropdown({ id = "sec-sw", label = "Раздел", items = [] } = {}) {
  const norm = items.map((it) => ({
    ...it,
    text: it.title || it.label || "",
    dataTab: it.dataTab ?? it.data?.tab,
    dataId: it.dataId ?? it.data?.id,
  }));
  const cur = norm.find((it) => it.active) || norm[0];
  if (!cur) return "";
  return `<div class="sec-dd" data-sec-dd="${esc(id)}">
    <button type="button" class="sec-dd-btn" data-act="sec-dd" aria-expanded="false" aria-controls="${esc(id)}-menu" aria-label="${esc(label)}: ${esc(cur.text)}">
      <span class="sec-dd-main"><span class="sec-dd-kicker">${esc(label)}</span><span class="sec-dd-val">${esc(cur.text)}</span></span>
      ${icon("down", "chev")}
    </button>
    <div class="sec-dd-list" id="${esc(id)}-menu" hidden>
      ${norm.map((it) => {
        const attrs = `${it.active ? ' aria-current="page"' : ""}${it.act ? ` data-act="${esc(it.act)}"` : ""}${it.dataTab != null ? ` data-tab="${esc(it.dataTab)}"` : ""}${it.dataId != null ? ` data-id="${esc(it.dataId)}"` : ""}`;
        const labelHtml = `<span class="sec-dd-label"><span>${esc(it.text)}</span>${it.count != null ? `<span class="sec-dd-count num">${esc(it.count)}</span>` : ""}</span>`;
        const end = it.active ? `<span class="sec-dd-end">${icon("check")}</span>` : "";
        return it.href
          ? `<a href="${esc(it.href)}" class="sec-dd-item${it.active ? " is-current" : ""}"${attrs}>${labelHtml}${end}</a>`
          : `<button type="button" class="sec-dd-item${it.active ? " is-current" : ""}"${attrs}>${labelHtml}${end}</button>`;
      }).join("")}
    </div>
  </div>`;
}
function closeSecDD(restoreFocus = false) {
  $$(".sec-dd.open").forEach((box) => {
    box.classList.remove("open");
    const btn = $(".sec-dd-btn", box);
    const list = $(".sec-dd-list", box);
    btn?.setAttribute("aria-expanded", "false");
    if (list) list.hidden = true;
    if (restoreFocus) btn?.focus();
  });
}
const NO_FOOTER = ["/dashboard", "/chats", "/messages", "/notifications", "/login", "/register", "/payments", "/training/certificate"];
function renderFooter() {
  const f = $("#footer");
  if (!f) return;
  const curPath = PAGE.currentPath?.() || PAGE.section || "";
  if (PAGE.noFooter || NO_FOOTER.some((p) => curPath === p || curPath.startsWith(p + "/"))) {
    f.hidden = true;
    f.innerHTML = "";
    return;
  }
  f.hidden = false;
  f.innerHTML = `<div class="wrap"><div class="footer-grid">
    <div class="footer-brand">
      <a class="logo" href="${pageHref("/")}">${PAGE.textLogo ? "" : `<img src="${siteRoot()}assets/logo.png?v=2" alt="">`}<span>СОУС</span></a>
      <p>Профессиональное сообщество детейлинга, автосервиса и автомойки</p>
      <div class="footer-contacts"><a class="num" href="${SOUS_CONTACTS.tel}">${SOUS_CONTACTS.phone}</a><a href="mailto:${SOUS_CONTACTS.email}">${SOUS_CONTACTS.email}</a></div>
      <span class="footer-copy">© 2026 СОУС</span>
    </div>
    <nav class="footer-col" aria-label="Профессионалам">
      <b>Профессионалам</b>
      <a href="${pageHref("/vacancies")}">Вакансии и работа</a>
      <a href="${pageHref("/specialists")}">Специалисты и резюме</a>
      <a href="${pageHref("/supply-requests")}">Запросы студий на товары</a>
      <a href="${pageHref("/suppliers")}">Каталог поставщиков</a>
      <a href="${pageHref("/calculator")}">Калькулятор расхода химии</a>
    </nav>
    <nav class="footer-col" aria-label="Автовладельцам и сообщество">
      <b>Сервисы и сообщество</b>
      <a href="${pageHref("/companies")}">Точки сервиса</a>
      <a href="${pageHref("/orders")}">Заявки на услуги</a>
      <a href="${pageHref("/feed")}">Лента новостей</a>
      <a href="${pageHref("/blacklist")}">Чёрные списки</a>
      <a href="${pageHref("/training")}">Учебный центр</a>
    </nav>
    <nav class="footer-col" aria-label="Информация">
      <b>Информация</b>
      <a href="${pageHref("/sous-map")}">СОУС Карты</a>
      <a href="${pageHref("/contacts")}">Контакты</a>
      <a href="${pageHref("/terms")}" data-act="legal-go">Оферта</a>
      <a href="${pageHref("/privacy")}" data-act="legal-go">Конфиденциальность</a>
      <a href="${pageHref("/consent")}" data-act="legal-go">Согласие на обработку</a>
      <button type="button" class="link" style="text-align:left;font-size:13px" data-act="cookie-settings">Настройки cookie</button>
    </nav>
  </div></div>`;
}

/* ---------- Окна, вход, уведомления ---------- */
let modalPrevFocus = null;
function trapModalTab(e) {
  if (e.key !== "Tab") return;
  const root = $(".modal", $("#modal-root")) || $(".drawer");
  if (!root) return;
  const focusables = $$("a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex='-1'])", root)
    .filter((el) => el.offsetParent !== null && !el.closest("[inert]"));
  if (!focusables.length) return;
  const first = focusables[0], last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
document.addEventListener("keydown", trapModalTab);

function modalOpen() { return Boolean($("#modal-root > .backdrop:not(.is-closing)")); }
function openModal(html) {
  closeDD();
  unlockPhotoScroll();
  const root = $("#modal-root");
  if (!root) return;
  $$(".backdrop.is-closing", root).forEach((b) => b.remove());
  const existingBd = $(".backdrop:not(.is-closing)", root);
  if (!modalPrevFocus || !$(".modal", root)) modalPrevFocus = document.activeElement;
  ["#top", "#app", "#footer", "#proto-root"].forEach((s) => $(s)?.setAttribute("inert", ""));
  if (existingBd && !$(".lb-modal", existingBd)) {
    const dlg = $(".modal", existingBd);
    dlg.className = "modal is-swapping";
    dlg.innerHTML = html;
  } else {
    root.innerHTML = `<div class="backdrop" data-act="close-bg"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">${html}</div></div>`;
  }
  const h2 = $("#modal-root .m-head h2");
  if (h2 && !h2.id) h2.id = "modal-title";
  initSquishSwitches();
  const sheet = $("#modal-root .sheet-filters");
  const cityDD = $(".s-city .dd");
  if (sheet && cityDD && window.innerWidth <= 640 && !$('[data-dd="search-city"], [data-dd="sheet-city"]', sheet)) {
    const cityField = document.createElement("div");
    cityField.className = "field";
    cityField.innerHTML = `<span>Город</span>${dd({ key: "search-city", name: "city", value: cityDD.dataset.value || "Все города", options: DD["search-city"] || CITIES, iconName: "pin", label: "Город" })}`;
    sheet.prepend(cityField);
  }
  document.body.classList.add("lock");
  setTimeout(() => ($("#modal-root [autofocus]") || $("#modal-root .modal button, #modal-root .modal input"))?.focus(), 30);
}
function closeModal(immediate = false) {
  photoPreview = null;
  ["#top", "#app", "#footer", "#proto-root"].forEach((s) => $(s)?.removeAttribute("inert"));
  closeDD();
  document.body.classList.remove("lock");
  unlockPhotoScroll();
  if (modalPrevFocus && document.contains(modalPrevFocus)) modalPrevFocus.focus({ preventScroll: true });
  modalPrevFocus = null;
  if (!immediate && location.hash === "#/new" && typeof history?.replaceState === "function") {
    try { history.replaceState(null, "", "#/"); } catch {}
  }
  const bd = $("#modal-root > .backdrop:not(.is-closing)");
  if (!bd) return;
  if (immediate || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    bd.remove();
    return;
  }
  bd.classList.add("is-closing");
  finishRemove(bd, 260);
}
let photoPreview = null;
let photoPageScroll = null;

function lockPhotoScroll(scrollY) {
  photoPageScroll = scrollY;
  document.body.style.setProperty("--lb-page-top", `${-photoPageScroll}px`);
  document.body.classList.add("lb-scroll-lock");
}

function unlockPhotoScroll() {
  if (photoPageScroll === null) return;
  document.body.classList.remove("lb-scroll-lock");
  document.body.style.removeProperty("--lb-page-top");
  window.scrollTo({ top: photoPageScroll, behavior: "instant" });
  photoPageScroll = null;
}
let photoSwipeStart = null;

document.addEventListener("touchstart", (event) => {
  const touch = event.touches[0];
  photoSwipeStart = photoPreview && event.touches.length === 1 && event.target.closest(".lb-img")
    ? { x: touch.clientX, y: touch.clientY } : null;
}, { passive: true });
document.addEventListener("touchcancel", () => { photoSwipeStart = null; }, { passive: true });
document.addEventListener("touchend", (event) => {
  const start = photoSwipeStart;
  photoSwipeStart = null;
  if (!start) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - start.x;
  const dy = touch.clientY - start.y;
  if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)) stepPhotoPreview(dx < 0 ? 1 : -1);
}, { passive: true });

function openPhotoPreview(items, idx = 0) {
  if (!items.length) return;
  photoPreview = { items, idx: items[idx] ? idx : 0 };
  const multi = items.length > 1;
  const scrollY = window.scrollY;
  openModal(`<div class="lb-box">
    <h2 class="sr-only" id="modal-title">Просмотр фото</h2>
    <div class="lb-top">
      <span class="lb-cnt num" role="status"></span>
      <button type="button" class="lb-control" data-act="close" aria-label="Закрыть">${icon("x", "lg")}</button>
    </div>
    <div class="lb-stage${multi ? "" : " single"}">
      ${multi ? `<button type="button" class="lb-control lb-nav prev" data-act="lb-prev" aria-label="Предыдущее фото">${icon("back", "lg")}</button>` : ""}
      <img class="lb-img" alt="" draggable="false">
      ${multi ? `<button type="button" class="lb-control lb-nav next" data-act="lb-next" aria-label="Следующее фото">${icon("right", "lg")}</button>` : ""}
    </div>
    <div class="lb-cap"></div>
  </div>`);
  $("#modal-root .modal").classList.add("lb-modal");
  lockPhotoScroll(scrollY);
  updatePhotoPreview();
}

function updatePhotoPreview() {
  const { items, idx } = photoPreview;
  const { src, cap = "" } = items[idx];
  const dialog = $("#modal-root .lb-modal");
  const img = $(".lb-img", dialog);
  img.src = src;
  img.alt = cap;
  $(".lb-cnt", dialog).textContent = items.length > 1 ? `${idx + 1} / ${items.length}` : "";
  $(".lb-cap", dialog).textContent = cap;
}

function stepPhotoPreview(direction) {
  if (!photoPreview || photoPreview.items.length < 2 || !$("#modal-root .lb-modal")) return;
  const count = photoPreview.items.length;
  photoPreview.idx = (photoPreview.idx + direction + count) % count;
  updatePhotoPreview();
}
const mHead = (title, sub = "") => `<div class="m-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div><button class="btn sm ghost icon-only" data-act="close" aria-label="Закрыть">${icon("x", "lg")}</button></div>`;
function reviewsModal({ title = "Отзывы", rating = "", subtitle = "", reviews = [] }) {
  openModal(`${mHead(esc(title))}
    <div class="m-body">
      ${rating ? `<div class="rating-sum"><b class="num">${esc(rating)}</b><span>${subtitle}</span></div>` : ""}
      <div class="reviews-list">${reviews.map(([au, d, t]) => `<article class="review"><p>${esc(t)}</p><footer><b>${esc(au)}</b><span>${esc(d)}</span></footer></article>`).join("")}</div>
    </div>`);
  $("#modal-root .modal")?.classList.add("wide");
}

function saveAuthReturn() {
  try {
    if (PAGE.section === "/login" || PAGE.section === "/register") return;
    const ret = window.parent !== window
      ? `../${(PAGE.section || "dashboard").replace(/^\//, "")}/${location.hash || "#/"}`
      : location.href;
    sessionStorage.setItem("sous-auth-return", ret);
  } catch {}
}
/* Вход в момент действия: смотреть можно без регистрации, вход нужен для действия */
function authModal(kind, id) {
  const base = {
    login: ["Вход", ""],
    register: ["Вход", ""],
  };
  const custom = typeof PAGE.authText === "function" ? PAGE.authText(kind, id) : PAGE.authText?.[kind];
  const text = custom || base[kind] || base.login;
  const savedPhone = read("sous-auth-phone", "");
  state.pendingAction = { kind, id };
  const roleHint = PAGE.loginRole?.(state.pendingAction) || "";
  const regHref = `${pageHref("/login/#/register")}${roleHint ? `?role=${encodeURIComponent(roleHint)}` : ""}`;
  openModal(`${mHead(text[0], text[1])}
    <div class="m-body">
      <form class="auth-form" id="auth-form">
        <label class="field"><span>Телефон</span><input class="input" type="tel" name="phone" value="${esc(savedPhone)}" placeholder="+7 (999) 000-00-00" required autocomplete="tel"></label>
        <label class="field"><span>Пароль</span><input class="input" type="password" name="password" placeholder="Минимум 6 символов" required minlength="6" autocomplete="current-password"></label>
        <label class="check" style="align-items:flex-start;line-height:1.45;font-size:13px"><input type="checkbox" name="consentPd" required><span>Даю <a class="link accent" href="${pageHref("/consent")}" data-act="legal-go">согласие на обработку персональных данных</a> в соответствии с <a class="link accent" href="${pageHref("/privacy")}" data-act="legal-go">Политикой</a></span></label>
      </form>
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px">
        <a class="link" href="${pageHref("/login/#/sms")}" data-act="auth-full">По коду из СМС</a>
        <a class="link" href="${pageHref("/login/#/employee")}" data-act="auth-full">Вход сотрудника</a>
        <a class="link" href="${pageHref("/login/#/recover")}" data-act="auth-full">Забыли пароль?</a>
      </div>
    </div>
    <div class="m-foot"><a class="btn" href="${regHref}" data-act="auth-full">Регистрация</a><button class="btn primary" data-act="auth-login" autofocus>Войти</button></div>`);
}
function needAuth(kind, id) { if (state.role === "guest") { authModal(kind, id); return true; } return false; }

function toast(title, text = "", kind = "ok") {
  const el = document.createElement("div");
  el.className = "toast " + kind;
  const icoName = kind === "info" ? "info" : (kind === "warn" || kind === "err" || kind === "error") ? "warning" : "check";
  el.innerHTML = `${icon(icoName)}<div><b>${title}</b>${text ? `<span>${text}</span>` : ""}</div>`;
  $("#toast-root").appendChild(el);
  setTimeout(() => {
    if (!el.isConnected) return;
    el.classList.add("is-closing");
    finishRemove(el, 300);
  }, 3300);
}

/* ---------- Панель прототипа: роли и страницы (в продукт не входит) ---------- */
const pageStatus = (page) => page.status || "todo";
const ST_LABEL = { review: "На проверке", done: "Готово", wip: "В работе", todo: "Не начато" };
const PAGE_FILTERS = [["pages", "Страницы"], ["modals", "Модалки"]];
const VACANCY_DESIGNS = [
  { id: "sous-v3", title: "СОУС Финал (по умолчанию)" },
];
const VACANCY_DESIGNS_ARCHIVE = [
  { id: "sous-v2", title: "Нео-журнал" },
  { id: "sous-v2-steel", title: "Техно-мандарин" },
  { id: "sous-v2-amber", title: "Студийный" },
  { id: "sous-v2-poster", title: "Плакатный" },
  { id: "sous-v2-silk", title: "Мягкий шёлк" },
  { id: "sous-v2-dash", title: "Тёплый дашборд" },
  { id: "sous-fresh", title: "СОУС Свежий" },
  { id: "original-html", title: "Классика СОУС" },
  { id: "sprint", title: "Графит и медь" },
  { id: "redline", title: "Список и превью" },
  { id: "ember", title: "Витрина направлений" },
  { id: "editorial", title: "Афиша" },
  { id: "pillbox", title: "Нео-капсула" },
  { id: "bento", title: "Бенто-сетка" },
  { id: "crimson", title: "Киноварь" },
  { id: "proto-ref", title: "Оригинальный HTML" },
];
const ALL_VACANCY_DESIGNS = [...VACANCY_DESIGNS, ...VACANCY_DESIGNS_ARCHIVE];
const currentProtoPage = () => window.SOUS_PAGES.flatMap((group) => group.pages)
  .find((page) => page.path === (PAGE.currentPath?.() || PAGE.section));
const pageAvailable = (page) => page.href && ["review", "done"].includes(pageStatus(page));
const pageSearchText = (value) => value.toLowerCase().replaceAll("ё", "е");

const HOME_DESIGNS = [
  { id: "current", title: "Текущая версия" },
  { id: "graphite", title: "Вариант 1" },
  { id: "luminous", title: "Вариант 2" },
  { id: "bili", title: "Вариант 3" },
  { id: "aurora", title: "Вариант 4" },
];
function homeDesign() {
  if (PAGE.section !== "/") return "";
  const searchParam = new URLSearchParams(location.search).get("design");
  if (searchParam && HOME_DESIGNS.some((d) => d.id === searchParam)) return searchParam;
  const [, hashQuery = ""] = route().split("?");
  const hashParam = new URLSearchParams(hashQuery).get("design");
  if (hashParam && HOME_DESIGNS.some((d) => d.id === hashParam)) return hashParam;
  return "current";
}
function homeDesignHref(id) {
  const root = pageHref("/");
  if (id === "current") return root;
  if (window.parent !== window) return `../home/#/?design=${id}`;
  const base = location.protocol === "file:" && !root.endsWith(".html") ? `${root}index.html` : root;
  return `${base}?design=${id}`;
}

function vacancyDesign() {
  if (PAGE.section !== "/vacancies") return "";
  const [path, query] = route().split("?");
  const param = new URLSearchParams(query).get("design");
  if (param && ALL_VACANCY_DESIGNS.some((d) => d.id === param)) {
    state.lastVacancyDesign = param;
    return param;
  }
  if (path.startsWith("/v/") && state.lastVacancyDesign) return state.lastVacancyDesign;
  if (path === "/") state.lastVacancyDesign = "";
  return "";
}

function vacancyDesignsMarkup() {
  const curHome = homeDesign();
  const renderHomeItem = ({ id, title }) => {
    const active = PAGE.section === "/" && curHome === id;
    return `
    <li><a class="pp-design" data-act="page-go" href="${esc(homeDesignHref(id))}"${active ? ' aria-current="true"' : ""}>
      <span class="pp-swatch pp-swatch-home-${id}" aria-hidden="true"></span>
      <span><b>${title}</b></span>
      ${icon(active ? "check" : "right")}
    </a></li>`;
  };
  const current = vacancyDesign() || "sous-v3";
  const href = pageHref("/vacancies");
  const inArchive = VACANCY_DESIGNS_ARCHIVE.some((d) => d.id === current);
  const renderItem = ({ id, title }) => `
    <li><a class="pp-design" data-act="page-go" href="${id === "sous-v3" ? href : `${href}?design=${id}`}" ${id === current ? 'aria-current="true"' : ""}>
      <span class="pp-swatch pp-swatch-${id}" aria-hidden="true"></span>
      <span><b>${title}</b></span>
      ${icon(id === current ? "check" : "right")}
    </a></li>`;
  return `<section class="pp-designs" aria-label="Варианты дизайна главной">
    <h4>Главная</h4>
    <ul>${HOME_DESIGNS.map(renderHomeItem).join("")}</ul>
  </section>
  <section class="pp-designs" aria-label="Варианты дизайна вакансий">
    <h4>Вакансии</h4>
    <ul>${VACANCY_DESIGNS.map(renderItem).join("")}</ul>
    <details class="pp-archive"${inArchive ? " open" : ""}>
      <summary><span>Архив (${VACANCY_DESIGNS_ARCHIVE.length})</span>${icon("down", "chev")}</summary>
      <ul>${VACANCY_DESIGNS_ARCHIVE.map(renderItem).join("")}</ul>
    </details>
  </section>`;
}

function pageStatusDot(page) {
  const status = pageStatus(page);
  return `<span class="pp-status" title="${ST_LABEL[status]}"><i class="st st-${status}" aria-hidden="true"></i><span class="sr-only">${ST_LABEL[status]}</span></span>`;
}
function pageStatusLabel(page) {
  const status = pageStatus(page);
  return `<span class="pp-status"><i class="st st-${status}" aria-hidden="true"></i>${ST_LABEL[status]}</span>`;
}
function currentPageMarkup(page) {
  if (!page) return "";
  return `<div class="pp-now" aria-label="Текущий экран">
    <div class="pp-now-info">
      <span class="pp-now-kicker">Сейчас открыто</span>
      <span class="pp-now-title">${esc(page.title)}</span>
      <code class="pp-route">${esc(page.path)}</code>
    </div>
    <div class="pp-now-acts">
      <button type="button" class="pp-now-copy" data-act="pp-copy" title="Скопировать ссылку" aria-label="Скопировать ссылку">${icon("copy")}</button>
    </div>
  </div>`;
}
function pageRowHtml(page, isSub = false) {
  const status = pageStatus(page);
  const avail = pageAvailable(page);
  const stLabel = status === "review" ? "На проверке" : status === "done" ? "Готово" : "В плане";
  const content = `<span class="pp-row-main">
      <span class="pp-row-title">${esc(page.title)}</span>
      <code class="pp-route">${esc(page.path)}</code>
    </span>
    <span class="pp-row-st"><i class="st st-${status}" aria-hidden="true"></i>${stLabel}</span>`;
  return avail
    ? `<a class="pp-row ${isSub ? "pp-sub" : ""}" href="${esc(localHref(page.href))}" data-act="page-go" data-path="${esc(page.path)}">${content}</a>`
    : `<div class="pp-row ${isSub ? "pp-sub" : ""} pp-unavailable">${content}</div>`;
}
function isSubPage(page) {
  return page.path.includes("/:") || ["/resume/new", "/promos/my", "/promos/scan"].includes(page.path);
}
function modalRowHtml(modal) {
  return `<a class="pp-row" href="${esc(localHref(modal.href))}" data-act="page-go" data-path="${esc(modal.path)}">
    <span class="pp-row-main">
      <span class="pp-row-title">${esc(modal.title)}</span>
      <code class="pp-route">${esc(modal.path)} (${esc(modal.hint)})</code>
    </span>
    <span class="pp-row-st"><i class="st st-review" aria-hidden="true"></i>Модалка</span>
  </a>`;
}
function pageFilterCounts() {
  const all = window.SOUS_PAGES.flatMap((g) => g.pages);
  const modals = (window.SOUS_MODALS || []).flatMap((g) => g.modals);
  return {
    pages: all.length,
    modals: modals.length,
  };
}
function pageListMarkup() {
  const filter = state.pageFilter || "pages";
  const query = pageSearchText(state.pageQuery || "").trim().split(/\s+/).filter(Boolean);
  if (filter === "modals") {
    const groups = (window.SOUS_MODALS || []).map((group) => {
      const modals = group.modals.filter((m) => {
        if (!query.length) return true;
        const text = pageSearchText(`${m.title} ${m.path} ${m.hint}`);
        return query.every((word) => text.includes(word));
      });
      if (!modals.length) return "";
      return `<section class="pp-group"><h4>${esc(group.title)}</h4><ul>${modals.map((m) => `<li class="pp-node">${modalRowHtml(m)}</li>`).join("")}</ul></section>`;
    }).join("");
    return groups || `<p class="pp-empty" role="status">Ничего не найдено</p>`;
  }
  const current = currentProtoPage();
  const groups = window.SOUS_PAGES.map((group) => {
    const pages = group.pages.filter((page) => {
      if (page === current) return false;
      if (!query.length) return true;
      const text = pageSearchText(`${page.title} ${page.path}`);
      return query.every((word) => text.includes(word));
    });
    if (!pages.length) return "";
    let itemsHtml = "";
    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      if (!isSubPage(p)) {
        const subs = [];
        while (i + 1 < pages.length && isSubPage(pages[i + 1])) {
          subs.push(pages[++i]);
        }
        itemsHtml += `<li class="pp-node">${pageRowHtml(p, false)}${subs.length ? `<div class="pp-subs">${subs.map((s) => pageRowHtml(s, true)).join("")}</div>` : ""}</li>`;
      } else {
        itemsHtml += `<li class="pp-node"><div class="pp-subs">${pageRowHtml(p, true)}</div></li>`;
      }
    }
    return `<section class="pp-group"><h4>${esc(group.title)}</h4><ul>${itemsHtml}</ul></section>`;
  }).join("");
  return groups || `<p class="pp-empty" role="status">Ничего не найдено</p>`;
}
function refreshPageList() {
  const list = $(".pp-list");
  if (!list) return;
  const focusedPath = list.contains(document.activeElement) && document.activeElement.dataset.path;
  list.innerHTML = pageListMarkup();
  if (focusedPath) {
    const row = $$("[data-path]", list).find((link) => link.dataset.path === focusedPath);
    (row || $(".pp-search input"))?.focus({ preventScroll: true });
  }
}
function pagesPanel() {
  const filter = state.pageFilter || "pages";
  const design = state.pagePanelTab === "design";
  const counts = pageFilterCounts();
  return `<section class="pages-panel" id="pages-panel" role="dialog" aria-label="Страницы и дизайн прототипа">
    <div class="pp-head">
      <div class="pp-title">
        <h3>Страницы</h3>
        <div class="pp-tabs" role="group" aria-label="Раздел панели">
          <button data-act="pp-tab" data-tab="pages" aria-pressed="${!design}">Экраны</button>
          <button data-act="pp-tab" data-tab="design" aria-pressed="${design}">Дизайн</button>
        </div>
        <button class="btn sm icon-only" data-act="pages" aria-label="Закрыть страницы">${icon("x")}</button>
      </div>
      ${design ? "" : `<div class="pp-bar">
        <label class="pp-search">${icon("search")}<input type="search" aria-label="Поиск страниц" placeholder="Название или /путь" value="${esc(state.pageQuery || "")}"></label>
        <div class="pp-filters" role="group" aria-label="Какие страницы показать">
          ${PAGE_FILTERS.map(([value, label]) => `<button data-act="pp-filter" data-filter="${value}" aria-pressed="${filter === value}">${label}<span class="pp-fcount num">${counts[value]}</span></button>`).join("")}
        </div>
      </div>`}
    </div>
    <div class="pp-scroll">${design ? vacancyDesignsMarkup() : `${currentPageMarkup(currentProtoPage())}<div class="pp-list">${pageListMarkup()}</div>`}</div>
  </section>`;
}
function dlPanel() {
  const isBundled = window.parent !== window;
  const cur = currentProtoPage();
  const pageTitle = cur ? cur.title : PAGE.section.replace(/^\//, "");
  return `<section class="dl-panel" role="dialog" aria-label="Скачать HTML">
    <div class="dl-head"><h3>Скачать HTML</h3><button class="btn sm icon-only" data-act="dl-menu" aria-label="Закрыть">${icon("x")}</button></div>
    ${isBundled ? `<button type="button" class="dl-item dl-main" data-act="dl-self"><span><b>Весь проект одним файлом</b><small>sous-all.html</small></span>${icon("download")}</button>`
      : `<button type="button" class="dl-item dl-main" data-act="dl-live"><span><b>Весь проект одним файлом</b><small>Соберётся из текущей версии сайта</small></span>${icon("download")}</button>`}
    <button type="button" class="dl-item" data-act="dl-page"><span><b>Активная страница</b><small>${esc(pageTitle)}${isBundled ? "" : ", из текущей версии"}</small></span>${icon("download")}</button>
  </section>`;
}
function renderProto() {
  const root = $("#proto-root");
  if (!root) return;
  const hints = PAGE.roleHints || {};
  const pagesFocused = document.activeElement?.matches(".proto-pages");
  root.innerHTML = `<div class="proto">
    ${state.protoOpen ? `<section class="proto-panel"><h3>Роль пользователя</h3><p>Служебная панель прототипа. Показывает, как страница меняется для каждой роли</p>
      <div class="roles">${Object.entries(ROLES).map(([id, r]) => `<button data-act="role" data-role="${id}" aria-pressed="${state.role === id}">${r.label}<span>${hints[id] || ""}</span></button>`).join("")}</div>
      ${state.role !== "guest" ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:10px"><span style="font-size:12px;color:var(--text-3)">Подписка (демо)</span><button type="button" class="btn sm" data-act="proto-sub" aria-pressed="${state.subActive}">${state.subActive ? "Активна" : "Нет подписки"}</button></div>` : ""}
    </section>` : ""}
    ${state.dlOpen ? dlPanel() : ""}
    ${state.pagesOpen ? pagesPanel() : ""}
    <button class="proto-dl" data-act="dl-menu" aria-label="Скачать" title="Скачать" aria-expanded="${Boolean(state.dlOpen)}">${icon("download")}</button>
    <button class="proto-pages" data-act="pages" aria-label="Страницы" title="Страницы" aria-expanded="${state.pagesOpen}"${state.pagesOpen ? ' aria-controls="pages-panel"' : ""}>${icon("pages")}</button>
    <button class="proto-btn" data-act="proto" aria-label="Роль: ${ROLES[state.role].label}" aria-expanded="${state.protoOpen}">${ROLES[state.role].label}${icon("down")}</button>
  </div>`;
  if (pagesFocused) $(".proto-pages").focus({ preventScroll: true });
}
function togglePages() {
  state.pagesOpen = !state.pagesOpen;
  state.protoOpen = false;
  state.dlOpen = false;
  state.pageQuery = "";
  state.pageFilter = "pages";
  renderProto();
  $(state.pagesOpen ? ".pages-panel [data-act=pages]" : ".proto-pages")?.focus({ preventScroll: true });
}
function filterPages() {
  refreshPageList();
  const scroll = $(".pp-scroll"), list = $(".pp-list");
  if (scroll && list) scroll.scrollTop = Math.min(scroll.scrollTop, list.offsetTop);
}
document.addEventListener("input", (event) => {
  if (!event.target.matches(".pp-search input")) return;
  state.pageQuery = event.target.value;
  filterPages();
});

/* ---------- Рендер ---------- */
function syncMobileSearchFilters() {
  const search = $(".search");
  const tbBtn = $(".toolbar .filters-btn");
  if (!search || !tbBtn) return;
  $(".s-filter-btn", search)?.remove();
  const badge = $(".badge-n", tbBtn);
  const badgeHtml = badge ? `<span class="badge-n num">${badge.textContent}</span>` : "";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn sm filters-btn s-filter-btn";
  btn.dataset.act = "sheet";
  btn.setAttribute("aria-label", "Фильтры");
  btn.innerHTML = icon("sliders") + badgeHtml;
  const city = $(".s-city", search);
  if (city) city.after(btn); else search.appendChild(btn);

  const design = document.documentElement.dataset.vacancyDesign || "";
  const hasSidebar = design === "sous-fresh" || design === "sprint" || design === "crimson";
  if (!hasSidebar && !search.closest(".reference-tools")) {
    const tools = document.createElement("div");
    tools.className = "reference-tools";
    search.parentNode.insertBefore(tools, search);
    tools.appendChild(search);
    const dBtn = document.createElement("button");
    dBtn.type = "button";
    dBtn.className = "btn";
    dBtn.dataset.act = "sheet";
    dBtn.innerHTML = `${icon("sliders")}Фильтры${badgeHtml}`;
    tools.appendChild(dBtn);
  }
}
function jellyRadio({ id, items, value, ariaLabel = "Варианты", size = "md" } = {}) {
  const cur = value ?? items[0]?.value ?? "";
  return `<div class="jelly-radio" data-jr="${esc(id)}" data-value="${esc(cur)}" data-size="${esc(size)}" role="radiogroup" aria-label="${esc(ariaLabel)}">${items.map((it, i) => {
    const on = it.value === cur;
    return `<button type="button" class="jelly-radio__chip" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-act="jr-pick" data-jr-id="${esc(id)}" data-v="${esc(it.value)}" data-i="${i}" data-on="${on}"${it.disabled ? " disabled" : ""}><span class="jelly-radio__skin">${it.icon ? `<span class="jelly-radio__icon">${icon(it.icon)}</span>` : ""}<span class="jelly-radio__label">${esc(it.label)}</span></span></button>`;
  }).join("")}</div>`;
}
function applyJellyRadio(group, selIdx, instant = false) {
  if (!group) return;
  const chips = $$(".jelly-radio__chip", group);
  if (!chips.length) return;
  const swell = 0.14, barge = 4, shrink = 0.04, stagger = 22;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const selEl = chips[selIdx];
  const push = ((selEl?.offsetWidth || 64) * swell) / 2 + barge;
  const maxW = Math.max(0, ...chips.map((c) => c.offsetWidth || 0));
  group.style.setProperty("--jr-pad-x", `${Math.ceil((maxW * swell * 1.2) / 2 + barge) + 4}px`);
  chips.forEach((chip, i) => {
    const on = i === selIdx;
    const far = Math.abs(i - selIdx);
    const dir = Math.sign(i - selIdx);
    const x = dir * push;
    const s = on ? 1 + swell : 1 - shrink;
    chip.dataset.on = String(on);
    chip.setAttribute("aria-checked", String(on));
    chip.tabIndex = on ? 0 : -1;
    chip.style.setProperty("--jr-delay", instant || reduce ? "0ms" : `${far * stagger}ms`);
    chip.style.setProperty("--jr-x", `${x}px`);
    chip.style.setProperty("--jr-s", String(s));
  });
}
function initJellyRadios() {
  $$(".jelly-radio[data-jr]").forEach((group) => {
    const val = group.dataset.value;
    const chips = $$(".jelly-radio__chip", group);
    const idx = Math.max(0, chips.findIndex((c) => c.dataset.v === val));
    applyJellyRadio(group, idx, true);
  });
}
function setJellyRadio(id, val, instant = false) {
  const group = $(`.jelly-radio[data-jr="${id}"]`);
  if (!group) return;
  group.dataset.value = val;
  const chips = $$(".jelly-radio__chip", group);
  const idx = chips.findIndex((c) => c.dataset.v === val);
  if (idx >= 0) applyJellyRadio(group, idx, instant);
}

function rsKey(tabs, idx) {
  return tabs.getAttribute("aria-label") || `tabs-${idx}`;
}
function rsAnimateThumb(tabs, thumb, fromL, fromW, toL, toW, toT, toH) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  clearTimeout(thumb._rsTimer);
  if (toT !== undefined) {
    thumb.style.top = `${toT}px`;
    thumb.style.height = `${toH}px`;
    thumb.style.bottom = "auto";
  }
  if (reduce) {
    thumb.style.transition = "none";
    thumb.style.left = `${toL}px`;
    thumb.style.width = `${toW}px`;
    return;
  }
  thumb.style.transition = "none";
  thumb.style.left = `${fromL}px`;
  thumb.style.width = `${fromW}px`;
  void thumb.offsetWidth;
  thumb.style.transition = "";
  const stretchL = Math.min(fromL, toL);
  const stretchW = Math.max(fromL + fromW, toL + toW) - stretchL;
  requestAnimationFrame(() => {
    thumb.style.left = `${stretchL}px`;
    thumb.style.width = `${stretchW}px`;
    thumb._rsTimer = setTimeout(() => {
      thumb.style.left = `${toL}px`;
      thumb.style.width = `${toW}px`;
    }, 95);
  });
}
function initRubberSegments() {
  state._rsPrev = state._rsPrev || {};
  $$(".tabs").forEach((tabs, tIdx) => {
    const items = $$(".tab", tabs);
    if (items.length < 2) return;
    if (getComputedStyle(tabs).display === "none") return;
    tabs.classList.add("is-rs");
    let thumb = $(".tabs-thumb", tabs);
    if (!thumb) {
      thumb = document.createElement("span");
      thumb.className = "tabs-thumb";
      thumb.setAttribute("aria-hidden", "true");
      tabs.prepend(thumb);
    }
    const key = rsKey(tabs, tIdx);
    const curIdx = Math.max(0, items.findIndex((b) => b.getAttribute("aria-selected") === "true"));
    items.forEach((b, i) => { b.tabIndex = i === curIdx ? 0 : -1; });
    const curBtn = items[curIdx];
    const toL = curBtn.offsetLeft, toW = curBtn.offsetWidth, toT = curBtn.offsetTop, toH = curBtn.offsetHeight;
    const prev = state._rsPrev[key];
    state._rsPrev[key] = { idx: curIdx, l: toL, w: toW };
    if (prev && prev.idx !== curIdx && prev.w > 0 && toW > 0) {
      rsAnimateThumb(tabs, thumb, prev.l, prev.w, toL, toW, toT, toH);
    } else if (toW > 0) {
      thumb.style.transition = "none";
      thumb.style.left = `${toL}px`;
      thumb.style.width = `${toW}px`;
      thumb.style.top = `${toT}px`;
      thumb.style.height = `${toH}px`;
      thumb.style.bottom = "auto";
      requestAnimationFrame(() => { thumb.style.transition = ""; });
    }
    if (tabs.scrollWidth > tabs.clientWidth + 2 && curBtn) {
      const pad = 8;
      const left = curBtn.offsetLeft - pad;
      const right = curBtn.offsetLeft + curBtn.offsetWidth + pad;
      if (left < tabs.scrollLeft) {
        tabs.scrollTo({ left: Math.max(0, left), behavior: prev ? "smooth" : "auto" });
      } else if (right > tabs.scrollLeft + tabs.clientWidth) {
        tabs.scrollTo({ left: right - tabs.clientWidth, behavior: prev ? "smooth" : "auto" });
      }
    }
    if (tabs.dataset.rsBound) return;
    tabs.dataset.rsBound = "1";
    let drag = null;
    tabs.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const btn = e.target.closest(".tab");
      if (!btn) return;
      const all = $$(".tab", tabs);
      const bIdx = all.indexOf(btn);
      const aIdx = all.findIndex((b) => b.getAttribute("aria-selected") === "true");
      if (bIdx === aIdx) {
        drag = { id: e.pointerId, x0: e.clientX, l0: btn.offsetLeft, w: btn.offsetWidth, live: false, hist: [[e.timeStamp, e.clientX]] };
        try { tabs.setPointerCapture(e.pointerId); } catch {}
      } else {
        btn.dataset.pressed = "";
      }
    });
    tabs.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      drag.hist.push([e.timeStamp, e.clientX]);
      if (drag.hist.length > 8) drag.hist.shift();
      if (!drag.live) {
        if (Math.abs(dx) < 5) return;
        drag.live = true;
        tabs.dataset.held = "";
      }
      const maxL = tabs.scrollWidth - drag.w - 4;
      const raw = drag.l0 + dx;
      const clamped = raw < 4 ? 4 + (raw - 4) * 0.35 : raw > maxL ? maxL + (raw - maxL) * 0.35 : raw;
      thumb.style.transition = "none";
      thumb.style.left = `${clamped}px`;
      thumb.style.width = `${drag.w}px`;
    });
    const endDrag = (e) => {
      $$(".tab[data-pressed]", tabs).forEach((b) => delete b.dataset.pressed);
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      delete tabs.dataset.held;
      thumb.style.transition = "";
      if (!d.live) return;
      const recent = d.hist.filter(([t]) => e.timeStamp - t <= 100);
      const v = recent.length >= 2 ? ((recent[recent.length - 1][1] - recent[0][1]) / Math.max(8, recent[recent.length - 1][0] - recent[0][0])) * 1000 : 0;
      const all = $$(".tab", tabs);
      const curL = parseFloat(thumb.style.left) || d.l0;
      const targetCenter = curL + d.w / 2 + Math.max(-120, Math.min(120, v * 0.12));
      let best = 0;
      all.forEach((b, i) => {
        const cBest = all[best].offsetLeft + all[best].offsetWidth / 2;
        const cI = b.offsetLeft + b.offsetWidth / 2;
        if (Math.abs(cI - targetCenter) < Math.abs(cBest - targetCenter)) best = i;
      });
      const target = all[best];
      if (target && target.getAttribute("aria-selected") !== "true") {
        target.click();
      } else if (target) {
        rsAnimateThumb(tabs, thumb, curL, d.w, target.offsetLeft, target.offsetWidth);
      }
    };
    tabs.addEventListener("pointerup", endDrag);
    tabs.addEventListener("pointercancel", endDrag);
  });
}
window.addEventListener("resize", () => initRubberSegments());
document.fonts?.ready?.then(() => initRubberSegments());

function ssKey(inp, idx) {
  return inp.dataset.filter || inp.dataset.filterBool || inp.dataset.act || inp.dataset.actChange || inp.dataset.priv || `sw-${idx}`;
}
function ssAnimateThumb(sw, fromOn, toOn) {
  const thumb = $(".squish-switch__thumb", sw);
  if (!thumb) return;
  const fromX = fromOn ? 23 : 3, toX = toOn ? 23 : 3;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  clearTimeout(sw._ssTimer);
  if (reduce) {
    sw.classList.remove("is-moving");
    thumb.style.setProperty("--ss-x", `${toX}px`);
    sw.toggleAttribute("data-on", toOn);
    return;
  }
  thumb.style.transition = "none";
  thumb.style.setProperty("--ss-x", `${fromX}px`);
  sw.toggleAttribute("data-on", fromOn);
  void thumb.offsetWidth;
  thumb.style.transition = "";
  requestAnimationFrame(() => {
    sw.classList.add("is-moving");
    sw.toggleAttribute("data-on", toOn);
    thumb.style.setProperty("--ss-x", `${toX}px`);
    sw._ssTimer = setTimeout(() => sw.classList.remove("is-moving"), 130);
  });
}
function initSquishSwitches() {
  state._ssPrev = state._ssPrev || {};
  $$("input.switch").forEach((inp, idx) => {
    let wrap = inp.closest(".squish-wrap");
    if (!wrap) {
      wrap = document.createElement("span");
      wrap.className = "squish-wrap";
      inp.parentNode.insertBefore(wrap, inp);
      wrap.appendChild(inp);
      inp.classList.add("sr-only");
      const sw = document.createElement("span");
      sw.className = "squish-switch";
      sw.setAttribute("aria-hidden", "true");
      sw.innerHTML = `<span class="squish-switch__track"><span class="squish-switch__thumb"></span></span>`;
      wrap.appendChild(sw);
    }
    const sw = $(".squish-switch", wrap);
    const thumb = $(".squish-switch__thumb", sw);
    const key = ssKey(inp, idx);
    const on = !!inp.checked;
    const prev = state._ssPrev[key];
    state._ssPrev[key] = on;
    if (prev !== undefined && prev !== on) {
      ssAnimateThumb(sw, prev, on);
    } else {
      sw.toggleAttribute("data-on", on);
      thumb?.style.setProperty("--ss-x", `${on ? 23 : 3}px`);
    }
    if (!sw.dataset.ssBound) {
      sw.dataset.ssBound = "1";
      let grip = null;
      sw.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || inp.disabled) return;
        e.preventDefault();
        const rect = sw.getBoundingClientRect();
        grip = { id: e.pointerId, startX: e.clientX, moved: false, rect, on0: inp.checked };
        try { sw.setPointerCapture(e.pointerId); } catch {}
        sw.dataset.held = "";
      });
      sw.addEventListener("pointermove", (e) => {
        if (!grip || e.pointerId !== grip.id) return;
        if (!grip.moved && Math.abs(e.clientX - grip.startX) > 4) grip.moved = true;
        if (!grip.moved) return;
        const x = Math.max(3, Math.min(23, (e.clientX - grip.rect.left) - 9));
        thumb?.getAnimations?.().forEach((a) => a.cancel());
        thumb?.style.setProperty("--ss-x", `${x}px`);
        const nextOn = x > 13;
        sw.toggleAttribute("data-on", nextOn);
        if (nextOn !== inp.checked) {
          inp.checked = nextOn;
          state._ssPrev[key] = nextOn;
          inp.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
      const up = (e) => {
        if (!grip || e.pointerId !== grip.id) return;
        const g = grip; grip = null;
        delete sw.dataset.held;
        if (!g.moved) {
          inp.checked = !g.on0;
          state._ssPrev[key] = inp.checked;
          ssAnimateThumb(sw, g.on0, inp.checked);
          inp.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
          ssAnimateThumb(sw, !inp.checked, inp.checked);
        }
      };
      sw.addEventListener("pointerup", up);
      sw.addEventListener("pointercancel", up);
      sw.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); });
    }
  });
}
document.addEventListener("change", (e) => {
  const inp = e.target.closest?.("input.switch");
  if (!inp) return;
  const wrap = inp.closest(".squish-wrap");
  const sw = wrap && $(".squish-switch", wrap);
  if (!sw) return;
  const idx = $$("input.switch").indexOf(inp);
  const key = ssKey(inp, idx);
  const prev = state._ssPrev?.[key];
  state._ssPrev = state._ssPrev || {};
  state._ssPrev[key] = inp.checked;
  if (prev !== undefined && prev !== inp.checked) ssAnimateThumb(sw, prev, inp.checked);
  else {
    sw.toggleAttribute("data-on", inp.checked);
    $(".squish-switch__thumb", sw)?.style.setProperty("--ss-x", `${inp.checked ? 23 : 3}px`);
  }
});

let searchTimer = 0, revealObs = null, pageEnterPending = false, pageEnterTimer = 0;
function triggerPageEnter() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
  pageEnterPending = true;
}
function initScrollReveal(isEnter = false) {
  const app = $("#app");
  if (!app) return;
  if (!isEnter || typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
    $$("#app .panel, #app .related, #app .review").forEach((el) => {
      if (!el.dataset.reveal) el.dataset.reveal = "in";
    });
    return;
  }
  if (!revealObs) {
    revealObs = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        en.target.dataset.reveal = "in";
        revealObs.unobserve(en.target);
      }
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.04 });
  }
  const vh = window.innerHeight || 800;
  $$("#app .panel, #app .related, #app .review").forEach((el) => {
    if (el.dataset.reveal) return;
    const rect = el.getBoundingClientRect();
    if (rect.top > vh * 0.94 && rect.height > 0) {
      el.dataset.reveal = "wait";
      revealObs.observe(el);
    } else {
      el.dataset.reveal = "in";
    }
  });
}
document.addEventListener("input", (e) => {
  if (!e.target.matches?.('#q, #mq, #cq, #adm-q, input[type="search"]')) return;
  const app = $("#app");
  if (!app) return;
  app.classList.add("is-searching");
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => app.classList.remove("is-searching"), 360);
}, true);

function render() {
  const act = document.activeElement;
  const focusId = act && (act.tagName === "INPUT" || act.tagName === "TEXTAREA") && act.id ? act.id : "";
  const selA = focusId ? act.selectionStart : null, selB = focusId ? act.selectionEnd : null;
  const app = $("#app");
  const isEnter = pageEnterPending;
  pageEnterPending = false;
  clearTimeout(pageEnterTimer);
  if (app) {
    if (isEnter && !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      app.classList.add("is-entering");
      pageEnterTimer = setTimeout(() => $("#app")?.classList.remove("is-entering"), 1450);
    } else {
      app.classList.remove("is-entering");
    }
  }
  renderHeader(); renderFooter(); renderProto(); PAGE.render(); syncMobileSearchFilters(); initJellyRadios(); initRubberSegments(); initSquishSwitches(); initScrollReveal(isEnter);
  if (focusId) {
    const next = document.getElementById(focusId);
    if (next) {
      next.focus({ preventScroll: true });
      if (selA !== null && typeof next.setSelectionRange === "function") try { next.setSelectionRange(selA, selB); } catch {}
    }
  }
}
function setRole(role) {
  SousStore.switchDemoRole(role);
  state.role = role;
  state.subActive = SousStore.getProfileSub().active;
  render();
}

/* ---------- События ---------- */
document.addEventListener("keydown", (e) => {
  if (photoPreview && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
    e.preventDefault();
    stepPhotoPreview(e.key === "ArrowRight" ? 1 : -1);
    return;
  }
  const tab = e.target.closest?.('[role="tablist"] [role="tab"]');
  if (tab) {
    const list = tab.closest('[role="tablist"]');
    const tabs = $$('[role="tab"]', list).filter((t) => !t.disabled);
    const idx = tabs.indexOf(tab);
    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabs.length - 1;
    if (nextIdx >= 0 && tabs[nextIdx]) {
      e.preventDefault();
      tabs[nextIdx].focus();
      tabs[nextIdx].click();
      return;
    }
  }
  if (ddOpen?.dp) {
    if (dpKey(e)) return;
    if (e.key === "Escape") { const b = $(".dd-btn", ddOpen.el); closeDD(); b.focus(); return; }
  } else if (ddOpen) {
    const opts = $$(".dd-opt", ddOpen.pop), i = opts.findIndex((o) => o.classList.contains("active"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!opts.length) return;
      const n = opts[(Math.max(0, i) + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length];
      opts.forEach((o) => o.classList.remove("active")); n.classList.add("active"); n.scrollIntoView({ block: "nearest" });
      return;
    }
    if (e.key === "Enter") { e.preventDefault(); if (opts[i >= 0 ? i : 0]) pickDD(opts[i >= 0 ? i : 0].dataset.v); return; }
    if (e.key === "Escape" || e.key === "Tab") { const b = $(".dd-btn", ddOpen.el); closeDD(); if (e.key === "Escape") { b.focus(); return; } }
  } else if (e.key === "ArrowDown" && e.target.classList?.contains("dd-btn")) {
    e.preventDefault(); const box = e.target.closest(".dd");
    if (box.classList.contains("dp")) { openDP(box); $(`.dp-day[tabindex="0"]`, ddOpen.pop)?.focus(); } else openDD(box);
    return;
  }
  if (e.key === "Escape") {
    if ($(".sec-dd.open")) { closeSecDD(true); return; }
    if (state.pagesOpen) { togglePages(); return; }
    closeModal(); closeDrawer(); closeNav();
  }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches?.('[role="button"][data-act]')) {
    e.preventDefault();
    e.target.click();
  }
});

function downloadHtmlFile(filename, html) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const safeScriptTag = (code) => "<" + "script>\n" + code.replace(/<\/script>/gi, "<\\/script>") + "\n</" + "script>";
async function buildLiveBundle(dirs) {
  const getText = (u) => fetch(u, { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(u); return r.text(); });
  const [sharedCss, pagesJs, sousJs, designsCss, logoBlob, ...rawPages] = await Promise.all([
    getText("../shared/sous.css"),
    getText("../shared/pages.js"),
    getText("../shared/sous.js"),
    dirs.includes("vacancies") ? getText("../vacancies/designs.css") : Promise.resolve(""),
    fetch("../assets/logo.png", { cache: "no-store" }).then((r) => r.blob()),
    ...dirs.map((d) => getText(`../${d}/index.html`)),
  ]);
  const logoUri = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(logoBlob); });
  const bundled = {};
  dirs.forEach((d, i) => {
    bundled[d] = rawPages[i]
      .replace(/<link\s+rel="stylesheet"\s+href="\.\.\/shared\/sous\.css(?:\?v=[^"]*)?"\s*>/, () => `<style>\n${sharedCss}\n</style>`)
      .replace(/<link\s+rel="stylesheet"\s+href="designs\.css(?:\?v=[^"]*)?"\s*>/, () => `<style>\n${designsCss}\n</style>`)
      .replace(/<script\s+src="\.\.\/shared\/pages\.js(?:\?v=[^"]*)?"\s*><\/script>/, () => safeScriptTag(pagesJs))
      .replace(/<script\s+src="\.\.\/shared\/sous\.js(?:\?v=[^"]*)?"\s*><\/script>/, () => safeScriptTag(sousJs))
      .replaceAll("../assets/logo.png", logoUri);
  });
  return bundled;
}

const SHARED_ACTIONS = {
  "num-step": (el) => {
    const box = el.closest(".num-step"), inp = $("input", box);
    if (!inp) return;
    const min = Number(box.dataset.min ?? 1), max = Number(box.dataset.max ?? 99999), step = Number(box.dataset.step ?? 1);
    const cur = parseInt(String(inp.value).replace(/\D/g, ""), 10);
    const next = Math.min(max, Math.max(min, (Number.isFinite(cur) ? cur : min) + Number(el.dataset.d) * step));
    inp.value = String(next);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
  },
  dd: (el) => { const box = el.closest(".dd"); ddOpen?.el === box ? closeDD() : openDD(box); },
  "dd-opt": (el) => pickDD(el.dataset.v),
  dp: (el) => { const box = el.closest(".dd"); ddOpen?.el === box ? closeDD() : openDP(box); },
  "dp-day": (el) => pickDP(el.dataset.v),
  "dp-month": (el) => { const d = parseDate(ddOpen.focus); d.setDate(1); d.setMonth(d.getMonth() + Number(el.dataset.v)); const v = isoDate(d); ddOpen.focus = dpAllowed(ddOpen.el, v) ? v : ddOpen.el.dataset.min; renderDP(); },
  nav: (el) => { const item = el.closest(".nav-item"); const open = !item.classList.contains("open"); closeNav(); if (open) { item.classList.add("open"); el.setAttribute("aria-expanded", "true"); } },
  theme: () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    write("sous-design-theme", next);
    renderHeader();
  },
  burger: mobileMenu,
  "jr-pick": (el) => {
    const group = el.closest(".jelly-radio");
    if (!group || el.disabled) return;
    const id = group.dataset.jr, val = el.dataset.v, idx = Number(el.dataset.i);
    if (group.dataset.value === val) return;
    group.dataset.value = val;
    applyJellyRadio(group, idx, false);
    PAGE.onJelly?.(id, val, idx);
  },
  "sec-dd": (el) => {
    const box = el.closest(".sec-dd");
    if (!box) return;
    const open = !box.classList.contains("open");
    closeSecDD(false);
    if (open) {
      box.classList.add("open");
      el.setAttribute("aria-expanded", "true");
      const list = $(".sec-dd-list", box);
      if (list) list.hidden = false;
    }
  },
  "drawer-go": () => { closeDrawer(); },
  verification: (el, e) => {
    e.preventDefault();
    e.stopPropagation();
    const kind = el.dataset.kind || "company";
    const [title, detail] = VERIFIED[kind] || VERIFIED.company;
    if (window.innerWidth > 860 && matchMedia("(hover: hover)").matches) {
      showVMarkTip(el);
      return;
    }
    hideVMarkTip();
    const host = el.closest(".card,.d-head,.dash-head,.panel,.post,.map-card,.c-hero");
    const entityEl = host?.querySelector("h1,h2,h3,.post-author b,.c-org b");
    let entity = "";
    if (entityEl) {
      const clone = entityEl.cloneNode(true);
      clone.querySelectorAll(".v-mark,.v-tip").forEach((n) => n.remove());
      entity = clone.textContent.trim();
    }
    openModal(`${mHead(esc(title), entity ? esc(entity) : "")}<div class="m-body"><p class="prose">${esc(detail)}</p></div><div class="m-foot"><button type="button" class="btn primary" data-act="close">Понятно</button></div>`);
  },
  "m-acc": (el) => { const acc = el.closest(".m-acc"); const open = acc.classList.toggle("open"); el.setAttribute("aria-expanded", open); $(".m-acc-body", acc)?.toggleAttribute("inert", !open); },
  "close-drawer": closeDrawer,
  login: (el, e) => { e.preventDefault(); closeDrawer(); authModal("login"); },
  register: () => { closeDrawer(); saveAuthReturn(); location.href = pageHref("/login/#/register"); },
  "legal-go": () => {
    try { sessionStorage.setItem("sous-legal-return", location.href); } catch {}
  },
  "auth-full": () => {
    try {
      const ph = $("#auth-form input[name=phone]")?.value?.trim();
      if (ph) write("sous-auth-phone", ph);
    } catch {}
    saveAuthReturn();
  },
  "auth-login": () => {
    const f = $("#auth-form");
    const phEl = $("#auth-form input[name=phone]");
    if (phEl) phEl.setCustomValidity("");
    if (f && !f.reportValidity()) return;
    const p = state.pendingAction || {};
    const ph = phEl?.value?.trim() || "";
    if (!isValidRuPhone(ph)) {
      if (phEl) {
        phEl.setCustomValidity("Введите корректный российский номер (+7 и 10 цифр)");
        phEl.reportValidity();
      }
      return;
    }
    let picked = null;
    const hits = SousStore.findProfilesByPhone(ph);
    if (hits.length) picked = hits[0];
    if (picked) {
      SousStore.loginAsProfile(picked.id);
      state.role = picked.role;
      state.subActive = SousStore.getProfileSub().active;
      closeModal(); render();
      toast("Вы вошли", `${roleAccountProfile(picked.role).name}, ${ROLES[picked.role].label.toLowerCase()}`);
      PAGE.afterLogin?.(p);
      state.pendingAction = null;
      return;
    }
    const role = PAGE.loginRole?.(p) || (state.authOrg ? "employer" : "client");
    SousStore.registerProfile({ role, name: ROLES[role]?.name || "Пользователь", city: "Москва", phone: ph });
    state.role = role;
    state.subActive = SousStore.getProfileSub().active;
    closeModal(); render();
    toast("Вы вошли", `${roleAccountProfile(role).name || ROLES[role].name}, ${ROLES[role].label.toLowerCase()}`);
    PAGE.afterLogin?.(p);
    state.pendingAction = null;
  },
  logout: () => {
    closeDrawer();
    closeModal();
    SousStore.logoutAccount();
    state.role = "guest";
    state.subActive = false;
    state.pendingAction = null;
    render();
    toast("Вы вышли из аккаунта", "");
  },
  "auth-register": () => { closeModal(); saveAuthReturn(); location.href = pageHref("/login/#/register"); },
  "cookie-accept": () => { saveCookieConsent({ analytics: true }); renderCookieBanner(); toast("Настройки cookie сохранены", ""); },
  "cookie-essential": () => { saveCookieConsent({ analytics: false }); renderCookieBanner(); toast("Сохранены только технические cookie", ""); },
  "cookie-settings": () => openCookieSettingsModal(),
  "cookie-save": () => {
    const an = Boolean($("#cookie-analytics-cb")?.checked);
    saveCookieConsent({ analytics: an });
    closeModal();
    renderCookieBanner();
    toast("Настройки cookie сохранены", "");
  },
  close: closeModal,
  "close-bg": closeModal,
  "lb-prev": () => stepPhotoPreview(-1),
  "lb-next": () => stepPhotoPreview(1),
  proto: () => { state.protoOpen = !state.protoOpen; state.pagesOpen = false; state.dlOpen = false; renderProto(); },
  "proto-sub": () => {
    const next = !SousStore.getProfileSub().active;
    SousStore.setProfileTariff(next ? "Профессиональный" : "Базовый");
    state.subActive = next;
    render();
  },
  "dl-menu": () => { state.dlOpen = !state.dlOpen; state.pagesOpen = false; state.protoOpen = false; renderProto(); },
  "dl-self": () => {
    downloadHtmlFile("sous-all.html", "<!doctype html>\n" + window.parent.document.documentElement.outerHTML);
  },
  "dl-page": async (el) => {
    const dir = PAGE.section.replace(/^\//, "");
    const currentHash = window.__SOUS_HASH__ || location.hash || "#/";
    const hashScript = "<" + "script>window.__SOUS_HASH__=" + JSON.stringify(currentHash) + ";try{location.hash=" + JSON.stringify(currentHash) + ";}catch(e){}</" + "script>";
    if (window.parent !== window) {
      const raw = "<!doctype html>\n" + document.documentElement.outerHTML;
      const html = raw.replace("<head>", "<head>" + hashScript);
      downloadHtmlFile(`sous-${dir}.html`, html);
      state.dlOpen = false;
      renderProto();
      toast("Страница скачана", `sous-${dir}.html`);
      return;
    }
    if (location.protocol === "file:") {
      toast("Нужен запущенный сайт", "Локально через file:// браузер блокирует чтение файлов", "info");
      return;
    }
    el.disabled = true;
    const sub = el.querySelector("small");
    const prevSub = sub ? sub.textContent : "";
    if (sub) sub.textContent = "Собираю страницу...";
    try {
      const bundled = await buildLiveBundle([dir]);
      const html = bundled[dir].replace("<head>", "<head>" + hashScript);
      downloadHtmlFile(`sous-${dir}.html`, html);
      state.dlOpen = false;
      renderProto();
      toast("Страница скачана", `sous-${dir}.html из актуальной версии`);
    } catch {
      toast("Не удалось собрать страницу", "Попробуйте скачать весь проект", "info");
    } finally {
      el.disabled = false;
      if (sub) sub.textContent = prevSub;
    }
  },
  "dl-live": async (el) => {
    if (location.protocol === "file:") {
      toast("Нужен запущенный сайт", "Локально через file:// браузер блокирует сборку", "info");
      return;
    }
    el.disabled = true;
    const sub = el.querySelector("small");
    if (sub) sub.textContent = "Собираю актуальные страницы...";
    try {
      const dirs = ["companies", "gigs", "login", "notifications", "orders", "promos", "resume", "sous-map", "specialists", "vacancies"];
      const bundled = await buildLiveBundle(dirs);
      const bridge = "<" + "script>\n(function(){if(window.parent===window)return;document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';if(h.startsWith('#/')){e.preventDefault();e.stopPropagation();window.__SOUS_HASH__=h;try{location.hash=h;}catch{}if(typeof PAGE!=='undefined'){PAGE.onRoute&&PAGE.onRoute();if(typeof closeModal==='function')closeModal();if(typeof render==='function')render();window.scrollTo(0,0);}return;}var m=h.match(/^\\.\\.\\/([a-z0-9-]+)\\/(?:#(.*))?$/i);if(m){e.preventDefault();e.stopPropagation();window.parent.postMessage({type:'sous-nav',page:m[1],hash:m[2]?'#'+m[2]:'#/'},'*');}},true);})();\n</" + "script>";
      dirs.forEach((d) => { bundled[d] = bundled[d].replace(/<\/body>/i, bridge + "\n<" + "/body>"); });
      const allHtml = `<!doctype html>\n<html lang="ru" data-theme="dark">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>СОУС · Единый прототип</title>\n<style>html,body{margin:0;padding:0;height:100%;background:#080402;overflow:hidden}#frame{display:block;width:100%;height:100%;border:0}</style>\n</head>\n<body>\n<iframe id="frame" title="Прототип СОУС"></iframe>\n${safeScriptTag(`const PAGES=${JSON.stringify(bundled)};const frame=document.getElementById("frame");function openPage(n,h){const k=PAGES[n]?n:"vacancies";const t=h||"#/";const inj="<"+"script>window.__SOUS_HASH__="+JSON.stringify(t)+";try{location.hash="+JSON.stringify(t)+";}catch(e){}<\\/"+"script>";frame.srcdoc=PAGES[k].replace("<head>","<head>"+inj);}window.addEventListener("message",(e)=>{if(e.data&&e.data.type==="sous-nav")openPage(e.data.page,e.data.hash||"#/");});openPage("vacancies","#/");`)}\n<` + `/body>\n<` + `/html>\n`;
      downloadHtmlFile("sous-all.html", allHtml);
      state.dlOpen = false;
      renderProto();
      toast("Файл скачан", "Собран из самой актуальной версии сайта");
    } catch {
      toast("Не удалось собрать файл", "Попробуйте скачать текущую страницу", "info");
    } finally {
      el.disabled = false;
      if (sub) sub.textContent = "Соберётся из текущей версии сайта";
    }
  },
  pages: togglePages,
  "pp-tab": (el) => {
    state.pagePanelTab = el.dataset.tab;
    renderProto();
    $(".pp-tabs [aria-pressed=true]")?.focus({ preventScroll: true });
  },
  "pp-filter": (el) => {
    state.pageFilter = el.dataset.filter;
    for (const button of $$(".pp-filters button")) button.setAttribute("aria-pressed", button === el);
    filterPages();
  },
  "pp-copy": async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("Ссылка скопирована", "Можно отправить коллеге или заказчику");
    } catch {
      toast("Не удалось скопировать", location.href, "info");
    }
  },
  "page-go": (el, e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    state.pagesOpen = false;
    renderProto();
    $(".proto-pages")?.focus({ preventScroll: true });
  },
  role: (el) => { state.protoOpen = false; setRole(el.dataset.role); },
};

/* В списках подсвечена одна строка: .active ходит и за стрелками, и за мышью (как в системных списках) */
document.addEventListener("mousemove", (e) => {
  const o = e.target.closest(".dd-opt,.sk-opt");
  if (!o || o.classList.contains("active")) return;
  o.closest('[role="listbox"],[role="menu"]')?.querySelectorAll(".active").forEach((x) => x.classList.toggle("active", false));
  o.classList.add("active");
});
document.addEventListener("click", (e) => {
  const fig = e.target.closest(".gallery figure");
  if (fig && !fig.querySelector(".open, .del") && $("img", fig)) {
    const figs = $$(".gallery figure", fig.closest(".gallery")).filter((f) => $("img", f));
    const items = figs.map((f) => ({ src: $("img", f).getAttribute("src"), cap: $("figcaption", f)?.textContent?.trim() || "" }));
    openPhotoPreview(items, Math.max(0, figs.indexOf(fig)));
    return;
  }
  const link = e.target.closest('a[href^="#!"]');
  if (link) { e.preventDefault(); closeDrawer(); closeNav(); soon(link.getAttribute("href").slice(2)); return; }
  const authLink = e.target.closest('a[href*="/login/"]');
  if (authLink) saveAuthReturn();
  const el = e.target.closest("[data-act]");
  if (el?.dataset.act === "verification") {
    e.preventDefault();
    e.stopPropagation();
  }
  if (!e.target.closest(".nav-item")) closeNav();
  if (!e.target.closest(".sec-dd")) closeSecDD(false);
  if (ddOpen && !e.target.closest(".dd-pop") && !ddOpen.el.contains(e.target)) closeDD();
  if (!e.target.closest(".proto") && (state.protoOpen || state.pagesOpen)) { state.protoOpen = false; state.pagesOpen = false; renderProto(); }
  if (!el) return;
  if ((el.classList.contains("backdrop") || el.classList.contains("drawer-wrap")) && e.target !== el) return;
  const tabParent = el.classList?.contains("tab") ? el.closest(".tabs") : null;
  if (tabParent) {
    const allTabs = $$(".tabs"), tIdx = allTabs.indexOf(tabParent);
    const items = $$(".tab", tabParent), curIdx = Math.max(0, items.findIndex((b) => b.getAttribute("aria-selected") === "true"));
    state._rsPrev = state._rsPrev || {};
    state._rsPrev[rsKey(tabParent, tIdx)] = { idx: curIdx, l: items[curIdx]?.offsetLeft || 0, w: items[curIdx]?.offsetWidth || 0 };
  }
  const act = el.dataset.act, fn = PAGE.actions?.[act] || SHARED_ACTIONS[act];
  fn?.(el, e, el.dataset.id);
  if (tabParent && document.contains(tabParent)) initRubberSegments();
  if (act === "reset" || act === "unchip") setTimeout(initSquishSwitches, 0);
});

window.addEventListener("hashchange", () => {
  if (location.hash.startsWith("#!")) return;
  if (location.hash && !location.hash.startsWith("#/")) return;
  closeDrawer(true);
  closeNav();
  closeModal(true);
  PAGE.onRoute?.();
  triggerPageEnter();
  render(); window.scrollTo(0, 0);
});
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  closeDrawer();
  closeNav();
  PAGE.onRoute?.();
  render();
});

/* ---------- Кастомная валидация форм (вместо системного «Fill out this field») ---------- */
let valPop = null, valEl = null, valTimer = 0, invalidLock = false;
function clearVal() {
  clearTimeout(valTimer);
  valPop?.remove(); valPop = null;
  valEl?.closest(".field,.num-step,.check")?.classList.remove("is-invalid");
  valEl?.classList.remove("is-invalid");
  valEl = null;
}
function valMessage(el) {
  const v = el.validity;
  if (!v) return "Проверьте это поле";
  if (v.valueMissing) {
    if (el.type === "checkbox" || el.type === "radio") return "Отметьте этот пункт";
    if (el.type === "file") return "Прикрепите файл";
    return "Заполните это поле";
  }
  if (v.rangeUnderflow) return `Минимум: ${el.min}`;
  if (v.rangeOverflow) return `Максимум: ${el.max}`;
  if (v.tooShort) return `Минимум ${el.minLength} символов`;
  if (v.typeMismatch || v.patternMismatch) return "Проверьте формат";
  return "Проверьте это поле";
}
function showVal(el, customMsg) {
  if (!el) return;
  clearVal();
  valEl = el;
  const box = el.closest(".field,.num-step,.check") || el;
  box.classList.add("is-invalid");
  box.scrollIntoView({ block: "nearest", inline: "nearest" });
  el.focus({ preventScroll: true });
  const pop = document.createElement("div");
  pop.className = "val-pop";
  pop.setAttribute("role", "alert");
  pop.innerHTML = `${icon("info")}<span>${esc(customMsg || valMessage(el))}</span>`;
  document.body.appendChild(pop);
  valPop = pop;
  const target = el.closest(".num-step,.file-pick,.dd") || el;
  const r = target.getBoundingClientRect();
  const pr = pop.getBoundingClientRect();
  const above = r.top - pr.height - 10 > 8;
  const top = above ? r.top - pr.height - 10 : r.bottom + 10;
  const left = Math.max(12, Math.min(window.innerWidth - pr.width - 12, r.left + Math.min(24, r.width / 2 - pr.width / 2)));
  pop.style.left = Math.round(left) + "px";
  pop.style.top = Math.round(top) + "px";
  pop.classList.toggle("is-below", !above);
  const arrowX = Math.max(14, Math.min(pr.width - 14, r.left + 20 - left));
  pop.style.setProperty("--ax", Math.round(arrowX) + "px");
  valTimer = setTimeout(clearVal, 4500);
}
document.addEventListener("invalid", (e) => {
  e.preventDefault();
  if (!invalidLock) {
    invalidLock = true;
    showVal(e.target);
    queueMicrotask(() => { invalidLock = false; });
  }
}, true);
document.addEventListener("input", (e) => { if (valEl && (e.target === valEl || e.target.closest(".is-invalid"))) clearVal(); });
document.addEventListener("change", (e) => { if (valEl && (e.target === valEl || e.target.closest(".is-invalid"))) clearVal(); });
window.addEventListener("scroll", () => { if (valPop) clearVal(); }, { passive: true });
if (typeof HTMLFormElement !== "undefined") {
  HTMLFormElement.prototype.reportValidity = function () {
    const bad = this.querySelector(":invalid");
    if (!bad) { clearVal(); return true; }
    showVal(bad);
    return false;
  };
}

let vTipEl = null;
let vTipAnchor = null;
const isTipTrigger = (el) => Boolean(el && el.nodeType === 1 && (el.classList.contains("v-mark") || el.hasAttribute("data-tip-title")));
function hideVMarkTip() {
  vTipAnchor = null;
  if (!vTipEl) return;
  vTipEl.classList.remove("open");
  vTipEl.remove();
  vTipEl = null;
}
function showVMarkTip(mark) {
  if (!mark || !mark.isConnected) return hideVMarkTip();
  let title, text;
  if (mark.hasAttribute("data-tip-title")) {
    title = mark.dataset.tipTitle || "";
    text = mark.dataset.tipText || "";
  } else {
    const kind = mark.dataset.kind || "company";
    [title, text] = VERIFIED[kind] || VERIFIED.company;
  }
  if (!vTipEl) {
    vTipEl = document.createElement("div");
    vTipEl.className = "v-tip-pop";
    vTipEl.setAttribute("role", "tooltip");
    document.body.appendChild(vTipEl);
  }
  vTipAnchor = mark;
  vTipEl.classList.remove("open", "is-above");
  const bodyHtml = text.includes("\n")
    ? text.split("\n").map((line) => `<span style="display:block;margin-top:4px">${esc(line)}</span>`).join("")
    : esc(text);
  vTipEl.innerHTML = `${title ? `<b>${esc(title)}</b>` : ""}${bodyHtml}`;
  const r = mark.getBoundingClientRect();
  const w = vTipEl.offsetWidth || 260;
  const h = vTipEl.offsetHeight || 76;
  const left = Math.max(12, Math.min(r.left - 8, window.innerWidth - w - 12));
  const fitsBelow = r.bottom + 8 + h <= window.innerHeight - 12;
  const top = fitsBelow ? r.bottom + 8 : Math.max(12, r.top - h - 8);
  vTipEl.style.left = Math.round(left) + "px";
  vTipEl.style.top = Math.round(top) + "px";
  if (!fitsBelow) vTipEl.classList.add("is-above");
  requestAnimationFrame(() => { if (vTipEl && vTipAnchor === mark) vTipEl.classList.add("open"); });
}
const vMarkFinePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
document.addEventListener("pointerenter", (e) => {
  if (!vMarkFinePointer()) return;
  if (isTipTrigger(e.target)) showVMarkTip(e.target);
}, true);
document.addEventListener("pointerleave", (e) => {
  if (isTipTrigger(e.target) && e.target === vTipAnchor) hideVMarkTip();
}, true);
document.addEventListener("focusin", (e) => {
  if (!vMarkFinePointer()) return;
  if (isTipTrigger(e.target)) showVMarkTip(e.target);
});
document.addEventListener("focusout", (e) => {
  if (isTipTrigger(e.target) && e.target === vTipAnchor) hideVMarkTip();
});
document.addEventListener("pointerdown", (e) => {
  if (vTipAnchor && e.target !== vTipAnchor && !vTipAnchor.contains(e.target)) hideVMarkTip();
}, true);
window.addEventListener("scroll", hideVMarkTip, true);
window.addEventListener("resize", hideVMarkTip);

if (window.visualViewport) {
  const syncVV = () => {
    const vv = window.visualViewport;
    document.documentElement.style.setProperty("--modal-viewport", `${Math.round(vv.height)}px`);
    document.documentElement.style.setProperty("--modal-keyboard", `${Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))}px`);
  };
  window.visualViewport.addEventListener("resize", syncVV);
  window.visualViewport.addEventListener("scroll", syncVV);
  syncVV();
}
document.addEventListener("focusin", (e) => {
  const el = e.target;
  if (!el?.matches?.(".modal input, .modal textarea, .modal select")) return;
  setTimeout(() => {
    if (document.activeElement === el) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, 120);
});

const MALE_AVATARS = ["avatars/p1.jpg", "avatars/p3.jpg", "avatars/p4.jpg", "avatars/p6.jpg", "avatars/p7.jpg"];
const FEMALE_AVATARS = ["avatars/p2.jpg", "avatars/p5.jpg"];
const assetUrl = (rel) => (window.__SOUS_ASSETS__ && window.__SOUS_ASSETS__[rel]) || `${siteRoot()}assets/${rel}`;
function avHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function isFemaleName(name) {
  const first = (name || "").replace(/^Кабинет:\s*/i, "").trim().split(/\s+/)[0].toLowerCase();
  return /(?:а|я)$/.test(first) && !/^(никита|илья|данила|кузьма|фома|савва|лука)$/.test(first);
}
const WORK_PHOTOS = ["works/w1.jpg", "works/w2.jpg", "works/w3.jpg", "works/w4.jpg", "works/w5.jpg", "works/w6.jpg"];
function workPhotoUrl(seed = "") {
  const idx = avHash(String(seed)) % WORK_PHOTOS.length;
  return assetUrl(WORK_PHOTOS[idx]);
}
function decorateAvatars(root = document) {
  const els = root.querySelectorAll ? root.querySelectorAll(".tile, .avatar") : [];
  for (const el of els) {
    if (el.classList.contains("ph") || el.querySelector("img, svg")) continue;
    if (el.dataset.avRemoved === "1") continue;
    if (el.dataset.avSrc) {
      const src = el.dataset.avSrc.startsWith("data:") ? el.dataset.avSrc : assetUrl(el.dataset.avSrc);
      el.removeAttribute("data-av");
      el.innerHTML = `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`;
      continue;
    }
    const raw = (el.textContent || "").trim();
    if (!raw || raw.length > 4) continue;
    const ctx = el.dataset.avId
      || el.getAttribute("title")
      || el.getAttribute("aria-label")
      || el.closest(".d-person, .d-org, .resume-mini, .dash-user, .card, .chat-row, .msg-head, .resp-row, .mini, .feed-card")?.querySelector("h1, h3, .c-title, b, .c-name")?.textContent?.trim()
      || raw;
    const h = avHash(ctx + "|" + raw);
    const isPerson = el.classList.contains("round")
      || (el.classList.contains("avatar") && ["worker", "client"].includes(state.role) && !isEmployeeSession());
    if (isPerson) {
      const pool = isFemaleName(ctx) ? FEMALE_AVATARS : MALE_AVATARS;
      el.removeAttribute("data-av");
      el.innerHTML = `<img src="${esc(assetUrl(pool[h % pool.length]))}" alt="" loading="lazy" decoding="async">`;
    } else {
      el.dataset.av = String(h % 10);
      el.innerHTML = `<img class="av-mark" src="${esc(assetUrl("company-mark.png"))}" alt="">`;
    }
  }
}

function getCookieConsent() {
  try {
    const v = JSON.parse(read("sous-cookie-consent", "null"));
    return v && typeof v === "object" && v.essential ? v : null;
  } catch { return null; }
}
function saveCookieConsent(prefs) {
  write("sous-cookie-consent", JSON.stringify({ essential: true, analytics: Boolean(prefs?.analytics), ts: Date.now() }));
}
function renderCookieBanner() {
  let root = $("#cookie-root");
  if (!root && document.body) {
    root = document.createElement("div");
    root.id = "cookie-root";
    document.body.appendChild(root);
  }
  if (!root) return;
  if (getCookieConsent()) {
    root.innerHTML = "";
    return;
  }
  root.innerHTML = `<aside class="cookie-bar" role="dialog" aria-label="Настройки cookie">
    <p>Мы используем cookie для работы сайта и сохранения настроек. <a href="${pageHref("/privacy")}" data-act="legal-go">Подробнее</a></p>
    <div class="cookie-bar-acts">
      <button type="button" class="cookie-bar-cfg" data-act="cookie-settings">Настроить</button>
      <button type="button" class="btn sm" data-act="cookie-essential">Только нужные</button>
      <button type="button" class="btn sm primary" data-act="cookie-accept">Принять</button>
    </div>
  </aside>`;
}
function openCookieSettingsModal() {
  const cur = getCookieConsent();
  const anChecked = cur ? Boolean(cur.analytics) : false;
  openModal(`${mHead("Настройки cookie", "Выберите категории cookie-файлов в соответствии с 152-ФЗ")}
    <div class="m-body">
      <div class="cookie-set-row">
        <div><b>Технические cookie</b><small>Необходимы для входа, выбранного города и темы</small></div>
        <input class="switch" type="checkbox" checked disabled aria-label="Технические cookie всегда включены">
      </div>
      <label class="cookie-set-row" style="cursor:pointer">
        <div><b>Аналитические cookie</b><small>Помогают улучшать стабильность и удобство разделов</small></div>
        <input class="switch" type="checkbox" id="cookie-analytics-cb" ${anChecked ? "checked" : ""}>
      </label>
    </div>
    <div class="m-foot">
      <button type="button" class="btn" data-act="close">Отмена</button>
      <button type="button" class="btn primary" data-act="cookie-save">Сохранить выбор</button>
    </div>`);
}

/* ---------- Запуск: вызвать в конце скрипта страницы ---------- */
function start() {
  document.documentElement.dataset.theme = read("sous-design-theme", "dark");
  renderFooter();
  renderCookieBanner();
  triggerPageEnter();
  PAGE.onRoute?.();
  render();
  decorateAvatars();
  if (typeof MutationObserver !== "undefined" && document.body) {
    let avRaf = 0;
    new MutationObserver(() => {
      if (avRaf) return;
      avRaf = requestAnimationFrame(() => { avRaf = 0; decorateAvatars(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
}
