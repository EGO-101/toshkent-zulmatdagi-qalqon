// O‘zbekiston IIO formasi aniq chiqadigan, holatga mos to‘liq rasm/video promptlari: PROMPTLAR_IIO_FORMA.md
// Manba: data/blackout_b_model_full.json (holat, vaqt, harorat, savol) + tools/prompt_scenes.txt (sahna, harakat)
// Ishga tushirish: node tools/build_prompts_iio.cjs
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "data/blackout_b_model_full.json"), "utf8"));
const F = "```";

// ───────────────────────── 1. IIO FORMA BLOKLARI ─────────────────────────
const IIV_CORE =
  "Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: " +
  "deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; " +
  "dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; " +
  "one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); " +
  "small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord";

const WINTER =
  "winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, " +
  "or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots";

const RANK = {
  polkovnik: "colonel shoulder boards: two thin lengthwise stripes and three large gold stars",
  podpolkovnik: "lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars",
  mayor: "major shoulder boards: two thin lengthwise stripes and one large gold star",
  kapitan: "captain shoulder boards: one thin lengthwise stripe and four small gold stars",
  kattaLeytenant: "senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars",
  leytenant: "lieutenant shoulder boards: one thin lengthwise stripe and two small gold stars",
  serjant: "sergeant shoulder boards: three narrow gold crosswise stripes, no stars",
};

// Doimiy qahramonlar — har kadrda bir xil yuz chiqishi uchun
const CAST = {
  CH: "POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin",
  JX_M: "KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes",
  JX_F: "KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression",
  YP: "MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold",
  DI_F: "KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom",
  DI_M: "MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven",
  LO: "PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look",
};

const WHO = {
  CH:
    `${CAST.CH}. He wears the IIV office uniform: ${IIV_CORE}; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, ${RANK.polkovnik}; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. ` +
    "Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. " +
    "Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.",
  JX:
    `Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by ${CAST.JX_M} and ${CAST.JX_F}. Field uniform: ${IIV_CORE}; ${WINTER}; ` +
    `${RANK.kapitan} on the captain, ${RANK.serjant} on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; ` +
    "black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).",
  YP:
    `Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by ${CAST.YP}. Uniform: ${IIV_CORE}; ${WINTER}; ${RANK.mayor} on the major; ` +
    "bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; " +
    "black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.",
  DI:
    `Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by ${CAST.DI_F} and ${CAST.DI_M}. Indoor uniform: ${IIV_CORE}; ` +
    `light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, ${RANK.kattaLeytenant} on the dispatcher, ${RANK.mayor} on the press officer; ` +
    "women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; " +
    "room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.",
  LO:
    `Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by ${CAST.LO}. Uniform: ${IIV_CORE}; dark navy padded work jacket with shoulder boards, ${RANK.podpolkovnik} on the chief; ` +
    "dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.",
  "": "",
};

// Boshqa idoralar — IIO bilan aralashtirmaslik uchun aniq tavsif
const EXTRA = [
  [/rescue|blue-orange|elevator/i, "Rescuers of the Uzbekistan Ministry of Emergency Situations (FVV) — NOT police: dark blue rescue uniform with bright orange shoulder and sleeve panels, orange or white helmets with headlamps, silver reflective stripes, no readable text."],
  [/firefight|fire engine|hose/i, "Firefighters of FVV — NOT police: dark blue-grey turnout gear with yellow-silver reflective stripes, red helmets; red fire engine of Isuzu/KAMAZ type with white stripes and blue flashing lights, no readable text."],
  [/nurse|(?<!sanitary )doctor|ventilator|intensive care|ambulance/i, "Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text."],
  [/gas (worker|service|company)|detector|gas engineer/i, "Gas service (Hududgaz) workers — NOT police: dark blue-grey utility workwear with silver reflective stripes, white hard hats, handheld gas detectors, no logos."],
  [/power (company|engineer)|engineer|technician|operators light/i, "Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos."],
  [/sanitary doctor/i, "Sanitary-epidemiological (SES) doctor — NOT police: white lab coat over warm civilian clothes."],
  [/mahalla elder|\belder\b/i, "Mahalla elder (oqsoqol): Uzbek man about 70, white short beard, traditional black-and-white embroidered doppi skullcap, long dark chapan or dark wool coat."],
  [/prosecutor/i, "Prosecutor: dark navy-blue prosecutor's uniform suit with shoulder boards, different cut from police, white shirt."],
  [/investigator/i, "Investigator: IIV officer in the dark navy office uniform with major shoulder boards."],
  [/city official|social worker|adviser/i, "Civil officials: Uzbek men and women in dark civilian suits and winter coats, no uniform."],
  [/volunteer/i, "Volunteers: civilians in warm winter clothes with plain lime reflective vests without letters."],
];

