"""Toza (xom) ovozni rolga mos muhitga joylaydi: fon shovqini, aloqa kanali, ratsiya tovushlari.

Har bir rol o'z joyidan gapiradi:
    R0_CHIEF      shtab xonasi: keng polosa, shtab shovqini
    R1_PUBSAFE    Tetra ratsiya: tor polosa, shahar shovqini, shitirlash, squelch
    R2_YHXB       ko'chadagi ratsiya: tor polosa, tirbandlik va shahar, squelch
    R3_INFO112    112 call-markaz garniturasi: o'rta polosa, operatorlar zali
    R4_LOGISTICS  telefon liniyasi: tor polosa, generator g'uvillashi

Ovoz -16 LUFS ga, fon undan ~18-22 dB pastga keltiriladi: gap doim aniq eshitiladi.
O'yin ovoz yangraganda o'z shahar fonini pasaytiradi (Sound.duck), shuning uchun ular to'qnashmaydi.

Ishlatish: python tools/voice_fx.py XOM.mp3 ROL CHIQISH.mp3
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SFX = ROOT / "public/media/audio/sfx"

LEAD, TAIL = 0.45, 0.55  # gapdan oldin va keyin fon eshitiladigan soniyalar

# Aloqa kanali (ovozga ham, mikrofonga tushgan fonga ham qo'llanadi)
RADIO = "highpass=f=380,lowpass=f=3100,acompressor=threshold=-22dB:ratio=6:attack=4:release=90:makeup=3,asoftclip=type=tanh:threshold=0.6"
PHONE = "highpass=f=300,lowpass=f=3400,acompressor=threshold=-20dB:ratio=4:attack=6:release=120:makeup=2,asoftclip=type=atan:threshold=0.8"
HEADSET = "highpass=f=140,lowpass=f=6800,acompressor=threshold=-20dB:ratio=3:attack=8:release=150:makeup=2"
ROOM = "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=200:makeup=1.5"

ROLES = {
    "R0_CHIEF": {
        "chain": ROOM,
        "voice_fx": "",  # aks-sado yoq: polkovnik ovozi aniq qolsin, xona fondan seziladi
        "beds": [("amb_room.mp3", 0.0)],
        "noise": ("brown", -52),
        "bed_lufs": -38,
        "squelch": False,
    },
    "R1_PUBSAFE": {
        "chain": RADIO,
        "voice_fx": "",
        "beds": [("amb_city.mp3", 0.0)],
        "noise": ("pink", -44),
        "bed_lufs": -34,
        "squelch": True,
    },
    "R2_YHXB": {
        "chain": RADIO,
        "voice_fx": "",
        "beds": [("amb_city.mp3", 0.0), ("sfx_tirbandlik.mp3", -4.0)],
        "noise": ("pink", -43),
        "bed_lufs": -32,
        "squelch": True,
    },
    "R3_INFO112": {
        "chain": HEADSET,
        "voice_fx": "aecho=0.9:0.5:11:0.05",  # garnitura, yaqin mikrofon
        "beds": [("amb_room.mp3", 0.0)],
        "noise": ("pink", -56),
        "bed_lufs": -37,
        "squelch": False,
    },
    "R4_LOGISTICS": {
        "chain": PHONE,
        "voice_fx": "",
        "beds": [("amb_room.mp3", 0.0)],
        "noise": ("white", -50),
        "hum": -40,  # generator g'uvillashi (100 Gs)
        "bed_lufs": -35,
        "squelch": False,
    },
}


def ffmpeg_bin() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    links = Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft/WinGet/Links/ffmpeg.exe"
    if links.exists():
        return str(links)
    for p in (Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft/WinGet/Packages").glob("Gyan.FFmpeg*/**/bin/ffmpeg.exe"):
        return str(p)
    raise SystemExit("XATO: ffmpeg topilmadi. O'rnatish: winget install Gyan.FFmpeg")


def duration(path: Path) -> float:
    ff = Path(ffmpeg_bin())
    probe = str(ff.with_name(ff.name.replace("ffmpeg", "ffprobe")))
    out = subprocess.run(
        [probe, "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


def render(raw: Path, role: str, out: Path) -> None:
    cfg = ROLES[role]
    total = LEAD + duration(raw) + TAIL
    args = [ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y", "-i", str(raw)]
    for name, _ in cfg["beds"]:
        args += ["-stream_loop", "-1", "-i", str(SFX / name)]
    n = 1 + len(cfg["beds"])
    if cfg["squelch"]:
        args += ["-i", str(SFX / "_ptt_click.wav"), "-i", str(SFX / "_sq_out.wav")]

    lead_ms = int(LEAD * 1000)
    f = []
    # Ovoz: mono, kanal, -16 LUFS, gap boshidan oldin pauza
    voice = f"[0:a]aformat=channel_layouts=mono,aresample=44100,{cfg['chain']}"
    if cfg["voice_fx"]:
        voice += f",{cfg['voice_fx']}"
    voice += f",loudnorm=I=-16:TP=-2:LRA=7,aresample=44100,adelay={lead_ms},apad=whole_dur={total:.3f},asetpts=N/SR/TB[v]"
    f.append(voice)

    # Fon: joy shovqini + elektr shovqini (+ g'uvillash), bir xil kanaldan o'tadi
    bed_labels = []
    for i, (_, gain) in enumerate(cfg["beds"], start=1):
        f.append(f"[{i}:a]aformat=channel_layouts=mono,aresample=44100,atrim=0:{total:.3f},volume={gain}dB[b{i}]")
        bed_labels.append(f"[b{i}]")
    color, level = cfg["noise"]
    f.append(f"anoisesrc=c={color}:r=44100:a=1:d={total:.3f},volume={level}dB[nz]")
    bed_labels.append("[nz]")
    if "hum" in cfg:
        f.append(f"sine=f=100:r=44100:d={total:.3f},volume={cfg['hum']}dB[hum]")
        bed_labels.append("[hum]")
    f.append(
        f"{''.join(bed_labels)}amix=inputs={len(bed_labels)}:normalize=0,{cfg['chain']},"
        f"loudnorm=I={cfg['bed_lufs']}:TP=-9:LRA=5,aresample=44100,"
        f"afade=t=in:d=0.25,afade=t=out:st={total - 0.3:.3f}:d=0.3,asetpts=N/SR/TB[bed]"
    )

    mix = ["[v]", "[bed]"]
    if cfg["squelch"]:
        # Tugma bosildi (boshida) va qo'yib yuborildi (oxirida)
        f.append(f"[{n}:a]aformat=channel_layouts=mono,aresample=44100,volume=-10dB[ptt]")
        sq_at = int((total - TAIL + 0.1) * 1000)
        f.append(f"[{n + 1}:a]aformat=channel_layouts=mono,aresample=44100,{RADIO},volume=-14dB,adelay={sq_at}[sq]")
        mix += ["[ptt]", "[sq]"]
    f.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.89,asetpts=N/SR/TB[out]")

    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_name(out.stem + ".tmp.mp3")
    args += ["-filter_complex", ";".join(f), "-map", "[out]", "-t", f"{total:.3f}",
             "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "128k", str(tmp)]
    subprocess.run(args, check=True)
    tmp.replace(out)


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[2] not in ROLES:
        print(__doc__)
        raise SystemExit(1)
    render(Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3]))
