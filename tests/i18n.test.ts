// Tarjima qamrovi: ssenariy, obyektlar va balans matnlarining hammasida rus va ingliz tarjimasi borligini tekshiradi.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

function load() {
  const store = new Map<string, string>([["qalqon_lang", "ru"]]);
  const noop = () => {};
  const ctx: any = {
    localStorage: { getItem: (k: string) => store.get(k), setItem: (k: string, v: string) => store.set(k, v) },
    document: { documentElement: {}, body: null, addEventListener: noop, title: "" },
    MutationObserver: class { observe() {} takeRecords() {} },
    CustomEvent: class {},
    console,
  };
  ctx.window = ctx;
  ctx.addEventListener = noop;
  ctx.dispatchEvent = noop;
  vm.createContext(ctx);
  for (const f of ["js/i18n.js", "i18n/dict_ui.js", "i18n/dict_scenario.js"]) vm.runInContext(fs.readFileSync(`public/${f}`, "utf8"), ctx);
  return ctx.I18N;
}

const KEYS = new Set(["title", "prompt_short", "label", "detail", "rationale", "legal_warning"]);
function collect(o: any, pick: (k: string, v: string) => boolean, out = new Set<string>()) {
  for (const [k, v] of Object.entries(o ?? {})) {
    if (typeof v === "string") { if (pick(k, v)) out.add(v); }
    else if (v && typeof v === "object") collect(v, pick, out);
  }
  return out;
}

const json = (p: string) => JSON.parse(fs.readFileSync(p, "utf8"));

for (const lang of ["ru", "en"]) {
  test(`tarjima to'liq: ${lang}`, () => {
    const i18n = load();
    if (lang !== "ru") i18n.setLang(lang);
    const texts = [
      ...collect(json("data/blackout_b_model_full.json"), (k) => KEYS.has(k)),
      ...collect(json("public/models/facilities.json"), (k) => k === "name"),
      ...collect(json("data/balance.json"), (k, v) => / /.test(v) && !v.includes("npm run")),
    ];
    for (const s of texts) i18n.t(s);
    assert.deepEqual([...i18n.missed], []);
    if (lang === "ru") {
      const latin = texts.map((s) => i18n.t(s)).filter((s: string) => /o‘|g‘|[a-z]+lar\b/i.test(s));
      assert.deepEqual(latin, []);
    }
  });
}

test("kirill yozuvi", () => {
  const i18n = load();
  i18n.setLang("uzk");
  assert.equal(i18n.t("Shifoxona qo‘riqlovi"), "Шифохона қўриқлови");
  assert.equal(i18n.t("Yong‘in"), "Ёнғин");
});