const VEHICLES = [
  [/patrol car|police car|road police cars|warm patrol car/i, "Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body."],
  [/\bvans?\b/i, "Police van: white Chevrolet Damas minivan or white Isuzu-type van with dark blue side stripes and a small blue-red light bar, no readable text."],
  [/bus/i, "Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers."],
  [/tanker|fuel drum|truck/i, "Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text."],
  [/\bcars\b|jammed|traffic/i, "Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable."],
];

const PLACE = [
  [/metro/i, "Tashkent metro: Soviet-era ornate station architecture — polished marble walls and floors, carved columns, decorative chandeliers and ceramic panels with national ornaments, deep escalator shafts; train cars of the old 81-717 type or new Russian-built ones in blue-white."],
  [/TV tower|aerial view|high view|whole districts/i, "Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City."],
  [/Chorsu/i, "Chorsu bazaar: large turquoise-blue ribbed dome with ornamented drum, Kukeldash madrasa silhouette nearby, closed market stalls."],
  [/apartment|yard|courtyard|block|balcon|stairwell/i, "Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground."],
  [/hospital/i, "Tashkent hospital: Soviet-era multi-storey hospital building with a gated entrance, emergency entrance canopy."],
  [/railway station/i, "Tashkent central railway station forecourt: wide modern station building with arches, large glass facade."],
  [/substation|transformer/i, "220 kV electrical substation: steel lattice gantries, large transformers, insulators, high chain-link fence with barbed wire."],
  [/fuel station/i, "Uzbek fuel station (AYoQSh/AGNKSh): canopy with dark lights, gas cylinders sign without text, long line of white Chevrolet cars."],
  [/school hall/i, "Uzbek school assembly hall: painted walls, wooden floor, rows of chairs pushed aside, mats and blankets."],
  [/crossroads|intersection|avenue/i, "Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides."],
];

const pick = (table, text) => table.filter(([re]) => re.test(text)).map(([, t]) => t);

// ───────────────────────── 2. VAQT / YORUG‘LIK ─────────────────────────
const timeBlock = (t, temp, sim) => ({
  F: `Evening of ${sim}, Tashkent, the first hour of a city-wide blackout, ${temp}°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.`,
  N: `Deep night of ${sim}, Tashkent in total blackout, ${temp}°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.`,
  S: `Freezing night or first grey dawn of ${sim}, Tashkent still without electricity, ${temp}°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.`,
  D: `Overcast cold winter day of ${sim}, Tashkent, ${temp}°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.`,
  R: `${sim}, Tashkent after electricity is fully restored, ${temp}°C, clean light, windows and street lamps lit, calm optimistic mood, natural balanced colours.`,
}[t]);

const CAMERA = {
  "": "Wide establishing shot, 24 mm lens, cinematic composition with depth.",
  CH: "Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.",
  JX: "Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.",
  YP: "Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.",
  DI: "Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.",
  LO: "Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.",
};

const LOOK =
  "Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.";
const NOT =
  "No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.";
const NEGATIVE =
  "moustache on police officers, beard on police officers, Russian police uniform, Cyrillic text, ПОЛИЦИЯ, POLICE lettering, American police, sheriff star badge, NYPD, European police checkered pattern, Kazakh or Turkish police uniform, Soviet militsiya grey uniform, red cap band, hammer and sickle, military camouflage, combat helmet, riot shield, rifle, pistol, holster with visible gun, blood, wrong flag, garbled text, extra fingers, deformed hands, duplicate faces, plastic skin, cartoon, anime, 3D render, CGI look, oversaturated colours, watermark, logo.";

const AUDIO = {
  "": "wind and distant city ambience appropriate to the scene, faint far sirens",
  CH: "quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock",
  JX: "cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens",
  YP: "idling engines, tyres on wet asphalt, distant car horns, a short whistle",
  DI: "muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch",
  LO: "diesel generator hum, metal clanks, footsteps, wind",
};
const CAMMOVE = {
  "": "as described in the action",
  CH: "very slow dolly-in (about 5%), steady",
  JX: "gentle handheld sway, eye level",
  YP: "static tripod at road level with slight parallax drift",
  DI: "slow lateral slide along the desks",
  LO: "slow push-in toward the equipment",
};

