"""75 ta savolni o'zbekcha ovozga aylantiradi (Microsoft Edge TTS, internet kerak).

O'rnatish: pip install edge-tts
Ishlatish: python tools/make_voice.py
So'ng:     node tools/build_slots.cjs
"""
import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
SARDOR, MADINA = "uz-UZ-SardorNeural", "uz-UZ-MadinaNeural"
# Har bir rol o'z xizmatidagi navbatchidan ma'lumot eshitadi
VOICES = {
    "R0_CHIEF": (SARDOR, "+6%", "-4Hz"),
    "R1_PUBSAFE": (SARDOR, "+10%", "+4Hz"),
    "R2_YHXB": (SARDOR, "+12%", "-10Hz"),
    "R3_INFO112": (MADINA, "+8%", "+0Hz"),
    "R4_LOGISTICS": (MADINA, "+4%", "-8Hz"),
}

# Qisqartmalar va belgilar o'qilishi (tartib muhim: uzunlari oldin)
SPOKEN = [
    ("Suv tashuvchi sisternalar va non/", "Suv sisternalari, non/"),
    ("102/112 va Axborot", "Bir yuz ikki, bir yuz o‘n ikki va axborot"),
    ("Monitor (Read-Only):", "Kuzatuv monitori:"),
    ("Shimoliy/Janubiy", "Shimoliy va Janubiy"),
    ("Qodiriya/Bo‘zsuv", "Qodiriya va Bo‘zsuv"),
    ("non/oziq-ovqat", "non va oziq-ovqat"),
    ("AYoQSh va metan (AGNKSh)", "Benzin va metan"),
    ("102/112", "bir yuz ikki va bir yuz o‘n ikki"),
    ("104/FVV", "gaz xizmati va FVV"),
    ("ta 103 tez yordam", "ta tez yordam mashinasi"),
    ("PQ-314 qarori", "Uch yuz o‘n to‘rtinchi qaror bo‘yicha amalingiz"),
    ("Qorasuv-6", "Qorasuv olti"),
    ("-10°C", "minus o‘n daraja"),
    ("60+ nafar", "oltmishdan ortiq"),
    ("suv sisternalari va non", "suv sisternalari, non"),
    ("issiq avtobus va 103", "issiq avtobus va tez yordam"),
    ("SSV dizel", "Sog‘liqni saqlash dizel"),
    ("60+", "oltmishdan ortiq"),
    ("5–6 nafar", "besh-olti nafar"),
    ("4-son", "to‘rtinchi son"),
    ("4-klinikada", "to‘rtinchi klinikada"),
    ("1-xabar", "birinchi xabar"),
    ("1-rasmiy", "Birinchi rasmiy"),
    ("2-blekaut", "ikkinchi blekaut"),
    ("220 kV", "ikki yuz yigirma kilovoltli"),
    ("3 km ga", "uch kilometrga"),
    ("R2 markaziy", "Yo‘l harakati xizmati markaziy"),
    ("R3 suv", "Axborot xizmati suv"),
    ("«104» gaz", "gaz"),
    ("RSHTYoIM", "shoshilinch tibbiy yordam markazi"),
    ("IIBB", "Shahar ichki ishlar bosh boshqarmasi"),
    ("YHXB", "Yo‘l harakati xavfsizligi"),
    ("IIO", "ichki ishlar"),
    ("FVV", "qutqaruv xizmati"),
    ("SSV", "sog‘liqni saqlash"),
    ("YPX", "yo‘l patruli"),
    ("PPX", "patrul xizmati"),
    ("JXX", "jamoat xavfsizligi"),
    ("HET", "elektr tarmoqlari"),
    ("SES", "sanitariya xizmati"),
    ("GES", "gidroelektr stansiyasi"),
    ("SOS", "yordam chaqiruvi"),
    ("TETRA", "Tetra"),
    ("Anti-feyk", "Feykka qarshi"),
    (" + ", " va "),
    ("112", "bir yuz o‘n ikki"),
    ("102", "bir yuz ikki"),
    ("103", "bir yuz uch"),
]


def spoken(text: str) -> str:
    for a, b in SPOKEN:
        text = text.replace(a, b)
    text = re.sub(r"(\d+)%", r"\1 foiz", text)
    text = re.sub(r"[«»]", "", text)
    text = text.replace(";", ",").replace("—", ",").replace("(", ", ").replace(")", "")
    # qo'shimchalar ajralib qolmasin: "foiz ga" -> "foizga"
    text = re.sub(r"(foiz|ikki|olti) (ga|da|ni)\b", r"\1\2", text)
    text = re.sub(r"\s+", " ", text).replace(" ,", ",").strip()
    return re.sub(r"(^|[.!?:] )(\w)", lambda m: m.group(1) + m.group(2).upper(), text)


async def make(text: str, role: str, out: Path) -> None:
    voice, rate, pitch = VOICES[role]
    part = out.with_suffix(".part")
    for attempt in range(4):
        try:
            await edge_tts.Communicate(spoken(text), voice, rate=rate, pitch=pitch).save(str(part))
            if part.stat().st_size < 3000:
                raise RuntimeError("fayl juda kichik")
            part.replace(out)
            return
        except Exception as err:
            if attempt == 3:
                raise RuntimeError(f"{out.name}: {err}") from err
            await asyncio.sleep(2 * (attempt + 1))


async def main() -> None:
    data = json.loads((ROOT / "data/blackout_b_model_full.json").read_text(encoding="utf-8"))
    jobs = [(r["prompt_short"], role, ROOT / "public" / r["audio_in"])
            for b in data["beats"] for role, r in b["roles"].items()]
    if "--text" in sys.argv:
        for text, role, out in jobs:
            print(out.stem, spoken(text))
        return
    gate = asyncio.Semaphore(3)

    async def run(job):
        async with gate:
            await make(*job)

    results = await asyncio.gather(*(run(j) for j in jobs), return_exceptions=True)
    errors = [r for r in results if isinstance(r, Exception)]
    print(f"Tayyor: {len(jobs) - len(errors)} / {len(jobs)}")
    for e in errors:
        print("XATO:", e)
    sys.exit(1 if errors else 0)


asyncio.run(main())
