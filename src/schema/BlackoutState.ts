import {
  Schema,
  MapSchema,
  ArraySchema,
  type,
  view,
} from "@colyseus/schema";

export type RoleCode =
  | "R0_CHIEF"
  | "R1_PUBSAFE"
  | "R2_YHXB"
  | "R3_INFO112"
  | "R4_LOGISTICS"
  | "R5_INSTRUCTOR";

export const VIEW_TAG = {
  R0_CHIEF: 1,
  R1_PUBSAFE: 2, // teglar bit niqobi: faqat 2 ning darajalari
  R2_YHXB: 4,
  R3_INFO112: 8,
  R4_LOGISTICS: 16,
  FACILITY: 32, // shahar obyektlari: R3 dan boshqa hamma
} as const;

export class PlayerSlot extends Schema {
  @type("string") sessionId: string = "";
  @type("string") role: string = "";
  @type("string") callsign: string = "";
  @type("boolean") connected: boolean = true;
  @type("boolean") submittedCurrentBeat: boolean = false;
  @type("string") lastChoiceKey: string = "";
  @type("boolean") bot: boolean = false; // o'yinchi yetmasa rolni bot o'ynaydi
}

export class DistrictTelemetry extends Schema {
  @type("string") id: string = "";
  @type("string") name: string = "";
  @type("string") riskLevel: string = "high";
  @type("boolean") powerOn: boolean = false;
  @type("boolean") waterOn: boolean = false;
  @type("number") assignedOfficers: number = 0;

  @view(VIEW_TAG.R1_PUBSAFE) @type("number") crowdSize: number = 0;
  @view(VIEW_TAG.R1_PUBSAFE) @type("number") crowdTension: number = 20;
  @view(VIEW_TAG.R1_PUBSAFE) @type("boolean") lootingActive: boolean = false;
}

export class CorridorConvoy extends Schema {
  @type("string") convoyId: string = "";
  @type("string") label: string = "";
  @type("string") targetDistrict: string = "";
  @type("number") etaMinutes: number = 25;
  @type("number") etaTotal: number = 25; // xaritadagi joyini hisoblash uchun
  @type("boolean") escortActive: boolean = false;
  @type("string") status: string = "delayed";
}

export class EmergencyCall112 extends Schema {
  @type("string") callId: string = "";
  @type("string") districtId: string = "";
  @type("string") severity: string = "life_threat";
  @type("string") summary: string = "";
  @type("number") ttlSeconds: number = 90;
  @type("string") routedTo: string = "unassigned";
  @type("string") status: string = "open"; // open | routed | expired
}

export class InternalIibbLogistics extends Schema {
  @type("number") hqGeneratorMinutes: number = 240;
  @type("number") districtGeneratorsAvg: number = 180;
  @type("number") patrolFuelLiters: number = 14000;
  @type("number") tetraBatteriesReady: number = 320;
  @type("boolean") shiftCateringActive: boolean = false;
}

export class ExternalHospitalFeed extends Schema {
  @type("string") id: string = "";
  @type("string") name: string = "";
  @type("number") dieselMinutesLeft: number = 180;
  @type("string") status: string = "generator";
}

export class InteragencyRequest extends Schema {
  @type("string") reqId: string = "";
  @type("string") targetAgency: string = "HOKIMIYAT";
  @type("string") requestType: string = "";
  @type("string") status: string = "pending";
  @type("number") etaMinutes: number = 20;
  @type("boolean") escortLinkedR2: boolean = false;
  @type("boolean") guardLinkedR1: boolean = false;
}

export class Facility extends Schema {
  @type("string") id: string = "";
  @type("string") kind: string = "";
  @type("string") district: string = "";
  @type("string") status: string = "normal"; // normal | backup | low | critical | off | restoring
  @type("number") level: number = 50;
  @type("number") backupMin: number = 0;
  @type("number") queue: number = 0;
  @type("string") incident: string = ""; // leak | fire | damage
  @type("boolean") guarded: boolean = false;
  @type("boolean") marked: boolean = false;
  fuelTick = 0; // faqat serverda
}

export class Junction extends Schema {
  @type("string") id: string = "";
  @type("number") jam: number = 50;
  @type("boolean") post: boolean = false;
}

export class BlackoutRoomState extends Schema {
  @type("string") status: string = "lobby";
  @type("number") beatIndex: number = 0;
  @type("string") currentBeatId: string = "B01";
  @type("number") phase: number = 1;
  @type("string") simClock: string = "17.11.2026 18:30";
  @type("number") temperatureC: number = -4;
  @type("number") beatTimerSec: number = 300;
  @type("boolean") paused: boolean = false;

  @type("number") commsNoiseLevel: number = 0;
  @type("boolean") prosecutorWarning: boolean = false;
  @type("string") activeAlertBanner: string = "";
  @type("string") casualtyState: string = "confirmed_zero";
  @type("number") casualtiesConfirmed: number = 0;
  @type("string") finalEndingCode: string = "";

  @view(VIEW_TAG.R0_CHIEF) @type("number") humanSafety: number = 76;
  @view(VIEW_TAG.R0_CHIEF) @type("number") utilityStability: number = 18;
  @view(VIEW_TAG.R0_CHIEF) @type("number") publicTrust: number = 66;
  @view(VIEW_TAG.R0_CHIEF) @type("number") legality: number = 100;
  @view(VIEW_TAG.R0_CHIEF) @type("number") resourceReserve: number = 88;
  @view(VIEW_TAG.R0_CHIEF) @type("number") staffFatigue: number = 18;

  @type({ map: PlayerSlot }) players = new MapSchema<PlayerSlot>();
  @type({ map: DistrictTelemetry }) districts = new MapSchema<DistrictTelemetry>();

  @view(VIEW_TAG.R2_YHXB) @type({ map: CorridorConvoy }) convoys = new MapSchema<CorridorConvoy>();
  @view(VIEW_TAG.R2_YHXB) @type({ map: Junction }) junctions = new MapSchema<Junction>();
  @view(VIEW_TAG.R2_YHXB) @type("string") openCorridors: string = "markaz";
  @view(VIEW_TAG.FACILITY) @type({ map: Facility }) facilities = new MapSchema<Facility>();
  @view(VIEW_TAG.R3_INFO112) @type([EmergencyCall112]) calls112 = new ArraySchema<EmergencyCall112>();
  @view(VIEW_TAG.R4_LOGISTICS) @type(InternalIibbLogistics) iibbLogistics = new InternalIibbLogistics();
  @view(VIEW_TAG.R4_LOGISTICS) @type({ map: ExternalHospitalFeed }) hospitals = new MapSchema<ExternalHospitalFeed>();
  @view(VIEW_TAG.R4_LOGISTICS) @type([InteragencyRequest]) interagencyRequests = new ArraySchema<InteragencyRequest>();
}
