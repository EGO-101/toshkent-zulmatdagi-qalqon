/**
 * R5 — o'qituvchi: butun o'yinni kuzatadi, boshqaradi va baholaydi.
 * Displeylar va ikki xarita — rol modullarining o'zi, faqat kuzatuv rejimida.
 */
(function () {
  "use strict";
  window.RoleModules = window.RoleModules || {};
  const { ICON, KINDS, DISTRICTS, esc, set, list, loadFacilities } = window.UI;
  const { ROLE_NAMES, TIERS, METRICS } = window.AarReport;
  const ROLES = ["R0_CHIEF", "R1_PUBSAFE", "R2_YHXB", "R3_INFO112", "R4_LOGISTICS"];
  const FILES = {
    R0_CHIEF: "roles/R0_chief/R0_chief.js", R1_PUBSAFE: "roles/R1_pubsafe/R1_pubsafe.js", R2_YHXB: "roles/R2_yhxb/R2_yhxb.js",
    R3_INFO112: "roles/R3_info112/R3_info112.js", R4_LOGISTICS: "roles/R4_logistics/R4_logistics.js",
  };
  const TABS = [
    ["overview", "Umumiy holat", "eye"], ["r1", "R1 xaritasi", "map"], ["r2", "R2 xaritasi", "road"],
    ["screens", "Displeylar", "screens"], ["timeline", "Voqealar", "list"], ["grading", "Baholash", "grade"],
    ["control", "Boshqaruv", "sliders"], ["archive", "Arxiv", "archive"],
  ];
  const COLORS = { humanSafety: "var(--green)", utilityStability: "var(--rest)", publicTrust: "var(--teal)", legality: "var(--yellow)", resourceReserve: "var(--amber)", staffFatigue: "var(--teal)" };
  const EVENT = { system: "Tizim", beat: "Tugun", decision: "Qaror", action: "Amal", teacher: "O‘qituvchi", link: "Aloqa", radio: "Ratsiya" };
  const PRESETS = [
    "Yakkasaroy tumanida gaz bosimi keskin o‘ynab, sizish aniqlandi!",
    "Chorsu bozori yonidagi transformatorda tutun va vahima!",
    "RSHTYoIM zaxira generatorida kuchlanish pasaydi!",
    "Metro stansiyasida yo‘lovchilar qolib ketdi!",
    "Havo harorati keskin pasaymoqda, isinish punktlarini tekshiring!",
  ];
  // Ssenariy kaskad belgilarining o'qiladigan nomi
  const ISSUE = {
    b01_102_power_drop: "102 markazida quvvat pasaydi", b01_comms_blindness: "Shtab aloqasiz qoldi", b01_corridors_open: "Yo‘laklar ochildi",
    b01_false_eta_promise: "Asossiz tiklanish vaqti va’da qilindi", b01_hospital_audit_done: "Shifoxona generatorlari tekshirildi", b01_hq_synced: "Shtab ishi muvofiqlashdi",
    b01_iibb_power_ok: "IIBB quvvati barqaror", b01_inner_gridlock: "Markazda tirbandlik", b01_metro_crush_risk: "Metroda tiqilinch xavfi", b01_metro_secured: "Metro nazoratda",
    b01_no_hospital_audit: "Shifoxona generatorlari tekshirilmadi", b01_outer_districts_empty: "Chekka tumanlar kuchsiz qoldi", b01_slow_hq_sync: "Shtab sekin ishga tushdi",
    b01_streets_unpatrolled: "Ko‘chalar patrulsiz", b01_tetra_stable: "TETRA aloqasi barqaror", b01_total_gridlock: "Shahar bo‘ylab tirbandlik", b02_delayed_rescue: "Qutqaruv kechikdi",
    b02_exit_crush: "Chiqishda tiqilinch", b02_life_priority: "Hayot birinchi o‘ringa qo‘yildi", b02_metro_lockdown: "Metro yopib qo‘yildi", b02_passengers_stranded: "Yo‘lovchilar qolib ketdi",
    b02_triage_bottleneck: "Chaqiruvlar navbati tiqildi", b03_honest_comms: "Aholiga halol axborot berildi", b03_info_vacuum: "Axborot bo‘shlig‘i", b04_hospital_corridor_ready: "Shifoxona yo‘lagi tayyor",
    b04_pq314_joint_ops: "Hamkorlikdagi amaliyot yo‘lga qo‘yildi", b05_authority_overreach: "Vakolatdan chiqish", b05_convoy_stalled: "Kolonna to‘xtab qoldi", b05_diesel_arrived_ontime: "Dizel o‘z vaqtida yetdi",
    b05_diesel_late_40m: "Dizel 40 daqiqa kechikdi", b05_green_corridor_directive: "Yashil yo‘lak topshirig‘i berildi", b05_hospital_crowd_tension: "Shifoxona oldida taranglik",
    b05_hospital_panic: "Shifoxonada vahima", b05_hospital_perimeter_ok: "Shifoxona atrofi xavfsiz", b05_icu_critical_delay: "Reanimatsiyada kritik kechikish", b05_interagency_req_sent: "Idoralararo talabnoma yuborildi",
    b05_offline_gap: "Oflayn axborot uzilishi", b05_rumor_contained: "Mish-mish to‘xtatildi", b05_ssv_uncoordinated: "SSV bilan kelishilmadi", b05_tanker_blocked_at_gate: "Tanker darvozada qolib ketdi",
    b05_understaffed_corridor: "Yo‘lakda kuch yetarli emas", b06_gas_safety_warned: "Gaz xavfsizligi ogohlantirildi", b06_no_gas_warning: "Gaz haqida ogohlantirilmadi", b07_bulletins_active: "Byulletenlar chiqmoqda",
    b07_fair_water_plan: "Suv adolatli taqsimlandi", b07_unequal_water: "Suv teng taqsimlanmadi", b08_deepfake_debunked: "Dipfeyk fosh qilindi", b08_panic_spike: "Vahima kuchaydi",
    b09_bonfire_backlash: "Gulxan noroziligi", b09_vulnerable_protected: "Nochorlar himoyalandi", b10_aid_blocked_by_ypk: "Yordam yo‘lda to‘silib qoldi", b10_crowd_clashes: "Olomon bilan to‘qnashuv",
    b10_no_het_rep: "HET vakili kelmadi", b10_passive_standoff: "Passiv qarama-qarshilik", b10_unlawful_detentions: "Noqonuniy ushlab turish", b11_extreme_fatigue: "Haddan tashqari charchoq",
    b11_shift_rotation_active: "Smena almashinuvi yo‘lga qo‘yildi", b12_orq407_respected: "O‘RQ-407 talabiga rioya qilindi", b13_safe_blackstart: "Tarmoq xavfsiz ishga tushdi",
    b13_second_blackout: "Ikkinchi blekaut", b14_safe_gas_restart: "Gaz xavfsiz qayta ulandi", b15_clean_standdown: "Amaliyot tartibli yakunlandi",
  };
  const issueName = (id) => ISSUE[id] || id.replace(/^b\d+_/, "").replace(/_/g, " ");

  let root, ctx, state, info, events, tab, guest, guestHost, screenRole, beat, finished, evFilter, archive, onGrading, busy;
  const $ = (s) => root.querySelector(s);
  const control = (action, data) => ctx.sendInstructorControl(action, data || {});
  const mono = (role) => `<b translate="no">${esc((role || "").slice(0, 2) || "—")}</b>`;

  const guestBeat = () => ({ ...beat, videoSlot: beat.videoSlot || beat.introSlot });

  // ---------- Kuzatuv: boshqa rollar ekrani ----------
  const blocked = () => ctx.toast("Kuzatuv rejimi: bu ekranda amal bajarib bo‘lmaydi.", false);
  async function openGuest(role, host) {
    closeGuest();
    if (!window.RoleModules[role]) {
      await new Promise((done) => {
        const s = document.createElement("script");
        s.src = FILES[role];
        s.onload = s.onerror = done;
        document.body.appendChild(s);
      });
    }
    const mod = window.RoleModules[role];
    if (!mod || !root || !host.isConnected || host.offsetParent === null) return;
    closeGuest();
    const view = document.createElement("div");
    view.style.cssText = "position:absolute;inset:0";
    host.replaceChildren(view);
    guest = mod;
    guestHost = host;
    mod.mount(view, {
      ...ctx, role, state, readOnly: true, submitDecision: blocked, send: blocked, startSimulation: blocked, sendRoleAction: blocked,
      world: (data) => control("world", data),
    });
    mod.onState?.(state);
    if (beat) mod.onBeat?.(guestBeat());
  }
  function closeGuest() {
    try {
      guest?.unmount?.();
    } catch (err) {
      console.error("[KUZATUV]", err);
    }
    guest = null;
    guestHost?.replaceChildren();
    guestHost = null;
  }

  function openTab(id) {
    tab = id;
    root.querySelectorAll("[data-page]").forEach((p) => (p.hidden = p.dataset.page !== id));
    root.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === id)));
    closeGuest();
    if (id === "r1") openGuest("R1_PUBSAFE", $("[data-stage=r1]"));
    if (id === "r2") openGuest("R2_YHXB", $("[data-stage=r2]"));
    if (id === "screens") openGuest(screenRole, $("[data-stage=screens]"));
    if (id === "archive") control("archive_list");
    render();
  }

  // ---------- Umumiy holat ----------
  function spark(key) {
    const pts = [...(info.history || []).map((h) => h[key]), Number(state[key] ?? 0)];
    if (pts.length < 2) return "";
    const xy = pts.map((v, i) => `${((i / (pts.length - 1)) * 100).toFixed(1)},${(28 - (v / 100) * 26).toFixed(1)}`).join(" ");
    return `<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${xy}" fill="none" stroke="${COLORS[key]}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function renderOverview() {
    set($("[data-metrics]"), Object.keys(METRICS).map((k) => {
      const v = Math.round(Number(state[k] ?? 0));
      return `<div class="r5-metric"><span>${METRICS[k]}</span><strong style="color:${COLORS[k]}">${v}</strong>${spark(k)}</div>`;
    }).join(""));
    const players = list(state.players);
    const pending = Object.fromEntries((info.pending || []).map((p) => [p.role, p]));
    set($("[data-people]"), `<div class="ttl">${ICON.post}<span>Ishtirokchilar</span><small>${players.filter((p) => p.role !== "R5_INSTRUCTOR" && p.connected).length} / 5</small></div>` + ROLES.map((r) => {
      const p = players.find((x) => x.role === r);
      const ch = pending[r];
      const chip = ch ? `<span class="chip ${ch.tier}">${TIERS[ch.tier]}</span>` : p ? `<span class="chip">${state.status === "running" ? "Qaror kutilmoqda" : "Tayyor"}</span>` : "";
      return `<div class="r5-person"><i style="background:${p?.connected ? "var(--green)" : p ? "var(--red)" : "var(--muted)"}"></i>
        <div><strong>${ROLE_NAMES[r]}</strong><small>${p ? `<span translate="no">${esc(p.callsign || "—")}</span>${p.connected ? "" : " · <span>Aloqa uzilgan</span>"}` : "Ulanmagan"}</small>${ch ? `<small style="color:#e4ecf7"><span>${esc(ch.label)}</span>${ch.sec === null ? "" : ` · <span>${ch.sec} s</span>`}</small>` : ""}</div>${chip}</div>`;
    }).join(""));
    const open = info.openIssues || [];
    const solved = info.resolvedIssues || [];
    set($("[data-issues]"), `<div class="ttl">${ICON.warn}<span>Ochiq muammolar</span><small>${open.length}</small></div>
      ${open.map((i) => `<div class="kv"><span style="color:var(--amber)">${esc(issueName(i))}</span></div>`).join("") || `<div class="empty">Ochiq muammo yo‘q.</div>`}
      <div class="ttl" style="margin-top:14px">${ICON.check}<span>Yechilganlari</span><small>${solved.length}</small></div>
      ${solved.map((i) => `<div class="kv"><span>${esc(issueName(i))}</span></div>`).join("") || `<div class="empty">Hozircha yo‘q.</div>`}`);
    const facilities = list(state.facilities);
    set($("[data-city]"), `<div class="ttl">${ICON.building}<span>Shahar obyektlari</span></div>` + Object.entries(KINDS).map(([k, m]) => {
      const own = facilities.filter((f) => f.kind === k);
      const bad = own.filter(window.UI.isProblem).length;
      return `<div class="kv"><span style="color:${m.color}">${m.name}</span><strong>${bad ? `<span style="color:var(--red)">${bad} ta muammoli</span> / ` : ""}${own.length}</strong></div>`;
    }).join(""));
    set($("[data-recent]"), `<div class="ttl">${ICON.list}<span>So‘nggi voqealar</span></div>` + (events.slice(-8).reverse().map(eventRow).join("") || `<div class="empty">Voqea hali yo‘q.</div>`));
  }

  // ---------- Voqealar ----------
  const eventRow = (e) => `<div class="ev" data-type="${e.type}"><time translate="no">${esc(String(e.clock).slice(-5))} · ${esc(e.beatId)}</time>${mono(e.role)}<i></i><span><i>${EVENT[e.type] || e.type}:</i> <span>${esc(e.text)}</span></span></div>`;
  function renderTimeline() {
    set($("[data-evfilter]"), ["all", ...Object.keys(EVENT)].map((k) => `<button data-ev="${k}" aria-pressed="${evFilter === k}">${k === "all" ? "Hammasi" : EVENT[k]}</button>`).join(""));
    const rows = events.filter((e) => evFilter === "all" || e.type === evFilter).slice(-400).reverse();
    set($("[data-events]"), rows.map(eventRow).join("") || `<div class="empty">Voqea hali yo‘q.</div>`);
  }

  // ---------- Baholash ----------
  function renderGrading() {
    const all = info.evaluation || [];
    const box = $("[data-grades]");
    if (!box.firstElementChild) {
      box.innerHTML = ROLES.map((r) => `
        <div class="gr" data-gr="${r}"><div><strong>${ROLE_NAMES[r]}</strong><small data-who translate="no"></small></div>
          <div><small>Avtomatik ball</small><strong data-auto style="font-size:20px"></strong></div>
          <div><div class="mini" data-counts></div><textarea data-comment maxlength="600" placeholder="Izoh: kuchli va zaif tomonlari"></textarea></div>
          <div><small>O‘qituvchi bali</small><input type="number" min="0" max="100" data-score placeholder="0–100" /><button class="btn sm green block" style="margin-top:6px" data-save="${r}">Saqlash</button></div>
          <div class="mark" data-mark></div></div>`).join("");
    }
    for (const e of all) {
      const row = box.querySelector(`[data-gr="${e.role}"]`);
      const put = (sel, v) => {
        const el = row.querySelector(sel);
        if (el.textContent !== String(v)) el.textContent = v;
      };
      put("[data-who]", list(state.players).find((p) => p.role === e.role)?.callsign || "—");
      put("[data-auto]", e.auto);
      put("[data-mark]", e.teacher !== null || Object.values(e.counts).some(Boolean) ? e.mark : "—");
      set(row.querySelector("[data-counts]"), Object.entries(e.counts).filter(([, n]) => n).map(([k, n]) => `<span class="chip ${k}"><span>${TIERS[k]}</span>: ${n}</span>`).join("")
        + `<span class="chip"><span>Amallar</span>: ${e.actions}</span>${e.avgSec === null ? "" : `<span class="chip"><span>O‘rtacha javob</span>: ${e.avgSec} s</span>`}`);
      const sync = (el, v) => {
        // Yozilayotgan yoki saqlanmagan matn ustidan yozilmasin
        if (document.activeElement !== el && !el.dataset.dirty && el.value !== v) el.value = v;
      };
      sync(row.querySelector("[data-score]"), e.teacher === null ? "" : String(e.teacher));
      sync(row.querySelector("[data-comment]"), e.comment);
    }
    const note = $("[data-note]");
    if (document.activeElement !== note && !note.dataset.dirty) note.value = info.generalNote || "";
    $("[data-publish]").disabled = !finished;
    $("[data-report]").disabled = !finished;
    const pub = $("[data-pub-state]");
    const txt = info.published ? "Baholar ishtirokchilarga e’lon qilingan." : finished ? "Baholar hali e’lon qilinmagan." : "Baholar mashg‘ulot tugagach e’lon qilinadi.";
    if (pub.__src !== txt) pub.textContent = pub.__src = txt;
  }

  // ---------- Boshqaruv ----------
  function renderControl() {
    const speed = info.speed || 1;
    root.querySelectorAll("[data-speed]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.speed) === speed)));
    const noise = $("[data-noise]");
    const v = Math.round(Number(state.commsNoiseLevel ?? 0) * 100);
    if (document.activeElement !== noise) noise.value = v;
    const out = $("[data-noise-out]");
    if (out.textContent !== `${noise.value}%`) out.textContent = `${noise.value}%`;
    const convoys = list(state.convoys).filter((c) => c.status !== "arrived");
    const sel = $("[data-w-convoy]");
    if (document.activeElement !== sel) set(sel, convoys.map((c) => `<option value="${esc(c.convoyId)}">${esc(c.label)}</option>`).join("") || `<option value="">Faol kolonna yo‘q</option>`);
  }
  function renderArchive() {
    set($("[data-archive]"), archive === null ? `<div class="empty">Arxiv yuklanmoqda…</div>` : archive.map((a) => `
      <div class="r5-person" style="grid-template-columns:1fr auto auto"><div><strong translate="no">${esc(new Date(a.finishedAt).toLocaleString("ru-RU"))}</strong><small>${esc(window.AarReport.ENDINGS[a.ending] || a.ending)}</small></div>
      <span class="mini">${(a.marks || []).map(([r, , m]) => `<span class="chip" translate="no">${esc(r.slice(0, 2))}: ${esc(m)}</span>`).join("")}</span>
      <button class="btn sm teal" data-open="${esc(a.file)}">${ICON.eye}<span>Ochish</span></button></div>`).join("") || `<div class="empty">Tugallangan mashg‘ulotlar hali yo‘q.</div>`);
  }

  function render() {
    if (!root) return;
    const paused = Boolean(state.paused);
    set($("[data-pause]"), `${paused ? ICON.play : ICON.pause}<span>${paused ? "Davom ettirish" : "Pauza"}</span>`);
    ({ overview: renderOverview, timeline: renderTimeline, grading: renderGrading, control: renderControl, archive: renderArchive })[tab]?.();
  }

  const districtOptions = Object.entries(DISTRICTS).map(([id, n]) => `<option value="${id}">${n}</option>`).join("");
  const roleOptions = ROLES.map((r) => `<option value="${r}">${ROLE_NAMES[r]}</option>`).join("");

  function pages() {
    return `
      <section class="r5-page" data-page="overview">
        <div class="r5-metrics" data-metrics></div>
        <div class="r5-cols"><div class="tac-card" data-people></div><div class="tac-card" data-issues></div><div class="tac-card" data-recent></div><div class="tac-card" data-city></div></div>
      </section>
      <section class="r5-page full" data-page="r1" hidden><div class="r5-stage" data-stage="r1"></div></section>
      <section class="r5-page full" data-page="r2" hidden><div class="r5-stage" data-stage="r2"></div></section>
      <section class="r5-page full" data-page="screens" hidden>
        <div class="ro-bar">${ROLES.map((r, i) => `<button class="btn sm ${"blue"}" data-screen="${r}" aria-pressed="${i === 0}">${ROLE_NAMES[r]}</button>`).join("")}<span class="tag" style="--s:var(--amber)">Faqat kuzatuv</span></div>
        <div class="r5-stage" data-stage="screens"></div>
      </section>
      <section class="r5-page" data-page="timeline" hidden>
        <div class="tac-card"><div class="ttl">${ICON.list}<span>Voqealar jurnali</span><button class="btn sm green" style="margin-left:auto" data-evcsv>${ICON.download}<span>CSV yuklash</span></button></div><div class="seg" data-evfilter></div><div data-events></div></div>
      </section>
      <section class="r5-page" data-page="grading" hidden>
        <div class="tac-card"><div class="ttl">${ICON.grade}<span>Ishtirokchilarni baholash</span></div><div class="note">Avtomatik ball qarorlardan hisoblanadi. O‘qituvchi bali kiritilsa, yakuniy baho shu balldan chiqadi. 86+ — 5, 71+ — 4, 56+ — 3.</div><div data-grades></div></div>
        <div class="tac-card"><div class="ttl">${ICON.list}<span>Umumiy xulosa</span></div><textarea data-note maxlength="2000" placeholder="Mashg‘ulot bo‘yicha umumiy xulosa va tavsiyalar"></textarea>
          <div class="btn-row"><button class="btn green" data-note-save>${ICON.check}<span>Xulosani saqlash</span></button><button class="btn purple" data-publish>${ICON.send}<span>Baholarni e’lon qilish</span></button><button class="btn teal" data-report>${ICON.print}<span>Yakuniy hisobot</span></button></div><div class="empty" data-pub-state></div></div>
      </section>
      <section class="r5-page" data-page="control" hidden><div class="r5-cols">
        <div class="tac-card"><div class="ttl">${ICON.sliders}<span>Vaqt va tezlik</span></div>
          <div class="btn-row"><button class="btn red" data-time="-60">−1 daqiqa</button><button class="btn green" data-time="60">+1 daqiqa</button><button class="btn teal" data-time="300">+5 daqiqa</button></div>
          <div class="btn-row">${[[1, "blue"], [2, "blue"], [4, "blue"]].map(([n, c]) => `<button class="btn ${c}" data-speed="${n}" aria-pressed="false" translate="no">${n}×</button>`).join("")}</div>
          <label class="fl"><span>Aloqa shovqini</span> <b data-noise-out translate="no">0%</b><input type="range" min="0" max="100" step="5" data-noise /></label></div>
        <div class="tac-card"><div class="ttl">${ICON.warn}<span>Barcha ekranlarga signal</span></div>
          <select data-preset><option value="">Tayyor signalni tanlang</option>${PRESETS.map((p) => `<option>${p}</option>`).join("")}</select>
          <input type="text" data-alert maxlength="200" placeholder="Yoki xabar matnini yozing" />
          <div class="btn-row"><button class="btn amber" data-alert-send>${ICON.send}<span>Signal yuborish</span></button><button class="btn" data-alert-clear>${ICON.close}<span>Signalni olib tashlash</span></button></div></div>
        <div class="tac-card"><div class="ttl">${ICON.send}<span>Shaxsiy xabar</span></div>
          <select data-pm-role>${roleOptions}</select><input type="text" data-pm-text maxlength="300" placeholder="Xabar matni" /><button class="btn blue" data-pm-send>${ICON.send}<span>Xabar yuborish</span></button></div>
        <div class="tac-card"><div class="ttl">${ICON.phone}<span>112 ga yangi chaqiruv</span></div>
          <div class="f2"><label><span>Tuman</span><select data-c-district>${districtOptions}</select></label><label><span>Og‘irligi</span><select data-c-sev><option value="life_threat">Hayotga xavf</option><option value="utility">Kommunal</option></select></label></div>
          <label class="fl"><span>To‘g‘ri yo‘naltirish</span><select data-c-exp><option value="FVV">FVV</option><option value="103">103</option><option value="R1">R1 (JXX)</option><option value="R2">R2 (YHXB)</option></select></label>
          <input type="text" data-c-text maxlength="200" placeholder="Murojaat mazmuni" /><button class="btn pink" data-call>${ICON.phone}<span>Chaqiruv yaratish</span></button></div>
        <div class="tac-card"><div class="ttl">${ICON.map}<span>Tuman holati</span></div><select data-w-district>${districtOptions}</select>
          <div class="btn-row">${[["power", "Elektr", "yellow"], ["water", "Suv", "teal"], ["looting", "Marodyorlik", "red"], ["crowd", "Olomon", "amber"]].map(([op, n, c]) => `<span class="btn-row"><button class="btn sm ${c}" data-w="${op}" data-on="true"><span>${n}</span> +</button><button class="btn sm" data-w="${op}" data-on="false"><span>${n}</span> −</button></span>`).join("")}</div></div>
        <div class="tac-card"><div class="ttl">${ICON.building}<span>Obyektda hodisa</span></div><select data-w-facility></select>
          <div class="btn-row"><button class="btn sm purple" data-inc="leak">${ICON.gas}<span>Gaz sizishi</span></button><button class="btn sm red" data-inc="fire">${ICON.fire}<span>Yong‘in</span></button><button class="btn sm amber" data-inc="damage">${ICON.warn}<span>Shikast</span></button><button class="btn sm green" data-inc="">${ICON.check}<span>Bartaraf etish</span></button></div>
          <div class="ttl" style="margin-top:14px">${ICON.truck}<span>Kolonna</span></div><select data-w-convoy></select><button class="btn sm amber" data-delay>${ICON.warn}<span>15 daqiqaga kechiktirish</span></button></div>
      </div></section>
      <section class="r5-page" data-page="archive" hidden><div class="tac-card"><div class="ttl">${ICON.archive}<span>O‘tgan mashg‘ulotlar</span><button class="btn sm blue" style="margin-left:auto" data-arch>${ICON.refresh}<span>Yangilash</span></button></div><div data-archive></div></div></section>`;
  }

  function eventsCsv() {
    const cell = (v) => `"${String(v ?? "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const t = window.I18N.t;
    const rows = [["Vaqt", "Tugun", "Turi", "Rol", "Matn"].map(t), ...events.map((e) => [e.clock, e.beatId, t(EVENT[e.type]), e.role, t(e.text)])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n")], { type: "text/csv" }));
    a.download = "voqealar.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function onClick(e) {
    if (e.target.closest("[data-stage]")) return; // kuzatilayotgan ekranning o'zi ishlaydi
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    const val = (s) => $(s).value.trim();
    const has = (k) => k in d;
    if (has("tab")) return openTab(d.tab);
    if (has("pause")) return control("toggle_pause");
    if (has("force")) return control("force_resolve");
    if (has("new")) return confirm(window.I18N.t("Joriy mashg‘ulot to‘xtatiladi. Davom etasizmi?")) && control("new_session");
    if (has("screen")) {
      screenRole = d.screen;
      root.querySelectorAll("[data-screen]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      return openGuest(screenRole, $("[data-stage=screens]"));
    }
    if (has("ev")) {
      evFilter = d.ev;
      return renderTimeline();
    }
    if (has("evcsv")) return eventsCsv();
    if (has("save")) {
      const row = b.closest("[data-gr]");
      row.querySelectorAll("[data-dirty]").forEach((x) => delete x.dataset.dirty);
      return control("grade", { role: d.save, score: row.querySelector("[data-score]").value, comment: row.querySelector("[data-comment]").value });
    }
    if (has("noteSave")) {
      delete $("[data-note]").dataset.dirty;
      return control("general_note", { text: $("[data-note]").value });
    }
    if (has("publish")) return control("publish_grades");
    if (has("report")) return finished && window.AarReport.show({ ...finished, evaluation: info.evaluation, generalNote: info.generalNote }, { role: ctx.role, onNewSession: () => control("new_session") });
    if (has("time")) return control("add_time", { value: Number(d.time) });
    if (has("speed")) return control("set_speed", { value: Number(d.speed) });
    if (has("alertSend")) {
      if (!val("[data-alert]")) return ctx.toast("Avval xabar matnini yozing.", false);
      control("inject_alert", val("[data-alert]"));
      return ($("[data-alert]").value = "");
    }
    if (has("alertClear")) return control("clear_alert");
    if (has("pmSend")) {
      control("private_message", { role: val("[data-pm-role]"), text: val("[data-pm-text]") });
      return ($("[data-pm-text]").value = "");
    }
    if (has("call")) {
      control("world", { op: "call", district: val("[data-c-district]"), severity: val("[data-c-sev]"), expected: val("[data-c-exp]"), text: val("[data-c-text]") });
      return ($("[data-c-text]").value = "");
    }
    if (has("w")) return control("world", { op: d.w, district: val("[data-w-district]"), on: d.on === "true" });
    if (has("inc")) return control("world", { op: "incident", facility: val("[data-w-facility]"), kind: d.inc });
    if (has("delay")) return control("world", { op: "convoy_delay", convoy: val("[data-w-convoy]") });
    if (has("arch")) return control("archive_list");
    if (has("open")) return control("archive_get", { file: d.open });
  }

  window.RoleModules["R5_INSTRUCTOR"] = {
    mount(el, context) {
      root = el;
      ctx = context;
      state = ctx.state || {};
      info = {};
      events = [];
      archive = guest = guestHost = beat = finished = null;
      screenRole = "R0_CHIEF";
      evFilter = "all";
      root.innerHTML = `<div class="r5">
        <nav class="r5-nav glass">${TABS.map(([id, n, icon]) => `<button class="r5-tab" data-tab="${id}" title="${n}">${ICON[icon]}<span>${n}</span></button>`).join("")}
          <div class="r5-quick"><button class="btn amber" data-pause></button><button class="btn blue" data-force title="Tugunni yakunlash">${ICON.skip}<span>Tugunni yakunlash</span></button><button class="btn red" data-new title="Yangi mashg‘ulot">${ICON.refresh}<span>Yangi mashg‘ulot</span></button></div>
        </nav><div class="r5-body">${pages()}</div></div>`;
      root.onclick = onClick;
      root.oninput = (e) => {
        if (e.target.matches("[data-score],[data-comment],[data-note]")) e.target.dataset.dirty = "1";
        if (e.target.matches("[data-noise]")) $("[data-noise-out]").textContent = `${e.target.value}%`;
      };
      root.onchange = (e) => {
        if (e.target.matches("[data-noise]")) {
          control("set_noise", { value: Number(e.target.value) });
          e.target.blur();
        }
        if (e.target.matches("[data-preset]") && e.target.value) $("[data-alert]").value = e.target.value;
      };
      loadFacilities().then((data) => {
        if (!root) return;
        $("[data-w-facility]").innerHTML = Object.entries(KINDS).map(([k, m]) => `<optgroup label="${m.name}">${data.facilities.filter((f) => f.kind === k).map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join("")}</optgroup>`).join("");
      });
      onGrading = () => root && openTab("grading");
      window.addEventListener("open-grading", onGrading);
      openTab("overview");
    },
    onState(next) {
      state = next || {};
      try {
        guest?.onState?.(state);
      } catch (err) {
        console.error("[KUZATUV]", err);
      }
      render();
    },
    onBeat(payload) {
      beat = payload;
      finished = null;
      guest?.onBeat?.(guestBeat());
    },
    onFinished(report) {
      beat = null;
      finished = report;
      render();
    },
    onInstructor(type, data) {
      if (type === "instructor_events") events = data;
      if (type === "instructor_event") events.push(data);
      if (type === "instructor_update") info = data;
      if (type === "archive_list") archive = data;
      if (type === "archive_report") return window.AarReport.show(data, { role: ctx.role });
      // Voqealar ketma-ket kelsa, ekran bir marta chiziladi
      if (!busy) busy = requestAnimationFrame(() => {
        busy = 0;
        render();
      });
    },
    unmount() {
      closeGuest();
      window.removeEventListener("open-grading", onGrading);
      if (root) root.innerHTML = "";
      root = null;
    },
  };
})();
