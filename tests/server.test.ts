import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import https from "node:https";
import { after, before, test } from "node:test";
import { Client } from "@colyseus/sdk";
import { ROLES } from "./simulate.ts";

const PORT = 2667;
const URL = `ws://localhost:${PORT}`;
const ALL = [...ROLES, "R5_INSTRUCTOR"];
let server: ChildProcess;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function until(fn: () => unknown, label: string, ms = 8000) {
  const end = Date.now() + ms;
  while (!fn()) {
    if (Date.now() > end) throw new Error("Vaqt tugadi: " + label);
    await sleep(20);
  }
}

before(async () => {
  server = spawn(process.execPath, ["--import", "tsx", "src/main.ts"], { env: { ...process.env, PORT: String(PORT) }, stdio: "ignore" });
  for (let i = 0; i < 100; i++) {
    const ok = await fetch(`http://localhost:${PORT}/api/health`).then((r) => r.ok, () => false);
    if (ok) return;
    await sleep(150);
  }
  throw new Error("server ishga tushmadi");
});
after(() => server.kill());

function httpsGet(path: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    https.get({ host: "localhost", port: PORT + 1, path, rejectUnauthorized: false }, (res) => {
      let body = "";
      res.on("data", (d) => (body += d));
      res.on("end", () => resolve({ status: res.statusCode!, body }));
    }).on("error", reject);
  });
}

test("HTTPS manzil ishlaydi", async () => {
  const health = await httpsGet("/api/health");
  assert.equal(health.status, 200);
  assert.equal(JSON.parse(health.body).beats, 15);
  assert.ok((await httpsGet("/")).body.includes("report.js"));
});

async function join(role: string): Promise<any> {
  const room: any = await new Client(URL).joinOrCreate("blackout_tashkent", { role });
  room.beats = [];
  room.acks = [];
  room.results = [];
  room.notices = [];
  room.onMessage("beat_started", (b: any) => room.beats.push(b));
  room.onMessage("decision_ack", (a: any) => room.acks.push(a));
  room.onMessage("action_result", (a: any) => room.results.push(a));
  room.onMessage("notice", (a: any) => room.notices.push(a));
  room.onMessage("simulation_finished", (r: any) => (room.report = r));
  for (const t of ["instructor_events", "instructor_event", "instructor_update", "ptt_audio_in", "session_reset"]) room.onMessage(t, (m: any) => (room[t] = m));
  return room;
}

