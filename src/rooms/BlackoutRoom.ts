import fs from "fs";
import path from "path";
import { randomInt } from "crypto";
import { fileURLToPath } from "url";
import { Room, Client } from "colyseus";
import { StateView } from "@colyseus/schema";
import {
  BlackoutRoomState,
  PlayerSlot,
  DistrictTelemetry,
  CorridorConvoy,
  EmergencyCall112,
  ExternalHospitalFeed,
  InteragencyRequest,
  RoleCode,
  VIEW_TAG,
} from "../schema/BlackoutState.js";
import { RippleEngine } from "../engine/RippleEngine.js";
import { ActionContext, applyCorridors, applyForces, CALL_ROUTES, runRoleAction } from "../engine/RoleActions.js";
import { FACILITIES, resolveGuards, seedFacilities, setIncident, tickFacilities } from "../engine/Facilities.js";
import { evaluateRole, Grade } from "../engine/Evaluation.js";
import { ONLINE } from "../online.js";
import { applyEffects, BalanceConfig, scaleOptionEffects, ServiceDebt, Tier } from "../engine/Balance.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../data");

interface ScenarioOption {
  key: "A" | "B" | "C";
  tier: "optimal" | "partial" | "suboptimal" | "violation";
  label: string;
  detail: string;
  rationale?: string;
  effects?: Record<string, number>;
  flags_add?: string[];
  issues_add?: string[];
  resolves_issues?: string[];
  red_line_flag?: "illegal_curfew_flag" | "firearm_crowd_flag";
  legal_warning?: string;
  npc_requests?: Array<{
    targetAgency: string;
    requestType: string;
    escortR2?: boolean;
    guardR1?: boolean;
  }>;
  audio_out?: string;
}

interface ScenarioBeat {
  beat_id: string;
  phase: number;
  sim_time: string;
  temperature_c: number;
  real_timer_sec: number;
  title: string;
  default_crowd_size?: number;
  global_media?: { intro_video_slot?: string };
  branch_modifiers?: Array<{
    if_issue?: string;
    if_any_issues?: string[];
    alert_banner?: string;
  }>;
  roles: Record<
    string,
    {
      prompt_short: string;
      audio_in?: string;
      video_slot?: string;
      options: ScenarioOption[];
    }
  >;
}

interface AarEntry {
  timestamp: string;
  beatId: string;
  role: string;
  choiceKey: string;
  tier: Tier;
  label: string;
  rationale: string;
  bestLabel: string;
  legalWarning?: string;
  responseSec?: number;
}

interface GameEvent {
  at: string;
  clock: string;
  beatId: string;
  type: "system" | "beat" | "decision" | "action" | "teacher" | "link" | "radio";
  role: string;
  text: string;
}

interface ControlResult { ok: boolean; text: string }
const ok = (text: string): ControlResult => ({ ok: true, text });
const no = (text: string): ControlResult => ({ ok: false, text });

interface PendingCasualty {
  issue: string;
  count: number;
  confirmAtBeatIndex: number;
}

const ACTIVE_ROLES: RoleCode[] = [
  "R0_CHIEF",
  "R1_PUBSAFE",
  "R2_YHXB",
  "R3_INFO112",
  "R4_LOGISTICS",
];
const ALL_ROLES: RoleCode[] = [...ACTIVE_ROLES, "R5_INSTRUCTOR"];
const KEYS = ["A", "B", "C"] as const;
const MAX_PCM_BASE64 = 64 * 1024;

export const completedAarArchive = new Map<string, unknown>();

export class BlackoutRoom extends Room<{ state: BlackoutRoomState }> {
  state = new BlackoutRoomState();
  // Rollar soni onJoin da cheklanadi; zaxira joy uzilgan o'yinchi qayta kirishi uchun.
  maxClients = 24;
  // Lokal tarmoqda xona yopilmaydi; internetda bo‘sh xona xotirani band qilmasin
  autoDispose = ONLINE;

  private scenarioData!: { beats: ScenarioBeat[] };
  private balance!: BalanceConfig;
  private debt!: ServiceDebt;
  private flags = new Set<string>();
  private openIssues = new Set<string>();
  private resolvedIssues = new Set<string>();
  private hitIssues = new Set<string>();
  private pendingCasualties: PendingCasualty[] = [];
  private pendingChoices = new Map<RoleCode, ScenarioOption>();
  private optionOrder = new Map<string, ScenarioOption[]>();
  private droppedSeats = new Map<string, { reject: Function }>();
  private aarLog: AarEntry[] = [];
  private illegalCurfewFlag = false;
  private firearmCrowdFlag = false;
  private finalReport: unknown = null;
  private actionContext!: ActionContext;
  private events: GameEvent[] = [];
  private grades = new Map<RoleCode, Grade>();
  private actionCounts = new Map<RoleCode, number>();
  private responseSecs = new Map<RoleCode, number>();
  private metricHistory: Array<Record<string, number | string>> = [];
  private gradesPublished = false;
  private generalNote = "";
  private speed = 1;
  private elapsedSec = 0;
  private callSeq = 0;
  private lastRadio = new Map<string, number>();
  private botDelay = new Map<RoleCode, number>();

  private code = "";

  onCreate(options?: { code?: string }) {
    if (ONLINE) {
      this.code = String(options?.code ?? "");
      if (!/^[a-z0-9]{5}$/.test(this.code)) throw new Error("Xona kodi noto‘g‘ri.");
    }
    this.initGame();
    this.registerMessageHandlers();
    this.setSimulationInterval(() => this.onTickSecond(), 1000);
  }

