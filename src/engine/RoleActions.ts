import type { BlackoutRoomState, RoleCode } from "../schema/BlackoutState.js";
import { applyEffects } from "./Balance.js";
import { RippleEngine } from "./RippleEngine.js";
import { FACILITIES, JUNCTIONS } from "./Facilities.js";

export interface ActionResult {
  ok: boolean;
  message: string;
  notify?: { role: RoleCode; message: string };
}

export interface ActionContext {
  state: BlackoutRoomState;
  beatId: string;
  done: Set<string>; // bajarilgan bir martalik amallar
  verifiedRumors: Set<string>;
  tactic: "muloqot" | "ajratish";
  corridors: Set<string>;
}

// Har bir 112 chaqiruvi uchun to'g'ri manzillar (mijozga yuborilmaydi).
export const CALL_ROUTES: Record<string, string[]> = {
  "SOS-101": ["FVV", "103"],
  "SOS-201": ["FVV", "R1"],
  "SOS-401": ["R2"],
  "SOS-701": ["R1"],
  "SOS-901": ["103", "R1"],
  "SOS-1201": ["FVV"],
};

const ROUTE_TARGETS = ["FVV", "103", "R1", "R2"];
const MAX_OFFICERS_TOTAL = 120;
const MAX_ESCORTS = 2;
const MAX_CORRIDORS = 3;
const MAX_GUARDS = 10;
const MAX_POSTS = 8;
const CORRIDOR_OF_DISTRICT: Record<string, string> = {
  yunusobod: "shimol", mirzo_ulugbek: "shimol", mirobod: "markaz", shayxontohur: "markaz",
  yakkasaroy: "janub", chilonzor: "janub", sergeli: "janub", yangihayot: "janub",
  olmazor: "g'arb", uchtepa: "g'arb", yashnobod: "sharq", bektemir: "sharq",
};
const RUMORS = ["rumor_water", "rumor_5days"];
const PROMISE =
  /(\d+\s*(daqiqa|soat|kun)(da|dan\s+keyin|\s+ichida)\s+(\S+\s+)?(yon|tikla|ulan|keladi)|tez\s*orada\s*(\S+\s+)?(yon|tikla|ulan))/i;

export const hasUnconfirmedPromise = (text: string): boolean => PROMISE.test(text);

const fail = (message: string): ActionResult => ({ ok: false, message });

function once(ctx: ActionContext, key: string): boolean {
  if (ctx.done.has(key)) return false;
  ctx.done.add(key);
  return true;
}

function markFacility(ctx: ActionContext, { facilityId, active }: any): ActionResult {
  const f = ctx.state.facilities.get(String(facilityId));
  if (!f) return fail("Obyekt topilmadi.");
  f.marked = Boolean(active);
  return { ok: true, message: `${FACILITIES.get(f.id)!.name}: ${f.marked ? "belgilandi" : "belgi olindi"}.` };
}

type Handler = (ctx: ActionContext, payload: any) => ActionResult;

