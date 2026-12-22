// Reglas de Hotel Embrujado. No dibuja nada: dice cómo se siente cada huésped en cada acomodo.
(function () {
  const G = (typeof window !== 'undefined' ? window : globalThis).G = (typeof window !== 'undefined' ? window : globalThis).G || {};
  // Cuartos 0..8 (tres por piso, de arriba abajo). El 6 es la recepción.
  // Cuarto: '.' normal, 'v' ventana, 'c' chimenea, 't' baño, '#' cerrado, 'R' recepción.
  // Cada huésped: lo que quiere (paga más), lo que no soporta (se enoja) y lo que provoca (en su cuarto `yo`, a los lados, arriba, abajo).
  const R = 0, C = 1, A = 2, L = 3; // ruido, calor, agua, luz
  const H = G.HUESPEDES = {
    vampiro: { name: 'Vampiro', quiere: ['bajo', 'frio'], odia: ['luz', 'lobo'], da: 'Oscurece los cuartos de los lados', lados: [L, -1] },
    lobo: { name: 'Hombre lobo', quiere: ['luz', 'compania'], odia: ['agua', 'vampiro'], da: 'Aúlla: ruido a los lados', lados: [R, 1] },
    momia: { name: 'Momia', quiere: ['calor', 'oscuro'], odia: ['ruido', 'agua'], da: 'No molesta a nadie' },
    sirena: { name: 'Sirena', quiere: ['tina', 'silencio'], odia: ['calor'], da: 'Moja su cuarto y el de abajo', yo: [A, 1], abajo: [A, 1] },
    fantasma: { name: 'Fantasma', quiere: ['ruido', 'solo'], odia: ['multitud'], da: 'Brilla: luz a los lados', lados: [L, 1] },
    dragon: { name: 'Dragón', quiere: ['horno', 'alto'], odia: ['agua'], da: 'Calienta su cuarto y el de arriba', yo: [C, 1], arriba: [C, 1] },
    yeti: { name: 'Yeti', quiere: ['alto', 'silencio'], odia: ['calor'], da: 'Enfría su cuarto y los de los lados', yo: [C, -1], lados: [C, -1] },
    planta: { name: 'Planta carnívora', quiere: ['agua', 'luz'], odia: ['frio'], da: 'Mastica: ruido arriba y abajo', arriba: [R, 1], abajo: [R, 1] },
    inspector: { name: 'Inspector', quiere: [], odia: ['ruido', 'agua', 'fantasma'], da: 'Es humano: que no sospeche nada' },
  };
  const ids = G.IDS = Object.keys(H), INS = ids.indexOf('inspector');
  G.OBJETOS = {
    alfombra: { name: 'Alfombra', da: 'Quita 1 de ruido', f: [R, -1] }, cortina: { name: 'Cortina', da: 'Quita 1 de luz', f: [L, -1] }, fogata: { name: 'Fogata', da: 'Da 1 de calor', f: [C, 1] },
    tubo: { name: 'Tubería', da: 'Da 1 de agua', f: [A, 1] }, farol: { name: 'Farol', da: 'Da 1 de luz', f: [L, 1] },
  };
  const obj = G.OBJ = Object.keys(G.OBJETOS), OF = obj.map(k => G.OBJETOS[k].f);
  G.TXT = { // [lo que quiere, lo que no soporta]
    luz: ['Luz', 'La luz'], oscuro: ['Oscuridad', ''], silencio: ['Silencio', ''], ruido: ['Ruido', 'El ruido'], tina: ['Mucha agua (2)', ''], agua: ['Agua', 'Mojarse'], calor: ['Calor', 'El calor'], horno: ['Mucho calor (2)', ''], frio: ['Frío', 'El frío'],
    alto: ['Piso de arriba', ''], bajo: ['Piso de abajo', ''], compania: ['2 vecinos o más', ''], solo: ['1 vecino o ninguno', ''], multitud: ['', '3 vecinos o más'], lobo: ['', 'Al hombre lobo de vecino'], vampiro: ['', 'Al vampiro de vecino'], fantasma: ['', 'Un fantasma de vecino'],
  };
  G.EVENTOS = {
    luna: { name: 'Luna llena', da: 'Las ventanas dan 2 de luz y los lobos pagan doble' }, tormenta: { name: 'Tormenta', da: 'Hay goteras: 1 de agua en todo el piso de arriba' },
    helada: { name: 'Helada', da: 'Todos los cuartos pierden 1 de calor' }, inspector: { name: 'Inspector humano', da: 'Duerme en un cuarto y no se mueve. Que no oiga ruido, no se moje ni vea fantasmas' },
  };
  // Parejas secretas: vecinos que se llevan tan bien que cada uno paga $150 más
  G.PAREJAS = [['vampiro', 'sirena', 'Le canta hasta que amanece'], ['dragon', 'fantasma', 'Cuentan historias junto al fuego'], ['momia', 'yeti', 'Él le teje bufandas de venda'], ['lobo', 'planta', 'La saca a pasear en su maceta'], ['vampiro', 'momia', 'Se conocen desde hace 900 años'], ['sirena', 'yeti', 'Hacen raspados de mar']];
  const n = ids.length, PAR = new Int8Array(n * n).fill(-1); G.PAREJAS.forEach((p, i) => { const a = ids.indexOf(p[0]), b = ids.indexOf(p[1]); PAR[a * n + b] = PAR[b * n + a] = i; });
  const EM = ids.map(k => { const h = H[k], o = []; for (const [w, d] of [['yo', 0], ['lados', 1], ['lados', 2], ['arriba', 3], ['abajo', 4]]) if (h[w]) o.push(d, h[w][0], h[w][1]); return o; });
  const COD = { luz: 1, oscuro: 2, silencio: 3, ruido: 4, tina: 5, agua: 6, calor: 7, horno: 8, frio: 9, alto: 10, bajo: 11, compania: 12, solo: 13, multitud: 14, lobo: 15, vampiro: 16, fantasma: 17 };
  const VE = { 15: ids.indexOf('lobo'), 16: ids.indexOf('vampiro'), 17: ids.indexOf('fantasma') }, YETI = ids.indexOf('yeti'), LOBO = ids.indexOf('lobo');
  const QU = ids.map(k => H[k].quiere.map(w => COD[w])), OD = ids.map(k => H[k].odia.map(w => COD[w]));
  const PEG = []; for (let i = 0; i < 9; i++) PEG.push([i, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i < 6 ? i + 3 : -1]); // yo, izq, der, arriba, abajo
  G.PEG = PEG;
  const F = G.F = new Int8Array(36), pay = new Int16Array(9), mad = new Uint8Array(9), wish = new Uint8Array(9), par = new Int8Array(9);
  function cumple(c, i, g, q, veces) {
    switch (c) {
      case 1: return F[27 + i] >= 1; case 2: return F[27 + i] <= 0; case 3: return F[i] <= 0; case 4: return F[i] >= 1; case 5: return F[18 + i] >= 2; case 6: return F[18 + i] >= 1;
      case 7: return F[9 + i] >= (veces && q === YETI ? 0 : 1); case 8: return F[9 + i] >= 2; case 9: return F[9 + i] <= -1; case 10: return i < 3; case 11: return i > 5; case 12: case 13: case 14: { let v = 0; for (let d = 1; d < 5; d++) { const j = PEG[i][d]; if (j >= 0 && g[j] >= 0) v++; } return c === 12 ? v >= 2 : c === 13 ? v <= 1 : v >= 3; }
      default: { const t = VE[c]; for (let d = 1; d < 5; d++) { const j = PEG[i][d]; if (j >= 0 && g[j] === t) return true; } return false; }
    }
  }
  // g: huésped (número) por cuarto o -1; o: objeto por cuarto o -1. Devuelve el pago; los detalles quedan en G.det
  const det = G.det = { pay, mad, wish, par, enojos: 0, F };
  G.evalua = (nv, g, o) => {
    F.fill(0); const e = nv.e, r = nv.r; let tot = 0, en = 0;
    for (let i = 0; i < 9; i++) {
      const k = r[i]; if (k === 'v') F[27 + i] += e === 'luna' ? 2 : 1; else if (k === 'c') F[9 + i]++; else if (k === 't') F[18 + i]++;
      if (e === 'tormenta' && i < 3) F[18 + i]++; else if (e === 'helada') F[9 + i]--;
      if (o[i] >= 0) { const f = OF[o[i]]; F[f[0] * 9 + i] += f[1]; }
      if (g[i] >= 0) { const m = EM[g[i]]; for (let q = 0; q < m.length; q += 3) { const j = PEG[i][m[q]]; if (j >= 0) F[m[q + 1] * 9 + j] += m[q + 2]; } }
    }
    for (let i = 0; i < 9; i++) {
      pay[i] = mad[i] = wish[i] = 0; par[i] = -1; const q = g[i]; if (q < 0) continue;
      const od = OD[q]; for (let k = 0; k < od.length; k++) if (cumple(od[k], i, g, q, true)) mad[i] |= 1 << k; if (mad[i]) { en++; continue; }
      if (q === INS) continue; const w = QU[q]; let p = 100; for (let k = 0; k < 2; k++) if (cumple(w[k], i, g, q, false)) { p += 100; wish[i] |= 1 << k; }
      if (e === 'luna' && q === LOBO) p *= 2; pay[i] = p;
    }
    for (let i = 0; i < 9; i++) if (g[i] >= 0 && !mad[i]) { for (let d = 1; d < 5; d++) { const j = PEG[i][d]; if (j >= 0 && g[j] >= 0 && !mad[j]) { const x = PAR[g[i] * n + g[j]]; if (x >= 0) { pay[i] += 150; par[i] = x; break; } } } tot += pay[i]; }
    det.enojos = en; return tot;
  };
  // 'cuartos|huéspedes|objetos|fijos|evento|★★|★★★|solución de huéspedes|solución de objetos'
  G.lee = s => { const p = s.split('|'), num = x => [...x].map(c => (c === '-' ? -1 : +c)); return { r: p[0], g: num(p[1]), o: num(p[2]), f: num(p[3] || '---------'), e: p[4] || '', t2: +p[5], t3: +p[6], sg: num(p[7] || ''), so: num(p[8] || '') }; };
  if (typeof module !== 'undefined') module.exports = G;
})();
