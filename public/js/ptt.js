(function () {
  class TacticalPTT {
    constructor() {
      this.channel = 1;
      this.targetRole = "";
      this.isTransmitting = false;
      this.audioCtx = null;
      this.micStream = null;
      this.processor = null;
      this.onSendAudio = null;
      this.noiseLevel = 0;

      this.bindUI();
    }

    bindUI() {
      const chButtons = document.querySelectorAll(".ch-btn");
      chButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.setChannel(Number(btn.dataset.ch));
        });
      });

      const targetSel = document.getElementById("ptt-target-role");
      if (targetSel) {
        targetSel.addEventListener("change", (e) => {
          this.targetRole = e.target.value;
        });
      }

      const talkBtn = document.getElementById("btn-ptt-talk");
      if (talkBtn) {
        talkBtn.addEventListener("mousedown", () => this.startTx());
        talkBtn.addEventListener("mouseup", () => this.stopTx());
        talkBtn.addEventListener("mouseleave", () => this.stopTx());
        talkBtn.addEventListener("touchstart", (e) => { e.preventDefault(); this.startTx(); });
        talkBtn.addEventListener("touchend", () => this.stopTx());
      }

      window.addEventListener("keydown", (e) => {
        if (e.code === "Space" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
          e.preventDefault();
          if (!this.isTransmitting) this.startTx();
        }
      });

      window.addEventListener("blur", () => this.stopTx());

      window.addEventListener("keyup", (e) => {
        if (e.code === "Space" && this.isTransmitting) {
          this.stopTx();
        }
      });
    }

    setChannel(n) {
      if (![1, 2, 3, 4].includes(n)) return;
      this.channel = n;
      document.querySelectorAll(".ch-btn").forEach((b) => b.classList.toggle("active", Number(b.dataset.ch) === n));
    }

    ensureAudioCtx() {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioCtx({ sampleRate: 16000 });
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume().catch(() => {});
      }
    }

    playBeep(freq = 950, duration = 0.08) {
      try {
        this.ensureAudioCtx();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + duration);
      } catch (_) {}
    }

    async startTx() {
      if (this.isTransmitting) return;
      this.isTransmitting = true;
      const btn = document.getElementById("btn-ptt-talk");
      if (btn) btn.classList.add("tx");
      window.Sound?.play("pttOn", 0.8);

      try {
        this.ensureAudioCtx();
        if (!navigator.mediaDevices?.getUserMedia) {
          this.showMicError("Mikrofon uchun https:// manzilni oching");
          return;
        }
        if (!this.micStream) {
          this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        }
        // Ruxsat so'ralayotganda tugma qo'yib yuborilgan bo'lishi mumkin
        if (!this.isTransmitting || this.processor) return;

        const source = this.source = this.audioCtx.createMediaStreamSource(this.micStream);

        // 350 - 3000 Gts TETRA radio bandpass filtri
        const highpass = this.audioCtx.createBiquadFilter();
        highpass.type = "highpass";
        highpass.frequency.value = 350;

        const lowpass = this.audioCtx.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.frequency.value = 3000;

        // Dinamik kompressor (-16 LUFS darajasini ushlash uchun)
        const compressor = this.audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -20;
        compressor.ratio.value = 6;

        this.processor = this.audioCtx.createScriptProcessor(2048, 1, 1);
        this.processor.onaudioprocess = (ev) => {
          if (!this.isTransmitting) return;
          const input = ev.inputBuffer.getChannelData(0);
          const pcm16 = new Int16Array(input.length);
          for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
          const pcmBase64 = this.arrayBufferToBase64(pcm16.buffer);
          if (typeof this.onSendAudio === "function") {
            this.onSendAudio({
              channel: this.channel,
              targetRole: this.channel === 4 && this.targetRole ? this.targetRole : undefined,
              pcmBase64
            });
          }
        };

        source.connect(highpass);
        highpass.connect(lowpass);
        lowpass.connect(compressor);
        compressor.connect(this.processor);
        this.processor.connect(this.audioCtx.destination);
      } catch (err) {
        console.warn("[PTT]", err?.message || err);
        this.showMicError("Mikrofon ulanmadi: ruxsatni tekshiring");
      }
    }

    showMicError(text) {
      const led = document.getElementById("ptt-rx-indicator");
      if (led) led.textContent = text;
      this.stopTx();
    }

    stopTx() {
      if (!this.isTransmitting) return;
      this.isTransmitting = false;
      const btn = document.getElementById("btn-ptt-talk");
      if (btn) btn.classList.remove("tx");
      window.Sound?.play("pttOff", 0.4);

      if (this.processor) {
        this.processor.onaudioprocess = null;
        try { this.processor.disconnect(); this.source.disconnect(); } catch (_) {}
        this.processor = null;
      }
    }

    receiveAudio({ fromRole, channel, noiseLevel = 0, pcmBase64 }) {
      const led = document.getElementById("ptt-rx-indicator");
      if (led) {
        led.textContent = `RX: ${fromRole} [CH-${channel}]`;
        led.classList.add("active");
        clearTimeout(this._rxTimer);
        this._rxTimer = setTimeout(() => {
          led.textContent = "Efir bo‘sh";
          led.classList.remove("active");
        }, 1200);
      }

      if (!pcmBase64) return;
      try {
        this.ensureAudioCtx();
        const buf = this.base64ToArrayBuffer(pcmBase64);
        const pcm16 = new Int16Array(buf);
        const audioBuf = this.audioCtx.createBuffer(1, pcm16.length, 16000);
        const chData = audioBuf.getChannelData(0);
        const noiseAmp = Math.min(0.25, Math.max(0, Number(noiseLevel) || 0) * 0.3); // noiseLevel: 0..1

        for (let i = 0; i < pcm16.length; i++) {
          const staticNoise = (Math.random() * 2 - 1) * noiseAmp;
          chData[i] = (pcm16[i] / 0x8000) + staticNoise;
        }

        const src = this.audioCtx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(this.audioCtx.destination);
        // Bo'laklar ustma-ust tushmasin: har biri oldingisidan keyin yangraydi
        const now = this.audioCtx.currentTime;
        this.nextAt = this.nextAt || {};
        const startAt = Math.max(now + 0.05, Math.min(this.nextAt[fromRole] || 0, now + 1));
        src.start(startAt);
        this.nextAt[fromRole] = startAt + audioBuf.duration;
      } catch (_) {}
    }

    arrayBufferToBase64(buffer) {
      let binary = "";
      const bytes = new Uint8Array(buffer);
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }

    base64ToArrayBuffer(base64) {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes.buffer;
    }
  }

  window.TacticalPTT = new TacticalPTT();
})();