import crypto from "crypto";
import fs from "fs";
import http from "http";
import https from "https";
import net from "net";
import path from "path";
import { createSelfSignedCert } from "./selfSignedCert.js";

interface ProxyOptions {
  httpPort: number;
  httpsPort: number;
  addresses: string[];
  dir: string;
}

// Brauzer mikrofonni faqat HTTPS (yoki localhost) da ochadi.
// Bu kichik vositachi HTTPS va WSS so'rovlarni asosiy serverga uzatadi.
export function startHttpsProxy({ httpPort, httpsPort, addresses, dir }: ProxyOptions): https.Server {
  const server = https.createServer(loadOrCreateCert(dir, ["localhost", "127.0.0.1", ...addresses]), (req, res) => {
    const upstream = http.request(
      { host: "127.0.0.1", port: httpPort, method: req.method, path: req.url, headers: req.headers },
      (up) => {
        res.writeHead(up.statusCode || 502, up.headers);
        up.pipe(res);
      }
    );
    upstream.on("error", () => {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    });
    req.pipe(upstream);
  });

  server.on("upgrade", (req, socket, head) => {
    const upstream = net.connect(httpPort, "127.0.0.1", () => {
      const lines = [`${req.method} ${req.url} HTTP/${req.httpVersion}`];
      for (let i = 0; i < req.rawHeaders.length; i += 2) {
        lines.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
      }
      upstream.write(lines.join("\r\n") + "\r\n\r\n");
      if (head.length) upstream.write(head);
      upstream.pipe(socket);
      socket.pipe(upstream);
    });
    upstream.on("error", () => socket.destroy());
    socket.on("error", () => upstream.destroy());
    socket.on("close", () => upstream.destroy());
  });

  server.on("error", (err) => console.error(`[HTTPS] Ishga tushmadi: ${err.message}`));
  server.listen(httpsPort);
  return server;
}

function loadOrCreateCert(dir: string, hosts: string[]): { key: string; cert: string } {
  const keyFile = path.join(dir, "key.pem");
  const certFile = path.join(dir, "cert.pem");
  if (fs.existsSync(keyFile) && fs.existsSync(certFile)) {
    const cert = fs.readFileSync(certFile, "utf8");
    const parsed = new crypto.X509Certificate(cert);
    const covers = hosts.every((h) => (net.isIPv4(h) ? parsed.checkIP(h) : parsed.checkHost(h)));
    if (covers && new Date(parsed.validTo).getTime() > Date.now()) {
      return { key: fs.readFileSync(keyFile, "utf8"), cert };
    }
  }
  const created = createSelfSignedCert(hosts);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(keyFile, created.key, { mode: 0o600 });
  fs.writeFileSync(certFile, created.cert);
  return created;
}
