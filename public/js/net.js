(function () {
  "use strict";

  const ROLE_FILES = {
    R0_CHIEF: "roles/R0_chief/R0_chief.js",
    R1_PUBSAFE: "roles/R1_pubsafe/R1_pubsafe.js",
    R2_YHXB: "roles/R2_yhxb/R2_yhxb.js",
    R3_INFO112: "roles/R3_info112/R3_info112.js",
    R4_LOGISTICS: "roles/R4_logistics/R4_logistics.js",
    R5_INSTRUCTOR: "roles/R5_instructor/R5_instructor.js",
  };
  const { ROLE_NAMES, esc } = window.AarReport;
  const params = new URLSearchParams(location.search);
  const role = params.get("role");
  // Internet serverida jamoaning xona kodi (?r=abcde); lokal tarmoqda bo'lmaydi
  const lobbyUrl = () => {
    const code = new URLSearchParams(location.search).get("r");
    return location.pathname + (code ? `?r=${encodeURIComponent(code)}` : "");
  };
  window.RoleModules = window.RoleModules || {};

  let room = null;
  let beat = null;
  let chosenKey = null;

  const $ = (id) => document.getElementById(id);
  const setText = (id, text) => {
    const el = $(id);
    if (el && el.textContent !== text) el.textContent = text;
  };
  const show = (id, visible) => $(id)?.classList.toggle("hidden", !visible);

  function safely(fn) {
    try {
      fn();
    } catch (err) {
      console.error("[ROL EKRANI]", err);
    }
  }

  function formatTimer(sec) {
    const s = Math.max(0, Math.round(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function loadScript(src) {
    return new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  function setConnection(text, online) {
    setText("role-badge", text);
    $("conn-dot")?.classList.toggle("online", online);
  }

  let toastTimer = null;
  function toast(message, ok = true) {
    const el = $("toast");
    el.textContent = message;
    el.className = ok ? "toast" : "toast bad";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 4500);
  }

  // Media: fayl bo'lmasa, xatosiz qora kadr ko'rinadi
  let mediaMap = { slots: {}, audio: [] };
  function mediaUrl(slot, folder, ext) {
    if (!slot || /^(https?:)?\/\//.test(slot)) return null;
    if (slot.startsWith("/") || slot.startsWith("media/")) return slot;
    return `media/${folder}/${slot}${/\.\w+$/.test(slot) ? "" : ext}`;
  }

  function renderMediaSlot(el, slot, title) {
    if (!el) return;
    const key = `${slot || ""}|${title || ""}`;
    if (el.dataset.mediaKey === key) return;
    el.dataset.mediaKey = key;
    el.innerHTML = `<div class="offline-reticle"><strong>${esc(title || "Media-kanal")}</strong>Video fayl qo‘shilmagan</div>`;
    fillScene(el, slot, () => el.dataset.mediaKey === key);
  }

  // Avval haqiqiy video, bo'lmasa vaqtinchalik rasm
  function fillScene(el, slot, stillWanted = () => true) {
    const entry = mediaMap.slots[slot];
    if (!entry) return;
    if (entry.video) {
      const video = document.createElement("video");
      video.muted = video.loop = video.playsInline = video.autoplay = true;
      video.src = slot;
      el.replaceChildren(video);
      return;
    }
    const img = new Image();
    img.alt = "";
    img.onload = () => stillWanted() && el.replaceChildren(img);
    img.src = entry.image;
  }

  let splashTimer = null;
  function showSplash(slot, ms, caption) {
    const el = $("scene-splash");
    if (!mediaMap.slots[slot]) return;
    clearTimeout(splashTimer);
    const holder = document.createElement("div");
    holder.style.cssText = "position:absolute;inset:0";
    fillScene(holder, slot);
    el.replaceChildren(holder);
    el.insertAdjacentHTML("beforeend", `<div class="cap">${caption}</div>`);
    el.classList.remove("hidden");
    if (ms) splashTimer = setTimeout(() => el.classList.add("hidden"), ms);
  }
  $("scene-splash").addEventListener("click", () => show("scene-splash", false));
  $("dock-scene").addEventListener("click", () => beat && showSplash(sceneSlot(), 0, "<small>Yopish uchun bosing</small>"));

  const sceneSlot = () => beat?.videoSlot || beat?.introSlot;
  function renderDockScene() {
    const own = role === "R0_CHIEF" || role === "R3_INFO112";
    show("dock-scene", Boolean(beat) && !own);
    if (beat && !own) fillScene($("dock-scene"), sceneSlot());
  }

  function cueBeat(payload, isNew) {
    renderDockScene();
    if (!isNew) return;
    window.Intro.stop();
    // Birinchi tugun oldidan intro; u tugaguncha signal va ovoz kutib turadi
    if (payload.beatId === "B01") window.Intro.play(room.roomId, () => beat === payload && announceBeat(payload));
    else announceBeat(payload);
  }

  function announceBeat(payload) {
    window.Sound.beat(role);
    showSplash(payload.introSlot, 5000, `<b>${esc(payload.beatId)} · ${esc(payload.simTime)}</b><h2>${esc(payload.title)}</h2><small>O‘tkazish uchun bosing</small>`);
    const voice = payload.audioIn;
    if (mediaMap.audio.includes(voice)) {
      // Signal tovushlari tugagach o‘qiladi; tugun o‘zgargan bo‘lsa, o‘qilmaydi
      setTimeout(() => beat === payload && playAudio(voice), 2500);
    }
    else if (payload.promptShort) setTimeout(() => window.Sound.speak(payload.promptShort), 3000);
  }

  let currentAudio = null;
  function playAudio(slot) {
    const url = mediaUrl(slot, "audio", ".mp3");
    if (!url || !mediaMap.audio.includes(slot) || window.Sound.isMuted()) return;
    currentAudio?.pause();
    currentAudio = new Audio(url);
    window.Sound.duck(currentAudio);
    currentAudio.play().catch(() => {});
  }

  // Qaror paneli: barcha rollar uchun bitta
  function choose(key) {
    if (!room || !beat?.options || chosenKey) return;
    if (room.state.paused) return toast("Pauza: hozir qaror berib bo‘lmaydi.", false);
    chosenKey = key;
    window.Sound.play("confirm");
    renderDecisions();
    room.send("submit_decision", { key });
  }

  function renderDecisions() {
    const box = $("decision-buttons");
    if (!beat?.options) {
      const wait = role === "R5_INSTRUCTOR" && beat ? `${beat.beatId} · ${beat.title}` : "Shtab signali kutilmoqda...";
      setText("prompt-short", wait);
      box.innerHTML = "";
      return;
    }
    setText("prompt-short", beat.promptShort);
    box.innerHTML = beat.options
      .map(
        (o) => `
        <button class="dec-btn ${chosenKey === o.key ? "selected" : ""}" data-key="${esc(o.key)}" ${chosenKey ? "disabled" : ""}>
          <span class="key-tag">${esc(o.key)}</span><span class="lbl">${esc(o.label)}</span>
          <span class="dec-detail">${esc(o.detail)}</span>
        </button>`
      )
      .join("");
  }

  $("decision-buttons").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-key]");
    if (btn) choose(btn.dataset.key);
  });

  window.addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (!$("scene-splash").classList.contains("hidden") && ["Escape", "Enter"].includes(e.key)) return show("scene-splash", false);
    const key = { 1: "A", 2: "B", 3: "C" }[e.key];
    if (key) choose(key);
  });

  let lastAlert = "";
  let lastSecond = -1;
  function soundState(state) {
    const active = state.status === "running" && !state.paused;
    window.Sound.setRunning(active);
    if (state.activeAlertBanner && state.activeAlertBanner !== lastAlert) window.Sound.play("alarm", 0.4);
    lastAlert = state.activeAlertBanner;
    const s = Math.round(state.beatTimerSec);
    if (active && !chosenKey && s !== lastSecond && s <= 10) window.Sound.play("tick", 0.5);
    lastSecond = s;
  }

  function renderTopBar(state) {
    const names = { lobby: "Kutish", running: "Faol", finished: "Yakunlandi" };
    setText("status-pill", state.paused ? "Pauza" : names[state.status] || "Kutish");
    setText("beat-badge", `Tugun: ${state.status === "lobby" ? "—" : state.currentBeatId}`);
    setText("sim-clock", state.simClock);
    setText("sim-temp", `${state.temperatureC}°C`);
    setText("beat-timer", formatTimer(state.beatTimerSec));
    setText("comms-noise", `${Math.round(state.commsNoiseLevel * 100)}%`);
    show("btn-start-sim", state.status === "lobby" && (role === "R0_CHIEF" || role === "R5_INSTRUCTOR"));
    setText("prosecutor-banner", "Prokuratura ogohlantirishi: qonuniylik buzilishi qayd etildi");
    show("prosecutor-banner", state.prosecutorWarning);
    setText("inject-banner", state.activeAlertBanner);
    show("inject-banner", Boolean(state.activeAlertBanner));
  }

  // Sahifa yangilanganda eski ulanish bir lahza band ko'rinishi mumkin
  async function joinWithRetry(client) {
    const options = { role, callsign: params.get("callsign") || undefined, code: params.get("r") || undefined };
    for (let attempt = 0; ; attempt++) {
      try {
        return await client.joinOrCreate("blackout_tashkent", options);
      } catch (err) {
        if (attempt >= 2) throw err;
        await new Promise((r) => setTimeout(r, 700));
      }
    }
  }

  function showRoleSelector() {
    show("role-selector-overlay", true);
    window.Lobby.start();
    const input = $("callsign-input");
    input.value = localStorage.getItem("qalqon_callsign") || "";
    setConnection("Rol tanlang", false);
    document.querySelectorAll(".role-btn").forEach((btn) => {
      btn.onclick = async () => {
        await window.Lobby.ready; // xona kodi tayyor bo‘lsin
        const q = new URLSearchParams({ role: btn.dataset.role });
        const callsign = input.value.trim();
        localStorage.setItem("qalqon_callsign", callsign);
        if (callsign) q.set("callsign", callsign);
        const code = new URLSearchParams(location.search).get("r");
        if (code) q.set("r", code);
        location.search = q.toString();
      };
    });
  }

  function showJoinError(err) {
    console.error("[NET]", err);
    setConnection(`Xato: ${err.message || "ulanib bo‘lmadi"}`, false);
    const back = document.createElement("a");
    back.href = lobbyUrl();
    back.className = "btn-action";
    back.style.alignSelf = "flex-start";
    back.textContent = "Rol tanlashga qaytish";
    $("role-workspace").replaceChildren(back);
  }

  // Tugma bosilayotganda ekran qayta chizilsa, bosish yo'qoladi: shuni kutamiz
  function createStatePusher(mod) {
    let pointerDown = false;
    let pending = null;
    const push = (state) => {
      if (pointerDown) pending = state;
      else safely(() => mod.onState?.(state));
    };
    const release = () =>
      setTimeout(() => {
        pointerDown = false;
        if (!pending) return;
        const state = pending;
        pending = null;
        push(state);
      }, 0);
    window.addEventListener("pointerdown", () => (pointerDown = true), true);
    ["pointerup", "pointercancel", "blur"].forEach((t) => window.addEventListener(t, release, true));
    return push;
  }

  async function init() {
    if (!ROLE_FILES[role]) return showRoleSelector();
    if (typeof Colyseus === "undefined") return setConnection("Xato: aloqa kutubxonasi yuklanmadi", false);

    mediaMap = await fetch("media/slots.json").then((r) => r.json()).catch(() => mediaMap);
    window.Intro.setFrames(mediaMap.intro);
    const loaded = await loadScript(ROLE_FILES[role]);
    document.body.dataset.role = role;
    const mod = window.RoleModules[role];
    if (!loaded || !mod) return setConnection("Xato: rol ekrani yuklanmadi", false);

    try {
      const proto = location.protocol === "https:" ? "wss" : "ws";
      room = await joinWithRetry(new Colyseus.Client(`${proto}://${location.host}`));
    } catch (err) {
      return showJoinError(err);
    }

    const ctx = {
      role,
      room,
      state: room.state,
      toast,
      renderMediaSlot,
      submitDecision: choose,
      send: (type, payload) => room.send(type, payload),
      startSimulation: () => room.send("start_simulation", {}),
      sendRoleAction: (action, payload) => room.send("role_action", { action, payload: payload || {} }),
      sendInstructorControl: (action, data) => room.send("instructor_control", { action, ...(typeof data === "string" ? { text: data } : data) }),
      playMedia: ({ audioIn, audioOut } = {}) => playAudio(audioOut || audioIn),
      ptt: {
        setChannel: (n) => window.TacticalPTT.setChannel(n),
        startTalk: () => window.TacticalPTT.startTx(),
        stopTalk: () => window.TacticalPTT.stopTx(),
      },
    };
    window.TacticalPTT.onSendAudio = (msg) => room.send("ptt_audio", msg);
    $("btn-exit").onclick = () => (location.href = lobbyUrl());
    $("btn-start-sim").onclick = () => ctx.startSimulation();
    setConnection(ROLE_NAMES[role], true);
    safely(() => mod.mount($("role-workspace"), ctx));

    const pushState = createStatePusher(mod);
    const onState = (state) => {
      ctx.state = state;
      renderTopBar(state);
      soundState(state);
      pushState(state);
    };

    room.onMessage("beat_started", (payload) => {
      const isNew = !payload.submittedKey && beat?.beatId !== payload.beatId;
      beat = payload;
      chosenKey = payload.submittedKey || null;
      renderDecisions();
      safely(() => mod.onBeat?.(payload));
      cueBeat(payload, isNew);
    });
    room.onMessage("decision_ack", (ack) => {
      if (!beat || ack.beatId !== beat.beatId) return;
      chosenKey = ack.key;
      renderDecisions();
      safely(() => mod.onDecisionAck?.(ack));
      playAudio(ack.audioOut);
    });
    room.onMessage("action_result", (r) => {
      toast(r.message, r.ok);
      window.Sound.play(r.ok ? "tick" : "error");
      safely(() => mod.onActionResult?.(r));
    });
    room.onMessage("notice", (n) => {
      toast(n.message);
      window.Sound.play("radio");
      safely(() => mod.onNotice?.(n));
    });
    for (const type of ["instructor_events", "instructor_event", "instructor_update", "archive_list", "archive_report"]) {
      room.onMessage(type, (data) => safely(() => mod.onInstructor?.(type, data)));
    }
    room.onMessage("ptt_audio_in", (msg) => window.TacticalPTT.receiveAudio(msg));
    room.onMessage("simulation_finished", (report) => {
      beat = null;
      renderDecisions();
      renderDockScene();
      show("scene-splash", false);
      window.Intro.stop();
      currentAudio?.pause();
      window.Sound.ending(report.ending);
      const onNewSession = () => ctx.sendInstructorControl("new_session");
      safely(() => mod.onFinished?.(report));
      window.AarReport.show(report, { role, onNewSession });
    });
    room.onMessage("session_reset", () => setTimeout(() => location.reload(), 1500));

    room.onDrop?.(() => setConnection("Aloqa uzildi, qayta ulanmoqda...", false));
    room.onReconnect?.(() => setConnection(ROLE_NAMES[role], true));
    room.onLeave(() => setConnection("Aloqa uzildi — sahifani yangilang", false));
    room.onError((code, message) => toast(`Xato: ${message || code}`, false));
    room.onStateChange(onState);
    if (room.state?.status) onState(room.state);
    renderDecisions();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
