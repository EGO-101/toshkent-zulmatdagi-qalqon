import path from "path";
import os from "os";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import { defineServer, defineRoom } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { BlackoutRoom, completedAarArchive } from "./rooms/BlackoutRoom.js";

import { startHttpsProxy } from "./https/httpsProxy.js";
import { ONLINE } from "./online.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 2567;
const HTTPS_PORT = Number(process.env.HTTPS_PORT) || PORT + 1;

// Virtual adapterlar (VirtualBox, VMware, Hyper-V, VPN) ro'yxat oxirida: telefon ularga ulana olmaydi
const VIRTUAL = /virtual|vbox|vmware|vethernet|hyper-v|wsl|docker|vpn|tap|tun|tailscale|zerotier/i;
const lanAddresses = () =>
  Object.entries(os.networkInterfaces())
    .flatMap(([name, list]) => (list ?? []).map((a) => ({ ...a, name })))
    .filter((a) => a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254."))
    .map((a) => ({ ip: a.address, virtual: VIRTUAL.test(a.name) || a.address.startsWith("192.168.56.") }))
    .sort((a, b) => Number(a.virtual) - Number(b.virtual))
    .map((a) => a.ip);

const server = defineServer({
  // Standart 4 KB chegara ratsiya ovozini sig‘dirmaydi va gapirgan o‘yinchini uzib qo‘yadi
  transport: new WebSocketTransport({ maxPayload: 256 * 1024 }),
  rooms: {
    blackout_tashkent: defineRoom(BlackoutRoom).filterBy(["code"]),
  },
  express: (app) => {
    app.use(cors());
    app.use(express.json());
    app.use(express.static(path.resolve(__dirname, "../public")));
    app.use("/vendor", express.static(path.resolve(__dirname, "../node_modules/@colyseus/sdk/dist")));
    
    app.get("/api/health", (_req, res) => {
      res.json({
        status: "ok",
        mode: "PURE_IIBB_B_MODEL",
        beats: 15,
        decisions: 75,
        port: PORT,
        httpsPort: HTTPS_PORT,
      });
    });

    // Kirish ekranidagi QR-kod uchun tarmoq manzillari
    app.get("/api/lan", (_req, res) => {
      res.json({ online: ONLINE, addresses: ONLINE ? [] : lanAddresses().map((ip) => `https://${ip}:${HTTPS_PORT}`) });
    });

    app.get("/api/aar/:roomId", (req, res) => {
      const report = completedAarArchive.get(req.params.roomId);
      if (!report) {
        return res.status(404).json({ error: "AAR hisoboti topilmadi" });
      }
      res.json(report);
    });
  },
});

server.listen(PORT).then(() => {
  console.log(`[TOSHKENT-BLACKOUT] v3.0 server ishga tushdi: http://localhost:${PORT}`);
  if (ONLINE) return; // HTTPS ni hosting beradi
  const addresses = lanAddresses();
  startHttpsProxy({ httpPort: PORT, httpsPort: HTTPS_PORT, addresses, dir: path.resolve(__dirname, "../data/cert") });
  addresses.forEach((ip) => {
    console.log(`[LAN] Boshqa kompyuterlar (ratsiya mikrofoni bilan): https://${ip}:${HTTPS_PORT}`);
  });
});
