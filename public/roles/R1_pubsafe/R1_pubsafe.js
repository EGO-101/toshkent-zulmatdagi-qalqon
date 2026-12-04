/**
 * R1 — JXX boshlig'i: 3D Toshkent xaritasi, shahar obyektlari, kuchlar va taktika.
 * O'qituvchi (R5) shu ekranning o'zini kuzatadi: ctx.readOnly va ctx.world shundan keladi.
 */
(function () {
  "use strict";
  window.RoleModules = window.RoleModules || {};
  const { ICON, KINDS, STATUS, INCIDENT, DISTRICTS, esc, set, list, get, level, bar, loadFacilities, isProblem } = window.UI;
  const MAP_SRC = new URL("map3d.js", document.currentScript.src).href;
  const PRIORITY = ["olmazor", "yunusobod", "shayxontohur"];

  let root, ctx, state, map, places, kinds, filter, query, facility, district, forces, pendingForces, tactic;
  const $ = (sel) => root.querySelector(sel);
  const districtData = (id) => get(state.districts, id) || {};
  const live = (id) => get(state.facilities, id) || {};

  // ---------- Chap menyu ----------
  function shown(p, s) {
    if (p.id === facility) return true;
    if (!kinds.has(p.kind)) return false;
    if (filter === "problem") return isProblem(s || {});
    if (filter === "marked") return Boolean(s?.marked);
    return true;
  }

  function renderMenu() {
    if (!places) return;
    const all = places.facilities.map((p) => [p, live(p.id)]);
    const count = (k) => all.filter(([p, s]) => p.kind === k && isProblem(s)).length;
    set($("[data-cats]"), Object.entries(KINDS).map(([k, m]) => {
      const bad = count(k);
      return `<button class="cat" style="--k:${m.color}" data-kind="${k}" title="${m.name}" aria-label="${m.name}" aria-pressed="${kinds.has(k)}">${ICON[k]}${bad ? `<b>${bad}</b>` : ""}</button>`;
    }).join(""));
    const problems = all.filter(([, s]) => isProblem(s)).length;
    const marked = all.filter(([, s]) => s.marked).length;
    set($("[data-seg]"), [["all", "Hammasi", all.length], ["problem", "Muammoli", problems], ["marked", "Belgilangan", marked]]
      .map(([k, n, c]) => `<button data-filter="${k}" aria-pressed="${filter === k}"><span>${n}</span> ${c}</button>`).join(""));
    const q = query.toLowerCase();
    const rows = all.filter(([p, s]) => shown(p, s) && (!q || p.name.toLowerCase().includes(q) || window.I18N.t(p.name).toLowerCase().includes(q)));
    set($("[data-rows]"), rows.map(([p, s]) => {
      const st = STATUS[s.status] || STATUS.off;
      return `<div class="row ${p.id === facility ? "on" : ""}" role="button" tabindex="0" data-fac="${p.id}" style="--k:${KINDS[p.kind].color};--s:${st.color}">
        <span class="ico">${ICON[p.kind]}</span>
        <span><span class="nm">${esc(p.name)}</span><span class="st"><span>${s.incident ? INCIDENT[s.incident] : st.name}</span><em>${Math.round(s.level ?? 0)}%</em></span>${bar(s.level ?? 0, st.color)}</span>
        <button class="ibtn star" data-mark="${p.id}" aria-pressed="${Boolean(s.marked)}" title="Belgilash" aria-label="Belgilash">${ICON.star}</button>
      </div>`;
    }).join("") || `<div class="empty">Bu tanlovda obyekt yo‘q.</div>`);
  }

  // ---------- O'ng panel ----------
  function renderFacility() {
    const p = facility && places?.facilities.find((x) => x.id === facility);
    if (!p) return set($("[data-facility]"), "");
    const s = live(p.id);
    const st = STATUS[s.status] || STATUS.off;
    const kind = KINDS[p.kind];
    const hours = (m) => `${Math.floor(m / 60)} soat ${Math.round(m % 60)} daqiqa`;
    set($("[data-facility]"), `
      <div class="ttl" style="--cyan:${kind.color}">${ICON[p.kind]}<span>${esc(p.name)}</span><button class="ibtn" style="margin-left:auto" data-close title="Yopish" aria-label="Yopish">${ICON.close}</button></div>
      <div style="margin-bottom:8px"><span class="tag" style="--s:${st.color}">${st.name}</span> ${s.incident ? `<span class="tag" style="--s:var(--red)">${INCIDENT[s.incident]}</span>` : ""}</div>
      <div class="kv"><span>Turi</span><strong>${kind.one}</strong></div>
      <div class="kv"><span>Tuman</span><strong>${esc(DISTRICTS[p.district])}</strong></div>
      <div class="kv"><span>${kind.level}</span><strong>${Math.round(s.level ?? 0)}%</strong></div>
      ${bar(s.level ?? 0, st.color)}
      ${s.backupMin > 0 ? `<div class="kv"><span>Generator yetadi</span><strong>${hours(s.backupMin)}</strong></div>` : ""}
      ${p.kind === "fuel" ? `<div class="kv"><span>Navbat</span><strong>${s.queue ?? 0} mashina</strong></div>` : ""}
      <div class="kv"><span>Qo‘riqlov</span><strong>${s.guarded ? "Qo‘yilgan" : "Yo‘q"}</strong></div>
      ${p.sim ? `<div class="empty">Joylashuvi shartli ko‘rsatilgan.</div>` : ""}
      <div class="two">
        ${ctx.readOnly ? "" : `<button class="btn sm yellow ${s.marked ? "on" : ""}" data-mark="${p.id}">${ICON.star}<span>${s.marked ? "Belgini olish" : "Belgilash"}</span></button>
        <button class="btn sm blue ${s.guarded ? "on" : ""}" data-guard="${p.id}">${ICON.guard}<span>${s.guarded ? "Qo‘riqlovni olish" : "Qo‘riqlash"}</span></button>`}
        <button class="btn sm teal" data-go="${p.id}">${ICON.target}<span>Xaritada ko‘rsatish</span></button>
        ${ctx.world ? `
          ${p.kind === "gas" ? `<button class="btn sm purple" data-inc="leak">${ICON.gas}<span>Gaz sizishi</span></button>` : ""}
          <button class="btn sm red" data-inc="fire">${ICON.fire}<span>Yong‘in</span></button>
          <button class="btn sm amber" data-inc="damage">${ICON.warn}<span>Shikast</span></button>
          <button class="btn sm green" data-inc="">${ICON.check}<span>Bartaraf etish</span></button>` : ""}
      </div>`);
  }

  function renderDistrict() {
    const d = districtData(district);
    const tension = Number(d.crowdTension ?? 0);
    set($("[data-district]"), `
      <div class="ttl">${ICON.map}<span>${esc(DISTRICTS[district])}</span><small>${map ? `${map.areaOf(district)} km²` : ""}</small></div>
      <div class="kv"><span>Elektr</span><strong style="color:${d.powerOn ? "var(--green)" : "var(--red)"}">${d.powerOn ? "Bor" : "Uzilgan"}</strong></div>
      <div class="kv"><span>Suv</span><strong style="color:${d.waterOn ? "var(--green)" : "var(--red)"}">${d.waterOn ? "Bor" : "Uzilgan"}</strong></div>
      <div class="kv"><span>Olomon</span><strong>${d.crowdSize ?? 0} kishi</strong></div>
      <div class="kv"><span>Marodyorlik</span><strong style="color:${d.lootingActive ? "var(--red)" : "var(--green)"}">${d.lootingActive ? "Faol xavf" : "Yo‘q"}</strong></div>
      <div class="kv"><span>Taranglik</span><strong>${Math.round(tension)}%</strong></div>
      ${bar(tension, level(100 - tension))}
      ${ctx.world ? `<div class="two">
        <button class="btn sm yellow ${d.powerOn ? "on" : ""}" data-op="power" data-on="${!d.powerOn}">${ICON.power}<span>${d.powerOn ? "Elektrni uzish" : "Elektrni ulash"}</span></button>
        <button class="btn sm teal ${d.waterOn ? "on" : ""}" data-op="water" data-on="${!d.waterOn}">${ICON.water}<span>${d.waterOn ? "Suvni uzish" : "Suvni ulash"}</span></button>
        <button class="btn sm red ${d.lootingActive ? "on" : ""}" data-op="looting" data-on="${!d.lootingActive}">${ICON.warn}<span>${d.lootingActive ? "Marodyorlikni to‘xtatish" : "Marodyorlik"}</span></button>
        <button class="btn sm amber" data-op="crowd" data-on="${!(d.crowdSize > 0)}">${ICON.post}<span>${d.crowdSize > 0 ? "Olomonni tarqatish" : "Olomon to‘plash"}</span></button>
      </div>` : ""}`);
    const pick = $("[data-pick]");
    if (document.activeElement !== pick) pick.value = district;
    if (ctx.readOnly) {
      return set($("[data-forces]"), `<div class="kv"><span>Biriktirilgan kuchlar</span><strong>${d.assignedOfficers ?? 0} guruh</strong></div>`);
    }
    const f = forces[district];
    set($("[data-forces]"), `
      <div class="ttl">${ICON.guard}<span>Kuchlar taqsimoti</span></div>
      ${[["ppx", "PPX naryadlari"], ["prof", "Profilaktika inspektorlari"], ["dron", "Kuzatuv dronlari"]].map(([k, n]) => `
        <div class="force"><span>${n}</span><div>
          <button class="step minus" data-force="${k}" data-step="-1" aria-label="Kamaytirish">−</button><strong>${f[k]}</strong>
          <button class="step plus" data-force="${k}" data-step="1" aria-label="Ko‘paytirish">+</button></div></div>`).join("")}`);
    set($("[data-tactics]"), `
      <div class="ttl">${ICON.sliders}<span>Jamoat tartibi taktikasi</span></div>
      <button class="btn green block ${tactic === "muloqot" ? "on" : ""}" data-tactic="muloqot">Tinch muloqot va tushuntirish</button>
      <div style="height:7px"></div>
      <button class="btn purple block ${tactic === "ajratish" ? "on" : ""}" data-tactic="ajratish">Ig‘vogarlarni nuqtali ajratish</button>`);
  }

  function renderAll() {
    if (!root) return;
    map?.update(districtData);
    map?.updateFacilities(live, shown);
    renderMenu();
    renderFacility();
    renderDistrict();
  }

  function pickFacility(id, fly) {
    facility = id;
    if (id) district = places.facilities.find((p) => p.id === id).district;
    map?.selectPin(id);
    map?.select(district);
    renderAll();
    if (id && fly) map?.focusPoint(id);
    if (id) $(`[data-fac="${id}"]`)?.scrollIntoView({ block: "nearest" });
  }
  function pickDistrict(id, fly) {
    district = id;
    map?.select(id);
    if (fly) map?.focus(id);
    renderAll();
  }

  function onClick(e) {
    const hit = (attr) => e.target.closest(`[data-${attr}]`);
    let b;
    if ((b = hit("mark"))) return ctx.sendRoleAction("mark_facility", { facilityId: b.dataset.mark, active: !live(b.dataset.mark).marked });
    if ((b = hit("guard"))) return ctx.sendRoleAction("guard_facility", { facilityId: b.dataset.guard, active: !live(b.dataset.guard).guarded });
    if ((b = hit("go"))) return map?.focusPoint(b.dataset.go);
    if (hit("close")) return pickFacility(null);
    if ((b = hit("inc"))) return ctx.world({ op: "incident", facility, kind: b.dataset.inc });
    if ((b = hit("op"))) return ctx.world({ op: b.dataset.op, district, on: b.dataset.on === "true" });
    if ((b = hit("fac"))) return pickFacility(b.dataset.fac, true);
    if ((b = hit("kind"))) {
      kinds.has(b.dataset.kind) ? kinds.delete(b.dataset.kind) : kinds.add(b.dataset.kind);
      return renderAll();
    }
    if ((b = hit("filter"))) {
      filter = b.dataset.filter;
      return renderAll();
    }
    if ((b = hit("force"))) {
      const cur = forces[district];
      const next = { ...cur, [b.dataset.force]: Math.max(0, Math.min(10, cur[b.dataset.force] + Number(b.dataset.step))) };
      if (next[b.dataset.force] === cur[b.dataset.force]) return;
      pendingForces = { id: district, next };
      return ctx.sendRoleAction("set_forces", { districtId: district, officers: next.ppx + next.prof + next.dron });
    }
    if ((b = hit("tactic"))) {
      tactic = b.dataset.tactic;
      ctx.sendRoleAction("set_tactic", { tactic });
      return renderDistrict();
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
      const made = await createCityMap(host, { names: DISTRICTS, onSelect: (id) => pickDistrict(id), onFacility: (id) => pickFacility(id) });
      if (!made) return;
      if (!host.isConnected) return made.dispose();
      map = made;
      msg.remove();
      map.select(district);
      renderAll();
    } catch (err) {
      console.error("[3D XARITA]", err);
      msg.textContent = "3D xarita ochilmadi (brauzerda WebGL o‘chiq bo‘lishi mumkin). Obyekt va tumanni menyudan tanlang.";
    }
  }

  window.RoleModules["R1_PUBSAFE"] = {
    mount(el, context) {
      root = el;
      ctx = context;
      state = ctx.state || {};
      map = places = facility = pendingForces = null;
      kinds = new Set(Object.keys(KINDS));
      filter = "all";
      query = "";
      district = "olmazor";
      tactic = "muloqot";
      forces = Object.fromEntries(Object.keys(DISTRICTS).map((id) => [id, { ppx: PRIORITY.includes(id) ? 3 : 2, prof: 2, dron: PRIORITY.includes(id) ? 1 : 0 }]));
      const saved = sessionStorage.getItem(`forces:${ctx.room.roomId}`);
      if (saved) forces = JSON.parse(saved);

      root.innerHTML = `
        <div class="mapx">
          <div class="mapx-host" data-map><div class="map-msg" data-msg>Toshkent xaritasi yuklanmoqda…</div></div>
          <aside class="side left glass">
            <div class="ttl" style="margin:0">${ICON.list}<span>Shahar obyektlari</span></div>
            <div class="cats" data-cats></div>
            <input class="field" data-search type="text" placeholder="Obyekt qidirish" />
            <div class="seg" data-seg></div>
            <div class="rows" data-rows></div>
          </aside>
          <div class="mapx-top">
            <select data-pick aria-label="Tuman tanlash">${Object.entries(DISTRICTS).map(([id, n]) => `<option value="${id}">${n}</option>`).join("")}</select>
            <button class="btn sm blue" data-home>${ICON.home}<span>Butun shahar</span></button>
            <button class="btn sm blue" data-layer="showMetro" aria-pressed="true">${ICON.metro}<span>Metro</span></button>
            <button class="btn sm blue" data-layer="showBuildings" aria-pressed="true">${ICON.building}<span>Binolar</span></button>
            <button class="btn sm blue" data-layer="set3D" aria-pressed="true">${ICON.cube}<span translate="no">3D</span></button>
          </div>
          <aside class="side right">
            <div class="glass" data-facility></div>
            <div class="glass" data-district></div>
            <div class="glass" data-forces></div>
            <div class="glass" data-tactics></div>
            ${ctx.readOnly ? "" : `<div class="note red"><strong>O‘RQ-407 (21–24-moddalar):</strong> <span>Ko‘p odam to‘plangan joyda o‘qotar qurol ishlatish, homilador ayollar, nogironlar va voyaga yetmaganlarga maxsus vosita qo‘llash taqiqlanadi.</span></div>`}
          </aside>
          <div class="legend">${Object.values(STATUS).map((s) => `<span><i style="background:${s.color}"></i><span>${s.name}</span></span>`).join("")}</div>
          <a class="credit" translate="no" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>
        </div>`;
      root.onclick = onClick;
      root.onkeydown = (e) => {
        if (e.key === "Enter" && e.target.dataset.fac) pickFacility(e.target.dataset.fac, true);
      };
      $("[data-search]").oninput = (e) => {
        query = e.target.value.trim();
        renderMenu();
      };
      $("[data-pick]").onchange = (e) => {
        pickDistrict(e.target.value, true);
        e.target.blur();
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
    onActionResult(r) {
      if (r.action !== "set_forces" || !pendingForces) return;
      if (r.ok) {
        forces[pendingForces.id] = pendingForces.next;
        sessionStorage.setItem(`forces:${ctx.room.roomId}`, JSON.stringify(forces));
      }
      pendingForces = null;
      renderDistrict();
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
