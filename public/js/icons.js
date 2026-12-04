// Ikonkalar, umumiy yordamchilar va shahar obyektlari lug'ati (R1, R2, R5 foydalanadi)
(function () {
  "use strict";
  const svg = (inner) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const ICON = {
    hospital: svg('<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'),
    power: svg('<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'),
    heat: svg('<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z"/>'),
    gas: svg('<circle cx="12" cy="13" r="7"/><path d="M9 3h6M12 3v3M5 13h14"/>'),
    water: svg('<path d="M12 3s7 7 7 12a7 7 0 01-14 0c0-5 7-12 7-12z"/>'),
    fuel: svg('<path d="M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M3 21h12M6 8h6M14 11h2a2 2 0 012 2v4a1.500 1.500 0 003 0V9l-3-3"/>'),
    police: svg('<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>'),
    fire: svg('<path d="M3 17V9h10v8M13 12h4l4 3v2M3 17h18M5 5l8 2"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
    star: svg('<path d="M12 3l2.800 5.700 6.200.900-4.500 4.400 1.100 6.200L12 17.300 6.400 20.200l1.100-6.200L3 9.600l6.200-.900z"/>'),
    guard: svg('<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/>'),
    target: svg('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    truck: svg('<path d="M2 16V6h12v10M14 9h4l4 4v3h-2M2 16h3M9 16h7"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>'),
    cross: svg('<path d="M12 2v20M2 12h20"/><circle cx="12" cy="12" r="4"/>'),
    post: svg('<circle cx="12" cy="6" r="3"/><path d="M6 21v-4a6 6 0 0112 0v4M4 11l5 2"/>'),
    map: svg('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>'),
    road: svg('<path d="M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/>'),
    eye: svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    screens: svg('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    grade: svg('<path d="M22 9L12 4 2 9l10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>'),
    sliders: svg('<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>'),
    archive: svg('<path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4"/>'),
    pause: svg('<path d="M8 5v14M16 5v14"/>'),
    play: svg('<path d="M7 4l13 8-13 8z"/>'),
    skip: svg('<path d="M5 4l10 8-10 8zM19 5v14"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    send: svg('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>'),
    warn: svg('<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>'),
    phone: svg('<path d="M5 3h4l2 5-3 2a12 12 0 006 6l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z"/>'),
    home: svg('<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'),
    metro: svg('<path d="M4 20V6l8 9 8-9v14"/>'),
    building: svg('<path d="M4 21V5l8-2v18M12 9l8 2v10M2 21h20M7 8h2M7 12h2M7 16h2M15 14h2"/>'),
    cube: svg('<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>'),
    print: svg('<path d="M6 9V3h12v6M6 18H3v-8h18v8h-3M6 14h12v7H6z"/>'),
    download: svg('<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>'),
    check: svg('<path d="M4 12l6 6L20 6"/>'),
    refresh: svg('<path d="M20 11a8 8 0 10-2 6M20 4v7h-7"/>'),
  };

  const KINDS = {
    hospital: { name: "Shifoxonalar", one: "Shifoxona", level: "Zaxira quvvat", color: "rgb(var(--t5c))" },
    power: { name: "Elektr stansiyalari", one: "Elektr stansiyasi", level: "Quvvat", color: "rgb(var(--t5c))" },
    heat: { name: "Issiqlik markazlari", one: "Issiqlik markazi", level: "Issiqlik bosimi", color: "rgb(var(--t5c))" },
    gas: { name: "Gaz punktlari", one: "Gaz taqsimlash punkti", level: "Gaz bosimi", color: "rgb(var(--t5c))" },
    water: { name: "Suv inshootlari", one: "Suv inshooti", level: "Suv bosimi", color: "rgb(var(--t5c))" },
    fuel: { name: "Yoqilg‘i shoxobchalari", one: "Yoqilg‘i shoxobchasi", level: "Yoqilg‘i zaxirasi", color: "rgb(var(--t5c))" },
    police: { name: "Ichki ishlar", one: "Ichki ishlar organi", level: "Zaxira quvvat", color: "rgb(var(--t5c))" },
    fire: { name: "FVV qismlari", one: "FVV qismi", level: "Zaxira quvvat", color: "rgb(var(--t5c))" },
  };
  const STATUS = {
    normal: { name: "Me’yorda", color: "var(--green)" },
    restoring: { name: "Tiklanmoqda", color: "var(--rest)" },
    backup: { name: "Zaxira quvvatda", color: "var(--yellow)" },
    low: { name: "Past daraja", color: "var(--low)" },
    critical: { name: "Kritik", color: "var(--red)" },
    off: { name: "Ishlamayapti", color: "var(--muted)" },
  };
  const INCIDENT = { leak: "Gaz sizishi", fire: "Yong‘in", damage: "Shikastlangan" };
  const DISTRICTS = {
    olmazor: "Olmazor", yunusobod: "Yunusobod", mirzo_ulugbek: "Mirzo Ulug‘bek", shayxontohur: "Shayxontohur",
    uchtepa: "Uchtepa", chilonzor: "Chilonzor", yakkasaroy: "Yakkasaroy", mirobod: "Mirobod",
    yashnobod: "Yashnobod", bektemir: "Bektemir", sergeli: "Sergeli", yangihayot: "Yangihayot",
  };

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // Faqat o'zgargan bo'lsa yozadi: bosish, kursor va tarjima buzilmaydi
  function set(el, html) {
    if (!el || el.__html === html) return false;
    el.__html = html;
    el.innerHTML = html;
    return true;
  }
  function list(coll) {
    const out = [];
    if (coll?.forEach) coll.forEach((v) => out.push(v));
    else if (coll) out.push(...Object.values(coll));
    return out;
  }
  const get = (coll, id) => (coll?.get ? coll.get(id) : coll?.[id]) || null;
  const level = (v) => (v >= 60 ? "var(--green)" : v >= 30 ? "var(--amber)" : "var(--red)");
  const bar = (pct, color) => `<div class="meter"><i style="width:${Math.max(0, Math.min(100, Math.round(pct)))}%;background:${color}"></i></div>`;

  let loading = null;
  const loadFacilities = () => (loading ||= fetch("models/facilities.json").then((r) => r.json()));
  const isProblem = (f) => f.status === "critical" || f.status === "off" || f.status === "low" || Boolean(f.incident);

  window.UI = { ICON, KINDS, STATUS, INCIDENT, DISTRICTS, esc, set, list, get, level, bar, loadFacilities, isProblem };
})();