  onDispose() {
    if (ONLINE) completedAarArchive.delete(this.roomId);
  }

  initGame() {
    this.scenarioData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "blackout_b_model_full.json"), "utf-8"));
    this.balance = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "balance.json"), "utf-8"));
    this.debt = new ServiceDebt(this.balance);
    this.actionContext = { state: this.state, beatId: "B01", done: new Set(), verifiedRumors: new Set(), tactic: "muloqot", corridors: new Set(["markaz"]) };
    this.seedInitialTashkentEntities();
    seedFacilities(this.state);
    this.recordMetrics("START");
  }

  onJoin(client: Client, options: { role?: RoleCode; callsign?: string; code?: string }) {
    if (ONLINE && options?.code !== this.code) throw new Error("Xona kodi noto‘g‘ri.");
    const role = options?.role as RoleCode;
    if (!ALL_ROLES.includes(role)) throw new Error("Noma’lum rol.");

    let previous: PlayerSlot | undefined;
    this.state.players.forEach((p) => {
      if (p.role !== role) return;
      if (p.connected && !p.bot) throw new Error(`Bu rol (${role}) allaqachon band qilingan.`);
      previous = p;
    });

    const slot = new PlayerSlot();
    slot.sessionId = client.sessionId;
    slot.role = role;
    slot.callsign = String(options?.callsign || (previous?.bot ? "" : previous?.callsign) || role).slice(0, 24);
    slot.connected = true;
    // Bot o'ynayotgan rolga odam kirsa, bot joyini bo'shatadi
    if (previous?.bot) this.logEvent("link", role, "Bot o‘rniga o‘yinchi kirdi");
    if (previous) {
      slot.submittedCurrentBeat = previous.submittedCurrentBeat;
      slot.lastChoiceKey = previous.lastChoiceKey;
      const oldId = previous.sessionId;
      this.state.players.delete(oldId);
      this.droppedSeats.get(oldId)?.reject();
      this.droppedSeats.delete(oldId);
    }
    this.state.players.set(client.sessionId, slot);
    this.logEvent("link", role, "Ulandi");
    this.welcome(client, role);
  }

  private welcome(client: Client, role: RoleCode) {
    this.attachRoleStateView(client, role);
    if (this.state.status === "running") this.sendBeatPromptToClient(client, role);
    if (role === "R5_INSTRUCTOR") {
      client.send("instructor_events", this.events);
      client.send("instructor_update", this.instructorData());
    }
    if (this.finalReport) client.send("simulation_finished", this.reportFor(role));
  }

  private logEvent(type: GameEvent["type"], role: string, text: string) {
    const event: GameEvent = {
      at: new Date().toISOString(), clock: this.state.simClock, beatId: this.state.currentBeatId, type, role, text,
    };
    this.events.push(event);
    if (this.events.length > 2000) this.events.shift();
    this.sendToInstructor("instructor_event", event);
  }

  private recordMetrics(beatId: string) {
    const s = this.state;
    this.metricHistory.push({
      beatId, humanSafety: s.humanSafety, utilityStability: s.utilityStability, publicTrust: s.publicTrust,
      legality: s.legality, resourceReserve: s.resourceReserve, staffFatigue: s.staffFatigue,
    });
  }

  private evaluation() {
    return ACTIVE_ROLES.map((r) => evaluateRole(r, this.aarLog, this.actionCounts.get(r) || 0, this.grades.get(r)));
  }

  private instructorData() {
    return {
      openIssues: [...this.openIssues],
      resolvedIssues: [...this.resolvedIssues],
      history: this.metricHistory,
      evaluation: this.evaluation(),
      decisions: this.aarLog,
      pending: [...this.pendingChoices].map(([role, o]) => ({
        role, label: o.label, tier: o.tier, rationale: o.rationale || o.detail, sec: this.responseSecs.get(role) ?? null,
      })),
      speed: this.speed,
      generalNote: this.generalNote,
      published: this.gradesPublished,
    };
  }

  private updateInstructor() {
    this.sendToInstructor("instructor_update", this.instructorData());
  }

  // O'yinchilar bahoni faqat o'qituvchi e'lon qilgandan keyin ko'radi
  private reportFor(role: RoleCode) {
    const report = this.finalReport as Record<string, unknown>;
    if (role === "R5_INSTRUCTOR" || this.gradesPublished) {
      return { ...report, evaluation: this.evaluation(), generalNote: this.generalNote, history: this.metricHistory };
    }
    return report;
  }

  onDrop(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (!player) return;
    player.connected = false;
    this.logEvent("link", player.role, "Aloqa uzildi");
    const seat = this.allowReconnection(client, 180);
    seat.catch(() => {});
    this.droppedSeats.set(client.sessionId, seat);
    this.resolveIfAllReady();
  }

  onReconnect(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (!player) return;
    this.droppedSeats.delete(client.sessionId);
    player.connected = true;
    this.logEvent("link", player.role, "Qayta ulandi");
    this.welcome(client, player.role as RoleCode);
  }

  onLeave(client: Client) {
    this.droppedSeats.delete(client.sessionId);
    const player = this.state.players.get(client.sessionId);
    if (!player) return;
    if (player.connected) this.logEvent("link", player.role, "Chiqdi");
    player.connected = false;
    if (this.state.status === "running") this.fillWithBots();
    this.resolveIfAllReady();
  }

  // Odam yo'q faol rollarni bot egallaydi
  private fillWithBots() {
    for (const role of ACTIVE_ROLES) {
      let human: PlayerSlot | undefined;
      let bot: PlayerSlot | undefined;
      const stale: string[] = [];
      this.state.players.forEach((p, id) => {
        if (p.role !== role) return;
        if (p.bot) bot = p;
        else if (p.connected) human = p;
        else if (!this.droppedSeats.has(id)) stale.push(id); // qaytib kelmaydigan eski joy
      });
      if (human || bot) continue;
      const old = stale.length ? this.state.players.get(stale[0]) : undefined;
      stale.forEach((id) => this.state.players.delete(id));
      const slot = new PlayerSlot();
      slot.submittedCurrentBeat = old?.submittedCurrentBeat ?? false;
      slot.lastChoiceKey = old?.lastChoiceKey ?? "";
      slot.sessionId = `bot_${role}`;
      slot.role = role;
      slot.callsign = "Bot";
      slot.connected = true;
      slot.bot = true;
      this.state.players.set(slot.sessionId, slot);
      this.planBot(role);
      this.logEvent("link", role, "Rolni bot egalladi");
    }
  }

  private planBot(role: RoleCode) {
    const beat = this.scenarioData.beats[this.state.beatIndex];
    const limit = Math.max(2, (beat?.real_timer_sec ?? 60) - 2);
    this.botDelay.set(role, Math.min(limit, this.elapsedSec + randomInt(4, 13)));
  }

  // Bot ko'pincha to'g'ri qaror qiladi, ba'zan xato qiladi; qizil chiziqni hech qachon buzmaydi
  private runBots() {
    const beat = this.scenarioData.beats[this.state.beatIndex];
    if (!beat) return;
    this.state.players.forEach((p) => {
      const role = p.role as RoleCode;
      if (!p.bot || this.pendingChoices.has(role) || !beat.roles[role]) return;
      if (this.elapsedSec < (this.botDelay.get(role) ?? 0)) return;
      const options = this.getShuffledOptions(beat, role);
      const safe = options.filter((o) => !o.red_line_flag && o.tier !== "violation");
      const pool = safe.length ? safe : options;
      const weight = (o: ScenarioOption) => ({ optimal: 60, partial: 28, suboptimal: 12, violation: 0 }[o.tier]);
      let roll = randomInt(pool.reduce((s, o) => s + weight(o), 0) || 1);
      const chosen = pool.find((o) => (roll -= weight(o)) < 0) || pool[0];
      this.recordChoice(p, role, beat, KEYS[options.indexOf(chosen)], chosen);
    });
  }

  private recordChoice(player: PlayerSlot, role: RoleCode, beat: ScenarioBeat, key: string, chosen: ScenarioOption) {
    this.pendingChoices.set(role, chosen);
    player.submittedCurrentBeat = true;
    player.lastChoiceKey = key;
    this.responseSecs.set(role, this.elapsedSec);
    this.logEvent("decision", role, `${key}: ${chosen.label}`);
  }

  private attachRoleStateView(client: Client, role: RoleCode) {
    const sv = new StateView();
    const isAllSeeing = role === "R5_INSTRUCTOR";
    if (role !== "R3_INFO112") sv.add(this.state, VIEW_TAG.FACILITY);

    if (role === "R0_CHIEF" || isAllSeeing) {
      sv.add(this.state, VIEW_TAG.R0_CHIEF);
    }
    if (role === "R1_PUBSAFE" || role === "R0_CHIEF" || isAllSeeing) {
      this.state.districts.forEach((d) => sv.add(d, VIEW_TAG.R1_PUBSAFE));
    }
    if (role === "R2_YHXB" || isAllSeeing) {
      sv.add(this.state, VIEW_TAG.R2_YHXB);
    }
    if (role === "R3_INFO112" || isAllSeeing) {
      sv.add(this.state, VIEW_TAG.R3_INFO112);
    }
    if (role === "R4_LOGISTICS" || isAllSeeing) {
      sv.add(this.state, VIEW_TAG.R4_LOGISTICS);
    }
    client.view = sv;
  }

  private registerMessageHandlers() {
    this.onMessage("start_simulation", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || (player.role !== "R0_CHIEF" && player.role !== "R5_INSTRUCTOR")) return;
      if (this.state.status !== "lobby") return;

      this.state.status = "running";
      this.logEvent("system", player.role, "Mashg‘ulot boshlandi");
      this.loadBeat(0);
      this.fillWithBots();
    });

    this.onMessage("submit_decision", (client, payload: { key: "A" | "B" | "C" }) => {
      if (this.state.status !== "running" || this.state.paused) return;
      const player = this.state.players.get(client.sessionId);
      if (!player || player.role === "R5_INSTRUCTOR") return;

      const role = player.role as RoleCode;
      const beat = this.scenarioData.beats[this.state.beatIndex];
      const roleConfig = beat.roles[role];
      if (!roleConfig) return;

      if (this.pendingChoices.has(role)) return; // qaror bir marta beriladi

      const keyIndex = KEYS.indexOf(payload?.key);
      const chosen = this.getShuffledOptions(beat, role)[keyIndex];
      if (!chosen) return;

      this.recordChoice(player, role, beat, payload.key, chosen);

      client.send("decision_ack", {
        beatId: beat.beat_id,
        key: payload.key,
        audioOut: chosen.audio_out || null,
      });
      this.updateInstructor();
      this.resolveIfAllReady();
    });

    this.onMessage("role_action", (client, msg: { action?: string; payload?: unknown }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || this.state.status !== "running" || this.state.paused) {
        client.send("action_result", { action: msg?.action, ok: false, message: "Simulyatsiya hozir faol emas." });
        return;
      }
      const role = player.role as RoleCode;
      const action = String(msg?.action || "");
      this.actionContext.beatId = this.state.currentBeatId;
      const result = runRoleAction(this.actionContext, role, action, msg?.payload);
      client.send("action_result", { action, ok: result.ok, message: result.message });
      if (result.ok) {
        this.actionCounts.set(role, (this.actionCounts.get(role) || 0) + 1);
        this.logEvent("action", role, result.message);
        this.updateInstructor();
      }
      if (result.ok && result.notify) this.sendToRole(result.notify.role, "notice", { message: result.notify.message });
    });

    this.onMessage(
      "ptt_audio",
      (client, payload: { channel: 1 | 2 | 3 | 4; targetRole?: RoleCode; pcmBase64: string }) => {
        const sender = this.state.players.get(client.sessionId);
        if (!sender || typeof payload?.pcmBase64 !== "string" || payload.pcmBase64.length > MAX_PCM_BASE64) return;

        const allowedByChannel: Record<number, RoleCode[]> = {
          1: ["R0_CHIEF", "R1_PUBSAFE", "R2_YHXB", "R3_INFO112", "R4_LOGISTICS", "R5_INSTRUCTOR"],
          2: ["R0_CHIEF", "R1_PUBSAFE", "R2_YHXB", "R5_INSTRUCTOR"],
          3: ["R0_CHIEF", "R3_INFO112", "R4_LOGISTICS", "R5_INSTRUCTOR"],
          4: [
            sender.role === "R0_CHIEF" ? payload.targetRole || "R1_PUBSAFE" : "R0_CHIEF",
            "R5_INSTRUCTOR",
          ],
        };
        const recipients = allowedByChannel[payload.channel];
        if (!recipients) return;
        const maySend = payload.channel === 4 || recipients.includes(sender.role as RoleCode);
        if (!maySend) return;

        const now = Date.now();
        if (now - (this.lastRadio.get(sender.role) || 0) > 5000) {
          this.logEvent("radio", sender.role, `Ratsiya: ${payload.channel}-kanal`);
        }
        this.lastRadio.set(sender.role, now);

        this.clients.forEach((targetClient) => {
          if (targetClient.sessionId === client.sessionId) return;
          const targetPlayer = this.state.players.get(targetClient.sessionId);
          if (!targetPlayer) return;
          if (recipients.includes(targetPlayer.role as RoleCode)) {
            targetClient.send("ptt_audio_in", {
              fromRole: sender.role,
              channel: payload.channel,
              noiseLevel: payload.channel === 2 || payload.channel === 3 ? this.state.commsNoiseLevel : 0,
              pcmBase64: payload.pcmBase64,
            });
          }
        });
      }
    );

    this.onMessage("instructor_control", (client, payload: any) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || player.role !== "R5_INSTRUCTOR" || !payload) return;
      const result = this.instructorControl(client, payload);
      if (!result) return;
      client.send("action_result", { action: "instructor_control", ok: result.ok, message: result.text });
      if (result.ok) this.logEvent("teacher", "R5_INSTRUCTOR", result.text);
      this.updateInstructor();
    });
  }

  private instructorControl(client: Client, p: any): ControlResult | null {
    const s = this.state;
    const text = String(p.text ?? "").trim().slice(0, 300);

    switch (p.action) {
      case "toggle_pause":
        s.paused = !s.paused;
        return ok(s.paused ? "Pauza qo‘yildi" : "Mashg‘ulot davom etmoqda");
      case "force_resolve":
        if (s.status !== "running") return no("Simulyatsiya hozir faol emas.");
        this.logEvent("teacher", "R5_INSTRUCTOR", "Tugun majburiy yakunlandi");
        this.resolveCurrentBeat();
        return null;
      case "new_session":
        this.startNewSession();
        return null;
      case "inject_alert":
        if (!text) return no("Avval xabar matnini yozing.");
        s.activeAlertBanner = `SHTAB SIGNALI: ${text.slice(0, 200)}`;
        return ok("Xabar barcha ekranlarga yuborildi.");
      case "clear_alert":
        s.activeAlertBanner = "";
        return ok("Ogohlantirish olib tashlandi");
      case "add_time": {
        const sec = Number(p.value);
        if (s.status !== "running" || !Number.isFinite(sec) || Math.abs(sec) > 600) return no("Simulyatsiya hozir faol emas.");
        s.beatTimerSec = Math.max(5, s.beatTimerSec + Math.round(sec));
        return ok(`Taymer: ${sec > 0 ? "+" : ""}${Math.round(sec)} s`);
      }
      case "set_speed":
        if (![1, 2, 4].includes(Number(p.value))) return no("Noma’lum amal.");
        this.speed = Number(p.value);
        return ok(`Tezlik: ${this.speed}x`);
      case "set_noise": {
        const v = Number(p.value);
        if (!(v >= 0 && v <= 100)) return no("Noma’lum amal.");
        s.commsNoiseLevel = Math.round(v) / 100;
        return ok(`Aloqa shovqini: ${Math.round(v)}%`);
      }
      case "private_message":
        if (!ACTIVE_ROLES.includes(p.role) || !text) return no("Qabul qiluvchi va matnni kiriting.");
        this.sendToRole(p.role, "notice", { message: `O‘qituvchi: ${text}` });
        return ok("Shaxsiy xabar yuborildi.");
      case "world":
        return this.instructorWorld(p, text);
      case "grade": {
        if (!ACTIVE_ROLES.includes(p.role)) return no("Noma’lum rol.");
        const score = p.score === null || p.score === "" || p.score === undefined ? null : Number(p.score);
        if (score !== null && !(score >= 0 && score <= 100)) return no("Ball 0 dan 100 gacha bo‘ladi.");
        this.grades.set(p.role, { score: score === null ? null : Math.round(score), comment: String(p.comment ?? "").slice(0, 600) });
        this.refreshSavedReport();
        return ok("Baho saqlandi.");
      }
      case "general_note":
        this.generalNote = String(p.text ?? "").slice(0, 2000);
        this.refreshSavedReport();
        return ok("Xulosa saqlandi.");
      case "publish_grades":
        if (!this.finalReport) return no("Baholar mashg‘ulot tugagach e’lon qilinadi.");
        this.gradesPublished = true;
        this.refreshSavedReport();
        this.sendFinalReport();
        return ok("Baholar e’lon qilindi.");
      case "archive_list":
        client.send("archive_list", this.listArchive());
        return null;
      case "archive_get": {
        if (ONLINE) return no("Hisobot topilmadi.");
        const name = path.basename(String(p.file || ""));
        const file = path.join(DATA_DIR, "aar", name);
        if (!/^[\w.-]+\.json$/.test(name) || !fs.existsSync(file)) return no("Hisobot topilmadi.");
        client.send("archive_report", JSON.parse(fs.readFileSync(file, "utf-8")));
        return null;
      }
      default:
        return null;
    }
  }

  // O'qituvchi vaziyatni bevosita o'zgartiradi
  private instructorWorld(p: any, text: string): ControlResult {
    const s = this.state;
    const d = s.districts.get(String(p.district));
    const on = Boolean(p.on);
    if (["power", "water", "looting", "crowd", "call"].includes(p.op) && !d) return no("Tuman topilmadi.");
    switch (p.op) {
      case "power":
        d!.powerOn = on;
        return ok(`${d!.name}: elektr ${on ? "yoqildi" : "uzildi"}`);
      case "water":
        d!.waterOn = on;
        return ok(`${d!.name}: suv ${on ? "berildi" : "uzildi"}`);
      case "looting":
        d!.lootingActive = on;
        return ok(`${d!.name}: marodyorlik ${on ? "boshlandi" : "to‘xtatildi"}`);
      case "crowd":
        d!.crowdSize = on ? 900 : 0;
        d!.crowdTension = on ? 80 : 25;
        return ok(`${d!.name}: olomon ${on ? "to‘plandi" : "tarqaldi"}`);
      case "incident": {
        const kind = ["leak", "fire", "damage"].includes(p.kind) ? p.kind : "";
        const f = FACILITIES.get(String(p.facility));
        if (!f || !setIncident(s, f.id, kind)) return no("Obyekt topilmadi.");
        const names: Record<string, string> = { leak: "gaz sizishi", fire: "yong‘in", damage: "shikastlanish", "": "hodisa bartaraf etildi" };
        return ok(`${f.name}: ${names[kind]}`);
      }
      case "convoy_delay": {
        const c = s.convoys.get(String(p.convoy));
        if (!c || c.status === "arrived") return no("Kolonna topilmadi yoki yetib borgan.");
        c.etaMinutes += 15;
        c.etaTotal = Math.max(c.etaTotal, c.etaMinutes);
        c.status = "delayed";
        c.escortActive = false;
        return ok("Kolonna kechikdi: +15 daq");
      }
      case "call": {
        if (!text) return no("Tuman va matnni kiriting.");
        const expected = ["FVV", "103", "R1", "R2"].includes(p.expected) ? p.expected : "FVV";
        const id = `SOS-T${String(this.roomId || "").replace(/\W/g, "").slice(0, 5)}${++this.callSeq}`;
        CALL_ROUTES[id] = [expected];
        RippleEngine.pushCall112(s, id, d!.id, p.severity === "utility" ? "utility" : "life_threat", text);
        return ok(`112 ga chaqiruv tushdi: ${d!.name}`);
      }
      default:
        return no("Noma’lum amal.");
    }
  }

  private listArchive() {
    if (ONLINE) return []; // begona jamoalar hisoboti ko‘rinmasin
    const dir = path.join(DATA_DIR, "aar");
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().reverse().slice(0, 60).flatMap((file) => {
      try {
        const r = JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8"));
        return [{ file, finishedAt: r.finishedAt, ending: r.ending, marks: (r.evaluation || []).map((e: any) => [e.role, e.final, e.mark]) }];
      } catch {
        return [];
      }
    });
  }

  private sendFinalReport() {
    this.clients.forEach((c) => {
      const role = this.state.players.get(c.sessionId)?.role as RoleCode;
      if (role) c.send("simulation_finished", this.reportFor(role));
    });
  }

  // Baho keyin qo'yilsa, saqlangan hisobot ham yangilanadi
  private refreshSavedReport() {
    if (this.finalReport) this.saveReport(this.fullReport());
  }

  private fullReport() {
    return {
      ...(this.finalReport as { roomId: string; finishedAt: string }),
      evaluation: this.evaluation(), generalNote: this.generalNote, history: this.metricHistory, events: this.events,
    };
  }

  loadBeat(index: number) {
    if (index >= this.scenarioData.beats.length) {
      this.finishSimulation();
      return;
    }

    const beat = this.scenarioData.beats[index];
    this.state.beatIndex = index;
    this.state.currentBeatId = beat.beat_id;
    this.state.phase = beat.phase;
    this.state.simClock = beat.sim_time;
    this.state.temperatureC = beat.temperature_c;
    this.state.beatTimerSec = beat.real_timer_sec;
    this.state.activeAlertBanner = "";
    this.pendingChoices.clear();
    this.responseSecs.clear();
    this.elapsedSec = 0;
    this.logEvent("beat", "", beat.title);

    this.state.players.forEach((p) => {
      p.submittedCurrentBeat = false;
      p.lastChoiceKey = "";
      if (p.bot) this.planBot(p.role as RoleCode);
    });

    RippleEngine.applyPreBeatModifiers(
      beat.beat_id,
      this.state,
      this.openIssues,
      beat.default_crowd_size || 350
    );

    beat.branch_modifiers?.forEach((mod) => {
      const singleHit = mod.if_issue && this.openIssues.has(mod.if_issue);
      const anyHit = mod.if_any_issues?.some((id) => this.openIssues.has(id));
      if ((singleHit || anyHit) && mod.alert_banner) {
        this.state.activeAlertBanner = mod.alert_banner;
      }
    });

    this.applyDueIssues(beat.beat_id);
    this.updateInstructor();

    this.clients.forEach((client) => {
      const p = this.state.players.get(client.sessionId);
      if (p) this.sendBeatPromptToClient(client, p.role as RoleCode);
    });
  }

  private sendBeatPromptToClient(client: Client, role: RoleCode) {
    const beat = this.scenarioData.beats[this.state.beatIndex];
    if (!beat) return;

    if (role === "R5_INSTRUCTOR") {
      client.send("beat_started", {
        beatId: beat.beat_id,
        title: beat.title,
        simTime: beat.sim_time,
        introSlot: beat.global_media?.intro_video_slot,
        allRoles: beat.roles,
        openIssues: Array.from(this.openIssues),
      });
      return;
    }

    const roleData = beat.roles[role];
    if (!roleData) return;

    client.send("beat_started", {
      beatId: beat.beat_id,
      title: beat.title,
      simTime: beat.sim_time,
      introSlot: beat.global_media?.intro_video_slot,
      promptShort: roleData.prompt_short,
      audioIn: roleData.audio_in,
      videoSlot: roleData.video_slot,
      submittedKey: this.state.players.get(client.sessionId)?.submittedCurrentBeat
        ? this.state.players.get(client.sessionId)!.lastChoiceKey
        : null,
      options: this.getShuffledOptions(beat, role).map((o, i) => ({
        key: KEYS[i],
        label: o.label,
        detail: o.detail,
      })),
    });
  }

  private getShuffledOptions(beat: ScenarioBeat, role: RoleCode): ScenarioOption[] {
    const id = `${beat.beat_id}:${role}`;
    let order = this.optionOrder.get(id);
    if (!order) {
      order = [...beat.roles[role].options];
      for (let i = order.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [order[i], order[j]] = [order[j], order[i]];
      }
      this.optionOrder.set(id, order);
    }
    return order;
  }

  private resolveIfAllReady() {
    if (this.state.status !== "running" || this.state.paused) return;
    const roles = this.getConnectedActiveRoles();
    if (roles.length > 0 && roles.every((r) => this.pendingChoices.has(r))) this.resolveCurrentBeat();
  }

  // Avvalgi xatolarning oqibati belgilangan tugunda yuzaga chiqadi.
  private applyDueIssues(beatId: string) {
    for (const issue of this.openIssues) {
      const rule = this.balance.issues[issue];
      if (!rule || rule.hitBeat !== beatId || this.hitIssues.has(issue)) continue;
      this.hitIssues.add(issue);
      if (rule.effects) applyEffects(this.state, rule.effects);
      if (rule.banner) this.state.activeAlertBanner = rule.banner;
      if (rule.casualties) {
        this.pendingCasualties.push({
          issue,
          count: rule.casualties,
          confirmAtBeatIndex: this.state.beatIndex + 1,
        });
      }
    }
    this.refreshCasualties();
  }

  // Keyingi tugunlardagi to'g'ri qaror avvalgi xatoni yumshatadi.
  private recoverIssues(beatId: string, role: RoleCode) {
    for (const issue of [...this.openIssues]) {
      const rule = this.balance.issues[issue];
      if (!rule?.recover?.some((r) => r.beat === beatId && r.role === role)) continue;
      this.openIssues.delete(issue);
      this.resolvedIssues.add(issue);
      if (this.hitIssues.has(issue) && rule.effects) {
        applyEffects(this.state, rule.effects, -this.balance.recoverRefund);
      }
    }
  }

  private refreshCasualties() {
    this.pendingCasualties = this.pendingCasualties.filter((p) => {
      if (this.state.beatIndex < p.confirmAtBeatIndex) return true;
      if (this.openIssues.has(p.issue)) this.state.casualtiesConfirmed += p.count;
      return false;
    });
    const n = this.state.casualtiesConfirmed;
    this.state.casualtyState = this.pendingCasualties.length
      ? "verifying"
      : n > 0 ? `confirmed_${n}` : "confirmed_zero";
  }

  resolveCurrentBeat() {
    const beat = this.scenarioData.beats[this.state.beatIndex];
    if (!beat) return;

    const fatigueMultiplier = this.state.staffFatigue > 72 ? 0.7 : 1.0;
    this.state.staffFatigue = RippleEngine.clamp(this.state.staffFatigue + 3.2);

    for (const role of ACTIVE_ROLES) {
      if (!beat.roles[role]) continue;
      const chosen = this.pendingChoices.get(role);
      if (chosen) {
        this.applyOptionEffects(beat, role, chosen, fatigueMultiplier);
        this.debt.record(role, chosen.tier);
      } else {
        this.applyNoDecision(beat, role);
      }
    }
    this.debt.applyPenalties(this.state);
    applyForces(this.state, this.actionContext);
    resolveGuards(this.state).forEach((id) =>
      this.logEvent("system", "", `${FACILITIES.get(id)!.name}: shikastlanish (qo‘riqlov yo‘q edi)`));

    RippleEngine.evaluatePostBeatRipples(
      beat.beat_id,
      this.state,
      this.openIssues,
      this.resolvedIssues,
      this.flags
    );

    this.refreshCasualties();
    for (const role of ACTIVE_ROLES) {
      if (this.pendingChoices.get(role)?.tier === "optimal") this.recoverIssues(beat.beat_id, role);
    }

    this.recordMetrics(beat.beat_id);
    if (this.firearmCrowdFlag) {
      this.finishSimulation();
      return;
    }

    this.loadBeat(this.state.beatIndex + 1);
  }

  // Javob bermaslik alohida natija: qonunbuzarlik deb yozilmaydi.
  private applyNoDecision(beat: ScenarioBeat, role: RoleCode) {
    applyEffects(this.state, this.balance.noDecisionEffects);
    this.debt.record(role, "no_decision");
    this.aarLog.push({
      timestamp: this.state.simClock,
      beatId: beat.beat_id,
      role,
      choiceKey: "-",
      tier: "no_decision",
      label: "Qaror berilmadi",
      rationale: "Vaqt tugadi yoki o‘yinchi aloqada bo‘lmadi.",
      bestLabel: this.bestLabel(beat, role),
    });
  }

  private bestLabel(beat: ScenarioBeat, role: RoleCode): string {
    return beat.roles[role].options.find((o) => o.tier === "optimal")?.label || "";
  }

  private applyOptionEffects(
    beat: ScenarioBeat,
    role: RoleCode,
    option: ScenarioOption,
    fatigueMultiplier: number
  ) {
    const beatId = beat.beat_id;
    const eff = option.effects || {};
    applyEffects(this.state, scaleOptionEffects(eff, this.balance, fatigueMultiplier));
    if (eff.casualties_delta) {
      this.state.casualtiesConfirmed += eff.casualties_delta;
    }

    option.flags_add?.forEach((f) => this.flags.add(f));
    option.issues_add?.forEach((i) => this.openIssues.add(i));
    option.resolves_issues?.forEach((i) => {
      if (this.openIssues.delete(i)) this.resolvedIssues.add(i);
    });

    if (option.red_line_flag === "illegal_curfew_flag") {
      this.illegalCurfewFlag = true;
      this.state.prosecutorWarning = true;
      this.state.activeAlertBanner = option.legal_warning || "PROKURATURA OGOHLANTIRISHI: O‘RQ-737 buzilishi!";
    }
    if (option.red_line_flag === "firearm_crowd_flag") {
      this.firearmCrowdFlag = true;
      this.state.prosecutorWarning = true;
      this.state.activeAlertBanner =
        option.legal_warning ||
        "KRITIK QONUNBUZARLIK: O‘RQ-407 (21–24-moddalar) — olomonda qurol qo‘llanildi!";
    }

    option.npc_requests?.forEach((req, idx) => {
      const item = new InteragencyRequest();
      item.reqId = `${beatId}_${req.targetAgency}_${idx}`;
      item.targetAgency = req.targetAgency;
      item.requestType = req.requestType;
      item.status = "dispatched";
      item.etaMinutes = req.escortR2 ? 15 : 35;
      item.escortLinkedR2 = Boolean(req.escortR2);
      item.guardLinkedR1 = Boolean(req.guardR1);
      this.state.interagencyRequests.push(item);
    });

    this.aarLog.push({
      timestamp: this.state.simClock,
      beatId,
      role,
      choiceKey: option.key,
      tier: option.tier,
      label: option.label,
      rationale: option.rationale || option.detail,
      bestLabel: this.bestLabel(beat, role),
      legalWarning: option.legal_warning,
      responseSec: this.responseSecs.get(role),
    });
  }

  private finishSimulation() {
    // Hali tekshirilayotgan jabrlanganlar yakunda aniqlanadi.
    this.pendingCasualties.forEach((p) => (p.confirmAtBeatIndex = 0));
    this.refreshCasualties();

    this.state.status = "finished";
    const ending = RippleEngine.computeEnding(
      this.state,
      this.illegalCurfewFlag,
      this.firearmCrowdFlag
    );
    this.state.finalEndingCode = ending;

    const report = {
      roomId: this.roomId,
      finishedAt: new Date().toISOString(),
      ending,
      metrics: {
        humanSafety: Math.round(this.state.humanSafety),
        utilityStability: Math.round(this.state.utilityStability),
        publicTrust: Math.round(this.state.publicTrust),
        legality: Math.round(this.state.legality),
        resourceReserve: Math.round(this.state.resourceReserve),
        staffFatigue: Math.round(this.state.staffFatigue),
      },
      casualtyState: this.state.casualtyState,
      casualtiesConfirmed: this.state.casualtiesConfirmed,
      openIssues: Array.from(this.openIssues),
      resolvedIssues: Array.from(this.resolvedIssues),
      serviceDebt: this.debt.snapshot(),
      decisions: this.aarLog,
    };

    this.finalReport = report;
    completedAarArchive.set(this.roomId, report);
    this.logEvent("system", "", "Mashg‘ulot yakunlandi");
    this.saveReport(this.fullReport());
    this.updateInstructor();
    this.sendFinalReport();
  }

  private saveReport(report: { roomId: string; finishedAt: string }) {
    if (!report.roomId || ONLINE) return; // sinov rejimi yoki internet serveri
    try {
      const dir = path.join(DATA_DIR, "aar");
      fs.mkdirSync(dir, { recursive: true });
      const stamp = report.finishedAt.replace(/[:.]/g, "-");
      fs.writeFileSync(path.join(dir, `${stamp}_${report.roomId}.json`), JSON.stringify(report, null, 2));
    } catch (err) {
      console.error("[AAR] Hisobot saqlanmadi:", err);
    }
  }

  // Yangi mashg'ulot: xona yopiladi, keyingi kirgan o'yinchi yangi xona ochadi.
  private startNewSession() {
    this.lock();
    this.broadcast("session_reset", {});
    this.clock.setTimeout(() => this.disconnect(), 500);
  }

  private sendToRole(role: RoleCode, type: string, payload: unknown) {
    this.clients.forEach((c) => {
      if (this.state.players.get(c.sessionId)?.role === role) c.send(type, payload);
    });
  }

  private sendToInstructor(type: string, payload: unknown) {
    this.sendToRole("R5_INSTRUCTOR", type, payload);
  }

  private onTickSecond() {
    for (let i = 0; i < this.speed; i++) this.stepSecond();
  }

  private stepSecond() {
    if (this.state.status !== "running" || this.state.paused) return;
    this.elapsedSec++;
    const beatIndex = this.state.beatIndex;
    this.runBots();
    this.resolveIfAllReady();
    if (this.state.status !== "running" || this.state.beatIndex !== beatIndex) return;

    applyCorridors(this.state, this.actionContext);
    RippleEngine.tickSecond(this.state, (call) => {
      if (call.severity === "life_threat") applyEffects(this.state, { humanSafety: -0.5 });
      this.logEvent("system", "R3_INFO112", `${call.callId}: chaqiruv vaqti o‘tdi`);
    });
    tickFacilities(this.state, this.flags, this.actionContext.corridors);

    if (this.state.beatTimerSec > 0) {
      this.state.beatTimerSec -= 1;
    } else {
      this.resolveCurrentBeat();
    }
  }

  private getConnectedActiveRoles(): RoleCode[] {
    const list: RoleCode[] = [];
    this.state.players.forEach((p) => {
      if (p.connected && ACTIVE_ROLES.includes(p.role as RoleCode)) {
        list.push(p.role as RoleCode);
      }
    });
    return list;
  }

  private seedInitialTashkentEntities() {
    const districts = [
      { id: "yunusobod", name: "Yunusobod", risk: "critical" },
      { id: "olmazor", name: "Olmazor", risk: "critical" },
      { id: "chilonzor", name: "Chilonzor", risk: "critical" },
      { id: "shayxontohur", name: "Shayxontohur", risk: "high" },
      { id: "mirzo_ulugbek", name: "Mirzo Ulug‘bek", risk: "high" },
      { id: "yakkasaroy", name: "Yakkasaroy", risk: "high" },
      { id: "sergeli", name: "Sergeli", risk: "high" },
      { id: "uchtepa", name: "Uchtepa", risk: "medium" },
      { id: "yashnobod", name: "Yashnobod", risk: "medium" },
      { id: "mirobod", name: "Mirobod", risk: "medium" },
      { id: "yangihayot", name: "Yangihayot", risk: "medium" },
      { id: "bektemir", name: "Bektemir", risk: "medium" },
    ];
    districts.forEach((d) => {
      const item = new DistrictTelemetry();
      item.id = d.id;
      item.name = d.name;
      item.riskLevel = d.risk;
      item.assignedOfficers = ["olmazor", "yunusobod", "shayxontohur"].includes(d.id) ? 6 : 4;
      this.state.districts.set(d.id, item);
    });

    const rshtyoim = new ExternalHospitalFeed();
    rshtyoim.id = "rshtyoim";
    rshtyoim.name = "Chilonzor RSHTYoIM";
    rshtyoim.dieselMinutesLeft = 180;
    this.state.hospitals.set("rshtyoim", rshtyoim);

    const klinika4 = new ExternalHospitalFeed();
    klinika4.id = "klinika4";
    klinika4.name = "4-son shahar klinik shifoxonasi";
    klinika4.dieselMinutesLeft = 165;
    this.state.hospitals.set("klinika4", klinika4);

    const convoy = new CorridorConvoy();
    convoy.convoyId = "diesel_rshtyoim";
    convoy.label = "SSV Dizel sisternasi -> RSHTYoIM";
    convoy.targetDistrict = "chilonzor";
    convoy.etaMinutes = convoy.etaTotal = 22;
    this.state.convoys.set(convoy.convoyId, convoy);

    const sos1 = new EmergencyCall112();
    sos1.callId = "SOS-101";
    sos1.districtId = "yunusobod";
    sos1.severity = "life_threat";
    sos1.summary = "11-daha liftda 3 kishi qolib ketdi (biri yurak bemori)";
    this.state.calls112.push(sos1);
  }
}
