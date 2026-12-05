"""O'yindagi barcha 300 ta ovozni ElevenLabs orqali yaratadi va har bir rolning muhitiga joylaydi.

  75 ta kiruvchi xabar  (b01_r0_in.mp3 ...)    : navbatchi vaziyatni aytadi
 225 ta javob ovozi     (b01_r0_out_A.mp3 ...) : "Qabul qilindi. <variant tafsiloti>"

Har bir rolning o'z erkak ovozi bor (pastda VOICES). Ikki bosqich:
  1) ElevenLabs -> _media_xom/voice_raw/*.mp3  (toza ovoz; kredit faqat shu yerda ketadi)
  2) tools/voice_fx.py -> public/media/audio/*.mp3  (fon shovqini, ratsiya/telefon kanali)
Toza ovoz saqlanadi: matn yoki ovoz o'zgarmasa, qayta pul to'lanmaydi. Kredit tugasa,
keyingi oy qayta ishga tushiring: tayyorlari o'tkazib yuboriladi.

Ishlatish (PowerShell):
    $env:ELEVENLABS_API_KEY = "..."                     # elevenlabs.io -> Profile -> API keys
    python tools/make_voice_elevenlabs.py --estimate    # nechta fayl va belgi ketishini ko'rish
    python tools/make_voice_elevenlabs.py               # yaratish + muhitga joylash
    python tools/make_voice_elevenlabs.py --only b01    # faqat bitta tugun (sinov uchun)
    python tools/make_voice_elevenlabs.py --fx-only     # faqat fonni qayta qo'yish (bepul)
    node tools/build_slots.cjs                          # o'yin yangi ovozlarni ko'rishi uchun
"""
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from spoken_uz import spoken  # noqa: E402
from voice_fx import render  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "_media_xom/voice_raw"
MANIFEST = RAW / "manifest.json"

# Kalitni loyiha ildizidagi .env faylidan ham o'qiydi (git'ga tushmaydi): ELEVENLABS_API_KEY=...
_env = ROOT / ".env"
if _env.exists():
    for _line in _env.read_text(encoding="utf-8-sig").splitlines():
        _k, _, _v = _line.partition("=")
        if _k.strip() and not _k.strip().startswith("#") and _v:
            os.environ.setdefault(_k.strip(), _v.strip().strip('"').strip("'"))

MODEL = os.environ.get("ELEVENLABS_MODEL", "eleven_v3")  # o'zbek tilini qo'llaydi

# Har bir rolga alohida erkak ovozi (ElevenLabs hisobidagi ovozlar)
DEFAULT_VOICES = {
    "R0_CHIEF": "HiEQ5L9DnzMw9zy9JZmr",      # polkovnik R.I Sultanxo'jayev: qat'iy, buyruq ohangi
    "R1_PUBSAFE": "9IVN65LB5WxRinvKulIb",    # Shtab diktori: chuqur, jiddiy, 45 yosh
    "R2_YHXB": "KVUilCNbL9NXY8CoQo1a",       # YHXB inspektori: tez, lo'nda, 35-40 yosh
    "R3_INFO112": "HZwWZ6vevCFFVfZtDBLY",    # 112 operatori: xotirjam, aniq, 30 yosh
    "R4_LOGISTICS": "2g1qmW6mTtTqLbBvZrvp",  # Ta'minot boshlig'i: og'ir-vazmin bariton, 50 yosh
}
VOICES = {role: os.environ.get(f"ELEVENLABS_VOICE_{role[:2]}", v) for role, v in DEFAULT_VOICES.items()}
# Barqarorlik 1.0: o'zbekcha so'zlar aniqroq talaffuz qilinadi (sinovda "o'chdi" to'g'ri chiqdi)
SETTINGS = {"stability": 1.0, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True}


ONES = ["nol", "bir", "ikki", "uch", "toʻrt", "besh", "olti", "yetti", "sakkiz", "toʻqqiz"]
TENS = ["", "oʻn", "yigirma", "oʻttiz", "qirq", "ellik", "oltmish", "yetmish", "sakson", "toʻqson"]
# Rol kodlari ovozda xizmat nomi bilan aytiladi
ROLE_NAMES = {"R0": "shtab", "R1": "jamoat xavfsizligi", "R2": "yoʻl patruli",
              "R3": "axborot xizmati", "R4": "taʼminot xizmati"}


