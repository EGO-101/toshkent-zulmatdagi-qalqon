// Tarjima: manba matn — o'zbek lotin. 4 ko'rinish: o'zbek lotin, o'zbek kirill, rus, ingliz.
// Ekrandagi har bir yozuv o'zi kuzatiladi, shuning uchun rol modullari tarjima haqida bilishi shart emas.
// Lug'at: i18n/dict_ui.js (interfeys) va i18n/dict_scenario.js (ssenariy). Har qator: [uz, ru, en]; {0}, {1} — o'zgaruvchi qism.
(function () {
  "use strict";
  const LANGS = { uz: "O‘zbekcha", uzk: "Ўзбекча", ru: "Русский", en: "English" };
  const saved = localStorage.getItem("qalqon_lang");
  let lang = LANGS[saved] ? saved : "uz";

  // Turli apostroflar bitta ko'rinishga keltiriladi
  const norm = (s) => s.replace(/[’'ʻʼ`´]/g, "‘").replace(/\s+/g, " ").trim();

  const exact = new Map();
  const patterns = [];
  const cache = new Map();
  const missed = new Set();

  let started = false;
  function add(rows) {
    for (const [uz, ru, en] of rows) {
      const key = norm(uz);
      if (/\{\d\}/.test(key)) {
        const source = key.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\d)\}/g, "(.+?)");
        patterns.push({ re: new RegExp(`^${source}$`), order: [...key.matchAll(/\{(\d)\}/g)].map((m) => +m[1]), ru, en, size: key.length });
      } else exact.set(key, { ru, en });
    }
    patterns.sort((a, b) => b.size - a.size); // aniqrog'i birinchi
    cache.clear();
    missed.clear();
    if (started) apply(); // sahifa allaqachon chizilgan bo'lsa, yangi lug'at bilan qayta o'giriladi
  }

  // --- Lotin -> kirill ---
  const KEEP = new Set(["TETRA", "CSV", "PDF", "QR", "FM", "VHF", "SCADA", "SPACE", "SOS", "INJECT", "AAR", "HTTPS", "LAN", "ETA", "WebGL", "OpenStreetMap", "UPS", "iOS", "Wi", "Fi"]);
  const WORDS = { obyekt: "объект", subyekt: "субъект", noyabr: "ноябрь", dizel: "дизель", patrul: "патруль", kontrol: "контроль", aprel: "апрель", sentyabr: "сентябрь", oktyabr: "октябрь", dekabr: "декабрь", yanvar: "январь", fevral: "февраль", rol: "роль", model: "модель", insult: "инсульт" };
  const PAIRS = { "yo‘": "йў", "o‘": "ў", "g‘": "ғ", sh: "ш", ch: "ч", yo: "ё", yu: "ю", ya: "я", ye: "е", ts: "ц" };
  const ONE = { a: "а", b: "б", d: "д", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з", c: "с", w: "в", "‘": "ъ" };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function word(w) {
    if (KEEP.has(w) || /^[IVX]+$/.test(w)) return w;
    const low = w.toLowerCase();
    const stem = Object.keys(WORDS).find((k) => low.startsWith(k));
    let out = "";
    let i = 0;
    if (stem && (low.length === stem.length || !"aeiou".includes(low[stem.length]))) {
      const s = WORDS[stem];
      out = w === w.toUpperCase() && w.length > 1 ? s.toUpperCase() : w[0] !== low[0] ? cap(s) : s;
      i = stem.length;
    }
    while (i < w.length) {
      let len = 3;
      let hit = PAIRS[low.slice(i, i + 3)];
      if (!hit) hit = PAIRS[low.slice(i, i + (len = 2))];
      if (!hit) {
        len = 1;
        const prev = low[i - 1];
        hit = low[i] === "e" ? (i === 0 || "aeiou".includes(prev) ? "э" : "е") : ONE[low[i]] ?? w[i];
      }
      const part = w.slice(i, i + len);
      const upper = part[0] !== part[0].toLowerCase();
      const allUpper = part === part.toUpperCase() && (len === 1 || w === w.toUpperCase());
      out += !upper ? hit : allUpper ? hit.toUpperCase() : cap(hit);
      i += len;
    }
    return out;
  }
  const cyr = (text) =>
    text.replace(/[’'ʻʼ`´]/g, "‘").replace(/https?:\/\/\S+|\b(?:[A-Z]{1,4}-?[A-Z]?\d[\w-]*)|[A-Za-z‘]+/g, (m) => (/\d|:\/\//.test(m) ? m : word(m)));

  function lookup(text) {
    const hit = exact.get(text);
    if (hit) return hit[lang];
    for (const p of patterns) {
      const m = p.re.exec(text);
      if (!m) continue;
      const args = [];
      p.order.forEach((n, i) => (args[n] = translate(m[i + 1])));
      return p[lang].replace(/\{(\d)\}/g, (_, n) => args[n] ?? "");
    }
    return null;
  }

  function translate(text) {
    if (lang === "uz" || !text || !/[A-Za-z]{2}/.test(text)) return text;
    let out = cache.get(text);
    if (out !== undefined) return out;
    if (lang === "uzk") out = cyr(text);
    else {
      const key = norm(text);
      const found = lookup(key);
      if (found === null || found === undefined) missed.add(key);
      out = found ?? text;
    }
    if (cache.size > 6000) cache.clear();
    cache.set(text, out);
    return out;
  }

  function t(text) {
    const s = String(text ?? "");
    const [, a, body, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    return body ? a + translate(body) + b : s;
  }

  // --- Ekrandagi yozuvlar ---
  const source = new WeakMap(); // tugun -> { src, out }
  const ATTRS = ["placeholder", "title", "aria-label"];
  const skip = (el) => !el || el.closest?.("[translate=no],script,style,textarea");

  function doText(node) {
    const now = node.nodeValue;
    const memo = source.get(node);
    const src = memo && memo.out === now ? memo.src : now;
    const out = t(src);
    if (out !== now) node.nodeValue = out;
    if (out !== src || memo) source.set(node, { src, out });
  }
  function doAttrs(el) {
    for (const a of ATTRS) {
      const now = el.getAttribute(a);
      if (!now) continue;
      const bag = source.get(el) || {};
      const src = bag[a] && bag[a].out === now ? bag[a].src : now;
      const out = t(src);
      bag[a] = { src, out };
      source.set(el, bag);
      if (out !== now) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return skip(root.parentElement) ? undefined : doText(root);
    if (root.nodeType !== 1 || skip(root)) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) =>
        n.nodeType === 1 && (n.getAttribute("translate") === "no" || ["SCRIPT", "STYLE", "TEXTAREA"].includes(n.tagName))
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    while (w.nextNode()) w.currentNode.nodeType === 3 ? doText(w.currentNode) : doAttrs(w.currentNode);
  }

  const TITLE = "Toshkent: Zulmatdagi Qalqon — IIBB Taktik Shtab Simulyatori";
  let seen = lang !== "uz"; // boshqa til bir marta ham tanlanmagan bo'lsa, ish qilinmaydi
  const observer = new MutationObserver((list) => {
    if (!seen) return;
    for (const m of list) {
      if (m.type === "childList") m.addedNodes.forEach(walk);
      else if (m.type === "characterData") walk(m.target);
      else if (!skip(m.target)) doAttrs(m.target);
    }
    observer.takeRecords(); // o'zimiz qilgan o'zgarishlar
  });

  function apply() {
    document.documentElement.lang = lang === "uzk" ? "uz-Cyrl" : lang;
    document.title = t(TITLE);
    if (seen && document.body) walk(document.body);
    observer.takeRecords();
  }

  function setLang(next) {
    if (!LANGS[next] || next === lang) return;
    lang = next;
    seen = true;
    localStorage.setItem("qalqon_lang", lang);
    cache.clear();
    apply();
    window.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  // Til tanlash tugmalari: <div data-lang-switch></div>
  function buildSwitch(host) {
    host.setAttribute("translate", "no");
    host.setAttribute("role", "group");
    host.setAttribute("aria-label", "Til / Язык / Language");
    host.className = "lang-switch";
    const short = { uz: "O‘z", uzk: "Ўз", ru: "Ру", en: "En" };
    host.innerHTML = Object.keys(LANGS).map((k) => `<button type="button" data-lang="${k}" title="${LANGS[k]}">${short[k]}</button>`).join("");
    const mark = () => host.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    host.addEventListener("click", (e) => e.target.dataset.lang && setLang(e.target.dataset.lang));
    window.addEventListener("langchange", mark);
    mark();
  }

  function start() {
    started = true;
    document.querySelectorAll("[data-lang-switch]").forEach(buildSwitch);
    apply();
    observer.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);

  window.I18N = { t, add, setLang, get lang() { return lang; }, missed };
})();
