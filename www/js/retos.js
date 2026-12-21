// Niveles y retos. Todo se calcula con el histórico: nada depende de internet.
(() => {
// Cada nivel pide sesiones, semanas seguidas (opcional) y pruebas [ejercicio, cantidad].
// 'tr' es la prueba de espalda: con barra o sin barra según el equipo de la persona.
const NIVELES = [
  { nom: 'Inicio', col: '#7f8a94', lema: 'Aprende los movimientos y arma la costumbre.', ses: 3, pr: [['pared', 15], ['asilla', 15], ['plancharod', 20]] },
  { nom: 'Base', col: '#e9ecee', lema: 'Construye fuerza con el cuerpo recto y firme.', ses: 8, pr: [['rodillas', 10], ['sentadilla', 15], ['plancha', 20]] },
  { nom: 'Firme', col: '#3a9a5b', lema: 'Domina la flexión completa y sostén el ritmo.', ses: 16, sem: 2, pr: [['flexion', 8], ['zancada', 10], ['plancha', 40]] },
  { nom: 'Fuerte', col: '#e5b21c', lema: 'Más repeticiones y las primeras de espalda en serio.', ses: 28, sem: 3, pr: [['flexion', 15], ['bulgara', 8], ['piernastumbado', 12]], tr: [['negativa', 5], ['remo', 8]] },
  { nom: 'Sólido', col: '#2f74cc', lema: 'Control total: nada de impulso.', ses: 45, sem: 4, pr: [['diamante', 8], ['bulgara', 12], ['hollow', 25]], tr: [['supina', 5], ['remo', 12]] },
  { nom: 'Acero', col: '#d0281f', lema: 'Fuerza a una pierna y dominadas limpias.', ses: 70, sem: 6, pr: [['declinada', 12], ['cajonuna', 6], ['hollow', 40]], tr: [['dominada', 5], ['remopies', 8]] },
  { nom: 'Élite', col: '#aab4bd', lema: 'Las variantes que pocos completan.', ses: 100, sem: 8, pr: [['pica', 10], ['pistol', 4], ['lsit', 10]], tr: [['dominada', 10], ['remopies', 12]] },
  { nom: 'Leyenda', col: '#c9a24a', lema: 'Llegaste arriba. Ahora mantente ahí.' }
];
const MARCAS = [['flexion', 20, 1], ['sentadilla', 40, 1], ['plancha', 90, 1], ['colgado', 60, 1], ['flexion', 35, 3], ['zancada', 25, 3], ['dominada', 8, 3], ['diamante', 20, 4], ['hollow', 60, 4], ['dominada', 15, 5], ['pistol', 8, 5], ['lsit', 25, 6]];
const PROGS = [
  { id: 'empuje', nom: 'Empuje de acero', txt: 'Pecho, hombros y brazos.' }, { id: 'barra', nom: 'Dueño de la barra', txt: 'Agarre, espalda y dominadas.' }, { id: 'suelo', nom: 'Espalda ancha', txt: 'Tracción sin necesidad de barra.' },
  { id: 'pierna', nom: 'Piernas de hierro', txt: 'Fuerza y resistencia para todo el día.' }, { id: 'core', nom: 'Abdomen de roca', txt: 'Tensión de los hombros a la cadera.' }
];
const ENT = 12, ses = S => S.hist.filter(h => !h.tipo), lista = p => EJ.filter(e => e.pat === p);
const mejor = (S, id, hasta) => Math.max(0, ...S.hist.filter(h => !hasta || h.fecha < hasta).flatMap(h => h.ej.filter(e => e.id === id).flatMap(e => e.series)));
// Mejor marca; una variante más difícil hecha en su mínimo también cumple la prueba
function avance(S, id, n) {
  const e = EJID[id], l = lista(e.pat), k = l.indexOf(e);
  return l.slice(k + 1).some(x => mejor(S, x.id) >= x.min) ? n : Math.min(n, mejor(S, id));
}
// Si falta equipo, cambia la prueba por la variante posible más cercana
function posible(S, [id, n]) {
  const e = EJID[id], l = lista(e.pat), pu = Plan.escalera(S, e.pat); if (pu.includes(e) || !pu.length) return [id, n];
  const k = l.indexOf(e), x = [...pu].reverse().find(y => l.indexOf(y) < k) || pu[0]; return [x.id, l.indexOf(x) < k ? x.max : x.min];
}
function racha(S) {   // mejor seguidilla de semanas cumplidas y la actual
  const m = {}; for (const h of ses(S)) (m[Plan.lunes(h.fecha)] ||= new Set()).add(h.fecha);
  const ok = l => (m[l]?.size || 0) >= S.perfil.dias; let max = 0;
  for (const l in m) { if (ok(l) && !ok(Plan.mas(l, -7))) { let n = 0; for (let x = l; ok(x); x = Plan.mas(x, 7)) n++; max = Math.max(max, n); } }
  const h = Plan.lunes(Plan.iso(new Date())); let a = ok(h) ? 1 : 0; for (let x = Plan.mas(h, -7); ok(x); x = Plan.mas(x, -7)) a++;
  return { max, act: a };
}
function requisitos(S, i = S.nivel) {
  const N = NIVELES[i]; if (!N.ses) return [];
  const r = [{ tit: `Completa ${N.ses} sesiones`, v: Math.min(N.ses, ses(S).length), n: N.ses, u: '' }];
  if (N.sem) r.push({ tit: `Cumple ${N.sem} semanas seguidas`, v: Math.min(N.sem, racha(S).max), n: N.sem, u: '' });
  for (const p of [...N.pr, ...(N.tr ? [N.tr[S.perfil.barra ? 0 : 1]] : [])]) { const [id, n] = posible(S, p), e = EJID[id]; if (!r.some(x => x.id === id)) r.push({ tit: e.nom, id, v: avance(S, id, n), n, u: e.u === 'seg' ? ' s' : ' rep' }); }
  return r.map(x => ({ ...x, ok: x.v >= x.n }));
}
// Tres retos por semana; cambian solos cada lunes
function semanales(S, f = Plan.iso(new Date())) {
  const l = Plan.lunes(f), fin = Plan.mas(l, 7), hs = S.hist.filter(h => h.fecha >= l && h.fecha < fin), P = S.perfil, dias = new Set(hs.filter(h => !h.tipo).map(h => h.fecha)).size;
  const suma = ps => hs.reduce((a, h) => a + h.ej.reduce((b, e) => b + (ps.includes(EJID[e.id]?.pat) && EJID[e.id].u === 'rep' ? e.series.reduce((x, y) => x + y, 0) : 0), 0), 0);
  const base = P.dias * (P.dur <= 15 ? 2 : 3), r5 = x => Math.round(x / 5) * 5, em = r5(base * 9 + S.nivel * 10), pi = r5(base * 12 + S.nivel * 10), mi = r5(P.dias * P.dur * .9);
  const pool = [
    { id: 'empuje', tit: `Suma ${em} repeticiones de empuje`, v: suma(['empuje', 'hombro']), n: em },
    { id: 'marca', tit: 'Supera una de tus marcas', v: hs.some(h => h.ej.some(e => e.series.length && EJID[e.id]?.pat !== 'movilidad' && mejor(S, e.id, l) && Math.max(...e.series) > mejor(S, e.id, l))) ? 1 : 0, n: 1 },
    { id: 'pierna', tit: `Suma ${pi} repeticiones de piernas`, v: suma(['pierna', 'cadera']), n: pi },
    { id: 'finde', tit: 'Entrena un sábado o un domingo', v: hs.some(h => !h.tipo && [0, 6].includes(Plan.dia(h.fecha).getDay())) ? 1 : 0, n: 1 },
    { id: 'tiempo', tit: `Entrena ${mi} minutos en total`, v: hs.reduce((a, h) => a + h.dur, 0), n: mi }
  ];
  const k = Math.round(Plan.dia(l).getTime() / 6048e5);
  return [{ id: 'sesiones', tit: `Cumple tus ${P.dias} sesiones`, v: dias, n: P.dias }, pool[k % 5], pool[(k + 2) % 5]].map(x => ({ ...x, v: Math.min(x.v, x.n), ok: x.v >= x.n, clave: `s:${l}:${x.id}` }));
}
const marcas = S => MARCAS.filter(([id]) => Plan.escalera(S, EJID[id].pat).some(e => e.id === id)).map(([id, n, niv]) => ({ id, n, niv, v: Math.min(n, mejor(S, id)), ok: mejor(S, id) >= n, abierta: S.nivel >= niv - 1, clave: `m:${id}:${n}`, tit: `${EJID[id].nom}: ${n}${EJID[id].u === 'seg' ? ' segundos' : ' seguidas'}` }));
const progs = S => PROGS.filter(p => p.id !== (S.perfil.barra ? 'suelo' : 'barra'));
const nuevo = (S, id) => { const e = Plan.actual(S, id); return { id, ej: e.id, base: Math.max(e.min, mejor(S, e.id)), hechas: [] }; };
function entrega(r, i = r.hechas.length) {
  const e = EJID[r.ej], fin = i === ENT - 1, seg = e.u === 'seg', q = fin ? r.base * 1.2 + (seg ? 5 : 1) : r.base * (.6 + .045 * i);
  return { id: r.ej, series: fin ? 1 : i < 6 ? 4 : 5, meta: Math.max(seg ? 10 : 2, seg ? Math.round(q / 5) * 5 : Math.round(q)), desc: seg ? 45 : 60, fin };
}
// Después de guardar algo: sube de nivel, anota lo ganado y devuelve lo nuevo
function revisar(S) {
  const g = [], anota = (k, t) => { if (!S.ganados.includes(k)) { S.ganados.push(k); g.push({ t }); } };
  for (const s of semanales(S)) if (s.ok) anota(s.clave, 'Reto de la semana: ' + s.tit.toLowerCase());
  for (const m of marcas(S)) if (m.ok) anota(m.clave, 'Marca ' + m.tit.toLowerCase());
  while (S.nivel < NIVELES.length - 1 && requisitos(S).every(r => r.ok)) { S.nivel++; g.unshift({ nivel: S.nivel }); }
  return g;
}
window.Retos = { NIVELES, PROGS, ENT, ses, racha, requisitos, semanales, marcas, progs, nuevo, entrega, revisar };
})();
