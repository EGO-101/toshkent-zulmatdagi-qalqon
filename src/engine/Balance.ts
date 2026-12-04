import type { BlackoutRoomState, RoleCode } from "../schema/BlackoutState.js";
import { RippleEngine } from "./RippleEngine.js";

export type MetricName =
  | "humanSafety" | "utilityStability" | "publicTrust"
  | "legality" | "resourceReserve" | "staffFatigue";
export type Effects = Partial<Record<MetricName, number>>;
export type Tier = "optimal" | "partial" | "suboptimal" | "violation" | "no_decision";

export interface IssueRule {
  hitBeat?: string; // qaysi tugunda oqibati seziladi
  effects?: Effects;
  banner?: string;
  casualties?: number; // hitBeat dan keyin tekshiriladigan jabrlanganlar
  recover?: { beat: string; role: RoleCode }[]; // tuzatish imkoniyati
}

export interface BalanceConfig {
  gain: Partial<Record<MetricName, number>>;
  loss: Partial<Record<MetricName, number>>;
  noDecisionEffects: Effects;
  debt: {
    add: Record<Exclude<Tier, "optimal">, number>;
    optimalRepay: number;
    threshold: number;
    cap: number;
    penaltyPerPoint: Partial<Record<RoleCode, Effects>>;
  };
  recoverRefund: number;
  issues: Record<string, IssueRule>;
}

const METRICS: MetricName[] = [
  "humanSafety", "utilityStability", "publicTrust", "legality", "resourceReserve", "staffFatigue",
];

export function applyEffects(state: BlackoutRoomState, effects: Effects, factor = 1): void {
  for (const m of METRICS) {
    const v = effects[m];
    if (v) state[m] = RippleEngine.clamp(state[m] + v * factor);
  }
}

export function scaleOptionEffects(effects: Record<string, number>, cfg: BalanceConfig, fatigueMultiplier: number): Effects {
  const out: Effects = {};
  for (const m of METRICS) {
    const v = effects[m];
    if (!v) continue;
    if (m === "staffFatigue" || m === "legality") out[m] = v;
    else if (v > 0) out[m] = v * (cfg.gain[m] ?? 1) * fatigueMultiplier;
    else out[m] = v * (cfg.loss[m] ?? 1);
  }
  return out;
}

// "Xizmat qarzi": surunkali xato qilgan xizmatni boshqalar to'liq yopa olmaydi,
// lekin keyingi to'g'ri qarorlar qarzni kamaytiradi (tiklanish yo'lagi).
export class ServiceDebt {
  private debt = new Map<RoleCode, number>();
  constructor(private cfg: BalanceConfig) {}

  record(role: RoleCode, tier: Tier): void {
    const d = this.cfg.debt;
    const current = this.debt.get(role) || 0;
    const next = tier === "optimal" ? current - d.optimalRepay : current + d.add[tier];
    this.debt.set(role, Math.max(0, Math.min(d.cap, next)));
  }

  applyPenalties(state: BlackoutRoomState): void {
    for (const [role, value] of this.debt) {
      const excess = value - this.cfg.debt.threshold;
      const penalty = this.cfg.debt.penaltyPerPoint[role];
      if (excess > 0 && penalty) applyEffects(state, penalty, excess);
    }
  }

  snapshot(): Record<string, number> {
    return Object.fromEntries([...this.debt].map(([r, v]) => [r, Math.round(v * 100) / 100]));
  }
}
