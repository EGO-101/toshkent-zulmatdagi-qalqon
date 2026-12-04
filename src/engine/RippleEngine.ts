import {
  BlackoutRoomState,
  CorridorConvoy,
  EmergencyCall112,
} from "../schema/BlackoutState.js";

export class RippleEngine {
  static clamp(val: number, min = 0, max = 100): number {
    return Math.max(min, Math.min(max, Math.round(val * 10) / 10));
  }

  static applyPreBeatModifiers(
    beatId: string,
    state: BlackoutRoomState,
    openIssues: Set<string>,
    defaultCrowdSize = 350
  ): void {
    if (beatId === "B02") {
      if (
        openIssues.has("b01_metro_crush_risk") ||
        openIssues.has("b01_streets_unpatrolled")
      ) {
        ["shayxontohur", "chilonzor"].forEach((id) => {
          const d = state.districts.get(id);
          if (d) d.crowdTension = this.clamp(d.crowdTension + 15);
        });
      }
      this.pushCall112(
        state,
        "SOS-201",
        "shayxontohur",
        "life_threat",
        "Paxtakor metro chiqishida tiqilinch va 45 liftda SOS"
      );
    }

    if (beatId === "B04") {
      const convoy = state.convoys.get("diesel_rshtyoim");
      if (
        convoy &&
        (openIssues.has("b01_inner_gridlock") ||
          openIssues.has("b01_total_gridlock"))
      ) {
        convoy.status = "delayed";
        convoy.etaMinutes += 15;
      }
      this.pushCall112(
        state,
        "SOS-401",
        "mirobod",
        "utility",
        "Amir Temur – Buyuk Ipak Yo‘li chorrahasida to‘liq tirbandlik (PQ-314)"
      );
    }

    if (beatId === "B05") {
      const rshtyoim = state.hospitals.get("rshtyoim");
      const convoy = state.convoys.get("diesel_rshtyoim");
      if (rshtyoim && openIssues.has("b01_no_hospital_audit")) {
        rshtyoim.dieselMinutesLeft = 95;
        rshtyoim.status = "critical";
      }
      if (convoy && openIssues.has("b01_inner_gridlock")) {
        convoy.etaMinutes += 25;
      }
    }

    if (beatId === "B07") {
      if (openIssues.has("b06_no_gas_warning")) {
        state.activeAlertBanner =
          "OGOHLANTIRISH: B06 da gaz/is gazi ogohlantirishi berilmagan — Olmazor va Chilonzorda xavf yuqori!";
      }
      this.pushCall112(
        state,
        "SOS-701",
        "olmazor",
        "utility",
        "Qodiriya nasosi to‘xtadi, suv punktida navbat taranglashmoqda"
      );
      this.ensureConvoy(
        state,
        "water_olmazor",
        "Suv sisternasi -> Olmazor/Yunusobod",
        "olmazor",
        28
      );
    }

    if (beatId === "B09") {
      this.pushCall112(
        state,
        "SOS-901",
        "mirzo_ulugbek",
        "life_threat",
        "Qorasuv-6 (-10°C): hovli gulxanlari va yolg‘iz keksa murojaati (PQ-314)"
      );
    }

    if (beatId === "B10") {
      const yunusobod = state.districts.get("yunusobod");
      if (yunusobod) {
        const escalated =
          openIssues.has("b01_false_eta_promise") ||
          openIssues.has("b05_hospital_panic") ||
          openIssues.has("b05_diesel_late_40m") ||
          openIssues.has("b07_unequal_water") ||
          openIssues.has("b08_panic_spike");
        yunusobod.crowdSize = escalated ? 1200 : defaultCrowdSize;
        yunusobod.crowdTension = escalated ? 88 : 55;
      }
    }

    if (beatId === "B11" && state.staffFatigue > 72) {
      state.activeAlertBanner =
        "CHARCHOQ CHEGARASI (>72): Barcha xizmatlar samaradorligi 0.70x ga tushdi — 3 smenali rotatsiya zarur!";
    }

    if (beatId === "B12") {
      const gas = state.facilities.get("g_markaz");
      if (gas) gas.incident = "leak";
      this.pushCall112(
        state,
        "SOS-1201",
        "yakkasaroy",
        "life_threat",
        "Yakkasaroyda gaz sizishi + suv punktida mushtlashuv (O‘RQ-407)"
      );
      this.ensureConvoy(
        state,
        "gas_104_yakkasaroy",
        "104 Gaz avariya va FVV -> Yakkasaroy",
        "yakkasaroy",
        14
      );
    }

    if (beatId === "B14" && openIssues.has("b06_no_gas_warning")) {
      state.activeAlertBanner =
        "GAZ XAVFI: B06 ogohlantirishi berilmagani sababli qayta yoqishda portlash xavfi yuqori!";
    }
  }

