// Barcha rasm va video promptlarini yasaydi: PROMPTLAR.html (nusxalash tugmali) va PROMPTLAR.md
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data/blackout_b_model_full.json"), "utf8"));

const TIME = {
  F: "Evening and night of 17 November in Tashkent, city-wide blackout, all street lamps off, -4C, light fog, wet asphalt, the only light comes from car headlights, flashlights and emergency lamps.",
  N: "Late night in Tashkent during a city-wide blackout, all street lamps and windows off, -8C, light from flashlights, headlights and portable lamps only.",
  S: "Freezing night or first grey dawn in Tashkent, city-wide blackout, -10C, thin snow and frost, visible breath, light from flashlights, headlights and fires only.",
  D: "Overcast cold winter day in Tashkent, thin snow, natural grey daylight.",
  R: "Tashkent after power is fully restored, clean bright city, calm optimistic mood.",
};
const BASE_UNIFORM = "Uzbekistan Ministry of Internal Affairs (IIV) dark navy uniform, shoulder boards, one round embroidered emblem on the sleeve";
const WHO = {
  CH: `The police chief is a composed Uzbek man about 50, short dark hair with grey at the temples, colonel rank: ${BASE_UNIFORM}, white shirt, dark tie. Warm wood-panelled command office, all screens blank.`,
  JX: `Uzbek patrol and neighbourhood officers, men and women: ${BASE_UNIFORM}, dark winter jacket, peaked cap or winter hat, plain reflective vest without letters.`,
  YP: `Uzbek road police inspectors: ${BASE_UNIFORM}, dark winter jacket, peaked cap, plain yellow-green reflective vest without letters, black-and-white striped baton.`,
  DI: `Uzbek dispatch and press officers, men and women: ${BASE_UNIFORM}, light blue shirt, dark tie, headset where suitable.`,
  LO: `Uzbek logistics officers: ${BASE_UNIFORM}, dark navy work jacket and cap, tablet or clipboard.`,
  "": "",
};
const LOOK = "Photorealistic cinematic documentary still, 35mm lens, natural colours, realistic Central Asian faces, correct hands.";
const NOT = "No readable text, no letters, no logos, no watermark, no visible weapons, no blood.";

const lines = fs.readFileSync(path.join(__dirname, "prompt_scenes.txt"), "utf8").trim().split(/\r?\n/);
const scenes = new Map(lines.map((l) => {
  const [slot, time, who, scene, motion] = l.split("|");
  return [slot, { time, who, scene, motion }];
}));

const ROLE = { R0_CHIEF: "R0 · Boshliq", R1_PUBSAFE: "R1 · JXX", R2_YHXB: "R2 · YHXB", R3_INFO112: "R3 · 102/112", R4_LOGISTICS: "R4 · Ta’minot" };
const items = [];
for (const b of data.beats) {
  const list = [["Kirish", b.global_media.intro_video_slot], ...Object.entries(b.roles).map(([r, v]) => [ROLE[r], v.video_slot])];
  for (const [label, slotPath] of list) {
    const slot = path.basename(slotPath, ".mp4");
    const s = scenes.get(slot);
    if (!s || !s.motion) throw new Error("Prompt yo‘q: " + slot);
    const image = ["Create one photorealistic 16:9 image.", s.scene + ".", TIME[s.time], WHO[s.who], LOOK, NOT].filter(Boolean).join(" ");
    const video = `Animate this exact image as an 8 second 16:9 video. ${s.motion[0].toUpperCase() + s.motion.slice(1)}. Keep every face, uniform, emblem and vehicle exactly as in the image. Realistic slow natural motion, steady camera unless stated, no cuts, no morphing, no new people appearing. End close to the first frame so the clip can loop. No text, no subtitles. Audio: quiet natural ambience only, no speech, no music.`;
    items.push({ beat: b.beat_id, title: b.title, label, slot, image, video });
  }
}
if (scenes.size !== items.length) throw new Error(`Ortiqcha sahna: ${scenes.size} / ${items.length}`);

const steps = [
  "Avval rasm promptini Gemini yoki ChatGPT ga bering.",
  "Rasmni yoqtirsangiz: public/media/images/slots/ papkasiga FAYL_NOMI.jpg deb saqlang.",
  "Video uchun o‘sha rasmni Veo, Kling yoki Flow ga yuklang va video promptini bering.",
  "Videoni public/media/video/ papkasiga FAYL_NOMI.mp4 deb saqlang.",
  "Oxirida ishga tushiring: node tools/build_slots.cjs",
];

