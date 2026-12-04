// Rang rejimlari: 6 ta mavzu, tanlov shu kompyuterda saqlanadi. <head> ichida ulanadi, shunda sahifa yonib-o'chmaydi.
(function () {
  "use strict";
  const KEY = "qalqon_theme";
  const THEMES = [
    ["moviy", "Elektr moviy", "#03051c", "#2e6cff", "#4aceff"],
    ["fern", "Tungi o‘rmon", "#17322e", "#5f9488", "#dcebe6"],
    ["arktika", "Arktika", "#16314a", "#8fabc0", "#e8eff3"],
    ["polat", "Po‘lat", "#06141b", "#4a5c6a", "#ccd0cf"],
    ["chog", "Cho‘g‘", "#050506", "#ff9652", "#2a2a2d"],
    ["zumrad", "Zumrad", "#051f20", "#2f7358", "#c9a877"],
  ];
  const root = document.documentElement;
  const valid = (id) => THEMES.some((t) => t[0] === id);
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* yopiq rejim */ }
  let current = valid(saved) ? saved : "moviy";
  let cache = {};

  // "46, 108, 255" ko'rinishidagi uchlik: rgb("acc"), rgb("t1c")
  function rgb(name) {
    return (cache[name] ||= getComputedStyle(root).getPropertyValue("--" + name).trim() || "255, 255, 255");
  }
  // "var(--green)" yoki "#fff" -> "rgb(r, g, b)" (xarita va kanvas uchun)
  let probe;
  function css(value) {
    if (cache[value]) return cache[value];
    if (!probe) {
      probe = document.createElement("i");
      probe.style.display = "none";
      document.body.append(probe);
    }
    probe.style.color = "";
    probe.style.color = value;
    let out = getComputedStyle(probe).color;
    // color-mix natijasi "color(srgb 0.1 0.2 0.3)" bo'ladi — oddiy rgb ga o'tkazamiz
    const m = out.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/);
    if (m) out = `rgb(${m.slice(1, 4).map((n) => Math.round(n * 255)).join(", ")})`;
    return (cache[value] = out);
  }
  const dot = (t) => `<i class="th-dot" style="background:linear-gradient(135deg, ${t[2]} 26%, ${t[3]} 26% 74%, ${t[4]} 74%)"></i>`;

  function mark() {
    document.querySelectorAll("[data-theme-id]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeId === current)));
    document.querySelectorAll(".th-btn").forEach((b) => (b.innerHTML = dot(THEMES.find((t) => t[0] === current))));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", css("var(--t0)"));
  }
  function apply(id, save) {
    if (!valid(id) || id === current) return;
    current = id;
    cache = {};
    root.dataset.theme = id;
    if (save) try { localStorage.setItem(KEY, id); } catch { /* yopiq rejim */ }
    mark();
    dispatchEvent(new CustomEvent("themechange", { detail: id }));
  }
  function items(host, named) {
    host.innerHTML = THEMES.map((t) => `<button type="button" data-theme-id="${t[0]}" title="${t[1]}" aria-label="${t[1]}">${dot(t)}${named ? `<span>${t[1]}</span>` : ""}</button>`).join("");
    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-theme-id]");
      if (b) apply(b.dataset.themeId, true);
    });
  }
  let pop = null;
  function closePop() {
    pop?.remove();
    pop = null;
  }
  function openPop(btn) {
    pop = document.createElement("div");
    pop.className = "th-pop glass";
    items(pop, true);
    document.body.append(pop);
    const r = btn.getBoundingClientRect();
    pop.style.top = `${r.bottom + 10}px`;
    pop.style.left = `${Math.max(8, Math.min(innerWidth - 244, r.right - 236))}px`;
    mark();
  }
  function start() {
    document.querySelectorAll("[data-theme-row]").forEach((h) => {
      h.classList.add("th-row");
      items(h, false);
    });
    document.querySelectorAll("[data-theme-button]").forEach((h) => {
      h.innerHTML = `<button type="button" class="th-btn" title="Rang rejimi" aria-label="Rang rejimi"></button>`;
      h.firstChild.addEventListener("click", (e) => {
        if (pop) return closePop();
        openPop(e.currentTarget);
      });
    });
    addEventListener("pointerdown", (e) => {
      if (pop && !e.target.closest(".th-pop, .th-btn")) closePop();
    });
    addEventListener("keydown", (e) => e.key === "Escape" && closePop());
    addEventListener("resize", closePop);
    addEventListener("storage", (e) => e.key === KEY && apply(e.newValue, false));
    mark();
  }
  root.dataset.theme = current;
  window.THEME = { rgb, css, set: (id) => apply(id, true), list: THEMES.map((t) => t[0]), get id() { return current; } };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start);
  else start();
})();
