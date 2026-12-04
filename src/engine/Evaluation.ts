import type { RoleCode } from "../schema/BlackoutState.js";
import type { Tier } from "./Balance.js";

export interface Grade { score: number | null; comment: string }
interface Decision { role: string; tier: Tier; responseSec?: number }

const POINTS: Record<Tier, number> = { optimal: 100, partial: 60, suboptimal: 25, violation: 0, no_decision: 0 };

/** 86+ = 5, 71+ = 4, 56+ = 3, qolgani 2 */
export const markOf = (score: number) => (score >= 86 ? 5 : score >= 71 ? 4 : score >= 56 ? 3 : 2);

export interface RoleEvaluation {
  role: string;
  auto: number; // avtomatik ball
  counts: Record<Tier, number>;
  avgSec: number | null;
  actions: number;
  teacher: number | null;
  comment: string;
  final: number; // o'qituvchi bali bo'lsa, shu; bo'lmasa avtomatik
  mark: number;
}

export function evaluateRole(role: RoleCode, decisions: Decision[], actions: number, grade?: Grade): RoleEvaluation {
  const own = decisions.filter((d) => d.role === role);
  const counts: Record<Tier, number> = { optimal: 0, partial: 0, suboptimal: 0, violation: 0, no_decision: 0 };
  own.forEach((d) => counts[d.tier]++);
  const auto = own.length ? Math.round(own.reduce((s, d) => s + POINTS[d.tier], 0) / own.length) : 0;
  const times = own.map((d) => d.responseSec).filter((t): t is number => typeof t === "number");
  const final = grade?.score ?? auto;
  return {
    role, auto, counts, actions, final,
    avgSec: times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
    teacher: grade?.score ?? null,
    comment: grade?.comment ?? "",
    mark: markOf(final),
  };
}