const HANDLERS: Partial<Record<RoleCode, Record<string, Handler>>> = {
  R0_CHIEF: {
    directive(ctx, { targetRole, text }) {
      const targets: RoleCode[] = ["R1_PUBSAFE", "R2_YHXB", "R3_INFO112", "R4_LOGISTICS"];
      const clean = String(text || "").trim().slice(0, 200);
      if (!targets.includes(targetRole) || !clean) return fail("Qabul qiluvchi va matnni kiriting.");
      return { ok: true, message: "Topshiriq yuborildi.", notify: { role: targetRole, message: `R0 topshirig‘i: ${clean}` } };
    },
  },
  R1_PUBSAFE: {
    mark_facility: markFacility,
    guard_facility(ctx, { facilityId, active }) {
      const f = ctx.state.facilities.get(String(facilityId));
      if (!f) return fail("Obyekt topilmadi.");
      if (active && !f.guarded) {
        let count = 0;
        ctx.state.facilities.forEach((x) => (count += x.guarded ? 1 : 0));
        if (count >= MAX_GUARDS) return fail(`Bir vaqtda ${MAX_GUARDS} ta obyekt qo‘riqlanadi.`);
      }
      f.guarded = Boolean(active);
      return { ok: true, message: `${FACILITIES.get(f.id)!.name}: ${f.guarded ? "qo‘riqlov qo‘yildi" : "qo‘riqlov olindi"}.` };
    },
    set_tactic(ctx, { tactic }) {
      if (tactic !== "muloqot" && tactic !== "ajratish") return fail("Noma’lum taktika.");
      ctx.tactic = tactic;
      return { ok: true, message: tactic === "muloqot" ? "Taktika: tinch muloqot." : "Taktika: nuqtali ajratish." };
    },
    set_forces(ctx, { districtId, officers }) {
      const d = ctx.state.districts.get(String(districtId));
      const n = Number(officers);
      if (!d || !Number.isInteger(n) || n < 0 || n > 30) return fail("Noto‘g‘ri kuch soni.");
      let total = n - d.assignedOfficers;
      ctx.state.districts.forEach((x) => (total += x.assignedOfficers));
      if (total > MAX_OFFICERS_TOTAL) return fail(`Zaxira tugadi: jami ${MAX_OFFICERS_TOTAL} guruh.`);
      d.assignedOfficers = n;
      return { ok: true, message: `${d.name}: ${n} guruh.` };
    },
  },
  R2_YHXB: {
    mark_facility: markFacility,
    set_post(ctx, { junctionId, active }) {
      const j = ctx.state.junctions.get(String(junctionId));
      if (!j) return fail("Chorraha topilmadi.");
      if (active && !j.post) {
        let count = 0;
        ctx.state.junctions.forEach((x) => (count += x.post ? 1 : 0));
        if (count >= MAX_POSTS) return fail(`Bir vaqtda ${MAX_POSTS} ta post yetadi.`);
      }
      j.post = Boolean(active);
      return { ok: true, message: `${JUNCTIONS.get(j.id)!.name}: ${j.post ? "YPX posti qo‘yildi" : "post olindi"}.` };
    },
    set_corridor(ctx, { corridor, active }) {
      if (!Object.values(CORRIDOR_OF_DISTRICT).includes(corridor)) return fail("Noma’lum yo‘lak.");
      if (!active) {
        ctx.corridors.delete(corridor);
        ctx.state.openCorridors = [...ctx.corridors].join("|");
        return { ok: true, message: "Yo‘lak yopildi." };
      }
      if (ctx.corridors.size >= MAX_CORRIDORS) return fail(`Bir vaqtda ${MAX_CORRIDORS} ta yo‘lak ochiladi.`);
      ctx.corridors.add(corridor);
      ctx.state.openCorridors = [...ctx.corridors].join("|");
      return { ok: true, message: "Yashil yo‘lak ochildi: kolonnalar tezlashadi." };
    },
    set_escort(ctx, { convoyId, active }) {
      const c = ctx.state.convoys.get(String(convoyId));
      if (!c || c.status === "arrived") return fail("Kolonna topilmadi yoki yetib borgan.");
      if (active) {
        let count = 0;
        ctx.state.convoys.forEach((x) => {
          if (x.escortActive && x.status !== "arrived" && x.convoyId !== c.convoyId) count++;
        });
        if (count >= MAX_ESCORTS) return fail(`Bir vaqtda ${MAX_ESCORTS} ta eskort yetadi.`);
        c.status = "en_route";
      }
      c.escortActive = Boolean(active);
      return { ok: true, message: active ? "Eskort biriktirildi." : "Eskort olindi." };
    },
  },
  R3_INFO112: {
    route_112_call(ctx, { callId, routedTo }) {
      const call = ctx.state.calls112.find((c) => c.callId === callId);
      if (!call || call.status !== "open") return fail("Chaqiruv yopilgan yoki vaqti o‘tgan.");
      if (!ROUTE_TARGETS.includes(routedTo)) return fail("Noma’lum manzil.");
      call.routedTo = routedTo;
      call.status = "routed";
      const right = CALL_ROUTES[call.callId]?.includes(routedTo);
      applyEffects(ctx.state, { humanSafety: right ? 0.4 : -0.8 });
      const roleByTarget: Record<string, RoleCode> = { R1: "R1_PUBSAFE", R2: "R2_YHXB" };
      const role = roleByTarget[routedTo];
      return {
        ok: true,
        message: `${call.callId} → ${routedTo}`,
        notify: role ? { role, message: `112: ${call.summary}` } : undefined,
      };
    },
    activate_tetra(ctx) {
      if (!once(ctx, "tetra")) return fail("TETRA zaxirasi allaqachon yoqilgan.");
      ctx.state.commsNoiseLevel = Math.round(ctx.state.commsNoiseLevel * 50) / 100;
      return { ok: true, message: "TETRA zaxira radiosi yoqildi." };
    },
    publish_bulletin(ctx, { answers }) {
      const list = Array.isArray(answers) ? answers.map((a) => String(a).trim()) : [];
      if (list.length !== 4 || list.some((a) => a.length < 5)) return fail("4 ta savolning hammasiga javob yozing.");
      if (list.some(hasUnconfirmedPromise)) return fail("Bloklandi: tasdiqlanmagan tiklanish vaqti bor.");
      if (!once(ctx, `bulletin:${ctx.beatId}`)) return fail("Bu tugunda byulleten chiqarilgan.");
      applyEffects(ctx.state, { publicTrust: 0.3 });
      return { ok: true, message: "Byulleten tarqatildi." };
    },
    rumor_action(ctx, { rumorId, action }) {
      if (!RUMORS.includes(rumorId)) return fail("Mish-mish topilmadi.");
      if (action === "verify_r4") {
        if (!once(ctx, `verify:${rumorId}`)) return fail("So‘rov yuborilgan.");
        return {
          ok: true,
          message: "R4 ga so‘rov yuborildi.",
          notify: { role: "R4_LOGISTICS", message: `R3 fakt so‘ramoqda: ${rumorId === "rumor_water" ? "suv sifati" : "tiklanish holati"}` },
        };
      }
      if (action !== "debunk") return fail("Noma’lum amal.");
      if (!once(ctx, `debunk:${rumorId}`)) return fail("Raddiya berilgan.");
      const verified = ctx.verifiedRumors.has(rumorId);
      applyEffects(ctx.state, { publicTrust: verified ? 0.8 : -0.8 });
      return { ok: true, message: verified ? "Tasdiqlangan raddiya chiqdi." : "Raddiya dalilsiz chiqdi: ishonch pasaydi." };
    },
  },
  R4_LOGISTICS: {
    confirm_fact(ctx, { rumorId }) {
      if (!RUMORS.includes(rumorId)) return fail("So‘rov topilmadi.");
      if (!ctx.done.has(`verify:${rumorId}`)) return fail("R3 hali so‘rov yubormagan.");
      if (ctx.verifiedRumors.has(rumorId)) return fail("Fakt allaqachon yuborilgan.");
      ctx.verifiedRumors.add(rumorId);
      return { ok: true, message: "Fakt R3 ga yuborildi.", notify: { role: "R3_INFO112", message: "R4: fakt tasdiqlandi, raddiya berish mumkin." } };
    },
    prepare(ctx, { item }) {
      const log = ctx.state.iibbLogistics;
      const items: Record<string, () => void> = {
        hqReserveChecked: () => (log.hqGeneratorMinutes += 30),
        fuelCouponsReady: () => (log.patrolFuelLiters += 1000),
        tetraSwapScheduled: () => (log.tetraBatteriesReady += 40),
        hotTeaDispatched: () => (log.shiftCateringActive = true),
      };
      if (!Object.hasOwn(items, String(item))) return fail("Noma’lum ta’minot amali.");
      if (!once(ctx, `prep:${item}`)) return fail("Bu amal bajarilgan.");
      items[item]();
      applyEffects(ctx.state, { resourceReserve: -0.5, ...(item === "hotTeaDispatched" ? { staffFatigue: -1 } : {}) });
      return { ok: true, message: "Ta’minot amali bajarildi." };
    },
  },
};