// ───────────────────────── 3. MA’LUMOTLARNI YIG‘ISH ─────────────────────────
const lines = fs.readFileSync(path.join(__dirname, "prompt_scenes.txt"), "utf8").trim().split(/\r?\n/);
const scenes = new Map(lines.map((l) => {
  const [slot, time, who, scene, motion] = l.split("|");
  return [slot, { time, who, scene, motion }];
}));
const ROLE = {
  INTRO: "Kirish (umumiy sahna)",
  R0_CHIEF: "R0 · Toshkent shahar IIBB Boshlig‘i",
  R1_PUBSAFE: "R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika)",
  R2_YHXB: "R2 · JXX YHXB boshlig‘i",
  R3_INFO112: "R3 · 102/112 navbatchilik, aloqa va axborot",
  R4_LOGISTICS: "R4 · MTT va shtablararo aloqa",
};

function timeline(motion) {
  const parts = motion.split(/,\s*/).filter(Boolean);
  const n = parts.length;
  const cuts = n === 1 ? [[0, 8]] : n === 2 ? [[0, 4], [4, 8]] : n === 3 ? [[0, 3], [3, 6], [6, 8]] :
    parts.map((_, i) => [Math.round((8 * i) / n), Math.round((8 * (i + 1)) / n)]);
  return parts.map((p, i) => `${cuts[i][0]}–${cuts[i][1]} s: ${p[0].toUpperCase() + p.slice(1)}.`).join("\n");
}

const items = [];
for (const b of data.beats) {
  const list = [["INTRO", b.global_media.intro_video_slot, null], ...Object.entries(b.roles).map(([r, v]) => [r, v.video_slot, v.prompt_short])];
  for (const [role, slotPath, question] of list) {
    const slot = path.basename(slotPath, ".mp4");
    const s = scenes.get(slot);
    if (!s) throw new Error("Sahna yo‘q: " + slot);
    const all = s.scene + " " + s.motion;
    const extra = [...pick(EXTRA, all), ...pick(VEHICLES, all)];
    const place = pick(PLACE, s.scene).slice(0, 2);
    const image = [
      "Create one photorealistic 16:9 image.",
      `SCENE: ${s.scene}.`,
      `TIME AND LIGHT: ${timeBlock(s.time, b.temperature_c, b.sim_time)}`,
      WHO[s.who] ? `PEOPLE AND UNIFORM: ${WHO[s.who]}` : "",
      extra.length ? `OTHER PEOPLE AND VEHICLES: ${extra.join(" ")}` : "",
      place.length ? `LOCATION DETAILS: ${place.join(" ")}` : "",
      `CAMERA: ${CAMERA[s.who]}`,
      `STYLE: ${LOOK}`,
      NOT,
    ].filter(Boolean).join("\n");
    const cold = s.time !== "R";
    const video = [
      "Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.",
      `Camera: ${CAMMOVE[s.who]}.`,
      timeline(s.motion),
      "Last frame settles close to the first frame so the clip can loop.",
      "Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.",
      cold ? "Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog." : "Physics: realistic natural motion and cloth movement.",
      `Audio: ${AUDIO[s.who]}; no speech, no dialogue, no music.`,
      "No on-screen text, no subtitles, no logos.",
    ].join("\n");
    items.push({ beat: b, role, slot, question, scene: s, image, video });
  }
}
if (items.length !== scenes.size) throw new Error(`Sahna soni mos emas: ${scenes.size} / ${items.length}`);

// ───────────────────────── 4. QO‘SHIMCHA MEDIA ─────────────────────────
const CHIEF_ROOM = (moment, light) =>
  `Create one photorealistic 16:9 image.\nSCENE: ${moment}\nTIME AND LIGHT: ${light}\nPEOPLE AND UNIFORM: ${WHO.CH}\nCAMERA: ${CAMERA.CH}\nSTYLE: ${LOOK}\n${NOT}`;
