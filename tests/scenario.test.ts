import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { hasUnconfirmedPromise, runRoleAction } from "../src/engine/RoleActions.ts";
import { newRoom, ROLES, runMatch } from "./simulate.ts";

const data = JSON.parse(fs.readFileSync("data/blackout_b_model_full.json", "utf8"));
const balance = JSON.parse(fs.readFileSync("data/balance.json", "utf8"));
const cells = data.beats.flatMap((b: any) => ROLES.map((r) => ({ beat: b.beat_id, role: r, options: b.roles[r].options })));

test("75 qaror, har birida 3 variant va bitta to'g'ri javob", () => {
  assert.equal(cells.length, 75);
  for (const c of cells) {
    assert.equal(c.options.length, 3);
    assert.equal(c.options.filter((o: any) => o.tier === "optimal").length, 1);
    for (const o of c.options) assert.ok(o.label && o.detail && o.rationale);
  }
});

test("to'g'ri javob uzunligidan bilinmaydi", () => {
  const longest = cells.filter((c: any) => {
    const len = c.options.map((o: any) => (o.label + o.detail).length);
    return len[0] === Math.max(...len);
  }).length;
  assert.ok(longest / 75 <= 0.45, `to'g'ri javob ${longest} marta eng uzun`);
});

test("mashg'ulot taymeri 90-120 daqiqa", () => {
  const min = data.beats.reduce((s: number, b: any) => s + b.real_timer_sec, 0) / 60;
  assert.ok(min >= 90 && min <= 120, String(min));
});

test("har bir xatoning oqibati va tuzatish yo'li bor", () => {
  const issues = new Set<string>(cells.flatMap((c: any) => c.options.flatMap((o: any) => o.issues_add || [])));
  for (const i of issues) {
    const rule = balance.issues[i];
    assert.ok(rule, `${i} qoidasi yo'q`);
    assert.ok(rule.recover?.length, `${i} tuzatib bo'lmaydi`);
    const engine = fs.readFileSync("src/engine/RippleEngine.ts", "utf8");
    const inJson = data.beats.some((b: any) => JSON.stringify(b.branch_modifiers || []).includes(i));
    assert.ok(rule.hitBeat || engine.includes(`"${i}"`) || inJson, `${i} oqibatsiz`);
  }
});

test("har bir tuzatish xatodan keyin keladi va u to'g'ri rolda", () => {
  for (const c of cells) for (const o of c.options) for (const i of o.issues_add || []) {
    const recover = balance.issues[i].recover;
    assert.ok(recover.some((r: any) => r.beat >= c.beat && ROLES.includes(r.role)), `${c.beat} ${i}`);
  }
});

test("variantlar aralashtiriladi va kalit to'g'ri moslanadi", () => {
  const first = { A: 0, B: 0, C: 0 } as Record<string, number>;
  for (let n = 0; n < 300; n++) {
    const room = newRoom();
    const order = room.getShuffledOptions(room.scenarioData.beats[0], "R0_CHIEF");
    assert.deepEqual(order, room.getShuffledOptions(room.scenarioData.beats[0], "R0_CHIEF"));
    first["ABC"[order.findIndex((o: any) => o.tier === "optimal")]]++;
  }
  for (const v of Object.values(first)) assert.ok(v > 60, JSON.stringify(first));
});

test("yakunlar: to'liq to'g'ri E1, qonun buzilishi E7/E8", () => {
  assert.equal(runMatch(() => "optimal").ending, "E1");
  assert.equal(runMatch((r, b) => (r === "R0_CHIEF" && b === "B10" ? "worst" : "optimal")).ending, "E7");
  assert.equal(runMatch((r, b) => (r === "R1_PUBSAFE" && b === "B12" ? "worst" : "optimal")).ending, "E8");
});

test("yo'q bo'lgan rol yaxshi baho olib bermaydi va qonunbuzar deb yozilmaydi", () => {
  const expected: Record<string, string[]> = {
    R0_CHIEF: ["E3", "E4"], R1_PUBSAFE: ["E6"], R2_YHXB: ["E4"], R3_INFO112: ["E5"], R4_LOGISTICS: ["E4", "E6"],
  };
  for (const role of ROLES) {
    const r = runMatch((x) => (x === role ? null : "optimal"));
    assert.ok(expected[role].includes(r.ending), `${role}: ${r.ending}`);
    assert.equal(r.room.illegalCurfewFlag || r.room.firearmCrowdFlag, false);
    assert.equal(r.decisions.filter((d: any) => d.tier === "no_decision").length, 15);
  }
});

test("bitta xato keyingi to'g'ri qaror bilan tuzatiladi", () => {
  const r = runMatch((role, b) => (role === "R3_INFO112" && b === "B01" ? "partial" : "optimal"));
  assert.ok(r.resolvedIssues.includes("b01_false_eta_promise"));
  assert.ok(!r.openIssues.includes("b01_false_eta_promise"));
});

test("jabrlanganlar: tekshirilmoqda -> tasdiqlandi", () => {
  const r = runMatch((role, b) => (role === "R1_PUBSAFE" && (b === "B02" || b === "B03") ? "worst" : "optimal"));
  assert.equal(r.casualtiesConfirmed, 1);
  assert.equal(r.casualtyState, "confirmed_1");
});

test("tasdiqlanmagan va'da filtri", () => {
  for (const t of ["2 soatda yonadi", "chiroq 3 soatdan keyin yonadi", "Tez orada to‘liq tiklanadi", "5 kun ichida ulanadi"])
    assert.ok(hasUnconfirmedPromise(t), t);
  for (const t of ["Keyingi rasmiy byulleten roppa-rosa 2 soatdan so‘ng beriladi.", "102 va 112 ishlamoqda", "Keyingi xabar 2 soatdan keyin beriladi"])
    assert.ok(!hasUnconfirmedPromise(t), t);
});

test("rol faqat o'z amalini bajaradi", () => {
  const room = newRoom();
  const ctx = room.actionContext;
  assert.equal(runRoleAction(ctx, "R1_PUBSAFE", "publish_bulletin", {}).ok, false);
  assert.equal(runRoleAction(ctx, "R3_INFO112", "constructor", {}).ok, false);
  assert.equal(runRoleAction(ctx, "R4_LOGISTICS", "prepare", { item: "toString" }).ok, false);
  assert.equal(runRoleAction(ctx, "R1_PUBSAFE", "set_forces", { districtId: "olmazor", officers: 999 }).ok, false);
  assert.equal(runRoleAction(ctx, "R3_INFO112", "route_112_call", { callId: "SOS-101", routedTo: "FVV" }).ok, true);
  assert.equal(runRoleAction(ctx, "R3_INFO112", "route_112_call", { callId: "SOS-101", routedTo: "FVV" }).ok, false);
});
