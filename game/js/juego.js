// Partida, noches y movimientos. Avisa con eventos; no dibuja.
(function () {
  const G = window.G, KEY = 'hotel_save_v1', subs = {}; G.on = (n, f) => (subs[n] = subs[n] || []).push(f); G.emit = (n, d) => { for (const f of subs[n] || []) f(d); };
  G.hoy = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const nueva = () => ({ hotel: 1, lastSeen: 0, games: 0, rooms: 0, dinero: 0, ganado: 0, noches: {}, diario: { dia: 0, pago: 0, est: 0 }, retos: 0, sinfin: 0, parejas: [], vistos: [], adorno: { techo: 'frambuesa', fachada: 'madera', cielo: 'morado', jardin: 'pasto', mascota: 'nada' }, comprados: [], music: 0.6, sfx: 0.8 });
  G.load = () => { const s = nueva(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) for (const k in s) if (o[k] !== undefined) s[k] = s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) ? Object.assign(s[k], o[k]) : o[k]; } catch (e) { console.warn('partida ilegible', e); } G.state = s; };
  G.save = () => { G.state.lastSeen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(G.state)); } catch (e) { console.warn(e); } };

  G.CAPS = [{ name: 'Se abre el hotel', pide: 0 }, { name: 'Fuego y luna', pide: 14 }, { name: 'Ola de frío', pide: 32 }, { name: 'Casa llena', pide: 52 }];
  G.estrellas = () => Object.values(G.state.noches).reduce((a, x) => a + x.e, 0);
  G.abiertaCap = c => G.estrellas() >= G.CAPS[c].pide; G.libre = n => G.abiertaCap(Math.floor(n / 10)) && (n === 0 || !!(G.state.noches[n - 1] && G.state.noches[n - 1].e));
  G.siguiente = () => { for (let n = 0; n < G.CAMPANA.length; n++) if (!(G.state.noches[n] && G.state.noches[n].e)) return G.libre(n) ? n : Math.max(0, peor()); return peor(); };
  const peor = () => { let m = 0, v = 9; for (let n = 0; n < G.CAMPANA.length; n++) { const e = G.state.noches[n] ? G.state.noches[n].e : 9; if (e < v) { v = e; m = n; } } return m; };
  const deDia = d => 40 + (Math.imul(d, 2654435761) >>> 8) % (G.SUELTAS.length - 40);

  // modo: 'campana' | 'diario' | 'sinfin'
  G.empieza = (modo, n, sigue) => {
    if (modo === 'diario') { const d = G.hoy(); if (G.state.diario.dia !== d) G.state.diario = { dia: d, pago: 0, est: 0 }; }
    const idx = modo === 'campana' ? n : modo === 'diario' ? deDia(G.hoy()) : Math.min(G.SUELTAS.length - 1, Math.floor(n * 5 + Math.random() * 10)), nv = G.lee((modo === 'campana' ? G.CAMPANA : G.SUELTAS)[idx]);
    const run = (G.run = { modo, n, nv, llaves: sigue ? sigue.llaves : 3, total: sigue ? sigue.total : 0, items: [], hist: [], pista: 0, fase: 'acomoda', nuevas: [] }); let id = 0;
    nv.f.forEach((q, i) => { if (q >= 0) run.items.push({ id: id++, t: 'g', k: G.IDS[q], c: i, fijo: true }); });
    nv.g.forEach(q => run.items.push({ id: id++, t: 'g', k: G.IDS[q], c: -1 })); nv.o.forEach(q => run.items.push({ id: id++, t: 'o', k: G.OBJ[q], c: -1 }));
    for (const it of run.items) if (it.t === 'g' && !G.state.vistos.includes(it.k)) G.state.vistos.push(it.k);
    evalua(run); G.jugado = true; G.emit('noche', run); return run;
  };
  const tabla = (run, t, nom) => { const a = Array(9).fill(nom ? null : -1), L = t === 'g' ? G.IDS : G.OBJ; for (const it of run.items) if (it.t === t && it.c >= 0) a[it.c] = nom ? it.k : L.indexOf(it.k); return a; };
  G.enCuarto = (run, t, c) => run.items.find(i => i.t === t && i.c === c); G.abierto = (run, c) => c >= 0 && run.nv.r[c] !== '#' && run.nv.r[c] !== 'R';
  // calcula y copia los detalles (el evaluador reutiliza sus arreglos)
  function foto(run) { const p = G.evalua(run.nv, tabla(run, 'g'), tabla(run, 'o')), d = G.det; return { total: p, enojos: d.enojos, F: d.F.slice(), pago: [...d.pay], mal: [...d.mad], des: [...d.wish], par: [...d.par] }; }
  function evalua(run) { run.ev = foto(run); run.g = tabla(run, 'g', 1); run.o = tabla(run, 'o', 1); run.faltan = run.items.filter(i => i.t === 'g' && i.c < 0); }
  G.culpa = (run, c, ev) => { const m = (ev || run.ev).mal[c], q = G.enCuarto(run, 'g', c); if (!m || !q) return ''; const od = G.HUESPEDES[q.k].odia; return od[od.findIndex((x, i) => m & (1 << i))]; };
  // ¿puede ir ahí? los que ya duermen no se mueven
  G.puede = (run, it, c) => { if (!G.abierto(run, c) || it.fijo) return false; const o = G.enCuarto(run, it.t, c); return !(o && o.fijo); };
  function coloca(run, it, c) { const de = it.c, otro = c >= 0 ? G.enCuarto(run, it.t, c) : null; if (otro && otro !== it) otro.c = de; it.c = c; }
  // qué pasaría si lo suelto ahí (sin moverlo de verdad)
  G.prueba = (run, it, c) => { const antes = run.items.map(i => i.c); coloca(run, it, c); const ev = foto(run); ev.culpa = it.t === 'g' ? G.culpa(run, c, ev) : ''; run.items.forEach((i, k) => (i.c = antes[k])); return ev; };
  G.mueve = (run, it, c, sinHist) => {
    if (run.fase !== 'acomoda' || it.fijo || it.c === c || (c >= 0 && !G.puede(run, it, c))) return false; if (!sinHist) run.hist.push(run.items.map(i => i.c));
    const antes = run.ev; coloca(run, it, c); evalua(run); G.emit(c < 0 ? 'quita' : 'pone', { it, c, antes, run }); return true;
  };
  function parejas(run) { for (let c = 0; c < 9; c++) { const p = run.ev.par[c]; if (p >= 0 && !G.state.parejas.includes(p)) { G.state.parejas.push(p); run.nuevas.push(p); G.state.dinero += 500; G.state.ganado += 500; G.emit('pareja', { p, c }); } } }
  G.deshace = run => { if (run.fase !== 'acomoda' || !run.hist.length) return false; const h = run.hist.pop(); run.items.forEach((i, k) => (i.c = h[k])); evalua(run); G.emit('deshace', run); return true; };
  G.limpia = run => { if (run.fase !== 'acomoda' || !run.items.some(i => !i.fijo && i.c >= 0)) return; run.hist.push(run.items.map(i => i.c)); for (const i of run.items) if (!i.fijo) i.c = -1; evalua(run); G.emit('deshace', run); };
  // pista: pone una pieza en su lugar del mejor acomodo; dos por noche, y con pista el máximo son dos estrellas
  G.PISTAS = 2;
  G.pista = run => {
    if (run.fase !== 'acomoda' || run.pista >= G.PISTAS) return null; const m = [['g', run.nv.sg, G.IDS], ['o', run.nv.so, G.OBJ]];
    for (const [t, sol, L] of m) for (let c = 0; c < 9; c++) { if (sol[c] < 0) continue; const k = L[sol[c]], ya = G.enCuarto(run, t, c); if (ya && ya.k === k) continue; const it = run.items.find(i => i.t === t && i.k === k && !i.fijo && !(i.c >= 0 && sol[i.c] >= 0 && L[sol[i.c]] === k)); if (it) { run.pista++; G.mueve(run, it, c); return it; } }
    return null;
  };
  G.nota = run => { const p = run.ev.total, n = run.nv; return run.ev.enojos || run.faltan.length ? 0 : p >= n.t3 && !run.pista ? 3 : p >= n.t2 ? 2 : 1; };
  G.abre = run => { if (run.fase !== 'acomoda' || run.faltan.length) return false; run.fase = 'abre'; run.t = 0; G.state.games++; G.emit('abre', run); return true; };
  // termina la noche y reparte lo ganado
  G.cierra = run => {
    run.nuevas = []; parejas(run); const e = G.nota(run), s = G.state, r = (run.res = { e, pago: run.ev.enojos ? 0 : run.ev.total, enojados: [], mejora: false, gana: 0 }); run.fase = 'fin';
    for (let c = 0; c < 9; c++) if (run.ev.mal[c]) r.enojados.push([run.g[c], G.culpa(run, c)]);
    if (run.modo === 'campana') { const a = s.noches[run.n] || { e: 0, p: 0 }; if (e) { r.gana = Math.max(0, r.pago - a.p); r.mejora = e > a.e; s.noches[run.n] = { e: Math.max(e, a.e), p: Math.max(r.pago, a.p) }; } s.rooms = G.estrellas(); }
    else if (run.modo === 'diario') { const a = s.diario; if (e) { if (!a.est) s.retos++; r.gana = Math.max(0, r.pago - a.pago); r.mejora = e > a.est; a.pago = Math.max(a.pago, r.pago); a.est = Math.max(a.est, e); } }
    else { r.pasa = e >= 2; if (r.pasa) { r.gana = Math.round(r.pago / 3 / 10) * 10; run.total++; if (e === 3) run.llaves = Math.min(3, run.llaves + 1); r.mejora = run.total > s.sinfin; s.sinfin = Math.max(s.sinfin, run.total); } else run.llaves--; r.acaba = run.llaves <= 0; }
    s.dinero += r.gana; s.ganado += r.gana; G.save(); G.emit('fin', run); return r;
  };
  G.reabre = run => { run.fase = 'acomoda'; run.ult = run.res; run.res = null; G.emit('deshace', run); };
})();