const ROOMS = [
  ["room_idle", "Kabinet — sokin kutish", "The chief sits alone at the walnut desk reading a folder, five wall monitors dim, cap on the desk.", "Evening blackout, only a battery desk lamp and the cold glow of monitors on backup power, deep shadows in the wood panelling."],
  ["room_phone", "Kabinet — telefon qo‘ng‘irog‘i", "The chief holds a desk phone to his ear, the other hand on the city map, an aide (major) waits with a notepad.", "Blackout night, warm desk lamp, blue monitor glow, red emergency lamp above the door."],
  ["room_radio", "Kabinet — ratsiya orqali buyruq", "The chief stands and speaks into a handheld TETRA radio, leaning over the 12-district map with markers.", "Blackout night, lantern on the desk, red emergency light, monitors with abstract maps."],
  ["room_tense", "Kabinet — keskin vaziyat", "The chief and three senior officers lean over the desk, tense faces, red and orange paper markers on the map, a phone ringing.", "Blackout night, hard red emergency light mixed with flashlight beams, dramatic contrast."],
  ["room_relief", "Kabinet — yengillik, tiklanish", "The chief sits back with a tired relieved smile, ceiling lights on again, officers shaking hands behind him.", "Power restored, warm normal office lighting, morning light through the window."],
];
const INTRO = [
  ["intro_01_city_lit", "18:29 — Toshkent hali yorug‘", "High aerial view of central Tashkent at 18:29 on a cold November evening, the TV tower lit, avenues full of white Chevrolet cars, every window lit.", "slow drone glide toward the TV tower, traffic flows"],
  ["intro_02_substation_arc", "18:30 — 220 kV podstansiyada qisqa tutashuv", "Night view of a 220 kV substation as a huge blue-white electric arc flashes between insulators, sparks fall, fog lit by the flash.", "the arc flashes twice, sparks fall, lights of the substation die"],
  ["intro_03_darkness_wave", "18:31 — Zulmat to‘lqini shaharni qoplaydi", "Aerial view as a wave of darkness sweeps across Tashkent districts toward the camera, the TV tower lights go out, only headlights remain.", "districts switch off one after another toward the camera, headlights keep moving"],
  ["intro_04_iibb_alarm", "18:35 — IIBB binosida xavotir", "Front of the Tashkent city IIBB headquarters building in the dark, only emergency lamps lit, patrol officers in IIV winter uniforms and reflective vests run to white police cars with flashing blue-red lights.", "officers run to the cars, light bars start flashing, cars pull out"],
];

// Zaxira rasmlar — build_slots.cjs dagi jadval
const FALLBACK = {
  B01: ["city", "room_idle", "metro", "crossroads", "dispatch", "generator"], B02: ["metro", "room_phone", "metro", "bus", "dispatch", "supply"],
  B03: ["hq", "room_radio", "substation", "station", "radio", "pump"], B04: ["gridlock", "hq", "crossroads", "gridlock", "radio", "supply"],
  B05: ["icu", "room_phone", "gate", "escort", "dispatch", "icu"], B06: ["fire", "room_tense", "fire", "fuel", "radio", "generator"],
  B07: ["water", "hq", "water", "escort", "radio", "water"], B08: ["radio", "room_tense", "chorsu", "exit", "radio", "pump"],
  B09: ["bonfire", "room_phone", "bonfire", "bus", "dispatch", "shelter"], B10: ["crowd", "room_tense", "crowd", "bus", "crowd", "kitchen"],
  B11: ["kitchen", "hq", "arrest", "crossroads", "dispatch", "kitchen"], B12: ["gasleak", "room_tense", "water", "gasleak", "radio", "gasleak"],
  B13: ["substation", "hq", "substation", "crossroads", "dispatch", "substation"], B14: ["gascheck", "room_radio", "gascheck", "restored", "radio", "gascheck"],
  B15: ["restored", "room_relief", "restored", "restored", "dispatch", "supply"],
};
const fbUse = new Map();
for (const it of items) {
  const i = ["INTRO", "R0_CHIEF", "R1_PUBSAFE", "R2_YHXB", "R3_INFO112", "R4_LOGISTICS"].indexOf(it.role);
  const name = FALLBACK[it.beat.beat_id][i];
  if (!fbUse.has(name)) fbUse.set(name, []);
  fbUse.get(name).push(it.slot);
}

