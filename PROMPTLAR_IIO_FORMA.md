# Toshkent: Zulmatdagi Qalqon — rasm va video promptlari (O‘zbekiston IIO formasi bilan)

> Ushbu fayl `node tools/build_prompts_iio.cjs` bilan avtomatik yasalgan. Sahnani o‘zgartirish kerak bo‘lsa — `tools/prompt_scenes.txt` ni tahrirlang, formani o‘zgartirish kerak bo‘lsa — `tools/build_prompts_iio.cjs` dagi bloklarni tahrirlang va skriptni qayta ishga tushiring.

**Jami:** 90 ta asosiy slot (har birida rasm + video), 5 ta kabinet holati, 1 ta kabinet sikl-videosi, 4 ta intro kadr, 7 ta qahramon reference varag‘i.

## Mundarija

1. [Ish tartibi](#1-ish-tartibi)
2. [O‘zbekiston IIO formasi — to‘liq qo‘llanma](#2-ozbekiston-iio-formasi--toliq-qollanma)
3. [Doimiy qahramonlar (reference varaqlar)](#3-doimiy-qahramonlar-reference-varaqlar)
4. [Boshqa idoralar, transport va Toshkent muhiti](#4-boshqa-idoralar-transport-va-toshkent-muhiti)
5. [Umumiy negativ prompt](#5-umumiy-negativ-prompt)
6. [15 ta tugun bo‘yicha 90 ta slot](#6-15-ta-tugun-boyicha-90-ta-slot)
7. [Kabinet holatlari va sikl-video](#7-kabinet-holatlari-va-sikl-video)
8. [Intro: 4 kadrlik blekaut](#8-intro-4-kadrlik-blekaut)
9. [Zaxira (umumiy) rasmlar](#9-zaxira-umumiy-rasmlar)
10. [Sifat nazorati va tez-tez uchraydigan xatolar](#10-sifat-nazorati-va-tez-tez-uchraydigan-xatolar)

---

## 1. Ish tartibi

1. **Avval qahramonlarni yarating** (3-bo‘lim). Har bir qahramonning reference varag‘ini bir marta yaratib, yoqqanini saqlang: `public/media/images/slots/_ref/` (o‘yin uni o‘qimaydi, faqat siz uchun).
2. **Forma reference rasmi.** Eng aniq natija uchun iiv.uz yoki IIV rasmiy Telegram kanalidan haqiqiy IIO xodimi suratini (forma, pogon, yeng nishoni) oling va rasm generatoriga **qahramon reference + forma reference** sifatida birga yuklang. Promptdagi tavsif reference rasm bilan to‘qnashsa — reference ustun bo‘lsin.
3. **Rasm:** slotning «Rasm prompti»ni Gemini (Nano Banana), ChatGPT, Midjourney yoki Flux ga bering. Negativ maydon bo‘lsa — 5-bo‘limdagi negativ promptni qo‘shing.
4. **Tekshiring** (10-bo‘lim): forma rangi, pogon yulduzlari, yozuvlar yo‘qligi, qo‘llar, qurol yo‘qligi.
5. **Saqlang:** `public/media/images/slots/SLOT_NOMI.jpg` (jpg / png / webp).
6. **Video:** o‘sha rasmni Veo 3, Kling, Runway yoki Flow ga *birinchi kadr* sifatida yuklab, «Video prompti»ni bering. Kling/Runway negativ maydoniga: `morphing, face change, uniform colour change, text, subtitles, extra people, weapons, blood, flicker`.
7. **Saqlang:** `public/media/video/SLOT_NOMI.mp4` (8 s, 16:9, 1920×1080, ovoz ixtiyoriy — o‘yin o‘z audio qatlamini ishlatadi).
8. **Ulash:** `node tools/build_slots.cjs` (yoki `npm start` — o‘zi ishga tushiradi).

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
| Polkovnik | 2 bo‘ylama chiziq + 3 katta yulduz | colonel shoulder boards: two thin lengthwise stripes and three large gold stars | R0 Boshliq |
| Podpolkovnik | 2 chiziq + 2 katta yulduz | lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars | R4 MTT boshlig‘i |
| Mayor | 2 chiziq + 1 katta yulduz | major shoulder boards: two thin lengthwise stripes and one large gold star | R2 YHXB, R3 matbuot |
| Kapitan | 1 chiziq + 4 kichik yulduz | captain shoulder boards: one thin lengthwise stripe and four small gold stars | R1 PPX ofitseri |
| Katta leytenant | 1 chiziq + 3 kichik yulduz | senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars | R1 profilaktika, R3 dispetcher |
| Leytenant | 1 chiziq + 2 kichik yulduz | lieutenant shoulder boards: one thin lengthwise stripe and two small gold stars | yosh ofitserlar |
| Serjant | 3 ko‘ndalang tilla tasma | sergeant shoulder boards: three narrow gold crosswise stripes, no stars | patrul xodimlari |

### 2.3. Xizmat turlari bo‘yicha forma bloklari (promptlarga avtomatik qo‘shilgan)

#### R0 — Boshliq va shtab ofitserlari (ofis formasi)

```text
POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
```

#### R1 — JXX: PPX patrul va mahalla profilaktika inspektorlari (dala/qishki forma)

```text
Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
```

#### R2 — YHXB inspektorlari

```text
Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
```

#### R3 — 102/112 navbatchilari va matbuot xizmati

```text
Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
```

#### R4 — MTT (logistika) ofitserlari

```text
Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
```

### 2.4. Ayol xodimlar

- To‘q ko‘k kitel yoki bushlat, havorang ko‘ylak, to‘q ko‘k galstuk, to‘g‘ri yubka yoki shim.
- Soch — past, tartibli tugun (bun). Qishda — to‘q ko‘k mo‘ynali telpak yoki furajka.
- Ingliz iborasi: `Uzbek female IIV officer, dark navy uniform jacket, light blue shirt, dark navy tie, straight dark navy skirt or trousers, hair in a neat low bun`.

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

### POLKOVNIK RUSTAM

```text
Create a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.
PERSON: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin.
UNIFORM: IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy kitel with gold buttons, light blue shirt, dark navy tie, colonel shoulder boards: two thin lengthwise stripes and three large gold stars.
Soft even studio light, sharp focus, true colours of the dark navy uniform, Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions.
No readable text, no letters, no logos, no watermark, no weapons.
```

### KAPITAN SHERZOD

```text
Create a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.
PERSON: KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes.
UNIFORM: IIV winter patrol uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars; lime-green reflective vest without letters; TETRA radio; chest body camera.
Soft even studio light, sharp focus, true colours of the dark navy uniform, Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions.
No readable text, no letters, no logos, no watermark, no weapons.
```

### KATTA LEYTENANT DILNOZA

```text
Create a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.
PERSON: KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression.
UNIFORM: IIV winter uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars; lime-green reflective vest without letters; folder in hand.
Soft even studio light, sharp focus, true colours of the dark navy uniform, Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions.
No readable text, no letters, no logos, no watermark, no weapons.
```

### MAYOR BOBUR

```text
Create a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.
PERSON: MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold.
UNIFORM: IIV YHXB inspector winter uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star; bright lime-green reflective vest with silver bands, no letters; black-and-white striped baton.
Soft even studio light, sharp focus, true colours of the dark navy uniform, Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions.
No readable text, no letters, no logos, no watermark, no weapons.
```

### KATTA LEYTENANT MALIKA

```text
Create a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.
PERSON: KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom.
UNIFORM: IIV indoor uniform: light blue shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars; headset with microphone.
Soft even studio light, sharp focus, true colours of the dark navy uniform, Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions.
No readable text, no letters, no logos, no watermark, no weapons.
```

### MAYOR AZIZ

```text
Create a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.
PERSON: MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven.
UNIFORM: IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy kitel, light blue shirt, dark navy tie, major shoulder boards: two thin lengthwise stripes and one large gold star.
Soft even studio light, sharp focus, true colours of the dark navy uniform, Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions.
No readable text, no letters, no logos, no watermark, no weapons.
```

### PODPOLKOVNIK ULUG‘BEK

```text
Create a photorealistic character reference sheet on a plain light grey studio background, 16:9: the same person shown three times — front view, three-quarter view and side profile, full head and upper body, plus one full-body front view.
PERSON: PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look.
UNIFORM: IIV work uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars; winter hat with gold cockade.
Soft even studio light, sharp focus, true colours of the dark navy uniform, Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions.
No readable text, no letters, no logos, no watermark, no weapons.
```

---

## 4. Boshqa idoralar, transport va Toshkent muhiti

Bu bloklar sahna matniga qarab promptlarga **avtomatik** qo‘shilgan. Qo‘lda yozganda ham ishlating.

### 4.1. Boshqa idoralar va fuqarolar

- `Rescuers of the Uzbekistan Ministry of Emergency Situations (FVV) — NOT police: dark blue rescue uniform with bright orange shoulder and sleeve panels, orange or white helmets with headlamps, silver reflective stripes, no readable text.`
- `Firefighters of FVV — NOT police: dark blue-grey turnout gear with yellow-silver reflective stripes, red helmets; red fire engine of Isuzu/KAMAZ type with white stripes and blue flashing lights, no readable text.`
- `Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text.`
- `Gas service (Hududgaz) workers — NOT police: dark blue-grey utility workwear with silver reflective stripes, white hard hats, handheld gas detectors, no logos.`
- `Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos.`
- `Sanitary-epidemiological (SES) doctor — NOT police: white lab coat over warm civilian clothes.`
- `Mahalla elder (oqsoqol): Uzbek man about 70, white short beard, traditional black-and-white embroidered doppi skullcap, long dark chapan or dark wool coat.`
- `Prosecutor: dark navy-blue prosecutor's uniform suit with shoulder boards, different cut from police, white shirt.`
- `Investigator: IIV officer in the dark navy office uniform with major shoulder boards.`
- `Civil officials: Uzbek men and women in dark civilian suits and winter coats, no uniform.`
- `Volunteers: civilians in warm winter clothes with plain lime reflective vests without letters.`

### 4.2. Transport

- `Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body.`
- `Police van: white Chevrolet Damas minivan or white Isuzu-type van with dark blue side stripes and a small blue-red light bar, no readable text.`
- `Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers.`
- `Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text.`
- `Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.`

### 4.3. Toshkent joylari

- `Tashkent metro: Soviet-era ornate station architecture — polished marble walls and floors, carved columns, decorative chandeliers and ceramic panels with national ornaments, deep escalator shafts; train cars of the old 81-717 type or new Russian-built ones in blue-white.`
- `Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City.`
- `Chorsu bazaar: large turquoise-blue ribbed dome with ornamented drum, Kukeldash madrasa silhouette nearby, closed market stalls.`
- `Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.`
- `Tashkent hospital: Soviet-era multi-storey hospital building with a gated entrance, emergency entrance canopy.`
- `Tashkent central railway station forecourt: wide modern station building with arches, large glass facade.`
- `220 kV electrical substation: steel lattice gantries, large transformers, insulators, high chain-link fence with barbed wire.`
- `Uzbek fuel station (AYoQSh/AGNKSh): canopy with dark lights, gas cylinders sign without text, long line of white Chevrolet cars.`
- `Uzbek school assembly hall: painted walls, wooden floor, rows of chairs pushed aside, mats and blankets.`
- `Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.`

---

## 5. Umumiy negativ prompt

Midjourney (`--no`), Stable Diffusion / Flux, Kling, Runway kabi negativ maydoni bor vositalarda har safar qo‘shing:

```text
moustache on police officers, beard on police officers, Russian police uniform, Cyrillic text, ПОЛИЦИЯ, POLICE lettering, American police, sheriff star badge, NYPD, European police checkered pattern, Kazakh or Turkish police uniform, Soviet militsiya grey uniform, red cap band, hammer and sickle, military camouflage, combat helmet, riot shield, rifle, pistol, holster with visible gun, blood, wrong flag, garbled text, extra fingers, deformed hands, duplicate faces, plastic skin, cartoon, anime, 3D render, CGI look, oversaturated colours, watermark, logo.
```

Gemini va ChatGPT da negativ maydon yo‘q — ular uchun taqiqlar har bir promptning oxiriga allaqachon yozilgan.

---

## 6. 15 ta tugun bo‘yicha 90 ta slot

### B01 — Birinchi zarba: Zulmat va zaxira aloqa

**Vaqt:** 17.11.2026 18:30 · **Harorat:** -4°C · **Bosqich:** 1

#### B01 · Kirish (umumiy sahna) — `b01_city_blackout`

- **Rasm fayli:** `public/media/images/slots/b01_city_blackout.jpg`
- **Video fayli:** `public/media/video/b01_city_blackout.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: High aerial view over central Tashkent at evening rush hour with the TV tower on the horizon, whole districts already black, only car headlights drawing lines along the avenues.
TIME AND LIGHT: Evening of 17.11.2026 18:30, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
LOCATION DETAILS: Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City. Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–4 s: Slow drone push forward while the remaining lit districts go dark one sector after another.
4–8 s: Headlights keep crawling.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B01 · R0 · Toshkent shahar IIBB Boshlig‘i — `b01_r0_cabinet_alert`

- **Holat (o‘yinchi savoli):** Toshkent to‘liq o‘chdi. 102 bosimda, aloqa 60%. Birinchi strategik buyruq?
- **Rasm fayli:** `public/media/images/slots/b01_r0_cabinet_alert.jpg`
- **Video fayli:** `public/media/video/b01_r0_cabinet_alert.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The police chief stands up behind a long walnut desk in a wood-panelled command office as five wall monitors turn on with blank dark screens, an aide holds out a phone.
TIME AND LIGHT: Evening of 17.11.2026 18:30, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–3 s: The chief rises and takes the phone.
3–6 s: The aide steps back.
6–8 s: Emergency lamp flickers once.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B01 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b01_r1_metro_exits`

- **Holat (o‘yinchi savoli):** 50 metro bekati va liftlarda odamlar qoldi. Tuman JXX kuchlari qayerga?
- **Rasm fayli:** `public/media/images/slots/b01_r1_metro_exits.jpg`
- **Video fayli:** `public/media/video/b01_r1_metro_exits.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Wide view of a dark Tashkent metro station exit, hundreds of passengers climb the stairs with phone lights, officers keep a clear corridor.
TIME AND LIGHT: Evening of 17.11.2026 18:30, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
LOCATION DETAILS: Tashkent metro: Soviet-era ornate station architecture — polished marble walls and floors, carved columns, decorative chandeliers and ceramic panels with national ornaments, deep escalator shafts; train cars of the old 81-717 type or new Russian-built ones in blue-white.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: Passengers walk up steadily.
4–8 s: Officers wave flashlights to guide them.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B01 · R2 · JXX YHXB boshlig‘i — `b01_r2_dark_crossroads`

- **Holat (o‘yinchi savoli):** Barcha svetoforlar o‘chdi, markaziy halqa qulflanmoqda. YPX harakati?
- **Rasm fayli:** `public/media/images/slots/b01_r2_dark_crossroads.jpg`
- **Video fayli:** `public/media/video/b01_r2_dark_crossroads.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A road police inspector directs traffic by hand in the middle of a huge dark intersection with dead traffic lights, headlights glow in fog.
TIME AND LIGHT: Evening of 17.11.2026 18:30, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: The inspector raises one arm to stop cars and sweeps the baton with the other.
4–8 s: Cars roll past slowly.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B01 · R3 · 102/112 navbatchilik, aloqa va axborot — `b01_r3_dispatch_112`

- **Holat (o‘yinchi savoli):** Uyali aloqa 60% da, 400 ta 102/112 chaqiruv. Aloqa va 1-xabar qarori?
- **Rasm fayli:** `public/media/images/slots/b01_r3_dispatch_112.jpg`
- **Video fayli:** `public/media/video/b01_r3_dispatch_112.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Emergency call hall on backup power, rows of operators in headsets answer calls, dim red emergency light, desk lanterns.
TIME AND LIGHT: Evening of 17.11.2026 18:30, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–3 s: Operators type and speak.
3–6 s: One raises a hand for help.
6–8 s: Indicator lights blink.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B01 · R4 · MTT va shtablararo aloqa — `b01_r4_generator_room`

- **Holat (o‘yinchi savoli):** IIBB, 102 markazi va 12 tuman binolari qorong‘i. Ichki ta’minot va shtab monitori?
- **Rasm fayli:** `public/media/images/slots/b01_r4_generator_room.jpg`
- **Video fayli:** `public/media/video/b01_r4_generator_room.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Basement diesel generator room of police headquarters, two logistics officers check the fuel gauge with a flashlight and a tablet.
TIME AND LIGHT: Evening of 17.11.2026 18:30, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–3 s: The generator shakes slightly.
3–6 s: One officer turns a valve.
6–8 s: Exhaust haze drifts.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B02 — Metro va liftlar tuzog‘i (O‘RQ-790 4-modda)

**Vaqt:** 17.11.2026 18:35 · **Harorat:** -4°C · **Bosqich:** 1

#### B02 · Kirish (umumiy sahna) — `b02_metro_tunnel_stop`

- **Rasm fayli:** `public/media/images/slots/b02_metro_tunnel_stop.jpg`
- **Video fayli:** `public/media/video/b02_metro_tunnel_stop.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Inside a stopped Tashkent metro train in a dark tunnel, passengers stand with phone lights, a train driver with a lantern calms them.
TIME AND LIGHT: Evening of 17.11.2026 18:35, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
LOCATION DETAILS: Tashkent metro: Soviet-era ornate station architecture — polished marble walls and floors, carved columns, decorative chandeliers and ceramic panels with national ornaments, deep escalator shafts; train cars of the old 81-717 type or new Russian-built ones in blue-white.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–3 s: Lights flicker.
3–6 s: The driver walks along the car.
6–8 s: Passengers turn their heads.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B02 · R0 · Toshkent shahar IIBB Boshlig‘i — `b02_r0_directive`

- **Holat (o‘yinchi savoli):** Metroda yuzlab yo‘lovchi, 45 ta liftda SOS. IIO va FVV hamkorlik ustuvorligi?
- **Rasm fayli:** `public/media/images/slots/b02_r0_directive.jpg`
- **Video fayli:** `public/media/video/b02_r0_directive.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Close view of the police chief at the desk with a radio in hand, rescue service liaison in blue-orange jacket beside him over a city map.
TIME AND LIGHT: Evening of 17.11.2026 18:35, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
OTHER PEOPLE AND VEHICLES: Rescuers of the Uzbekistan Ministry of Emergency Situations (FVV) — NOT police: dark blue rescue uniform with bright orange shoulder and sleeve panels, orange or white helmets with headlamps, silver reflective stripes, no readable text.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: The chief speaks short firm words into the radio.
4–8 s: The liaison points at the map.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B02 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b02_r1_lift_sos`

- **Holat (o‘yinchi savoli):** Paxtakor va Amir Temur metro chiqishlarida tirbandlik, uylardan lift SOS kelmoqda.
- **Rasm fayli:** `public/media/images/slots/b02_r1_lift_sos.jpg`
- **Video fayli:** `public/media/video/b02_r1_lift_sos.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Dark stairwell of a tall apartment block, rescuers in blue-orange gear hold open elevator doors, a neighbourhood inspector helps an elderly woman step out.
TIME AND LIGHT: Evening of 17.11.2026 18:35, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Rescuers of the Uzbekistan Ministry of Emergency Situations (FVV) — NOT police: dark blue rescue uniform with bright orange shoulder and sleeve panels, orange or white helmets with headlamps, silver reflective stripes, no readable text.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–3 s: Doors are pulled wider.
3–6 s: The woman steps out holding the inspector's arm.
6–8 s: Lantern light sways.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B02 · R2 · JXX YHXB boshlig‘i — `b02_r2_bus_bridge`

- **Holat (o‘yinchi savoli):** Metrodan chiqqan minglab yo‘lovchi yo‘lga chiqdi, FVV avtokranlari kelyapti.
- **Rasm fayli:** `public/media/images/slots/b02_r2_bus_bridge.jpg`
- **Video fayli:** `public/media/video/b02_r2_bus_bridge.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Line of city buses with lit windows boards metro passengers on a dark avenue, inspectors keep the bus lane open with cones.
TIME AND LIGHT: Evening of 17.11.2026 18:35, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers.
LOCATION DETAILS: Tashkent metro: Soviet-era ornate station architecture — polished marble walls and floors, carved columns, decorative chandeliers and ceramic panels with national ornaments, deep escalator shafts; train cars of the old 81-717 type or new Russian-built ones in blue-white. Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: Passengers board.
4–8 s: An inspector waves the first bus forward.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B02 · R3 · 102/112 navbatchilik, aloqa va axborot — `b02_r3_112_triage`

- **Holat (o‘yinchi savoli):** 112 ga 45 ta lift va 12 ta tibbiy SOS keldi. Operatorlar saralash tartibi?
- **Rasm fayli:** `public/media/images/slots/b02_r3_112_triage.jpg`
- **Video fayli:** `public/media/video/b02_r3_112_triage.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Close view of a female dispatcher in a headset sorting paper call cards into three trays by lantern light, senior officer watches.
TIME AND LIGHT: Evening of 17.11.2026 18:35, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: She places a card into the first tray and speaks.
4–8 s: The officer nods.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B02 · R4 · MTT va shtablararo aloqa — `b02_r4_torches`

- **Holat (o‘yinchi savoli):** IIO piyoda guruhlarida chiroq va ratsiya quvvati kamaymoqda; FVV ko‘mak so‘radi.
- **Rasm fayli:** `public/media/images/slots/b02_r4_torches.jpg`
- **Video fayli:** `public/media/video/b02_r4_torches.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Police storeroom by lantern light, logistics officers hand out flashlights and radio batteries to a queue of patrol officers.
TIME AND LIGHT: Evening of 17.11.2026 18:35, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: Items pass hand to hand.
4–8 s: A flashlight is switched on and checked.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B03 — Birinchi 30 daqiqa va «Yolg‘on va’da» sinovi

**Vaqt:** 17.11.2026 18:40 · **Harorat:** -5°C · **Bosqich:** 1

#### B03 · Kirish (umumiy sahna) — `b03_hq_briefing`

- **Rasm fayli:** `public/media/images/slots/b03_hq_briefing.jpg`
- **Video fayli:** `public/media/video/b03_hq_briefing.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Crisis headquarters on emergency power, senior officers around a long table with a large paper city map, lanterns and radios.
TIME AND LIGHT: Evening of 17.11.2026 18:40, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–3 s: Officers lean in.
3–6 s: One moves a marker on the map.
6–8 s: The chief points.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B03 · R0 · Toshkent shahar IIBB Boshlig‘i — `b03_r0_5orders`

- **Holat (o‘yinchi savoli):** 30 daqiqa to‘ldi. 5 ta tezkor topshiriq ijrosi va rasmiy axborot chegarasi?
- **Rasm fayli:** `public/media/images/slots/b03_r0_5orders.jpg`
- **Video fayli:** `public/media/video/b03_r0_5orders.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief counts points on his fingers while four service heads write notes at the table.
TIME AND LIGHT: Evening of 17.11.2026 18:40, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: He lifts a second and third finger.
4–8 s: Pens move quickly.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B03 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b03_r1_critical_objects`

- **Holat (o‘yinchi savoli):** Qorong‘ilik tushdi. Eng avvalo qaysi obyektlar qo‘riqlovga olinadi?
- **Rasm fayli:** `public/media/images/slots/b03_r1_critical_objects.jpg`
- **Video fayli:** `public/media/video/b03_r1_critical_objects.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Two patrol officers and a patrol car guard the gate of an electrical substation at night, transformers behind a fence.
TIME AND LIGHT: Evening of 17.11.2026 18:40, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body.
LOCATION DETAILS: 220 kV electrical substation: steel lattice gantries, large transformers, insulators, high chain-link fence with barbed wire.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: A flashlight beam sweeps along the fence.
4–8 s: Breath vapour rises.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B03 · R2 · JXX YHXB boshlig‘i — `b03_r2_airport_station`

- **Holat (o‘yinchi savoli):** Toshkent aeroporti va Shimoliy/Janubiy vokzallarda yo‘lovchilar to‘plandi.
- **Rasm fayli:** `public/media/images/slots/b03_r2_airport_station.jpg`
- **Video fayli:** `public/media/video/b03_r2_airport_station.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Night forecourt of Tashkent railway station, travellers with suitcases, an inspector separates a bus lane and an ambulance lane with cones.
TIME AND LIGHT: Evening of 17.11.2026 18:40, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Tashkent central railway station forecourt: wide modern station building with arches, large glass facade.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–3 s: The ambulance passes.
3–6 s: The inspector holds back cars.
6–8 s: People walk.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B03 · R3 · 102/112 navbatchilik, aloqa va axborot — `b03_r3_first_bulletin`

- **Holat (o‘yinchi savoli):** 1-rasmiy murojaat matni tayyorlanmoqda. Tiklanish vaqti haqida nima deyiladi?
- **Rasm fayli:** `public/media/images/slots/b03_r3_first_bulletin.jpg`
- **Video fayli:** `public/media/video/b03_r3_first_bulletin.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A press officer reads a statement into a microphone in a small radio studio by lantern light, colleague holds the paper sheet.
TIME AND LIGHT: Evening of 17.11.2026 18:40, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: The officer reads calmly.
4–8 s: The sheet is turned over.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B03 · R4 · MTT va shtablararo aloqa — `b03_r4_water_audit`

- **Holat (o‘yinchi savoli):** Qodiriya va Bo‘zsuv nasoslari to‘xtadi. Shtabdan suv va shifoxona auditi?
- **Rasm fayli:** `public/media/images/slots/b03_r4_water_audit.jpg`
- **Video fayli:** `public/media/video/b03_r4_water_audit.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Dark water pumping hall, a logistics officer and a water engineer inspect stopped pumps and an analog pressure gauge at zero.
TIME AND LIGHT: Evening of 17.11.2026 18:40, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–3 s: The engineer taps the gauge.
3–6 s: The officer writes.
6–8 s: Flashlight moves.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B04 — Markaziy chorrahalar kollapsi (PQ-314 yagona vakolat)

**Vaqt:** 17.11.2026 18:45 · **Harorat:** -5°C · **Bosqich:** 2

#### B04 · Kirish (umumiy sahna) — `b04_central_gridlock`

- **Rasm fayli:** `public/media/images/slots/b04_central_gridlock.jpg`
- **Video fayli:** `public/media/video/b04_central_gridlock.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: High view of a fully locked central intersection in Tashkent at night, cars bumper to bumper in every direction, dead traffic lights.
TIME AND LIGHT: Evening of 17.11.2026 18:45, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
OTHER PEOPLE AND VEHICLES: Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City. Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–3 s: Brake lights pulse.
3–6 s: Nothing moves.
6–8 s: Slow drone drift.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B04 · R0 · Toshkent shahar IIBB Boshlig‘i — `b04_r0_pq314`

- **Holat (o‘yinchi savoli):** Buyuk Ipak Yo‘li va Amir Temur shoh ko‘chalari qulflandi, YPX yetmayapti. PQ-314 qarori?
- **Rasm fayli:** `public/media/images/slots/b04_r0_pq314.jpg`
- **Video fayli:** `public/media/video/b04_r0_pq314.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief signs an order on the desk while a patrol commander and a road police commander stand side by side ready.
TIME AND LIGHT: Evening of 17.11.2026 18:45, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: He signs and hands the paper over.
4–8 s: Both commanders salute and turn.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B04 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b04_r1_ppx_assist`

- **Holat (o‘yinchi savoli):** R2 markaziy chorrahalarda tirbandlikni yechish uchun PPX ko‘magini so‘ramoqda.
- **Rasm fayli:** `public/media/images/slots/b04_r1_ppx_assist.jpg`
- **Video fayli:** `public/media/video/b04_r1_ppx_assist.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Patrol officers putting on reflective vests jump out of a van beside a jammed crossroads and spread between the cars.
TIME AND LIGHT: Evening of 17.11.2026 18:45, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Police van: white Chevrolet Damas minivan or white Isuzu-type van with dark blue side stripes and a small blue-red light bar, no readable text. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–8 s: Officers run to positions and start waving flashlights.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B04 · R2 · JXX YHXB boshlig‘i — `b04_r2_green_wave`

- **Holat (o‘yinchi savoli):** RSHTYoIM va 4-son klinika yo‘nalishida tirbandlik 3 km ga cho‘zildi.
- **Rasm fayli:** `public/media/images/slots/b04_r2_green_wave.jpg`
- **Video fayli:** `public/media/video/b04_r2_green_wave.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A cleared lane through jammed cars on a wide avenue at night leading to a hospital building, inspectors spaced along it.
TIME AND LIGHT: Evening of 17.11.2026 18:45, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Tashkent hospital: Soviet-era multi-storey hospital building with a gated entrance, emergency entrance canopy. Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–8 s: An ambulance with blue lights speeds through the cleared lane.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B04 · R3 · 102/112 navbatchilik, aloqa va axborot — `b04_r3_traffic_broadcast`

- **Holat (o‘yinchi savoli):** Haydovchilar tirbandlikda qolib, 102 ga tinimsiz qo‘ng‘iroq qilmoqda.
- **Rasm fayli:** `public/media/images/slots/b04_r3_traffic_broadcast.jpg`
- **Video fayli:** `public/media/video/b04_r3_traffic_broadcast.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Patrol car with a roof loudspeaker stops beside jammed cars, an officer speaks into the microphone, drivers listen with windows down.
TIME AND LIGHT: Evening of 17.11.2026 18:45, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
OTHER PEOPLE AND VEHICLES: Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–3 s: The officer speaks.
3–6 s: Drivers nod.
6–8 s: One car starts turning aside.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B04 · R4 · MTT va shtablararo aloqa — `b04_r4_route_list`

- **Holat (o‘yinchi savoli):** SSV va FVV shoshilinch texnikalari harakatlanmoqda; YPX naryadlariga nur qaytaruvchi jilet kerak.
- **Rasm fayli:** `public/media/images/slots/b04_r4_route_list.jpg`
- **Video fayli:** `public/media/video/b04_r4_route_list.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Logistics officer passes a route sheet and a stack of reflective vests to a road police inspector at an open van.
TIME AND LIGHT: Evening of 17.11.2026 18:45, Tashkent, the first hour of a city-wide blackout, -5°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Police van: white Chevrolet Damas minivan or white Isuzu-type van with dark blue side stripes and a small blue-red light bar, no readable text.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: The sheet is checked with a flashlight.
4–8 s: Vests are handed over.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B05 — Hayotiy arteriya: RSHTYoIM dizel taymeri va Yashil yo‘lak

**Vaqt:** 17.11.2026 19:00 · **Harorat:** -6°C · **Bosqich:** 2

#### B05 · Kirish (umumiy sahna) — `b05_rshtyoim_icu_flicker`

- **Rasm fayli:** `public/media/images/slots/b05_rshtyoim_icu_flicker.jpg`
- **Video fayli:** `public/media/video/b05_rshtyoim_icu_flicker.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Hospital intensive care ward on weak generator power, lamps dim, nurses check ventilators and bend over covered patients.
TIME AND LIGHT: Evening of 17.11.2026 19:00, Tashkent, the first hour of a city-wide blackout, -6°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text.
LOCATION DETAILS: Tashkent hospital: Soviet-era multi-storey hospital building with a gated entrance, emergency entrance canopy.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–3 s: Lamps flicker.
3–6 s: A nurse looks up at the lamp.
6–8 s: A doctor turns a portable light on.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B05 · R0 · Toshkent shahar IIBB Boshlig‘i — `b05_r0_hospital_call`

- **Holat (o‘yinchi savoli):** Chilonzor RSHTYoIM va 4-klinikada dizel tugamoqda. Shtab taklifi va IIO ustuvorligi?
- **Rasm fayli:** `public/media/images/slots/b05_r0_hospital_call.jpg`
- **Video fayli:** `public/media/video/b05_r0_hospital_call.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief on a desk phone with a worried hospital director on the line, aide marks two hospitals on a map.
TIME AND LIGHT: Evening of 17.11.2026 19:00, Tashkent, the first hour of a city-wide blackout, -6°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
LOCATION DETAILS: Tashkent hospital: Soviet-era multi-storey hospital building with a gated entrance, emergency entrance canopy.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–2 s: He listens.
2–4 s: Frowns.
4–6 s: Points to the map.
6–8 s: The aide draws a line.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B05 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b05_r1_hospital_gate`

- **Holat (o‘yinchi savoli):** RSHTYoIM darvozasi oldida qarindoshlar to‘planmoqda, dizel sisternasi kelyapti.
- **Rasm fayli:** `public/media/images/slots/b05_r1_hospital_gate.jpg`
- **Video fayli:** `public/media/video/b05_r1_hospital_gate.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Hospital gate at night, officers keep the gate open for an ambulance and a fuel tanker, relatives stand aside calmly.
TIME AND LIGHT: Evening of 17.11.2026 19:00, Tashkent, the first hour of a city-wide blackout, -6°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text.
LOCATION DETAILS: Tashkent hospital: Soviet-era multi-storey hospital building with a gated entrance, emergency entrance canopy.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: The tanker rolls in slowly.
4–8 s: An officer signals it forward.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B05 · R2 · JXX YHXB boshlig‘i — `b05_r2_escort_siren`

- **Holat (o‘yinchi savoli):** SSV dizel sisternasi va 3 ta 103 tez yordam Bunyodkor chorrahasida tiqildi.
- **Rasm fayli:** `public/media/images/slots/b05_r2_escort_siren.jpg`
- **Video fayli:** `public/media/video/b05_r2_escort_siren.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Two road police cars with flashing lights lead a diesel tanker and an ambulance along a dark avenue.
TIME AND LIGHT: Evening of 17.11.2026 19:00, Tashkent, the first hour of a city-wide blackout, -6°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body. Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: The convoy drives forward.
4–8 s: Lights flash on wet asphalt.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B05 · R3 · 102/112 navbatchilik, aloqa va axborot — `b05_r3_rumor_alert`

- **Holat (o‘yinchi savoli):** «Shifoxonalarda reanimatsiya o‘chdi» degan ovoza 112 ni to‘ldirdi. Raddiya?
- **Rasm fayli:** `public/media/images/slots/b05_r3_rumor_alert.jpg`
- **Video fayli:** `public/media/video/b05_r3_rumor_alert.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Dispatcher shows a senior officer a phone with a blurred video, other operators on calls behind.
TIME AND LIGHT: Evening of 17.11.2026 19:00, Tashkent, the first hour of a city-wide blackout, -6°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: She raises the phone.
4–8 s: The officer lifts a radio to check the fact.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B05 · R4 · MTT va shtablararo aloqa — `b05_r4_scada_diesel`

- **Holat (o‘yinchi savoli):** Monitor (Read-Only): RSHTYoIM dizeli kritik, YPX patrul yonilg‘isi 55%. Qonuniy amal?
- **Rasm fayli:** `public/media/images/slots/b05_r4_scada_diesel.jpg`
- **Video fayli:** `public/media/video/b05_r4_scada_diesel.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Monitoring desk in a dark room, logistics officer watches abstract glowing gauge shapes dropping on blank-text screens, holds a phone.
TIME AND LIGHT: Evening of 17.11.2026 19:00, Tashkent, the first hour of a city-wide blackout, -6°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: A red gauge bar falls.
4–8 s: The officer picks up the phone.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B06 — 12 tuman xavf xaritasi va Gaz-yong‘in ogohlantirishi

**Vaqt:** 17.11.2026 19:15 · **Harorat:** -7°C · **Bosqich:** 2

#### B06 · Kirish (umumiy sahna) — `b06_gas_fire_alert`

- **Rasm fayli:** `public/media/images/slots/b06_gas_fire_alert.jpg`
- **Video fayli:** `public/media/video/b06_gas_fire_alert.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Small kitchen fire behind a window of an apartment block at night, smoke, residents outside look up, fire engine arrives.
TIME AND LIGHT: Evening of 17.11.2026 19:15, Tashkent, the first hour of a city-wide blackout, -7°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
OTHER PEOPLE AND VEHICLES: Firefighters of FVV — NOT police: dark blue-grey turnout gear with yellow-silver reflective stripes, red helmets; red fire engine of Isuzu/KAMAZ type with white stripes and blue flashing lights, no readable text.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–3 s: Flame flickers behind glass.
3–6 s: Smoke rises.
6–8 s: Fire engine lights sweep.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B06 · R0 · Toshkent shahar IIBB Boshlig‘i — `b06_r0_risk_map`

- **Holat (o‘yinchi savoli):** Gaz bosimi 40% ga tushdi, Olmazor va Chilonzorda qo‘lbola isitgichdan 2 yong‘in. Shtab qarori?
- **Rasm fayli:** `public/media/images/slots/b06_r0_risk_map.jpg`
- **Video fayli:** `public/media/video/b06_r0_risk_map.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief and officers place red, orange and yellow paper markers on a printed map of twelve city districts.
TIME AND LIGHT: Evening of 17.11.2026 19:15, Tashkent, the first hour of a city-wide blackout, -7°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: Hands place markers.
4–8 s: The chief nods.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B06 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b06_r1_cordon_fire`

- **Holat (o‘yinchi savoli):** Olmazor va Chilonzordagi yong‘in joyiga olomon yig‘ilmoqda, FVV o‘t o‘chiruvchilari kelyapti.
- **Rasm fayli:** `public/media/images/slots/b06_r1_cordon_fire.jpg`
- **Video fayli:** `public/media/video/b06_r1_cordon_fire.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Officers hold a safety cordon with tape in front of a burning apartment block and move residents back, firefighters with hoses.
TIME AND LIGHT: Evening of 17.11.2026 19:15, Tashkent, the first hour of a city-wide blackout, -7°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Firefighters of FVV — NOT police: dark blue-grey turnout gear with yellow-silver reflective stripes, red helmets; red fire engine of Isuzu/KAMAZ type with white stripes and blue flashing lights, no readable text.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–3 s: Residents step back.
3–6 s: Hose water arcs.
6–8 s: Officers spread arms.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B06 · R2 · JXX YHXB boshlig‘i — `b06_r2_gas_queues`

- **Holat (o‘yinchi savoli):** AYoQSh va metan (AGNKSh) shoxobchalarida kilometrlik navbat yo‘lni to‘sdi.
- **Rasm fayli:** `public/media/images/slots/b06_r2_gas_queues.jpg`
- **Video fayli:** `public/media/video/b06_r2_gas_queues.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Kilometre-long queue at a dark fuel station, an inspector lines cars along the curb so a fire engine can pass.
TIME AND LIGHT: Evening of 17.11.2026 19:15, Tashkent, the first hour of a city-wide blackout, -7°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Firefighters of FVV — NOT police: dark blue-grey turnout gear with yellow-silver reflective stripes, red helmets; red fire engine of Isuzu/KAMAZ type with white stripes and blue flashing lights, no readable text. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Uzbek fuel station (AYoQSh/AGNKSh): canopy with dark lights, gas cylinders sign without text, long line of white Chevrolet cars.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: Cars edge to the curb.
4–8 s: The fire engine passes.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B06 · R3 · 102/112 navbatchilik, aloqa va axborot — `b06_r3_gas_warning`

- **Holat (o‘yinchi savoli):** Sovuq tushishi bilan aholi gaz plitalari va qo‘lbola pechlarni yoqmoqda.
- **Rasm fayli:** `public/media/images/slots/b06_r3_gas_warning.jpg`
- **Video fayli:** `public/media/video/b06_r3_gas_warning.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A police car with a loudspeaker drives slowly between dark apartment blocks, residents listen from balconies.
TIME AND LIGHT: Evening of 17.11.2026 19:15, Tashkent, the first hour of a city-wide blackout, -7°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
OTHER PEOPLE AND VEHICLES: Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: The car rolls slowly.
4–8 s: People lean from balconies with lanterns.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B06 · R4 · MTT va shtablararo aloqa — `b06_r4_fuel_balance`

- **Holat (o‘yinchi savoli):** IIO patrul mashinalari yonilg‘isi kamaymoqda; Hududgaz avariya brigadalari yo‘lga chiqdi.
- **Rasm fayli:** `public/media/images/slots/b06_r4_fuel_balance.jpg`
- **Video fayli:** `public/media/video/b06_r4_fuel_balance.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Police motor pool at night, logistics officer fills a patrol car from a fuel drum and marks a list.
TIME AND LIGHT: Evening of 17.11.2026 19:15, Tashkent, the first hour of a city-wide blackout, -7°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body. Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: Fuel nozzle is inserted.
4–8 s: The officer ticks the list.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B07 — Suv inqirozi va 24 ta yordam punkti

**Vaqt:** 17.11.2026 19:30 · **Harorat:** -8°C · **Bosqich:** 3

#### B07 · Kirish (umumiy sahna) — `b07_water_queues`

- **Rasm fayli:** `public/media/images/slots/b07_water_queues.jpg`
- **Video fayli:** `public/media/video/b07_water_queues.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Long calm queue of residents with canisters at a water tanker between dark apartment blocks.
TIME AND LIGHT: Deep night of 17.11.2026 19:30, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
OTHER PEOPLE AND VEHICLES: Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–4 s: Water pours into canisters.
4–8 s: The queue steps forward.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B07 · R0 · Toshkent shahar IIBB Boshlig‘i — `b07_r0_24points`

- **Holat (o‘yinchi savoli):** Qodiriya va Bo‘zsuv nasoslari to‘xtadi, ko‘p qavatli uylarda suv yo‘q. 24 yordam punkti rejasi?
- **Rasm fayli:** `public/media/images/slots/b07_r0_24points.jpg`
- **Video fayli:** `public/media/video/b07_r0_24points.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief with a city official and a mahalla elder in a traditional doppi cap choose aid points on a map by lantern light.
TIME AND LIGHT: Deep night of 17.11.2026 19:30, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
OTHER PEOPLE AND VEHICLES: Mahalla elder (oqsoqol): Uzbek man about 70, white short beard, traditional black-and-white embroidered doppi skullcap, long dark chapan or dark wool coat. Civil officials: Uzbek men and women in dark civilian suits and winter coats, no uniform.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: The elder points to a block.
4–8 s: The official writes.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B07 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b07_r1_water_queue_order`

- **Holat (o‘yinchi savoli):** Suv sisternalari va yirik do‘konlar oldida yuzlab odamlar navbatda tortishmoqda.
- **Rasm fayli:** `public/media/images/slots/b07_r1_water_queue_order.jpg`
- **Video fayli:** `public/media/video/b07_r1_water_queue_order.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Officers arrange a separate line for elderly people and mothers with children at a water point.
TIME AND LIGHT: Deep night of 17.11.2026 19:30, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–8 s: An officer carries a full canister for an elderly man.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B07 · R2 · JXX YHXB boshlig‘i — `b07_r2_water_convoy`

- **Holat (o‘yinchi savoli):** Suv tashuvchi sisternalar va non/oziq-ovqat yuk mashinalari tumanlarga kirmoqda.
- **Rasm fayli:** `public/media/images/slots/b07_r2_water_convoy.jpg`
- **Video fayli:** `public/media/video/b07_r2_water_convoy.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Three water tankers enter a narrow residential street, an inspector guides them past parked cars.
TIME AND LIGHT: Deep night of 17.11.2026 19:30, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–8 s: The first tanker turns slowly following hand signals.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B07 · R3 · 102/112 navbatchilik, aloqa va axborot — `b07_r3_leaflets`

- **Holat (o‘yinchi savoli):** Aholi suv va yordam punktlari qayerda ekanini bilmay 102 ni band qilmoqda.
- **Rasm fayli:** `public/media/images/slots/b07_r3_leaflets.jpg`
- **Video fayli:** `public/media/video/b07_r3_leaflets.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Officers and volunteers hand out printed leaflets at an apartment entrance, one sheet taped on the door.
TIME AND LIGHT: Deep night of 17.11.2026 19:30, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
OTHER PEOPLE AND VEHICLES: Volunteers: civilians in warm winter clothes with plain lime reflective vests without letters.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: Leaflets are handed out.
4–8 s: A woman reads by phone light.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B07 · R4 · MTT va shtablararo aloqa — `b07_r4_water_allocation`

- **Holat (o‘yinchi savoli):** Shtab monitori: Suv ta’minotida 18 ta suv sisternasi tayyor. Qaysi tumanlarga talabnoma?
- **Rasm fayli:** `public/media/images/slots/b07_r4_water_allocation.jpg`
- **Video fayli:** `public/media/video/b07_r4_water_allocation.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Logistics officer and a water company manager in a yard with rows of water tankers, checking a list on a tablet.
TIME AND LIGHT: Deep night of 17.11.2026 19:30, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: Engines start.
4–8 s: Headlights turn on one by one.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B08 — Aloqa 28% va Telegram Dipfeyk hujumi

**Vaqt:** 17.11.2026 21:00 · **Harorat:** -9°C · **Bosqich:** 3

#### B08 · Kirish (umumiy sahna) — `b08_deepfake_rumor`

- **Rasm fayli:** `public/media/images/slots/b08_deepfake_rumor.jpg`
- **Video fayli:** `public/media/video/b08_deepfake_rumor.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Frightened residents in a dark yard gather around glowing phones, worried faces lit by screens.
TIME AND LIGHT: Deep night of 17.11.2026 21:00, Tashkent in total blackout, -9°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–3 s: Phones pass around.
3–6 s: People whisper.
6–8 s: One covers her mouth.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B08 · R0 · Toshkent shahar IIBB Boshlig‘i — `b08_r0_info_stance`

- **Holat (o‘yinchi savoli):** «Chiroq 5 kun bo‘lmaydi, suv zaharlangan» degan dipfeyk tarqaldi. Ba’zilar internetni butunlay o‘chirishni taklif qilmoqda.
- **Rasm fayli:** `public/media/images/slots/b08_r0_info_stance.jpg`
- **Video fayli:** `public/media/video/b08_r0_info_stance.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief firmly shakes his head refusing a paper offered by an adviser, sanitary doctor in white coat waits with a folder.
TIME AND LIGHT: Deep night of 17.11.2026 21:00, Tashkent in total blackout, -9°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Sanitary-epidemiological (SES) doctor — NOT police: white lab coat over warm civilian clothes. Civil officials: Uzbek men and women in dark civilian suits and winter coats, no uniform.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–8 s: He pushes the paper back and turns to the doctor.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B08 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b08_r1_chorsu_patrol`

- **Holat (o‘yinchi savoli):** Vahima ortidan Chorsu, Aviasozlar bozorlari, dorixona va bankomatlar oldida olomon to‘plandi.
- **Rasm fayli:** `public/media/images/slots/b08_r1_chorsu_patrol.jpg`
- **Video fayli:** `public/media/video/b08_r1_chorsu_patrol.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Patrol officers with flashlights near the great blue dome of Chorsu bazaar and a pharmacy, a small drone above.
TIME AND LIGHT: Deep night of 17.11.2026 21:00, Tashkent in total blackout, -9°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
LOCATION DETAILS: Chorsu bazaar: large turquoise-blue ribbed dome with ornamented drum, Kukeldash madrasa silhouette nearby, closed market stalls.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: Flashlights sweep.
4–8 s: The drone hovers and moves sideways.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B08 · R2 · JXX YHXB boshlig‘i — `b08_r2_city_exits`

- **Holat (o‘yinchi savoli):** Mish-mish sababli minglab mashina «Erkin» va «Bektemir» postlari orqali shahardan chiqishga yopirildi.
- **Rasm fayli:** `public/media/images/slots/b08_r2_city_exits.jpg`
- **Video fayli:** `public/media/video/b08_r2_city_exits.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Road checkpoint at the edge of the city, streams of cars leaving, inspectors separate lanes with cones and keep one lane free.
TIME AND LIGHT: Deep night of 17.11.2026 21:00, Tashkent in total blackout, -9°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: Cars advance in order.
4–8 s: An ambulance passes in the free lane.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B08 · R3 · 102/112 navbatchilik, aloqa va axborot — `b08_r3_debunk_radio`

- **Holat (o‘yinchi savoli):** Soxta video bo‘yicha 112 ga tinimsiz qo‘ng‘iroqlar kelmoqda. Anti-feyk harakati?
- **Rasm fayli:** `public/media/images/slots/b08_r3_debunk_radio.jpg`
- **Video fayli:** `public/media/video/b08_r3_debunk_radio.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A press officer speaks into a studio microphone next to a sanitary doctor holding a glass of clear water.
TIME AND LIGHT: Deep night of 17.11.2026 21:00, Tashkent in total blackout, -9°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Sanitary-epidemiological (SES) doctor — NOT police: white lab coat over warm civilian clothes.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: The doctor lifts the glass.
4–8 s: The officer speaks calmly.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B08 · R4 · MTT va shtablararo aloqa — `b08_r4_ses_check`

- **Holat (o‘yinchi savoli):** R3 suv sifati bo‘yicha SES rasmiy xulosasini so‘ramoqda; TETRA batareyalari 45% da.
- **Rasm fayli:** `public/media/images/slots/b08_r4_ses_check.jpg`
- **Video fayli:** `public/media/video/b08_r4_ses_check.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Small laboratory by lamp light, a sanitary doctor tests a water sample, logistics officer waits with a sealed folder and radio batteries.
TIME AND LIGHT: Deep night of 17.11.2026 21:00, Tashkent in total blackout, -9°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Sanitary-epidemiological (SES) doctor — NOT police: white lab coat over warm civilian clothes.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–3 s: A drop falls into a tube.
3–6 s: The liquid stays clear.
6–8 s: The doctor nods.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B09 — Tungi -10°C sovuq va Zaif qatlamlar sinovi (PQ-314)

**Vaqt:** 17.11.2026 22:45 · **Harorat:** -10°C · **Bosqich:** 3

#### B09 · Kirish (umumiy sahna) — `b09_night_frost_bonfire`

- **Rasm fayli:** `public/media/images/slots/b09_night_frost_bonfire.jpg`
- **Video fayli:** `public/media/video/b09_night_frost_bonfire.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Night in a freezing dark Tashkent apartment without heating, an elderly woman wrapped in two wool blankets sits on a sofa by candle light with frost on the window, a female mahalla prevention inspector kneels beside her holding a thermos and a flashlight while a neighbour stands in the doorway.
TIME AND LIGHT: Freezing night or first grey dawn of 17.11.2026 22:45, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–3 s: Candle flame trembles.
3–6 s: Breath vapour rises.
6–8 s: The inspector pours hot tea into a cup and puts it into the old woman's hands.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B09 · R0 · Toshkent shahar IIBB Boshlig‘i — `b09_r0_vulnerable`

- **Holat (o‘yinchi savoli):** Harorat -10°C. Qorasuv-6 da aholi hovlida gulxan yoqmoqda; 60+ yolg‘iz keksadan 112 murojaati.
- **Rasm fayli:** `public/media/images/slots/b09_r0_vulnerable.jpg`
- **Video fayli:** `public/media/video/b09_r0_vulnerable.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief reads a list of names of lonely elderly people with a social worker and an inspector at the desk.
TIME AND LIGHT: Freezing night or first grey dawn of 17.11.2026 22:45, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
OTHER PEOPLE AND VEHICLES: Civil officials: Uzbek men and women in dark civilian suits and winter coats, no uniform.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: He marks names.
4–8 s: Passes the list to the inspector.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B09 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b09_r1_mahalla_aid`

- **Holat (o‘yinchi savoli):** Qorasuv-6 va Yunusobod hovlilarida gulxanlar; yolg‘iz keksalar uylarda sovqotmoqda.
- **Rasm fayli:** `public/media/images/slots/b09_r1_mahalla_aid.jpg`
- **Video fayli:** `public/media/video/b09_r1_mahalla_aid.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A neighbourhood inspector wraps an elderly woman in a blanket and helps her into a warm patrol car.
TIME AND LIGHT: Freezing night or first grey dawn of 17.11.2026 22:45, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–3 s: The blanket is adjusted.
3–6 s: The car door opens.
6–8 s: Warm light inside.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B09 · R2 · JXX YHXB boshlig‘i — `b09_r2_warm_shuttle`

- **Holat (o‘yinchi savoli):** Maktab va mahalla isinish punktlariga zaxira avtobuslar qatnovini ulash kerak.
- **Rasm fayli:** `public/media/images/slots/b09_r2_warm_shuttle.jpg`
- **Video fayli:** `public/media/video/b09_r2_warm_shuttle.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: City bus with warm lit windows on an icy street, an inspector helps families board.
TIME AND LIGHT: Freezing night or first grey dawn of 17.11.2026 22:45, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–3 s: People board.
3–6 s: The door closes.
6–8 s: The bus moves off slowly.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B09 · R3 · 102/112 navbatchilik, aloqa va axborot — `b09_r3_112_elderly`

- **Holat (o‘yinchi savoli):** 112 ga 60+ nafar yolg‘iz keksa va yosh bolali oiladan sovuq bo‘yicha turar joy chaqiruvi keldi.
- **Rasm fayli:** `public/media/images/slots/b09_r3_112_elderly.jpg`
- **Video fayli:** `public/media/video/b09_r3_112_elderly.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Close view of a kind female dispatcher speaking softly into a headset and writing an address, wall clock blurred behind.
TIME AND LIGHT: Freezing night or first grey dawn of 17.11.2026 22:45, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–3 s: She nods.
3–6 s: Writes.
6–8 s: Waves to a colleague.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B09 · R4 · MTT va shtablararo aloqa — `b09_r4_heating_shelters`

- **Holat (o‘yinchi savoli):** Shtab monitori: Maktablardagi 24 ta isinish punktida generator va issiq choy yetishmayapti.
- **Rasm fayli:** `public/media/images/slots/b09_r4_heating_shelters.jpg`
- **Video fayli:** `public/media/video/b09_r4_heating_shelters.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: School hall as a heating point, heaters and lamps, elderly people with blankets, logistics officer brings a generator and tea urn.
TIME AND LIGHT: Freezing night or first grey dawn of 17.11.2026 22:45, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
LOCATION DETAILS: Uzbek school assembly hall: painted walls, wooden floor, rows of chairs pushed aside, mats and blankets.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–3 s: Tea is poured.
3–6 s: Steam rises.
6–8 s: A heater glows.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B10 — 1-Huquqiy tuzoq: Yunusobod HET noroziligi va O‘RQ-737

**Vaqt:** 18.11.2026 02:15 · **Harorat:** -10°C · **Bosqich:** 4

#### B10 · Kirish (umumiy sahna) — `b10_yunusobod_crowd_night`

- **Rasm fayli:** `public/media/images/slots/b10_yunusobod_crowd_night.jpg`
- **Video fayli:** `public/media/video/b10_yunusobod_crowd_night.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: About three hundred cold frustrated but peaceful residents in front of a power company office at night.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 02:15, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
OTHER PEOPLE AND VEHICLES: Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–3 s: The crowd shifts.
3–6 s: Breath vapour rises.
6–8 s: Phone lights move.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B10 · R0 · Toshkent shahar IIBB Boshlig‘i — `b10_r0_legal_pressure`

- **Holat (o‘yinchi savoli):** Yunusobod HET oldida sovuqdan norozi olomon. «Tungi komendantlik soati» taklifi tushdi!
- **Rasm fayli:** `public/media/images/slots/b10_r0_legal_pressure.jpg`
- **Video fayli:** `public/media/video/b10_r0_legal_pressure.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Nervous adviser puts an unsigned order on the chief's desk, the chief calmly covers it with his palm and shakes his head, law book open.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 02:15, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
OTHER PEOPLE AND VEHICLES: Civil officials: Uzbek men and women in dark civilian suits and winter coats, no uniform.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: The palm comes down on the paper.
4–8 s: He turns the law book to the adviser.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B10 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b10_r1_dialogue_line`

- **Holat (o‘yinchi savoli):** Olomon ichida 5–6 nafar ig‘vogar darvozani buzishga undamoqda. Taktik amal?
- **Rasm fayli:** `public/media/images/slots/b10_r1_dialogue_line.jpg`
- **Video fayli:** `public/media/video/b10_r1_dialogue_line.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Officers in service caps without shields talk face to face with residents, a body camera visible on a chest, one notes requests.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 02:15, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: An officer listens and writes.
4–8 s: A resident explains with hands.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B10 · R2 · JXX YHXB boshlig‘i — `b10_r2_bypass_lane`

- **Holat (o‘yinchi savoli):** Yig‘in yo‘lning qatnov qismiga chiqdi, issiq avtobus va 103 kelmoqda.
- **Rasm fayli:** `public/media/images/slots/b10_r2_bypass_lane.jpg`
- **Video fayli:** `public/media/video/b10_r2_bypass_lane.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Inspectors redirect traffic around a street gathering and keep a lane for a warm bus and an ambulance.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 02:15, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Medical staff (Tez yordam 103 and hospital) — NOT police: light blue or white medical scrubs and white coats, surgical caps; ambulance is a white van (Ford Transit / Mercedes Sprinter type) with red stripes and blue roof lights, no readable text. Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: Cars turn aside.
4–8 s: The warm bus arrives.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B10 · R3 · 102/112 navbatchilik, aloqa va axborot — `b10_r3_megaphone`

- **Holat (o‘yinchi savoli):** Aholi «hech kim eshitmayapti» deb baqirmoqda. Joyidagi axborot chorasi?
- **Rasm fayli:** `public/media/images/slots/b10_r3_megaphone.jpg`
- **Video fayli:** `public/media/video/b10_r3_megaphone.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: An officer with a megaphone and a civilian power company manager speak from bus steps, people listen.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 02:15, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
OTHER PEOPLE AND VEHICLES: Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos. Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–3 s: He speaks.
3–6 s: The crowd quiets.
6–8 s: Some people nod.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B10 · R4 · MTT va shtablararo aloqa — `b10_r4_warm_bus`

- **Holat (o‘yinchi savoli):** -10°C sovuq. Xodimlar 8 soatdan beri postda, aholi esa HET vakilini talab qilmoqda.
- **Rasm fayli:** `public/media/images/slots/b10_r4_warm_bus.jpg`
- **Video fayli:** `public/media/video/b10_r4_warm_bus.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Warm buses beside the gathering, logistics officers pour hot tea for residents and for officers.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 02:15, Tashkent still without electricity, -10°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: Steam rises.
4–8 s: Cups are handed over.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B11 — 18 soatlik charchoq va Tungi marodyorlik

**Vaqt:** 18.11.2026 08:30 · **Harorat:** -9°C · **Bosqich:** 4

#### B11 · Kirish (umumiy sahna) — `b11_looting_dron`

- **Rasm fayli:** `public/media/images/slots/b11_looting_dron.jpg`
- **Video fayli:** `public/media/video/b11_looting_dron.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Aerial thermal-camera style grey image of a dark street, two bright figures near a broken shop shutter.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 08:30, Tashkent still without electricity, -9°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–4 s: The drone orbits slowly.
4–8 s: The figures move along the wall.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B11 · R0 · Toshkent shahar IIBB Boshlig‘i — `b11_r0_shift_rotation`

- **Holat (o‘yinchi savoli):** Xodimlar 18 soatdan beri sovuqda (charchoq kritik chegara yaqinida); Sergelida do‘konga hujum.
- **Rasm fayli:** `public/media/images/slots/b11_r0_shift_rotation.jpg`
- **Video fayli:** `public/media/video/b11_r0_shift_rotation.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief sends tired officers to rest as a fresh shift in clean winter coats lines up in the headquarters yard at dawn.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 08:30, Tashkent still without electricity, -9°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: The tired shift walks off.
4–8 s: The fresh shift steps forward.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B11 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b11_r1_thermal_capture`

- **Holat (o‘yinchi savoli):** Sergeli va Chilonzorda niqobli guruh yopiq do‘kon va dizel omborini buzmoqda.
- **Rasm fayli:** `public/media/images/slots/b11_r1_thermal_capture.jpg`
- **Video fayli:** `public/media/video/b11_r1_thermal_capture.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Officers with body cameras lawfully detain two masked men near a broken shutter at dawn, evidence bags on the ground, no drawn weapons.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 08:30, Tashkent still without electricity, -9°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: Hands are placed behind backs calmly.
4–8 s: An officer bags evidence.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B11 · R2 · JXX YHXB boshlig‘i — `b11_r2_ypk_relief`

- **Holat (o‘yinchi savoli):** Chorrahalardagi YPX inspektorlari sovuqdan qotib qolgan, smena almashuvi kerak.
- **Rasm fayli:** `public/media/images/slots/b11_r2_ypk_relief.jpg`
- **Video fayli:** `public/media/video/b11_r2_ypk_relief.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: At a frosty crossroads a rested inspector replaces a frozen colleague who hands over the baton.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 08:30, Tashkent still without electricity, -9°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Police van: white Chevrolet Damas minivan or white Isuzu-type van with dark blue side stripes and a small blue-red light bar, no readable text.
LOCATION DETAILS: Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: The baton is handed over.
4–8 s: The tired one walks to a warm van.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B11 · R3 · 102/112 navbatchilik, aloqa va axborot — `b11_r3_tetra_swap`

- **Holat (o‘yinchi savoli):** 18 soatlik uzluksiz ishdan so‘ng tuman TETRA radiostansiyalari zaryadi 15% ga tushdi.
- **Rasm fayli:** `public/media/images/slots/b11_r3_tetra_swap.jpg`
- **Video fayli:** `public/media/video/b11_r3_tetra_swap.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Communications officer swaps radio batteries on a charging rack, rows of radios with small green lights.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 08:30, Tashkent still without electricity, -9°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: Batteries click in.
4–8 s: Lights turn green one by one.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B11 · R4 · MTT va shtablararo aloqa — `b11_r4_catering_depot`

- **Holat (o‘yinchi savoli):** Smena rotatsiyasi uchun dala oshxonasi, transport va zaxira dizel ombori himoyasi kerak.
- **Rasm fayli:** `public/media/images/slots/b11_r4_catering_depot.jpg`
- **Video fayli:** `public/media/video/b11_r4_catering_depot.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Field kitchen tent in a grey morning, officers receive hot soup, fuel depot guarded behind.
TIME AND LIGHT: Freezing night or first grey dawn of 18.11.2026 08:30, Tashkent still without electricity, -9°C, thin snow and hoarfrost on trees and cars, heavy breath vapour; light from flashlights, headlights and small fires only; muted cold palette.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–3 s: Ladle pours soup.
3–6 s: Steam.
6–8 s: Officers step forward.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B12 — 2-Huquqiy tuzoq: Suv navbatidagi mushtlashuv (O‘RQ-407) va Gaz sizishi

**Vaqt:** 18.11.2026 14:00 · **Harorat:** -6°C · **Bosqich:** 4

#### B12 · Kirish (umumiy sahna) — `b12_water_fight_gas`

- **Rasm fayli:** `public/media/images/slots/b12_water_fight_gas.jpg`
- **Video fayli:** `public/media/video/b12_water_fight_gas.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Tense argument in a water queue, people with canisters push, an officer steps between with open hands.
TIME AND LIGHT: Overcast cold winter day of 18.11.2026 14:00, Tashkent, -6°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–8 s: People pull back as the officer raises open palms.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B12 · R0 · Toshkent shahar IIBB Boshlig‘i — `b12_r0_orq407`

- **Holat (o‘yinchi savoli):** Suv punktida ayollar va bolalar ishtirokidagi navbatda mushtlashuv + Yakkasaroyda gaz sizishi!
- **Rasm fayli:** `public/media/images/slots/b12_r0_orq407.jpg`
- **Video fayli:** `public/media/video/b12_r0_orq407.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief speaks sternly into a radio with one hand raised in a clear stop gesture, open law book on the desk.
TIME AND LIGHT: Overcast cold winter day of 18.11.2026 14:00, Tashkent, -6°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: He speaks.
4–8 s: Lowers the hand onto the law book.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B12 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b12_r1_separate_fight`

- **Holat (o‘yinchi savoli):** Mushtlashuv ichida homilador ayol va bolalar bor; Yakkasaroyda kuchli gaz hidi.
- **Rasm fayli:** `public/media/images/slots/b12_r1_separate_fight.jpg`
- **Video fayli:** `public/media/video/b12_r1_separate_fight.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Two officers calmly separate arguing men with bare hands and shield a pregnant woman and a child.
TIME AND LIGHT: Overcast cold winter day of 18.11.2026 14:00, Tashkent, -6°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: The men are moved apart.
4–8 s: The woman is led aside.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B12 · R2 · JXX YHXB boshlig‘i — `b12_r2_gas_corridor`

- **Holat (o‘yinchi savoli):** Yakkasaroyga «104» gaz avariya va FVV mashinalari hamda qo‘shimcha suv sisternasi shoshilmoqda.
- **Rasm fayli:** `public/media/images/slots/b12_r2_gas_corridor.jpg`
- **Video fayli:** `public/media/video/b12_r2_gas_corridor.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A gas service van and a fire engine drive a cleared street, inspectors turn other cars away far from the area.
TIME AND LIGHT: Overcast cold winter day of 18.11.2026 14:00, Tashkent, -6°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Firefighters of FVV — NOT police: dark blue-grey turnout gear with yellow-silver reflective stripes, red helmets; red fire engine of Isuzu/KAMAZ type with white stripes and blue flashing lights, no readable text. Gas service (Hududgaz) workers — NOT police: dark blue-grey utility workwear with silver reflective stripes, white hard hats, handheld gas detectors, no logos. Police van: white Chevrolet Damas minivan or white Isuzu-type van with dark blue side stripes and a small blue-red light bar, no readable text. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: The van and engine pass.
4–8 s: Cars turn back.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B12 · R3 · 102/112 navbatchilik, aloqa va axborot — `b12_r3_gas_evac_alert`

- **Holat (o‘yinchi savoli):** Yakkasaroyda gaz sizishi va suv punktidagi mojaro videosi tarqalmoqda.
- **Rasm fayli:** `public/media/images/slots/b12_r3_gas_evac_alert.jpg`
- **Video fayli:** `public/media/video/b12_r3_gas_evac_alert.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: An officer with a megaphone asks residents to leave a street marked with tape, people walk out calmly.
TIME AND LIGHT: Overcast cold winter day of 18.11.2026 14:00, Tashkent, -6°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: He speaks.
4–8 s: Families walk past with bags.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B12 · R4 · MTT va shtablararo aloqa — `b12_r4_extra_water`

- **Holat (o‘yinchi savoli):** Shtab monitori: Mojaro chiqqan nuqtada suv tugagan; Yakkasaroyda 104/FVV gazni uzmoqda.
- **Rasm fayli:** `public/media/images/slots/b12_r4_extra_water.jpg`
- **Video fayli:** `public/media/video/b12_r4_extra_water.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A second water tanker arrives at a crowded point, logistics officer guides it in, relieved faces.
TIME AND LIGHT: Overcast cold winter day of 18.11.2026 14:00, Tashkent, -6°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Firefighters of FVV — NOT police: dark blue-grey turnout gear with yellow-silver reflective stripes, red helmets; red fire engine of Isuzu/KAMAZ type with white stripes and blue flashing lights, no readable text. Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: The tanker stops.
4–8 s: The hose is opened.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B13 — Black-Start va 2-blekaut xavfi (Bosqichma-bosqich tiklash)

**Vaqt:** 19.11.2026 01:00 · **Harorat:** -8°C · **Bosqich:** 5

#### B13 · Kirish (umumiy sahna) — `b13_blackstart_grid`

- **Rasm fayli:** `public/media/images/slots/b13_blackstart_grid.jpg`
- **Video fayli:** `public/media/video/b13_blackstart_grid.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Night view of a large substation as first nearby blocks light up while the rest stay dark.
TIME AND LIGHT: Deep night of 19.11.2026 01:00, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground. 220 kV electrical substation: steel lattice gantries, large transformers, insulators, high chain-link fence with barbed wire.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–4 s: Blocks switch on one by one.
4–8 s: Transformers hum.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B13 · R0 · Toshkent shahar IIBB Boshlig‘i — `b13_r0_staged_power`

- **Holat (o‘yinchi savoli):** Chorvoq GES va 220 kV podstansiyalarga kuchlanish keldi. Birdan ulansa 2-blekaut xavfi bor!
- **Rasm fayli:** `public/media/images/slots/b13_r0_staged_power.jpg`
- **Video fayli:** `public/media/video/b13_r0_staged_power.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief and a power engineer look at a step chart with hospital and water icons first, no text.
TIME AND LIGHT: Deep night of 19.11.2026 01:00, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
OTHER PEOPLE AND VEHICLES: Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos.
LOCATION DETAILS: Tashkent hospital: Soviet-era multi-storey hospital building with a gated entrance, emergency entrance canopy.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: The engineer points step by step.
4–8 s: The chief agrees.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B13 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b13_r1_unequal_lights`

- **Holat (o‘yinchi savoli):** Qo‘shni tumanda chiroq yondi, hali ulanmagan tumanlarda aholi norozi bo‘lib ko‘chaga chiqmoqda.
- **Rasm fayli:** `public/media/images/slots/b13_r1_unequal_lights.jpg`
- **Video fayli:** `public/media/video/b13_r1_unequal_lights.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: One street side bright, the other dark, an inspector explains calmly to residents on the dark side.
TIME AND LIGHT: Deep night of 19.11.2026 01:00, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: He points to a paper schedule.
4–8 s: Residents calm down.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B13 · R2 · JXX YHXB boshlig‘i — `b13_r2_signals_back`

- **Holat (o‘yinchi savoli):** Ba’zi chorrahalarda svetoforlar yondi, ba’zilarida hali o‘chiq — haydovchilar chalg‘imoqda.
- **Rasm fayli:** `public/media/images/slots/b13_r2_signals_back.jpg`
- **Video fayli:** `public/media/video/b13_r2_signals_back.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A traffic light turns green at a crossroads, an inspector steps off the road while the next crossroads is still hand controlled.
TIME AND LIGHT: Deep night of 19.11.2026 01:00, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: The light changes.
4–8 s: The inspector lowers the baton.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B13 · R3 · 102/112 navbatchilik, aloqa va axborot — `b13_r3_appliance_guide`

- **Holat (o‘yinchi savoli):** Elektr qaytayotgan uylarda hamma isitgichlarni birdan yoqsa transformator yonadi.
- **Rasm fayli:** `public/media/images/slots/b13_r3_appliance_guide.jpg`
- **Video fayli:** `public/media/video/b13_r3_appliance_guide.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Press officer shows a simple picture card of one lamp on and a heater off for a video address.
TIME AND LIGHT: Deep night of 19.11.2026 01:00, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: The card is raised.
4–8 s: The officer explains.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B13 · R4 · MTT va shtablararo aloqa — `b13_r4_pump_restart`

- **Holat (o‘yinchi savoli):** Shtab monitori: Yuksak va Ozodlik podstansiyalari ulandi. Qodiriya/Bo‘zsuv nasoslarini yoqish navbati?
- **Rasm fayli:** `public/media/images/slots/b13_r4_pump_restart.jpg`
- **Video fayli:** `public/media/video/b13_r4_pump_restart.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Water pumping hall as pumps start again under bright lamps, engineer and logistics officer watch the gauge rise.
TIME AND LIGHT: Deep night of 19.11.2026 01:00, Tashkent in total blackout, -8°C, frost on car roofs, every window dark; light only from flashlights, headlights, lanterns and portable LED lamps; breath vapour visible; strong contrast, cold blue night tones.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: The gauge needle climbs.
4–8 s: Pump shaft spins.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B14 — Gaz va qozonxonalarni xavfsiz qayta yoqish reydi (VMQ-370)

**Vaqt:** 19.11.2026 14:00 · **Harorat:** -4°C · **Bosqich:** 5

#### B14 · Kirish (umumiy sahna) — `b14_gas_restart_raid`

- **Rasm fayli:** `public/media/images/slots/b14_gas_restart_raid.jpg`
- **Video fayli:** `public/media/video/b14_gas_restart_raid.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Gas workers with detectors and officers enter an apartment block together in winter daylight.
TIME AND LIGHT: Overcast cold winter day of 19.11.2026 14:00, Tashkent, -4°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
OTHER PEOPLE AND VEHICLES: Gas service (Hududgaz) workers — NOT police: dark blue-grey utility workwear with silver reflective stripes, white hard hats, handheld gas detectors, no logos.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–4 s: The team walks in.
4–8 s: A detector is switched on.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B14 · R0 · Toshkent shahar IIBB Boshlig‘i — `b14_r0_vmq370`

- **Holat (o‘yinchi savoli):** Gaz bosimi qaytmoqda. Ochiq qolgan jo‘mraklar tufayli portlash va is gazi xavfi eng yuqori cho‘qqida!
- **Rasm fayli:** `public/media/images/slots/b14_r0_vmq370.jpg`
- **Video fayli:** `public/media/video/b14_r0_vmq370.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: The chief, a rescue officer and a gas company engineer agree on a block-by-block check plan on a large map.
TIME AND LIGHT: Overcast cold winter day of 19.11.2026 14:00, Tashkent, -4°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
OTHER PEOPLE AND VEHICLES: Rescuers of the Uzbekistan Ministry of Emergency Situations (FVV) — NOT police: dark blue rescue uniform with bright orange shoulder and sleeve panels, orange or white helmets with headlamps, silver reflective stripes, no readable text. Gas service (Hududgaz) workers — NOT police: dark blue-grey utility workwear with silver reflective stripes, white hard hats, handheld gas detectors, no logos. Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos.
LOCATION DETAILS: Tashkent residential district: 4- to 9-storey Soviet concrete panel apartment blocks with mismatched glazed balconies, satellite dishes, bare plane and poplar trees, parked white Chevrolet cars, a mahalla gate and a small playground.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–4 s: Fingers move along the map.
4–8 s: Hands shake.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B14 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b14_r1_door_to_door`

- **Holat (o‘yinchi savoli):** Hududgaz chilangarlari ko‘p qavatli uylarga kira olmayapti (ba’zi eshiklar yopiq).
- **Rasm fayli:** `public/media/images/slots/b14_r1_door_to_door.jpg`
- **Video fayli:** `public/media/video/b14_r1_door_to_door.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: A neighbourhood inspector and a mahalla elder knock on a door with a gas worker, the woman owner opens.
TIME AND LIGHT: Overcast cold winter day of 19.11.2026 14:00, Tashkent, -4°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Gas service (Hududgaz) workers — NOT police: dark blue-grey utility workwear with silver reflective stripes, white hard hats, handheld gas detectors, no logos. Mahalla elder (oqsoqol): Uzbek man about 70, white short beard, traditional black-and-white embroidered doppi skullcap, long dark chapan or dark wool coat.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–3 s: The door opens.
3–6 s: They greet.
6–8 s: The worker shows the detector.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B14 · R2 · JXX YHXB boshlig‘i — `b14_r2_metro_reopen`

- **Holat (o‘yinchi savoli):** Toshkent metropoliteni va temiryo‘l vokzallari qayta ishga tushmoqda.
- **Rasm fayli:** `public/media/images/slots/b14_r2_metro_reopen.jpg`
- **Video fayli:** `public/media/video/b14_r2_metro_reopen.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Commuters enter a reopened Tashkent metro entrance, inspector lets city buses leave.
TIME AND LIGHT: Overcast cold winter day of 19.11.2026 14:00, Tashkent, -4°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Tashkent city buses: modern white-and-yellow Isuzu / Yutong-type low-floor buses, no readable route numbers.
LOCATION DETAILS: Tashkent metro: Soviet-era ornate station architecture — polished marble walls and floors, carved columns, decorative chandeliers and ceramic panels with national ornaments, deep escalator shafts; train cars of the old 81-717 type or new Russian-built ones in blue-white.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–4 s: People walk down the stairs.
4–8 s: A bus departs.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B14 · R3 · 102/112 navbatchilik, aloqa va axborot — `b14_r3_104_sms`

- **Holat (o‘yinchi savoli):** Mobil aloqa 85% ga qaytdi. Gaz yoqish xavfsizligi bo‘yicha ommaviy xabardorlik?
- **Rasm fayli:** `public/media/images/slots/b14_r3_104_sms.jpg`
- **Video fayli:** `public/media/video/b14_r3_104_sms.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Close view of hands opening a window and turning off a gas tap in a kitchen, phone with blurred message on the table.
TIME AND LIGHT: Overcast cold winter day of 19.11.2026 14:00, Tashkent, -4°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–3 s: The tap is turned.
3–6 s: The window opens.
6–8 s: Curtain moves.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B14 · R4 · MTT va shtablararo aloqa — `b14_r4_boiler_rooms`

- **Holat (o‘yinchi savoli):** Shtab monitori: Qozonxonalar yoqilmoqda, yordam punktlaridagi zaxira generatorlarni yig‘ish kerak.
- **Rasm fayli:** `public/media/images/slots/b14_r4_boiler_rooms.jpg`
- **Video fayli:** `public/media/video/b14_r4_boiler_rooms.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Boiler house operators light a large boiler, logistics officer checks backup generators being loaded on a truck.
TIME AND LIGHT: Overcast cold winter day of 19.11.2026 14:00, Tashkent, -4°C, thin snow on the ground, flat grey natural daylight, no street lamps working yet.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
OTHER PEOPLE AND VEHICLES: Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos. Utility trucks: white or blue Isuzu / KAMAZ-type tankers and trucks without readable text.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: Flame lights in the sight glass.
4–8 s: A generator is rolled up a ramp.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: visible breath vapour in the cold air, realistic cloth and vest movement, flashlight beams and headlights scatter in the fog.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

### B15 — Barqarorlashtirish va 72 soatlik yakuniy hisobot (17–18-bandlar)

**Vaqt:** 20.11.2026 18:30 · **Harorat:** -3°C · **Bosqich:** 5

#### B15 · Kirish (umumiy sahna) — `b15_city_restored_night`

- **Rasm fayli:** `public/media/images/slots/b15_city_restored_night.jpg`
- **Video fayli:** `public/media/video/b15_city_restored_night.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: High aerial view of fully lit Tashkent at night with the TV tower, traffic flowing.
TIME AND LIGHT: 20.11.2026 18:30, Tashkent after electricity is fully restored, -3°C, clean light, windows and street lamps lit, calm optimistic mood, natural balanced colours.
OTHER PEOPLE AND VEHICLES: Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City.
CAMERA: Wide establishing shot, 24 mm lens, cinematic composition with depth.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: as described in the action.
0–4 s: Slow drone rise.
4–8 s: Traffic flows smoothly.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: realistic natural motion and cloth movement.
Audio: wind and distant city ambience appropriate to the scene, faint far sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B15 · R0 · Toshkent shahar IIBB Boshlig‘i — `b15_r0_final_review`

- **Holat (o‘yinchi savoli):** 72 soat yakunlandi: elektr 96%, suv 98%, gaz 94%. Odatiy xizmat rejimiga qaytish tartibi?
- **Rasm fayli:** `public/media/images/slots/b15_r0_final_review.jpg`
- **Video fayli:** `public/media/video/b15_r0_final_review.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Calm command office, the chief closes a folder and thanks the team standing around the table.
TIME AND LIGHT: 20.11.2026 18:30, Tashkent after electricity is fully restored, -3°C, clean light, windows and street lamps lit, calm optimistic mood, natural balanced colours.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: very slow dolly-in (about 5%), steady.
0–3 s: He closes the folder.
3–6 s: Shakes hands.
6–8 s: Tired smiles.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: realistic natural motion and cloth movement.
Audio: quiet office room tone, low hum of a backup generator, faint unintelligible radio chatter, ticking wall clock; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B15 · R1 · Boshliq o‘rinbosari — JXX (PPX, profilaktika) — `b15_r1_case_handover`

- **Holat (o‘yinchi savoli):** Inqiroz davrida ushlangan marodyorlar va fuqarolar murojaatlari ijrosi yakunlanmoqda.
- **Rasm fayli:** `public/media/images/slots/b15_r1_case_handover.jpg`
- **Video fayli:** `public/media/video/b15_r1_case_handover.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Officer hands sealed evidence boxes and files to an investigator at a desk, a prosecutor in blue suit watches.
TIME AND LIGHT: 20.11.2026 18:30, Tashkent after electricity is fully restored, -3°C, clean light, windows and street lamps lit, calm optimistic mood, natural balanced colours.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
OTHER PEOPLE AND VEHICLES: Prosecutor: dark navy-blue prosecutor's uniform suit with shoulder boards, different cut from police, white shirt. Investigator: IIV officer in the dark navy office uniform with major shoulder boards.
CAMERA: Documentary handheld feel, 28–35 mm lens at eye level, officers in the foreground, crowd and buildings behind.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: gentle handheld sway, eye level.
0–4 s: The box is passed.
4–8 s: A form is signed.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: realistic natural motion and cloth movement.
Audio: cold wind, crowd murmur without clear words, footsteps on wet asphalt, distant sirens; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B15 · R2 · JXX YHXB boshlig‘i — `b15_r2_normal_traffic`

- **Holat (o‘yinchi savoli):** Barcha svetoforlar va jamoat transporti tiklandi. YHXB yakuniy chorasi?
- **Rasm fayli:** `public/media/images/slots/b15_r2_normal_traffic.jpg`
- **Video fayli:** `public/media/video/b15_r2_normal_traffic.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Sunny crossroads with working lights, an inspector checks a traffic controller cabinet with a technician.
TIME AND LIGHT: 20.11.2026 18:30, Tashkent after electricity is fully restored, -3°C, clean light, windows and street lamps lit, calm optimistic mood, natural balanced colours.
PEOPLE AND UNIFORM: Uzbek IIV road traffic safety service (YHXB, Yo‘l harakati xavfsizligi xizmati) inspectors led by MAYOR BOBUR (road traffic safety service YHXB inspector): Uzbek man, 40, broad shoulders, short black hair, clean-shaven, weather-reddened cheeks from the cold. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; major shoulder boards: two thin lengthwise stripes and one large gold star on the major; bright lime-green high-visibility reflective vest (or long reflective winter coat) with two wide silver reflective bands, NO letters; black-and-white striped traffic baton (jezl) with reflective tip; white peaked-cap cover optional; whistle on a cord; radio on the shoulder; orange traffic cones.
OTHER PEOPLE AND VEHICLES: Utility engineers — NOT police: dark workwear or civilian winter coats with plain reflective vests and white hard hats, no logos. Typical Uzbek traffic: mostly white Chevrolet Cobalt, Nexia, Spark, Gentra and Damas cars with a few dark SUVs, Uzbek-style licence plates blurred and unreadable.
LOCATION DETAILS: Wide Tashkent multilane avenue or large intersection with dead traffic lights on tall poles, plane trees, Soviet and modern buildings on the sides.
CAMERA: Low wide angle 24 mm from road level, headlight flares, reflective vests glowing, depth along the road.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: static tripod at road level with slight parallax drift.
0–3 s: The light changes.
3–6 s: Cars move.
6–8 s: The cabinet is closed.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: realistic natural motion and cloth movement.
Audio: idling engines, tyres on wet asphalt, distant car horns, a short whistle; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B15 · R3 · 102/112 navbatchilik, aloqa va axborot — `b15_r3_final_report`

- **Holat (o‘yinchi savoli):** 102/112 va Axborot xizmati 72 soatlik yakuniy rasmiy hisobotni e’lon qilmoqda.
- **Rasm fayli:** `public/media/images/slots/b15_r3_final_report.jpg`
- **Video fayli:** `public/media/video/b15_r3_final_report.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Press officer at a briefing table with several microphones, journalists listen.
TIME AND LIGHT: 20.11.2026 18:30, Tashkent after electricity is fully restored, -3°C, clean light, windows and street lamps lit, calm optimistic mood, natural balanced colours.
PEOPLE AND UNIFORM: Uzbek IIV duty-unit (navbatchilik qismi) dispatchers and press officers, men and women, led by KATTA LEYTENANT MALIKA (102/112 duty dispatcher): Uzbek woman, 28, dark hair pulled back, small earrings, focused eyes, lightweight headset with a microphone boom and MAYOR AZIZ (press service officer, matbuot xizmati): Uzbek man, 38, neat short hair, rectangular thin-frame glasses, clean-shaven. Indoor uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; light blue short-sleeve or long-sleeve shirt with dark navy shoulder boards, dark navy tie, senior lieutenant shoulder boards: one thin lengthwise stripe and three small gold stars on the dispatcher, major shoulder boards: two thin lengthwise stripes and one large gold star on the press officer; women in dark navy straight skirt or trousers with hair in a neat bun; headsets with a microphone boom where they take calls; room: the Tashkent city 102/112 call centre — long rows of desks with multiple dark monitors showing only abstract shapes, desk phones, paper call cards, TETRA radios on chargers.
CAMERA: Medium close shot, 50 mm lens, faces lit by screens, desk lamps and red emergency light.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow lateral slide along the desks.
0–4 s: He speaks.
4–8 s: Cameras flash softly.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: realistic natural motion and cloth movement.
Audio: muffled phone rings, keyboard clicks, low unintelligible voices, radio squelch; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

#### B15 · R4 · MTT va shtablararo aloqa — `b15_r4_restock`

- **Holat (o‘yinchi savoli):** IIO generatorlari, yonilg‘i va TETRA akkumulyatorlari zaxirasini tiklash vaqti.
- **Rasm fayli:** `public/media/images/slots/b15_r4_restock.jpg`
- **Video fayli:** `public/media/video/b15_r4_restock.mp4`

**Rasm prompti:**

```text
Create one photorealistic 16:9 image.
SCENE: Bright warehouse, logistics officers stack full fuel cans, generators and charged radio batteries on shelves.
TIME AND LIGHT: 20.11.2026 18:30, Tashkent after electricity is fully restored, -3°C, clean light, windows and street lamps lit, calm optimistic mood, natural balanced colours.
PEOPLE AND UNIFORM: Uzbek IIV logistics and technical supply (MTT, moddiy-texnik ta’minot) officers led by PODPOLKOVNIK ULUG‘BEK (logistics and supply chief, MTT): Uzbek man, 47, stocky, greying short hair, clean-shaven with no moustache, practical tired look. Uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy padded work jacket with shoulder boards, lieutenant colonel shoulder boards: two thin lengthwise stripes and two large gold stars on the chief; dark navy knitted or fur winter hat with gold cockade; tablet or clipboard with plain blank paper, flashlight, radio; logistics sergeants in the same dark navy work uniform.
CAMERA: Medium shot, 35 mm lens, practical work lights and flashlight beams, equipment detail visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video prompti:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
Camera: slow push-in toward the equipment.
0–4 s: The last box is put on the shelf.
4–8 s: A list is ticked.
Last frame settles close to the first frame so the clip can loop.
Continuity: keep every face, every detail of the Uzbek IIV uniform (dark navy colour, shoulder boards and gold stars, sleeve patch, gold cap badge, lime reflective vests), every vehicle and building exactly as in the source image. No new people, no morphing, no face changes, no cuts.
Physics: realistic natural motion and cloth movement.
Audio: diesel generator hum, metal clanks, footsteps, wind; no speech, no dialogue, no music.
No on-screen text, no subtitles, no logos.
```

---

## 7. Kabinet holatlari va sikl-video

Bu rasmlar R0 kabinetining zaxira fonlari: `public/media/images/NOMI.jpg` ga saqlanadi (mavjud faylni almashtirish).

### `room_idle` — Kabinet — sokin kutish

```text
Create one photorealistic 16:9 image.
SCENE: The chief sits alone at the walnut desk reading a folder, five wall monitors dim, cap on the desk.
TIME AND LIGHT: Evening blackout, only a battery desk lamp and the cold glow of monitors on backup power, deep shadows in the wood panelling.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

### `room_phone` — Kabinet — telefon qo‘ng‘irog‘i

```text
Create one photorealistic 16:9 image.
SCENE: The chief holds a desk phone to his ear, the other hand on the city map, an aide (major) waits with a notepad.
TIME AND LIGHT: Blackout night, warm desk lamp, blue monitor glow, red emergency lamp above the door.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

### `room_radio` — Kabinet — ratsiya orqali buyruq

```text
Create one photorealistic 16:9 image.
SCENE: The chief stands and speaks into a handheld TETRA radio, leaning over the 12-district map with markers.
TIME AND LIGHT: Blackout night, lantern on the desk, red emergency light, monitors with abstract maps.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

### `room_tense` — Kabinet — keskin vaziyat

```text
Create one photorealistic 16:9 image.
SCENE: The chief and three senior officers lean over the desk, tense faces, red and orange paper markers on the map, a phone ringing.
TIME AND LIGHT: Blackout night, hard red emergency light mixed with flashlight beams, dramatic contrast.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

### `room_relief` — Kabinet — yengillik, tiklanish

```text
Create one photorealistic 16:9 image.
SCENE: The chief sits back with a tired relieved smile, ceiling lights on again, officers shaking hands behind him.
TIME AND LIGHT: Power restored, warm normal office lighting, morning light through the window.
PEOPLE AND UNIFORM: POLKOVNIK RUSTAM (the city police chief, head of Tashkent city IIBB): Uzbek man, 52, short black hair with grey temples, clean-shaven, strong square jaw, deep-set dark brown eyes, calm heavy gaze, slightly weathered skin. He wears the IIV office uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; dark navy single-breasted service jacket (kitel) with gold buttons, light blue shirt, dark navy tie with a gold tie clip, colonel shoulder boards: two thin lengthwise stripes and three large gold stars; a row of small ribbon bars above the left breast pocket; cap lies on the desk unless he is outdoors. Aides and other senior officers around him wear the same dark navy IIV office uniform with major or lieutenant colonel shoulder boards. Setting: the chief's command office in the Tashkent city IIBB building — dark walnut wood panelling, a long T-shaped walnut desk with a green-shaded desk lamp, desk phones, a handheld TETRA radio, a large paper map of Tashkent's 12 districts, a small Uzbekistan flag on a desk stand (blue-white-green with thin red stripes, crescent and 12 stars), five wall monitors with blank or abstract glowing screens.
CAMERA: Medium shot at eye level, 35 mm lens, shallow depth of field, chief's face sharp and fully visible.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

### `room_v12_idle_loop` — kabinet sikl-videosi (`public/media/room/room_v12_idle_loop.mp4`)

`room_idle` rasmini birinchi kadr qilib yuklang:

```text
Animate this exact image as a 10-second 16:9 seamless loop, 24 fps.
Camera: locked off, almost imperceptible slow push-in and back.
0–4 s: The chief turns a page in the folder, the desk lamp flickers very slightly.
4–7 s: A monitor behind him pulses softly with abstract shapes, breath of warm lamp light.
7–10 s: He lifts his eyes to the monitors for a moment and returns to the folder; the last frame matches the first frame exactly.
Continuity: keep the face, the dark navy IIV uniform, colonel shoulder boards and the office exactly as in the image. No new people, no morphing, no cuts.
Audio: quiet room tone, backup generator hum, ticking clock; no speech, no music.
No on-screen text, no subtitles.
```

---

## 8. Intro: 4 kadrlik blekaut

Saqlash: `public/media/intro/NOMI.jpg` va `public/media/intro/NOMI.mp4`.

### 1. `intro_01_city_lit` — 18:29 — Toshkent hali yorug‘

**Rasm:**

```text
Create one photorealistic 16:9 image.
SCENE: High aerial view of central Tashkent at 18:29 on a cold November evening, the TV tower lit, avenues full of white Chevrolet cars, every window lit.
TIME AND LIGHT: 17 November 2026, 18:29, Tashkent, -4°C, light fog, city fully lit, blue hour.
LOCATION DETAILS: Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
0–4 s: Slow drone glide toward the TV tower.
4–8 s: Traffic flows.
Keep every building, vehicle and uniform exactly as in the image. No morphing, no cuts.
Audio: city traffic ambience fading into low wind; no speech, no music.
No on-screen text.
```

### 2. `intro_02_substation_arc` — 18:30 — 220 kV podstansiyada qisqa tutashuv

**Rasm:**

```text
Create one photorealistic 16:9 image.
SCENE: Night view of a 220 kV substation as a huge blue-white electric arc flashes between insulators, sparks fall, fog lit by the flash.
TIME AND LIGHT: Evening of 17.11.2026 18:31, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
LOCATION DETAILS: Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
0–3 s: The arc flashes twice.
3–6 s: Sparks fall.
6–8 s: Lights of the substation die.
Keep every building, vehicle and uniform exactly as in the image. No morphing, no cuts.
Audio: loud electric crackle and a deep bass boom, then silence and wind; no speech, no music.
No on-screen text.
```

### 3. `intro_03_darkness_wave` — 18:31 — Zulmat to‘lqini shaharni qoplaydi

**Rasm:**

```text
Create one photorealistic 16:9 image.
SCENE: Aerial view as a wave of darkness sweeps across Tashkent districts toward the camera, the TV tower lights go out, only headlights remain.
TIME AND LIGHT: Evening of 17.11.2026 18:32, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
LOCATION DETAILS: Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
0–4 s: Districts switch off one after another toward the camera.
4–8 s: Headlights keep moving.
Keep every building, vehicle and uniform exactly as in the image. No morphing, no cuts.
Audio: city traffic ambience fading into low wind; no speech, no music.
No on-screen text.
```

### 4. `intro_04_iibb_alarm` — 18:35 — IIBB binosida xavotir

**Rasm:**

```text
Create one photorealistic 16:9 image.
SCENE: Front of the Tashkent city IIBB headquarters building in the dark, only emergency lamps lit, patrol officers in IIV winter uniforms and reflective vests run to white police cars with flashing blue-red lights.
TIME AND LIGHT: Evening of 17.11.2026 18:33, Tashkent, the first hour of a city-wide blackout, -4°C, light fog, wet asphalt, every street lamp, window and traffic light is off; light comes only from car headlights, flashlights, phone lights and battery emergency lamps; cold blue-black shadows with warm orange practical lights.
PEOPLE AND UNIFORM: Uzbek IIV patrol-post (PPX) and mahalla prevention officers, men and women, led by KAPITAN SHERZOD (patrol-post service PPX officer): Uzbek man, 34, athletic, short black hair, clean-shaven with no moustache, alert eyes and KATTA LEYTENANT DILNOZA (mahalla prevention inspector, profilaktika inspektori): Uzbek woman, 30, oval face, dark hair in a neat low bun, warm calm expression. Field uniform: Uzbekistan Ministry of Internal Affairs (IIV, Ichki ishlar organlari) police uniform, modern post-2018 pattern: deep dark navy blue (almost black-blue) fabric, matte, well-fitted, NOT grey, NOT black, NOT light blue; dark navy shoulder boards (pogon) with gold five-pointed metal stars according to rank; one shield-shaped dark navy sleeve patch on the upper left sleeve with a small gold round emblem in the centre and a thin gold border (no readable letters); small gold metal collar insignia; dark navy peaked cap (furajka) with a black visor, gold cockade badge with the round Uzbekistan state emblem and gold chin cord; winter variant: dark navy insulated service jacket (bushlat) with shoulder boards on the jacket, detachable dark grey faux-fur collar, or a dark navy grey-fur winter hat with ear flaps (qulaqchinli telpak) carrying the same gold cockade; black leather gloves, black polished boots; captain shoulder boards: one thin lengthwise stripe and four small gold stars on the captain, sergeant shoulder boards: three narrow gold crosswise stripes, no stars on the patrol sergeants; plain lime-green reflective vest with two silver horizontal reflective bands and NO letters; black handheld TETRA radio on a shoulder strap, small black body camera clipped to the chest, flashlights in hand, black duty belt with only radio pouch and handcuff case (no visible firearm).
Uzbek police patrol cars: white Chevrolet Cobalt or Chevrolet Gentra sedans (cars made in Uzbekistan), dark blue horizontal side stripes, roof light bar with red and blue lights, NO readable text on the body.
LOCATION DETAILS: Tashkent skyline: the 375 m Tashkent TV tower (steel lattice with a disc observation deck) on the horizon, wide straight Soviet avenues lined with plane trees, 9-storey concrete panel apartment blocks, modern glass towers of Tashkent City.
STYLE: Photorealistic cinematic documentary still, looks like a real press photo from Uzbekistan, ARRI Alexa look, natural film grain, realistic skin texture, realistic Central Asian (Uzbek) faces, every police officer is clean-shaven with no moustache and no beard, correct hands with five fingers, correct uniform proportions, 16:9, 1920×1080.
No readable text, no letters, no numbers, no logos, no watermark; no visible firearms or weapons, no blood, no injuries.
```

**Video:**

```text
Animate this exact image as an 8-second 16:9 cinematic clip, 24 fps.
0–3 s: Officers run to the cars.
3–6 s: Light bars start flashing.
6–8 s: Cars pull out.
Keep every building, vehicle and uniform exactly as in the image. No morphing, no cuts.
Audio: running footsteps, car doors, engines starting, sirens beginning; no speech, no music.
No on-screen text.
```

---

## 9. Zaxira (umumiy) rasmlar

`public/media/images/NOMI.jpg` — slotning o‘z rasmi bo‘lmasa, o‘yin shu umumiy rasmni ko‘rsatadi. Yangilash uchun jadvaldagi **asosiy slot** rasm promptini ishlating va natijani shu nom bilan saqlang.

| Zaxira rasm | Asosiy slot (prompt manbai) | Yana qaysi slotlar ishlatadi |
|---|---|---|
| `arrest.jpg` | `b11_r1_thermal_capture` | — |
| `bonfire.jpg` | `b09_night_frost_bonfire` | `b09_r1_mahalla_aid` |
| `bus.jpg` | `b02_r2_bus_bridge` | `b09_r2_warm_shuttle`, `b10_r2_bypass_lane` |
| `chorsu.jpg` | `b08_r1_chorsu_patrol` | — |
| `city.jpg` | `b01_city_blackout` | — |
| `crossroads.jpg` | `b01_r2_dark_crossroads` | `b04_r1_ppx_assist`, `b11_r2_ypk_relief`, `b13_r2_signals_back` |
| `crowd.jpg` | `b10_yunusobod_crowd_night` | `b10_r1_dialogue_line`, `b10_r3_megaphone` |
| `dispatch.jpg` | `b01_r3_dispatch_112` | `b02_r3_112_triage`, `b05_r3_rumor_alert`, `b09_r3_112_elderly`, `b11_r3_tetra_swap`, `b13_r3_appliance_guide`, `b15_r3_final_report` |
| `escort.jpg` | `b05_r2_escort_siren` | `b07_r2_water_convoy` |
| `exit.jpg` | `b08_r2_city_exits` | — |
| `fire.jpg` | `b06_gas_fire_alert` | `b06_r1_cordon_fire` |
| `fuel.jpg` | `b06_r2_gas_queues` | — |
| `gascheck.jpg` | `b14_gas_restart_raid` | `b14_r1_door_to_door`, `b14_r4_boiler_rooms` |
| `gasleak.jpg` | `b12_water_fight_gas` | `b12_r2_gas_corridor`, `b12_r4_extra_water` |
| `gate.jpg` | `b05_r1_hospital_gate` | — |
| `generator.jpg` | `b01_r4_generator_room` | `b06_r4_fuel_balance` |
| `gridlock.jpg` | `b04_central_gridlock` | `b04_r2_green_wave` |
| `hq.jpg` | `b03_hq_briefing` | `b04_r0_pq314`, `b07_r0_24points`, `b11_r0_shift_rotation`, `b13_r0_staged_power` |
| `icu.jpg` | `b05_rshtyoim_icu_flicker` | `b05_r4_scada_diesel` |
| `kitchen.jpg` | `b10_r4_warm_bus` | `b11_looting_dron`, `b11_r4_catering_depot` |
| `metro.jpg` | `b01_r1_metro_exits` | `b02_metro_tunnel_stop`, `b02_r1_lift_sos` |
| `pump.jpg` | `b03_r4_water_audit` | `b08_r4_ses_check` |
| `radio.jpg` | `b03_r3_first_bulletin` | `b04_r3_traffic_broadcast`, `b06_r3_gas_warning`, `b07_r3_leaflets`, `b08_deepfake_rumor`, `b08_r3_debunk_radio`, `b12_r3_gas_evac_alert`, `b14_r3_104_sms` |
| `restored.jpg` | `b14_r2_metro_reopen` | `b15_city_restored_night`, `b15_r1_case_handover`, `b15_r2_normal_traffic` |
| `room_idle.jpg` | `b01_r0_cabinet_alert` | — |
| `room_phone.jpg` | `b02_r0_directive` | `b05_r0_hospital_call`, `b09_r0_vulnerable` |
| `room_radio.jpg` | `b03_r0_5orders` | `b14_r0_vmq370` |
| `room_relief.jpg` | `b15_r0_final_review` | — |
| `room_tense.jpg` | `b06_r0_risk_map` | `b08_r0_info_stance`, `b10_r0_legal_pressure`, `b12_r0_orq407` |
| `shelter.jpg` | `b09_r4_heating_shelters` | — |
| `station.jpg` | `b03_r2_airport_station` | — |
| `substation.jpg` | `b03_r1_critical_objects` | `b13_blackstart_grid`, `b13_r1_unequal_lights`, `b13_r4_pump_restart` |
| `supply.jpg` | `b02_r4_torches` | `b04_r4_route_list`, `b15_r4_restock` |
| `water.jpg` | `b07_water_queues` | `b07_r1_water_queue_order`, `b07_r4_water_allocation`, `b12_r1_separate_fight` |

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
| Rossiya politsiyasi formasi chiqdi | `This is Uzbekistan IIV, not Russian police. Remove any Cyrillic text and Russian insignia.` + forma reference rasmi |
| Forma qora yoki kulrang | `The uniform colour must be deep dark navy blue, clearly blue in the light.` |
| Yeng nishonida bema’ni yozuv | `Sleeve patch: plain shield shape with a small gold round emblem only, no letters.` |
| Yuz har kadrda boshqa | Qahramon reference varag‘ini yuklang + `keep the exact same face` |
| Juda «CGI» ko‘rinish | `real press photo, natural film grain, imperfect real-world lighting` |
| Videoda forma rangi o‘zgaradi | Kling negativ: `uniform colour change, morphing`; davomiylikni 5 s ga qisqartiring |
| Videoda yangi odamlar paydo bo‘ladi | `no new people entering the frame` + kamerani statik qiling |
| Kadr juda yorug‘ (blekautda) | `all city lights are off, the only light sources are flashlights and headlights` |
