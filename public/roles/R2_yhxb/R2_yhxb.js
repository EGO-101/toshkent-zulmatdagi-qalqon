/**
 * R2 — YHXB boshlig'i: 3D xaritada haqiqiy yo'llar, 20 chorraha, YPX postlari,
 * yashil yo'laklar, kolonnalar va yoqilg'i shoxobchalari.
 */
(function () {
  "use strict";
  window.RoleModules = window.RoleModules || {};
  const { ICON, KINDS, STATUS, INCIDENT, DISTRICTS, esc, set, list, get, level, bar, loadFacilities } = window.UI;
  const MAP_SRC = new URL("../R1_pubsafe/map3d.js", document.currentScript.src).href;
  const CORRIDORS = {
    markaz: ["Markaz: Navoiy – Buyuk Ipak Yo‘li", "blue"],
    shimol: ["Shimol: Amir Temur ko‘chasi", "purple"],
    janub: ["Janub: Bunyodkor – Sergeli", "amber"],
    "g'arb": ["G‘arb: Kichik halqa", "teal"],
    sharq: ["Sharq: Farg‘ona yo‘li", "pink"],
  };
  const SHORT = { markaz: "Markaz", shimol: "Shimol", janub: "Janub", "g'arb": "G‘arb", sharq: "Sharq" };
  const CONVOY_STATUS = { delayed: "Kechikmoqda", en_route: "Yo‘lda", arrived: "Yetib bordi" };

  let root, ctx, state, map, places, tab, selected, kinds;
  const $ = (sel) => root.querySelector(sel);
  const live = (id) => get(state.facilities, id) || {};
  const junction = (id) => get(state.junctions, id) || {};
  const open = () => new Set(String(state.openCorridors || "").split("|").filter(Boolean));
  const jamColor = (v) => (v >= 70 ? "var(--red)" : v >= 45 ? "var(--amber)" : "var(--green)");

  function renderMenu() {
    if (!places) return;
    set($("[data-seg]"), [["roads", "Yo‘laklar"], ["cross", "Chorrahalar"], ["fuel", "Yoqilg‘i"]]
      .map(([k, n]) => `<button data-tab="${k}" aria-pressed="${tab === k}">${n}</button>`).join(""));
    const opened = open();
    let html = "";
    if (tab === "roads") {
      html = Object.entries(CORRIDORS).map(([id, [name, color]]) => {
        const own = places.junctions.filter((j) => j.corridor === id).map((j) => junction(j.id));
        const jam = own.length ? own.reduce((s, j) => s + (j.jam ?? 0), 0) / own.length : 0;
        const on = opened.has(id);
        return `<div class="convoy" style="cursor:default">
          <div class="top"><span>${esc(name)}</span><span style="color:${jamColor(jam)}">${Math.round(jam)}%</span></div>${bar(jam, jamColor(jam))}
          <div class="sub"><span>${own.filter((j) => j.post).length} ta post</span>
          <button class="btn sm ${on ? "green on" : color}" data-cor="${esc(id)}" data-on="${!on}">${on ? "Yashil yo‘lak ochiq" : "Yashil yo‘lak ochish"}</button></div></div>`;
      }).join("");
    } else if (tab === "cross") {
      html = [...places.junctions].sort((a, b) => Math.round((junction(b.id).jam ?? 0) / 10) - Math.round((junction(a.id).jam ?? 0) / 10)).map((j) => {
        const s = junction(j.id);
        const c = jamColor(s.jam ?? 0);
        return `<div class="row ${selected === j.id ? "on" : ""}" role="button" tabindex="0" data-pick="${j.id}" style="--k:${c};--s:${c}">
          <span class="ico">${ICON.cross}</span>
          <span><span class="nm">${esc(j.name)}</span><span class="st"><span>Tirbandlik</span><em>${Math.round(s.jam ?? 0)}%</em></span>${bar(s.jam ?? 0, c)}</span>
          <button class="ibtn post" data-post="${j.id}" aria-pressed="${Boolean(s.post)}" title="YPX posti" aria-label="YPX posti">${ICON.post}</button></div>`;
      }).join("");
    } else {
      html = places.facilities.filter((p) => p.kind === "fuel").map((p) => {
        const s = live(p.id);
        const st = STATUS[s.status] || STATUS.off;
        return `<div class="row ${selected === p.id ? "on" : ""}" role="button" tabindex="0" data-pick="${p.id}" style="--k:${KINDS.fuel.color};--s:${st.color}">
          <span class="ico">${ICON.fuel}</span>
          <span><span class="nm">${esc(p.name)}</span><span class="st"><span>${s.queue ?? 0} mashina</span><em>${Math.round(s.level ?? 0)}%</em></span>${bar(s.level ?? 0, st.color)}</span>
          <button class="ibtn star" data-mark="${p.id}" aria-pressed="${Boolean(s.marked)}" title="Belgilash" aria-label="Belgilash">${ICON.star}</button></div>`;
      }).join("");
    }
    set($("[data-rows]"), html);
  }

  function renderSelected() {
    const j = places?.junctions.find((x) => x.id === selected);
    const p = places?.facilities.find((x) => x.id === selected);
    const close = `<button class="ibtn" style="margin-left:auto" data-close title="Yopish" aria-label="Yopish">${ICON.close}</button>`;
    if (j) {
      const s = junction(j.id);
      return set($("[data-selected]"), `
        <div class="ttl">${ICON.cross}<span>${esc(j.name)}</span>${close}</div>
        <div class="kv"><span>Yo‘lak</span><strong>${SHORT[j.corridor]}</strong></div>
        <div class="kv"><span>Yashil yo‘lak</span><strong>${open().has(j.corridor) ? "Ochiq" : "Yopiq"}</strong></div>
        <div class="kv"><span>YPX posti</span><strong>${s.post ? "Qo‘yilgan" : "Yo‘q"}</strong></div>
        <div class="kv"><span>Tirbandlik</span><strong>${Math.round(s.jam ?? 0)}%</strong></div>${bar(s.jam ?? 0, jamColor(s.jam ?? 0))}
        <div class="two">${ctx.readOnly ? "" : `<button class="btn sm ${s.post ? "red" : "green"}" data-post="${j.id}">${ICON.post}<span>${s.post ? "Postni olish" : "Post qo‘yish"}</span></button>`}
        <button class="btn sm teal" data-go="${j.id}">${ICON.target}<span>Xaritada ko‘rsatish</span></button></div>`);
    }
    if (p) {
      const s = live(p.id);
      const st = STATUS[s.status] || STATUS.off;
      return set($("[data-selected]"), `
        <div class="ttl" style="--cyan:${KINDS[p.kind].color}">${ICON[p.kind]}<span>${esc(p.name)}</span>${close}</div>
        <div style="margin-bottom:8px"><span class="tag" style="--s:${st.color}">${st.name}</span> ${s.incident ? `<span class="tag" style="--s:var(--red)">${INCIDENT[s.incident]}</span>` : ""}</div>
        <div class="kv"><span>Tuman</span><strong>${esc(DISTRICTS[p.district])}</strong></div>
        ${p.kind === "fuel" ? `<div class="kv"><span>Navbat</span><strong>${s.queue ?? 0} mashina</strong></div>` : ""}
        <div class="kv"><span>${KINDS[p.kind].level}</span><strong>${Math.round(s.level ?? 0)}%</strong></div>${bar(s.level ?? 0, st.color)}
        ${p.sim ? `<div class="empty">Joylashuvi shartli ko‘rsatilgan.</div>` : ""}
        <div class="two">${ctx.readOnly ? "" : `<button class="btn sm yellow ${s.marked ? "on" : ""}" data-mark="${p.id}">${ICON.star}<span>${s.marked ? "Belgini olish" : "Belgilash"}</span></button>`}
        <button class="btn sm teal" data-go="${p.id}">${ICON.target}<span>Xaritada ko‘rsatish</span></button></div>`);
    }
    set($("[data-selected]"), "");
  }

  function renderConvoys() {
    const all = list(state.convoys);
    set($("[data-convoys]"), `<div class="ttl">${ICON.truck}<span>Kolonnalar</span><small>${all.length}</small></div>` + (all.map((c) => {
      const share = c.status === "arrived" ? 100 : Math.max(0, 100 - (c.etaMinutes / (c.etaTotal || 1)) * 100);
      return `<div class="convoy ${selected === c.convoyId ? "on" : ""}" data-pick="${esc(c.convoyId)}">
        <div class="top"><span>${esc(c.label)}</span><span>${c.status === "arrived" ? "✓" : `${Math.ceil(c.etaMinutes)} daq`}</span></div>
        ${bar(share, c.status === "delayed" ? "var(--red)" : "var(--rest)")}
        <div class="sub"><span><span>${esc(DISTRICTS[c.targetDistrict] || c.targetDistrict)}</span> · <span>${CONVOY_STATUS[c.status] || c.status}</span></span></div>
        ${c.status === "arrived" ? "" : `<div class="sub">
          ${ctx.readOnly ? `<span>${c.escortActive ? "Eskort bor" : "Eskort yo‘q"}</span>` : `<button class="btn sm ${c.escortActive ? "red" : "blue"}" data-escort="${esc(c.convoyId)}" data-on="${!c.escortActive}">${ICON.guard}<span>${c.escortActive ? "Eskortni olish" : "Eskort berish"}</span></button>`}
          ${ctx.world ? `<button class="btn sm amber" data-delay="${esc(c.convoyId)}">${ICON.warn}<span>Kechiktirish</span></button>` : ""}</div>`}
      </div>`;
    }).join("") || `<div class="empty">Hozircha faol kolonna yo‘q.</div>`));
  }

  function renderAll() {
    if (!root) return;
    map?.update((id) => get(state.districts, id) || {});
    map?.updateFacilities(live, (p) => kinds.has(p.kind) || p.id === selected);
    map?.updateTraffic({ open: open(), junction, list: list(state.convoys) });
    renderMenu();
    renderSelected();
    renderConvoys();
    const jams = list(state.junctions);
    const avg = jams.length ? jams.reduce((s, j) => s + j.jam, 0) / jams.length : 0;
    set($("[data-sum]"), `<div class="ttl">${ICON.road}<span>Shahar harakati</span></div>
      <div class="kv"><span>O‘rtacha tirbandlik</span><strong>${Math.round(avg)}%</strong></div>${bar(avg, jamColor(avg))}
      <div class="kv"><span>YPX postlari</span><strong>${jams.filter((j) => j.post).length} / 8</strong></div>
      <div class="kv"><span>Yashil yo‘laklar</span><strong>${open().size} / 3</strong></div>`);
    set($("[data-kinds]"), ["fuel", "hospital", "power", "gas"].map((k) =>
      `<button class="btn sm" data-kind="${k}" title="${KINDS[k].name}" aria-label="${KINDS[k].name}" aria-pressed="${kinds.has(k)}">${ICON[k]}</button>`).join(""));
  }

  function pick(id, fly) {
    selected = id;
    if (places?.junctions.some((j) => j.id === id)) tab = "cross";
    else if (places?.facilities.some((p) => p.id === id && p.kind === "fuel")) tab = "fuel";
    map?.selectPin(id);
    renderAll();
    if (id && fly) map?.focusPoint(id);
    if (id) $(`[data-rows] [data-pick="${id}"]`)?.scrollIntoView({ block: "nearest" });
  }

  function onClick(e) {
    const hit = (attr) => e.target.closest(`[data-${attr}]`);
    let b;
    if ((b = hit("post"))) return ctx.sendRoleAction("set_post", { junctionId: b.dataset.post, active: !junction(b.dataset.post).post });
    if ((b = hit("mark"))) return ctx.sendRoleAction("mark_facility", { facilityId: b.dataset.mark, active: !live(b.dataset.mark).marked });
    if ((b = hit("cor"))) return ctx.sendRoleAction("set_corridor", { corridor: b.dataset.cor, active: b.dataset.on === "true" });
    if ((b = hit("escort"))) return ctx.sendRoleAction("set_escort", { convoyId: b.dataset.escort, active: b.dataset.on === "true" });
    if ((b = hit("delay"))) return ctx.world({ op: "convoy_delay", convoy: b.dataset.delay });
    if ((b = hit("go"))) return map?.focusPoint(b.dataset.go);
    if (hit("close")) return pick(null);
    if ((b = hit("pick"))) return pick(b.dataset.pick, true);
    if ((b = hit("tab"))) {
      tab = b.dataset.tab;
      return renderMenu();
    }
    if ((b = hit("kind"))) {
      kinds.has(b.dataset.kind) ? kinds.delete(b.dataset.kind) : kinds.add(b.dataset.kind);
      return renderAll();
    }
    if (hit("home")) return map?.goHome();
    if ((b = hit("layer"))) {
      const on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(on));
      map?.[b.dataset.layer](on);
    }
  }

  async function startMap(host) {
    const msg = $("[data-msg]");
    try {
      const { createCityMap } = await import(MAP_SRC);
      const made = await createCityMap(host, {
        names: DISTRICTS, withRoads: true,
        onSelect: () => {},
        onFacility: (id) => pick(id), onJunction: (id) => pick(id), onConvoy: (id) => pick(id),
      });
      if (!made) return;
      if (!host.isConnected) return made.dispose();
      map = made;
      msg.remove();
      renderAll();
    } catch (err) {
      console.error("[3D XARITA]", err);
      msg.textContent = "3D xarita ochilmadi (brauzerda WebGL o‘chiq bo‘lishi mumkin). Chorraha va yo‘lakni menyudan tanlang.";
    }
  }

  window.RoleModules["R2_YHXB"] = {
    mount(el, context) {
      root = el;
      ctx = context;
      state = ctx.state || {};
      map = places = selected = null;
      tab = "roads";
      kinds = new Set(["fuel", "hospital"]);
      root.innerHTML = `
        <div class="mapx">
          <div class="mapx-host" data-map><div class="map-msg" data-msg>Toshkent xaritasi yuklanmoqda…</div></div>
          <aside class="side left glass">
            <div class="ttl" style="margin:0">${ICON.road}<span>Yo‘l harakati</span></div>
            <div class="seg" data-seg></div>
            <div class="rows" data-rows></div>
          </aside>
          <div class="mapx-top">
            <button class="btn sm blue" data-home>${ICON.home}<span>Butun shahar</span></button>
            <button class="btn sm blue" data-layer="showMetro" aria-pressed="true">${ICON.metro}<span>Metro</span></button>
            <button class="btn sm blue" data-layer="showBuildings" aria-pressed="true">${ICON.building}<span>Binolar</span></button>
            <button class="btn sm blue" data-layer="set3D" aria-pressed="true">${ICON.cube}<span translate="no">3D</span></button>
            <span class="btn-row" data-kinds></span>
          </div>
          <aside class="side right">
            <div class="glass" data-selected></div>
            <div class="glass" data-sum></div>
            <div class="glass" data-convoys></div>
            ${ctx.readOnly ? "" : `<div class="note"><strong>PQ-314:</strong> <span>Tirbandlikni ochishda PPX ko‘maklashadi, chorrahalarda YPX tartib va «Yashil yo‘lak»ni ta’minlaydi.</span></div>`}
          </aside>
          <div class="legend">
            <span><i style="background:var(--green)"></i><span>Erkin yoki yashil yo‘lak</span></span>
            <span><i style="background:var(--amber)"></i><span>Sekin</span></span>
            <span><i style="background:var(--red)"></i><span>Tirband</span></span>
            <span><i style="background:var(--rest)"></i><span>Kolonna yo‘li</span></span>
          </div>
          <a class="credit" translate="no" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>
        </div>`;
      root.onclick = onClick;
      root.onkeydown = (e) => {
        if (e.key === "Enter" && e.target.dataset.pick) pick(e.target.dataset.pick, true);
      };
      loadFacilities().then((data) => {
        places = data;
        renderAll();
      });
      renderAll();
      startMap($("[data-map]"));
    },
    onState(next) {
      state = next || {};
      renderAll();
    },
    unmount() {
      map?.dispose();
      map = null;
      if (!root) return;
      root.onclick = root.onkeydown = null;
      root.innerHTML = "";
      root = null;
    },
  };
})();