// ───────────────────────── 5. MARKDOWN ─────────────────────────
let md = `# Toshkent: Zulmatdagi Qalqon — rasm va video promptlari (O‘zbekiston IIO formasi bilan)

> Ushbu fayl \`node tools/build_prompts_iio.cjs\` bilan avtomatik yasalgan. Sahnani o‘zgartirish kerak bo‘lsa — \`tools/prompt_scenes.txt\` ni tahrirlang, formani o‘zgartirish kerak bo‘lsa — \`tools/build_prompts_iio.cjs\` dagi bloklarni tahrirlang va skriptni qayta ishga tushiring.

**Jami:** ${items.length} ta asosiy slot (har birida rasm + video), ${ROOMS.length} ta kabinet holati, 1 ta kabinet sikl-videosi, ${INTRO.length} ta intro kadr, ${Object.keys(CAST).length} ta qahramon reference varag‘i.

## Mundarija

1. [Ish tartibi](#1-ish-tartibi)
2. [O‘zbekiston IIO formasi — to‘liq qo‘llanma](#2-ozbekiston-iio-formasi--toliq-qollanma)
3. [Doimiy qahramonlar (reference varaqlar)](#3-doimiy-qahramonlar-reference-varaqlar)
4. [Boshqa idoralar, transport va Toshkent muhiti](#4-boshqa-idoralar-transport-va-toshkent-muhiti)
5. [Umumiy negativ prompt](#5-umumiy-negativ-prompt)
6. [15 ta tugun bo‘yicha ${items.length} ta slot](#6-15-ta-tugun-boyicha-${items.length}-ta-slot)
7. [Kabinet holatlari va sikl-video](#7-kabinet-holatlari-va-sikl-video)
8. [Intro: 4 kadrlik blekaut](#8-intro-4-kadrlik-blekaut)
9. [Zaxira (umumiy) rasmlar](#9-zaxira-umumiy-rasmlar)
10. [Sifat nazorati va tez-tez uchraydigan xatolar](#10-sifat-nazorati-va-tez-tez-uchraydigan-xatolar)

---

## 1. Ish tartibi

1. **Avval qahramonlarni yarating** (3-bo‘lim). Har bir qahramonning reference varag‘ini bir marta yaratib, yoqqanini saqlang: \`public/media/images/slots/_ref/\` (o‘yin uni o‘qimaydi, faqat siz uchun).
2. **Forma reference rasmi.** Eng aniq natija uchun iiv.uz yoki IIV rasmiy Telegram kanalidan haqiqiy IIO xodimi suratini (forma, pogon, yeng nishoni) oling va rasm generatoriga **qahramon reference + forma reference** sifatida birga yuklang. Promptdagi tavsif reference rasm bilan to‘qnashsa — reference ustun bo‘lsin.
3. **Rasm:** slotning «Rasm prompti»ni Gemini (Nano Banana), ChatGPT, Midjourney yoki Flux ga bering. Negativ maydon bo‘lsa — 5-bo‘limdagi negativ promptni qo‘shing.
4. **Tekshiring** (10-bo‘lim): forma rangi, pogon yulduzlari, yozuvlar yo‘qligi, qo‘llar, qurol yo‘qligi.
5. **Saqlang:** \`public/media/images/slots/SLOT_NOMI.jpg\` (jpg / png / webp).
6. **Video:** o‘sha rasmni Veo 3, Kling, Runway yoki Flow ga *birinchi kadr* sifatida yuklab, «Video prompti»ni bering. Kling/Runway negativ maydoniga: \`morphing, face change, uniform colour change, text, subtitles, extra people, weapons, blood, flicker\`.
7. **Saqlang:** \`public/media/video/SLOT_NOMI.mp4\` (8 s, 16:9, 1920×1080, ovoz ixtiyoriy — o‘yin o‘z audio qatlamini ishlatadi).
8. **Ulash:** \`node tools/build_slots.cjs\` (yoki \`npm start\` — o‘zi ishga tushiradi).

**Maslahatlar:**
- Gemini / ChatGPT da bitta suhbatda bir tugunning 6 ta slotini ketma-ket yarating — yuzlar va muhit izchil chiqadi.
- Yuz o‘zgarib ketsa: «Keep the exact same face as in the reference image of POLKOVNIK RUSTAM» jumlasini promptning boshiga qo‘shing.
- Yozuv chiqib qolsa: «Remove all text and letters, keep everything else identical» deb tahrir so‘rang.
- Yeng nishoni va kokarda AI da doim 100% aniq chiqmaydi — kerak bo‘lsa Photoshop/Photopea da haqiqiy nishon rasmini kichik qatlam qilib qo‘ying.

---

## 2. O‘zbekiston IIO formasi — to‘liq qo‘llanma

> ⚠️ Quyidagi tavsif ommaviy suratlarga asoslangan umumiy namunadir. Rasmiy tafsilotlar (pogon chiziqlari rangi, yeng nishonining aniq shakli, kokarda) davr va xizmat turiga qarab farq qiladi — **yakuniy aniqlik uchun haqiqiy surat reference sifatida yuklansin**.

### 2.1. Asosiy qoidalar (hamma IIO xodimlari uchun)

| Element | Tavsif (o‘zbekcha) | Promptdagi ingliz iborasi |
|---|---|---|
| Rang | To‘q ko‘k (qora-ko‘kka yaqin), mat mato. Kulrang, qora, och ko‘k EMAS | deep dark navy blue, matte, NOT grey, NOT black |
| Ko‘ylak | Kundalik — havorang (och ko‘k); tantanali — oq | light blue shirt / white shirt |
| Galstuk | To‘q ko‘k, tilla rangli qisqich | dark navy tie with gold tie clip |
| Pogon | To‘q ko‘k, tilla yulduzlar (unvonga qarab) | dark navy shoulder boards with gold stars |
| Yeng nishoni | Chap yeng yuqorisida qalqon shaklidagi to‘q ko‘k nishon, markazda tilla gerb | shield-shaped sleeve patch, gold emblem, no readable letters |
| Furajka | To‘q ko‘k, qora kozirek, tilla kokarda (O‘zbekiston gerbi), tilla shnur | dark navy peaked cap, black visor, gold cockade, gold chin cord |
| Qishki kiyim | To‘q ko‘k bushlat, olinadigan mo‘ynali yoqa; qulaqchinli telpak kokarda bilan | dark navy insulated bushlat, faux-fur collar, ear-flap fur hat with cockade |
| Poyabzal / qo‘lqop | Qora charm botinka, qora qo‘lqop | black polished boots, black leather gloves |
| Patrul jihozi | TETRA ratsiya, ko‘krakdagi bodikamera, fonar, aks ettiruvchi jilet | TETRA radio, chest body camera, flashlight, reflective vest |
| Qurol | Simulyator qoidasi: **ko‘rinmasin** | no visible firearm |

### 2.2. Unvonlar va pogonlar

| Unvon | Pogon | Promptdagi ibora | Kim |
|---|---|---|---|
| Polkovnik | 2 bo‘ylama chiziq + 3 katta yulduz | ${RANK.polkovnik} | R0 Boshliq |
| Podpolkovnik | 2 chiziq + 2 katta yulduz | ${RANK.podpolkovnik} | R4 MTT boshlig‘i |
| Mayor | 2 chiziq + 1 katta yulduz | ${RANK.mayor} | R2 YHXB, R3 matbuot |
| Kapitan | 1 chiziq + 4 kichik yulduz | ${RANK.kapitan} | R1 PPX ofitseri |
| Katta leytenant | 1 chiziq + 3 kichik yulduz | ${RANK.kattaLeytenant} | R1 profilaktika, R3 dispetcher |
| Leytenant | 1 chiziq + 2 kichik yulduz | ${RANK.leytenant} | yosh ofitserlar |
| Serjant | 3 ko‘ndalang tilla tasma | ${RANK.serjant} | patrul xodimlari |

### 2.3. Xizmat turlari bo‘yicha forma bloklari (promptlarga avtomatik qo‘shilgan)

${Object.entries({
  "R0 — Boshliq va shtab ofitserlari (ofis formasi)": WHO.CH,
  "R1 — JXX: PPX patrul va mahalla profilaktika inspektorlari (dala/qishki forma)": WHO.JX,
  "R2 — YHXB inspektorlari": WHO.YP,
  "R3 — 102/112 navbatchilari va matbuot xizmati": WHO.DI,
  "R4 — MTT (logistika) ofitserlari": WHO.LO,
}).map(([k, v]) => `#### ${k}\n\n${F}text\n${v}\n${F}\n`).join("\n")}
### 2.4. Ayol xodimlar

