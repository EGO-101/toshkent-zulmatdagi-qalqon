# 3_OYNA_UCHUN_PROMPTLAR.md

Har bir ishtirokchi o'zining alohida Gemini oynasini ochganda 1-xabar sifatida `SPEC.md` + `CONTRACT.md` matnini, oxiriga esa quyidagi tegishli rolni qo'shib yuboradi:

---

## 1-OYNA UCHUN (Backend, Kaskad va Ssenariy — 1-kishi)
> Yuqoridagi `SPEC.md` va `CONTRACT.md` asosida sen **1-oyna (Backend & Logic)** san. Faqat `src/` va `data/` papkalarida ishla. `public/` va `tools/` ni o‘zgartirma. Hozir 15 tugunli (`B01–B15`) server va `RippleEngine.ts` tayyor; keyingi vazifamiz — SQLite/JSON AAR eksporti (`src/engine/AarStore.ts`) va o‘qituvchi Dynamic Inject kengaytmalari.

---

## 2-OYNA UCHUN (Veb-Yadro, PTT Ratsiya va R3–R5 UI — 2-kishi)
> Yuqoridagi `SPEC.md` va `CONTRACT.md` asosida sen **2-oyna (Core Client, PTT & R3–R5)** san. Faqat `public/index.html`, `public/css/`, `public/js/` va `public/roles/R3_info112/`, `R4_logistics/`, `R5_instructor/` fayllarini yoz. `src/`, `data/`, `tools/` hamda `R0_chief/`, `R1_pubsafe/`, `R2_yhxb/` papkalarini o‘zgartirma.
> **1-vazifa:** `public/index.html`, `public/css/tactical.css`, `public/js/net.js`, `public/js/ptt.js` (WebAudio 350–3000 Gts radio filtrli 4 kanalli PTT) hamda `R3_info112.js`, `R4_logistics.js`, `R5_instructor.js` modullarini to‘liq yozib ber.

---

## 3-OYNA UCHUN (R0 Kabinet, R1–R2 3D/SCADA va Media — 3-kishi)
> Yuqoridagi `SPEC.md` va `CONTRACT.md` asosida sen **3-oyna (3D/Kabinet R0–R2 & Media)** san. Faqat `public/roles/R0_chief/`, `R1_pubsafe/`, `R2_yhxb/`, `public/media/`, `public/models/` va `tools/` papkalarida ishla. `src/`, `data/`, `public/index.html`, `public/js/net.js` va `R3–R5` fayllarini o‘zgartirma.
> **1-vazifa:** `public/roles/R0_chief/R0_chief.js` (5 displeyli kabinet), `public/roles/R1_pubsafe/R1_pubsafe.js` (12 tuman 3D/2D xarita) va `public/roles/R2_yhxb/R2_yhxb.js` (SCADA yo‘laklar) modullarini yozib ber.
