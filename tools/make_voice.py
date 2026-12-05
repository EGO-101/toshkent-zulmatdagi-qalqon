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

from spoken_uz import spoken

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
