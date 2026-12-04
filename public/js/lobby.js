// Kirish ekrani: tungi Toshkent animatsiyasi, rol siluetlari va QR-kod
(function () {
  "use strict";

  // ---------- Siluetlar (200x260) ----------
  // Har bir rolning o'ziga xos buyumi bor: furajka, ratsiya, tayoqcha, garnitura, planshet, ko'rsatkich
  const body = (d) => `<path d="${d}"/>`;
  const head = `<path d="M100 44c21 0 33 16 33 38 0 20-8 37-20 45v15h-26v-15c-12-8-20-25-20-45 0-22 12-38 33-38z"/>`;
  const torso = `<path d="M87 134h26c3 13 14 18 32 24 25 8 35 20 38 46l7 62H10l7-62c3-26 13-38 38-46 18-6 29-11 32-24z"/>`;
  const line = (d, w = 2.4, o = 0.95) => `<path d="${d}" fill="none" stroke="rgb(var(--t5c))" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const light = (d, o = 0.9) => `<path d="${d}" fill="rgb(var(--t5c))" fill-opacity="${o}"/>`;
  const cap = `<path d="M54 62c-4-9-2-17 8-23 11-8 25-12 38-12s27 4 38 12c10 6 12 14 8 23-13-5-29-7-46-7s-33 2-46 7z"/><path d="M62 66c12-5 25-7 38-7s26 2 38 7l-3 12c-11-4-22-6-35-6s-24 2-35 6z"/><path d="M66 79c10-4 22-6 34-6s24 2 34 6c2 6-1 10-6 10-9-3-18-4-28-4s-19 1-28 4c-5 0-8-4-6-10z"/>`;

  const FIGURES = {
    // Boshliq: furajka, pogon, orden
    R0_CHIEF: head + torso + cap +
      light("M100 34l3.4 7 7.6 1-5.5 5.3 1.4 7.6-6.9-3.7-6.9 3.7 1.4-7.6-5.5-5.3 7.6-1z") +
      line("M66 70c22-7 46-7 68 0", 2) +
      line("M87 140l13 26 13-26") + line("M100 166v96", 2, 0.6) +
      light("M30 172l26-12 8 9-29 14z", 0.75) + light("M170 172l-26-12-8 9 29 14z", 0.75) +
      light("M128 196h24v6h-24zM128 205h24v6h-24zM128 214h24v6h-24z", 0.8) +
      light("M60 196l4 8 9 1-6.500 6 1.600 9-8.100-4-8 4 1.500-9-6.500-6 9-1z", 0.75),
    // Jamoat xavfsizligi: kepka, yelek, yelkadagi ratsiya
    R1_PUBSAFE: head + torso +
      body("M66 66c0-24 14-34 34-34s34 10 34 34l20 6c5 2 4 8-1 8-18-3-35-5-53-5-12 0-23 1-34 4z") +
      line("M67 64c22-6 44-6 66 0", 2) +
      line("M56 160l8 48-6 56M144 160l-8 48 6 56", 3) + line("M64 208h72", 3) +
      light("M74 178h52v18H74z", 0.85) +
      light("M146 168h14v34h-14zM149 150h4v18h-4z", 0.9) + line("M150 202c-8 14-22 12-22 26", 2, 0.8) +
      line("M74 220h20v18H74zM106 220h20v18h-20z", 2, 0.7),
    // Yo'l harakati: furajka, yorug' yelek, tayoqcha
    R2_YHXB: head + torso + cap +
      light("M100 35l4 8h-8zM94 45h12v5H94z") +
      line("M66 70c22-7 46-7 68 0", 2) +
      light("M62 158l14-4 8 110H66zM138 158l-14-4-8 110h18z", 0.55) +
      light("M58 208h84v10H58zM58 232h84v10H58z", 0.8) +
      body("M168 176c10-6 18-26 16-52l-14-2c0 22-6 34-18 42z") +
      `<g transform="rotate(14 178 112)"><path d="M171 22h14v88h-14z" fill="rgb(var(--t5c))"/><path d="M171 34h14v12h-14zM171 58h14v12h-14zM171 82h14v12h-14z"/><circle cx="178" cy="118" r="11"/></g>`,
    // Navbatchi: garnitura va to'lqin belgisi
    R3_INFO112: body("M100 40c26 0 40 18 40 44 0 30-4 50-14 62H74c-10-12-14-32-14-62 0-26 14-44 40-44z") + head + torso +
      line("M58 88c0-34 17-54 42-54s42 20 42 54", 5) +
      light("M50 82h15v30H50a5 5 0 01-5-5V87a5 5 0 015-5zM135 82h15a5 5 0 015 5v20a5 5 0 01-5 5h-15z") +
      line("M148 112c-2 18-14 24-32 24", 3) + `<circle cx="113" cy="136" r="6" fill="rgb(var(--t5c))"/>` +
      line("M166 66c10 12 10 36 0 48M177 56c17 20 17 48 0 68", 3, 0.75) +
      line("M87 140l13 22 13-22") +
      light("M66 190h68v5H66zM76 202h48v5H76z", 0.55) + line("M60 228h18l8-16 12 32 10-24 6 8h26", 2.600, 0.9),
    // Ta'minot: beret, planshet va quti
    R4_LOGISTICS: head + torso +
      body("M62 64c-6-18 14-34 40-34 24 0 42 12 40 26-2 10-20 10-42 8-16-1-28 0-38 0z") +
      light("M78 44l9 4-2 10-10-2z") + line("M64 64c20-4 44-4 68-1", 2) +
      line("M87 140l13 24 13-24") +
      `<rect x="58" y="176" width="84" height="78" rx="8" fill="rgb(var(--t5c))" fill-opacity=".9"/><path d="M84 168h32v16H84z"/>` +
      `<path d="M70 200h10v10H70zM70 218h10v10H70zM70 236h10v10H70z"/><path d="M88 203h44v4H88zM88 221h44v4H88zM88 239h30v4H88z"/>` +
      body("M44 198c8-4 18-2 22 6l-4 30-26 4zM156 198c-8-4-18-2-22 6l4 30 26 4z"),
    // O'qituvchi: ko'zoynak, galstuk, ko'rsatkich va ekran
    R5_INSTRUCTOR: body("M67 78c-4-26 10-42 33-42s37 16 33 42c-6-12-16-18-33-18s-27 6-33 18z") + head + torso +
      line("M72 84h22v14H72zM106 84h22v14h-22zM94 88h12", 2.400) +
      line("M87 140l13 24 13-24") + light("M95 162h10l5 60-10 14-10-14z", 0.85) +
      line("M62 158l20 46-12 8 26 52M138 158l-20 46 12 8-26 52", 2, 0.7) +
      body("M166 190c12-8 20-28 16-50l-12 0c0 18-6 26-16 34z") +
      line("M178 136L150 22", 3.200) + `<circle cx="150" cy="20" r="5" fill="rgb(var(--t5c))"/>` +
      line("M20 24h70v46", 2, 0.5) + line("M28 60l14-16 12 8 22-20", 2.600, 0.8),
  };

  // Rol avatarlari: qahramon portretlari (media/images/avatars/<ROL>.jpg); yuklanmasa siluet chiziladi
  function drawFigures() {
    document.querySelectorAll(".role-btn").forEach((btn, i) => {
      const el = btn.querySelector(".figure");
      el.setAttribute("aria-hidden", "true");
      const img = new Image();
      img.className = "avatar";
      img.alt = "";
      img.decoding = "async";
      img.onerror = () => drawSilhouette(btn, el, i);
      img.src = `media/images/avatars/${btn.dataset.role}.jpg`;
      el.classList.add("has-avatar");
      el.replaceChildren(img);
    });
  }

  function drawSilhouette(btn, el, i) {
    el.classList.remove("has-avatar");
    const id = `fg${i}`;
    el.innerHTML = `<svg viewBox="0 0 200 264" preserveAspectRatio="xMidYMax meet"><defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="currentColor"/><stop offset=".5" stop-color="currentColor" stop-opacity=".62"/><stop offset="1" stop-color="currentColor" stop-opacity=".3"/></linearGradient>
      </defs><g fill="rgb(var(--t0c))" stroke="rgb(var(--t0c))" stroke-width="5" stroke-linejoin="round">${FIGURES[btn.dataset.role]}</g><g fill="url(#${id})">${FIGURES[btn.dataset.role]}</g></svg>`;
  }

  // ---------- Tungi shahar ----------
  function startCity(canvas) {
    const g = canvas.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Ranglar tanlangan rejimdan olinadi
    let C;
    const readColors = () => {
      const v = window.THEME.rgb;
      const arr = (n) => v(n).split(",").map(Number);
      const mix = (a, b, k) => { const x = arr(a), y = arr(b); return x.map((n, i) => Math.round(n + (y[i] - n) * k)).join(","); };
      C = {
        sky: [v("t0c"), mix("t0c", "t2c", 0.6), mix("t1c", "t3c", 0.45), v("t0c")].map((c) => `rgb(${c})`),
        glow: [v("acc"), v("t3c"), v("hi")],
        layer: [mix("t0c", "t2c", 0.5), mix("t0c", "t1c", 0.75), mix("t0c", "t1c", 0.3)].map((c) => `rgb(${c})`),
        tower: [`rgb(${v("t3c")})`, `rgb(${v("t1c")})`, `rgb(${v("t2c")})`],
        star: `rgb(${v("t5c")})`, road: `rgb(${v("t0c")})`,
        lit: v("lit-c"), cool: v("t5c"), bad: v("bad-c"), hi: v("hi"), beam: v("t4c"),
      };
    };
    readColors();
    let W, H, layers, stars, snow, cars, dpr;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    function build() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = innerWidth;
      H = innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      seed = 7;
      stars = Array.from({ length: 130 }, () => [rnd() * W, rnd() * H * 0.55, rnd() * 1.300 + 0.3, rnd() * 6]);
      snow = Array.from({ length: 130 }, () => ({ x: rnd() * W, y: rnd() * H, r: rnd() * 1.900 + 0.6, v: rnd() * 26 + 16, p: rnd() * 6 }));
      cars = Array.from({ length: 26 }, () => ({ x: rnd(), v: (rnd() * 0.04 + 0.02) * (rnd() < 0.5 ? -1 : 1) }));
      layers = [0, 1, 2].map((k) => {
        const base = H * (0.8 + k * 0.08);
        const list = [];
        for (let x = -30; x < W + 60; ) {
          const w = 34 + rnd() * (46 + k * 18);
          const h = H * (0.13 + rnd() * (0.24 - k * 0.04));
          const cols = Math.floor((w - 10) / 11);
          const rows = Math.floor((h - 12) / 15);
          const win = [];
          for (let i = 0; i < cols * rows; i++) if (rnd() < 0.6) win.push([i % cols, Math.floor(i / cols), rnd()]);
          list.push({ x, w, h, win, cols, roof: rnd() });
          x += w + 3 + rnd() * 10;
        }
        return { base, list, k, drift: (k + 1) * 5 };
      });
    }

    function tower(x, base, t) {
      const h = H * 0.6;
      g.save();
      g.translate(x, base);
      const grad = g.createLinearGradient(0, -h, 0, 0);
      grad.addColorStop(0, C.tower[0]);
      grad.addColorStop(1, C.tower[1]);
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-h * 0.02, 0);
      g.lineTo(-h * 0.008, -h * 0.62);
      g.lineTo(-h * 0.003, -h);
      g.lineTo(h * 0.003, -h);
      g.lineTo(h * 0.008, -h * 0.62);
      g.lineTo(h * 0.02, 0);
      g.fill();
      g.strokeStyle = C.tower[2];
      g.lineWidth = h * 0.011;
      g.beginPath();
      g.moveTo(-h * 0.15, 0);
      g.lineTo(0, -h * 0.4);
      g.lineTo(h * 0.15, 0);
      g.stroke();
      for (const [y, w] of [[0.3, 0.028], [0.6, 0.03], [0.645, 0.022]]) {
        g.fillStyle = C.tower[0];
        g.fillRect(-h * w, -h * y, h * w * 2, h * 0.019);
        g.fillStyle = `rgba(${C.hi},.8)`;
        g.fillRect(-h * w, -h * y + h * 0.007, h * w * 2, h * 0.004);
      }
      const on = still ? 1 : 0.5 + 0.5 * Math.sin(t * 3);
      for (const y of [1, 0.8]) {
        const glow = g.createRadialGradient(0, -h * y, 0, 0, -h * y, 26);
        glow.addColorStop(0, `rgba(${C.bad},${0.9 * on})`);
        glow.addColorStop(1, `rgba(${C.bad},0)`);
        g.fillStyle = glow;
        g.fillRect(-26, -h * y - 26, 52, 52);
      }
      g.restore();
    }

    function beam(x, y, a) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      const L = H * 1.100;
      const grad = g.createLinearGradient(0, 0, 0, -L);
      grad.addColorStop(0, `rgba(${C.beam},.16)`);
      grad.addColorStop(1, `rgba(${C.beam},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-3, 0);
      g.lineTo(-L * 0.11, -L);
      g.lineTo(L * 0.11, -L);
      g.lineTo(3, 0);
      g.fill();
      g.restore();
    }

    let last = 0;
    function frame(now) {
      if (!canvas.isConnected || canvas.offsetParent === null && canvas.getClientRects().length === 0) return;
      const t = now / 1000;
      const dt = Math.min(0.05, t - last);
      last = t;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, C.sky[0]);
      sky.addColorStop(0.5, C.sky[1]);
      sky.addColorStop(0.78, C.sky[2]);
      sky.addColorStop(1, C.sky[3]);
      g.fillStyle = sky;
      g.fillRect(0, 0, W, H);
      // qutb yog'dusiga o'xshash nur
      for (let i = 0; i < 3; i++) {
        const cx = W * (0.2 + i * 0.32) + Math.sin(t * 0.15 + i * 2) * W * 0.08;
        const a = g.createRadialGradient(cx, H * 0.34, 0, cx, H * 0.34, W * 0.32);
        a.addColorStop(0, `rgba(${C.glow[i]},${[0.2, 0.2, 0.1][i]})`);
        a.addColorStop(1, `rgba(${C.glow[i]},0)`);
        g.fillStyle = a;
        g.fillRect(0, 0, W, H);
      }
      for (const [x, y, r, p] of stars) {
        g.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 0.7 + p));
        g.fillStyle = C.star;
        g.fillRect(x, y, r, r);
      }
      g.globalAlpha = 1;
      beam(W * 0.12, H * 0.86, Math.sin(t * 0.23) * 0.5 + 0.2);
      beam(W * 0.9, H * 0.86, Math.sin(t * 0.19 + 2) * 0.5 - 0.2);

      // Zulmat to'lqini: chiroqlar o'chadi va asta qaytadi
      const wave = ((t * 0.055) % 1.600) * 1.300 - 0.2;
      layers.forEach((l, k) => {
        if (k === 1) tower(W * 0.68, l.base, t);
        const shift = still ? 0 : Math.sin(t * 0.1) * l.drift;
        for (const b of l.list) {
          const x = b.x + shift;
          const y = l.base - b.h;
          g.fillStyle = C.layer[l.k];
          g.fillRect(x, y, b.w, H - y);
          if (b.roof > 0.7) g.fillRect(x + b.w * 0.45, y - 16, 2, 16);
          const pos = (b.x + b.w / 2) / W;
          const dark = Math.max(0, 1 - Math.abs(pos - wave) / 0.3);
          for (const [c, r, s] of b.win) {
            const alive = s > dark * 1.150 ? 1 : 0;
            const flick = dark > 0.05 && dark < 0.4 && Math.sin(t * 22 + s * 60) > 0.2 ? 0.35 : 1;
            const a = alive * flick * (0.2 + k * 0.14) * (0.6 + 0.4 * s);
            if (a < 0.02) continue;
            g.fillStyle = s > 0.8 ? `rgba(${C.cool},${a})` : `rgba(${C.lit},${a})`;
            g.fillRect(x + 6 + c * 11, y + 8 + r * 15, 5.500, 8);
          }
        }
      });
      const road = H * 0.975;
      g.fillStyle = C.road;
      g.fillRect(0, H * 0.955, W, H);
      for (const c of cars) {
        c.x = (c.x + c.v * dt + 1) % 1;
        const x = c.x * W;
        const y = road + (c.v > 0 ? 5 : -5);
        const col = c.v > 0 ? C.bad : C.cool;
        const a = g.createRadialGradient(x, y, 0, x, y, 13);
        a.addColorStop(0, `rgba(${col},.95)`);
        a.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = a;
        g.fillRect(x - 13, y - 13, 26, 26);
      }
      g.fillStyle = C.star;
      for (const s of snow) {
        if (!still) {
          s.y += s.v * dt;
          s.x += Math.sin(t * 0.8 + s.p) * 9 * dt;
        }
        if (s.y > H) (s.y = -4), (s.x = Math.random() * W);
        g.globalAlpha = 0.25 + s.r * 0.2;
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      if (!still) requestAnimationFrame(frame);
    }
    build();
    addEventListener("themechange", () => {
      readColors();
      if (still) frame(performance.now());
    });
    addEventListener("resize", () => {
      build();
      if (still) frame(performance.now());
    });
    requestAnimationFrame(frame);
  }

  // ---------- QR-kod (3-versiya, L daraja, 53 baytgacha) ----------
  function qrMatrix(text) {
    const bytes = [...new TextEncoder().encode(text)];
    if (bytes.length > 53) return null;
    const bits = [];
    const push = (v, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1);
    };
    push(4, 4);
    push(bytes.length, 8);
    bytes.forEach((b) => push(b, 8));
    push(0, Math.min(4, 440 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    for (let pad = 0xec; data.length < 55; pad ^= 0xec ^ 0x11) data.push(pad);
    // Rid-Solomon, 15 bayt
    const exp = [], log = [];
    for (let i = 0, x = 1; i < 255; i++, x = (x << 1) ^ (x & 128 ? 0x11d : 0)) (exp[i] = x), (log[x] = i);
    const mul = (a, b) => (a && b ? exp[(log[a] + log[b]) % 255] : 0);
    let gen = [1];
    for (let i = 0; i < 15; i++) {
      const next = new Array(gen.length + 1).fill(0);
      gen.forEach((c, j) => {
        next[j] ^= c;
        next[j + 1] ^= mul(c, exp[i]);
      });
      gen = next;
    }
    const rem = [...data, ...new Array(15).fill(0)];
    for (let i = 0; i < 55; i++) {
      const c = rem[i];
      if (c) gen.forEach((v, j) => (rem[i + j] ^= mul(v, c)));
    }
    const stream = [...data, ...rem.slice(55)].flatMap((b) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (b >> i) & 1));
    const n = 29;
    const m = Array.from({ length: n }, () => new Array(n).fill(null));
    const square = (r, c, size, f) => {
      for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) {
        const y = r + i, x = c + j;
        if (y >= 0 && x >= 0 && y < n && x < n) m[y][x] = f(i, j);
      }
    };
    for (const [r, c] of [[-1, -1], [-1, 21], [21, -1]])
      square(r, c, 9, (i, j) => {
        const d = Math.max(Math.abs(i - 4), Math.abs(j - 4));
        return d === 3 || d <= 1 ? 1 : 0;
      });
    square(20, 20, 5, (i, j) => (Math.max(Math.abs(i - 2), Math.abs(j - 2)) === 1 ? 0 : 1));
    for (let i = 8; i < 21; i++) m[6][i] = m[i][6] = (i + 1) % 2;
    // format: L, 0-niqob
    const fmt = 0b111011111000100;
    const bit = (i) => (fmt >> i) & 1;
    for (let i = 0; i < 15; i++) {
      const a = i < 6 ? [i, 8] : i < 8 ? [i + 1, 8] : i === 8 ? [8, 7] : [8, 14 - i];
      m[a[0]][a[1]] = bit(i);
      const b = i < 8 ? [8, n - 1 - i] : [n - 15 + i, 8];
      m[b[0]][b[1]] = bit(i);
    }
    m[n - 8][8] = 1;
    let k = 0, up = true;
    for (let col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let s = 0; s < n; s++) {
        const y = up ? n - 1 - s : s;
        for (const x of [col, col - 1]) {
          if (m[y][x] !== null) continue;
          m[y][x] = (stream[k++] || 0) ^ ((y + x) % 2 === 0 ? 1 : 0);
        }
      }
      up = !up;
    }
    return m;
  }

  function drawQr(canvas, text) {
    const m = qrMatrix(text);
    if (!m) return false;
    const n = m.length + 8;
    canvas.width = canvas.height = n * 6;
    const g = canvas.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, n * 6, n * 6);
    g.fillStyle = "#000";
    m.forEach((row, y) => row.forEach((v, x) => v && g.fillRect((x + 4) * 6, (y + 4) * 6, 6, 6)));
    return true;
  }

  // Internet serveri: har tashrif buyuruvchiga alohida xona, havolasi bilan jamoa qo'shiladi
  const serverInfo = fetch("api/lan").then((r) => r.json()).catch(() => ({ addresses: [] }));
  async function setupOnline() {
    if (!(await serverInfo).online) return;
    const q = new URLSearchParams(location.search);
    if (!/^[a-z0-9]{5}$/.test(q.get("r") || "")) {
      const abc = "abcdefghjkmnpqrstuvwxyz23456789";
      const code = [...crypto.getRandomValues(new Uint8Array(5))].map((n) => abc[n % abc.length]).join("");
      history.replaceState(null, "", `${location.pathname}?r=${code}`);
    }
    document.getElementById("online-hint").classList.remove("hidden");
  }

  async function showQr() {
    const box = document.getElementById("qr-pop");
    if (!box.classList.contains("hidden")) return box.classList.add("hidden");
    const info = await fetch("api/lan").then((r) => r.json()).catch(() => ({ addresses: [] }));
    const addresses = info.online ? [location.href] : info.addresses;
    const url = addresses[0];
    box.querySelector("code").textContent = addresses.join("  ");
    box.querySelector("p span").textContent = info.online
      ? "Havolani jamoadoshlaringizga yuboring yoki QR-kodni skanerlashsin. Har kim o‘z rolini tanlaydi."
      : url
      ? "Shu tarmoqdagi telefon, planshet yoki kompyuter kamerasi bilan skanerlang. Brauzer ogohlantirsa: «Qo‘shimcha» → «Davom etish»."
      : "Kompyuter hech qanday tarmoqqa ulanmagan. Wi-Fi yoki kabelga ulang va qayta bosing.";
    box.querySelector("canvas").classList.toggle("hidden", !url || !drawQr(box.querySelector("canvas"), url));
    box.classList.remove("hidden");
  }

  function start() {
    drawFigures();
    startCity(document.getElementById("lobby-canvas"));
    document.getElementById("btn-qr").onclick = showQr;
    window.Lobby.ready = setupOnline();
  }

  window.Lobby = { start, qrMatrix, FIGURES };
})();