let md = `# Rasm va video promptlari (${items.length} ta joy)\n\n${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n`;
let beat = "";
for (const it of items) {
  if (it.beat !== beat) md += `\n## ${(beat = it.beat)} — ${it.title}\n`;
  md += `\n### ${it.label} — \`${it.slot}\`\n\n**Rasm:**\n\n\`\`\`text\n${it.image}\n\`\`\`\n\n**Video:**\n\n\`\`\`text\n${it.video}\n\`\`\`\n`;
}
fs.writeFileSync(path.join(root, "PROMPTLAR.md"), md);

const html = `<!DOCTYPE html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rasm va video promptlari</title><style>
body{font:15px/1.5 "Segoe UI",sans-serif;max-width:960px;margin:0 auto;padding:24px 16px 80px;background:#f4f6f8;color:#14181f}
h1{font-size:26px}h2{margin:36px 0 8px;font-size:20px}.top{position:sticky;top:0;background:#f4f6f8;padding:10px 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap;z-index:2}
input{flex:1;min-width:200px;padding:10px;font:inherit;border:1px solid #b8c2d0;border-radius:6px}
.card{background:#fff;border:1px solid #d5dce5;border-radius:8px;padding:14px;margin:10px 0}.card.done{opacity:.55}
.head{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.head code{background:#eaeef3;padding:3px 7px;border-radius:4px}.head label{margin-left:auto;cursor:pointer}
p.t{margin:8px 0;color:#3a4453;overflow-wrap:anywhere}button{font:600 14px "Segoe UI";padding:8px 14px;border:0;border-radius:6px;background:#234876;color:#fff;cursor:pointer;margin-right:6px}
button.v{background:#8a1c20}button.n{background:#52606f}button.ok{background:#15803d}
</style></head><body><h1>Rasm va video promptlari: ${items.length} ta joy</h1><ol>${steps.map((s) => `<li>${s}</li>`).join("")}</ol>
<div class="top"><input id="q" placeholder="Qidirish: B05, R2, escort..."><strong id="c"></strong></div><div id="l"></div><script>
const I=${JSON.stringify(items).replace(/</g, "\\u003c")};
let D=new Set();try{D=new Set(JSON.parse(localStorage.getItem("promptlar")||"[]"))}catch(e){}
const L=document.getElementById("l"),Q=document.getElementById("q"),C=document.getElementById("c");
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
async function copy(b,text){try{await navigator.clipboard.writeText(text)}catch(e){const a=el("textarea");a.value=text;document.body.append(a);a.select();document.execCommand("copy");a.remove()}
const o=b.textContent;b.textContent="Nusxalandi";b.classList.add("ok");setTimeout(()=>{b.textContent=o;b.classList.remove("ok")},1200)}
function draw(){L.replaceChildren();let last="";const q=Q.value.trim().toLowerCase();
for(const it of I){if(q&&!(it.beat+" "+it.label+" "+it.slot+" "+it.title).toLowerCase().includes(q))continue;
if(it.beat!==last){last=it.beat;L.append(el("h2","",it.beat+" — "+it.title))}
const c=el("div","card"+(D.has(it.slot)?" done":"")),h=el("div","head");h.append(el("strong","",it.label),el("code","",it.slot));
const lb=el("label"),ch=el("input");ch.type="checkbox";ch.style.flex="none";ch.style.minWidth="0";ch.checked=D.has(it.slot);
ch.onchange=()=>{ch.checked?D.add(it.slot):D.delete(it.slot);try{localStorage.setItem("promptlar",JSON.stringify([...D]))}catch(e){}c.classList.toggle("done",ch.checked);count()};
lb.append(ch," Tayyor");h.append(lb);const p=el("p","t",it.image),a=el("button","","Rasm prompti"),v=el("button","v","Video prompti"),n=el("button","n","Fayl nomi");
a.onclick=()=>copy(a,it.image);v.onclick=()=>copy(v,it.video);n.onclick=()=>copy(n,it.slot);c.append(h,p,a,v,n);L.append(c)}count()}
function count(){C.textContent="Tayyor: "+D.size+" / "+I.length}Q.oninput=draw;draw();
</script></body></html>`;
fs.writeFileSync(path.join(root, "PROMPTLAR.html"), html);
console.log(`${items.length} ta rasm va ${items.length} ta video prompti yozildi`);
