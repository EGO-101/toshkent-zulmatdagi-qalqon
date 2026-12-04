/**
 * Toshkent: Zulmatdagi Qalqon (B-Model v2.0)
 * Rol: R4_LOGISTICS — IIBB Moddiy-texnika ta'minoti (MTT) va Shtablararo aloqa boshlig'i
 * Fayl: public/roles/R4_logistics/R4_logistics.js
 *
 * Yuridik chegara (O'RQ-790 38-modda, VMQ-171):
 * - Chap zona: Faqat IIBB ichki resurslarini boshqarish (BUYRUQ rejimi)
 * - O'ng zona: Tashqi kommunal va tibbiyot tarmoqlarini kuzatish (READ-ONLY) + Shtab talabnomasi
 */
(function () {
  const REQUESTS = {
    heating_shelters_generators: "Isinish punktlariga generator", pump_station_status: "Nasos stansiyalari holati",
    lift_rescue_escort: "Lift qutqaruviga eskort", gas_leak_brigade_escort: "Gaz brigadasiga eskort",
    yakkasaroy_valve_isolation: "Yakkasaroyda gazni uzish", diesel_rshtyoim_priority: "RSHTYoIM uchun dizel",
    hospital_diesel_status: "Shifoxonalar dizel holati", dispatch_het_rep_and_warm_bus: "HET vakili va issiq avtobus",
    priority_convoy_manifest: "Kolonnalar ro‘yxati", water_tankers_dense_districts: "Zich tumanlarga suv sisternasi",
    emergency_water_backup: "Zaxira suv", priority_grid_hospitals_and_water: "Avval shifoxona va suvga elektr",
    ses_water_quality_certificate: "SES suv xulosasi",
  };

  window.RoleModules = window.RoleModules || {};


  // Colyseus MapSchema yoki oddiy JS obyektni xavfsiz aylanish
  function forEachMap(mapLike, callback) {
    if (!mapLike) return;
    if (typeof mapLike.forEach === "function") {
      mapLike.forEach((val, key) => callback(val, key));
    } else if (typeof mapLike === "object") {
      Object.keys(mapLike).forEach((key) => callback(mapLike[key], key));
    }
  }

  // Colyseus ArraySchema yoki oddiy massivni xavfsiz o'qish
  function toArray(arrLike) {
    if (!arrLike) return [];
    if (Array.isArray(arrLike)) return arrLike;
    const out = [];
    if (typeof arrLike.forEach === "function") {
      arrLike.forEach((item) => out.push(item));
    }
    return out;
  }

  function levelColor(pct) {
    if (pct >= 60) return "var(--green)";
    if (pct >= 30) return "var(--amber)";
    return "var(--red)";
  }

  window.RoleModules["R4_LOGISTICS"] = {
    container: null,
    ctx: null,
    currentBeat: null,
    submittedKey: null,
    localNotes: [],
    localSwitches: {
      hqReserveChecked: false,
      fuelCouponsReady: false,
      tetraSwapScheduled: false,
      hotTeaDispatched: false,
    },

    mount(containerEl, ctx) {
      this.container = containerEl;
      this.ctx = ctx;
      this.currentBeat = null;
      this.submittedKey = null;


      this.render();
    },

    onState(state) {
      if (this.ctx) this.ctx.state = state;
      this.render();
    },

    onBeat(beatPayload) {
      this.currentBeat = beatPayload;
      this.submittedKey = null;
      this.render();
    },

    onDecisionAck(ackPayload) {
      if (ackPayload && ackPayload.key) {
        this.submittedKey = ackPayload.key;
        this.addLocalLog(`Qaror tasdiqlandi: [${ackPayload.key}] (${ackPayload.beatId || ""})`);
        this.render();
      }
    },

    unmount() {
      if (this.container) window.UI.set(this.container, "");
    },

    addLocalLog(msg) {
      const now = new Date().toTimeString().slice(0, 5);
      this.localNotes.unshift(`[${now}] ${msg}`);
      if (this.localNotes.length > 6) this.localNotes.pop();
    },

    toggleLocalPrep(switchKey, labelText) {
      if (this.localSwitches[switchKey]) return;
      this._pendingPrep = { switchKey, labelText };
      this.ctx.sendRoleAction("prepare", { item: switchKey });
    },

    onActionResult(r) {
      if (r.action === "prepare" && this._pendingPrep) {
        if (r.ok || r.message.includes("bajarilgan")) {
          this.localSwitches[this._pendingPrep.switchKey] = true;
          this.addLocalLog(`Tayyorgarlik bajarildi`);
        }
        this._pendingPrep = null;
      } else if (r.action === "confirm_fact") {
        this.addLocalLog(r.message);
      }
      this.render();
    },

    onNotice(n) {
      this.addLocalLog(n.message);
      this.render();
    },

    render() {
      if (!this.container) return;
      const state = this.ctx?.state || {};
      const status = state.status || "lobby";

      const log = state.iibbLogistics || {};
      const hqGen = Math.round(log.hqGeneratorMinutes ?? 240);
      const distGen = Math.round(log.districtGeneratorsAvg ?? 180);
      const fuel = Math.round(log.patrolFuelLiters ?? 14000);
      const tetra = Math.round(log.tetraBatteriesReady ?? 320);
      const catering = Boolean(log.shiftCateringActive);

      const hqPct = Math.min(100, Math.round((hqGen / 240) * 100));
      const distPct = Math.min(100, Math.round((distGen / 180) * 100));
      const fuelPct = Math.min(100, Math.round((fuel / 14000) * 100));
      const tetraPct = Math.min(100, Math.round((tetra / 320) * 100));

      // Shifoxonalar (Read-Only)
      const hospitalsHtml = [];
      forEachMap(state.hospitals, (h) => {
        const mins = Math.round(h.dieselMinutesLeft ?? 0);
        const isGrid = h.status === "grid";
        const isCrit = !isGrid && (h.status === "critical" || mins <= 100);
        const barPct = isGrid ? 100 : Math.min(100, Math.round((mins / 180) * 100));
        const barColor = isGrid ? "var(--green)" : isCrit ? "var(--red)" : "var(--amber)";
        hospitalsHtml.push(`
          <div class="r4-hosp-card ${isCrit ? "critical" : ""}">
            <div class="r4-hosp-title">${h.name || h.id}</div>
            <div class="r4-hosp-meta">
              <span>Manba: <strong>${isGrid ? "220 kV tarmoq" : "Zaxira dizel"}</strong></span>
              <span style="color:${barColor};font-weight:700;">${isGrid ? "Barqaror" : mins + " daq qoldi"}</span>
            </div>
            <div class="r4-bar-track">
              <div class="r4-bar-fill" style="width:${barPct}%;background:${barColor};"></div>
            </div>
          </div>
        `);
      });

      // 12 tuman elektr/suv holati (Read-Only)
      const districtsHtml = [];
      forEachMap(state.districts, (d) => {
        districtsHtml.push(`
          <div class="r4-dist-chip" title="${d.name}: elektr ${d.powerOn ? "bor" : "yo‘q"}, suv ${d.waterOn ? "bor" : "yo‘q"}">
            <span>${d.name}</span>
            <span class="r4-dots">
              <span class="r4-dot ${d.powerOn ? "on-el" : ""}"></span>
              <span class="r4-dot ${d.waterOn ? "on-wt" : ""}"></span>
            </span>
          </div>
        `);
      });

      // Yuborilgan shtab talabnomalari
      const reqs = toArray(state.interagencyRequests);
      const reqsHtml = reqs.length
        ? reqs
            .slice()
            .reverse()
            .map(
              (r) => `
              <div class="r4-req-item">
                <div>
                  <strong style="color:var(--cyan);">[${r.targetAgency}]</strong>
                  <span>${REQUESTS[r.requestType] || r.requestType}</span>
                  <span style="color:var(--muted);margin-left:6px;">• ETA: ${Math.round(r.etaMinutes || 0)} daq</span>
                </div>
                <div class="r4-badges">
                  <span class="r4-badge ${r.escortLinkedR2 ? "linked" : ""}">R2 Eskort: ${r.escortLinkedR2 ? "ha" : "yo‘q"}</span>
                  <span class="r4-badge ${r.guardLinkedR1 ? "linked" : ""}">R1 Qo‘riqlov: ${r.guardLinkedR1 ? "ha" : "yo‘q"}</span>
                </div>
              </div>`
            )
            .join("")
        : `<div style="font-size:12.5px;color:var(--muted);padding:6px;">Hozircha tashqi idoralarga shtab talabnomasi kiritilmagan.</div>`;

      const html = `
        <div class="r4-root">
          <div class="r4-split-grid">
            <!-- CHAP ZONA: IIBB ICHKI TA'MINOTI (BUYRUQ) -->
            <section class="r4-zone">
              <div class="r4-zone-header cmd">
                <span>IIBB ichki ta’minoti va zaxiralar</span>
                <span class="r4-tag-cmd">Buyruq zonasi</span>
              </div>
              <div class="r4-zone-body">
                <div class="r4-metric-card">
                  <div class="r4-metric-top">
                    <span class="r4-metric-name">IIBB va 102 markazi dizel generatori</span>
                    <span class="r4-metric-val" style="color:${levelColor(hqPct)};">${hqGen} daq</span>
                  </div>
                  <div class="r4-bar-track"><div class="r4-bar-fill" style="width:${hqPct}%;background:${levelColor(hqPct)};"></div></div>
                </div>

                <div class="r4-metric-card">
                  <div class="r4-metric-top">
                    <span class="r4-metric-name">12 tuman IIO FMB generatorlari (o‘rtacha)</span>
                    <span class="r4-metric-val" style="color:${levelColor(distPct)};">${distGen} daq</span>
                  </div>
                  <div class="r4-bar-track"><div class="r4-bar-fill" style="width:${distPct}%;background:${levelColor(distPct)};"></div></div>
                </div>

                <div class="r4-metric-card">
                  <div class="r4-metric-top">
                    <span class="r4-metric-name">Patrul avtomobillari yonilg‘i zaxirasi</span>
                    <span class="r4-metric-val" style="color:${levelColor(fuelPct)};">${fuel.toLocaleString()} L</span>
                  </div>
                  <div class="r4-bar-track"><div class="r4-bar-fill" style="width:${fuelPct}%;background:${levelColor(fuelPct)};"></div></div>
                </div>

                <div class="r4-metric-card">
                  <div class="r4-metric-top">
                    <span class="r4-metric-name">TETRA / VHF zaxira akkumulyatorlari</span>
                    <span class="r4-metric-val" style="color:${levelColor(tetraPct)};">${tetra} kompl.</span>
                  </div>
                  <div class="r4-bar-track"><div class="r4-bar-fill" style="width:${tetraPct}%;background:${levelColor(tetraPct)};"></div></div>
                </div>

                <div class="r4-metric-card" style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="r4-metric-name">Dala oshxonasi va isinish bazasi</span>
                  <span style="font-size:12.5px;font-weight:700;color:${catering ? "var(--green)" : "var(--amber)"};">
                    ${catering ? "Faol (ta’minlanmoqda)" : "Kutilmoqda"}
                  </span>
                </div>

                <div class="r4-internal-actions">
                  <button class="r4-mini-btn ${this.localSwitches.hqReserveChecked ? "active" : ""}" data-prep="hqReserveChecked">
                    IIBB / 102 generator auditi
                    <span>Zaxira bak va UPS holatini belgilash</span>
                  </button>
                  <button class="r4-mini-btn ${this.localSwitches.fuelCouponsReady ? "active" : ""}" data-prep="fuelCouponsReady">
                    YPX/PPX yonilg‘i talonlari
                    <span>Avtobaza zaxira limitini ochish</span>
                  </button>
                  <button class="r4-mini-btn ${this.localSwitches.tetraSwapScheduled ? "active" : ""}" data-prep="tetraSwapScheduled">
                    TETRA batareya almashinuvi
                    <span>3-kanal orqali R3 ga tayyorlik berish</span>
                  </button>
                  <button class="r4-mini-btn ${this.localSwitches.hotTeaDispatched ? "active" : ""}" data-prep="hotTeaDispatched">
                    Tungi postlarga issiq choy
                    <span>Sovuqdagi naryadlar ta’minoti</span>
                  </button>
                </div>
              </div>
            </section>

            <!-- O'NG ZONA: SHAHAR SHTABI MONITORI (READ-ONLY) -->
            <section class="r4-zone">
              <div class="r4-zone-header ro">
                <span>Shahar shtabi va kommunal tarmoqlar</span>
                <span class="r4-tag-ro">Faqat kuzatuv</span>
              </div>
              <div class="r4-zone-body">
                <div class="r4-sec">Muhim shifoxonalar: generator vaqti</div>
                <div class="r4-hosp-grid">${hospitalsHtml.join("")}</div>

                <div class="r4-sec">
                  <span>12 tuman: elektr va suv holati</span>
                  <span><span style="color:var(--yellow);">●</span> Elektr &nbsp; <span style="color:var(--cyan);">●</span> Suv</span>
                </div>
                <div class="r4-districts-strip">${districtsHtml.join("")}</div>

                <div class="r4-sec">R3 so‘ragan faktlarni tasdiqlash</div>
                <div style="display:flex;gap:6px;">
                  <button class="btn teal" data-fact="rumor_water">Suv sifati (SES xulosasi)</button>
                  <button class="btn teal" data-fact="rumor_5days">Tiklanish holati (MET/HET)</button>
                </div>

                <div class="r4-sec">Idoralarga yuborilgan talabnomalar</div>
                <div class="r4-req-list">${reqsHtml}</div>

                ${
                  this.localNotes.length
                    ? `<div class="r4-notes">
                        ${this.localNotes.map((n) => `<div>${n}</div>`).join("")}
                      </div>`
                    : ""
                }
              </div>
            </section>
          </div>

        </div>
      `;

      if (!window.UI.set(this.container, html)) return;
      // Media slotni ulash (agar videoSlot mavjud bo'lsa)
      this.container.querySelectorAll("[data-fact]").forEach((btn) => {
        btn.addEventListener("click", () => this.ctx.sendRoleAction("confirm_fact", { rumorId: btn.dataset.fact }));
      });

      this.container.querySelectorAll("[data-prep]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-prep");
          const title = key;
          this.toggleLocalPrep(key, title);
        });
      });
    },
  };
})();