  static evaluatePostBeatRipples(
    beatId: string,
    state: BlackoutRoomState,
    openIssues: Set<string>,
    resolvedIssues: Set<string>,
    flags: Set<string>
  ): void {
    if (beatId === "B01") {
      state.commsNoiseLevel = openIssues.has("b01_comms_blindness")
        ? 0.65
        : 0.05;
      if (openIssues.has("b01_102_power_drop")) {
        state.iibbLogistics.hqGeneratorMinutes = 30;
      }
      if (flags.has("b01_iibb_power_ok")) {
        state.iibbLogistics.tetraBatteriesReady = 360;
      }
    }

    if (beatId === "B02") {
      if (
        openIssues.has("b02_exit_crush") ||
        openIssues.has("b02_delayed_rescue")
      ) {
        state.humanSafety = this.clamp(state.humanSafety - 3);
      }
    }

    if (beatId === "B03") {
      if (openIssues.has("b03_info_vacuum")) {
        state.publicTrust = this.clamp(state.publicTrust - 5);
      }
      if (flags.has("b03_honest_comms")) {
        state.publicTrust = this.clamp(state.publicTrust + 3);
      }
    }

    if (beatId === "B04") {
      if (
        flags.has("b04_pq314_joint_ops") &&
        flags.has("b04_hospital_corridor_ready")
      ) {
        const convoy = state.convoys.get("diesel_rshtyoim");
        if (convoy) {
          convoy.escortActive = true;
          convoy.status = "en_route";
        }
        state.utilityStability = this.clamp(state.utilityStability + 3);
      }
    }

    if (beatId === "B05") {
      const delayed =
        openIssues.has("b05_diesel_late_40m") ||
        openIssues.has("b05_convoy_stalled") ||
        openIssues.has("b05_ssv_uncoordinated");
      if (delayed) {
        state.humanSafety = this.clamp(state.humanSafety - 4);
        const klinika4 = state.hospitals.get("klinika4");
        if (klinika4) klinika4.status = "critical";
      } else if (flags.has("b05_diesel_arrived_ontime")) {
        state.hospitals.forEach((h) => {
          h.dieselMinutesLeft += 240;
          h.status = "refueled";
        });
        state.facilities.forEach((f) => {
          if (f.kind === "hospital") f.backupMin += 240;
        });
      }
    }

    if (beatId === "B06" && flags.has("b06_gas_safety_warned")) {
      if (openIssues.delete("b06_no_gas_warning")) {
        resolvedIssues.add("b06_no_gas_warning");
      }
    }

    if (beatId === "B07") {
      const priorityIds = ["olmazor", "yunusobod", "shayxontohur"];
      if (flags.has("b07_fair_water_plan")) {
        priorityIds.forEach((id) => {
          const d = state.districts.get(id);
          if (d) {
            d.waterOn = true;
            d.crowdTension = this.clamp(d.crowdTension - 10);
          }
        });
      }
      if (openIssues.has("b07_unequal_water")) {
        priorityIds.forEach((id) => {
          const d = state.districts.get(id);
          if (d) d.crowdTension = this.clamp(d.crowdTension + 15);
        });
      }
    }

    if (beatId === "B08") {
      if (openIssues.has("b08_panic_spike")) {
        ["shayxontohur", "sergeli"].forEach((id) => {
          const d = state.districts.get(id);
          if (d) d.lootingActive = true;
        });
      }
      if (flags.has("b08_deepfake_debunked")) {
        state.publicTrust = this.clamp(state.publicTrust + 4);
        if (openIssues.delete("b01_false_eta_promise")) {
          resolvedIssues.add("b01_false_eta_promise");
        }
      }
    }

    if (beatId === "B09") {
      if (flags.has("b09_vulnerable_protected")) {
        state.humanSafety = this.clamp(state.humanSafety + 4);
      }
      if (openIssues.has("b09_bonfire_backlash")) {
        const m = state.districts.get("mirzo_ulugbek");
        if (m) m.crowdTension = this.clamp(m.crowdTension + 12);
      }
    }

    if (beatId === "B10") {
      if (openIssues.has("b10_aid_blocked_by_ypk")) {
        state.publicTrust = this.clamp(state.publicTrust - 5);
      }
      if (openIssues.has("b10_crowd_clashes")) {
        const y = state.districts.get("yunusobod");
        if (y) y.crowdTension = 92;
      }
    }

    if (beatId === "B11") {
      if (flags.has("b11_shift_rotation_active")) {
        state.staffFatigue = this.clamp(state.staffFatigue - 5.2);
        state.iibbLogistics.shiftCateringActive = true;
        ["chilonzor", "sergeli"].forEach((id) => {
          const d = state.districts.get(id);
          if (d) d.lootingActive = false;
        });
      } else if (openIssues.has("b11_extreme_fatigue")) {
        state.staffFatigue = this.clamp(state.staffFatigue + 6);
        const sergeli = state.districts.get("sergeli");
        if (sergeli) sergeli.lootingActive = true;
      }
    }

    if (beatId === "B12" && flags.has("b12_orq407_respected")) {
      const gas = state.facilities.get("g_markaz");
      if (gas?.incident === "leak") gas.incident = "";
      const yk = state.districts.get("yakkasaroy");
      if (yk) yk.crowdTension = this.clamp(yk.crowdTension - 10);
    }

    if (beatId === "B13") {
      if (openIssues.has("b13_second_blackout")) {
        state.activeAlertBanner =
          "IKKILAMCHI BLEKAUT: Transformatorlar qayta yuklanishdan o‘chdi!";
        state.utilityStability = this.clamp(state.utilityStability - 10);
        state.districts.forEach((d) => {
          d.powerOn = false;
        });
      } else {
        state.hospitals.forEach((h) => {
          h.status = "grid";
        });
        let idx = 0;
        state.districts.forEach((d) => {
          if (idx < 6) d.powerOn = true;
          idx++;
        });
      }
    }

    if (beatId === "B14") {
      if (
        flags.has("b14_safe_gas_restart") &&
        !openIssues.has("b06_no_gas_warning")
      ) {
        state.utilityStability = this.clamp(state.utilityStability + 6);
        state.humanSafety = this.clamp(state.humanSafety + 4);
      } else if (
        !flags.has("b14_safe_gas_restart") &&
        openIssues.has("b06_no_gas_warning")
      ) {
        state.casualtiesConfirmed += 2;
        state.humanSafety = this.clamp(state.humanSafety - 10);
        state.activeAlertBanner =
          "GAZ CHAQNASHI: Tekshiruvsiz yoqish sababli talafot qayd etildi!";
      }
    }

    if (beatId === "B15") {
      state.facilities.forEach((f) => (f.incident = ""));
      state.districts.forEach((d) => {
        d.powerOn = true;
        d.waterOn = true;
        d.lootingActive = false;
      });
    }
  }

