// Intro: mashg'ulot boshida 4 kadrlik blekaut. Fayllar: media/intro/NOMI.jpg (bo'lsa NOMI.mp4 ham), ro'yxat slots.json dan keladi.
(function () {
  "use strict";
  const FRAME_MS = 3500;
  const VIDEO_MAX_MS = 9000;
  const CAPTIONS = {
    intro_01_city_lit: ["18:29", "Toshkent hali yorug‘"],
    intro_02_substation_arc: ["18:30", "220 kV podstansiyada qisqa tutashuv", "error"],
    intro_03_darkness_wave: ["18:30", "Zulmat shaharni qoplaydi", "beat"],
    intro_04_iibb_alarm: ["18:30", "IIBB shtabi oyoqqa turdi", "alarm"],
  };

  let frames = [];
  let current = null; // ko'rsatilayotgan intro

  // Kadrlar oldindan yuklanadi: boshlanganda qora ekran bo'lib qolmasin
  function setFrames(list) {
    frames = list || [];
    for (const f of frames) if (!f.video && f.image) new Image().src = f.image;
  }

  // Bitta xonada bir marta: sahifa yangilansa qaytadan boshlanmaydi
  function seen(roomId) {
    const key = `qalqon_intro_${roomId}`;
    try {
      if (sessionStorage.getItem(key)) return true;
      sessionStorage.setItem(key, "1");
    } catch {
      // xotira yopiq bo'lsa, intro shunchaki ko'rsatiladi
    }
    return false;
  }

  function media(frame, next) {
    if (frame.video) {
      const video = document.createElement("video");
      video.muted = video.playsInline = video.autoplay = true;
      video.onended = video.onerror = next;
      video.src = frame.video;
      return video;
    }
    const img = new Image();
    img.alt = "";
    img.onerror = next;
    img.src = frame.image;
    return img;
  }

  // Tugaganda (yoki o'tkazib yuborilganda) done bir marta chaqiriladi
  function play(roomId, done) {
    stop();
    if (!frames.length || seen(roomId)) return done();

    const el = document.getElementById("intro");
    let index = -1;
    let timer = null;

    const finish = () => {
      if (current !== run) return;
      current = null;
      clearTimeout(timer);
      el.classList.add("hidden");
      el.replaceChildren();
      done();
    };
    const step = (from) => {
      if (current !== run || from !== index) return;
      index++;
      const frame = frames[index];
      if (!frame) return finish();
      const here = index;
      const [time, text, sound] = CAPTIONS[frame.name] || ["", ""];
      const box = document.createElement("div");
      box.className = "intro-frame";
      box.append(media(frame, () => step(here)));
      const cap = document.createElement("div");
      cap.className = "cap";
      cap.innerHTML = `<b>${time}</b><h2>${text}</h2><small>O‘tkazish uchun bosing</small>`;
      box.append(cap);
      el.append(box);
      while (el.children.length > 2) el.firstChild.remove();
      if (sound) window.Sound.play(sound, 0.45);
      clearTimeout(timer);
      timer = setTimeout(() => step(here), frame.video ? VIDEO_MAX_MS : FRAME_MS);
    };
    const run = { finish, cancel: () => { current = null; clearTimeout(timer); el.classList.add("hidden"); el.replaceChildren(); } };

    current = run;
    el.classList.remove("hidden");
    step(-1);
  }

  // Yangi tugun yoki yakun kelib qolsa: intro yopiladi, done chaqirilmaydi
  function stop() {
    current?.cancel();
  }

  document.getElementById("intro").addEventListener("click", () => current?.finish());
  // Intro paytida klaviatura qaror yoki ratsiyani bosib yubormasin
  window.addEventListener("keydown", (e) => {
    if (!current) return;
    e.stopImmediatePropagation();
    if (["Escape", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat) current.finish();
    }
  }, true);

  window.Intro = { setFrames, play, stop };
})();
