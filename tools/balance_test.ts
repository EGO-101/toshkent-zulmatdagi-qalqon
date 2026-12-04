// Baholash muvozanatini tekshirish: npm run balance
import { runMatch, ROLES } from "../tests/simulate.ts";

const N = 500;
const weighted = (a: number, b: number, rnd: () => number) => {
  const x = rnd();
  return x < a ? "optimal" : x < a + b ? "partial" : "worst";
};
type Pick = (role: string, beat: string, rnd: () => number) => string | null;
const strong: Pick = (_r, _b, rnd) => weighted(0.85, 0.12, rnd);
const trap = (b: string) => b === "B10" || b === "B12";

const profiles: Record<string, Pick> = {
  "hammasi to'g'ri": () => "optimal",
  "elita (95%)": (_r, _b, rnd) => weighted(0.95, 0.05, rnd),
  "kuchli (85%)": (_r, b, rnd) => (trap(b) && rnd() > 0.85 ? "partial" : trap(b) ? "optimal" : strong(_r, b, rnd)),
  "o'rtacha (60%)": (_r, b, rnd) => (trap(b) ? weighted(0.6, 0.4, rnd) : weighted(0.6, 0.3, rnd)),
  "hammasi qisman": () => "partial",
  "hammasi xato": () => "worst",
  "tasodifiy": (_r, _b, rnd) => weighted(1 / 3, 1 / 3, rnd),
};
for (const role of ROLES) {
  profiles[`${role} yo'q`] = (r) => (r === role ? null : "optimal");
  profiles[`${role} zaif`] = (r, b, rnd) =>
    r === role ? (trap(b) ? "partial" : weighted(0.15, 0.25, rnd)) : trap(b) ? "optimal" : strong(r, b, rnd);
  profiles[`${role} doim qisman`] = (r) => (r === role ? "partial" : "optimal");
}
profiles["R0 komendantlik soati"] = (r, b) => (r === "R0_CHIEF" && b === "B10" ? "worst" : "optimal");
profiles["R1 o'qotar qurol"] = (r, b) => (r === "R1_PUBSAFE" && b === "B12" ? "worst" : "optimal");

for (const [name, pick] of Object.entries(profiles)) {
  const endings: Record<string, number> = {};
  const avg: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const report = runMatch(pick, i + 1);
    endings[report.ending] = (endings[report.ending] || 0) + 1;
    for (const [k, v] of Object.entries(report.metrics)) avg[k] = (avg[k] || 0) + (v as number) / N;
  }
  const dist = Object.entries(endings).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${e} ${Math.round((n / N) * 100)}%`).join(", ");
  console.log(name.padEnd(28), dist.padEnd(34), Object.values(avg).map((v) => Math.round(v)).join("/"));
}
console.log("\nTartib: xavfsizlik/kommunal/ishonch/qonuniylik/resurs/charchoq");
