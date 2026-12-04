/**
 * map3d.js — Toshkentning haqiqiy 3D xaritasi (OpenStreetMap ma'lumoti, internetsiz ishlaydi).
 * Ma'lumot: public/models/tashkent.json (tools/build_map.py yasaydi).
 * O'lchov: 1 birlik = 100 metr, x = sharq, z = janub. Bino balandligi 3 barobar bo'rttirilgan.
 */
import * as THREE from "../../js/vendor/three.module.min.js";
import { OrbitControls } from "../../js/vendor/OrbitControls.js";

const U = 0.01;
const TALL = 3;
const N = 12;
const COLORS = { dark: "rgb(var(--t3c))", restored: "var(--green)", tense: "var(--amber)", looting: "var(--red)" };

// Rang rejimi: xaritadagi har bir rang ro'yxatda turadi va rejim almashganda qayta bo'yaladi.
// 0x-son — bezak rangi: yorqinligi saqlanib, mavzu tuslariga o'tkaziladi. Matn — CSS rangi.
const painted = new Map();
const _c = new THREE.Color();
const RAMP = ["t0c", "t1c", "t2c", "t3c", "t4c", "t5c"];
const luma = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
let ramp = null;
function cssOf(spec) {
  if (typeof spec === "string") return window.THEME.css(spec);
  ramp ||= RAMP.map((n) => {
    const v = window.THEME.rgb(n).split(",").map(Number);
    return { v, l: luma(...v) };
  }).concat({ v: [255, 255, 255], l: 255 });
  const l = luma((spec >> 16) & 255, (spec >> 8) & 255, spec & 255);
  let i = 0;
  while (i < ramp.length - 2 && ramp[i + 1].l < l) i++;
  const a = ramp[i], b = ramp[i + 1];
  const k = Math.max(0, Math.min(1, (l - a.l) / (b.l - a.l || 1)));
  return `rgb(${a.v.map((n, j) => Math.round(n + (b.v[j] - n) * k)).join(", ")})`;
}
function paint(color, spec) {
  painted.set(color, spec);
  return color.set(cssOf(spec));
}
const hue = (spec) => paint(new THREE.Color(), spec);
// Material yaratilgach rangi ro'yxatga tushadi (THREE rangni nusxalaydi)
function themed(m, spec) {
  paint(m.color, spec);
  return m;
}
const basic = ({ color, ...o }) => themed(new THREE.MeshBasicMaterial(o), color);
const raw = (name, v) => { const [r, g, b] = window.THEME.rgb(name).split(",").map((n) => n / 255); return v.set(r, g, b); };
const tones = { uBaseA: { value: new THREE.Vector3() }, uBaseB: { value: new THREE.Vector3() }, uLit: { value: new THREE.Vector3() }, uLit2: { value: new THREE.Vector3() }, uTail: { value: new THREE.Vector3() }, uFlowA: { value: new THREE.Vector3() }, uFlowB: { value: new THREE.Vector3() } };
function repaint() {
  ramp = null;
  raw("t2c", tones.uBaseA.value);
  raw("t3c", tones.uBaseB.value);
  raw("lit-c", tones.uLit.value);
  raw("t5c", tones.uLit2.value);
  raw("bad-c", tones.uTail.value);
  raw("ok-c", tones.uFlowB.value);
  tones.uFlowA.value.copy(tones.uFlowB.value).multiplyScalar(0.5);
  for (const [c, spec] of painted) c.set(cssOf(spec));
}
addEventListener("themechange", repaint);
const { ICON, KINDS, STATUS } = window.UI;

const LANDMARKS = [
  { name: "Teleminora", lat: 41.3457, lon: 69.2848, h: 12.2 },
  { name: "Chorsu bozori", lat: 41.3262, lon: 69.2365, h: 1.6 },
  { name: "RSHTYoIM", lat: 41.2688, lon: 69.2174, h: 2.2 },
  { name: "Aeroport", lat: 41.2595, lon: 69.2735, h: 1.6 },
  { name: "Toshkent vokzali", lat: 41.291, lon: 69.2873, h: 1.6 },
  { name: "Amir Temur xiyoboni", lat: 41.3112, lon: 69.2797, h: 1.6 },
  { name: "Humo Arena", lat: 41.3071, lon: 69.251, h: 1.6 },
  { name: "Qo‘yliq bozori", lat: 41.2365, lon: 69.3296, h: 1.6 },
  { name: "«Ozodlik» podstansiyasi", lat: 41.325, lon: 69.1915, h: 1.6 },
];

export function statusOf(d) {
  if (d.lootingActive) return "looting";
  if (Number(d.crowdTension ?? 0) >= 60) return "tense";
  return d.powerOn ? "restored" : "dark";
}

