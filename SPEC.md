# SPEC.md — «Toshkent: Zulmatdagi Qalqon» (B-Model v1.0)

## 1. Loyiha Maqsadi va Umumiy Parametrlar
- **Nomi:** «Toshkent: Zulmatdagi Qalqon» — megapolisda to‘liq kommunal-energetika kollapsi yuz berganda IIO boshqaruv qarorlarini mashq qiluvchi 5+1 kishilik ko‘p o‘yinchili (multiplayer) shtab-taktik simulyatori.
- **Muhit:** Node.js 20+ / TypeScript / Colyseus 0.18 avtoritar serveri; internetsiz lokal tarmoqda (LAN, port `2567`) ishlaydi.
- **Vaqt ko‘lami:** 72 shartli soat (2026-yil 17-noyabr 18:30 dan 20-noyabr 18:30 gacha), 5 operativ bosqich, 15 markaziy tugun (`B01–B15`), jami 75 ta o‘zaro bog‘liq qaror (real o‘quv vaqtida 90–120 daqiqa).
- **Fabula (Compound Blackout):** Noyabr kechasi (-4°C dan tunda -11°C gacha). Toshkent 500 kV halqa liniyalaridan biri ta’mirda turgan paytda Sirdaryo–Toshkent yo‘nalishi va 220 kV podstansiyalarda (`Yuksak`, `Ozodlik`, `Keles`, `Qo‘yliq`) kaskad qisqa tutashuv yuz beradi; BESS zaxirasi tugab, gaz bosimi tushadi. Bir vaqtda elektr, 50 bekatli metro, liftlar, `Qodiriya`/`Bo‘zsuv` suv nasoslari, isitish qozonxonalari va mobil aloqa uziladi.

## 2. Yuridik B-Model (100% Sof IIBB Ichki Boshqaruvi)
- Barcha 5 faol o‘yinchi faqat Toshkent shahar IIBB rahbarlari; tashqi idoralar (`Hokimiyat`, `FVV`, `SSV`, `MET/HET`, `Suv ta’minoti`, `Hududgaz`, `Milliy gvardiya`) serverdagi NPC-shtabdir.
- **Qat’iy vakolat chegarasi:** IIO tashqi organlarga **buyruq bermaydi** — barcha interfeys tugmalari va matnlarda faqat **«Shtab so‘rovi / Muvofiqlashtirish / Hamkorlik rejasi»** yoziladi.
- **Majburiy normativ asoslar:**
  1. `O‘RQ-790` (17.08.2022, 38-modda): FV da jamoat xavfsizligi, xabardor qilishda ko‘mak, YHX va qarovsiz mol-mulkni qo‘riqlash.
  2. `O‘RQ-737` (15.12.2021) — **1-huquqiy tuzoq (`B10`):** Kommunal FV avtomatik konstitutsiyaviy «favqulodda holat» emas. Komendantlik soati faqat Prezident Farmoni (72 soatda Oliy Majlis tasdig‘i) bilan joriy etiladi. Noqonuniy komendantlik soati -> `illegal_curfew_flag = true` -> **E7** finali.
  3. `O‘RQ-407` (16.09.2016, 21–24-moddalar) — **2-huquqiy tuzoq (`B12`):** Ko‘p odam to‘plangan joyda o‘qotar qurol ishlatish hamda homilador ayollar, nogironligi yaqqol ko‘rinib turganlar va voyaga yetmaganlarga kuch/maxsus vosita qo‘llash taqiqlanadi (`firearm_crowd_flag = true` -> **E8** finali).
  4. `VMQ-171` (29.04.2023) va `VMQ-370` (07.07.2026): FVDT idoralararo hamkorlik qoidalari.
  5. `PQ-314` (04.09.2026, kuchga kirishi 05.09.2026): «112» turar joy chaqiruvlari (`B09`), «Turli vazifalar – yagona vakolat» (PPX tirbandlikni ochadi, YPX tartib saqlaydi — `B04`), aholi bilan ochiq muloqot.