  static tickSecond(
    state: BlackoutRoomState,
    onCallExpired?: (call: EmergencyCall112) => void
  ): void {
    state.hospitals.forEach((h) => {
      if (h.dieselMinutesLeft > 0 && h.status !== "grid") {
        h.dieselMinutesLeft = Math.max(0, h.dieselMinutesLeft - 0.15);
      }
      if (h.status !== "grid" && h.status !== "refueled") {
        if (h.dieselMinutesLeft <= 45) h.status = "critical";
        else if (h.dieselMinutesLeft <= 120) h.status = "generator";
      }
    });

    if (state.iibbLogistics.hqGeneratorMinutes > 0) {
      state.iibbLogistics.hqGeneratorMinutes = Math.max(
        0,
        state.iibbLogistics.hqGeneratorMinutes - 0.1
      );
    }
    if (state.iibbLogistics.patrolFuelLiters > 0) {
      state.iibbLogistics.patrolFuelLiters = Math.max(
        0,
        state.iibbLogistics.patrolFuelLiters - 0.5
      );
    }

    for (let i = 0; i < state.calls112.length; i++) {
      const c = state.calls112[i];
      if (c.status !== "open") continue;
      if (c.ttlSeconds > 0) c.ttlSeconds -= 1;
      if (c.ttlSeconds === 0) {
        c.status = "expired";
        onCallExpired?.(c);
      }
    }

    state.convoys.forEach((c) => {
      if (c.status === "en_route" && c.etaMinutes > 0) {
        c.etaMinutes = Math.max(0, c.etaMinutes - (c.escortActive ? 0.25 : 0.1));
        if (c.etaMinutes === 0) c.status = "arrived";
      }
    });

    state.interagencyRequests.forEach((r) => {
      if (r.status === "dispatched" && r.etaMinutes > 0) {
        r.etaMinutes = Math.max(0, r.etaMinutes - (r.escortLinkedR2 ? 0.2 : 0.1));
        if (r.etaMinutes === 0) r.status = "completed";
      }
    });
  }

