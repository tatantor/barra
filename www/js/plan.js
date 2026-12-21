// Agenda: busca huecos reales entre trabajo, estudio y sueño, y reparte las sesiones de la semana.
(() => {
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const dia = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const mas = (s, n) => { const d = dia(s); d.setDate(d.getDate() + n); return iso(d); };
const min = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const hhmm = m => p2(Math.floor(m / 60) % 24) + ':' + p2(m % 60);
const lunes = s => mas(s, -((dia(s).getDay() + 6) % 7));

// Festivos de Colombia (Ley 51 de 1983)
const cacheF = {};
function festivos(y) {
  if (cacheF[y]) return cacheF[y];
  const r = {}, pon = (d, t) => { r[iso(d)] = t; };
  const lun = d => { while (d.getDay() !== 1) d.setDate(d.getDate() + 1); return d; };
  [[1,1,'Año Nuevo'],[5,1,'Día del Trabajo'],[7,20,'Independencia'],[8,7,'Batalla de Boyacá'],[12,8,'Inmaculada Concepción'],[12,25,'Navidad']].forEach(([m,d,t]) => pon(new Date(y,m-1,d),t));
  [[1,6,'Reyes Magos'],[3,19,'San José'],[6,29,'San Pedro y San Pablo'],[8,15,'Asunción'],[10,12,'Día de la Raza'],[11,1,'Todos los Santos'],[11,11,'Independencia de Cartagena']].forEach(([m,d,t]) => pon(lun(new Date(y,m-1,d)),t));
  const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),q=h+l-7*m+114;
  const P=(n,t)=>{const x=new Date(y,Math.floor(q/31)-1,q%31+1);x.setDate(x.getDate()+n);pon(x,t);};
  P(-3,'Jueves Santo');P(-2,'Viernes Santo');P(43,'Ascensión');P(64,'Corpus Christi');P(71,'Sagrado Corazón');
  return cacheF[y] = r;
}
const festivo = (S, f) => S.perfil.festivos ? festivos(+f.slice(0, 4))[f] : undefined;
const eventos = (S, f) => S.eventos.filter(e => e.fecha === f);

// Bloques ocupados del día en minutos. Un turno que cruza la medianoche se reparte en dos días.
function ocupado(S, f) {
  const r = [], pon = (de, a, tipo, tit, sig) => {
    const x = min(de), y = min(a);
    if (y > x) { if (!sig) r.push({ de: x, a: y, tipo, tit }); }
    else if (sig) { if (y > 0) r.push({ de: 0, a: y, tipo, tit }); }
    else r.push({ de: x, a: 1440, tipo, tit });
  };
  for (const sig of [false, true]) {
    const g = sig ? mas(f, -1) : f, w = dia(g).getDay();
    if (!festivo(S, g)) for (const b of S.perfil.bloques) if (b.dias.includes(w)) pon(b.de, b.a, b.tipo, b.tipo === 'estudio' ? 'Estudio' : b.tipo === 'trabajo' ? 'Trabajo' : 'Otro', sig);
    for (const e of eventos(S, g)) if (e.de && e.a) pon(e.de, e.a, 'evento', e.titulo || TIPOEV[e.tipo], sig);
  }
  return r.sort((a, b) => a.de - b.de);
}
function huecos(S, f) {
  const p = S.perfil, d = min(p.despertar), s0 = min(p.dormir);
  // Tramos despierto dentro del día natural
  const vig = s0 > d ? [[d + 20, s0 - 60]] : [[0, s0 - 60], [d + 20, 1440]];
  const oc = ocupado(S, f).map(b => [b.de - 30, b.a + 30]);
  let r = vig.filter(v => v[1] > v[0]);
  for (const [x, y] of oc) r = r.flatMap(([a, b]) => y <= a || x >= b ? [[a, b]] : [[a, x], [y, b]].filter(v => v[1] > v[0]));
  return r.filter(v => v[1] - v[0] >= 15);
}
// Primer hueco que queda hoy a partir de un minuto dado
function luego(S, f, m, dur) { for (const [a, b] of huecos(S, f)) { const t = Math.ceil(Math.max(a, m) / 5) * 5; if (b - t >= dur) return t; } return null; }
const PREF = { manana: 360, mediodia: 735, tarde: 1050, noche: 1170 };
function elegir(S, f, dur) {
  const q = PREF[S.perfil.pref]; let mejor = null;
  for (const [a, b] of huecos(S, f)) {
    if (b - a < dur) continue;
    let t = Math.min(Math.max(q, a), b - dur); t = Math.min(Math.ceil(t / 5) * 5, b - dur);
    const c = Math.abs(t - q); if (!mejor || c < mejor.c) mejor = { t, c };
  }
  return mejor && mejor.t;
}
let memo = {};
function propuesta(S, f) {            // qué cabría ese día, sin mirar la semana
  const evs = eventos(S, f), man = eventos(S, mas(f, 1)), p = S.perfil;
  if (evs.some(e => e.tipo === 'viaje' || e.tipo === 'salud')) return { off: 1, motivo: 'Descanso: ' + TIPOEV[evs.find(e => e.tipo === 'viaje' || e.tipo === 'salud').tipo].toLowerCase() };
  const pes = evs.find(e => e.tipo === 'examen' || e.tipo === 'entrega') || man.find(e => e.tipo === 'examen' || e.tipo === 'entrega');
  let dur = pes ? 15 : p.dur, motivo = pes ? `Corta por ${TIPOEV[pes.tipo].toLowerCase()} ${pes.fecha === f ? 'hoy' : 'al día siguiente'}` : '';
  let t = elegir(S, f, dur);
  if (t == null && dur > 15) { dur = 15; t = elegir(S, f, 15); motivo = 'Corta: hay poco tiempo libre'; }
  return t == null ? { off: 1, motivo: 'Sin hueco de 15 minutos' } : { t, dur, motivo };
}
function semana(S, f) {
  const l = lunes(f); if (memo[l]) return memo[l];
  const fs = [...Array(7)].map((_, i) => mas(l, i)), pr = fs.map(x => propuesta(S, x));
  const N = S.perfil.dias, h0 = iso(new Date()), hizo = x => S.hist.some(h => h.fecha === x && !h.tipo);
  // Los días pasados solo cuentan si se entrenó: así lo que faltó se reparte en lo que queda de la semana
  const val = pr.map((x, i) => hizo(fs[i]) ? 500 : fs[i] < h0 || x.off ? -200 : x.dur >= S.perfil.dur ? 10 : 5);
  let mejor = -1e9, sel = 0;
  for (let m = 0; m < 128; m++) {
    let c = 0, v = 0, prev = -9, pri = -1;
    for (let i = 0; i < 7; i++) if (m >> i & 1) { c++; v += val[i] - i * .01; if (pri < 0) pri = i; if (i - prev === 1) v -= 4; if (i - prev === 2) v += .5; prev = i; }
    if (c > N) continue; if (pri === 0 && prev === 6) v -= 4;
    if (v > mejor) { mejor = v; sel = m; }
  }
  let k = 0; const r = {};
  fs.forEach((x, i) => {
    const mv = S.mov[x]; let s = sel >> i & 1 && pr[i].t != null ? { ...pr[i] } : null;
    if (mv?.off) s = null; else if (mv) s = { t: mv.t, dur: mv.dur || pr[i].dur || S.perfil.dur, motivo: 'Hora elegida por ti', fija: 1 };
    if (s) s.n = k++;
    r[x] = { ses: s, nota: !s && pr[i].off ? pr[i].motivo : '' };
  });
  return memo[l] = r;
}
const deDia = (S, f) => semana(S, f)[f];

// Contenido de la sesión según tiempo, equipo y avance en cada progresión
const tiene = (S, e) => !e.eq || S.perfil[e.eq];
const escalera = (S, pat) => EJ.filter(e => e.pat === pat && tiene(S, e));
function actual(S, pat) { const l = escalera(S, pat); if (!l.length) return null; const i = l.findIndex(e => e.id === S.paso[pat]); return l[i < 0 ? Math.min({ basico: 0, medio: 2, alto: 4 }[S.perfil.nivel], l.length - 1) : i]; }
function vecino(S, id, d) { const e = EJID[id], l = escalera(S, e.pat); return l[l.findIndex(x => x.id === id) + d]; }
function meta(S, e) {
  for (let i = S.hist.length - 1; i >= 0; i--) { const h = S.hist[i].ej.find(x => x.id === e.id); if (h?.series.length) return Math.min(e.max, Math.max(e.min, Math.min(...h.series) + (e.u === 'seg' ? 5 : 1))); }
  return e.min;
}
function armar(S, dur, n = 0) {
  const esp = S.perfil.barra ? 'barra' : 'suelo', emp = n % 2 ? 'hombro' : 'empuje', otro = n % 2 ? 'empuje' : 'hombro';
  const pats = dur <= 15 ? [emp, 'pierna', n % 2 ? 'core' : esp] : dur <= 30 ? [emp, esp, 'pierna', 'core'] : [emp, esp, 'pierna', otro, 'cadera', 'core'];
  const ser = dur <= 15 ? 2 : 3, desc = dur <= 15 ? 40 : dur <= 30 ? 60 : 75;
  const cal = (dur <= 15 ? ['marcha'] : ['marcha', 'profunda']).map(id => ({ id, series: 1, meta: EJID[id].min, desc: 10, cal: 1 }));
  return cal.concat(pats.map(p => actual(S, p)).filter(Boolean).map(e => ({ id: e.id, series: ser, meta: meta(S, e), desc })));
}

// Próximas alarmas, en orden. Las usan las notificaciones, el aviso en pantalla y el archivo de calendario.
function alarmas(S, desde, dias, soloCal) {
  const r = [], A = S.alarmas, h0 = iso(desde);
  const en = (f, m) => { const d = dia(f); d.setMinutes(m); return d; };
  for (let i = 0; i < dias; i++) {
    const f = mas(h0, i), w = dia(f).getDay(), s = deDia(S, f).ses;
    if (A.entreno.on && s && !S.hist.some(h => h.fecha === f && !h.tipo)) r.push({ t: en(f, s.t - A.entreno.antes), ini: en(f, s.t), dur: s.dur, tipo: 'entreno', tit: 'Entrenamiento a las ' + hhmm(s.t), txt: `${s.dur} minutos. ${armar(S, s.dur, s.n).filter(x => !x.cal).map(x => EJID[x.id].nom).join(', ')}.` });
    if (A.pausas.on && !soloCal) for (const b of ocupado(S, f)) if (b.tipo === 'trabajo' || b.tipo === 'estudio')
      for (let m = b.de + A.pausas.cada; m <= b.a - 30; m += A.pausas.cada) r.push({ t: en(f, m), tipo: 'pausa', tit: 'Pausa activa', txt: 'Dos minutos de pie: brazos arriba, sentadillas y cadera.' });
    if (A.foto.on && dia(f).getDate() === 1 && !soloCal) r.push({ t: en(f, Math.min(min(S.perfil.despertar) + 30, 1430)), tipo: 'foto', tit: 'Foto del mes', txt: 'Misma luz y misma postura que la anterior.' });
    for (const p of A.propias) if (p.on && p.dias.includes(w)) r.push({ t: en(f, min(p.hora)), ini: en(f, min(p.hora)), dur: 10, tipo: 'propia', tit: p.texto || 'Alarma', txt: 'Alarma de Barra' });
  }
  return r.filter(x => x.t > desde).sort((a, b) => a.t - b.t);
}
window.Plan = { iso, dia, mas, min, hhmm, lunes, festivo, eventos, ocupado, deDia, semana, luego, armar, escalera, actual, vecino, alarmas, limpiar() { memo = {}; } };
})();
