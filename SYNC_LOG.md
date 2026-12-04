# SYNC_LOG.md — 3 Jamoa Kundalik Sinxronizatsiya Jurnali

## [2026-12-01] Boshlang'ich Unified v2.0 Baza
- **1-oyna (Backend & Logic):** Tayyor. To'liq 15 tugunli (`B01–B15`, 75 qaror) B-model JSON (`data/blackout_b_model_full.json`), `RippleEngine.ts`, `BlackoutState.ts` (`StateView`) va `BlackoutRoom.ts` ishlayapti (`npm run dev` -> port `2567`).
- **2-oyna (Core Client, PTT & R3–R5):** Kutilmoqda. `public/index.html`, `public/css/tactical.css`, `public/js/net.js`, `public/js/ptt.js`, `public/roles/R3_info112/R3_info112.js`, `R4_logistics/R4_logistics.js`, `R5_instructor/R5_instructor.js` yozilib shu papkaga joylanadi.
- **3-oyna (3D/Kabinet R0–R2 & Media):** Kutilmoqda. `public/roles/R0_chief/R0_chief.js`, `R1_pubsafe/R1_pubsafe.js`, `R2_yhxb/R2_yhxb.js` hamda `public/media/*` fayllari shu papkaga joylanadi.

## [2026-12-02] v2.1
- Server, baholash, ssenariy matni, 6 rol ekrani va ratsiya xatolari tuzatildi. 14 avtomatik test.
