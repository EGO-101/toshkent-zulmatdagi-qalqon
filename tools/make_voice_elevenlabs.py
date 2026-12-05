"""Hali yo'q ovozlarni ElevenLabs orqali yaratadi (225 ta javob ovozi: b01_r0_out_A.mp3 ...).

Qaror tanlanganda o'yinchi navbatchining tasdiq ovozini eshitadi: "Qabul qilindi. <variant tafsiloti>".
Bor fayllar o'tkazib yuboriladi, shuning uchun kredit tugasa, keyingi oy yana ishga tushirsangiz davom etadi.

Ishlatish (PowerShell):
    $env:ELEVENLABS_API_KEY = "..."         # elevenlabs.io -> Profile -> API keys
    python tools/make_voice_elevenlabs.py --estimate   # nechta fayl va belgi ketishini ko'rish
    python tools/make_voice_elevenlabs.py              # yaratish
    node tools/build_slots.cjs                         # o'yin yangi ovozlarni ko'rishi uchun

Kiruvchi ovozlar (b01_r0_in.mp3 ...) yo'q bo'lsa, ular ham yaratiladi.
Ovozni almashtirish: ELEVENLABS_VOICE_R0 ... ELEVENLABS_VOICE_R4 muhit o'zgaruvchilari.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from spoken_uz import spoken  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
MODEL = os.environ.get("ELEVENLABS_MODEL", "eleven_v3")  # o'zbek tilini qo'llaydi
# Hisobingizdagi ovozlar: "polkovnik R.I Sultanxo'jayev" va "Shtab diktori"
COLONEL, ANNOUNCER = "HiEQ5L9DnzMw9zy9JZmr", "9IVN65LB5WxRinvKulIb"
DEFAULT_VOICES = {
    "R0_CHIEF": COLONEL,
    "R1_PUBSAFE": ANNOUNCER,
    "R2_YHXB": COLONEL,
    "R3_INFO112": ANNOUNCER,
    "R4_LOGISTICS": ANNOUNCER,
}
VOICES = {role: os.environ.get(f"ELEVENLABS_VOICE_{role[:2]}", v) for role, v in DEFAULT_VOICES.items()}


class OutOfCredits(Exception):
    pass


def jobs():
    data = json.loads((ROOT / "data/blackout_b_model_full.json").read_text(encoding="utf-8"))
    for beat in data["beats"]:
        for role, r in beat["roles"].items():
            if r.get("audio_in"):
                yield role, r["audio_in"], r["prompt_short"]
            for opt in r["options"]:
                if opt.get("audio_out"):
                    yield role, opt["audio_out"], f"Qabul qilindi. {opt['detail']}"


def tts(key: str, voice: str, text: str) -> bytes:
    body = json.dumps({"text": text, "model_id": MODEL, "language_code": "uz"}).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
        data=body,
        headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"},
    )
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as res:
                return res.read()
        except urllib.error.HTTPError as err:
            detail = err.read().decode("utf-8", "replace")
            if "quota" in detail.lower():
                raise OutOfCredits(detail) from err
            if err.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(5 * (attempt + 1))
                continue
            raise RuntimeError(f"HTTP {err.code}: {detail[:300]}") from err
    raise RuntimeError("javob olinmadi")


def main() -> int:
    todo = [(role, rel, spoken(text)) for role, rel, text in jobs() if not (ROOT / "public" / rel).exists()]
    chars = sum(len(t) for _, _, t in todo)
    print(f"Yo'q ovozlar: {len(todo)} ta, taxminan {chars} belgi (ElevenLabs krediti).")
    if "--estimate" in sys.argv or not todo:
        return 0
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        print("XATO: ELEVENLABS_API_KEY o'rnatilmagan.", file=sys.stderr)
        return 1
    done = 0
    for role, rel, text in todo:
        out = ROOT / "public" / rel
        try:
            audio = tts(key, VOICES[role], text)
        except OutOfCredits:
            print(f"Kredit tugadi. Tayyor: {done} / {len(todo)}. Keyinroq qayta ishga tushiring.")
            return 2
        except RuntimeError as err:
            print(f"XATO {out.name}: {err}", file=sys.stderr)
            continue
        if len(audio) < 3000:
            print(f"XATO {out.name}: fayl juda kichik", file=sys.stderr)
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        part = out.with_suffix(".part")
        part.write_bytes(audio)
        part.replace(out)
        done += 1
        print(f"[{done}/{len(todo)}] {out.name}")
    print(f"Tayyor: {done} / {len(todo)}. Endi: node tools/build_slots.cjs")
    return 0 if done == len(todo) else 1


if __name__ == "__main__":
    raise SystemExit(main())
