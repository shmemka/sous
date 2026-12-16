const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

const FILES = [
  "docs/shared/sous.js",
  "docs/shared/sous.css",
  "docs/login/index.html",
  "docs/dashboard/index.html",
  "docs/payments/index.html",
  "docs/admin/index.html",
  "docs/analytics/index.html",
  "docs/vacancies/index.html",
  "docs/promos/index.html",
  "docs/companies/index.html",
  "docs/sous-map/index.html",
  "docs/specialists/index.html",
  "docs/suppliers/index.html",
  "docs/chats/index.html"
];

for (const file of FILES) {
  const src = fs.readFileSync(file, "utf8");
  if (file.endsWith(".css")) {
    const openB = (src.match(/\{/g) || []).length;
    const closeB = (src.match(/\}/g) || []).length;
    assert.strictEqual(openB, closeB, `CSS brace mismatch in ${file}`);
  } else if (file.endsWith(".js")) {
    new vm.Script(src, { filename: file });
  } else {
    const styleMatch = src.match(/<style>([\s\S]*?)<\/style>/);
    if (styleMatch) {
      const openB = (styleMatch[1].match(/\{/g) || []).length;
      const closeB = (styleMatch[1].match(/\}/g) || []).length;
      assert.strictEqual(openB, closeB, `CSS brace mismatch in ${file}`);
    }
    const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    scripts.forEach((s, i) => new vm.Script(s, { filename: `${file}#${i}` }));
  }
}

for (const f of ["docs/companies/index.html", "docs/specialists/index.html", "docs/suppliers/index.html"]) {
  assert(!fs.readFileSync(f, "utf8").includes("https://coyc.pro"), `Hardcoded coyc.pro found in ${f}`);
}
const payHtml = fs.readFileSync("docs/payments/index.html", "utf8");
assert(!payHtml.includes("2900"), "Old 2900 price still present in payments");
assert(payHtml.includes("2990"), "2990 price missing in payments");

// Sandboxed SousStore integration tests
const storage = new Map([
  ["sous-unrelated-key", "keep-me"],
  ["sous-demo-account", JSON.stringify({ role: "worker", name: "Иван Петров", city: "Омск", phone: "+7 (999) 111-22-33" })],
  ["sous-role", "worker"],
]);
const sandbox = {
  console,
  location: { href: "https://example.test/dashboard/#/", hash: "#/", search: "", pathname: "/dashboard/" },
  window: null,
  addEventListener: () => {},
  document: {
    documentElement: { dataset: {} },
    addEventListener: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
  },
  localStorage: {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
  },
  sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  matchMedia: () => ({ matches: false }),
  PAGES: [],
  PAGE: { section: "/dashboard" },
  setTimeout,
  clearTimeout,
  requestAnimationFrame: () => {},
};
sandbox.window = sandbox;
sandbox.window.parent = sandbox;
vm.createContext(sandbox);
const api = vm.runInContext(
  fs.readFileSync("docs/shared/sous.js", "utf8") + ";({ SousStore, canAct, isValidRuPhone, formatRuPhone })",
  sandbox
);
const { SousStore, canAct, isValidRuPhone, formatRuPhone } = api;

// 1. Legacy migration preserves unrelated keys & migrates worker without overwriting client
assert.strictEqual(storage.get("sous-unrelated-key"), "keep-me");
assert.strictEqual(SousStore.currentProfile().name, "Иван Петров");
assert.strictEqual(SousStore.currentProfile().city, "Омск");

// 2. Switching to client & updating doesn't overwrite worker
SousStore.switchDemoRole("client");
SousStore.updateProfile({ name: "Клиент Тест", city: "Сочи" });
SousStore.switchDemoRole("worker");
assert.strictEqual(SousStore.currentProfile().name, "Иван Петров");

// 3. Phone validation
assert.strictEqual(isValidRuPhone("тест"), false);
assert.strictEqual(isValidRuPhone("12345"), false);
assert.strictEqual(isValidRuPhone("89991234567"), true);
assert.strictEqual(formatRuPhone("89991234567"), "+7 (999) 123-45-67");

// 4. Registering new profile gets unverified status and doesn't inherit Shine&Go data
const regProf = SousStore.registerProfile({ role: "employer", name: "Новая Студия", city: "Пермь", phone: "+7 (900) 222-33-44", hasEgrul: false });
assert.strictEqual(regProf.verifiedStatus, "unverified");
assert.strictEqual(SousStore.currentOrg().branches.length, 0);
assert.strictEqual(SousStore.getProfileSub().tariff, "Базовый");
assert.strictEqual(SousStore.getProfileSub().active, false);

// 5. Employee login & permissions
assert.strictEqual(SousStore.loginAsEmployee("+7 (999) 000-00-00"), null);
const empHit = SousStore.loginAsEmployee("+7 (999) 412-10-88"); // Анна Морозова, Администратор
assert(empHit && empHit.org.id === "org-employer-1");
assert.strictEqual(canAct("manageBilling"), false);
assert.strictEqual(canAct("manageTeam"), false);
assert.strictEqual(canAct("manageVacancies"), true);
assert.strictEqual(canAct("scanQr"), true);

// 6. Logout resets to guest
SousStore.logoutAccount();
assert.strictEqual(SousStore.getSession().role, "guest");
assert.strictEqual(canAct("manageVacancies"), false);

// 7. Startup VM smoke tests for guest (empty storage) and logged-in employer
function createStartupSandbox(initialEntries = []) {
  const st = new Map(initialEntries);
  const sb = {
    console,
    location: { href: "https://example.test/index.html", hash: "#/", search: "", pathname: "/index.html" },
    window: null,
    addEventListener: () => {},
    document: {
      documentElement: { dataset: {} },
      addEventListener: () => {},
      querySelector: () => null,
      querySelectorAll: () => [],
    },
    localStorage: {
      getItem: (k) => (st.has(k) ? st.get(k) : null),
      setItem: (k, v) => st.set(k, String(v)),
      removeItem: (k) => st.delete(k),
    },
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    matchMedia: () => ({ matches: false }),
    PAGES: [],
    PAGE: { section: "/vacancies" },
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => {},
  };
  sb.window = sb;
  sb.window.parent = sb;
  vm.createContext(sb);
  return vm.runInContext(
    fs.readFileSync("docs/shared/sous.js", "utf8") + ";({ state, SousStore })",
    sb
  );
}

const guestBoot = createStartupSandbox([]);
assert.strictEqual(guestBoot.state.role, "guest");
assert.strictEqual(guestBoot.state.subActive, false);

const employerBoot = createStartupSandbox([["sous-role", "employer"]]);
assert.strictEqual(employerBoot.state.role, "employer");
assert.strictEqual(employerBoot.SousStore.getSession().role, "employer");

console.log("ALL PROFILE AUDIT TESTS PASSED:", FILES.length, "files verified");
