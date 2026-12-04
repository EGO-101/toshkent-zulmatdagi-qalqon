// Har bir joyga (slot) media biriktiradi. Tartib: 1) media/video/NOMI.mp4  2) media/images/slots/NOMI.jpg|png|webp
// 3) vaqtinchalik umumiy rasm. "npm start" va "npm run dev" buni o'zi ishga tushiradi. Promptlar: PROMPTLAR.md
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data/blackout_b_model_full.json"), "utf8"));
const M = {
  B01: ["city", "room_idle", "metro", "crossroads", "dispatch", "generator"],
  B02: ["metro", "room_phone", "metro", "bus", "dispatch", "supply"],
  B03: ["hq", "room_radio", "substation", "station", "radio", "pump"],
  B04: ["gridlock", "hq", "crossroads", "gridlock", "radio", "supply"],
  B05: ["icu", "room_phone", "gate", "escort", "dispatch", "icu"],
  B06: ["fire", "room_tense", "fire", "fuel", "radio", "generator"],
  B07: ["water", "hq", "water", "escort", "radio", "water"],
  B08: ["radio", "room_tense", "chorsu", "exit", "radio", "pump"],
  B09: ["bonfire", "room_phone", "bonfire", "bus", "dispatch", "shelter"],
  B10: ["crowd", "room_tense", "crowd", "bus", "crowd", "kitchen"],
  B11: ["kitchen", "hq", "arrest", "crossroads", "dispatch", "kitchen"],
  B12: ["gasleak", "room_tense", "water", "gasleak", "radio", "gasleak"],
  B13: ["substation", "hq", "substation", "crossroads", "dispatch", "substation"],
  B14: ["gascheck", "room_radio", "gascheck", "restored", "radio", "gascheck"],
  B15: ["restored", "room_relief", "restored", "restored", "dispatch", "supply"],
};
const roles = ["R0_CHIEF", "R1_PUBSAFE", "R2_YHXB", "R3_INFO112", "R4_LOGISTICS"];
const out = {};
const slotsDir = path.join(root, "public/media/images/slots");
const list = (dir, re) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => re.test(f)) : []);
const own = new Map(list(slotsDir, /\.(jpe?g|png|webp)$/i).map((f) => [path.parse(f).name.trim().toLowerCase(), f]));
const videos = new Map(list(path.join(root, "public/media/video"), /\.mp4$/i).map((f) => [f.toLowerCase(), f]));
const used = new Set();
let images = 0, clips = 0;
for (const b of data.beats) {
  const row = M[b.beat_id];
  [b.global_media.intro_video_slot, ...roles.map((r) => b.roles[r].video_slot)].forEach((slot, i) => {
    const name = path.parse(slot).name.toLowerCase();
    const mine = own.get(name);
    const img = mine ? `media/images/slots/${mine}` : `media/images/${row[i]}.jpg`;
    const video = videos.has(`${name}.mp4`);
    used.add(name);
    images += mine ? 1 : 0;
    clips += video ? 1 : 0;
    if (!fs.existsSync(path.join(root, "public", img))) console.log("YO'Q:", img);
    out[slot] = { image: img, video };
  });
}
const audio = [];
for (const b of data.beats) for (const r of roles)
  for (const a of [b.roles[r].audio_in, ...b.roles[r].options.map((o) => o.audio_out)])
    if (a && fs.existsSync(path.join(root, "public", a))) audio.push(a);
// Intro: media/intro/NOMI.mp4 yoki NOMI.jpg|png|webp. Fayli yo'q kadr tashlab ketiladi
const introDir = path.join(root, "public/media/intro");
const introImages = new Map(list(introDir, /\.(jpe?g|png|webp)$/i).map((f) => [path.parse(f).name.toLowerCase(), f]));
const introVideos = new Map(list(introDir, /\.mp4$/i).map((f) => [path.parse(f).name.toLowerCase(), f]));
const intro = ["intro_01_city_lit", "intro_02_substation_arc", "intro_03_darkness_wave", "intro_04_iibb_alarm"]
  .filter((n) => introImages.has(n) || introVideos.has(n))
  .map((name) => ({
    name,
    image: introImages.has(name) ? `media/intro/${introImages.get(name)}` : null,
    video: introVideos.has(name) ? `media/intro/${introVideos.get(name)}` : null,
  }));
fs.writeFileSync(path.join(root, "public/media/slots.json"), JSON.stringify({ slots: out, audio, intro }, null, 1));
const total = Object.keys(out).length;
console.log(`Media: ${images}/${total} rasm, ${clips}/${total} video qo'yilgan. Qolganida vaqtinchalik rasm ko'rinadi. Intro: ${intro.length}/4 kadr.`);
const stray = [...own.keys(), ...[...videos.keys()].map((f) => path.parse(f).name)].filter((n) => !used.has(n));
if (stray.length) console.log("Nomi mos kelmagan fayllar (PROMPTLAR.md dagi nom bilan atang):", stray.join(", "));
if (process.argv.includes("--yoq")) {
  console.log("Rasmi yo'q joylar:");
  [...used].filter((n) => !own.has(n)).forEach((n) => console.log(n));
}
