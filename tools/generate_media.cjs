/**
 * «Toshkent: Zulmatdagi Qalqon» (B-Model)
 * Media papkalari va manifest.json yaratuvchi yordamchi skript (100% oflayn).
 * Ishga tushirish: node tools/generate_media.cjs
 */
const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const mediaDirs = [
  "public/media/video",
  "public/media/audio",
  "public/media/audio/sfx",
  "public/media/room",
  "public/media/intro"
];

mediaDirs.forEach((rel) => {
  const full = path.join(rootDir, rel);
  fs.mkdirSync(full, { recursive: true });
});

// Ssenariy faylidan barcha media slotlarni yig'ish
const dataPath = path.join(rootDir, "data", "blackout_b_model_full.json");
const manifest = {
  generatedAt: new Date().toISOString(),
  mode: "OFFLINE_BLACKFRAME_FALLBACK_READY",
  videos: [],
  audios: []
};

if (fs.existsSync(dataPath)) {
  const raw = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  (raw.beats || []).forEach((beat) => {
    if (beat.global_media?.intro_video_slot) manifest.videos.push(beat.global_media.intro_video_slot);
    if (beat.global_media?.ambient_sfx) manifest.audios.push(beat.global_media.ambient_sfx);
    if (beat.global_media?.tension_bed) manifest.audios.push(beat.global_media.tension_bed);

    Object.values(beat.roles || {}).forEach((r) => {
      if (r.video_slot) manifest.videos.push(r.video_slot);
      if (r.audio_in) manifest.audios.push(r.audio_in);
      (r.options || []).forEach((opt) => {
        if (opt.audio_out) manifest.audios.push(opt.audio_out);
      });
    });
  });
}

manifest.videos = [...new Set(manifest.videos)];
manifest.audios = [...new Set(manifest.audios)];

const manifestOut = path.join(rootDir, "public", "media", "manifest.json");
fs.writeFileSync(manifestOut, JSON.stringify(manifest, null, 2), "utf8");

console.log("[OK] Media kataloglari tayyorlandi.");
console.log(`[OK] Manifest saqlandi: ${manifestOut}`);
console.log(`[INFO] Jami video slotlar: ${manifest.videos.length}, audio slotlar: ${manifest.audios.length}`);
console.log("[ESLATMA] Haqiqiy .mp4/.mp3 fayllar qo‘shilgunga qadar mijoz avtomatik qora taktik kadrda ishlaydi.");