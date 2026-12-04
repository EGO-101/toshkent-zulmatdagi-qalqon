(function () {
  window.RoleModules = window.RoleModules || {};

  const RUMOR_CARDS = [
    {
      id: "rumor_water",
      title: "Telegram: «Qodiriya suvi zaharlangan, ichmang!»",
      source: "Noma’lum kanal · 14.2k ko‘rish",
      status: "Tekshirilmoqda"
    },
    {
      id: "rumor_5days",
      title: "Ovozli xabar: «Toshkentda chiroq 5 kun yonmaydi»",
      source: "Guruh chatlari · Tez tarqalmoqda",
      status: "Raddiya kutilmoqda"
    }
  ];

  window.RoleModules["R3_INFO112"] = {
    ctx: null,
    container: null,
    tetraActive: false,

    mount(containerEl, ctx) {
      this.ctx = ctx;
      this.container = containerEl;

      containerEl.innerHTML = `
        <div class="r3-grid">
          <!-- 1-USTUN: 102/112 SOS TRIYAJ -->
          <div class="tac-card">
            <h3>Navbatchilik qismi: 102/112 chaqiruvlari</h3>
            <div id="r3-calls-list" style="display:flex;flex-direction:column;gap:8px;">
              <div style="color:var(--muted);">Faol 102/112 chaqiruvlar navbati kutilmoqda...</div>
            </div>
          </div>

          <!-- 2-USTUN: AT-ALOQA VA FEYK-RADAR -->
          <div class="tac-card">
            <h3>Aloqa (TETRA) va feyk-radar</h3>
            <div class="inset">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span>Uyali aloqa qamrovi:</span>
                <strong id="r3-cell-pct" style="color:var(--amber);">60%</strong>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                <span>TETRA/VHF zaxira radio:</span>
                <strong id="r3-tetra-status" style="color:var(--red);">Kutish rejimi</strong>
              </div>
              <button id="btn-r3-tetra" class="btn green" style="width:100%;">TETRA zaxira radioni yoqish</button>
            </div>

            <div id="r3-video-slot" class="media-blackframe" style="min-height:110px;"></div>

            <div style="font-weight:700;font-size:12px;margin-top:4px;">Telegram va ijtimoiy tarmoqlar feyk-radari</div>
            <div id="r3-rumors" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>

          <!-- 3-USTUN: 4 SAVOLLI 2 SOATLIK OFLAYN BYULLETEN -->
          <div class="tac-card">
            <h3>4 savolli oflayn byulleten (PQ-314)</h3>
            <div style="font-size:12.5px;color:var(--amber);">
              Qoida: Tasdiqlanmagan tiklanish vaqtini («2 soatda yonadi») va’da qilish taqiqlanadi!
            </div>
            <label>1) Nima sodir bo‘ldi? (Qisqa fakt)</label>
            <input id="b-q1" type="text" value="500 kV tarmoq avariyasi sabab elektr va suv vaqtincha uzildi." />

            <label>2) Qaysi xizmatlar ishlayapti?</label>
            <input id="b-q2" type="text" value="102, 112, 103, FVV va shifoxonalar zaxira generatorda ishlamoqda." />

            <label>3) Qayerdan yordam olish mumkin?</label>
            <input id="b-q3" type="text" value="24 ta mahalla isinish punkti va suv sisternalari manzili." />

            <label>4) Keyingi rasmiy axborot qachon?</label>
            <input id="b-q4" type="text" value="Keyingi rasmiy byulleten roppa-rosa 2 soatdan so‘ng beriladi." />

            <div id="r3-bulletin-warn" style="color:var(--red);font-size:12.5px;font-weight:650;"></div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:4px;">
              <button class="btn blue on" id="btn-send-bulletin">FM va megafon orqali tarqatish</button>
              <button class="btn teal" id="btn-print-leaflets">Bosma varaqa yuborish</button>
            </div>
          </div>
        </div>
      `;

      this.renderRumors();
      this.bindEvents();
      ctx.renderMediaSlot(document.getElementById("r3-video-slot"), null, "102/112 dispetcherlik ekrani");
    },

    bindEvents() {
      document.getElementById("btn-r3-tetra").addEventListener("click", () => {
        this.ctx.sendRoleAction("activate_tetra", {});
      });

      const publish = (channelType) => {
        const answers = ["b-q1", "b-q2", "b-q3", "b-q4"].map((id) => document.getElementById(id).value);

        const warnEl = document.getElementById("r3-bulletin-warn");
        warnEl.textContent = "";
        this.ctx.sendRoleAction("publish_bulletin", { channelType, answers });
      };

      document.getElementById("btn-send-bulletin").addEventListener("click", () => publish("fm_megaphone"));
      document.getElementById("btn-print-leaflets").addEventListener("click", () => publish("offline_leaflets"));
    },

    renderRumors() {
      const box = document.getElementById("r3-rumors");
      if (!box) return;
      box.innerHTML = RUMOR_CARDS.map((r) => `
        <div class="rumor">
          <b>${r.title}</b>
          <small><span>${r.source}</span> · <span>${r.status}</span></small>
          <div class="btn-row">
            <button class="btn sm teal" data-rumor="${r.id}" data-act="verify_r4">R4 dan fakt so‘rash</button>
            <button class="btn sm pink" data-rumor="${r.id}" data-act="debunk">Rasmiy raddiya</button>
          </div>
        </div>
      `).join("");

      box.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.ctx.sendRoleAction("rumor_action", {
            rumorId: btn.dataset.rumor,
            action: btn.dataset.act
          });
        });
      });
    },

    onActionResult(r) {
      if (r.action === "activate_tetra" && r.ok) {
        const stEl = document.getElementById("r3-tetra-status");
        stEl.textContent = "Faol (barqaror)";
        stEl.style.color = "var(--green)";
        document.getElementById("btn-r3-tetra").disabled = true;
      }
      if (r.action === "publish_bulletin") {
        document.getElementById("r3-bulletin-warn").textContent = r.ok ? "" : r.message;
      }
    },

    onState(state) {
      if (!state) return;
      const noise = Number(state.commsNoiseLevel) || 0;
      // Ssenariy bo'yicha uyali aloqa: B01 da 60%, B08 da 28%, B14 da 85%
      const beatNo = Number(String(state.currentBeatId || "B01").slice(1)) || 1;
      const base = beatNo <= 7 ? 60 - (beatNo - 1) * 5 : beatNo <= 12 ? 28 : beatNo === 13 ? 55 : 85;
      const cellPct = Math.max(15, base - Math.round(noise * 10));
      const cellEl = document.getElementById("r3-cell-pct");
      if (cellEl) cellEl.textContent = `${cellPct}%`;

      const listEl = document.getElementById("r3-calls-list");
      if (listEl && state.calls112) {
        const calls = Array.from(state.calls112).filter((c) => c.status === "open");
        const html = calls.length === 0
          ? `<div class="empty">Hozircha navbatda yangi chaqiruv yo‘q.</div>`
          : calls.map((c) => `
          <div class="call" style="--s:${c.severity === "life_threat" ? "var(--red)" : "var(--amber)"}">
            <div class="top">
              <strong><span>${window.UI.esc(window.UI.DISTRICTS[c.districtId] || c.districtId)}</span> · <span translate="no">${c.callId}</span></strong>
              <span class="ttl-left">${c.ttlSeconds} s</span>
            </div>
            <p>${window.UI.esc(c.summary || "Favqulodda murojaat")}</p>
            <div class="btn-row">
              <button class="btn sm red" data-cid="${c.callId}" data-to="FVV">FVV ga</button>
              <button class="btn sm pink" data-cid="${c.callId}" data-to="103">103 ga</button>
              <button class="btn sm teal" data-cid="${c.callId}" data-to="R1">R1 (JXX) ga</button>
              <button class="btn sm purple" data-cid="${c.callId}" data-to="R2">R2 (YHXB) ga</button>
            </div>
          </div>
        `).join("");
        if (!window.UI.set(listEl, html)) return;

        listEl.querySelectorAll("button").forEach((btn) => {
          btn.addEventListener("click", () => {
            this.ctx.sendRoleAction("route_112_call", {
              callId: btn.dataset.cid,
              routedTo: btn.dataset.to
            });
          });
        });
      }
    },

    unmount() {
      if (this.container) this.container.innerHTML = "";
    },

    onBeat(beat) {
      const slot = document.getElementById("r3-video-slot");
      if (slot) this.ctx.renderMediaSlot(slot, beat.videoSlot, `${beat.beatId} · 112`);
    }
  };
})();