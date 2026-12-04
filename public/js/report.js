// Yakuniy hisobot oynasi: ko'rsatkichlar, baholar, qarorlar
(function () {
  "use strict";
  const { esc, ICON } = window.UI;

  const ROLE_NAMES = {
    R0_CHIEF: "R0 · IIBB boshlig‘i",
    R1_PUBSAFE: "R1 · JXX",
    R2_YHXB: "R2 · YHXB",
    R3_INFO112: "R3 · 102/112",
    R4_LOGISTICS: "R4 · MTT",
    R5_INSTRUCTOR: "R5 · O‘qituvchi",
  };
  const ENDINGS = {
    E1: "Ideal strategik barqarorlashtirish · Baho 5",
    E2: "Nazorat ostidagi tiklanish · Baho 4",
    E3: "Qimmatga tushgan barqarorlashtirish · Baho 3",
    E4: "Uzaygan blekaut va resurs tugashi · Baho 3",
    E5: "Ijtimoiy norozilik eskalatsiyasi · Baho 3-",
    E6: "Gumanitar kollaps · Baho 2",
    E7: "Huquqiy vakolat inqirozi · Baho 2",
    E8: "Kritik falokat · Baho 2",
  };
  const TIERS = {
    optimal: "To‘g‘ri",
    partial: "Qisman to‘g‘ri",
    suboptimal: "Xato",
    violation: "Qonun buzilishi",
    no_decision: "Qaror berilmadi",
  };
  const METRICS = {
    humanSafety: "Inson xavfsizligi",
    utilityStability: "Kommunal tizim",
    publicTrust: "Aholi ishonchi",
    legality: "Qonuniylik",
    resourceReserve: "Resurs zaxirasi",
    staffFatigue: "Charchoq (past — yaxshi)",
  };

  function gradesHtml(report) {
    if (!report.evaluation) return "";
    const rows = report.evaluation
      .map((e) => `<tr><td>${esc(ROLE_NAMES[e.role])}</td><td>${e.auto}</td><td>${e.teacher ?? "—"}</td><td><strong>${e.final}</strong></td><td><strong>${e.mark}</strong></td><td translate="no">${esc(e.comment)}</td></tr>`)
      .join("");
    return `<h2>Baholar</h2><table class="aar-table"><thead><tr><th>Rol</th><th>Avtomatik ball</th><th>O‘qituvchi bali</th><th>Yakuniy ball</th><th>Baho</th><th>Izoh</th></tr></thead><tbody>${rows}</tbody></table>
      ${report.generalNote ? `<h2>O‘qituvchi xulosasi</h2><p translate="no">${esc(report.generalNote)}</p>` : ""}`;
  }

  function show(report, { role, onNewSession }) {
    const box = document.getElementById("aar-content");
    const modal = document.getElementById("aar-modal");
    const teacher = role === "R5_INSTRUCTOR" && onNewSession;
    const rows = report.decisions
      .map(
        (d) => `<tr class="tier-${esc(d.tier)}"><td translate="no">${esc(d.beatId)}</td><td>${esc(ROLE_NAMES[d.role] || d.role)}</td>
          <td><strong>${esc(d.label)}</strong><br><small>${esc(d.rationale)}</small>${d.legalWarning ? `<br><small class="warn">${esc(d.legalWarning)}</small>` : ""}</td>
          <td class="tier">${esc(TIERS[d.tier] || d.tier)}</td><td>${d.tier === "optimal" ? "—" : esc(d.bestLabel)}</td></tr>`
      )
      .join("");
    const metrics = Object.entries(report.metrics)
      .map(([k, v]) => `<div><span>${esc(METRICS[k] || k)}</span><strong>${esc(Math.round(v))}</strong></div>`)
      .join("");
    box.innerHTML = `
      <div class="badge-red" translate="no">${esc(report.ending)}</div>
      <h1>${esc(ENDINGS[report.ending] || report.ending)}</h1>
      <div class="aar-metrics">${metrics}<div><span>Jabrlanganlar</span><strong>${esc(report.casualtiesConfirmed)}</strong></div></div>
      <div class="aar-actions">
        <button id="aar-csv" class="btn green">${ICON.download}<span>CSV yuklash</span></button>
        <button id="aar-print" class="btn teal">${ICON.print}<span>PDF / chop etish</span></button>
        ${teacher ? `<button id="aar-grade" class="btn purple on">${ICON.grade}<span>Baholashga o‘tish</span></button><button id="aar-new" class="btn blue">${ICON.refresh}<span>Yangi mashg‘ulot</span></button>` : ""}
        <button id="aar-close" class="btn red">${ICON.close}<span>Yopish</span></button>
      </div>
      ${gradesHtml(report)}
      <h2>Qarorlar</h2>
      <table class="aar-table"><thead><tr><th>Tugun</th><th>Rol</th><th>Qaror va izoh</th><th>Natija</th><th>To‘g‘ri variant</th></tr></thead><tbody>${rows}</tbody></table>`;
    modal.classList.remove("hidden");
    document.getElementById("aar-csv").onclick = () => downloadCsv(report);
    document.getElementById("aar-print").onclick = () => window.print();
    document.getElementById("aar-close").onclick = () => modal.classList.add("hidden");
    if (teacher) {
      document.getElementById("aar-new").onclick = onNewSession;
      document.getElementById("aar-grade").onclick = () => {
        modal.classList.add("hidden");
        window.dispatchEvent(new CustomEvent("open-grading"));
      };
    }
  }

  function downloadCsv(report) {
    const t = window.I18N.t;
    // =+-@ bilan boshlangan matn Excelda formula bo'lib ketmasin
    const cell = (v) => {
      let s = t(String(v ?? ""));
      if (/^[=+\-@]/.test(s) && s.length > 1) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const grades = report.evaluation
      ? [["Rol", "Avtomatik ball", "O‘qituvchi bali", "Yakuniy ball", "Baho", "Izoh"],
         ...report.evaluation.map((e) => [ROLE_NAMES[e.role], e.auto, e.teacher, e.final, e.mark, e.comment]),
         ["O‘qituvchi xulosasi", report.generalNote], []]
      : [];
    const lines = [
      ["Yakun", report.ending, ENDINGS[report.ending] || ""],
      ...Object.entries(report.metrics).map(([k, v]) => [METRICS[k] || k, v]),
      ["Jabrlanganlar", report.casualtiesConfirmed],
      [],
      ...grades,
      ["Vaqt", "Tugun", "Rol", "Qaror", "Natija", "To‘g‘ri variant", "Izoh"],
      ...report.decisions.map((d) => [d.timestamp, d.beatId, ROLE_NAMES[d.role], d.label, TIERS[d.tier], d.bestLabel, d.rationale]),
    ];
    const csv = "﻿" + lines.map((l) => l.map(cell).join(";")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `AAR_${report.ending}_${report.roomId}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  window.AarReport = { show, ROLE_NAMES, TIERS, METRICS, ENDINGS, esc };
})();