export async function createCityMap(host, { names, onSelect, onFacility, onJunction, onConvoy, withRoads }) {
  const [res, places] = await Promise.all([fetch("models/tashkent.json"), window.UI.loadFacilities()]);
  if (!res.ok) throw new Error("tashkent.json topilmadi");
  const data = await res.json();
  if (!host.isConnected) return null;

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.domElement.className = "r1-gl";
  host.prepend(renderer.domElement);
  const labelBox = document.createElement("div");
  labelBox.className = "r1-labels";
  host.append(labelBox);

  const scene = new THREE.Scene();
  repaint();
  const BG = hue("var(--t0)");
  scene.background = BG;
  scene.fog = new THREE.Fog(BG, 330, 760);
  painted.set(scene.fog.color, "var(--t0)");
  const camera = new THREE.PerspectiveCamera(38, 1, 2, 1500);

  // Barcha shaderlar uchun umumiy qiymatlar
  const shared = {
    ...tones,
    uPower: { value: new Float32Array(N) },
    uTime: { value: 0 },
    uFogColor: { value: BG },
    uFog: { value: new THREE.Vector2(330, 760) },
  };
  const FOG_FRAG = `vec3 fogged(vec3 c, float d){ return mix(c, uFogColor, smoothstep(uFog.x, uFog.y, d)); }`;
  const SRGB = `
#include <colorspace_fragment>
`;
  const HEAD = `uniform float uPower[${N}]; uniform float uTime; uniform vec3 uFogColor; uniform vec2 uFog; uniform vec3 uBaseA; uniform vec3 uBaseB; uniform vec3 uLit; uniform vec3 uLit2; uniform vec3 uTail;`;
  const POWER = `float powerOf(float d){ return d < 0.0 ? 0.0 : uPower[int(d + 0.5)]; }`;
  const mat = (opts) => new THREE.ShaderMaterial({ ...opts, uniforms: { ...shared, ...(opts.uniforms || {}) } });

  const shapeOf = (flat) => {
    const s = new THREE.Shape();
    for (let i = 0; i < flat.length; i += 2) s[i ? "lineTo" : "moveTo"](flat[i] * U, flat[i + 1] * U);
    return s;
  };

  const outside = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), basic({ color: 0x090d14 }));
  outside.position.y = -0.06;
  scene.add(outside);

  // --- Tumanlar: yer + chegara devori ---
  const districts = data.districts.map((d, index) => {
    const shapes = d.rings.map(shapeOf);
    const plate = new THREE.ShapeGeometry(shapes);
    plate.rotateX(-Math.PI / 2);
    const top = basic({ color: 0x111a26 });
    const ground = new THREE.Mesh(plate, top);
    ground.userData.index = index;
    scene.add(ground);

    const pos = [], side = [], idx = [];
    for (const r of d.rings) {
      const base = pos.length / 3;
      const n = r.length / 2;
      for (let i = 0; i <= n; i++) {
        const k = (i % n) * 2;
        pos.push(r[k] * U, 0, -r[k + 1] * U, r[k] * U, 1, -r[k + 1] * U);
        side.push(0, 1);
        if (i < n) {
          const a = base + i * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
    }
    const wallGeo = new THREE.BufferGeometry();
    wallGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    wallGeo.setAttribute("aV", new THREE.Float32BufferAttribute(side, 1));
    wallGeo.setIndex(idx);
    const uniforms = { uColor: { value: new THREE.Color(cssOf(COLORS.dark)) }, uH: { value: 1 }, uA: { value: 0.4 } };
    const wall = new THREE.Mesh(
      wallGeo,
      mat({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms,
        vertexShader: `attribute float aV; uniform float uH; varying float vV; void main(){ vV=aV; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x, 0.05+position.y*uH, position.z, 1.0); }`,
        fragmentShader: `uniform vec3 uColor; uniform float uA; varying float vV; void main(){ gl_FragColor=vec4(uColor, uA*pow(1.0-vV, 1.8));${SRGB}}`,
      })
    );
    wall.renderOrder = 5;
    wall.frustumCulled = false;
    scene.add(wall);
    const linePos = d.rings.flatMap((r) => {
      const out = [];
      for (let i = 0; i < r.length; i += 2) {
        const j = (i + 2) % r.length;
        out.push(r[i] * U, 0.2, -r[i + 1] * U, r[j] * U, 0.2, -r[j + 1] * U);
      }
      return out;
    });
    const lineGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(linePos, 3));
    const line = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: cssOf(COLORS.dark), transparent: true, opacity: 0.9 }));
    line.renderOrder = 6;
    scene.add(line);

    // Olomon halqasi
    const ringMat = basic({ color: COLORS.tense, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), ringMat);
    ring.position.set(d.c[0] * U, 0.6, -d.c[1] * U);
    ring.visible = false;
    ring.renderOrder = 7;
    scene.add(ring);
    return {
      id: d.id, ground, top, wall: uniforms, line, ring, crowd: 0, power: 0, targetH: 1,
      center: new THREE.Vector3(d.c[0] * U, 0, -d.c[1] * U), km2: d.km2,
    };
  });

  // --- Yassi qatlamlar: park, suv ---
  const flatMesh = (polys, color, y) => {
    if (!polys.length) return;
    const geo = new THREE.ShapeGeometry(polys.map(shapeOf));
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, y, 0);
    scene.add(new THREE.Mesh(geo, basic({ color })));
  };
  flatMesh(data.parks, "color-mix(in srgb, rgb(var(--t2c)) 60%, rgb(var(--t1c)))", 0.04);
  flatMesh(data.water, "color-mix(in srgb, rgb(var(--t3c)) 50%, rgb(var(--t1c)))", 0.07);

  // Chiziqlardan lenta yasaydi: items = [{ pts, w, d }]
  function ribbons(items, y) {
    const pos = [], dist = [], idx = [];
    for (const { pts, w, d = -1 } of items) {
      const n = pts.length / 2;
      const base = pos.length / 3;
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 1) * 2, b = Math.min(n - 1, i + 1) * 2;
        let dx = pts[b] - pts[a], dy = pts[b + 1] - pts[a + 1];
        const l = Math.hypot(dx, dy) || 1;
        dx = (dx / l) * w * 0.5;
        dy = (dy / l) * w * 0.5;
        const x = pts[i * 2] * U, z = -pts[i * 2 + 1] * U;
        pos.push(x - dy, y, z - dx, x + dy, y, z + dx);
        dist.push(d, d);
        if (i < n - 1) idx.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aD", new THREE.Float32BufferAttribute(dist, 1));
    geo.setIndex(idx);
    return geo;
  }

  scene.add(new THREE.Mesh(
    ribbons(data.rivers.map(([big, ...pts]) => ({ pts, w: big ? 0.7 : 0.3 })), 0.08),
    basic({ color: "color-mix(in srgb, rgb(var(--t3c)) 55%, rgb(var(--t1c)))", side: THREE.DoubleSide })
  ));
  scene.add(new THREE.Mesh(
    ribbons(data.runway.map((pts) => ({ pts, w: 0.7 })), 0.1),
    basic({ color: 0x3a4658, side: THREE.DoubleSide })
  ));

  // --- Yo'llar: elektr bor tumanda ko'cha chiroqlari yonadi ---
  const roadMat = (off, on) => mat({
    side: THREE.DoubleSide,
    uniforms: { uOff: { value: hue(off) }, uOn: { value: hue(on) } },
    vertexShader: `${HEAD}${POWER} attribute float aD; varying float vP; varying float vDist;
      void main(){ vP=powerOf(aD); vec4 m=modelViewMatrix*vec4(position,1.0); vDist=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `${HEAD}${FOG_FRAG} uniform vec3 uOff; uniform vec3 uOn; varying float vP; varying float vDist;
      void main(){ gl_FragColor=vec4(fogged(mix(uOff,uOn,vP), vDist),1.0);${SRGB}}`,
  });
  const roadItems = (cls, w) => data.roads[cls].map(([d, ...pts]) => ({ pts, w, d }));
  scene.add(new THREE.Mesh(ribbons(roadItems(3, 0.13), 0.11), roadMat(0x1d2938, "color-mix(in srgb, rgb(var(--lit-c)) 28%, rgb(var(--t1c)))")));
  scene.add(new THREE.Mesh(ribbons(roadItems(2, 0.2), 0.13), roadMat(0x26364a, "color-mix(in srgb, rgb(var(--lit-c)) 45%, rgb(var(--t1c)))")));
  scene.add(new THREE.Mesh(ribbons(roadItems(1, 0.36), 0.16), roadMat(0x3b5169, "color-mix(in srgb, rgb(var(--lit-c)) 68%, rgb(var(--t1c)))")));
  scene.add(new THREE.Mesh(ribbons(roadItems(0, 0.62), 0.19), roadMat(0x54708f, "color-mix(in srgb, rgb(var(--lit-c)) 88%, rgb(var(--t1c)))")));

  // --- Mashina chiroqlari ---
  {
    const a = [], b = [], p = [], c = [];
    for (const cls of [0, 1]) {
      for (const [, ...r] of data.roads[cls]) {
        for (let i = 0; i + 3 < r.length; i += 2) {
          const len = Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]);
          if (len < 120) continue;
          for (let k = 0; k < Math.min(4, len / 220); k++) {
            const back = Math.random() < 0.5;
            const A = [r[i] * U, 0.28, -r[i + 1] * U], B = [r[i + 2] * U, 0.28, -r[i + 3] * U];
            a.push(...(back ? B : A));
            b.push(...(back ? A : B));
            p.push(Math.random(), 0.12 / (len * U));
            c.push(...(back ? [1, 0.2, 0.16] : [1, 0.94, 0.8]));
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
    geo.setAttribute("aB", new THREE.Float32BufferAttribute(b, 3));
    geo.setAttribute("aP", new THREE.Float32BufferAttribute(p, 2));
    geo.setAttribute("aC", new THREE.Float32BufferAttribute(c, 3));
    const cars = new THREE.Points(geo, mat({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `${HEAD} attribute vec3 aB; attribute vec2 aP; attribute vec3 aC; varying vec3 vC;
        void main(){ float t=fract(aP.x+uTime*aP.y); vC=mix(uTail,uLit2,step(0.5,aC.y))*smoothstep(0.0,0.08,t)*smoothstep(1.0,0.92,t);
        vec4 m=modelViewMatrix*vec4(mix(position,aB,t),1.0); gl_Position=projectionMatrix*m; gl_PointSize=clamp(420.0/-m.z,1.6,7.0); }`,
      fragmentShader: `varying vec3 vC; void main(){ float d=length(gl_PointCoord-0.5); gl_FragColor=vec4(vC, smoothstep(0.5,0.05,d)); }`,
    }));
    cars.frustumCulled = false;
    cars.renderOrder = 4;
    scene.add(cars);
  }

  // --- Binolar: bitta chaqiruvda chiziladigan 22 ming quti ---
  const buildings = (() => {
    const B = data.buildings;
    const count = B.length / 7;
    const geo = new THREE.InstancedBufferGeometry();
    const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    geo.index = box.index;
    geo.setAttribute("position", box.attributes.position);
    geo.setAttribute("normal", box.attributes.normal);
    const a = new Float32Array(count * 4), b = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const [x, y, w, d, ang, h, di] = B.slice(i * 7, i * 7 + 7);
      a.set([x * U, -y * U, w * U, d * U], i * 4);
      b.set([ang / 100, h * U * TALL, di, (i * 0.61803) % 1], i * 4);
    }
    geo.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 4));
    geo.setAttribute("aB", new THREE.InstancedBufferAttribute(b, 4));
    geo.instanceCount = count;
    const mesh = new THREE.Mesh(geo, mat({
      vertexShader: `${HEAD}${POWER} attribute vec4 aA; attribute vec4 aB;
        varying vec3 vN; varying vec2 vUv2; varying float vP; varying float vSeed; varying float vDist; varying float vY;
        void main(){
          float c=cos(aB.x), s=sin(aB.x);
          vec3 p=vec3(position.x*aA.z, position.y*aB.y, position.z*aA.w);
          vec3 w=vec3(c*p.x+s*p.z+aA.x, p.y+0.02, -s*p.x+c*p.z+aA.y);
          vN=vec3(c*normal.x+s*normal.z, normal.y, -s*normal.x+c*normal.z);
          vUv2=vec2(abs(normal.x)>0.5 ? p.z : p.x, p.y);
          vP=powerOf(aB.z); vSeed=aB.w; vY=position.y;
          vec4 m=viewMatrix*vec4(w,1.0); vDist=-m.z; gl_Position=projectionMatrix*m;
        }`,
      fragmentShader: `${HEAD}${FOG_FRAG}
        varying vec3 vN; varying vec2 vUv2; varying float vP; varying float vSeed; varying float vDist; varying float vY;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+vSeed*91.7)*43758.5453); }
        void main(){
          float l=0.42+0.4*max(0.0,dot(vN,normalize(vec3(-0.5,0.75,0.45))));
          vec3 base=mix(uBaseA*0.75+0.06, uBaseB*0.72+0.06, vSeed);
          vec3 col=base*l*(0.72+0.28*vY);
          if (abs(vN.y)<0.5) {
            vec2 g=vec2(vUv2.x/0.045, vUv2.y/0.1);
            vec2 f=fract(g);
            float win=step(0.22,f.x)*step(f.x,0.78)*step(0.25,f.y)*step(f.y,0.75);
            float on=step(hash(floor(g)), mix(0.012,0.62,vP));
            vec3 warm=mix(uLit, uLit2, 0.6*hash(floor(g)+7.0));
            float near=1.0-smoothstep(45.0,120.0,vDist);
            col+=warm*mix(0.28*mix(0.012,0.62,vP)*1.6, win*on, near)*mix(0.85,1.0,vP);
          } else {
            col+=uLit*0.24*vP*0.55;
          }
          gl_FragColor=vec4(fogged(col,vDist),1.0);
        }`,
    }));
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  })();

  // --- Metro ---
  const metro = new THREE.Group();
  scene.add(metro);
  const stationGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.5, 20);
  const metroColor = {};
  for (const l of data.metro) {
    metroColor[l.ref] = ["rgb(var(--acc))", "rgb(var(--t5c))", "rgb(var(--hi))", "rgb(var(--t4c))"][Object.keys(metroColor).length % 4];
    metro.add(new THREE.Mesh(
      ribbons(l.segs.map((pts) => ({ pts, w: 0.55 })), 0.45),
      basic({ color: metroColor[l.ref], side: THREE.DoubleSide })
    ));
  }
  for (const [, x, y, ref] of data.stations) {
    const m = new THREE.Mesh(stationGeo, basic({ color: 0xf4f6f8 }));
    const core = new THREE.Mesh(stationGeo, basic({ color: metroColor[ref] }));
    m.position.set(x * U, 0.5, -y * U);
    core.scale.set(0.62, 1.2, 0.62);
    m.add(core);
    metro.add(m);
  }

  // --- Diqqatga sazovor joylar ---
  const [lat0, lon0] = data.origin;
  const place = (lat, lon) => new THREE.Vector3((lon - lon0) * 111320 * Math.cos((lat0 * Math.PI) / 180) * U, 0, -(lat - lat0) * 110540 * U);
  const solid = (color) => basic({ color });
  const tower = new THREE.Group();
  tower.position.copy(place(LANDMARKS[0].lat, LANDMARKS[0].lon));
  const part = (geo, color, y) => {
    const m = new THREE.Mesh(geo, solid(color));
    m.position.y = y;
    tower.add(m);
    return m;
  };
  part(new THREE.CylinderGeometry(0.16, 0.34, 7, 12), 0x9fb2c9, 3.5);
  part(new THREE.CylinderGeometry(0.5, 0.3, 0.5, 16), 0xd5dfea, 3.2);
  part(new THREE.CylinderGeometry(0.42, 0.5, 0.4, 16), 0xd5dfea, 6.9);
  part(new THREE.CylinderGeometry(0.03, 0.13, 4.6, 8), 0xe06a6e, 9.3);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const from = new THREE.Vector3(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25);
    const to = new THREE.Vector3(Math.cos(a) * 0.15, 4.6, Math.sin(a) * 0.15);
    const leg = part(new THREE.CylinderGeometry(0.07, 0.14, from.distanceTo(to), 8), 0x8295ad, 0);
    leg.position.copy(from).lerp(to, 0.5);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  }
  const beacon = part(new THREE.SphereGeometry(0.2, 12, 12), 0xff3b40, 11.7);
  scene.add(tower);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), solid(0x2c8f9e));
  dome.position.copy(place(LANDMARKS[1].lat, LANDMARKS[1].lon));
  dome.scale.y = 0.85;
  scene.add(dome);
  const ribs = new THREE.Mesh(dome.geometry, basic({ color: 0x8fd6df, wireframe: true, transparent: true, opacity: 0.35 }));
  dome.add(ribs);

  // --- Shahar obyektlari: kichik 3D model + holat doirasi ---
  const geoCache = {};
  const geoOf = (key, make) => (geoCache[key] ||= make());
  const block = (g, w, h, d, color, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geoOf(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), solid(color));
    m.position.set(x, y + h / 2, z);
    g.add(m);
  };
  const tube = (g, r1, r2, h, color, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geoOf(`c${r1},${r2},${h}`, () => new THREE.CylinderGeometry(r1, r2, h, 16)), solid(color));
    m.position.set(x, y + h / 2, z);
    g.add(m);
  };
  const ball = (g, r, color, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geoOf(`s${r}`, () => new THREE.SphereGeometry(r, 16, 12)), solid(color));
    m.position.set(x, y, z);
    g.add(m);
  };
  const MODELS = {
    hospital(g) {
      block(g, 1.7, 0.9, 0.7, 0xdfe7f1, 0, 0, 0.2);
      block(g, 0.7, 1.4, 0.7, 0xf4f7fb, -0.2, 0, -0.3);
      block(g, 0.12, 0.5, 0.05, "rgb(var(--acc))", -0.2, 0.75, 0.07);
      block(g, 0.4, 0.14, 0.05, "rgb(var(--acc))", -0.2, 0.93, 0.07);
    },
    power(g) {
      for (const x of [-0.6, 0, 0.6]) {
        tube(g, 0.02, 0.16, 1.7, 0xb8c4d6, x);
        block(g, 0.5, 0.04, 0.04, "rgb(var(--lit-c))", x, 1.2);
        block(g, 0.34, 0.04, 0.04, "rgb(var(--lit-c))", x, 1.45);
      }
      block(g, 1.5, 0.35, 0.5, 0x6d7c92, 0, 0, 0.55);
    },
    heat(g) {
      tube(g, 0.3, 0.46, 1.3, 0xb9aca0, -0.45);
      tube(g, 0.3, 0.46, 1.3, 0xb9aca0, 0.35, 0, -0.3);
      tube(g, 0.07, 0.1, 2.3, 0xff8a4c, 0.1, 0, 0.6);
      block(g, 1.1, 0.5, 0.5, 0x7d6f66, 0.3, 0, 0.6);
    },
    gas(g) {
      ball(g, 0.42, 0xd6c5ff, -0.5, 0.55);
      ball(g, 0.42, 0xd6c5ff, 0.5, 0.55);
      block(g, 1.7, 0.1, 0.1, "rgb(var(--lit-c))", 0, 0.2, 0.5);
      block(g, 0.5, 0.45, 0.4, 0x8d80b0, 0, 0, -0.5);
    },
    water(g) {
      tube(g, 0.55, 0.55, 0.45, 0x3aa0e0, -0.45, 0, 0.2);
      tube(g, 0.45, 0.45, 0.45, 0x3aa0e0, 0.6, 0, -0.2);
      tube(g, 0.08, 0.08, 1.2, 0xcfe4f5, 0.1, 0, -0.5);
      tube(g, 0.32, 0.2, 0.4, 0xcfe4f5, 0.1, 1.2, -0.5);
    },
    fuel(g) {
      block(g, 1.5, 0.12, 0.9, 0xff8a65, 0, 0.75);
      for (const x of [-0.6, 0.6]) tube(g, 0.05, 0.05, 0.75, 0xe5ebf3, x);
      block(g, 0.2, 0.42, 0.2, 0xf4f7fb, -0.2);
      block(g, 0.2, 0.42, 0.2, 0xf4f7fb, 0.25);
    },
    police(g) {
      block(g, 1.4, 0.8, 0.8, 0x3b5d92);
      block(g, 0.5, 1.2, 0.5, 0x6288c8, 0, 0, -0.1);
      tube(g, 0.02, 0.02, 0.7, 0xf4f7fb, 0, 1.2, -0.1);
    },
    fire(g) {
      block(g, 1.5, 0.6, 0.8, "rgb(var(--t3c))");
      block(g, 0.35, 1.5, 0.35, 0xd0554d, 0.5);
      for (const x of [-0.5, -0.1]) block(g, 0.3, 0.36, 0.05, 0xf4f7fb, x, 0, 0.4);
    },
  };
  const pins = [];
  const addPin = (cls, pos, icon, name, onClick) => {
    const el = document.createElement("div");
    el.className = `pin ${cls}`;
    el.innerHTML = `<button type="button" tabindex="-1" aria-label="${name}">${icon}</button><span>${name}</span>`;
    el.firstChild.addEventListener("click", () => onClick());
    labelBox.append(el);
    const item = { el, pos, on: null, near: null };
    pins.push(item);
    return item;
  };
  const discGeo = new THREE.RingGeometry(0.95, 1.3, 40).rotateX(-Math.PI / 2);
  const facilities = places.facilities.map((p) => {
    const group = new THREE.Group();
    group.position.set(p.x * U, 0.2, -p.y * U);
    MODELS[p.kind](group);
    group.scale.setScalar(1.35);
    const disc = new THREE.Mesh(discGeo, basic({ color: 0x30d158, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    disc.renderOrder = 8;
    group.add(disc);
    scene.add(group);
    const pin = addPin("is-facility", group.position.clone().setY(3), ICON[p.kind], p.name, () => onFacility?.(p.id));
    pin.el.style.setProperty("--k", KINDS[p.kind].color);
    return { ...p, group, disc, pin, shown: true };
  });

  // --- Yo'l harakati: yo'laklar, chorrahalar, kolonnalar (R2) ---
  const corridors = {};
  const junctions = [];
  const convoys = new Map();
  if (withRoads) {
    for (const [id, pts] of Object.entries(places.corridors)) {
      const geo = ribbons([{ pts, w: 2 }], 0.34);
      // Har bir nuqtaning yo'l boshidan masofasi: oqim chizig'i shunga qarab yuradi
      const along = [];
      let len = 0;
      for (let i = 0; i < pts.length; i += 2) {
        if (i) len += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]) * U;
        along.push(len, len);
      }
      geo.setAttribute("aL", new THREE.Float32BufferAttribute(along, 1));
      const uniforms = { uOpen: { value: 0 } };
      const mesh = new THREE.Mesh(geo, mat({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms,
        vertexShader: `attribute float aL; varying float vL; void main(){ vL=aL; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `uniform float uOpen; uniform float uTime; uniform vec3 uFlowA; uniform vec3 uFlowB; uniform vec3 uLit2; varying float vL;
          void main(){ float flow=smoothstep(0.35,0.5,abs(fract(vL*0.22-uTime*0.8)-0.5));
          vec3 c=mix(uLit2*0.65, mix(uFlowA,uFlowB,flow), uOpen);
          gl_FragColor=vec4(c, mix(0.3,0.95,uOpen));${SRGB}}`,
      }));
      mesh.renderOrder = 3;
      scene.add(mesh);
      corridors[id] = { uniforms, open: 0 };
    }
    for (const j of places.junctions) {
      const pos = new THREE.Vector3(j.x * U, 0.6, -j.y * U);
      const ringM = new THREE.Mesh(discGeo, basic({ color: 0xffa726, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
      ringM.position.copy(pos);
      ringM.scale.setScalar(1.5);
      ringM.renderOrder = 8;
      scene.add(ringM);
      const pin = addPin("is-junction", pos.clone().setY(2), "", j.name, () => onJunction?.(j.id));
      junctions.push({ ...j, at: pos, ring: ringM, pin });
    }
  }
  const pointAt = (route, share, out) => {
    const target = share * route.len;
    for (let i = 2; i < route.pts.length; i += 2) {
      const seg = route.cum[i / 2] - route.cum[i / 2 - 1];
      if (target <= route.cum[i / 2] || i === route.pts.length - 2) {
        const k = seg ? Math.min(1, (target - route.cum[i / 2 - 1]) / seg) : 0;
        const x = route.pts[i - 2] + (route.pts[i] - route.pts[i - 2]) * k;
        const y = route.pts[i - 1] + (route.pts[i + 1] - route.pts[i - 1]) * k;
        return out.set(x * U, out.y, -y * U);
      }
    }
    return out;
  };
  function makeConvoy(c) {
    const pts = places.routes[c.convoyId];
    if (!pts) return null;
    const cum = [0];
    for (let i = 2; i < pts.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
    const line = new THREE.Mesh(
      ribbons([{ pts, w: 0.8 }], 0.42),
      basic({ color: 0x64d2ff, transparent: true, opacity: 0.65, depthWrite: false, side: THREE.DoubleSide })
    );
    line.renderOrder = 4;
    scene.add(line);
    const truck = new THREE.Group();
    block(truck, 0.9, 0.5, 0.5, 0xffffff);
    block(truck, 0.35, 0.4, 0.5, "rgb(var(--acc))", 0.62);
    truck.scale.setScalar(1.7);
    scene.add(truck);
    const pin = addPin("is-convoy", new THREE.Vector3(0, 2.6, 0), ICON.truck, c.label, () => onConvoy?.(c.convoyId));
    return { route: { pts, cum, len: cum[cum.length - 1] }, truck, line, pin, share: 0, target: 0 };
  }

  // --- Yorliqlar (HTML): yaqin yorliqlar ustma-ust tushmaydi ---
  const labels = [];
  const addLabel = (cls, pos, far, prio) => {
    const el = document.createElement("div");
    el.className = `r1-lb ${cls}`;
    labelBox.append(el);
    const item = { el, pos, far, prio, w: 0, h: 0, on: null, text: null };
    labels.push(item);
    return item;
  };
  const setHtml = (item, html) => {
    if (item.text === html) return;
    item.text = html;
    item.el.innerHTML = html;
    item.w = item.el.offsetWidth;
    item.h = item.el.offsetHeight;
  };
  districts.forEach((d) => {
    d.label = addLabel("is-district", d.center.clone().setY(2), Infinity, 0);
    d.label.el.addEventListener("click", () => onSelect(d.id));
  });
  LANDMARKS.forEach((l) => {
    const item = addLabel("is-place", place(l.lat, l.lon).setY(l.h), 130, 1);
    setHtml(item, l.name);
  });
  data.stations.forEach(([name, x, y, ref]) => {
    const item = addLabel("is-metro", new THREE.Vector3(x * U, 1.2, -y * U), 110, 2);
    item.metro = true;
    item.el.style.setProperty("--line", metroColor[ref]);
    setHtml(item, "");
    item.el.textContent = item.text = name;
    item.w = item.el.offsetWidth;
    item.h = item.el.offsetHeight;
  });

  const v = new THREE.Vector3();
  let W = 1, H = 1;
  function layoutLabels() {
    const placed = [];
    for (const it of labels) {
      const dist = camera.position.distanceTo(it.pos);
      v.copy(it.pos).project(camera);
      const x = (v.x * 0.5 + 0.5) * W;
      let y = (-v.y * 0.5 + 0.5) * H;
      let on = v.z < 1 && dist < it.far && x > -40 && x < W + 40 && y > 0 && y < H + 20 && !(it.metro && !metro.visible);
      if (on) {
        const r = [x - it.w / 2 - 3, y - it.h - 3, x + it.w / 2 + 3, y + 3];
        const hits = () => placed.find((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
        let q = hits();
        // Tuman nomi yashirilmaydi: eng yaqin bo'sh joyga (tepaga yoki pastga) suriladi
        if (q && it.prio === 0) {
          const [y0, top, bottom] = [y, r[1], r[3]];
          for (let i = 1; q && i < 16; i++, q = hits()) {
            const shift = Math.ceil(i / 2) * (i % 2 ? -10 : 10);
            y = y0 + shift;
            r[1] = top + shift;
            r[3] = bottom + shift;
          }
        }
        on = it.prio === 0 || !q;
        if (on) placed.push(r);
      }
      if (on !== it.on) {
        it.on = on;
        it.el.style.visibility = on ? "visible" : "hidden";
      }
      if (on) it.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
    for (const it of pins) {
      const dist = camera.position.distanceTo(it.pos);
      v.copy(it.pos).project(camera);
      const x = (v.x * 0.5 + 0.5) * W;
      const y = (-v.y * 0.5 + 0.5) * H;
      const on = !it.hidden && v.z < 1 && x > -30 && x < W + 30 && y > -10 && y < H + 30;
      if (on !== it.on) {
        it.on = on;
        it.el.style.visibility = on ? "visible" : "hidden";
      }
      if (!on) continue;
      const near = dist < 95;
      if (near !== it.near) {
        it.near = near;
        it.el.classList.toggle("is-near", near);
      }
      it.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    }
  }

  // --- Kamera ---
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.minDistance = 10;
  controls.maxDistance = 480;
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  const HOME = new THREE.Vector3(14, 0, 16);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let is3D = true;
  let flight = null;
  const limitTilt = () => {
    controls.maxPolarAngle = is3D ? 1.36 : 0.001;
    controls.enableRotate = is3D;
  };
  function flyTo(target, dist, tilt = is3D ? 0.8 : 0.001, turn = 0) {
    const to = target.clone().add(new THREE.Vector3().setFromSphericalCoords(dist, tilt, turn));
    controls.maxPolarAngle = 1.36;
    flight = { t: still ? 1 : 0, from: camera.position.clone(), to, tFrom: controls.target.clone(), tTo: target.clone() };
  }
  // Butun shahar panelga sig'adigan masofa
  const homeDist = () => Math.min(460, Math.max(is3D ? 268 : 385, 400 / Math.max(0.5, camera.aspect)));
  const goHome = () => flyTo(HOME, homeDist());
  controls.addEventListener("start", () => {
    if (!flight) return;
    flight = null;
    limitTilt();
  });

  // --- Klaviatura: WASD yoki strelkalar, Q/E, +/-, PageUp/PageDown, H ---
  // 1-3 (qaror) va Space (ratsiya) band, shuning uchun ishlatilmaydi
  const KEYS = {
    ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    KeyW: "up", KeyS: "down", KeyA: "left", KeyD: "right",
    KeyQ: "turnL", KeyE: "turnR", PageUp: "tiltUp", PageDown: "tiltDown",
    Equal: "zoomIn", NumpadAdd: "zoomIn", Minus: "zoomOut", NumpadSubtract: "zoomOut",
  };
  const held = new Set();
  const busy = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
  const onKeyDown = (e) => {
    if (busy() || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === "KeyH") return goHome();
    if (!host.offsetParent) return;
    if (!KEYS[e.code]) return;
    e.preventDefault();
    held.add(KEYS[e.code]);
    if (flight) {
      flight = null;
      limitTilt();
    }
  };
  const onKeyUp = (e) => held.delete(KEYS[e.code]);
  const clearKeys = () => held.clear();
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearKeys);

  const offset = new THREE.Vector3();
  const sph = new THREE.Spherical();
  const step = new THREE.Vector3();
  function moveByKeys(dt) {
    if (!held.size) return;
    const axis = (plus, minus) => (held.has(plus) ? 1 : 0) - (held.has(minus) ? 1 : 0);
    offset.copy(camera.position).sub(controls.target);
    sph.setFromVector3(offset);
    sph.radius = THREE.MathUtils.clamp(sph.radius * Math.exp(axis("zoomOut", "zoomIn") * dt * 1.4), controls.minDistance, controls.maxDistance);
    if (is3D) {
      sph.theta += axis("turnR", "turnL") * dt * 1.3;
      sph.phi = THREE.MathUtils.clamp(sph.phi + axis("tiltDown", "tiltUp") * dt * 0.9, 0.05, controls.maxPolarAngle);
    }
    const speed = sph.radius * 0.6 * dt;
    const x = axis("right", "left") * speed;
    const z = axis("down", "up") * speed;
    step.set(x * Math.cos(sph.theta) + z * Math.sin(sph.theta), 0, -x * Math.sin(sph.theta) + z * Math.cos(sph.theta));
    controls.target.add(step);
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -150, 190);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -150, 160);
    camera.position.copy(controls.target).add(offset.setFromSpherical(sph));
  }

  // --- Tanlash ---
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const grounds = districts.map((d) => d.ground);
  const pick = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(grounds, false)[0];
    return hit ? districts[hit.object.userData.index] : null;
  };
  let down = null;
  let hover = null;
  let selected = null;
  const canvas = renderer.domElement;
  // Belgi ustida g'ildirak aylantirilsa ham xarita yaqinlashsin
  labelBox.addEventListener("wheel", (e) => {
    e.preventDefault();
    canvas.dispatchEvent(new WheelEvent("wheel", e));
  }, { passive: false });
  canvas.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
  canvas.addEventListener("click", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const d = pick(e);
    if (d) onSelect(d.id);
  });
  const focus = (id) => {
    const d = districts.find((x) => x.id === id);
    if (d) flyTo(d.center, is3D ? 78 : 110, is3D ? 0.95 : 0.001);
  };
  canvas.addEventListener("dblclick", (e) => {
    const d = pick(e);
    if (d) focus(d.id);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.buttons) return;
    hover = pick(e);
    canvas.style.cursor = hover ? "pointer" : "grab";
  });
  canvas.addEventListener("pointerleave", () => (hover = null));
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  const resize = () => {
    W = host.clientWidth;
    H = host.clientHeight;
    if (W < 10 || H < 10) return;
    renderer.setSize(W, H);
    labelBox.classList.toggle("is-compact", W < 900);
    labels.forEach((it) => {
      it.w = it.el.offsetWidth;
      it.h = it.el.offsetHeight;
    });
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  // Til o'zgarsa, yozuvlar kengligi ham o'zgaradi
  const remeasure = () => setTimeout(resize, 60);
  window.addEventListener("langchange", remeasure);
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  limitTilt();
  controls.target.copy(HOME);
  camera.position.copy(HOME).add(new THREE.Vector3().setFromSphericalCoords(homeDist() * (still ? 1 : 1.35), 0.8, still ? 0 : -0.5));
  goHome();

  // --- Kadr ---
  const tint = new THREE.Color();
  let last = performance.now();
  let raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (W < 10 || H < 10) return;
    if (!still) shared.uTime.value += dt;
    const ease = still ? 1 : 1 - Math.exp(-dt * 3);
    const pulse = still ? 1 : 0.5 + 0.5 * Math.sin(now * 0.004);

    if (flight) {
      flight.t = Math.min(1, flight.t + dt / 1.3);
      const k = 1 - Math.pow(1 - flight.t, 3);
      camera.position.lerpVectors(flight.from, flight.to, k);
      controls.target.lerpVectors(flight.tFrom, flight.tTo, k);
      if (flight.t >= 1) {
        flight = null;
        limitTilt();
      }
    }
    moveByKeys(dt);
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -150, 190);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -150, 160);
    controls.target.y = 0;
    controls.update();

    districts.forEach((d, i) => {
      const P = shared.uPower.value;
      P[i] += (d.power - P[i]) * ease;
      const sel = d.id === selected;
      const color = COLORS[d.status || "dark"];
      const alarm = d.status === "looting" || d.status === "tense";
      d.wall.uColor.value.lerp(tint.set(cssOf(color)), ease);
      d.line.material.color.lerp(tint.set(cssOf(sel ? 0xf4f6f8 : color)), ease);
      d.wall.uH.value += ((sel ? d.targetH + 2 : d.targetH) - d.wall.uH.value) * ease;
      d.wall.uA.value = sel ? 0.75 : alarm ? 0.45 + pulse * 0.35 : 0.32;
      tint.set(cssOf("rgb(var(--t1c))")).lerp(v3(cssOf(color)), (sel ? 0.22 : d === hover ? 0.16 : 0.07) + (alarm ? 0.05 + pulse * 0.06 : 0));
      d.top.color.lerp(tint, still ? 1 : Math.min(1, ease * 3));
      d.ring.visible = d.crowd > 0;
      if (d.ring.visible) {
        const r = 2 + Math.min(9, Math.sqrt(d.crowd) * 0.22);
        d.ring.scale.setScalar(r * (0.75 + pulse * 0.35));
        d.ring.material.color.set(cssOf(alarm ? color : COLORS.tense));
        d.ring.material.opacity = 0.9 - pulse * 0.5;
      }
    });
    for (const p of facilities) {
      if (p.alarm) p.disc.scale.setScalar(1 + pulse * 0.45);
      p.disc.material.opacity = p.alarm ? 0.95 - pulse * 0.5 : 0.8;
    }
    for (const c of Object.values(corridors)) c.uniforms.uOpen.value += (c.open - c.uniforms.uOpen.value) * ease;
    for (const c of convoys.values()) {
      c.share += (c.target - c.share) * Math.min(1, dt * 1.2);
      pointAt(c.route, c.share, c.truck.position.setY(0.5));
      pointAt(c.route, Math.min(1, c.share + 0.01), step.setY(0.5));
      if (step.distanceToSquared(c.truck.position) > 0.0001) c.truck.rotation.y = Math.atan2(-(step.z - c.truck.position.z), step.x - c.truck.position.x);
      c.pin.pos.copy(c.truck.position).setY(3);
    }
    beacon.material.color.set(cssOf("var(--red)")).multiplyScalar(pulse > 0.5 ? 1 : 0.25);
    renderer.render(scene, camera);
    layoutLabels();
  }
  const tmp = new THREE.Color();
  function v3(hex) {
    return tmp.set(hex);
  }
  raf = requestAnimationFrame(frame);

  return {
    update(getDistrict) {
      for (const d of districts) {
        const s = getDistrict(d.id);
        const tension = Number(s.crowdTension ?? 20);
        d.status = statusOf(s);
        d.power = s.powerOn ? 1 : 0;
        d.crowd = Number(s.crowdSize ?? 0);
        d.targetH = 1.2 + tension * 0.07 + (s.lootingActive ? 3 : 0);
        const note = s.lootingActive ? "Marodyorlik" : d.crowd > 0 ? `${d.crowd} kishi` : "";
        d.label.el.dataset.status = d.status;
        setHtml(d.label, `<b>${names[d.id]}</b><i>${Number(s.assignedOfficers ?? 0)} guruh</i>${note ? `<em>${note}</em>` : ""}`);
      }
    },
    updateFacilities(getOne, isShown) {
      for (const p of facilities) {
        const s = getOne(p.id);
        const status = STATUS[s?.status] || STATUS.off;
        p.alarm = Boolean(s?.incident) || s?.status === "critical";
        const shown = isShown(p, s);
        p.group.visible = shown;
        p.pin.hidden = !shown;
        paint(p.disc.material.color, status.color);
        if (!p.alarm) p.disc.scale.setScalar(1);
        const el = p.pin.el;
        el.style.setProperty("--s", status.color);
        el.classList.toggle("is-alarm", p.alarm);
        el.classList.toggle("is-marked", Boolean(s?.marked));
        el.classList.toggle("is-guarded", Boolean(s?.guarded));
      }
    },
    updateTraffic({ open, junction, list, seconds }) {
      for (const [id, c] of Object.entries(corridors)) c.open = open.has(id) ? 1 : 0;
      for (const j of junctions) {
        const s = junction(j.id);
        const jam = Math.round(s?.jam ?? 50);
        const color = jam >= 70 ? "var(--red)" : jam >= 45 ? "var(--amber)" : "var(--green)";
        paint(j.ring.material.color, color);
        j.pin.el.style.setProperty("--s", color);
        j.pin.el.classList.toggle("has-post", Boolean(s?.post));
        const btn = j.pin.el.firstChild;
        if (btn.textContent !== String(jam)) btn.textContent = jam;
      }
      for (const c of list) {
        if (!convoys.has(c.convoyId)) {
          const made = makeConvoy(c);
          if (!made) continue;
          convoys.set(c.convoyId, made);
        }
        const it = convoys.get(c.convoyId);
        it.target = c.status === "arrived" ? 1 : Math.max(0, Math.min(1, 1 - c.etaMinutes / (c.etaTotal || 1)));
        const color = c.status === "arrived" ? "var(--green)" : c.status === "delayed" ? "var(--red)" : c.escortActive ? "var(--rest)" : "var(--yellow)";
        it.pin.el.style.setProperty("--s", color);
        paint(it.line.material.color, color);
      }
    },
    selectPin(id) {
      for (const p of facilities) p.pin.el.classList.toggle("is-selected", p.id === id);
      for (const j of junctions) j.pin.el.classList.toggle("is-selected", j.id === id);
      for (const [cid, c] of convoys) c.pin.el.classList.toggle("is-selected", cid === id);
    },
    focusPoint(id) {
      const pos = facilities.find((p) => p.id === id)?.group.position || junctions.find((j) => j.id === id)?.at || convoys.get(id)?.truck.position;
      if (pos) flyTo(new THREE.Vector3(pos.x, 0, pos.z), is3D ? 34 : 60, is3D ? 1.0 : 0.001);
    },
    select(id) {
      selected = id;
      districts.forEach((d) => d.label.el.classList.toggle("is-selected", d.id === id));
    },
    set3D(on) {
      is3D = on;
      controls.enableRotate = on;
      goHome();
    },
    showMetro: (on) => (metro.visible = on),
    showBuildings: (on) => (buildings.visible = on),
    view: () => ({ x: controls.target.x, z: controls.target.z, dist: controls.getDistance(), turn: controls.getAzimuthalAngle(), tilt: controls.getPolarAngle() }),
    areaOf: (id) => districts.find((d) => d.id === id)?.km2,
    focus,
    goHome,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearKeys);
      window.removeEventListener("langchange", remeasure);
      controls.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        [].concat(o.material || []).forEach((m) => {
          painted.delete(m.color);
          Object.values(m.uniforms || {}).forEach((u) => u.value && painted.delete(u.value));
          m.dispose();
        });
      });
      renderer.dispose();
      canvas.remove();
      labelBox.remove();
    },
  };
}
