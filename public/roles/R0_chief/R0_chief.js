/**
 * R0_chief.js — Toshkent shahar IIBB Boshlig'i (R0_CHIEF)
 * 5 displeyli kinematografik kabinet (matrix3d + okklyuziya qatlami)
 * Shartnoma: CONTRACT.md v1.1 | SPEC.md v1.0 | BlackoutState.ts bilan 100% mos
 */
(function () {
  "use strict";

  window.RoleModules = window.RoleModules || {};


  const METRIC_META = [
    { key: "humanSafety", label: "Aholi xavfsizligi", unit: "%", invert: false },
    { key: "utilityStability", label: "Kommunal barqarorlik", unit: "%", invert: false },
    { key: "publicTrust", label: "Jamoat ishonchi", unit: "%", invert: false },
    { key: "legality", label: "Qonuniylik (O‘RQ)", unit: "%", invert: false },
    { key: "resourceReserve", label: "Resurs zaxirasi", unit: "%", invert: false },
    { key: "staffFatigue", label: "Shaxsiy tarkib charchog‘i", unit: "%", invert: true, warnAt: 72 }
  ];

  const DISTRICT_LABELS = {
    olmazor: "Olmazor",
    yunusobod: "Yunusobod",
    mirzo_ulugbek: "M. Ulug‘bek",
    yashnobod: "Yashnobod",
    bektemir: "Bektemir",
    mirobod: "Mirobod",
    yakkasaroy: "Yakkasaroy",
    sergeli: "Sergeli",
    yangihayot: "Yangihayot",
    chilonzor: "Chilonzor",
    uchtepa: "Uchtepa",
    shayxontohur: "Shayxontohur"
  };

  const PHASE_LABELS = {
    1: "I bosqich (0–15 daq)",
    2: "II bosqich (15–60 daq)",
    3: "III bosqich (1–6 soat)",
    4: "IV bosqich (6–24 soat)",
    5: "V bosqich (24–72 soat)"
  };

  const EXTERNAL_AGENCIES = [
    { id: "HOKIMIYAT", name: "Shahar Hokimiyati", mode: "Shtab so‘rovi" },
    { id: "FVV", name: "Toshkent FVV", mode: "Muvofiqlashtirish" },
    { id: "SSV", name: "SSV / Tez yordam", mode: "Hamkorlik rejasi" },
    { id: "MET_HET", name: "MET / HET", mode: "Shtab so‘rovi" },
    { id: "SUV", name: "Suv ta’minoti", mode: "Muvofiqlashtirish" },
    { id: "HUDUDGAZ", name: "Hududgaz", mode: "Hamkorlik rejasi" }
  ];

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toEntries(collection) {
    if (!collection) return [];
    if (typeof collection.forEach === "function" && !Array.isArray(collection)) {
      const out = [];
      collection.forEach((v, k) => out.push([k, v]));
      return out;
    }
    if (Array.isArray(collection)) return collection.map((v, i) => [i, v]);
    return Object.entries(collection);
  }

  function getFromMap(collection, key) {
    if (!collection) return null;
    if (typeof collection.get === "function") {
      return collection.get(key) || collection.get(String(key).toUpperCase()) || null;
    }
    return collection[key] || collection[String(key).toUpperCase()] || null;
  }

  let _container = null;
  let _ctx = null;
  let _state = {};
  let _beat = null;
  let _selectedKey = null;
  let _tooltipEl = null;
  let _rigEl = null;
  let _onMouseMove = null;

  function sendAction(type, payload) {
    if (!_ctx) return;
    if (type === "start_simulation" && typeof _ctx.startSimulation === "function") {
      _ctx.startSimulation(payload || {});
      return;
    }
    if (type === "submit_decision" && typeof _ctx.submitDecision === "function") {
      _ctx.submitDecision(payload.key);
      return;
    }
    if (typeof _ctx.send === "function") {
      _ctx.send(type, payload || {});
      return;
    }
    if (_ctx.room && typeof _ctx.room.send === "function") {
      _ctx.room.send(type, payload || {});
    }
  }

  function metricColor(val, invert) {
    const v = Number(val) || 0;
    if (invert) {
      if (v > 72) return "var(--red)";
      if (v > 55) return "var(--amber)";
      return "var(--green)";
    }
    if (v < 35) return "var(--red)";
    if (v < 60) return "var(--amber)";
    return "var(--green)";
  }

  function renderMetrics() {
    const host = _container.querySelector("[data-r0-metrics]");
    const fatigueWarn = _container.querySelector("[data-r0-fatigue-warn]");
    if (!host) return;
    window.UI.set(host, METRIC_META.map((m) => {
      const raw = _state[m.key] !== undefined ? Number(_state[m.key]) : 0;
      const clamped = Math.max(0, Math.min(100, raw));
      const color = metricColor(clamped, m.invert);
      return `
        <div class="r0-metric">
          <div class="r0-metric-row">
            <span>${esc(m.label)}</span>
            <strong style="color:${color}">${clamped.toFixed(1)}${m.unit}</strong>
          </div>
          <div class="r0-bar-track">
            <div class="r0-bar-fill" style="width:${clamped}%;background:${color}"></div>
          </div>
        </div>
      `;
    }).join(""));

    if (fatigueWarn) {
      const f = Number(_state.staffFatigue || 0);
      fatigueWarn.classList.toggle("is-visible", f > 72);
    }
  }

  function renderTelemetry() {
    const clockEl = _container.querySelector("[data-r0-clock]");
    const phaseEl = _container.querySelector("[data-r0-phase]");
    const tempEl = _container.querySelector("[data-r0-temp]");
    const timerEl = _container.querySelector("[data-r0-timer]");
    const noiseEl = _container.querySelector("[data-r0-noise]");
    const casEl = _container.querySelector("[data-r0-casualties]");

    if (clockEl) clockEl.textContent = _state.simClock || (_beat && _beat.simTime) || "17.11.2026 18:30";
    if (phaseEl) {
      const p = _state.phase;
      phaseEl.textContent = typeof p === "number" ? (PHASE_LABELS[p] || `${p}-bosqich`) : (p || "I bosqich");
    }
    if (tempEl) tempEl.textContent = (_state.temperatureC !== undefined ? _state.temperatureC : -4) + "°C";
    if (timerEl) timerEl.textContent = (_state.beatTimerSec !== undefined ? _state.beatTimerSec : "--") + " s";
    if (noiseEl) noiseEl.textContent = Math.round((_state.commsNoiseLevel || 0) * 100) + "%";
    if (casEl) {
      const confirmed = _state.casualtiesConfirmed !== undefined ? _state.casualtiesConfirmed : 0;
      casEl.textContent = _state.casualtyState === "verifying" ? `${confirmed} (tekshirilmoqda)` : `${confirmed} (tasdiqlangan)`;
    }
  }

  function renderDistricts() {
    const host = _container.querySelector("[data-r0-districts]");
    if (!host) return;
    const keys = Object.keys(DISTRICT_LABELS);
    window.UI.set(host, keys.map((k) => {
      const d = getFromMap(_state.districts, k) || {};
      const risk = d.riskLevel || "high";
      const power = Boolean(d.powerOn);
      const looting = Boolean(d.lootingActive);
      const isHot = looting || (!power && risk === "critical");
      const badge = looting ? "Marodyorlik" : power ? "Elektr bor" : { critical: "Xavf: o‘ta yuqori", high: "Xavf: yuqori", medium: "Xavf: o‘rta" }[risk];
      return `
        <div class="r0-dist-chip ${isHot ? "is-hot" : ""}">
          <span>${esc(DISTRICT_LABELS[k])}</span>
          <strong style="color:${isHot ? "var(--red)" : power ? "var(--green)" : "var(--muted)"}">${esc(badge)}</strong>
        </div>
      `;
    }).join(""));
  }

  function renderStaffAndAgencies() {
    const playersHost = _container.querySelector("[data-r0-players]");
    const agenciesHost = _container.querySelector("[data-r0-agencies]");
    if (playersHost) {
      const entries = toEntries(_state.players);
      if (entries.length === 0) {
        window.UI.set(playersHost, `<div class="r0-list-item"><span>Shtab ulanishi kutilmoqda...</span></div>`);
      } else {
        window.UI.set(playersHost, entries.map(([, p]) => {
          const online = p && p.connected !== false;
          return `
            <div class="r0-list-item">
              <span><i class="r0-dot" style="background:${online ? "var(--green)" : "var(--red)"}"></i>${esc(window.AarReport.ROLE_NAMES[p?.role] || p?.callsign || "Noma’lum")}</span>
              <span>${esc((p && p.callsign !== p.role && p.callsign) || (online ? "Aloqada" : "Uzilgan"))}</span>
            </div>
          `;
        }).join(""));
      }
    }
    if (agenciesHost) {
      window.UI.set(agenciesHost, EXTERNAL_AGENCIES.map((a) => `
        <div class="r0-list-item">
          <span>${esc(a.name)}</span>
          <span>${esc(a.mode)}</span>
        </div>
      `).join(""));
    }
  }

  function renderTopBarAndAlerts() {
    const beatBadge = _container.querySelector("[data-r0-beat-badge]");
    const pauseBadge = _container.querySelector("[data-r0-pause-badge]");
    const prosBadge = _container.querySelector("[data-r0-pros-badge]");
    const alertStrip = _container.querySelector("[data-r0-alert-strip]");

    if (beatBadge) {
      const bId = (_beat && _beat.beatId) || _state.currentBeatId || "—";
      beatBadge.textContent = `Tugun: ${bId}`;
    }
    if (pauseBadge) {
      const paused = Boolean(_state.paused);
      pauseBadge.textContent = paused ? "Pauza" : { running: "Faol", finished: "Yakunlandi" }[_state.status] || "Kutish";
      pauseBadge.className = "r0-badge " + (paused ? "r0-badge--warn" : "");
    }
    if (prosBadge) {
      const hasPros = Boolean(_state.prosecutorWarning);
      prosBadge.style.display = hasPros ? "inline-flex" : "none";
      prosBadge.textContent = "Prokuratura ogohlantirishi (O‘RQ-737/407)";
    }
    if (alertStrip) {
      const msg = _state.activeAlertBanner || (_state.prosecutorWarning ? "PROKURATURA NAZORATI: Vakolat doirasidan chiqish xavfi!" : "");
      alertStrip.textContent = msg;
      alertStrip.classList.toggle("is-visible", Boolean(msg));
    }
  }

  function renderCenterScreen() {
    const titleEl = _container.querySelector("[data-r0-beat-title]");
    const promptEl = _container.querySelector("[data-r0-prompt-short]");
    const optsHost = _container.querySelector("[data-r0-options]");
    const videoEl = _container.querySelector("[data-r0-video]");
    const videoFallback = _container.querySelector("[data-r0-video-fallback]");

    const status = (_state.status || "").toLowerCase();
    const isLobby = status !== "running" && status !== "finished";

    if (titleEl) {
      window.UI.set(titleEl, `
        <span>${esc((_beat && _beat.title) || "IIBB Markaziy Shtabi")}</span>
        <span>${esc((_beat && _beat.beatId) || _state.currentBeatId || "B01")}</span>
      `);
    }

    if (videoFallback && _beat) {
      videoFallback.style.cssText = "display:block;width:100%;height:100%";
      _ctx.renderMediaSlot(videoFallback, _beat.videoSlot, "IIBB video-kanali");
    }

    if (isLobby) {
      if (promptEl) promptEl.textContent = "Toshkent elektr halqasi barqaror emas. Shtab simulyatsiyasini boshlashga tayyor.";
      if (optsHost && !optsHost.querySelector("[data-r0-start]")) {
        optsHost.innerHTML = `<button class="btn-signal" data-r0-start>Simulyatsiyani boshlash (B01)</button>`;
        const startBtn = optsHost.querySelector("[data-r0-start]");
        if (startBtn) {
          startBtn.addEventListener("click", () => sendAction("start_simulation", {}));
        }
      }
      return;
    }

    if (promptEl) {
      promptEl.textContent = (_beat && _beat.promptShort) || "Shtab qarori kutilmoqda...";
    }

    // Qaror tugmalari pastki umumiy panelda; bu yerda topshiriq yuboriladi.
    if (optsHost && !optsHost.querySelector("[data-r0-dir-send]")) {
      optsHost.innerHTML = `
        <select data-r0-dir-role >
          <option value="R1_PUBSAFE">R1 · JXX</option>
          <option value="R2_YHXB">R2 · YHXB</option>
          <option value="R3_INFO112">R3 · 102/112</option>
          <option value="R4_LOGISTICS">R4 · MTT</option>
        </select>
        <input data-r0-dir-text maxlength="200" placeholder="Topshiriq matni"  />
        <button class="btn blue" data-r0-dir-send>Topshiriq yuborish</button>`;
      optsHost.querySelector("[data-r0-dir-send]").addEventListener("click", () => {
        const input = optsHost.querySelector("[data-r0-dir-text]");
        const targetRole = optsHost.querySelector("[data-r0-dir-role]").value;
        _ctx.sendRoleAction("directive", { targetRole, text: input.value });
        input.value = "";
      });
    }
  }

  function renderAll() {
    if (!_container) return;
    renderTopBarAndAlerts();
    renderMetrics();
    renderTelemetry();
    renderCenterScreen();
    renderDistricts();
    renderStaffAndAgencies();
  }

  window.RoleModules["R0_CHIEF"] = {
    mount(containerEl, ctx) {
      _container = containerEl;
      _ctx = ctx || {};
      _state = {};
      _beat = null;
      _selectedKey = null;

      _container.innerHTML = `
        <div class="r0-root">
          <div class="r0-topbar">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="r0-badge">R0 · IIBB Boshlig‘i</span>
              <span class="r0-badge" data-r0-beat-badge>Tugun: —</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="r0-badge r0-badge--red" data-r0-pros-badge style="display:none"></span>
              <span class="r0-badge" data-r0-pause-badge>TAYYOR</span>
            </div>
          </div>

          <div class="r0-alert-strip" data-r0-alert-strip></div>

          <div class="r0-stage">
            <div class="r0-rig" data-r0-rig>
              <section class="r0-screen r0-screen--1">
                <div class="r0-scr-head"><span>Tizim barometri</span><span>6 ko‘rsatkich</span></div>
                <div class="r0-scr-body">
                  <div data-r0-metrics></div>
                  <div class="r0-fatigue-warn" data-r0-fatigue-warn>
                    Diqqat: charchoq &gt; 72%! Ijobiy qarorlar samarasi 0.70× ga tushdi. Smena rotatsiyasi zarur.
                  </div>
                </div>
              </section>

              <section class="r0-screen r0-screen--2">
                <div class="r0-scr-head"><span>Operativ shtab</span><span>Telemetriya</span></div>
                <div class="r0-scr-body">
                  <div class="r0-clock-box">
                    <div class="r0-kv-k">Simulyatsiya vaqti</div>
                    <div class="r0-clock-val" data-r0-clock>17.11.2026 18:30</div>
                  </div>
                  <div class="r0-kv-grid">
                    <div class="r0-kv"><div class="r0-kv-k">Bosqich</div><div class="r0-kv-v" data-r0-phase>I bosqich</div></div>
                    <div class="r0-kv"><div class="r0-kv-k">Harorat</div><div class="r0-kv-v" data-r0-temp>-4°C</div></div>
                    <div class="r0-kv"><div class="r0-kv-k">Tugun taymeri</div><div class="r0-kv-v" data-r0-timer>-- s</div></div>
                    <div class="r0-kv"><div class="r0-kv-k">Aloqa shovqini</div><div class="r0-kv-v" data-r0-noise>0%</div></div>
                  </div>
                  <div class="r0-kv">
                    <div class="r0-kv-k">Talafotlar holati</div>
                    <div class="r0-kv-v" data-r0-casualties>0 (tasdiqlangan)</div>
                  </div>
                </div>
              </section>

              <section class="r0-screen r0-screen--3">
                <div class="r0-scr-head"><span>Markaziy qaror terminali</span><span>O‘RQ-790 / 737 / 407</span></div>
                <div class="r0-scr-body">
                  <div class="r0-video-frame">
                    <video data-r0-video playsinline muted loop style="display:none"></video>
                    <div class="r0-video-fallback" data-r0-video-fallback>
                      <span style="color:var(--red);font-weight:700;letter-spacing:0.08em;">IIBB video-kanali</span>
                      <span>Signal kutish rejimida (Oflayn LAN)</span>
                    </div>
                  </div>
                  <div class="r0-beat-title" data-r0-beat-title></div>
                  <div class="r0-prompt-short" data-r0-prompt-short></div>
                  <div class="r0-options" data-r0-options></div>
                </div>
              </section>

              <section class="r0-screen r0-screen--4">
                <div class="r0-scr-head"><span>12 tuman kesimi</span><span>JXX kuzatuvi</span></div>
                <div class="r0-scr-body">
                  <div class="r0-dist-grid" data-r0-districts></div>
                </div>
              </section>

              <section class="r0-screen r0-screen--5">
                <div class="r0-scr-head"><span>Shtablararo aloqa</span><span></span></div>
                <div class="r0-scr-body">
                  <div style="font-size:12px;color:var(--muted);">IIBB rahbariyati</div>
                  <div style="display:flex;flex-direction:column;gap:5px;" data-r0-players></div>
                  <div style="font-size:12px;color:var(--muted);margin-top:6px;">Tashqi idoralar (faqat muvofiqlashtirish)</div>
                  <div style="display:flex;flex-direction:column;gap:5px;" data-r0-agencies></div>
                </div>
              </section>
            </div>

            <div class="r0-occlusion"></div>
            <div class="r0-desk-edge"></div>
          </div>

          <div class="r0-hover-detail" data-r0-tooltip></div>
        </div>
      `;

      _tooltipEl = _container.querySelector("[data-r0-tooltip]");
      _rigEl = _container.querySelector("[data-r0-rig]");

      const videoEl = _container.querySelector("[data-r0-video]");
      const videoFallback = _container.querySelector("[data-r0-video-fallback]");
      if (videoEl) {
        videoEl.addEventListener("error", () => {
          videoEl.style.display = "none";
          if (videoFallback) videoFallback.style.display = "flex";
        });
      }

      _onMouseMove = (e) => {
        if (!_rigEl || window.innerWidth <= 1100) return;
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        _rigEl.style.transform = `rotateY(${(-nx * 1.6).toFixed(2)}deg) rotateX(${(ny * 1.4).toFixed(2)}deg)`;
      };
      window.addEventListener("mousemove", _onMouseMove);

      renderAll();
    },

    onState(state) {
      _state = state || {};
      renderAll();
    },

    onBeat(beatPayload) {
      _beat = beatPayload || null;
      _selectedKey = null;
      renderAll();
    },

    onDecisionAck(ackPayload) {
      if (ackPayload && ackPayload.key) {
        _selectedKey = ackPayload.key;
        renderCenterScreen();
      }
    },

    unmount() {
      if (_onMouseMove) {
        window.removeEventListener("mousemove", _onMouseMove);
        _onMouseMove = null;
      }
      if (_container) {
        _container.innerHTML = "";
      }
      _container = null;
      _ctx = null;
      _tooltipEl = null;
      _rigEl = null;
    }
  };
})();