test("6 rol: ulanish, fog of war, amallar, qayta kirish, yakun", async () => {
  const rooms: Record<string, any> = {};
  for (const r of ALL) rooms[r] = await join(r);
  assert.equal(new Set(Object.values(rooms).map((r) => r.roomId)).size, 1);
  await assert.rejects(join("R0_CHIEF"), /band/);
  await assert.rejects(new Client(URL).joinOrCreate("blackout_tashkent", {}), /rol/);

  rooms.R2_YHXB.send("start_simulation", {}); // ruxsat yo'q
  await sleep(150);
  assert.equal(rooms.R0_CHIEF.state.status, "lobby");
  rooms.R0_CHIEF.send("start_simulation", {});
  await until(() => ALL.every((r) => rooms[r].beats.length === 1), "B01");

  // Har kim faqat o'z ma'lumotini oladi
  assert.equal(rooms.R0_CHIEF.state.humanSafety, 76);
  assert.equal(rooms.R0_CHIEF.state.calls112, undefined);
  assert.equal(rooms.R1_PUBSAFE.state.humanSafety, undefined);
  assert.equal(rooms.R1_PUBSAFE.state.districts.get("olmazor").crowdTension, 20);
  assert.equal(rooms.R2_YHXB.state.districts.get("olmazor").crowdTension, undefined);
  assert.equal(rooms.R2_YHXB.state.convoys.get("diesel_rshtyoim").etaMinutes > 0, true);
  assert.equal(rooms.R3_INFO112.state.hospitals, undefined);
  assert.equal(rooms.R3_INFO112.state.calls112.length, 1);
  assert.equal(rooms.R4_LOGISTICS.state.hospitals.size, 2);
  assert.equal(rooms.R5_INSTRUCTOR.state.calls112.length, 1);
  assert.ok(!JSON.stringify(rooms.R1_PUBSAFE.beats[0]).match(/tier|rationale|effects/));

  // Rol amallari
  rooms.R3_INFO112.send("role_action", { action: "rumor_action", payload: { rumorId: "rumor_water", action: "verify_r4" } });
  await until(() => rooms.R4_LOGISTICS.notices.length === 1, "R4 so'rovi");
  rooms.R4_LOGISTICS.send("role_action", { action: "confirm_fact", payload: { rumorId: "rumor_water" } });
  await until(() => rooms.R3_INFO112.notices.length === 1, "R3 javobi");
  rooms.R0_CHIEF.send("role_action", { action: "directive", payload: { targetRole: "R2_YHXB", text: "Yo'lakni oching" } });
  await until(() => rooms.R2_YHXB.notices.length === 1, "topshiriq");
  rooms.R2_YHXB.send("role_action", { action: "set_escort", payload: { convoyId: "diesel_rshtyoim", active: true } });
  await until(() => rooms.R2_YHXB.state.convoys.get("diesel_rshtyoim").escortActive, "eskort");

  // Ratsiya: 2-kanalni R3 eshitmaydi, unga gapira ham olmaydi
  const voice = "A".repeat(11000); // haqiqiy ovoz bo‘lagi hajmi
  rooms.R1_PUBSAFE.send("ptt_audio", { channel: 2, pcmBase64: voice });
  await until(() => rooms.R2_YHXB.ptt_audio_in, "ratsiya");
  assert.equal(rooms.R3_INFO112.ptt_audio_in, undefined);
  assert.equal(rooms.R2_YHXB.ptt_audio_in.pcmBase64.length, voice.length);
  for (let i = 0; i < 30; i++) rooms.R1_PUBSAFE.send("ptt_audio", { channel: 1, pcmBase64: voice });
  await sleep(500);
  rooms.R0_CHIEF.state.players.forEach((p: any) => assert.equal(p.connected, true, p.role));
  rooms.R0_CHIEF.send("ptt_audio", { channel: 4, targetRole: "R4_LOGISTICS", pcmBase64: voice });
  await until(() => rooms.R4_LOGISTICS.ptt_audio_in?.channel === 4, "to‘g‘ri kanal");

  // Pauza
  rooms.R5_INSTRUCTOR.send("instructor_control", { action: "toggle_pause" });
  await until(() => rooms.R1_PUBSAFE.state.paused, "pauza");
  rooms.R1_PUBSAFE.send("submit_decision", { key: "A" });
  await sleep(200);
  assert.equal(rooms.R1_PUBSAFE.acks.length, 0);
  rooms.R5_INSTRUCTOR.send("instructor_control", { action: "toggle_pause" });
  await until(() => !rooms.R1_PUBSAFE.state.paused, "davom");

  // Qaror bir marta; o'yinchi chiqib qaytsa, tanlovi saqlanadi
  rooms.R1_PUBSAFE.send("submit_decision", { key: "B" });
  await until(() => rooms.R1_PUBSAFE.acks.length === 1, "ack");
  const before = rooms.R1_PUBSAFE.beats[0].options.map((o: any) => o.label);
  await rooms.R1_PUBSAFE.leave(true);
  await until(() => [...rooms.R0_CHIEF.state.players.values()].some((p: any) => p.role === "R1_PUBSAFE" && p.bot), "chiqdi, o'rnini bot oldi");
  rooms.R1_PUBSAFE = await join("R1_PUBSAFE");
  await until(() => rooms.R1_PUBSAFE.beats.length === 1, "qayta kirish");
  assert.equal(rooms.R1_PUBSAFE.roomId, rooms.R0_CHIEF.roomId);
  assert.equal(rooms.R1_PUBSAFE.beats[0].submittedKey, "B");
  assert.deepEqual(rooms.R1_PUBSAFE.beats[0].options.map((o: any) => o.label), before);

  // Aloqasi uzilgan o'yinchi o'rnini qayta olish
  rooms.R4_LOGISTICS.reconnection && (rooms.R4_LOGISTICS.reconnection.enabled = false);
  rooms.R4_LOGISTICS.connection.close(4010);
  await until(() => [...rooms.R0_CHIEF.state.players.values()].some((p: any) => p.role === "R4_LOGISTICS" && !p.connected), "uzildi");
  rooms.R4_LOGISTICS = await join("R4_LOGISTICS");
  assert.equal(rooms.R4_LOGISTICS.roomId, rooms.R0_CHIEF.roomId);
  await until(() => rooms.R4_LOGISTICS.beats.length === 1, "R4 qaytdi");

  // Butun o'yinni to'g'ri javoblar bilan yakunlash
  const data = JSON.parse(fs.readFileSync("data/blackout_b_model_full.json", "utf8"));
  for (const b of data.beats) {
    for (const r of ROLES) {
      const room = rooms[r];
      await until(() => room.beats.at(-1)?.beatId === b.beat_id, `${r} ${b.beat_id}`);
      const right = b.roles[r].options[0].label;
      room.send("submit_decision", { key: room.beats.at(-1).options.find((o: any) => o.label === right).key });
    }
    if (b.beat_id === "B07") {
      await until(() => rooms.R2_YHXB.beats.at(-1).beatId === "B08", "B08");
      await until(() => rooms.R2_YHXB.state.convoys.get("water_olmazor")?.etaMinutes > 0, "yangi kolonna R2 ga ko'rinadi");
    }
  }
  await until(() => ALL.every((r) => rooms[r].report), "yakun");
  const report = rooms.R5_INSTRUCTOR.report;
  assert.ok(["E1", "E2"].includes(report.ending), report.ending);
  assert.equal(report.decisions.length, 75);
  const file = fs.readdirSync("data/aar").find((f) => f.includes(report.roomId))!;
  assert.ok(file);
  fs.rmSync(`data/aar/${file}`);

  // Yangi mashg'ulot yangi xona ochadi
  const oldId = rooms.R0_CHIEF.roomId;
  rooms.R5_INSTRUCTOR.send("instructor_control", { action: "new_session" });
  await until(() => rooms.R0_CHIEF.session_reset, "reset");
  await sleep(1000);
  const fresh = await join("R0_CHIEF");
  assert.notEqual(fresh.roomId, oldId);
  await until(() => fresh.state.status === "lobby", "yangi lobbi");
  await fresh.leave();
});

