import { BlackoutRoom } from "../src/rooms/BlackoutRoom.ts";

export const ROLES = ["R0_CHIEF", "R1_PUBSAFE", "R2_YHXB", "R3_INFO112", "R4_LOGISTICS"] as const;

// Takrorlanadigan tasodifiy sonlar (mulberry32)
export function rng(seed: number): () => number {
  let a = seed * 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newRoom(): any {
  const room: any = new BlackoutRoom();
  room.broadcast = () => {};
  room.clients = [];
  room.initGame();
  return room;
}

// pick: "optimal" | "partial" | "worst" | null (qaror berilmadi)
export function runMatch(pick: (role: string, beat: string, rnd: () => number) => string | null, seed = 1): any {
  const room = newRoom();
  const rnd = rng(seed);
  room.saveReport = () => {};
  room.state.status = "running";
  room.loadBeat(0);
  while (room.state.status === "running") {
    const beat = room.scenarioData.beats[room.state.beatIndex];
    for (const role of ROLES) {
      const tier = pick(role, beat.beat_id, rnd);
      const index = tier === "optimal" ? 0 : tier === "partial" ? 1 : 2;
      if (tier) room.pendingChoices.set(role, beat.roles[role].options[index]);
    }
    room.resolveCurrentBeat();
  }
  return { ...room.finalReport, room };
}
