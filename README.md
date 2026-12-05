# Toshkent: Zulmatdagi Qalqon — v3.0

## Boshqa kompyuterga o‘rnatish
1. `tarqatish/ZulmatdagiQalqon-Ornatish.exe` faylini fleshkaga ko‘chiring (Windows 10/11, 64-bit).
2. Yangi kompyuterda uni oching. Internet, Node.js yoki boshqa dastur kerak emas.
3. Windows himoyasi chiqsa: «Подробнее» / «More info» → «Выполнить в любом случае» / «Run anyway» (fayl raqamli imzolanmagan).
4. Tarmoq ruxsati so‘ralganda «Ha» ni bosing. Rad etsangiz, dastur faqat shu kompyuterda ishlaydi.
5. Dastur o‘zi ochiladi. Boshqa qurilmalar kirish ekranidagi QR-kodni skanerlaydi.

- Joyi: `%LOCALAPPDATA%\ZulmatdagiQalqon`. O‘chirish: Windows «Ilovalar» ro‘yxatidan.
- Yangilash: yangi `.exe` ni ustidan ishga tushiring. Hisobotlar va qo‘shilgan media saqlanadi, eski `balance.json` nusxasi `balance_eski.json` bo‘lib qoladi.
- Qayta yig‘ish: `powershell -ExecutionPolicy Bypass -File tools\ornatuvchi\build.ps1`

## Internetga joylash
Server `ONLINE=1` bilan ishga tushsa, har tashrif buyuruvchi alohida xona oladi (`?r=abcde`), jamoa shu havola bilan qo‘shiladi, hisobotlar diskka yozilmaydi. Render.com sozlamasi: `render.yaml`.

## Tillar
O‘zbek (lotin), o‘zbek (kirill), rus, ingliz. Lug‘at: `public/i18n/dict_ui.js` va `dict_scenario.js`. Kirill yozuvi avtomatik hosil bo‘ladi. Ovozlar o‘zbekcha.

# Ishlab chiquvchilar uchun

Ushbu arxiv **1-oyna (Backend + 15 tugunli ssenariy + RippleEngine)** to‘liq tayyorlangan va **2-oyna** hamda **3-oyna** ishtirokchilari o‘z modullarini to‘g‘ridan-to‘g‘ri joylashi uchun moslashtirilgan yagona loyiha papkasidir.

## Arxiv ichidagi asosiy hujjatlar
- `SPEC.md` — Loyihaning to‘liq bosh spetsifikatsiyasi (B-model, qonunlar, 5 bosqich, 15 tugun, 8 yakun).
- `CONTRACT.md` — 3 tomonlama qat’iy texnik shartnoma (papka egaligi, WebSocket xabarlari, `StateView` maydonlari, `window.RoleModules` plagin API).
- `3_OYNA_UCHUN_PROMPTLAR.md` — 1-, 2- va 3-Gemini oynalariga tashlanadigan tayyor kirish promptlari.
- `SYNC_LOG.md` — 3 jamoa a’zosining kunlik ish holati jurnali.

## Serverni ishga tushirish
1. Papkani ochib **`ISHGA_TUSHIRISH.bat`** faylini ishga tushiring (`npm install` + `npm run dev`).
2. Server `http://localhost:2567` da 15 ta tugun (`B01–B15`) va `RippleEngine` bilan tayyor holatda ishlaydi.

## v2.1 da o‘zgarganlar
- Boshqa kompyuterlar `https://<server IP>:2568` orqali kiradi. Brauzer birinchi marta ogohlantirsa, "Qo‘shimcha → Davom etish" bosiladi. Ratsiya mikrofoni faqat HTTPS da ishlaydi.
- Baholashni sozlash: `data/balance.json`, tekshirish: `npm run balance`.
- Testlar: `npm test`. Yig‘ish: `npm run build`, so‘ng `npm start`.
- Har bir mashg‘ulot hisoboti `data/aar/` papkasiga yoziladi.

- Ovozlar (300 ta, har rolga alohida erkak ovozi va o‘z muhit shovqini): `python tools/make_voice_elevenlabs.py` (`ELEVENLABS_API_KEY` va `winget install Gyan.FFmpeg` kerak). Toza ovozlar `_media_xom/voice_raw` da saqlanadi; fonni qayta sozlash bepul: `--fx-only`. Rol muhitlari: `tools/voice_fx.py`.
- Vaqtinchalik rasmlar: `public/media/images`, asl nusxalar `_media_xom`. Haqiqiy video yoki ovoz qo‘ygach `node tools/build_slots.cjs` ni ishga tushiring.

## Rasm va videolarni qo‘yish
1. `PROMPTLAR.md` dagi prompt bilan rasm yarating va `public/media/images/slots/` ga o‘sha nom bilan saqlang (jpg, png yoki webp).
2. Videoni `public/media/video/` ga o‘sha nom bilan `.mp4` qilib saqlang. Video bo‘lsa, rasm o‘rniga u o‘ynaydi.
3. Serverni qayta ishga tushiring: fayllar o‘zi topiladi. Yetishmayotganlar ro‘yxati: `node tools/build_slots.cjs --yoq`.

## 3D Toshkent xaritasi (R1)
- Kod: `public/roles/R1_pubsafe/map3d.js`, ma’lumot: `public/models/tashkent.json`, kutubxona: `public/js/vendor/` (three.js 0.170). Internet kerak emas.
- Ma’lumot © OpenStreetMap contributors (ODbL). Qayta yasash: `python tools/build_map.py <osm_papka>`.
- Klaviatura: `W` `A` `S` `D` yoki strelkalar — surish, `+`/`-` — yaqin/uzoq, `Q`/`E` — aylantirish, `PageUp`/`PageDown` — qiyalik, `H` — butun shahar.