test("O'yinchi yetmasa bo'sh rollarni bot o'ynaydi", async () => {
  const teacher = await join("R5_INSTRUCTOR");
  const chief = await join("R0_CHIEF");
  teacher.send("start_simulation", {});
  await until(() => chief.beats.length === 1, "B01");
  const bots = () => [...teacher.state.players.values()].filter((p: any) => p.bot).map((p: any) => p.role).sort();
  await until(() => bots().length === 4, "4 bot");
  assert.deepEqual(bots(), ["R1_PUBSAFE", "R2_YHXB", "R3_INFO112", "R4_LOGISTICS"]);

  // Botni odam almashtiradi
  const r2 = await join("R2_YHXB");
  await until(() => r2.beats.length === 1, "R2 kirdi");
  await until(() => bots().length === 3 && !bots().includes("R2_YHXB"), "R2 boti ketdi");

  // Odamlar javob bersa, botlar o'zi qaror qilib tugunni yopadi
  chief.send("submit_decision", { key: "A" });
  r2.send("submit_decision", { key: "B" });
  await until(() => chief.beats.at(-1)?.beatId === "B02", "botlar qaror qildi", 20000);
  const b01 = teacher.instructor_update.decisions.filter((d: any) => d.beatId === "B01");
  assert.equal(b01.length, 5);
  assert.ok(b01.every((d: any) => d.tier !== "no_decision" && d.tier !== "violation"));
  for (const r of [teacher, chief, r2]) await r.leave();
});
