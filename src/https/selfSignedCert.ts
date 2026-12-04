import crypto from "crypto";
import net from "net";

// O'zi imzolagan sertifikat: internet ham, tashqi paket ham kerak emas.
function der(tag: number, ...parts: Buffer[]): Buffer {
  const body = Buffer.concat(parts);
  let len: Buffer;
  if (body.length < 128) len = Buffer.from([body.length]);
  else {
    const bytes: number[] = [];
    for (let n = body.length; n > 0; n >>= 8) bytes.unshift(n & 255);
    len = Buffer.from([0x80 | bytes.length, ...bytes]);
  }
  return Buffer.concat([Buffer.from([tag]), len, body]);
}

const seq = (...p: Buffer[]) => der(0x30, ...p);
const oid = (hex: string) => der(0x06, Buffer.from(hex, "hex"));
const bool = (v: boolean) => der(0x01, Buffer.from([v ? 255 : 0]));
const octet = (b: Buffer) => der(0x04, b);
const bits = (b: Buffer) => der(0x03, Buffer.from([0]), b);

function utcTime(d: Date): Buffer {
  const p = (n: number) => String(n).padStart(2, "0");
  const text =
    p(d.getUTCFullYear() % 100) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) +
    p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + "Z";
  return der(0x17, Buffer.from(text));
}

export function createSelfSignedCert(hosts: string[]): { key: string; cert: string } {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  const algorithm = seq(oid("2a864886f70d01010b"), der(0x05)); // sha256WithRSA
  const name = seq(der(0x31, seq(oid("550403"), der(0x0c, Buffer.from("Zulmatdagi Qalqon LAN")))));

  const serial = crypto.randomBytes(12);
  serial[0] = (serial[0] & 0x7f) | 0x01;

  const now = Date.now();
  const day = 86400000;
  const altNames = seq(
    ...hosts.map((h) =>
      net.isIPv4(h) ? der(0x87, Buffer.from(h.split(".").map(Number))) : der(0x82, Buffer.from(h))
    )
  );
  const extensions = der(
    0xa3,
    seq(
      seq(oid("551d13"), bool(true), octet(seq())), // CA emas
      seq(oid("551d25"), octet(seq(oid("2b06010505070301")))), // serverAuth
      seq(oid("551d11"), octet(altNames))
    )
  );

  const tbs = seq(
    der(0xa0, der(0x02, Buffer.from([2]))),
    der(0x02, serial),
    algorithm,
    name,
    seq(utcTime(new Date(now - day)), utcTime(new Date(now + 800 * day))),
    name,
    publicKey.export({ type: "spki", format: "der" }) as Buffer,
    extensions
  );
  const signature = crypto.sign("sha256", tbs, privateKey);
  const certDer = seq(tbs, algorithm, bits(signature));
  const body = certDer.toString("base64").match(/.{1,64}/g)!.join("\n");
  return {
    key: privateKey.export({ type: "pkcs8", format: "pem" }) as string,
    cert: `-----BEGIN CERTIFICATE-----\n${body}\n-----END CERTIFICATE-----\n`,
  };
}
