// Dibuja el hotel en un lienzo pequeño que se amplía en pixeles enteros.
(function () {
  const G = window.G, { S, cola, bruja, P, R, T, TW, by, mk } = G.Mon, Z = Math.sin;
  const RW = 74, RH = 54, HX = 22, HY = 52, ANCHO = 262, SUELO = 226; let cv, c, W = 420, H = 253, ox = 0, oy = 0, esc = 3, fondo = null, clave = '';
  const V = G.Vista = { u: 3, t: 0 };
  const rx = k => HX + 2 + (k % 3) * (RW + 4), ry = k => HY + 2 + Math.floor(k / 3) * (RH + 4);

  // ---- adornos del hotel (se compran con lo que pagan los huéspedes) ----
  const ADORNOS = G.ADORNOS = {
    techo: { name: 'Techo', items: { frambuesa: ['Frambuesa', 0, ['#4a1238', '#5e1844', '#862452', '#a02e62', '#c8487a']], musgo: ['Musgo', 1500, ['#12301f', '#1c4a2c', '#27683a', '#36864a', '#6cc070']], noche: ['Azul noche', 2500, ['#141a48', '#1e2a68', '#2c3e8c', '#3f58b0', '#7a98e4']], calabaza: ['Calabaza', 4000, ['#5a2208', '#7c3210', '#a84a18', '#d06824', '#ffa850']], hueso: ['Hueso', 6000, ['#5c5468', '#7a7088', '#a69cb4', '#c8c0d4', '#f4f0fa']], oro: ['Oro', 15000, ['#6a4008', '#8f5c0c', '#c08818', '#e8b428', '#fff0a0']] } },
    fachada: { name: 'Fachada', items: { madera: ['Madera', 0, ['#d89c68', '#f3c58e', '#a8683c', '#f0be88', '#c4824e']], piedra: ['Piedra', 1500, ['#7c7490', '#a8a0bc', '#565068', '#b8b0cc', '#686080']], ladrillo: ['Ladrillo', 2500, ['#a0443a', '#c8685a', '#6c2824', '#d88070', '#843430']], menta: ['Menta', 4000, ['#5cb09c', '#90dcc4', '#357868', '#a8ecd8', '#468c7c']], carbon: ['Carbón', 6000, ['#38324c', '#544c70', '#1e1a2c', '#645a84', '#2a2438']] } },
    cielo: { name: 'Cielo', items: { morado: ['Crepúsculo', 0, ['#100c2c', '#1a1444', '#2c1e62', '#4a2c7c', '#7a3f8c']], azul: ['Medianoche', 2000, ['#060a20', '#0c1638', '#142858', '#1f4078', '#2f6496']], verde: ['Aurora', 3500, ['#06141c', '#0a2430', '#103c44', '#1a6058', '#3c9870']], rojo: ['Luna de sangre', 5000, ['#1a0610', '#340c1c', '#581428', '#8c2434', '#c8483c']], rosa: ['Algodón', 8000, ['#241844', '#442868', '#74408c', '#b060a0', '#f090a8']] } },
    jardin: { name: 'Jardín', items: { pasto: ['Pasto', 0], calabazas: ['Calabazas', 1500], tumbas: ['Tumbas', 2500], flores: ['Flores nocturnas', 3500], hongos: ['Hongos gigantes', 5000], nieve: ['Nieve', 7000] } },
    mascota: { name: 'En el techo', items: { nada: ['Nadie', 0], gato: ['Gato negro', 2000], buho: ['Búho', 3000], murci: ['Murciélagos', 4500], gargola: ['Gárgola', 7000], calavera: ['Calavera gigante', 12000] } },
  };
  const ad = k => { const a = ADORNOS[k].items, id = (V.prueba && V.prueba[k]) || G.state.adorno[k]; return [a[id] ? id : Object.keys(a)[0], (a[id] || Object.values(a)[0])[2]]; };

  // ---- iconos de 9×9: lo que se siente en un cuarto y lo que quiere cada quien ----
  const IC = {
    ruido: [['...o.....', '..oo..o..', 'oooo.o.o.', 'oooo.o.oo', 'oooo.o.oo', 'oooo.o.oo', 'oooo.o.o.', '..oo..o..', '...o.....'], { o: '#ff6f86' }], silencio: [['..ooooo..', '.....o...', '....o....', '...o.....', '..ooooo..', '......ooo', '.......o.', '......o..', '......ooo'], { o: '#b9a7f8' }],
    calor: [['....o....', '...oo....', '...ooo.o.', '.o.oooooo', '.ooooyooo', 'oooyyyooo', 'ooyywyyoo', '.oywwwyo.', '..oywyo..'], { o: '#ff6a3a', y: '#ffc93a', w: '#fff6c0' }], horno: null, frio: [['....o....', '.o..o..o.', '..o.o.o..', '...ooo...', 'ooooooooo', '...ooo...', '..o.o.o..', '.o..o..o.', '....o....'], { o: '#9ce4ff' }],
    agua: [['....o....', '....o....', '...ooo...', '...owo...', '..owooo..', '.owooooo.', '.oooooob.', '.ooooobb.', '..oobb...'], { o: '#3fb4e8', w: '#d4f6ff', b: '#1f7ab8' }], tina: null, luz: [['....o....', '.o.....o.', '...yyy...', '..ywwyy..', 'o.ywyyy.o', '..yyyyy..', '...yyy...', '.o.....o.', '....o....'], { o: '#ffc93a', y: '#ffe26a', w: '#ffffff' }],
    oscuro: [['...ooo...', '..ooo....', '.ooo.....', '.ooo.....', '.ooo.....', '.oooo..o.', '..ooooo..', '...ooo...', '.........'], { o: '#a890f0' }], alto: [['....o....', '...ooo...', '..ooooo..', '.ooooooo.', '...ooo...', '...ooo...', '...ooo...', '.........', 'wwwwwwwww'], { o: '#8dff7a', w: '#e8e0ff' }], bajo: [['wwwwwwwww', '.........', '...ooo...', '...ooo...', '...ooo...', '.ooooooo.', '..ooooo..', '...ooo...', '....o....'], { o: '#8dff7a', w: '#e8e0ff' }],
    compania: [['.........', '.oo...pp.', 'oooo.pppp', 'oooo.pppp', '.oo...pp.', '.........', 'oooo.pppp', 'oooo.pppp', 'oooo.pppp'], { o: '#ffb04a', p: '#5fc8ff' }], solo: [['...ooo...', '..ooooo..', '..ooooo..', '..ooooo..', '...ooo...', '.........', '..ooooo..', '.ooooooo.', '.ooooooo.'], { o: '#ffb04a' }], multitud: [['...rrr...', '...rrr...', 'oo.rrr.pp', 'oo.....pp', '...rrr...', 'oo.rrr.pp', 'oorrrrrpp', 'oorrrrrpp', 'oorrrrrpp'], { o: '#ffb04a', r: '#ff6f86', p: '#5fc8ff' }],
    lobo: [['o.......o', 'oo.....oo', 'ooooooooo', 'owkooowko', 'ooooooooo', '.occkcco.', '.occccco.', '..ccccc..', '...ccc...'], { o: '#a8683c', c: '#fbf0cf', w: '#fff', k: '#150d24' }], vampiro: [['.kkkkkkk.', 'kkkkkkkkk', 'kkpkkkpkk', 'kpppkpppk', '.pwrpwrp.', '.ppppppp.', '.prrrrrp.', '..wpppw..', '...ppp...'], { k: '#3a2c58', p: '#e2d6f5', w: '#fff', r: '#d62a50' }], fantasma: [['...ooo...', '..ooooo..', '.ooooooo.', '.okkokko.', '.okkokko.', '.ooooooo.', '.oookooo.', '.ooooooo.', '.oo.o.oo.'], { o: '#e2e2ff', k: '#3a2a68' }],
    alfombra: [['.........', '.........', '.........', 'yrrrrrrry', 'yryyyyyry', 'yryrrryry', 'yryyyyyry', 'yrrrrrrry', '.........'], { r: '#d62a50', y: '#ffc93a' }], cortina: [['yyyyyyyyy', 'bbbb.bbbb', 'babb.babb', 'bab...bab', 'bab...bab', 'bab...bab', 'bab...bab', 'babb.babb', 'bbbb.bbbb'], { y: '#ffc93a', b: '#5b6ae0', a: '#98a8ff' }], tubo: [['ggggg....', 'gGGGGg...', 'ggggGg...', '...gGg...', '..ggggg..', '.........', '...bb....', '..bbbb...', '...bb....'], { g: '#2fc4a4', G: '#98f5cc', b: '#5fc8ff' }], farol: [['...kkk...', '..k...k..', '..kkkkk..', '..kyyyk..', '..kywyk..', '..kywyk..', '..kyyyk..', '..kkkkk..', '...kkk...'], { k: '#b87818', y: '#ffd84a', w: '#ffffff' }],
    corazon: [['.........', '.rr...rr.', 'rwrr.rrrr', 'rwrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'], { r: '#ff5a94', w: '#ffd4e4' }], estrella: [['....o....', '....o....', '...owo...', 'oooowoooo', '.oowwooo.', '..ooooo..', '..ooooo..', '.ooo.ooo.', '.o.....o.'], { o: '#ffc93a', w: '#fff6c0' }], moneda: [['..ooooo..', '.owwwooo.', 'owoooobbo', 'owoobooob', 'owoobooob', 'owoobooob', 'ooooooobb', '.ooooobb.', '..bbbbb..'], { o: '#ffc93a', w: '#fff2a0', b: '#b87818' }], llave: [['..ooo....', '.o...o...', '.o...o...', '..ooo....', '...o.....', '...o.....', '...ooo...', '...o.....', '...ooo...'], { o: '#ffc93a' }],
  };
  IC.horno = IC.calor; IC.tina = IC.agua; IC.fogata = IC.calor;
  const horneo = {}; // cada icono con borde oscuro; `apagado` en gris
  function icono(k, apagado) {
    const id = k + (apagado ? '0' : '1'); if (horneo[id]) return horneo[id]; const [m, pal] = IC[k], q = mk(11, 11), g = q.getContext('2d'), en = (x, y) => m[y] && m[y][x] && m[y][x] !== '.';
    for (let y = -1; y < 10; y++) for (let x = -1; x < 10; x++) if (en(x, y)) R(g, x + 1, y + 1, 1, 1, apagado ? (m[y][x] === 'w' ? '#8a80a8' : '#6a608a') : pal[m[y][x]] || '#fff'); else if (en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1)) R(g, x + 1, y + 1, 1, 1, '#150d24');
    return (horneo[id] = q);
  }
  V.icono = (k, apagado) => { const s = icono(k, apagado), n = mk(11, 11); n.getContext('2d').drawImage(s, 0, 0); n.className = 'ic'; return n; };
  V.retrato = (k, w, h) => { const s = S[k], n = mk(w || s.width, h || s.height); n.dataset.k = k; n.getContext('2d').drawImage(s, Math.round((n.width - s.width) / 2), n.height - s.height); n.className = 'px'; return n; };
  V.oculto = (k, w, h) => { const n = V.retrato(k, w, h), g = n.getContext('2d'); g.globalCompositeOperation = 'source-in'; R(g, 0, 0, n.width, n.height, '#3a2c68'); return n; };

  // ---- fondo fijo: se vuelve a pintar solo al cambiar de noche, tamaño o adorno ----
  const PW = [['#5c1a3e', '#74264c'], ['#2e3c88', '#3c4ca0'], ['#8c5418', '#a86a24'], ['#136a7a', '#1c8490'], ['#46307e', '#5a4096'], ['#1f6238', '#2c7a48'], ['#93401f', '#ad5430'], ['#7e5626', '#976c34'], ['#34406e', '#42508a']];
  const caja = (g, x, y, w, h, q) => { R(g, x - 1, y - 1, w + 2, h + 2, '#150d24'); R(g, x, y, w, h, q[1]); R(g, x, y, w, 1, q[2]); R(g, x, y, 1, h, q[2]); R(g, x + w - 1, y, 1, h, q[0]); R(g, x, y + h - 1, w, 1, q[0]); };
  function pinta(r, evento) {
    fondo = mk(W, H); const g = fondo.getContext('2d'), [, SK] = ad('cielo'), [, TE] = ad('techo'), [, FA] = ad('fachada'), [jar] = ad('jardin'), nieve = jar === 'nieve' || evento === 'helada', top = -oy, bot = H - oy, L0 = -ox, R0 = W - ox;
    g.translate(ox, oy);
    for (let y = top; y < SUELO; y++) for (let x = L0; x < R0; x++) { const v = Math.max(0, y) / 190 * 4 + by(x & 3, y & 3) - 0.5; R1(g, x, y, SK[Math.max(0, Math.min(4, Math.floor(v)))]); }
    for (let i = 0; i < 110; i++) R1(g, L0 + ((i * 67) % W), top + ((i * 41) % 150), i % 5 ? '#8a80d0' : '#ffffff');
    const mr = evento === 'luna' ? 24 : 17, mx = 30, my = evento === 'luna' ? 25 : 20; for (let y = -mr - 5; y <= mr + 5; y++) for (let x = -mr - 5; x <= mr + 5; x++) { const d = x * x + y * y; if (d <= mr * mr) R1(g, mx + x, my + y, x + y * 1.1 < -mr / 2 + by(x & 3, y & 3) * 8 ? '#fff8d0' : x + y > mr * 0.7 + by(x & 3, y & 3) * 5 ? '#d8b878' : '#fbe4a4'); else if (d < (mr + 4) ** 2 && by(x & 3, y & 3) < 0.34) R1(g, mx + x, my + y, SK[4]); }
    for (const [x, y, q] of [[-7, -6, 4], [6, 4, 5], [-4, 8, 3], [5, -9, 2]]) for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j <= q * q) R1(g, mx + x + i, my + y + j, j < 0 ? '#c9a468' : '#e4c688');
    for (let x = L0; x < R0; x++) { const h = 20 + Math.round(9 * Z(x * 0.04 + 1) + 5 * Z(x * 0.11)); R(g, x, SUELO - h - 14, 1, h + 14, nieve ? '#4a4684' : '#2a1a50'); const k = 12 + Math.round(6 * Z(x * 0.06) + 4 * Z(x * 0.17 + 2)); R(g, x, SUELO - k, 1, k, nieve ? '#34306a' : '#1a1038'); }
    const pino = (x, y, s) => { for (let k = 0; k < 4; k++) for (let j = 0; j < s; j++) { const w = Math.round((j + 1) * (0.6 + k * 0.22)), yy = y - s * 3.4 + k * s * 0.75 + j; R(g, x - w, yy, w * 2 + 1, 1, j < 2 ? (nieve ? '#f4faff' : '#2f6a5a') : '#143a3c'); R(g, x - w, yy, Math.max(1, w >> 1), 1, nieve ? '#c8e0f4' : '#235048'); } R(g, x - 1, y - s * 0.4, 3, s * 0.5, '#2a1a1a'); };
    pino(8, 228, 12); for (let x = 276, i = 0; x < R0 + 10; x += 34 + (i * 17) % 23, i++) pino(x, 228, 9 + (i * 5) % 6); for (let x = -26, i = 0; x > L0 - 10; x -= 30 + (i * 13) % 19, i++) pino(x, 228, 10 + (i * 7) % 5);
    const PA = nieve ? ['#a8c4e0', '#f4faff', '#c8dcf0'] : ['#234a34', '#5fc062', '#347048']; R(g, L0, SUELO, W, bot - SUELO, PA[0]);
    for (let x = L0; x < R0; x++) { R(g, x, SUELO, 1, 2 + ((x * 7 + 7000) % 3), PA[1]); for (let y = 231; y < bot; y += 6) if (by(x & 3, (y >> 1) & 3) < 0.4) R1(g, x, y + ((x * 5 + 5000) % 6), PA[2]); }
    jardin(g, jar, L0, R0, bot);
    // techo
    for (let j = 0; j < 34; j++) { const x0 = Math.round(HX - 6 + (33 - j) * 1.7), x1 = Math.round(HX + 242 - (33 - j) * 1.7); for (let x = x0; x <= x1; x++) { const o = (x + (j >> 2) * 4) % 8; R1(g, x, 17 + j, nieve && j < 3 ? '#ffffff' : j % 4 === 3 ? TE[0] : o === 0 ? TE[1] : j % 4 === 0 ? TE[4] : x - x0 < (x1 - x0) * 0.4 ? TE[3] : TE[2]); } }
    R(g, HX - 8, 50, 252, 3, '#ffd45a'); R(g, HX - 8, 53, 252, 1, '#a8661c'); R(g, 206, 6, 14, 22, '#6a3a4c'); for (let y = 6; y < 28; y += 4) for (let x = 206; x < 220; x += 5) R(g, x + ((y >> 2) & 1) * 2, y, 1, 3, '#46202f'); R(g, 204, 4, 18, 3, '#8d5268');
    for (let j = 0; j < 21; j++) { const w = Math.min(18, j * 1.2 + 3); R(g, Math.round(143 - w), 16 + j, Math.round(w * 2), 1, j < 14 ? TE[4] : TE[1]); } R(g, 129, 29, 28, 20, '#e8b27a'); R(g, 131, 31, 24, 18, '#3a1c30'); R(g, 133, 33, 20, 16, '#ffc93a'); R(g, 133, 33, 20, 3, '#fff2a0'); R(g, 142, 33, 2, 16, '#3a1c30'); R(g, 133, 41, 20, 1, '#3a1c30');
    R(g, HX - 2, HY + 2, 236, 174, FA[0]); for (let y = HY + 2; y < SUELO; y += 5) for (let k = 0; k < 2; k++) R(g, HX - 2 + k * 232, y, 4, 4, (y / 5) & 1 ? FA[3] : FA[4]);
    for (let k = 0; k < 9; k++) cuarto(g, k, r[k]);
    for (let k = 0; k < 3; k++) { R(g, HX + 2, HY + 2 + RH + k * (RH + 4), 230, 4, FA[1]); R(g, HX + 2, HY + 5 + RH + k * (RH + 4), 230, 1, FA[2]); } for (const q of [1, 2]) { R(g, HX + 2 + q * (RW + 4) - 4, HY + 2, 4, 174, FA[1]); R(g, HX + 2 + q * (RW + 4) - 1, HY + 2, 1, 174, FA[2]); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  const R1 = (g, x, y, f) => { g.fillStyle = f; g.fillRect(x, y, 1, 1); };
  function jardin(g, k, L0, R0, bot) {
    const y = 236, lugares = []; for (let x = L0 + 14, i = 0; x < R0 - 10; x += 37 + (i * 11) % 17, i++) lugares.push([x, y + (i * 5) % Math.max(4, bot - y - 6), i]);
    for (const [x, b, i] of lugares) {
      if (k === 'calabazas') { for (let j = -4; j <= 4; j++) for (let q = -6; q <= 6; q++) if (q * q / 36 + j * j / 17 <= 1) R1(g, x + q, b + j, q % 3 === 0 ? '#b84a10' : j < -1 ? '#ffab58' : '#ee7a24'); R(g, x, b - 7, 2, 3, '#3fae54'); if (i % 2) { R(g, x - 3, b - 1, 2, 2, '#fff2a0'); R(g, x + 2, b - 1, 2, 2, '#fff2a0'); R(g, x - 2, b + 2, 5, 1, '#fff2a0'); } }
      else if (k === 'tumbas') { R(g, x - 5, b - 8, 11, 13, '#150d24'); R(g, x - 4, b - 9, 9, 14, '#8d829c'); R(g, x - 4, b - 9, 9, 1, '#d0c8dc'); R(g, x - 4, b - 9, 1, 14, '#d0c8dc'); R(g, x, b - 6, 1, 6, '#4a4458'); R(g, x - 2, b - 4, 5, 1, '#4a4458'); }
      else if (k === 'flores') { const f = ['#ff6fa4', '#8ad4ff', '#d0a0ff', '#ffe26a'][i % 4]; for (const d of [-5, 0, 5]) { R(g, x + d, b - 2, 1, 6, '#93e46c'); R(g, x + d - 1, b - 4, 3, 1, f); R(g, x + d, b - 5, 1, 3, f); R1(g, x + d, b - 4, '#fff'); } }
      else if (k === 'hongos') { R(g, x - 1, b - 5, 4, 10, '#fbf0cf'); for (let j = 0; j < 6; j++) { const w = [3, 5, 6, 7, 7, 7][j]; R(g, x + 1 - w, b - 11 + j, w * 2, 1, j < 1 ? '#ff8a9c' : '#d62a50'); } R(g, x - 3, b - 9, 2, 2, '#fff'); R(g, x + 3, b - 8, 2, 2, '#fff'); }
    }
    // camino de piedra a la entrada
    for (let j = 0; j < 9; j++) for (let x = HX + 4; x < HX + 30; x++) if (by(x & 3, j & 3) < 0.85) R1(g, x - (j >> 1), 229 + j, (x + j * 3) % 11 < 2 ? '#6a6078' : '#8d829c');
  }
  function cuarto(g, k, q) {
    const x = rx(k), y = ry(k), [a, b] = PW[k];
    if (q === '#') { R(g, x, y, RW, RH, '#1a1430'); for (let i = 0; i < 4; i++) { R(g, x, y + 5 + i * 13, RW, 7, '#6a4630'); R(g, x, y + 5 + i * 13, RW, 1, '#94684a'); R(g, x, y + 11 + i * 13, RW, 1, '#40281c'); for (const p of [3, 68]) R(g, x + p, y + 8 + i * 13, 2, 2, '#c8c0d4'); } for (let i = 0; i < 52; i++) { R(g, x + 10 + i, y + 1 + i, 4, 1, '#855a3c'); R1(g, x + 10 + i, y + 1 + i, '#b08058'); } return; }
    const bano = q === 't';
    for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) { const p = k % 3, d = p === 0 ? (i >> 2) & 1 : p === 1 ? Math.abs(i % 10 - 4) + Math.abs(j % 10 - 4) === 1 || Math.abs((i + 5) % 10 - 4) + Math.abs((j + 5) % 10 - 4) === 0 : (i + j) % 12 < 2 || (i - j + 120) % 12 < 2; R1(g, x + i, y + j, bano ? (i % 8 === 0 || j % 8 === 0 ? '#5cc0cc' : (i >> 3) + (j >> 3) & 1 ? '#1c8490' : '#187684') : d ? b : a); }
    R(g, x, y + 37, RW, 1, bano ? '#d4fcff' : '#d8a070'); for (let i = 0; i < RW; i++) { if (!bano) R(g, x + i, y + 38, 1, 8, i % 9 === 0 ? '#4a2618' : '#7a4428'); R(g, x + i, y + 46, 1, 8, bano ? ((i >> 3) & 1 ? '#c8f0f4' : '#88ccd8') : (i + (k * 5) % 13) % 15 === 0 ? '#3c1e14' : by(i & 3, 2) < 0.3 ? '#a8683c' : '#925836'); R1(g, x + i, y + 46, bano ? '#ffffff' : '#c98a54'); }
    if (q === 'v') { caja(g, x + 7, y + 7, 26, 26, P.mad); R(g, x + 9, y + 9, 22, 22, '#141a50'); for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (i * i + j * j <= 49) R1(g, x + 21 + i, y + 18 + j, i + j < 2 ? '#fff6c4' : '#f0d890'); R(g, x + 19, y + 9, 1, 22, '#7a4428'); R(g, x + 9, y + 19, 22, 1, '#7a4428'); for (const s of [4, 33]) { R(g, x + s, y + 5, 4, 30, '#d6436a'); R(g, x + s + 1, y + 5, 1, 30, '#ff8aa4'); } R(g, x + 2, y + 4, 38, 2, '#ffc93a'); }
    else if (q === 'c') { caja(g, x + 5, y + 16, 26, 35, ['#5a4a50', '#8d7a80', '#c4b0b0']); for (let j = 0; j < 4; j++) R(g, x + 6 + (j & 1) * 5, y + 20 + j * 8, 4, 1, '#5a4a50'); R(g, x + 9, y + 27, 18, 24, '#1c0c14'); caja(g, x + 2, y + 13, 32, 4, P.mad); caja(g, x + 13, y + 5, 9, 7, P.ama); R(g, x + 15, y + 7, 5, 3, '#5a4096'); }
    else if (q === 't') { R(g, x + 9, y + 8, 2, 30, '#c4cede'); R(g, x + 9, y + 8, 12, 2, '#e8f0fa'); R(g, x + 18, y + 10, 7, 2, '#8d9cb4'); caja(g, x + 6, y + 42, 26, 8, ['#8ab4c8', '#e8f8ff', '#ffffff']); R(g, x + 8, y + 43, 22, 2, '#4fd8e8'); }
    else if (q === '.') { caja(g, x + 8, y + 10, 14, 11, P.ama); R(g, x + 10, y + 12, 10, 7, ['#3a1c50', '#8c1c2c', '#1c5040', '#c86a3a'][k % 4]); R(g, x + 12, y + 15, 3, 4, '#fff'); R(g, x + 16, y + 14, 3, 5, '#d8d0f0'); caja(g, x + 5, y + 37, 15, 13, P.mad); R(g, x + 7, y + 43, 11, 1, '#4a2618'); R(g, x + 11, y + 40, 3, 1, '#ffc93a'); R(g, x + 11, y + 46, 3, 1, '#ffc93a'); }
    else if (q === 'R') { caja(g, x + 4, y + 12, 20, 40, P.mad); R(g, x + 7, y + 15, 14, 14, '#ffc93a'); R(g, x + 13, y + 15, 2, 14, '#7a4428'); R(g, x + 7, y + 21, 14, 2, '#7a4428'); R(g, x + 19, y + 34, 2, 3, '#ffe88a'); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { caja(g, x + 48 + i * 8, y + 8 + j * 8, 6, 6, P.cre); R(g, x + 50 + i * 8, y + 10 + j * 8, 2, 3, i === j ? '#d62a50' : '#ffc93a'); } }
  }
  // tres ambientes: a oscuras, iluminado y muy iluminado
  const AMB = [0, 1, 2].map(n => { const m = mk(RW, RH), g = m.getContext('2d'); for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) { const d = Math.hypot((i - 37) * 0.8, j - 8) / 42 / [0.45, 1.05, 1.6][n], v = Math.floor(d * 4 + by(i & 3, j & 3) - 0.5); if (v >= 1) R(g, i, j, 1, 1, `rgba(12,6,36,${Math.min(n ? 0.55 : 0.68, v * [0.24, 0.14, 0.1][n])})`); else R(g, i, j, 1, 1, ['rgba(70,60,150,.25)', 'rgba(255,210,130,.14)', 'rgba(255,230,150,.26)'][n]); } return m; });

  // ---- medidas ----
  V.mide = () => {
    const d = window.devicePixelRatio || 1; esc = Math.max(1, Math.floor(Math.min(innerWidth * d / 404, innerHeight * d / 246))); W = Math.ceil(innerWidth * d / esc); H = Math.ceil(innerHeight * d / esc); const u = V.u = esc / d, pan = Math.min(W - ANCHO - 8, 190);
    ox = Math.max(0, Math.floor((W - ANCHO - 8 - pan) / 2)); oy = Math.max(0, Math.floor((H - 246) / 2)); cv.width = W; cv.height = H; cv.style.width = W * u + 'px'; cv.style.height = H * u + 'px'; clave = '';
    const s = document.documentElement.style; s.setProperty('--u', u + 'px'); s.setProperty('--px', (ox + ANCHO) * u + 'px'); s.setProperty('--pw', pan * u + 'px');
  };
  V.init = el => { cv = el; c = cv.getContext('2d'); V.mide(); addEventListener('resize', V.mide); };
  V.cuartoEn = (x, y) => { const a = x / V.u - ox, b = y / V.u - oy; for (let k = 0; k < 9; k++) if (a >= rx(k) - 2 && a < rx(k) + RW + 2 && b >= ry(k) - 2 && b < ry(k) + RH + 2) return k; return -1; };
  V.centro = k => [(rx(k) + RW / 2 + ox) * V.u, (ry(k) + RH / 2 + oy) * V.u];

  // ---- partículas: corazones, monedas, humo ----
  let part = []; V.suelta = (k, tipo, n, txt) => { for (let i = 0; i < n; i++) part.push({ x: rx(k) + 50 + (Math.random() - 0.5) * 26, y: ry(k) + 26, vx: (Math.random() - 0.5) * 22, vy: -22 - Math.random() * 22, l: 1.1 + Math.random() * 0.4, tipo, txt: i ? '' : txt }); };
  const cara = (k, x, y) => c.drawImage(S[k], Math.round(x), Math.round(y));

  // V.llego[k]: cuándo cayó alguien en el cuarto; V.huyo[k]: cuándo se fue enojado
  V.llego = {}; V.huyo = {}; const HUYE = 1.5;
  function huesped(k, tipo, t, estado) {
    const x = rx(k), y = ry(k), s = S[tipo], f = k * 2.9 + 1, q = (V.t - (V.llego[k] == null ? -9 : V.llego[k])) / 0.5, h = V.huyo[k] == null ? -1 : V.t - V.huyo[k]; let dy = 0, dx = 0, e = 1, modo = '';
    if (q >= 0 && q < 1) { if (q < 0.4) dy = -Math.round((1 - q / 0.4) * 20); else e = 1 - Math.round(Z((q - 0.4) / 0.6 * 6.28) * 4) / 16; }
    if (h >= 0) { modo = 'mal'; if (h < 0.7) dx = Z(h * 60) > 0 ? 1 : -1; else { dx = -Math.round((h - 0.7) * 110); dy = -Math.round(Math.abs(Z(h * 18)) * 3); } } else if (estado === 'bien') { modo = 'feliz'; dy -= Math.round(Math.abs(Z(t * 6 + f)) * 4); }
    const gx = x + Math.min(RW - s.width, 50 - (s.width >> 1)) + dx, gy = y + 52 - s.height; c.save(); c.beginPath(); c.rect(x, y, RW, RH); c.clip();
    c.globalAlpha = 0.35; const so = Math.round(dy / 3); R(c, gx + 4 - so / 2, y + 50, s.width - 8 + so, 3, '#0c0818'); c.globalAlpha = 1; const huye = h >= 0.7;
    if (tipo === 'momia') { G.Anima.pinta(c, tipo, gx - 2, y + 25 + dy, t + f, modo, e); caja(c, x + 27, y + 43, 46, 6, P.azu); if (!huye) { const r = Math.round(Z(t * 1.6 + f) * 0.8); R(c, x + 50, y + 35 - r, 23, 9 + r, '#5b97d2'); R(c, x + 50, y + 35 - r, 23, 1, '#9cd0f4'); for (let z = 0; z < 3; z++) R(c, x + 53 + z * 7, y + 38 + (z & 1) * 2, 2, 2, '#fff'); } }
    else if (tipo === 'sirena') {
      const gol = ((t + f) % 5) < 0.5 ? Math.round(Z(t * 25) * 3) : Math.round(Z(t * 2 + 1)); if (!huye) c.drawImage(cola, x + 55, y + 15 + gol); G.Anima.pinta(c, tipo, x + 28 + dx, y + 13 + dy, t + f, modo, e); R(c, x + 25, y + 34, 48, 16, '#150d24'); R(c, x + 26, y + 35, 46, 13, '#f1f4ff'); R(c, x + 26, y + 44, 46, 4, '#b4bce0');
      for (let z = 0; z < 42; z++) { const o = Z(z * 0.5 + t * 3) > 0 ? 1 : 0; R(c, x + 28 + z, y + 33 - o, 1, 3, '#4fd8e8'); R1(c, x + 28 + z, y + 33 - o, '#d4fcff'); } if (Math.abs(gol) > 1) for (let z = 0; z < 5; z++) R(c, x + 54 + z * 4, y + 27 - ((t * 60 + z * 7) % 12), 1, 2, '#8ae8f8');
      for (let z = 0; z < 3; z++) { const o = (t * 0.5 + z / 3) % 1; c.globalAlpha = 1 - o; c.strokeStyle = '#d4fcff'; c.lineWidth = 1; c.strokeRect(Math.round(x + 30 + z * 16 + Z(t * 2 + z) * 2) + 0.5, Math.round(y + 31 - o * 20) + 0.5, 2, 2); c.globalAlpha = 1; } R(c, x + 30, y + 50, 4, 2, '#ffc93a'); R(c, x + 64, y + 50, 4, 2, '#ffc93a');
    } else G.Anima.pinta(c, tipo, gx, gy + dy, t + f, modo, e);
    if (h >= 0 && h < 0.9) for (let z = 0; z < 4; z++) { const o = (h * 2 + z / 4) % 1; c.globalAlpha = 1 - o; R(c, gx + s.width / 2 + (z & 1 ? 9 : -12) + (z & 1 ? o * 6 : -o * 6), Math.max(y + 2, gy - 1 - o * 8), 3, 3, '#ffd0d8'); c.globalAlpha = 1; }
    if (q >= 0.4 && q < 1) for (const d of [-1, 1]) for (let z = 0; z < 2; z++) R(c, x + 50 + d * (s.width / 2 + (q - 0.4) * 14 + z * 4), y + 49 - z * 2 - (q - 0.4) * 5, 3 - z, 3 - z, '#c9bce0');
    c.restore(); return x + Math.min(RW - s.width, 50 - (s.width >> 1)) + s.width / 2;
  }
  // lo que cada huésped manda a sus vecinos, para que se vea sin leer
  function efectos(k, tipo, t) {
    const x = rx(k), y = ry(k), al = (q, a) => { c.globalAlpha = Math.max(0, a); q(); c.globalAlpha = 1; };
    const abierto = j => j >= 0 && G.run && G.run.nv.r[j] !== '#' && G.run.nv.r[j] !== 'R', [, iz, de, ar, ab] = G.PEG[k];
    if (tipo === 'lobo') for (const [j, s] of [[iz, -1], [de, 1]]) { if (abierto(j)) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; al(() => { const h = 5 + Math.round(q * 9), xx = s < 0 ? x + 4 - q * 18 : x + RW - 4 + q * 18; R(c, xx, y + 26 - h / 2, 1, h, '#ff6f86'); R(c, xx - s, y + 25 - h / 2, 1, 1, '#ff6f86'); R(c, xx - s, y + 25 + h / 2, 1, 1, '#ff6f86'); }, 1 - q); } }
    if (tipo === 'planta') for (const [j, s] of [[ar, -1], [ab, 1]]) { if (abierto(j)) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; al(() => { const w = 5 + Math.round(q * 9), yy = s < 0 ? y + 3 - q * 12 : y + RH - 3 + q * 12; R(c, x + 50 - w / 2, yy, w, 1, '#ff6f86'); }, 1 - q); } }
    if (tipo === 'sirena' && abierto(ab)) for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; al(() => R(c, x + 30 + i * 11, y + RH + q * 34, 1, 3, '#5fd0f4'), 1 - q * 0.7); }
    if (tipo === 'dragon' && abierto(ar)) for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1; al(() => R(c, x + 30 + i * 9 + Z(t * 3 + i) * 2, y - q * 22, 2, 3, i & 1 ? '#ff9a3c' : '#ffd45a'), 0.9 - q); }
    if (tipo === 'yeti') for (const [j, s] of [[iz, -1], [de, 1]]) { if (abierto(j)) for (let i = 0; i < 4; i++) { const q = (t * 0.4 + i / 4) % 1; al(() => { const xx = (s < 0 ? x : x + RW) + s * q * 26, yy = y + 14 + i * 9 + Z(t * 2 + i) * 2; R(c, xx - 1, yy, 3, 1, '#d4f4ff'); R(c, xx, yy - 1, 1, 3, '#d4f4ff'); }, 1 - q); } }
    if (tipo === 'fantasma') for (const [j, s] of [[iz, -1], [de, 1]]) { if (abierto(j)) for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1; al(() => R(c, (s < 0 ? x : x + RW) + s * q * 24, y + 12 + i * 8, 2, 2, '#fff2a0'), 0.9 - q); } }
    if (tipo === 'vampiro') for (const [j, s] of [[iz, -1], [de, 1]]) { if (abierto(j)) for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; al(() => { const w = 4 + Math.round(q * 7); R(c, (s < 0 ? x - w : x + RW) + s * q * 16, y + 14 + i * 12, w, w - 1, '#1a1038'); }, 0.75 * (1 - q)); } }
  }
  function objeto(k, o, t) {
    const x = rx(k), y = ry(k);
    if (o === 'alfombra') { R(c, x + 3, y + 47, 68, 6, '#150d24'); R(c, x + 4, y + 48, 66, 4, '#d62a50'); for (let i = 0; i < 64; i += 6) R(c, x + 6 + i, y + 49, 3, 2, '#ffc93a'); }
    else if (o === 'cortina') { R(c, x + 1, y + 3, 40, 2, '#ffc93a'); R(c, x + 3, y + 5, 36, 30, '#2a3098'); for (let i = 0; i < 36; i += 4) { R(c, x + 3 + i, y + 5, 2, 30, '#5b6ae0'); R(c, x + 3 + i, y + 5, 1, 30, '#98a8ff'); } R(c, x + 3, y + 33, 36, 2, '#ffc93a'); }
    else if (o === 'fogata') { fuego(x + 17, y + 51, 12, t, 0.75); R(c, x + 15, y + 50, 16, 3, '#4a2618'); R(c, x + 15, y + 50, 16, 1, '#a8683c'); }
    else if (o === 'tubo') { caja(c, x + 22, y + 1, 5, 14, P.agu); caja(c, x + 20, y + 13, 9, 4, P.agu); for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; R(c, x + 23 + (i & 1), y + 18 + q * 30, 2, 3, '#5fd0f4'); } }
    else if (o === 'farol') { const d = Math.round(Z(t * 1.6) * 1.2); R(c, x + 16, y, 1, 9, '#150d24'); caja(c, x + 12 + d, y + 9, 9, 13, P.ama); R(c, x + 14 + d, y + 11, 5, 9, '#fff6c0'); R(c, x + 15 + d, y + 12, 3, 6, '#ffffff'); }
  }
  function fuego(x, y, n, t, k) { for (let i = 0; i < n; i++) { const h = Math.max(2, Math.round((8 + 5 * Z(t * 7 + i * 1.3) + 3 * Z(t * 11 + i * 2.1) + (n / 2 - Math.abs(i - n / 2)) * 0.9) * k)); R(c, x + i, y - h, 1, h, '#e0422f'); R(c, x + i, y - h * 0.65, 1, Math.ceil(h * 0.65), '#ff9a3c'); R(c, x + i, y - h * 0.3, 1, Math.ceil(h * 0.3), '#fff2a0'); } }
  const lampara = (k, on) => { const x = rx(k) + 40, y = ry(k); R(c, x, y, 1, 3, '#150d24'); R(c, x - 4, y + 3, 9, 1, '#150d24'); R(c, x - 3, y + 4, 7, 3, on ? '#ffc93a' : '#5a4c70'); if (on) R(c, x - 2, y + 6, 5, 2, '#fff8d0'); };
  // fila de iconos con lo que se siente en el cuarto
  function sentir(k, F) {
    const lista = []; const mete = (ic, n) => { for (let i = 0; i < Math.min(3, n); i++) lista.push([ic, i]); };
    mete('ruido', F[k]); mete('calor', F[9 + k]); mete('frio', -F[9 + k]); mete('agua', F[18 + k]); mete('luz', F[27 + k]); if (!lista.length) return;
    let w = 0; const pos = lista.map(([ic, i]) => { const p = i ? w - 4 : w; w = p + 11; return p; }), x = rx(k) + RW - w - 1, y = ry(k) + 1; c.globalAlpha = 0.72; R(c, x - 1, y - 1, w + 2, 12, '#150d24'); c.globalAlpha = 1; lista.forEach(([ic], i) => c.drawImage(icono(ic), x + pos[i], y - 0));
  }
  function numero(s, x, y, f, e) { const w = TW(s, e || 1); R(c, x - w / 2 - 2, y - 2, w + 4, 5 * (e || 1) + 4, '#150d24'); T(c, s, Math.round(x - w / 2), y, f, e || 1); }

  function mascota(t) {
    const [m] = ad('mascota'), x = 78, y = 28;
    if (m === 'gato') { R(c, x, y - 7, 11, 7, '#1a1228'); R(c, x + 8, y - 12, 7, 7, '#1a1228'); R(c, x + 8, y - 14, 2, 2, '#1a1228'); R(c, x + 13, y - 14, 2, 2, '#1a1228'); const g = Z(t * 0.9) > 0.96 ? '#1a1228' : '#ffe14a'; R(c, x + 10, y - 10, 1, 2, g); R(c, x + 13, y - 10, 1, 2, g); const s = Math.round(Z(t * 2) * 2); R(c, x - 2, y - 9 + s, 2, 8 - s, '#1a1228'); R(c, x - 4 + s, y - 11 + s, 3, 2, '#1a1228'); }
    else if (m === 'buho') { R(c, x, y - 13, 11, 13, '#5a3020'); R(c, x + 2, y - 7, 7, 6, '#dcc490'); R(c, x, y - 15, 2, 2, '#5a3020'); R(c, x + 9, y - 15, 2, 2, '#5a3020'); const b = Z(t * 1.3) > 0.95; for (const q of [1, 6]) { R(c, x + q, y - 12, 4, 4, b ? '#8d5434' : '#ffc93a'); if (!b) R(c, x + q + 1, y - 11, 2, 2, '#150d24'); } R(c, x + 5, y - 8, 1, 2, '#ff9a3c'); }
    else if (m === 'murci') for (let i = 0; i < 5; i++) { const bx = 120 + Z(t * 0.6 + i * 1.9) * 100, yy = 12 + Z(t * 1.1 + i * 2.4) * 9, a = Z(t * 14 + i) > 0 ? -2 : 1; R(c, bx - 1, yy, 3, 3, '#2a1a44'); R(c, bx - 6, yy + a, 5, 2, '#3c2860'); R(c, bx + 2, yy + a, 5, 2, '#3c2860'); }
    else if (m === 'gargola') { R(c, x, y - 11, 12, 11, '#6a6078'); R(c, x, y - 11, 12, 1, '#a8a0b8'); R(c, x + 3, y - 19, 9, 9, '#8d829c'); R(c, x + 2, y - 22, 2, 4, '#8d829c'); R(c, x + 11, y - 22, 2, 4, '#8d829c'); R(c, x - 6, y - 16, 6, 9, '#565068'); R(c, x + 12, y - 16, 5, 9, '#565068'); R(c, x + 5, y - 16, 2, 2, '#ff4a4a'); R(c, x + 9, y - 16, 2, 2, '#ff4a4a'); }
    else if (m === 'calavera') { const X = 60, Y = 30, luz = 0.5 + 0.5 * Z(t * 2); R(c, X, Y - 24, 28, 18, '#150d24'); R(c, X + 1, Y - 23, 26, 16, '#f4f0e0'); R(c, X + 3, Y - 26, 22, 4, '#f4f0e0'); R(c, X + 20, Y - 22, 6, 15, '#c8bca8'); R(c, X + 6, Y - 8, 16, 7, '#f4f0e0'); for (const q of [5, 16]) { R(c, X + q, Y - 19, 7, 8, '#1a1028'); R(c, X + q + 2, Y - 16, 3, 3, luz > 0.4 ? '#8dff7a' : '#3fae54'); } R(c, X + 13, Y - 11, 2, 3, '#1a1028'); for (let i = 0; i < 4; i++) R(c, X + 8 + i * 4, Y - 4, 1, 3, '#1a1028'); }
  }

  // ---- cuadro completo ----
  // e: { r, g[9], o[9], evento, F, info(k) → {estado, deseos, culpa, pago}, tinte[9], sel }
  V.pinta = (t, dt, e) => {
    V.t = t; const [a, b, d, j] = ['techo', 'fachada', 'cielo', 'jardin'].map(k => ad(k)[0]), k0 = [W, H, e.r, e.evento, a, b, d, j].join(); if (k0 !== clave) { clave = k0; pinta(e.r, e.evento); }
    c.imageSmoothingEnabled = false; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fondo, 0, 0); c.translate(ox, oy);
    for (let i = 0; i < 5; i++) { const q = (t * 0.25 + i / 5) % 1, r = 2 + Math.round(q * 4); c.globalAlpha = 0.5 * (1 - q); R(c, 212 + q * 16 + Z(t + i) * 2 - r / 2, 3 - q * 14, r, r, '#c9bce0'); c.globalAlpha = 1; }
    mascota(t); const F = e.F;
    for (let k = 0; k < 9; k++) {
      const q = e.r[k], x = rx(k), y = ry(k); if (q === '#') continue; const luz = q === 'R' ? 1 : Math.max(0, Math.min(2, F[27 + k]));
      if (q === 't') for (let i = 0; i < 4; i++) { const z = (t * 1.2 + i / 4) % 1; R(c, x + 18 + i * 2, y + 13 + z * 27, 1, 2, '#c8f8ff'); }
      if (e.o[k] === 'cortina' || e.o[k] === 'alfombra') objeto(k, e.o[k], t); c.drawImage(AMB[luz], x, y); if (q === 'c') fuego(x + 10, y + 50, 16, t, 1); else lampara(k, luz > 0);
      if (e.evento === 'tormenta' && k < 3) for (let i = 0; i < 3; i++) { const z = (t * 0.8 + i / 3) % 1; R(c, x + 12 + i * 22, y + z * 48, 1, 3, '#5fd0f4'); }
      if (e.evento === 'helada') { for (let i = 0; i < RW; i += 5) R(c, x + i, y, 2, 2 + (i * 7) % 5, '#d4f4ff'); }
      if (e.o[k] && e.o[k] !== 'cortina' && e.o[k] !== 'alfombra') objeto(k, e.o[k], t);
      if (q === 'R') { G.Anima.pinta(c, 'bruja', x + 31, y + 12, t); R(c, x + 27, y + 37, 42, 16, '#150d24'); R(c, x + 28, y + 38, 40, 14, '#7a4428'); R(c, x + 26, y + 35, 44, 4, '#150d24'); R(c, x + 27, y + 36, 42, 2, '#c98a54'); for (let i = 0; i < 4; i++) R(c, x + 31 + i * 9, y + 42, 6, 7, '#925836'); R(c, x + 61, y + 32, 5, 3, '#ffc93a'); R1(c, x + 63, y + 31, '#fff2a0'); }
    }
    for (let k = 0; k < 9; k++) if (e.g[k] && !(e.fuera && e.fuera[k])) efectos(k, e.g[k], t);
    for (let k = 0; k < 9; k++) if (e.g[k] && !(e.fuera && e.fuera[k] && !(V.t - V.huyo[k] < HUYE))) {
      const n = e.info ? e.info(k) : { estado: '' }, cx = huesped(k, e.g[k], t, n.estado), x = rx(k), y = ry(k);
      if (n.fijo) { R(c, x + 1, y + 1, 9, 10, '#150d24'); R(c, x + 3, y + 2, 5, 4, '#c8c0d4'); R(c, x + 4, y + 3, 3, 3, '#150d24'); R(c, x + 2, y + 5, 7, 5, '#ffc93a'); }
      if (n.culpa) { const by_ = y + 12 + Math.round(Z(t * 5)); R(c, x + 24, by_, 15, 15, '#150d24'); R(c, x + 25, by_ + 1, 13, 13, '#ffffff'); R(c, x + 38, by_ + 9, 3, 2, '#ffffff'); c.drawImage(icono(n.culpa), x + 26, by_ + 2); }
      if (n.deseos) n.deseos.forEach(([ic, ok], i) => c.drawImage(icono(ic, !ok), x + 1 + i * 11, y + RH - 11)); if (n.pareja && Math.floor(t * 2) % 2) c.drawImage(icono('corazon'), Math.round(cx) - 5, y + 11 + (e.g[k] === 'yeti' ? -8 : 0));
    }
    for (let k = 0; k < 9; k++) if (e.r[k] !== '#' && e.r[k] !== 'R' && F && !e.limpio) sentir(k, F);
    if (e.tinte) for (let k = 0; k < 9; k++) if (e.tinte[k]) { const q = e.tinte[k], x = rx(k), y = ry(k), en = e.sobre === k; c.globalAlpha = en ? 0.38 : 0.2; R(c, x, y, RW, RH, q.f); c.globalAlpha = 1; c.strokeStyle = q.f; c.lineWidth = en ? 2 : 1; c.setLineDash(en ? [] : [4, 3]); c.lineDashOffset = -t * 8; c.strokeRect(x + 1.5, y + 1.5, RW - 3, RH - 3); c.setLineDash([]); if (q.txt) numero(q.txt, x + RW / 2, y + 22, q.f, 2); if (q.ic) c.drawImage(icono(q.ic), x + RW / 2 - 5, y + 36); }
    if (e.evento === 'tormenta') { c.globalAlpha = 0.45; for (let i = 0; i < 90; i++) { const x = ((i * 53 + t * 60) % (W + 20)) - ox - 10, y = ((i * 37 + t * 260) % H) - oy; if (x < HX - 6 || x > HX + 236 || y < 20) R(c, x, y, 1, 5, '#8ab4f0'); } c.globalAlpha = 1; if (t % 9 < 0.12) { c.globalAlpha = 0.3; R(c, -ox, -oy, W, SUELO + oy, '#e8f0ff'); c.globalAlpha = 1; } }
    if (e.evento === 'helada' || ad('jardin')[0] === 'nieve') for (let i = 0; i < 60; i++) { const x = ((i * 53 + Z(t + i) * 8 + t * 8) % (W + 10)) - ox - 5, y = ((i * 37 + t * (14 + i % 5 * 4)) % H) - oy; if (x < HX - 6 || x > HX + 236) R(c, x, y, 1 + (i % 4 === 0), 1 + (i % 4 === 0), '#ffffff'); }
    part = part.filter(p => (p.l -= dt) > 0); for (const p of part) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; c.globalAlpha = Math.min(1, p.l * 2); if (p.txt) numero(p.txt, p.x, p.y - 8, '#ffe26a', 1); c.drawImage(icono(p.tipo), Math.round(p.x - 5), Math.round(p.y)); c.globalAlpha = 1; }
    if (e.espera) { const s = S[e.espera], x = 272; cara(e.espera, x, 232 - s.height + Math.round(Z(t * 2))); R(c, x + s.width + 2, 219, 12, 12, '#150d24'); R(c, x + s.width + 3, 220, 10, 10, '#bd6a3a'); R(c, x + s.width + 3, 220, 10, 2, '#ee9a5a'); R(c, x + s.width + 6, 217, 4, 2, '#7a3c1c'); }
  };
})();
