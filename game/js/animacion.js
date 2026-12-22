// Actuación de los monstruos: cada uno parpadea, mira, y cada tanto hace lo suyo (aullar, volverse murciélago, masticar…).
(function () {
  const G = window.G, { S, bruja, Sp, P, R, mk } = G.Mon, Z = Math.sin, N = '#150d24', M = Math;
  const A = G.Anima = {}, BW = 130, BH = 96, OX = 42, OY = 40, buf = mk(BW, BH), g = buf.getContext('2d');
  // piel del párpado y ojos [x, y, pupila] de cada quien, en las medidas del dibujo original
  const OJOS = { vampiro: ['#e2d6f5', [9, 10, 2], [17, 10, 1]], lobo: ['#8d5434', [7, 9, 2], [19, 9, 1]], sirena: ['#f4bc90', [9, 10, 1], [16, 10, 1]], fantasma: ['#e2e2ff', [7, 9, 1], [15, 9, 1]], dragon: ['#e0422f', [14, 9, 2], [27, 9, 1]], yeti: ['#5b97d2', [12, 11, 2], [22, 11, 1]], planta: ['#d62a50', [9, 5, 1], [17, 5, 1]], inspector: ['#f4bc90', [9, 11, 2], [16, 11, 1]], bruja: ['#3fae54', [9, 14, 2], [17, 14, 1]] };
  // piezas sueltas que se mueven aparte del cuerpo
  const yetiC = Sp(38, 42).el(19, 28, 16, 13, P.yet).el(19, 13, 13, 12, P.yet).el(19, 15, 9, 8, P.azu).tri(8, 5, 5, 0, 13, 3, P.cre).tri(30, 5, 33, 0, 25, 3, P.cre).re(15, 19, 9, 3, '#1c2c50').re(16, 19, 2, 2, '#ffffff').re(21, 19, 2, 2, '#ffffff').el(11, 40, 6, 2, P.azu).el(27, 40, 6, 2, P.azu).re(9, 24, 20, 4, P.roj).re(25, 26, 4, 9, P.roj).end();
  const brazo = Sp(9, 19).el(4, 9, 4, 9, P.yet).end();
  const maceta = Sp(30, 42).re(8, 31, 14, 10, P.nar).re(6, 29, 18, 3, P.nar).end(), tallo = Sp(30, 42).re(14, 18, 3, 12, P.ver).tri(3, 26, 14, 24, 14, 28, P.ver).tri(28, 24, 17, 24, 17, 28, P.ver).end();
  const insC = Sp(28, 42).tri(3, 41, 14, 18, 25, 41, P.mad).re(6, 23, 16, 18, P.mad).re(13, 24, 2, 17, '#4a2618').el(14, 14, 8, 8, P.hum).re(3, 8, 22, 3, P.caf).re(7, 1, 14, 7, P.caf).re(7, 6, 14, 2, '#d62a50').re(9, 18, 10, 2, '#5a3020').re(8, 19, 2, 2, '#5a3020').re(18, 19, 2, 2, '#5a3020').re(10, 23, 3, 4, P.cre).re(15, 23, 3, 4, P.cre).end();
  const lupa = Sp(9, 15).el(4, 4, 4, 4, P.ama).el(4, 4, 2, 2, ['#c8f0ff', '#c8f0ff', '#ffffff']).re(6, 8, 2, 6, '#4a2618').end();

  // acto: cada `per` segundos dura `dur`; devuelve 0..1 mientras pasa y -1 si no
  const acto = (t, per, dur) => { const q = ((t % per) + per) % per - (per - dur); return q >= 0 ? q / dur : -1; };
  const paso = (q, a, b) => M.max(0, M.min(1, (q - a) / (b - a))), sube = q => M.min(1, M.min(q, 1 - q) * 5);
  const trozo = (s, x, y, w, h, dx, dy, dw, dh) => g.drawImage(s, x, y, w, h, M.round(dx), M.round(dy), M.round(dw == null ? w : dw), M.round(dh == null ? h : dh));
  // cuerpo quieto desde la fila `y`, cabeza movida; el hueco se rellena estirando la última fila
  function corte(s, y, dx, dy) { trozo(s, 0, y, s.width, s.height - y, 0, y); if (dy < 0) trozo(s, 0, y - 1, s.width, 1, dx, y + dy, s.width, -dy); trozo(s, 0, 0, s.width, y, dx, dy); }
  // filas que se mecen: más cuanto más lejos de `fijo`
  function mece(s, y0, y1, f, dy) { for (let y = y0; y < y1; y++) trozo(s, 0, y, s.width, 1, f(y), y + (dy || 0)); }
  function ojos(k, dx, dy, t, modo) {
    const [piel, a, b] = OJOS[k], c = ((t * 1.13) % 4.3 + 4.3) % 4.3, guino = c < 0.14 || (c > 0.34 && c < 0.44), mira = M.round(Z(t * 0.7) * 1.3) || 0;
    [a, b].forEach(([x, y, p], i) => {
      x += 1 + M.round(dx); y += 1 + M.round(dy);
      if (modo === 'feliz') { R(g, x, y, 4, 5, piel); R(g, x, y + 3, 1, 1, N); R(g, x + 1, y + 2, 2, 1, N); R(g, x + 3, y + 3, 1, 1, N); R(g, x + 1, y + 1, 2, 1, N); return; }
      if (modo === 'cierra' || (guino && modo !== 'mal')) { R(g, x, y, 4, 5, piel); R(g, x, y + 3, 4, 1, N); return; }
      R(g, x, y, 4, 5, '#ffffff'); const px = x + M.max(0, M.min(2, p + mira)), py = y + (modo === 'arriba' ? 0 : 2); R(g, px, py, 2, 3, N); R(g, px, py, 1, 1, '#ffffff');
      if (modo === 'mal') for (let q = 0; q < 5; q++) R(g, x - (i ? 0 : 1) + q, y - 1 + M.floor((i ? 4 - q : q) / 2), 1, 2, N);
    });
  }
  const nota = (x, y, f) => { x = M.round(x); y = M.round(y); R(g, x - 1, y - 6, 6, 10, 'rgba(21,13,36,.0)'); R(g, x + 2, y - 5, 1, 6, f); R(g, x, y, 3, 2, f); R(g, x + 3, y - 5, 2, 1, f); R(g, x + 4, y - 4, 1, 2, f); };
  const zeta = (x, y, n) => { x = M.round(x); y = M.round(y); R(g, x, y, n, 1, '#d8ccff'); for (let i = 1; i < n - 1; i++) R(g, x + n - 1 - i, y + i, 1, 1, '#d8ccff'); R(g, x, y + n - 1, n, 1, '#d8ccff'); };
  function humo(x, y, q, f) { for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 3 + q * 11, w = M.max(1, M.round(6 * (1 - q))); R(g, x + M.cos(a) * r - w / 2, y + Z(a) * r * 0.8 - w / 2, w, w, i & 1 ? f : '#d8ccff'); } }

  const MON = {
    vampiro(s, t, m) {
      const q = m ? -1 : acto(t, 11, 3.2); if (q >= 0) { // se vuelve murciélago y da una vuelta por el cuarto
        const cx = 15 - 13 * (1 - M.cos(M.max(0, paso(q, .1, .9)) * 6.283)), cy = 12 - 9 * Z(paso(q, .1, .9) * 9.42) * 0.8, al = Z(t * 22) > 0;
        if (q > .06 && q < .94) { for (const d of [-1, 1]) { const x = cx + d * 5; const w = x + d * 5 - 3; R(g, x - 4, cy - (al ? 5 : 2), 8, 6, N); R(g, x - 3, cy - (al ? 4 : 1), 6, 4, '#6a4ca0'); R(g, w - 1, cy - (al ? 9 : -1), 8, 6, N); R(g, w, cy - (al ? 8 : -2), 6, 4, '#8a68c8'); R(g, w, cy - (al ? 8 : -2), 6, 1, '#b9a7f8'); } R(g, cx - 4, cy - 5, 9, 10, N); R(g, cx - 3, cy - 4, 7, 8, '#493a68'); R(g, cx - 3, cy - 6, 2, 2, N); R(g, cx + 2, cy - 6, 2, 2, N); R(g, cx - 2, cy - 2, 2, 2, '#ff5a78'); R(g, cx + 1, cy - 2, 2, 2, '#ff5a78'); R(g, cx - 1, cy + 2, 1, 2, '#fff'); R(g, cx + 1, cy + 2, 1, 2, '#fff'); }
        else trozo(s, 0, 0, s.width, s.height, 0, 0); if (q < .16) humo(15, 17, q / .16, '#6a4ca0'); if (q > .84) humo(15, 17, (q - .84) / .16, '#6a4ca0'); return;
      }
      const cb = Z(t * 2) > 0.3 ? -1 : 0, capa = y => (y > 26 ? Z(t * 2.6 + y * 0.35) * (y - 25) / 5 : 0); mece(s, 22, s.height, capa); trozo(s, 0, 0, s.width, 22, 0, cb); if (cb) trozo(s, 0, 21, s.width, 1, 0, 21); ojos('vampiro', 0, cb, t, m); if (m === 'mal') { R(g, 13, 18 + cb, 7, 3, '#8a1538'); R(g, 13, 18 + cb, 1, 3, '#fff'); R(g, 19, 18 + cb, 1, 3, '#fff'); }
    },
    lobo(s, t, m) {
      const q = m === 'mal' ? -1 : acto(t, 8, 1.9), a = q >= 0 ? sube(q) : 0, dy = -M.round(a * 4) + (a ? 0 : Z(t * 2.4) > 0.4 ? -1 : 0), cola = M.round(Z(t * (m === 'feliz' ? 20 : 8)) * 2);
      g.save(); g.beginPath(); g.rect(0, 0, 26, 40); g.clip(); trozo(s, 0, 24, 34, 12, 0, 24); g.restore(); trozo(s, 26, 22, 8, 12, 26, 22 + cola); trozo(s, 0, 23, 26, 1, 0, 24 + dy, 26, M.max(1, -dy + 1)); trozo(s, 0, 0, 34, 21, 0, dy); trozo(s, 0, 21, 26, 3, 0, 21 + dy);
      if (Z(t * 3.1) > 0.9) R(g, 5, 1 + dy, 2, 2, '#8d5434'); ojos('lobo', 0, dy, t, a > .3 ? 'cierra' : m);
      if (a > .3) { R(g, 13, 19 + dy, 7, 8, N); R(g, 14, 18 + dy, 5, 9, N); R(g, 14, 20 + dy, 5, 6, '#5a1020'); R(g, 15, 23 + dy, 3, 3, '#ff8a9c'); for (let i = 0; i < 3; i++) { const z = (t * 1.3 + i / 3) % 1; nota(22 + z * 14, 6 - z * 20 + i * 2, ['#ffe26a', '#ff8aa4', '#8ad4ff'][i]); } }
    },
    momia(s, t, m) {
      const q = ((t % 12) + 12) % 12, dor = !m && q > 5 && q < 11, sus = !m && q >= 11 ? sube((q - 11)) : 0, dy = -M.round(sus * 6) + (dor ? M.round(Z(t * 1.6) * 0.8) : 0); trozo(s, 0, 0, s.width, s.height, 0, dy);
      const mira = M.round(Z(t * 0.9) * 1.4); R(g, 3, 11 + dy, 15, 5, '#2a1c1c'); for (const x of [5, 12]) { if (dor) R(g, x, 14 + dy, 3, 1, '#a88a3c'); else if (m === 'feliz') { R(g, x, 13 + dy, 3, 1, '#ffe14a'); R(g, x + 1, 12 + dy, 1, 1, '#ffe14a'); } else { const f = m === 'mal' ? '#ff5a4a' : '#ffe14a', h = sus ? 4 : ((t * 1.1) % 3.7 + 3.7) % 3.7 < 0.13 ? 1 : 3; R(g, x, 12 + dy + (h === 1 ? 1 : 0), 3, h, f); if (h > 1) R(g, x + 1 + M.max(-1, M.min(1, mira)), 13 + dy, 1, 1, N); } }
      for (let i = 0; i < 9; i++) R(g, 3 - i, 4 + dy + i * 0.5 + Z(t * 3 - i * 0.6) * i * 0.35, 1, 2, i % 3 ? '#fbf0cf' : '#dcc490'); // venda suelta
      if (dor) for (let i = 0; i < 3; i++) { const z = (t * 0.45 + i / 3) % 1; zeta(18 + z * 9, 2 - z * 17, 3 + M.round(z * 2)); }
    },
    sirena(s, t, m) {
      const q = m === 'mal' ? -1 : acto(t, 7, 2.8), a = q >= 0, dx = a ? M.round(Z(t * 4) * 1.4) : 0, dy = a ? -1 : 0; for (let y = 0; y < s.height; y++) trozo(s, 0, y, s.width, 1, dx + (y > 12 ? Z(t * 2 + y * 0.4) * 0.6 : 0), y + dy);
      ojos('sirena', dx, dy, t, a ? 'cierra' : m); if (a) { R(g, 13 + dx, 17 + dy, 5, 4, '#7a1838'); R(g, 14 + dx, 19 + dy, 3, 2, '#ff8a9c'); for (let i = 0; i < 4; i++) { const z = (t * 0.55 + i / 4) % 1; nota(-2 - z * 14 + Z(t * 3 + i * 2) * 3, 14 - z * 22, ['#ffe26a', '#ff8aa4', '#8ad4ff', '#9cf0b0'][i]); } }
    },
    fantasma(s, t, m) {
      const q = m ? -1 : acto(t, 9.5, 2.6), a = q < 0 ? 1 : q < .3 ? 1 - q / .3 : q < .55 ? 0 : 1, buu = q >= .55, dy = M.round(Z(t * 2) * 2) - 2, dx = q > .1 && q < .55 ? -M.round(paso(q, .1, .5) * 22) : 0; g.globalAlpha = M.max(0.12, M.round(a * 5) / 5);
      for (let y = 0; y < s.height; y++) trozo(s, 0, y, s.width, 1, dx + (y > 17 ? Z(t * 5 + y * 0.55) * M.min(2, (y - 17) / 5) : 0), y + dy); ojos('fantasma', dx, dy, t, m); g.globalAlpha = 1;
      if (buu) { const b = M.round(sube(paso(q, .55, 1)) * 3); R(g, 11 - b, 18 + dy, 7 + b * 2, 5 + b, '#3a2a68'); R(g, 12 - b, 17 + dy, 5 + b * 2, 7 + b, '#3a2a68'); if (b) for (const d of [-1, 1]) { R(g, d < 0 ? -2 : 25, 11 + dy - b, 5, 5, '#a9a4e0'); R(g, d < 0 ? -2 : 25, 11 + dy - b, 5, 4, '#ffffff'); } }
    },
    dragon(s, t, m) {
      const q = m === 'mal' ? .5 : acto(t, 8.5, 1.8), a = q >= 0 ? sube(q) : 0, al = Z(t * (m ? 14 : 4.5)), w = M.max(5, M.round(9 + al * 2.6)), wy = -M.round(al * 3), dy = a ? -1 : Z(t * 2.2) > 0.3 ? -1 : 0;
      trozo(s, 0, 4, 11, 27, 11 - w, 4 + wy, w); trozo(s, 38, 4, 10, 27, 38, 4 + wy, w); trozo(s, 10, 23, 29, 17, 10, 23); trozo(s, 9, 0, 30, 24, 9, dy); if (dy) trozo(s, 10, 23, 29, 1, 10, 23); ojos('dragon', 0, dy, t, m);
      const ny = 18 + dy; if (a > .4) { R(g, 18, 22 + dy, 13, 5, '#5a1020'); R(g, 20, 24 + dy, 9, 2, '#ff9a3c'); R(g, 20, 22 + dy, 2, 2, '#fff'); R(g, 27, 22 + dy, 2, 2, '#fff'); for (let i = 0; i < 16; i++) { const z = (t * 2.4 + i / 16) % 1, r = 1 + z * 5; R(g, 17 - z * 34, 25 + dy + Z(i * 2.4 + t * 9) * z * 6 - r / 2, r + 1, r, z < .3 ? '#fff2a0' : z < .65 ? '#ff9a3c' : '#e0422f'); } }
      else for (let i = 0; i < 4; i++) { const z = (t * 0.6 + i / 4) % 1; g.globalAlpha = 0.6 * (1 - z); R(g, (i & 1 ? 27 : 20) + Z(z * 5 + i) * 2, ny - z * 13, 2 + z * 2, 2 + z * 2, '#c9bce0'); g.globalAlpha = 1; }
    },
    yeti(s, t, m) {
      const q = m === 'mal' ? .5 : acto(t, 9, 2), a = q >= 0 ? sube(q) : 0, golpe = Z(t * 16) > 0, dy = a ? (golpe ? -1 : 0) : Z(t * 1.8) > 0.2 ? -1 : 0; corte(yetiC, 26, 0, dy); ojos('yeti', 0, dy, t, a && m !== 'mal' ? 'cierra' : m);
      if (a) { R(g, 15, 19 + dy, 11, 6, '#1c2c50'); R(g, 17, 22 + dy, 7, 2, '#ff8a9c'); R(g, 16, 19 + dy, 2, 2, '#fff'); R(g, 23, 19 + dy, 2, 2, '#fff'); }
      const e = M.round(a * 5), b1 = a ? (golpe ? 3 : 7) : M.round(Z(t * 1.8) * 1), b2 = a ? (golpe ? 7 : 3) : -M.round(Z(t * 1.8) * 1); trozo(brazo, 0, 0, 11, 21, e, 17 + b1); g.save(); g.translate(29 - e + 11, 17 + b2); g.scale(-1, 1); g.drawImage(brazo, 0, 0); g.restore();
      if (!a) for (let i = 0; i < 3; i++) { const z = (t * 0.5 + i / 3) % 1; g.globalAlpha = 0.7 * (1 - z); R(g, 14 - z * 12, 22 - z * 5 + i, 2 + z * 3, 2 + z * 2, '#e8fbff'); g.globalAlpha = 1; }
    },
    planta(s, t, m) {
      const q = m ? -1 : acto(t, 8, 3.4), caza = q >= 0 && q < .72, abre = m === 'mal' ? 4 : caza ? M.round(paso(q, 0, .15) * 5) : q >= .72 ? (Z(t * 18) > 0 ? 2 : 0) : Z(t * 3.4) > 0.2 ? 1 : 0, f = y => Z(t * 1.6) * 2.4 * (31 - y) / 31;
      trozo(maceta, 0, 28, 32, 16, 0, 28); mece(tallo, 18, 32, f); const x = M.round(f(6)), lado = caza ? M.round(Z(t * 5)) : 0; R(g, 4 + x, 12 - abre, 25, 7 + abre, '#3a0c20'); trozo(s, 0, 14, 32, 9, x, 14); trozo(s, 0, 0, 32, 14, x + lado, -abre); ojos('planta', x + lado, -abre, t, caza ? 'arriba' : m);
      if (caza) { const z = paso(q, .5, .72), an = t * 7, fx = (15 + M.cos(an) * 19) * (1 - z) + (16 + x) * z, fy = (-3 + Z(an * 1.7) * 9) * (1 - z) + 13 * z; R(g, fx - 1, fy, 3, 2, N); R(g, fx - 2, fy - (Z(t * 40) > 0 ? 2 : 1), 2, 1, '#e8fbff'); R(g, fx + 1, fy - (Z(t * 40) > 0 ? 2 : 1), 2, 1, '#e8fbff'); }
    },
    inspector(s, t, m) {
      const q = m ? -1 : acto(t, 7.5, 2.8), a = q >= 0 ? sube(q) : 0, dy = Z(t * 2) > 0.4 ? -1 : 0, som = m === 'mal' ? -5 : !a && Z(t * 0.8) > 0.93 ? -3 : 0; corte(insC, 23, 0, dy); ojos('inspector', 0, dy, t, m);
      if (som) { trozo(insC, 3, 1, 24, 11, 3, 1 + dy + som); R(g, 7, 9 + dy, 16, 3 + 0, '#5a3020'); } if (!a && Z(t * 7) > 0.6) { R(g, 9, 19 + dy, 2, 1, '#f4bc90'); R(g, 19, 19 + dy, 2, 1, '#f4bc90'); }
      const lx = a * 8 + (a ? Z(t * 3) * 1.5 : 0), ly = 22 - a * 14 + (a ? 0 : M.round(Z(t * 2.3))); trozo(lupa, 0, 0, 11, 17, lx, ly); if (a > .8) { const X = M.round(lx), Y = M.round(ly); R(g, X + 2, Y + 2, 7, 7, '#e8fbff'); R(g, X + 4 + M.round(Z(t * 3)), Y + 4, 3, 4, N); R(g, X + 4 + M.round(Z(t * 3)), Y + 4, 1, 1, '#fff'); }
    },
    bruja(s, t) {
      const q = acto(t, 9, 1.6), dy = Z(t * 1.8) > 0 ? -1 : 0; for (let y = 0; y < s.height; y++) trozo(s, 0, y, s.width, 1, y < 11 ? Z(t * 1.4) * (11 - y) * 0.16 : 0, y + dy); ojos('bruja', 0, dy, t, q >= 0 ? 'feliz' : ''); if (q >= 0) for (let i = 0; i < 5; i++) { const z = (t * 0.8 + i / 5) % 1; R(g, 4 + i * 6 + Z(t * 4 + i) * 2, 8 - z * 14, 1 + (i & 1), 1 + (i & 1), ['#ffe26a', '#8dff7a', '#ff8aa4'][i % 3]); }
    },
  };
  // dibuja en `c` con la esquina del cuerpo en x,y. modo: '' | 'feliz' | 'mal'; `e`: cuánto se aplasta al caer (1 = normal)
  A.pinta = (c, k, x, y, t, modo, e) => {
    const s = k === 'bruja' ? bruja : S[k]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BW, BH); g.setTransform(1, 0, 0, 1, OX, OY); g.imageSmoothingEnabled = false; MON[k](s, t, modo || ''); x = M.round(x); y = M.round(y);
    if (!e || e === 1) { c.drawImage(buf, x - OX, y - OY); return; } const pie = OY + s.height, cx = OX + s.width / 2, w = 2 - e; c.drawImage(buf, 0, 0, BW, BH, M.round(x - OX + cx - cx * w), M.round(y - OY + pie - pie * e), M.round(BW * w), M.round(BH * e));
  };
  // retratos de la bandeja y de la mano: el mismo personaje, vivo
  A.retrato = (n, t) => { const k = n.dataset.k, s = S[k], c = n.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, n.width, n.height); A.pinta(c, k, (n.width - s.width) / 2, n.height - s.height, t, 'quieto'); };
})();