def number_words(n: int) -> str:
    """Butun sonni o'zbekcha so'z bilan yozadi (eleven_v3 raqamlarni ba'zan noto'g'ri o'qiydi: 60 -> 70)."""
    if n < 10:
        return ONES[n]
    parts = []
    if n >= 1000:
        parts.append(("" if n // 1000 == 1 else number_words(n // 1000) + " ") + "ming")
        n %= 1000
    if n >= 100:
        parts.append(f"{ONES[n // 100]} yuz")
        n %= 100
    if n >= 10:
        parts.append(TENS[n // 10])
        n %= 10
    if n:
        parts.append(ONES[n])
    return " ".join(parts)


def orthography(text: str) -> str:
    """Ovoz uchun matn: rasmiy oʻ/gʻ (U+02BB) va ʼ (U+02BC), rol kodlari va raqamlar so'z bilan."""
    text = re.sub(r"R0\s*[–-]\s*R4 ga|R1\s*[–-]\s*R4 ga", "barcha xizmatlarga", text)
    text = re.sub(r"\b(R[0-4]) ga\b", lambda m: ROLE_NAMES[m.group(1)] + "ga", text)
    text = re.sub(r"\b(R[0-4])\b", lambda m: ROLE_NAMES[m.group(1)], text)
    text = re.sub(r"(\d+)\s*%", r"\1 foiz", text)
    text = re.sub(r"\d+", lambda m: number_words(int(m.group())), text)
    text = re.sub(r"([oOgG])[‘’'`ʻ]", "\\1ʻ", text)
    return re.sub(r"(?<=\w)[’'`](?=\w)", "ʼ", text)


class OutOfCredits(Exception):
    pass


def jobs(only: str = ""):
    data = json.loads((ROOT / "data/blackout_b_model_full.json").read_text(encoding="utf-8"))
    for beat in data["beats"]:
        for role, r in beat["roles"].items():
            items = []
            if r.get("audio_in"):
                items.append((r["audio_in"], r["prompt_short"]))
            for opt in r["options"]:
                if opt.get("audio_out"):
                    items.append((opt["audio_out"], f"Qabul qilindi. {opt['detail']}"))
            for rel, text in items:
                if only and not Path(rel).name.startswith(only):
                    continue
                yield role, rel, orthography(spoken(text))


def fingerprint(role: str, text: str) -> str:
    return hashlib.sha1(f"{VOICES[role]}|{MODEL}|{SETTINGS['stability']}|{text}".encode()).hexdigest()[:16]


def tts(key: str, voice: str, text: str) -> bytes:
    body = json.dumps({"text": text, "model_id": MODEL, "voice_settings": SETTINGS}).encode()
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
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else ""
    missing_voice = [r for r, v in VOICES.items() if v.startswith("__")]
    if missing_voice:
        print(f"XATO: ovoz tanlanmagan: {missing_voice}", file=sys.stderr)
        return 1

    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {}
    all_jobs = list(jobs(only))
    todo = [
        (role, rel, text) for role, rel, text in all_jobs
        if manifest.get(Path(rel).name) != fingerprint(role, text) or not (RAW / Path(rel).name).exists()
    ]
    chars = sum(len(t) for _, _, t in todo)
    print(f"Jami: {len(all_jobs)} ta. ElevenLabs'dan olinadigan: {len(todo)} ta, ~{chars} belgi (kredit).")
    if "--estimate" in sys.argv:
        return 0

    done = 0
    if todo and "--fx-only" not in sys.argv:
        key = os.environ.get("ELEVENLABS_API_KEY")
        if not key:
            print("XATO: ELEVENLABS_API_KEY o'rnatilmagan.", file=sys.stderr)
            return 1
        RAW.mkdir(parents=True, exist_ok=True)
        for role, rel, text in todo:
            name = Path(rel).name
            try:
                audio = tts(key, VOICES[role], text)
            except OutOfCredits:
                print(f"Kredit tugadi. Tayyor: {done} / {len(todo)}. Keyinroq qayta ishga tushiring.")
                break
            except RuntimeError as err:
                print(f"XATO {name}: {err}", file=sys.stderr)
                continue
            if len(audio) < 3000:
                print(f"XATO {name}: fayl juda kichik", file=sys.stderr)
                continue
            part = RAW / (name + ".part")
            part.write_bytes(audio)
            part.replace(RAW / name)
            manifest[name] = fingerprint(role, text)
            MANIFEST.write_text(json.dumps(manifest, indent=1, sort_keys=True), encoding="utf-8")
            done += 1
            print(f"[{done}/{len(todo)}] ovoz: {name}")

    # Toza ovozni rol muhitiga joylash (bepul, har safar qayta qilinadi)
    mixed = 0
    for role, rel, _ in all_jobs:
        raw = RAW / Path(rel).name
        if not raw.exists():
            continue
        render(raw, role, ROOT / "public" / rel)
        mixed += 1
    print(f"Muhitga joylandi: {mixed} / {len(all_jobs)}. Endi: node tools/build_slots.cjs")
    return 0 if mixed == len(all_jobs) else 1


if __name__ == "__main__":
    raise SystemExit(main())
