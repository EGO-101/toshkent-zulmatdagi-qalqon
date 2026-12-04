// Ovozlar: fon, signal va tugma tovushlari. Brauzer birinchi bosishdan keyin ruxsat beradi.
(function () {
  "use strict";
  const DIR = "media/audio/sfx/";
  const FILES = {
    beat: "sfx_braam.mp3", phone: "sfx_phone_ring.mp3", radio: "sfx_radio_call.mp3",
    confirm: "sfx_confirm.mp3", tick: "sfx_ui_tick.mp3", error: "sfx_glitch.mp3",
    alarm: "sfx_alarm.mp3", drone: "sfx_dron.mp3", traffic: "sfx_tirbandlik.mp3",
    good: "sfx_outcome_good.mp3", mid: "sfx_outcome_mid.mp3", bad: "sfx_outcome_bad.mp3",
    final: "sfx_final_swell.mp3", pttOn: "_ptt_click.wav", pttOff: "_sq_out.wav",
  };
  const ROLE_CUE = { R0_CHIEF: "phone", R1_PUBSAFE: "drone", R2_YHXB: "traffic", R3_INFO112: "phone", R4_LOGISTICS: "radio" };
  const clips = {};
  for (const k in FILES) {
    clips[k] = new Audio(DIR + FILES[k]);
    clips[k].preload = "auto";
  }
  const loop = (file, volume) => {
    const a = new Audio(DIR + file);
    a.loop = true;
    a.volume = volume;
    return a;
  };
  const city = loop("amb_city.mp3", 0.22);
  const tension = loop("bed_tension.mp3", 0.16);

  let unlocked = false;
  let running = false;
  let muted = localStorage.getItem("qalqon_mute") === "1";

  function syncLoops() {
    const on = unlocked && running && !muted;
    for (const a of [city, tension]) on ? a.play().catch(() => {}) : a.pause();
  }

  function play(name, volume = 0.6) {
    const base = clips[name];
    if (!base || !unlocked || muted) return;
    const a = base.cloneNode();
    a.volume = volume;
    a.play().catch(() => {});
  }

  function setRunning(value) {
    if (running === value) return;
    running = value;
    syncLoops();
  }

  function beat(role) {
    play("beat", 0.5);
    setTimeout(() => play(ROLE_CUE[role], 0.45), 1300);
  }

  function ending(code) {
    play("final", 0.5);
    const n = Number(String(code).slice(1));
    setTimeout(() => play(n <= 2 ? "good" : n === 3 ? "mid" : "bad", 0.6), 900);
  }

  // Savolni o'zbekcha ovozda o'qish (Microsoft Edge'da uz-UZ ovozi bor)
  function speak(text) {
    if (!unlocked || muted || !window.speechSynthesis) return;
    const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("uz"));
    if (!voice) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    speechSynthesis.speak(u);
  }

  // Gapirayotganda fon pasayadi
  let voiceNow = null;
  function duck(voice) {
    voiceNow = voice;
    city.volume = 0.07;
    tension.volume = 0.05;
    const restore = () => {
      if (voiceNow !== voice) return;
      city.volume = 0.22;
      tension.volume = 0.16;
    };
    ["ended", "pause", "error"].forEach((t) => voice.addEventListener(t, restore));
  }

  const btn = document.getElementById("btn-mute");
  function showMute() {
    btn.textContent = muted ? "Ovoz: o‘chiq" : "Ovoz: yoniq";
  }
  btn.addEventListener("click", () => {
    muted = !muted;
    localStorage.setItem("qalqon_mute", muted ? "1" : "0");
    if (muted) {
      window.speechSynthesis?.cancel();
      voiceNow?.pause();
    }
    showMute();
    syncLoops();
  });
  showMute();

  const unlock = () => {
    unlocked = true;
    syncLoops();
  };
  ["pointerdown", "keydown"].forEach((t) => window.addEventListener(t, unlock, { once: true, capture: true }));

  window.Sound = { play, setRunning, beat, ending, speak, duck, isMuted: () => muted };
})();