## 3. 5+1 Rollar va Alohida Interfeys Arxetipi
1. **`R0_CHIEF` — Toshkent shahar IIBB Boshlig‘i:** 5 displeyli kinematografik kabinet (`matrix3d` + okklyuziya qatlami), 6 global metrika barometri, smena rotatsiyasi, Prokuratura ogohlantirish chizig‘i.
2. **`R1_PUBSAFE` — IIBB boshlig‘i o‘rinbosari — JXX boshlig‘i:** 12 tuman 3D/2D Toshkent xaritasi (Zulmat/Tiklanish yorug‘ligi), PPX/profilaktika/dron kuchlari taqsimoti, tinch muloqot va nuqtali ig‘vogar ajratish paneli.
3. **`R2_YHXB` — IIBB JXX YHXB boshlig‘i:** Shoh ko‘chalar, 20 chorraha, 5 metro tutashuv bekati, AYoQSh/AGNKSh navbatlari va tez yordam/dizel kolonnalari uchun «Yashil yo‘lak» SCADA xaritasi.
4. **`R3_INFO112` — 102/112 Navbatchilik, AT-Aloqa va Axborot xizmati:** 3 ustunli terminal — (1) `102/112` SOS triyaj; (2) TETRA/uyali signal % + Telegram dipfeyk radari; (3) 4 savolli 2 soatlik oflayn byulleten (tasdiqlanmagan tiklanish va’dasi taqiqlanadi).
5. **`R4_LOGISTICS` — IIBB MTT va Shtablararo aloqa boshlig‘i:** Ikki zonali pult — **Chap zona (Buyruq):** IIBB/12 tuman generatorlari, patrul yonilg‘isi, TETRA batareya, smena ovqati; **O‘ng zona (Read-Only kuzatuv):** shifoxona dizeli, `Qodiriya`/`Bo‘zsuv` suvi, 220 kV podstansiya holati + tashqi idoralarga shtab talabnomasi.
6. **`R5_INSTRUCTOR` — O‘qituvchi / Shtab moderatori:** God-Mode kuzatuv, pauza/majburiy yechim, *Dynamic Inject* va yakuniy AAR hisoboti.

## 4. 5 Bosqich, 15 Tugun (`B01–B15`) va 8 Yakun (`E1–E8`)
- **I bosqich (0–15 daq):** `B01` Blekaut va TETRA zaxira aloqa; `B02` 50 metro bekati va 45 lift SOS; `B03` 30 daqiqalik 5 topshiriq va muddatsiz 1-rasmiy bayonot.
- **II bosqich (15–60 daq):** `B04` Markaziy chorrahalar kollapsi (`PQ-314`); `B05` RSHTYoIM va 4-klinika dizel taymeri + Yashil yo‘lak; `B06` 12 tuman xavf xaritasi va gaz-yong‘in ogohlantirishi.
- **III bosqich (1–6 soat):** `B07` `Qodiriya`/`Bo‘zsuv` to‘xtashi va 24 yordam punkti (Olmazor/Yunusobod/Shayxontohur ustuvorligi); `B08` Aloqa 28% + Telegram dipfeyk raddiyasi + 2 soatlik byulleten; `B09` Tungi -10°C, Qorasuv-6 gulxanlari va yolg‘iz keksalar (`PQ-314`).
- **IV bosqich (6–24 soat):** `B10` Yunusobod HET noroziligi (`O‘RQ-737` tuzog‘i); `B11` 18 soatlik charchoq + 3 smenali rotatsiya + tungi marodyorlik; `B12` Suv navbatidagi mushtlashuv (`O‘RQ-407` tuzog‘i) va Yakkasaroy gaz sizishi.
- **V bosqich (24–72 soat):** `B13` Chorvoq GES / 220 kV `black-start` va 2-blekaut xavfi; `B14` Gaz va qozonxonalarni qayta yoqish uyma-uy reydi; `B15` Barqarorlashtirish va 72 soatlik AAR yakuni.
- **Matematika va Yakunlar:** 6 metrika (`humanSafety:76`, `utilityStability:18`, `publicTrust:66`, `legality:100`, `resourceReserve:88`, `staffFatigue:18`). Har tugunda charchoq `+3.2`, rotatsiyada `-5.2`; `staffFatigue > 72` bo‘lsa ijobiy effektlar `0.70x`. **8 yakun:** `E1` Ideal barqarorlashtirish, `E2` Nazorat ostidagi tiklanish, `E3` Qimmatga tushgan barqarorlashtirish, `E4` Uzaygan blekaut, `E5` Ijtimoiy norozilik eskalatsiyasi, `E6` Gumanitar kollaps, `E7` Huquqiy vakolat inqirozi, `E8` Kritik falokat.

## 5. Dizayn va Media Standarti
- **Palitra:** Qora `#0B0D10`, Panel `#14181F`, Oq `#F4F6F8`, Signal Qizil `#E5242A`.
- **Minimal matn:** Asosiy ekranda faqat 1 qator qisqa savol (`promptShort`) va 3 ta 4–6 so‘zlik tugma (`label`); batafsil matn (`detail`) faqat hoverda. Asosiy kanal — video, audio (350–3000 Gts PTT radio filtri, `-16 LUFS`) va 3D/SCADA xarita.
