#!/usr/bin/env python3
"""
tools/audit_media.py — 3-oyna Media-Slot Audit Skripti
data/blackout_b_model_full.json dagi barcha 15 tugun (B01–B15) va 5 rol uchun
video_slot, audio_in, audio_out hamda global_media fayllarini tekshiradi.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "data" / "blackout_b_model_full.json"
PUBLIC_DIR = ROOT / "public"


def collect_slots(data: dict) -> list[tuple[str, str]]:
    slots = []
    for beat in data.get("beats", []):
        bid = beat.get("beat_id", "UNKNOWN")
        gm = beat.get("global_media", {})
        for k, v in gm.items():
            if v:
                slots.append((f"{bid}.global.{k}", v))
        for role_id, rdata in beat.get("roles", {}).items():
            for k in ("video_slot", "audio_in"):
                if rdata.get(k):
                    slots.append((f"{bid}.{role_id}.{k}", rdata[k]))
            for opt in rdata.get("options", []):
                if opt.get("audio_out"):
                    slots.append((f"{bid}.{role_id}.opt_{opt.get('key')}.audio_out", opt["audio_out"]))
    return slots


def main() -> int:
    if not DATA_FILE.exists():
        print(f"[XATO] Topilmadi: {DATA_FILE}", file=sys.stderr)
        return 1

    with DATA_FILE.open("r", encoding="utf-8") as f:
        data = json.load(f)

    slots = collect_slots(data)
    unique_paths = sorted(set(path for _, path in slots))

    present = []
    missing = []
    for rel in unique_paths:
        full = PUBLIC_DIR / rel
        if full.exists() and full.stat().st_size > 0:
            present.append(rel)
        else:
            missing.append(rel)

    print(f"=== TOSHKENT: ZULMATDAGI QALQON — MEDIA AUDIT ===")
    print(f"Jami slot murojaatlari : {len(slots)}")
    print(f"Noyob media fayllar    : {len(unique_paths)}")
    print(f"Mavjud (OK)            : {len(present)}")
    print(f"Yetishmayotgan         : {len(missing)}")

    if missing:
        print("\nYetishmayotgan fayllar (dastlabki 20 ta):")
        for m in missing[:20]:
            print(f"  - public/{m}")

    manifest_path = PUBLIC_DIR / "media" / "manifest_mp.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    with manifest_path.open("w", encoding="utf-8") as mf:
        json.dump(
            {
                "total_slots": len(slots),
                "unique_files": len(unique_paths),
                "present": present,
                "missing": missing,
            },
            mf,
            ensure_ascii=False,
            indent=2,
        )
    print(f"\nManifest saqlandi: {manifest_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