export function runRoleAction(ctx: ActionContext, role: RoleCode, action: string, payload: unknown): ActionResult {
  const actions = HANDLERS[role];
  if (!actions || !Object.hasOwn(actions, action)) return fail("Bu amal sizning rolingizga tegishli emas.");
  return actions[action](ctx, payload && typeof payload === "object" ? payload : {});
}

// Kuch yetarli tumanda taranglik tugun oxirida biroz pasayadi.
export function applyForces(state: BlackoutRoomState, ctx: ActionContext): void {
  state.districts.forEach((d) => {
    let drop = d.assignedOfficers >= 8 ? 3 : 0;
    if (ctx.tactic === "muloqot" && d.crowdTension >= 40) drop += 2; // yig'inlarda muloqot
    if (ctx.tactic === "ajratish" && d.lootingActive) drop += 2; // talon-tarojda nuqtali ajratish
    if (drop) d.crowdTension = RippleEngine.clamp(d.crowdTension - drop);
  });
}

// Ochiq yo'lak va yo'ldagi YPX postlari kolonnani tezlashtiradi.
export function applyCorridors(state: BlackoutRoomState, ctx: ActionContext): void {
  const posts: Record<string, number> = {};
  state.junctions.forEach((j) => {
    const c = JUNCTIONS.get(j.id)!.corridor;
    if (j.post) posts[c] = (posts[c] || 0) + 1;
  });
  state.convoys.forEach((c) => {
    if (c.etaMinutes > c.etaTotal) c.etaTotal = c.etaMinutes;
    if (c.status !== "en_route" || c.etaMinutes <= 0) return;
    const corridor = CORRIDOR_OF_DISTRICT[c.targetDistrict];
    const bonus = (ctx.corridors.has(corridor) ? 0.1 : 0) + Math.min(4, posts[corridor] || 0) * 0.03;
    if (bonus) c.etaMinutes = Math.max(0.01, c.etaMinutes - bonus);
  });
}
