import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { type BlackoutRoomState, Facility, Junction } from "../schema/BlackoutState.js";
import { RippleEngine } from "./RippleEngine.js";

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/models/facilities.json");

interface FacilityInfo { id: string; kind: string; name: string; district: string }
interface JunctionInfo { id: string; name: string; corridor: string }
const info: { facilities: FacilityInfo[]; junctions: JunctionInfo[] } = JSON.parse(fs.readFileSync(FILE, "utf-8"));

export const FACILITIES = new Map(info.facilities.map((f) => [f.id, f]));
export const JUNCTIONS = new Map(info.junctions.map((j) => [j.id, j]));

const beatNo = (state: BlackoutRoomState) => Number(state.currentBeatId.slice(1)) || 1;
// Har bir obyektning doimiy, lekin turlicha "xarakteri" (0..1)
const trait = (id: string) => ([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 100) / 100;
// Qiymat nishonga sekin yaqinlashadi
const toward = (now: number, target: number, step = 1) =>
  Math.round(Math.abs(target - now) <= step ? target : now + Math.sign(target - now) * step);

export function seedFacilities(state: BlackoutRoomState): void {
  for (const f of info.facilities) {
    const item = new Facility();
    item.id = f.id;
    item.kind = f.kind;
    item.district = f.district;
    item.backupMin = f.kind === "hospital" ? Math.round(150 + trait(f.id) * 110) : 0;
    state.facilities.set(f.id, item);
  }
  for (const j of info.junctions) {
    const item = new Junction();
    item.id = j.id;
    item.jam = Math.round(45 + trait(j.id) * 35);
    state.junctions.set(j.id, item);
  }
  // Boshlang'ich qiymatlar birinchi daqiqada "sakramasin"
  for (let i = 0; i < 100; i++) tickFacilities(state, new Set(), new Set(["markaz"]), 0);
}

export function tickFacilities(state: BlackoutRoomState, flags: Set<string>, corridors: Set<string>, dt = 1): void {
  const beat = beatNo(state);
  state.facilities.forEach((f) => {
    const d = state.districts.get(f.district);
    const powered = Boolean(d?.powerOn);
    if (f.incident) {
      f.status = "critical";
      f.level = toward(f.level, 8);
      return;
    }
    switch (f.kind) {
      case "power": {
        const own = f.id === "e_tec" || f.id === "e_bozsuv"; // o'zi tok ishlab chiqaradi
        f.level = toward(f.level, powered ? 78 + trait(f.id) * 14 : own ? 26 : 4 + trait(f.id) * 8);
        f.status = powered ? (f.level >= 60 ? "normal" : "restoring") : own ? "low" : "off";
        break;
      }
      case "hospital": {
        const feed = state.hospitals.get(f.id);
        if (feed) f.backupMin = Math.round(feed.dieselMinutesLeft);
        else if (!powered) f.fuelTick += dt * 0.15;
        if (f.fuelTick >= 1) {
          f.backupMin = Math.max(0, f.backupMin - 1);
          f.fuelTick -= 1;
        }
        const grid = feed ? feed.status === "grid" : powered;
        f.level = Math.round(grid ? 100 : Math.min(100, (f.backupMin / 260) * 100));
        f.status = grid ? "normal" : f.backupMin <= 0 ? "off" : f.backupMin <= 45 || feed?.status === "critical" ? "critical" : "backup";
        break;
      }
      case "heat":
        f.level = toward(f.level, powered ? 82 : Math.max(12, 62 - beat * 4 + trait(f.id) * 8));
        f.status = powered ? (f.level >= 60 ? "normal" : "restoring") : f.level < 25 ? "critical" : "low";
        break;
      case "gas": {
        const restarted = flags.has("b14_safe_gas_restart");
        f.level = toward(f.level, restarted ? 88 : Math.max(22, 74 - beat * 4 + trait(f.id) * 10));
        f.status = restarted ? (f.level >= 60 ? "normal" : "restoring") : f.level < 30 ? "critical" : f.level < 60 ? "low" : "normal";
        break;
      }
      case "water": {
        const on = Boolean(d?.waterOn);
        const main = f.id === "w_qodiriya" || f.id === "w_bozsuv";
        f.level = toward(f.level, on ? 84 : main && beat < 7 ? 38 : 6 + trait(f.id) * 10);
        f.status = on ? (f.level >= 60 ? "normal" : "restoring") : main && beat < 7 ? "low" : "off";
        break;
      }
      case "fuel":
        f.level = toward(f.level, Math.min(100, Math.max(8, 88 - beat * 5 - trait(f.id) * 18 + (powered ? 30 : 0))));
        f.queue = toward(f.queue, Math.max(6, Math.round(30 + trait(f.id) * 30 + beat * 2 - (powered ? 35 : 0))));
        f.status = f.level < 20 ? "critical" : powered ? "normal" : f.level < 45 ? "low" : "backup";
        break;
      default: {
        const min = f.id === "p_iibb" ? state.iibbLogistics.hqGeneratorMinutes : state.iibbLogistics.districtGeneratorsAvg;
        f.backupMin = f.kind === "police" ? Math.round(min) : 120;
        f.level = powered ? 100 : Math.round(Math.min(100, (f.backupMin / 240) * 100));
        f.status = powered ? "normal" : f.backupMin <= 30 ? "critical" : "backup";
      }
    }
  });

  const rush = beat <= 5 ? 22 : beat <= 9 ? 10 : beat <= 13 ? 4 : -12;
  state.junctions.forEach((j) => {
    const open = corridors.has(JUNCTIONS.get(j.id)!.corridor);
    const target = 42 + trait(j.id) * 30 + rush - (j.post ? 32 : 0) - (open ? 18 : 0);
    j.jam = toward(j.jam, Math.max(5, Math.min(98, target)));
  });
}

/** Tugun oxirida: qo'riqlanmagan obyekt talon-tarojdan zarar ko'radi, qo'riqlov taranglikni pasaytiradi. */
export function resolveGuards(state: BlackoutRoomState): string[] {
  const hurt: string[] = [];
  state.facilities.forEach((f) => {
    const d = state.districts.get(f.district);
    if (!d) return;
    if (f.guarded) {
      if (f.incident === "damage") f.incident = "";
      if (d.lootingActive || d.crowdTension >= 60) d.crowdTension = RippleEngine.clamp(d.crowdTension - 1);
    } else if (d.lootingActive && !f.incident && (f.kind === "fuel" || f.kind === "water")) {
      f.incident = "damage";
      hurt.push(f.id);
    }
  });
  return hurt;
}

export function setIncident(state: BlackoutRoomState, id: string, incident: string): boolean {
  const f = state.facilities.get(id);
  if (!f) return false;
  f.incident = incident;
  return true;
}