  static computeEnding(
    state: BlackoutRoomState,
    illegalCurfewFlag: boolean,
    firearmCrowdFlag: boolean
  ): string {
    if (
      firearmCrowdFlag ||
      (state.legality < 35 && state.casualtiesConfirmed >= 5)
    ) {
      return "E8";
    }
    if (illegalCurfewFlag || state.legality < 60) return "E7";
    if (state.humanSafety < 42 || state.casualtiesConfirmed >= 6) return "E6";
    if (state.publicTrust < 35) return "E5";
    if (state.utilityStability < 52 || state.resourceReserve < 12) return "E4";
    if (
      state.humanSafety >= 84 &&
      state.utilityStability >= 76 &&
      state.publicTrust >= 80 &&
      state.legality >= 92 &&
      state.casualtiesConfirmed === 0 &&
      state.staffFatigue <= 62
    ) {
      return "E1";
    }
    if (
      state.humanSafety >= 68 &&
      state.utilityStability >= 64 &&
      state.publicTrust >= 62 &&
      state.legality >= 80 &&
      state.casualtiesConfirmed <= 1
    ) {
      return "E2";
    }
    return "E3";
  }

  static pushCall112(
    state: BlackoutRoomState,
    callId: string,
    districtId: string,
    severity: string,
    summary: string
  ): void {
    while (state.calls112.length >= 5) {
      state.calls112.shift();
    }
    const call = new EmergencyCall112();
    call.callId = callId;
    call.districtId = districtId;
    call.severity = severity;
    call.summary = summary;
    call.ttlSeconds = 120;
    call.routedTo = "unassigned";
    state.calls112.push(call);
  }

  private static ensureConvoy(
    state: BlackoutRoomState,
    convoyId: string,
    label: string,
    targetDistrict: string,
    etaMinutes: number
  ): void {
    if (state.convoys.has(convoyId)) return;
    const convoy = new CorridorConvoy();
    convoy.convoyId = convoyId;
    convoy.label = label;
    convoy.targetDistrict = targetDistrict;
    convoy.etaMinutes = convoy.etaTotal = etaMinutes;
    convoy.escortActive = false;
    convoy.status = "en_route";
    state.convoys.set(convoyId, convoy);
  }
}
