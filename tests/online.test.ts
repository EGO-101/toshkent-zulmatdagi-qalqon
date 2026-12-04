import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import { after, before, test } from "node:test";
import { Client } from "@colyseus/sdk";

const PORT = 2687;
let server: ChildProcess;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const health = () => fetch(`http://localhost:${PORT}/api/health`).then((r) => r.ok, () => false);

before(async () => {
  server = spawn(process.execPath, ["--import", "tsx", "src/main.ts"], {
    env: { ...process.env, PORT: String(PORT), ONLINE: "1" }, stdio: "ignore",
  });
  for (let i = 0; i < 100 && !(await health()); i++) await sleep(150);
  assert.ok(await health());
});
after(() => server.kill());

const join = (role: string, code?: string): Promise<any> =>
  new Client(`ws://localhost:${PORT}`).joinOrCreate("blackout_tashkent", { role, code });

test("Internet rejimi: har kod alohida xona, arxiv yopiq", async () => {
  const lan = await fetch(`http://localhost:${PORT}/api/lan`).then((r) => r.json());
  assert.deepEqual(lan, { online: true, addresses: [] });

  const a0 = await join("R0_CHIEF", "aaaaa");
  const b0 = await join("R0_CHIEF", "bbbbb");
  const a5 = await join("R5_INSTRUCTOR", "aaaaa");
  assert.equal(a0.roomId, a5.roomId);
  assert.notEqual(a0.roomId, b0.roomId);

  await assert.rejects(join("R1_PUBSAFE"), /kod/);
  await assert.rejects(join("R1_PUBSAFE", "../x"), /kod/);
  await assert.rejects(
    new Client(`ws://localhost:${PORT}`).joinById(a0.roomId, { role: "R1_PUBSAFE", code: "bbbbb" }), /kod/);

  const results: any = {};
  for (const type of ["archive_list", "action_result", "instructor_events", "instructor_event", "instructor_update", "archive_report"])
    a5.onMessage(type, (m: any) => (results[type] = m));
  a5.send("instructor_control", { action: "archive_list" });
  const saved = fs.existsSync("data/aar") ? fs.readdirSync("data/aar")[0] : undefined;
  a5.send("instructor_control", { action: "archive_get", file: saved || "x.json" });
  await sleep(400);
  assert.deepEqual(results.archive_list, []);
  assert.equal(results.archive_report, undefined);

  // Bo'sh xona yopiladi, o'sha kod bilan yangisi ochiladi
  await Promise.all([a0.leave(), a5.leave()]);
  await sleep(300);
  const again = await join("R0_CHIEF", "aaaaa");
  assert.notEqual(again.roomId, a0.roomId);
  await Promise.all([again.leave(), b0.leave()]);
});