- To‘q ko‘k kitel yoki bushlat, havorang ko‘ylak, to‘q ko‘k galstuk, to‘g‘ri yubka yoki shim.
- Soch — past, tartibli tugun (bun). Qishda — to‘q ko‘k mo‘ynali telpak yoki furajka.
- Ingliz iborasi: \`Uzbek female IIV officer, dark navy uniform jacket, light blue shirt, dark navy tie, straight dark navy skirt or trousers, hair in a neat low bun\`.

### 2.5. IIO EMAS — aralashtirib yubormang

| Idora | Formasi | Nima uchun muhim |
|---|---|---|
| Milliy gvardiya | Harbiy kamuflyaj, beret | B-Model: Milliy gvardiya NPC, kadrda IIO bilan adashmasin |
| FVV (qutqaruvchilar, o‘t o‘chiruvchilar) | To‘q ko‘k + to‘q sariq panellar, dubulg‘a | B02, B06 sahnalarida bor |
| Tez yordam (103) | Havorang/oq tibbiy kiyim | B04, B05 |
| Prokuratura | To‘q ko‘k prokuror formasi, boshqa bichim | B15 |
| Hududgaz, HET | Ishchi kombinezon, oq kaska | B12, B13, B14 |

---

## 3. Doimiy qahramonlar (reference varaqlar)

Har birini bir marta yarating va keyingi barcha slotlarda reference sifatida yuklang.

${Object.entries(CAST).map(([k, v]) => {
  const role = { CH: "CH", JX_M: "JX", JX_F: "JX", YP: "YP", DI_F: "DI", DI_M: "DI", LO: "LO" }[k];
  const uni = { CH: `IIV office uniform: ${IIV_CORE}; dark navy kitel with gold buttons, light blue shirt, dark navy tie, ${RANK.polkovnik}`,
    JX_M: `IIV winter patrol uniform: ${IIV_CORE}; ${WINTER}; ${RANK.kapitan}; lime-green reflective vest without letters; TETRA radio; chest body camera`,
    JX_F: `IIV winter uniform: ${IIV_CORE}; ${WINTER}; ${RANK.kattaLeytenant}; lime-green reflective vest without letters; folder in hand`,
    YP: `IIV YHXB inspector winter uniform: ${IIV_CORE}; ${WINTER}; ${RANK.mayor}; bright lime-green reflective vest with silver bands, no letters; black-and-white striped baton`,
    DI_F: `IIV indoor uniform: light blue shirt with dark navy shoulder boards, dark navy tie, ${RANK.kattaLeytenant}; headset with microphone`,
    DI_M: `IIV office uniform: ${IIV_CORE}; dark navy kitel, light blue shirt, dark navy tie, ${RANK.mayor}`,
    LO: `IIV work uniform: ${IIV_CORE}; dark navy padded work jacket, ${RANK.podpolkovnik}; winter hat with gold cockade` }[k];
  return `### ${v.split(" (")[0]}\n\n${F}text\nCreate a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.\nPERSON: ${v}.\nUNIFORM: ${uni}.\nSoft even studio light, sharp focus, true colours of the dark navy uniform, ${LOOK.replace(", 16:9, 1920×1080", "")}\nNo readable text, no letters, no logos, no watermark, no weapons.\n${F}\n`;
}).join("\n")}
---

