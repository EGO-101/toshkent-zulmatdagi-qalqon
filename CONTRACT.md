# CONTRACT.md — 3 Tomonlama Interfeys Shartnomasi (v1.1)

## 1. Papka Egaligi (Hech kim boshqasining fayliga tegmaydi)
- **1-oyna (Backend & Logic):** `src/**`, `data/**`
- **2-oyna (Core Client, PTT & R3–R5):** `public/index.html`, `public/css/**`, `public/js/**`, `public/roles/R3_info112/**`, `public/roles/R4_logistics/**`, `public/roles/R5_instructor/**`
- **3-oyna (3D/Kabinet R0–R2 & Media):** `public/roles/R0_chief/**`, `public/roles/R1_pubsafe/**`, `public/roles/R2_yhxb/**`, `public/media/**`, `public/models/**`, `tools/**`

## 2. WebSocket va StateView Shartnomasi (1-oyna <-> 2-oyna)
- **Ulanish:** `ws://<location.hostname>:2567`, xona `blackout_tashkent`, join `{ role: RoleCode, callsign?: string }`.
- **Mijoz -> Server:**
  - `start_simulation` -> `{}` (faqat `R0_CHIEF`, `R5_INSTRUCTOR`)
  - `submit_decision` -> `{ key: "A" | "B" | "C" }`
  - `ptt_audio` -> `{ channel: 1 | 2 | 3 | 4, targetRole?: RoleCode, pcmBase64: string }`
  - `instructor_control` -> `{ action: "toggle_pause" | "force_resolve" | "inject_alert", text?: string }`
- **Server -> Mijoz:**
  - `beat_started` -> `{ beatId, title, simTime, promptShort, audioIn, videoSlot, options: [{ key, label, detail }] }` (`R5_INSTRUCTOR` uchun `{ beatId, title, allRoles, openIssues }`)
  - `decision_ack` -> `{ beatId, key, audioOut }`
  - `ptt_audio_in` -> `{ fromRole, channel, noiseLevel, pcmBase64 }`
  - `simulation_finished` -> `{ roomId, ending, metrics, casualtyState, casualtiesConfirmed, openIssues, resolvedIssues, decisions }`
- **StateView Maydonlari:**
  - Umumiy: `status`, `beatIndex`, `currentBeatId`, `phase`, `simClock`, `temperatureC`, `beatTimerSec`, `paused`, `commsNoiseLevel`, `prosecutorWarning`, `activeAlertBanner`, `casualtyState`, `casualtiesConfirmed`, `finalEndingCode`, `players`, `districts`
  - `R0_CHIEF` (+`R5`): `humanSafety`, `utilityStability`, `publicTrust`, `legality`, `resourceReserve`, `staffFatigue`
  - `R1_PUBSAFE` (+`R0`, `R5`): `districts[id].crowdSize`, `crowdTension`, `lootingActive`
  - `R2_YHXB` (+`R5`): `convoys[id]` (`convoyId`, `label`, `targetDistrict`, `etaMinutes`, `escortActive`, `status`)
  - `R3_INFO112` (+`R5`): `calls112[]` (`callId`, `districtId`, `severity`, `summary`, `ttlSeconds`, `routedTo`)
  - `R4_LOGISTICS` (+`R5`): `iibbLogistics` (`hqGeneratorMinutes`, `districtGeneratorsAvg`, `patrolFuelLiters`, `tetraBatteriesReady`, `shiftCateringActive`), `hospitals[id]` (`id`, `name`, `dieselMinutesLeft`, `status`), `interagencyRequests[]` (`reqId`, `targetAgency`, `requestType`, `status`, `etaMinutes`, `escortLinkedR2`, `guardLinkedR1`)

## 3. Frontend Plagin API Shartnomasi (2-oyna <-> 3-oyna)
- `public/index.html` `#role-workspace` konteynerini yaratadi va URL `?role=...` ga mos modulni yuklaydi:
  - `R0_CHIEF` -> `roles/R0_chief/R0_chief.js`
  - `R1_PUBSAFE` -> `roles/R1_pubsafe/R1_pubsafe.js`
  - `R2_YHXB` -> `roles/R2_yhxb/R2_yhxb.js`
  - `R3_INFO112` -> `roles/R3_info112/R3_info112.js`
  - `R4_LOGISTICS` -> `roles/R4_logistics/R4_logistics.js`
  - `R5_INSTRUCTOR` -> `roles/R5_instructor/R5_instructor.js`
- Har bir rol moduli quyidagi global obyektga ulanadi:
  ```javascript
  window.RoleModules = window.RoleModules || {};
  window.RoleModules["R0_CHIEF"] = {
    mount(containerEl, ctx) {},
    onState(state) {},
    onBeat(beatPayload) {},
    onDecisionAck(ackPayload) {},
    unmount() {}
  };
  ```
- `2-oyna` (`net.js`) har bir modulga `ctx` obyektini uzatadi:
  - `ctx.role` — joriy rol kodi (`"R0_CHIEF"` ... `"R5_INSTRUCTOR"`)
  - `ctx.state` — Colyseus xonasining joriy holati
  - `ctx.send(type, payload)` — serverga WebSocket xabari yuborish
  - `ctx.playMedia({ videoSlot, audioIn, audioOut })` — video/audio mavjud bo‘lsa o‘ynatadi, yo‘q bo‘lsa xatosiz qora taktik kadr ko‘rsatadi
  - `ctx.ptt` — `{ setChannel(1..4), startTalk(), stopTalk() }`

## 4. Media va 3D Fayl Nomlash Standarti (1-oyna JSON <-> 3-oyna Media)
- Video: `public/media/video/b{01..15}_{slug}.mp4`
- Audio: `public/media/audio/b{01..15}_r{0..4}_in.mp3`, `public/media/audio/b{01..15}_r{0..4}_out_{A|B|C}.mp3`
- SFX: `public/media/audio/sfx/{amb_city.mp3, bed_tension.mp3, _ptt_click.wav, sfx_confirm.mp3}`
- Kabinet: `public/media/room/*` | 3D modellar: `public/models/*.glb`

## 5. v2.1 qo‘shimchalari
- Mijoz -> Server: `role_action` -> `{ action, payload }`. Server -> Mijoz: `action_result`, `notice`, `role_log` (R5), `session_reset`.
- Amallar: R0 `directive`; R1 `set_forces`; R2 `set_escort`; R3 `route_112_call`, `activate_tetra`, `publish_bulletin`, `rumor_action`; R4 `confirm_fact`, `prepare`.
- `instructor_control` ga `new_session` qo‘shildi. `beat_started` da `submittedKey` bor. A/B/C tartibi har o‘yinda aralashtiriladi.
- `commsNoiseLevel`: 0..1. `VIEW_TAG` qiymatlari faqat 2 ning darajalari bo‘lishi shart (aks holda maxfiy maydonlar boshqa rolga ko‘rinadi).
- Qaror tugmalari barcha rollar uchun pastki umumiy panelda (`net.js`).