## 4. Boshqa idoralar, transport va Toshkent muhiti

Bu bloklar sahna matniga qarab promptlarga **avtomatik** qo‘shilgan. Qo‘lda yozganda ham ishlating.

### 4.1. Boshqa idoralar va fuqarolar

${EXTRA.map(([, t]) => `- \`${t}\``).join("\n")}

### 4.2. Transport

${VEHICLES.map(([, t]) => `- \`${t}\``).join("\n")}

### 4.3. Toshkent joylari

${PLACE.map(([, t]) => `- \`${t}\``).join("\n")}

---

## 5. Umumiy negativ prompt

Midjourney (\`--no\`), Stable Diffusion / Flux, Kling, Runway kabi negativ maydoni bor vositalarda har safar qo‘shing:

${F}text
${NEGATIVE}
${F}

Gemini va ChatGPT da negativ maydon yo‘q — ular uchun taqiqlar har bir promptning oxiriga allaqachon yozilgan.

---

## 6. 15 ta tugun bo‘yicha ${items.length} ta slot
`;

let beatId = "";
for (const it of items) {
  const b = it.beat;
  if (b.beat_id !== beatId) {
    beatId = b.beat_id;
    md += `\n### ${b.beat_id} — ${b.title}\n\n**Vaqt:** ${b.sim_time} · **Harorat:** ${b.temperature_c}°C · **Bosqich:** ${b.phase}\n`;
  }
  md += `\n#### ${b.beat_id} · ${ROLE[it.role]} — \`${it.slot}\`\n\n`;
  if (it.question) md += `- **Holat (o‘yinchi savoli):** ${it.question}\n`;
  md += `- **Rasm fayli:** \`public/media/images/slots/${it.slot}.jpg\`\n- **Video fayli:** \`public/media/video/${it.slot}.mp4\`\n\n`;
  md += `**Rasm prompti:**\n\n${F}text\n${it.image}\n${F}\n\n**Video prompti:**\n\n${F}text\n${it.video}\n${F}\n`;
}

md += `
---

## 7. Kabinet holatlari va sikl-video

Bu rasmlar R0 kabinetining zaxira fonlari: \`public/media/images/NOMI.jpg\` ga saqlanadi (mavjud faylni almashtirish).

${ROOMS.map(([name, title, moment, light]) => `### \`${name}\` — ${title}\n\n${F}text\n${CHIEF_ROOM(moment, light)}\n${F}\n`).join("\n")}
### \`room_v12_idle_loop\` — kabinet sikl-videosi (\`public/media/room/room_v12_idle_loop.mp4\`)

\`room_idle\` rasmini birinchi kadr qilib yuklang:

${F}text
Animate this exact image as a 10-second 16:9 seamless loop, 24 fps.
Camera: locked off, almost imperceptible slow push-in and back.
0–4 s: The chief turns a page in the folder, the desk lamp flickers very slightly.
4–7 s: A monitor behind him pulses softly with abstract shapes, breath of warm lamp light.
7–10 s: He lifts his eyes to the monitors for a moment and returns to the folder; the last frame matches the first frame exactly.
Continuity: keep the face, the dark navy IIV uniform, colonel shoulder boards and the office exactly as in the image. No new people, no morphing, no cuts.
Audio: quiet room tone, backup generator hum, ticking clock; no speech, no music.
No on-screen text, no subtitles.
${F}

---

## 8. Intro: 4 kadrlik blekaut

Saqlash: \`public/media/intro/NOMI.jpg\` va \`public/media/intro/NOMI.mp4\`.

${INTRO.map(([name, title, scene, motion], i) => `### ${i + 1}. \`${name}\` — ${title}\n\n**Rasm:**\n\n${F}text\nCreate one photorealistic 16:9 image.\nSCENE: ${scene}\nTIME AND LIGHT: ${i === 0 ? "17 November 2026, 18:29, Tashkent, -4°C, light fog, city fully lit, blue hour." : timeBlock("F", -4, "17.11.2026 18:3" + i)}\n${i === 3 ? "PEOPLE AND UNIFORM: " + WHO.JX + "\n" + VEHICLES[0][1] + "\n" : ""}LOCATION DETAILS: ${PLACE[1][1]}\nSTYLE: ${LOOK}\n${NOT}\n${F}\n\n**Video:**\n\n${F}text\nAnimate this exact image as an 8-second 16:9 cinematic clip, 24 fps.\n${timeline(motion)}\nKeep every building, vehicle and uniform exactly as in the image. No morphing, no cuts.\nAudio: ${i === 1 ? "loud electric crackle and a deep bass boom, then silence and wind" : i === 3 ? "running footsteps, car doors, engines starting, sirens beginning" : "city traffic ambience fading into low wind"}; no speech, no music.\nNo on-screen text.\n${F}\n`).join("\n")}
---

## 9. Zaxira (umumiy) rasmlar

\`public/media/images/NOMI.jpg\` — slotning o‘z rasmi bo‘lmasa, o‘yin shu umumiy rasmni ko‘rsatadi. Yangilash uchun jadvaldagi **asosiy slot** rasm promptini ishlating va natijani shu nom bilan saqlang.

| Zaxira rasm | Asosiy slot (prompt manbai) | Yana qaysi slotlar ishlatadi |
|---|---|---|
${[...fbUse.entries()].sort().map(([name, slots]) => `| \`${name}.jpg\` | \`${slots[0]}\` | ${slots.slice(1).map((s) => `\`${s}\``).join(", ") || "—"} |`).join("\n")}

---

## 10. Sifat nazorati va tez-tez uchraydigan xatolar

### Har bir rasmni saqlashdan oldin tekshiring

- [ ] Forma **to‘q ko‘k** (kulrang, qora yoki och ko‘k emas).
- [ ] Pogondagi yulduzlar unvonga mos (Boshliq — 3 katta yulduz).
- [ ] Yeng nishoni bitta, chap yengda; kokarda tilla rangda.
- [ ] Hech qanday yozuv, harf, raqam yo‘q (ayniqsa kirill «ПОЛИЦИЯ» yoki «POLICE»).
- [ ] Qurol ko‘rinmaydi; qon yo‘q.
- [ ] Yuzlar o‘zbekona, qahramonlar reference bilan bir xil.
- [ ] Qo‘llarda 5 tadan barmoq, ratsiya/fonar to‘g‘ri ushlangan.
- [ ] Mashinalar — oq Chevrolet (Cobalt, Gentra, Nexia, Damas), Yevropa/Amerika politsiya mashinasi emas.
- [ ] Vaqt mos: B01–B10, B13 — qorong‘i; B12, B14 — kunduzi; B15 — yorug‘ tiklangan shahar.

### Muammo → yechim

| Muammo | Yechim (promptga qo‘shing) |
|---|---|
| Rossiya politsiyasi formasi chiqdi | \`This is Uzbekistan IIV, not Russian police. Remove any Cyrillic text and Russian insignia.\` + forma reference rasmi |
| Forma qora yoki kulrang | \`The uniform colour must be deep dark navy blue, clearly blue in the light.\` |
| Yeng nishonida bema’ni yozuv | \`Sleeve patch: plain shield shape with a small gold round emblem only, no letters.\` |
| Yuz har kadrda boshqa | Qahramon reference varag‘ini yuklang + \`keep the exact same face\` |
| Juda «CGI» ko‘rinish | \`real press photo, natural film grain, imperfect real-world lighting\` |
| Videoda forma rangi o‘zgaradi | Kling negativ: \`uniform colour change, morphing\`; davomiylikni 5 s ga qisqartiring |
| Videoda yangi odamlar paydo bo‘ladi | \`no new people entering the frame\` + kamerani statik qiling |
| Kadr juda yorug‘ (blekautda) | \`all city lights are off, the only light sources are flashlights and headlights\` |
`;

const out = path.join(root, "PROMPTLAR_IIO_FORMA.md");
fs.writeFileSync(out, md);
console.log(`${items.length} slot + ${ROOMS.length} kabinet + ${INTRO.length} intro + ${Object.keys(CAST).length} qahramon -> ${path.relative(root, out)} (${Math.round(md.length / 1024)} KB)`);
