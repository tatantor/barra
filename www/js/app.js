(async () => {
const $ = s => document.querySelector(s), P = Plan, Rt = Retos, { iso, dia, mas, hhmm } = P;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const hoja = $('#hoja'), sesion = $('#sesion'), N = window.Nativo, DEMO = window.BARRA_DEMO;
const DD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], DL = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], ORD = [1, 2, 3, 4, 5, 6, 0];
const larga = f => dia(f).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }), corta = f => dia(f).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
const May = s => s[0].toUpperCase() + s.slice(1), hoy = () => iso(new Date()), ahora = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const plu = (n, s, p) => `${n} ${n === 1 ? s : p || s + 's'}`, uid = () => Date.now() * 100 + Math.floor(Math.random() * 100);
let S = await Alm.cargar(), tab = 'hoy', paso = 0, calF = hoy(), calM = false, subP = 'hist', cat = 'todos', fotos = [], urls = new Map(), hojaF = null, sinc = '';
const ICO = {
  hoy: '<path d="M2 5h20M8 5v5l4 3 4-3V5M12 13v5M12 18l-3 4M12 18l3 4"/>', cal: '<path d="M3 5h18v16H3zM3 10h18M8 2v5M16 2v5"/>', ej: '<path d="M4 21V11h5V7h5V3h6v18z"/>',
  prog: '<path d="M3 21h18M6 17v-5M12 17V8M18 17V3"/>', con: '<path d="M4 4h16v13H11l-5 4v-4H4zM8 9h8M8 12.5h5"/>', camp: '<path d="M6 17V10a6 6 0 0112 0v7l2 2H4zM10 22h4"/>',
  reto: '<path d="M12 3l2.6 5.6 6 .7-4.4 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.4 9.3l6-.7z"/>', ok: '<path d="M4 12.5l5.5 5.5L20 6.5"/>', can: '<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3"/>',
  aj: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>', izq: '<path d="M15 4l-8 8 8 8"/>', der: '<path d="M9 4l8 8-8 8"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;
const chips = (a, v, ops, cls = 'chips') => `<div class="${cls}">${ops.map(([k, t]) => `<button class="chip" data-a="${a}" data-x="${k}" aria-pressed="${Array.isArray(v) ? v.includes(k) : v === k}">${t}</button>`).join('')}</div>`;
const sw = (a, on, t, d = '') => `<label class="sw"><span><b>${t}</b>${d ? `<small class="sua">${d}</small>` : ''}</span><input type="checkbox" data-c="${a}" ${on ? 'checked' : ''}></label>`;
const cant = (e, n) => e.u === 'seg' ? n + ' s' : n + ' rep';
const mini = id => `<span class="mini">${Figura.svg(id, false)}</span>`;

let tAv; function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAv); tAv = setTimeout(() => a.classList.remove('ver'), 4200); }
function guardar(pinta = true) { P.limpiar(); Alm.guardar(S); if (pinta) pintar(); programar(); }

/* ---------- Bienvenida y configuración ---------- */
const entradas = () => `<button class="bt" data-a="entrar" data-x="google">Entrar con Google (Gmail)</button><button class="bt" data-a="entrar" data-x="microsoft">Entrar con Microsoft</button>`;
function bienvenida() {
  if (paso === 0) return `<div class="bien"><div class="escena">${Figura.svg('dominada')}</div><div class="txt"><h1>Hazte fuerte con tu propio peso</h1><p>Ocho niveles, retos cada semana y una rutina que cabe entre tu trabajo y tu estudio.</p>${entradas()}<button class="bt pri" data-a="sig">Usar sin cuenta</button>${DEMO ? '<button class="enl" data-a="ejemplo">Ver con datos de ejemplo</button>' : ''}</div></div>`;
  const t = ['', 'Sobre ti', 'Tu semana', 'Tu entrenamiento'][paso], c = ['', fTi, fHorario, fEntreno][paso]();
  return `<div class="sec pila l" style="padding-top:calc(var(--sup) + 26px)"><div class="pila s"><p class="sua">Paso ${paso} de 3</p><h1>${t}</h1></div>${c}<div class="dos"><button class="bt" data-a="ant">Atrás</button><button class="bt am" data-a="sig">${paso === 3 ? 'Crear mi plan' : 'Continuar'}</button></div></div>`;
}
const fTi = () => `<label class="campo">¿Cómo te llamas?<input id="nombre" data-c="nombre" value="${esc(S.perfil.nombre)}" autocomplete="given-name"></label><div class="campo">¿Qué tanto has entrenado?${chips('nivel', S.perfil.nivel, [['basico', 'Empiezo ahora'], ['medio', 'Hago flexiones y sentadillas'], ['alto', 'Ya hago dominadas']])}</div><p class="peq sua">Si tienes una lesión, una enfermedad del corazón o llevas mucho tiempo sin moverte, consulta con un médico antes de empezar.</p>`;
const fHorario = () => `<div class="dos"><label class="campo">Me despierto<input type="time" id="desp" data-c="despertar" value="${S.perfil.despertar}"></label><label class="campo">Me duermo<input type="time" id="dorm" data-c="dormir" value="${S.perfil.dormir}"></label></div>
<div class="pila"><p>Agrega tus horas ocupadas. Puedes tener varios bloques, también de noche o por turnos.</p>${S.perfil.bloques.map((b, i) => `<div class="bloque"><div class="fila">${chips('btipo:' + i, b.tipo, [['trabajo', 'Trabajo'], ['estudio', 'Estudio'], ['otro', 'Otro']])}<button class="ic" data-a="bquita" data-x="${i}" aria-label="Quitar bloque">${ic('x')}</button></div>${chips('bdia:' + i, b.dias.map(String), ORD.map(d => [String(d), DL[d]]), 'dias')}<div class="dos"><label class="campo">Desde<input type="time" data-c="bde:${i}" value="${b.de}"></label><label class="campo">Hasta<input type="time" data-c="ba:${i}" value="${b.a}"></label></div></div>`).join('')}
<div class="dos"><button class="bt" data-a="bmas" data-x="trabajo">Agregar trabajo</button><button class="bt" data-a="bmas" data-x="estudio">Agregar estudio</button></div></div>
${sw('festivos', S.perfil.festivos, 'Libro los festivos de Colombia', 'Esos días la agenda no cuenta trabajo ni estudio.')}`;
const fEntreno = () => `<div class="campo">Días por semana${chips('ndias', String(S.perfil.dias), ['2', '3', '4', '5', '6'].map(x => [x, x]))}</div><div class="campo">Tiempo por sesión${chips('dur', String(S.perfil.dur), [['15', '15 min'], ['30', '30 min'], ['45', '45 min']])}</div><div class="campo">¿Cuándo prefieres entrenar?${chips('pref', S.perfil.pref, [['manana', 'Al despertar'], ['mediodia', 'Mediodía'], ['tarde', 'Tarde'], ['noche', 'Noche']])}</div><div><p style="font-weight:600">¿Qué tienes a la mano?</p>${sw('barra', S.perfil.barra, 'Barra o parque', 'Para colgarte, hacer dominadas y fondos.')}${sw('silla', S.perfil.silla, 'Silla o mesa firme')}</div>`;

/* ---------- Hoy ---------- */
function linea(f, conHora) {
  const oc = P.ocupado(S, f), s = P.deDia(S, f).ses, A = 240, W = 1200, x = m => Math.max(0, Math.min(100, (m - A) / W * 100));
  return `<div class="linea" role="img" aria-label="Tu día">${oc.map(b => `<i class="${b.tipo}" style="left:${x(b.de)}%;width:${x(b.a) - x(b.de)}%">${x(b.a) - x(b.de) > 17 ? esc(b.tit) : ''}</i>`).join('')}${s ? `<i class="entreno" style="left:${x(s.t)}%;width:max(${s.dur / W * 100}%,14px);box-shadow:0 0 0 2px var(--bg)"></i>` : ''}${conHora ? `<i style="left:${x(ahora())}%;width:3px;background:var(--ink);padding:0"></i>` : ''}</div><div class="horas" aria-hidden="true"><span>4:00</span><span>9:00</span><span>14:00</span><span>19:00</span><span>24:00</span></div>`;
}
function contexto(f, s) {
  const oc = P.ocupado(S, f), sig = oc.find(b => b.de >= s.t + s.dur), an = oc.filter(b => b.a <= s.t).pop();
  const n = b => ({ trabajo: 'de trabajar', estudio: 'de estudiar' })[b.tipo] || 'de tu compromiso';
  return an && sig ? `entre ${an.tipo === sig.tipo ? 'dos bloques' : an.tit.toLowerCase() + ' y ' + sig.tit.toLowerCase()}` : sig ? `antes ${n(sig)} a las ${hhmm(sig.de)}` : an ? `después ${n(an)}` : P.festivo(S, f) ? 'es festivo' : 'con el día libre';
}
function vHoy() {
  const f = hoy(), d = P.deDia(S, f), s = d.ses, hecho = Rt.ses(S).filter(h => h.fecha === f), nom = S.perfil.nombre ? ', ' + esc(S.perfil.nombre) : '';
  let prox; for (let i = 1; i < 15 && !prox; i++) { const g = mas(f, i), z = P.deDia(S, g).ses; if (z) prox = { g, z, i }; }
  const cu = prox && `${prox.i === 1 ? 'mañana' : larga(prox.g)} a las ${hhmm(prox.z.t)}`;
  let t, p, b, fig;
  if (S.enCurso) { t = 'Tienes una sesión a medias'; p = 'Quedó guardada donde la dejaste.'; b = '<button class="bt pri" data-a="seguir">Continuar sesión</button>'; fig = S.enCurso.lista[S.enCurso.i].id; }
  else if (hecho.length) { t = `Hecho por hoy${nom}`; p = cu ? `La próxima es ${cu}.` : ''; b = '<button class="bt" data-a="libre">Entrenar otra vez</button>'; fig = 'estirar'; }
  else if (s && s.t + s.dur + 30 < ahora()) {
    const l = P.luego(S, f, ahora() + 10, s.dur); t = `La sesión de las ${hhmm(s.t)} ya pasó`; fig = P.armar(S, s.dur, s.n).find(x => !x.cal).id;
    p = l == null ? 'Ya no queda un hueco hoy. Si no la haces, la semana se reacomoda sola mañana.' : `Hoy todavía tienes un hueco a las ${hhmm(l)}. Si no puedes, la semana se reacomoda sola mañana.`;
    b = `<div class="pila s">${l == null ? '' : `<button class="bt pri" data-a="pasar" data-x="${l}">Pasarla a las ${hhmm(l)}</button>`}<button class="bt" data-a="empezar">Empezar ahora</button></div>`;
  }
  else if (s) { t = `Hoy a las ${hhmm(s.t)}`; p = `${s.dur} minutos, ${contexto(f, s)}.${s.motivo && !s.fija ? ' ' + s.motivo + '.' : ''}`; b = '<button class="bt pri" data-a="empezar">Empezar ahora</button>'; fig = P.armar(S, s.dur, s.n).find(x => !x.cal).id; }
  else { t = `Hoy descansas${nom}`; p = (d.nota ? d.nota + '. ' : '') + (cu ? `La próxima es ${cu}.` : 'Ajusta tu horario para encontrar un hueco.'); b = '<button class="bt" data-a="libre">Hacer una sesión corta</button>'; fig = 'profunda'; }
  if (S.perfil.barra && !S.enCurso && (s || hecho.length)) fig = 'dominada';
  const r = s && !hecho.length && !S.enCurso ? P.armar(S, s.dur, s.n) : null, c = consejoHoy(), sm = P.semana(S, f), pl = Object.values(sm).filter(x => x.ses).length;
  const hs = new Set(Rt.ses(S).filter(h => P.lunes(h.fecha) === P.lunes(f)).map(h => h.fecha)).size;
  return `<section class="cartel"><div class="escena">${Figura.svg(fig)}</div><h1>${t}</h1>${p ? `<p>${May(p)}</p>` : ''}${b}</section>${tiraNivel()}
<section class="sec"><div class="fila"><h2>Tu día</h2><button class="enl" data-a="mover" data-x="${f}">${s ? 'Cambiar hora' : 'Agregar sesión'}</button></div>${linea(f, 1)}${leyenda()}<p>${hs} de ${plu(Math.max(pl, S.perfil.dias), 'sesión', 'sesiones')} esta semana.</p></section>
${r ? `<section class="sec"><h2>Rutina de hoy</h2><ul class="lista">${r.map(x => { const e = EJID[x.id]; return `<li><button class="item" data-a="ej" data-x="${e.id}">${mini(e.id)}<span><b>${e.nom}</b><small class="sua">${x.cal ? 'Calentamiento' : PATRON[e.pat]}</small></span><span class="num" style="flex:none">${x.series > 1 ? x.series + ' × ' : ''}${cant(e, x.meta)}</span></button></li>`; }).join('')}</ul></section>` : ''}
<section class="consejo"><h2>${c.tit}</h2><p>${c.txt}</p><button class="enl" data-a="tab" data-x="con">Ver todos los consejos</button></section>`;
}
const leyenda = () => `<div class="ley"><span style="--c:var(--am)">Entreno</span><span style="--c:var(--azf)">Trabajo</span><span style="--c:#a9b9c9">Estudio</span><span style="--c:var(--ev)">Evento</span></div>`;
function consejoHoy() {
  const tp = new Set(S.perfil.bloques.map(b => b.tipo)), l = CONSEJOS.filter(c => (c.cat !== 'trabajo' || tp.has('trabajo')) && (c.cat !== 'estudio' || tp.has('estudio')));
  return l[Math.floor(dia(hoy()).getTime() / 864e5) * 7 % l.length];
}

/* ---------- Calendario ---------- */
function vCal() {
  const l = P.lunes(calF), d = dia(calF), tit = calM ? May(d.toLocaleDateString('es', { month: 'long', year: 'numeric' })) : `${dia(l).getDate()} al ${dia(mas(l, 6)).toLocaleDateString('es', { day: 'numeric', month: 'long' })}`;
  let g; const h1 = hoy();
  const cel = (f, x = '') => `cd${f === h1 ? ' hoy' : ''}${P.festivo(S, f) ? ' fest' : ''}${x}`;
  if (calM) {
    const p = iso(new Date(d.getFullYear(), d.getMonth(), 1)), u = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); let c = '';
    for (let f = P.lunes(p); f <= u || dia(f).getDay() !== 1; f = mas(f, 1)) {
      if (f < p || f > u) { c += '<span></span>'; continue; }
      const he = S.hist.some(h => h.fecha === f), pt = (he ? '<u class="hecho"></u>' : f >= h1 && P.deDia(S, f).ses ? '<u class="entreno"></u>' : '') + (P.eventos(S, f).length ? '<u class="evento"></u>' : '');
      c += `<button class="${cel(f, f === calF ? ' sel' : '')}" data-a="dia" data-x="${f}" aria-label="${larga(f)}"><b>${+f.slice(8)}</b><span class="pt">${pt}</span></button>`;
    }
    g = `<div class="mes">${ORD.map(x => `<span class="cab">${DL[x]}</span>`).join('')}${c}</div>`;
  } else {
    const A = 240, W = 1200, y = m => Math.max(0, Math.min(100, (m - A) / W * 100));
    g = `<div class="sem"><div class="h" style="margin-top:50px;height:300px">${[6, 10, 14, 18, 22].map(h => `<span style="top:${y(h * 60)}%">${h}</span>`).join('')}</div>${[...Array(7)].map((_, i) => {
      const f = mas(l, i), s = P.deDia(S, f).ses, w = dia(f).getDay();
      return `<button class="${f === calF ? 'sel' : ''}${P.festivo(S, f) ? ' fest' : ''}" data-a="dia" data-x="${f}" aria-label="${larga(f)}"><span class="${cel(f)}">${DD[w]}<b>${+f.slice(8)}</b></span><span class="col">${P.ocupado(S, f).map(b => `<i class="${b.tipo}" style="top:${y(b.de)}%;height:${y(b.a) - y(b.de)}%"></i>`).join('')}${s ? `<i class="entreno" style="top:${y(s.t)}%;height:${s.dur / W * 100}%"></i>` : ''}</span></button>`;
    }).join('')}</div>${leyenda()}`;
  }
  const f = calF, x = P.deDia(S, f), fe = P.festivo(S, f), he = S.hist.filter(h => h.fecha === f);
  const ag = P.ocupado(S, f).filter(b => b.tipo !== 'evento').map(b => ({ t: b.de, h: `<b>${b.tit}</b><br><small class="sua">hasta las ${b.a >= 1440 ? '24:00' : hhmm(b.a)}</small>`, c: b.tipo, b: '' }));
  for (const e of P.eventos(S, f)) ag.push({ t: e.de ? P.min(e.de) : -1, h: `<b>${esc(e.titulo || TIPOEV[e.tipo])}</b><br><small class="sua">${TIPOEV[e.tipo]}${e.a ? ', hasta las ' + e.a : ''}</small>`, c: 'evento', b: `<button class="ic" data-a="evquita" data-x="${e.id}" aria-label="Quitar evento">${ic('x')}</button>` });
  if (x.ses && !he.some(h => !h.tipo)) ag.push({ t: x.ses.t, h: `<b>Entrenamiento</b><br><small class="sua">${x.ses.dur} minutos${x.ses.motivo ? '. ' + x.ses.motivo : ''}</small>`, c: 'entreno', b: `<button class="enl" data-a="mover" data-x="${f}">Cambiar</button>` });
  for (const h of he) ag.push({ t: P.min(h.hora), h: `<b>${h.tipo ? TIPO[h.tipo] : 'Entrenaste'}, ${plu(h.dur, 'minuto')}</b>`, c: 'entreno', b: `<button class="enl" data-a="verh" data-x="${h.id}">Ver</button>` });
  ag.sort((a, b) => a.t - b.t);
  return `<section class="sec" style="padding-top:12px"><div class="seg"><button data-a="modo" data-x="" aria-pressed="${!calM}">Semana</button><button data-a="modo" data-x="1" aria-pressed="${calM}">Mes</button></div>
<div class="fila"><button class="ic" data-a="nav" data-x="-1" aria-label="Anterior">${ic('izq')}</button><h2 style="text-align:center">${tit}</h2><button class="ic" data-a="nav" data-x="1" aria-label="Siguiente">${ic('der')}</button></div>${g}</section>
<section class="sec"><h2>${May(larga(f))}</h2>${fe ? `<p style="color:var(--ev);font-weight:700">Festivo: ${fe}</p>` : ''}<div>${ag.map(a => `<div class="ag">${a.t < 0 ? '<small>Todo el día</small>' : `<span class="num">${hhmm(a.t)}</span>`}<u class="${a.c}"></u><span>${a.h}</span>${a.b || '<span></span>'}</div>`).join('') || '<p class="sua">Nada en la agenda.</p>'}</div>${x.nota ? `<p class="sua">${x.nota}.</p>` : ''}
<div class="dos"><button class="bt am" data-a="evnuevo">Agregar evento</button>${x.ses || he.length ? '' : `<button class="bt" data-a="mover" data-x="${f}">Agregar sesión</button>`}</div>
<p class="peq sua">Marca exámenes, entregas, turnos o viajes: la sesión se acorta, se mueve o descansa sola.</p></section>`;
}
let ev; const hEvento = () => cabH('Agregar evento') + `<div class="hb"><p>${May(larga(ev.fecha))}</p><div class="campo">Tipo${chips('evtipo', ev.tipo, Object.entries(TIPOEV))}</div><label class="campo">Nombre (opcional)<input id="evt" data-c="evtit" value="${esc(ev.titulo)}" placeholder="Parcial de cálculo"></label><div class="dos"><label class="campo">Desde<input type="time" data-c="evde" value="${ev.de}"></label><label class="campo">Hasta<input type="time" data-c="eva" value="${ev.a}"></label></div><p class="sua peq">${{ examen: 'Acorta la sesión ese día y el anterior.', entrega: 'Acorta la sesión ese día y el anterior.', viaje: 'Ese día descansas.', salud: 'Ese día descansas.' }[ev.tipo] || 'Con las horas puestas, la sesión se acomoda alrededor.'}</p><button class="bt am an" data-a="evguardar">Guardar evento</button></div>`;
let mv; const hMover = () => cabH(P.deDia(S, mv.f).ses ? 'Cambiar sesión' : 'Agregar sesión') + `<div class="hb"><p>${May(larga(mv.f))}</p><label class="campo">Hora<input type="time" data-c="mvt" value="${mv.t}"></label><div class="campo">Tiempo${chips('mvd', String(mv.dur), [['15', '15 min'], ['30', '30 min'], ['45', '45 min']])}</div><button class="bt am an" data-a="mvguardar">Guardar hora</button>${P.deDia(S, mv.f).ses ? '<button class="bt an" data-a="mvoff">Descansar este día</button>' : ''}${S.mov[mv.f] ? '<button class="enl" data-a="mvauto">Volver a la hora automática</button>' : ''}</div>`;

/* ---------- Ejercicios ---------- */
function vEj() {
  const o = S.perfil.barra ? ['empuje', 'barra', 'pierna', 'hombro', 'core', 'cadera', 'suelo', 'movilidad'] : ['empuje', 'suelo', 'pierna', 'hombro', 'core', 'cadera', 'barra', 'movilidad'];
  return `<section class="sec" style="padding-top:12px"><h1>Ejercicios</h1><p>Cada fila va de lo más fácil a lo más difícil. En rojo, la variante que haces hoy.</p></section>` + o.map(p => { const a = P.actual(S, p); return `<section class="sec"><h2>${PATRON[p]}</h2><div class="esc">${EJ.filter(e => e.pat === p).map(e => `<button data-a="ej" data-x="${e.id}" class="${p !== 'movilidad' && a?.id === e.id ? 'act' : ''}">${mini(e.id)}<span>${e.nom}</span></button>`).join('')}</div></section>`; }).join('');
}
function hEj(id) {
  const e = EJID[id], m = marcas(id), act = P.actual(S, e.pat)?.id === id, si = P.escalera(S, e.pat).some(x => x.id === id);
  return cabH(e.nom) + `<div class="hb"><div class="grande">${Figura.svg(id)}</div><ol class="pasos">${e.pasos.map(p => `<li>${p}</li>`).join('')}</ol><p class="ojo"><b>Error común:</b> ${e.error}</p><p>Rango de trabajo: <b>${e.min} a ${cant(e, e.max)}</b> por serie.${m.length ? ` Tu mejor marca: <b>${cant(e, Math.max(...m.map(x => x.v)))}</b>.` : ''}</p>${e.pat === 'movilidad' ? '' : act ? '<p class="sua">Este es tu nivel actual y ya está en tu rutina.</p>' : si ? `<button class="bt am an" data-a="nivelar" data-x="${id}">Usar esta variante en mi rutina</button>` : `<p class="sua">Necesitas ${e.eq === 'barra' ? 'una barra' : 'una silla o mesa'}. Actívala en Ajustes.</p>`}</div>`;
}
const marcas = id => S.hist.flatMap(h => { const x = h.ej.find(e => e.id === id && e.series.length); return x ? [{ f: h.fecha, v: Math.max(...x.series) }] : []; });

/* ---------- Progreso ---------- */
let ejG;
function vProg() {
  const seg = `<section class="sec" style="padding-top:12px"><div class="seg"><button data-a="subp" data-x="hist" aria-pressed="${subP === 'hist'}">Histórico</button><button data-a="subp" data-x="fotos" aria-pressed="${subP === 'fotos'}">Fotos</button></div></section>`;
  if (subP === 'fotos') return seg + vFotos();
  if (!S.hist.length) return seg + '<section class="sec"><h1>Aquí verás cada sesión</h1><p>Al terminar la primera quedan guardados el tiempo, las series y tus marcas.</p><button class="bt am" data-a="libre">Hacer una sesión corta</button></section>';
  const tot = S.hist.reduce((a, h) => a + h.dur, 0), r = Rt.racha(S).act, nS = Rt.ses(S).length, pd = {}; for (const h of S.hist) pd[h.fecha] = (pd[h.fecha] || 0) + h.dur;
  let mapa = '', f = mas(P.lunes(hoy()), -7 * 15); for (let i = 0; i < 112; i++, f = mas(f, 1)) mapa += `<i class="${pd[f] ? pd[f] >= 25 ? 'm2' : 'm1' : ''}${f > hoy() ? ' fut' : ''}"></i>`;
  const cu = {}; for (const h of S.hist) for (const e of h.ej) if (e.series.length && EJID[e.id]?.pat !== 'movilidad') cu[e.id] = (cu[e.id] || 0) + 1;
  const l = Object.keys(cu).sort((a, b) => cu[b] - cu[a]); if (!l.includes(ejG)) ejG = l[0];
  return seg + `<section class="sec"><div class="cifras"><span><b>${nS}</b>${nS === 1 ? 'sesión' : 'sesiones'}</span><span><b>${tot < 600 ? tot : Math.round(tot / 60)}</b>${tot < 600 ? tot === 1 ? 'minuto' : 'minutos' : 'horas'}</span><span><b>${r}</b>${r === 1 ? 'semana cumplida' : 'semanas seguidas'}</span></div></section>
<section class="sec"><h2>Últimas 16 semanas</h2><div class="mapa" role="img" aria-label="Días entrenados">${mapa}</div></section>
${l.length ? `<section class="sec"><h2>Mejor serie por sesión</h2><select data-c="ejg" aria-label="Ejercicio">${l.map(i => `<option value="${i}" ${i === ejG ? 'selected' : ''}>${EJID[i].nom}</option>`).join('')}</select><svg class="graf" id="graf" role="img" aria-label="Avance en ${EJID[ejG].nom}"></svg></section>` : ''}
<section class="sec"><h2>Sesiones</h2><ul class="lista">${[...S.hist].reverse().slice(0, 200).map(h => `<li><button class="item" data-a="verh" data-x="${h.id}"><span><b>${May(larga(h.fecha))}</b><small class="sua">${h.tipo ? TIPO[h.tipo] + ': ' : ''}${h.ej.filter(e => e.series.length && EJID[e.id]?.pat !== 'movilidad').map(e => EJID[e.id]?.nom).join(', ') || 'Movilidad'}</small></span><span class="num" style="flex:none">${h.dur} min</span></button></li>`).join('')}</ul></section>`;
}
function grafica() {
  const s = $('#graf'); if (!s) return; const d = marcas(ejG).slice(-20), W = s.clientWidth, H = 150, mx = Math.max(...d.map(x => x.v)), mi = Math.min(...d.map(x => x.v)), r = Math.max(mx - mi, 1), u = EJID[ejG].u === 'seg' ? ' s' : ' rep';
  const x = i => d.length < 2 ? W / 2 : 14 + i * (W - 44) / (d.length - 1), y = v => 112 - (v - mi) / r * 82; const c = d.map((p, i) => [x(i), y(p.v)]);
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.innerHTML = `<path d="M0 126H${W}" stroke="var(--lin)" stroke-width="2"/><path d="M${c.map(p => p.join(' ')).join('L')}" fill="none" stroke="var(--am)" stroke-width="3.5" stroke-linejoin="round"/>${c.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="var(--am)"/>`).join('')}<text x="${d.length < 2 ? W / 2 : W}" y="${c.at(-1)[1] - 13}" text-anchor="${d.length < 2 ? 'middle' : 'end'}" style="font-size:16px;font-weight:800;fill:var(--ink)">${d.at(-1).v}${u}</text>${d.length > 1 ? `<text x="0" y="${c[0][1] - 13}">${d[0].v}${u}</text><text x="0" y="146">${corta(d[0].f)}</text>` : ''}<text x="${W}" y="146" text-anchor="end">${corta(d.at(-1).f)}</text>`;
}
const SEN = { facil: 'Fácil', justo: 'En su punto', duro: 'Muy dura' };
const hHist = id => { const h = S.hist.find(x => x.id == id); return cabH(May(larga(h.fecha))) + `<div class="hb"><p>${h.hora}, ${plu(h.dur, 'minuto')}${h.sens ? '. ' + SEN[h.sens] : ''}</p><ul class="lista">${h.ej.filter(e => e.series.length && EJID[e.id]).map(e => `<li class="item">${mini(e.id)}<span><b>${EJID[e.id].nom}</b><small class="sua">${e.series.map(n => cant(EJID[e.id], n)).join(', ')}</small></span></li>`).join('')}</ul>${h.nota ? `<p>${esc(h.nota)}</p>` : ''}<button class="bt ro an" data-a="hborrar" data-x="${id}">Borrar esta sesión</button></div>`; };

const TIPO = { prueba: 'Prueba', reto: 'Reto' };

/* Fotos */
const LADO = { frente: 'Frente', perfil: 'Perfil', espalda: 'Espalda' };
const url = f => { if (!urls.has(f.id)) urls.set(f.id, URL.createObjectURL(f.blob)); return urls.get(f.id); };
let fn, cmp = [0, 0];
function vFotos() {
  return `<section class="sec"><h1>${fotos.length ? 'Fotos de avance' : 'Tu punto de partida'}</h1><p>${fotos.length ? 'Se guardan en este teléfono.' : 'Toma una foto hoy y otra cada mes, con la misma luz y la misma postura. Se guardan en este teléfono.'}</p><div class="${fotos.length > 1 ? 'dos' : 'pila'}"><button class="bt am" data-a="fnueva">Agregar foto</button>${fotos.length > 1 ? '<button class="bt" data-a="comparar">Comparar</button>' : ''}</div>
${fotos.length ? `<div class="fotos">${[...fotos].reverse().map(f => `<button data-a="fver" data-x="${f.id}"><img src="${url(f)}" alt="${LADO[f.lado]}, ${corta(f.fecha)}"><span>${corta(f.fecha)}</span></button>`).join('')}</div>` : ''}</section><section class="sec"><h2>Copia en la nube</h2>${cNube()}</section>`;
}
function cNube() {
  if (!S.cuenta) return `<p>Entra con tu cuenta para guardar el histórico y, si quieres, las fotos en Google Drive o en OneDrive.</p><div class="pila s">${entradas()}</div>`;
  const d = S.cuenta.prov === 'google' ? 'Google Drive' : 'OneDrive', pen = S.nube.fotos ? fotos.filter(f => f.nube !== S.cuenta.prov).length : 0;
  return `<p><b>${esc(S.cuenta.nombre)}</b><br>${esc(S.cuenta.correo)}</p>${sw('nfotos', S.nube.fotos, `Subir mis fotos a ${d}`, `Carpeta “${S.cuenta.prov === 'google' ? 'Barra - Avances' : 'Aplicaciones / Barra'}”. Solo tú las ves.`)}<p class="sua peq">${sinc || (S.nube.ultimo ? 'Última copia: ' + new Date(S.nube.ultimo).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' }) : 'Aún no hay copia.') + (pen ? ` ${pen === 1 ? 'Falta 1 foto' : `Faltan ${pen} fotos`} por subir.` : '')}</p><div class="dos"><button class="bt am" data-a="sync" ${sinc ? 'disabled' : ''}>Sincronizar</button><button class="bt" data-a="rest">Recuperar copia</button></div><button class="enl" data-a="salir">Cerrar sesión</button>`;
}
const hFoto = () => cabH('Agregar foto') + `<div class="hb"><img src="${fn.u}" alt="Foto nueva" style="width:100%;max-height:46dvh;object-fit:contain;background:#17181c;border-radius:6px"><div class="campo">Ángulo${chips('flado', fn.lado, Object.entries(LADO))}</div><label class="campo">Fecha<input type="date" data-c="ffecha" value="${fn.fecha}" max="${hoy()}"></label><button class="bt am an" data-a="fguardar">Guardar foto</button></div>`;
const hVer = id => { const f = fotos.find(x => x.id == id); return cabH(corta(f.fecha)) + `<div class="hb"><img src="${url(f)}" alt="${LADO[f.lado]}" style="width:100%;border-radius:6px"><p>${LADO[f.lado]}. ${f.nube ? 'Guardada también en la nube.' : 'Solo en este teléfono.'}</p><button class="bt ro an" data-a="fborrar" data-x="${f.id}">Borrar foto de este teléfono</button></div>`; };
const hComp = () => { const o = i => fotos.map((f, k) => `<option value="${k}" ${k === cmp[i] ? 'selected' : ''}>${corta(f.fecha)}, ${LADO[f.lado].toLowerCase()}</option>`).join(''), [a, b] = cmp.map(i => fotos[i]); return cabH('Comparar') + `<div class="hb"><div class="comp" id="comp"><img src="${url(a)}" alt="Antes"><img src="${url(b)}" alt="Después"><span style="left:10px">Antes</span><span style="right:10px">Después</span></div><input type="range" min="0" max="100" value="50" data-i="comp" aria-label="Mover la división"><div class="dos"><label class="campo">Antes<select data-c="cmp0">${o(0)}</select></label><label class="campo">Después<select data-c="cmp1">${o(1)}</select></label></div></div>`; };
async function achicar(file) {
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try { await im.decode(); } catch { URL.revokeObjectURL(u); throw new Error('No se pudo abrir esa imagen. Prueba con una foto JPG o PNG.'); }
  const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k;
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); return new Promise(ok => c.toBlob(ok, 'image/jpeg', .85));
}
const archivo = $('#fsel') || document.body.appendChild(Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true, id: 'fsel' }));
archivo.onchange = async () => { const f = archivo.files[0]; archivo.value = ''; if (!f) return; try { const b = await achicar(f); fn = { blob: b, u: URL.createObjectURL(b), lado: fn?.lado || 'frente', fecha: hoy() }; abrir(hFoto); } catch (e) { avisar(e.message); } };

/* ---------- Niveles y retos ---------- */
const disco = i => `<svg class="disco" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${Rt.NIVELES[i].col}"/><circle cx="50" cy="50" r="47" fill="none" stroke="#0004" stroke-width="2"/><circle cx="50" cy="50" r="36" fill="none" stroke="#0003" stroke-width="7"/><circle cx="50" cy="50" r="21" fill="#cfd6dc"/><circle cx="50" cy="50" r="21" fill="none" stroke="#0005" stroke-width="2"/><text x="50" y="60.5" text-anchor="middle" fill="#15191d">${i + 1}</text></svg>`;
const barraP = (v, n) => `<span class="bp"><i style="width:${Math.min(100, v / n * 100)}%"></i></span>`;
const req = (x, izq, info, bt = '') => `<li class="req ${x.ok ? 'ok' : ''}">${izq}<span><b>${x.tit}</b>${info}</span>${bt}</li>`, tico = (ok, i = '') => `<span class="tic">${ok ? ic('ok') : i}</span>`;
const probar = x => `<button class="bt" data-a="probar" data-x="${x.id}:${x.n}">Probar</button>`, nomR = id => Rt.PROGS.find(p => p.id === id).nom;
function tiraNivel() {
  const N = Rt.NIVELES[S.nivel], q = Rt.requisitos(S), k = q.filter(x => x.ok).length, r = S.reto, h = r?.hechas.includes(hoy());
  return `<section class="sec"><button class="tira" data-a="tab" data-x="reto">${disco(S.nivel)}<span><b>Nivel ${S.nivel + 1}: ${N.nom}</b>${q.length ? `${barraP(k, q.length)}<small class="sua">${k} de ${q.length} requisitos para subir</small>` : '<small class="sua">Nivel máximo</small>'}</span>${ic('der')}</button>${r ? `<div class="fila"><span><b>${nomR(r.id)}</b><br><small class="sua">${h ? 'Entrega de hoy hecha' : `Entrega ${r.hechas.length + 1} de ${Rt.ENT}`}</small></span>${h ? '' : '<button class="bt" data-a="entrega">Hacer entrega</button>'}</div>` : ''}</section>`;
}
function vReto() {
  const N = Rt.NIVELES[S.nivel], q = Rt.requisitos(S), r = S.reto, en = r && Rt.entrega(r), hHoy = r?.hechas.includes(hoy());
  return `<section class="cartel niv">${disco(S.nivel)}<div><p>Nivel ${S.nivel + 1} de ${Rt.NIVELES.length}</p><h1>${N.nom}</h1></div><p>${N.lema}</p></section>
${q.length ? `<section class="sec"><h2>Para subir a ${Rt.NIVELES[S.nivel + 1].nom}</h2><ul class="lista">${q.map(x => req(x, tico(x.ok), x.ok ? `<small class="sua">${x.n}${x.u}, cumplido</small>` : `${barraP(x.v, x.n)}<small class="sua">${x.v} de ${x.n}${x.u}</small>`, x.id && !x.ok ? probar(x) : '')).join('')}</ul><p class="peq sua">Cuenta tu mejor serie, en una sesión o en una prueba. Una variante más difícil también vale.</p></section>` : ''}
<section class="sec"><h2>La ruta</h2><div class="esc ruta">${Rt.NIVELES.map((n, i) => `<div class="${i === S.nivel ? 'act' : i > S.nivel ? 'lej' : ''}">${disco(i)}<b>${n.nom}</b></div>`).join('')}</div></section>
<section class="sec"><h2>Retos de esta semana</h2><ul class="lista">${Rt.semanales(S).map(x => req(x, tico(x.ok), x.ok ? '<small class="sua">Logrado</small>' : `${barraP(x.v, x.n)}<small class="sua">${x.v} de ${x.n}</small>`)).join('')}</ul><p class="peq sua">Cambian cada lunes. Llevas ${plu(S.ganados.filter(k => k[0] !== 'm').length, 'reto ganado', 'retos ganados')}.</p></section>
<section class="sec"><h2>Retos de ${Rt.ENT} entregas</h2>${r ? `<div class="bloque"><h3>${nomR(r.id)}</h3><div class="ent" role="img" aria-label="${r.hechas.length} de ${Rt.ENT} entregas">${[...Array(Rt.ENT)].map((_, i) => `<i class="${i < r.hechas.length ? 'ya' : i === r.hechas.length ? 'va' : ''}">${i + 1}</i>`).join('')}</div><p>${hHoy ? 'Entrega de hoy hecha. La siguiente se abre mañana.' : `${en.fin ? 'Entrega final' : 'Hoy toca'}: <b>${en.series > 1 ? en.series + ' × ' : ''}${cant(EJID[en.id], en.meta)}</b> de ${EJID[en.id].nom.toLowerCase()}.`}</p>${hHoy ? '' : '<button class="bt am" data-a="entrega">Hacer entrega</button>'}<button class="enl" data-a="rdejar">Abandonar el reto</button></div>` : `<p>Unos minutos por entrega, máximo una al día y a tu ritmo. Lo ideal es hacerlas día de por medio.</p><ul class="lista">${Rt.progs(S).map(p => req({ tit: p.nom }, mini(P.actual(S, p.id).id), `<small class="sua">${p.txt}</small>`, `<button class="bt" data-a="aceptar" data-x="${p.id}">Aceptar</button>`)).join('')}</ul>`}</section>
<section class="sec"><h2>Marcas por conquistar</h2><ul class="lista">${Rt.marcas(S).map(m => req(m, tico(m.ok, m.abierta ? '' : ic('can')), m.ok ? '<small class="sua">Conquistada</small>' : m.abierta ? `${barraP(m.v, m.n)}<small class="sua">Tu mejor: ${m.v}</small>` : `<small class="sua">Se abre en el nivel ${m.niv}, ${Rt.NIVELES[m.niv - 1].nom}</small>`, m.abierta && !m.ok ? probar(m) : '')).join('')}</ul></section>`;
}
function corto(tipo, x) {   // prueba o entrega: calentamiento breve y al grano
  if (S.enCurso) { avisar('Primero termina la sesión que dejaste a medias.'); return verSesion(); }
  S.enCurso = { fecha: hoy(), ini: Date.now(), tipo, lista: [{ id: 'marcha', series: 1, meta: 40, desc: 10, cal: 1 }, x].map(y => ({ ...y, hechas: [] })), i: 0, fase: 'ej' }; prep(); Alm.guardar(S); verSesion();
}
function celebrar(g) {
  const n = g.filter(x => x.nivel != null).pop(), o = g.filter(x => x.t);
  abrir(() => cabH(n ? 'Subiste de nivel' : o.length > 1 ? 'Retos logrados' : 'Reto logrado') + `<div class="hb">${n ? `<div class="sube">${disco(n.nivel)}<h1>${Rt.NIVELES[n.nivel].nom}</h1><p>${Rt.NIVELES[n.nivel].lema}</p></div>` : ''}${o.length ? `<ul class="lista">${o.map(x => req({ tit: x.t, ok: 1 }, tico(1), '')).join('')}</ul>` : ''}<button class="bt am an" data-a="${n ? 'verruta' : 'cerrar'}">${n ? 'Ver lo que sigue' : 'Seguir'}</button></div>`);
  pito(660, .16); pito(880, .16, .17); pito(1320, .4, .34);
}

/* ---------- Consejos ---------- */
const vCon = () => { const l = CONSEJOS.filter(c => cat === 'todos' || c.cat === cat); return `<section class="sec" style="padding-top:12px"><h1>Consejos</h1>${chips('cat', cat, Object.entries(CATCON))}<ul class="lista">${l.map(c => `<li style="padding:16px 0"><h3 style="font-size:18px">${c.tit}</h3><p style="margin-top:4px">${c.txt}</p></li>`).join('')}</ul><p class="peq sua">Son recomendaciones generales y no reemplazan a un médico, fisioterapeuta o nutricionista.</p></section>`; };

/* ---------- Alarmas ---------- */
let permiso = '';
function hAlarmas() {
  const A = S.alarmas, px = P.alarmas(S, new Date(), 14).slice(0, 5);
  return cabH('Alarmas') + `<div class="hb"><div>${sw('aentreno', A.entreno.on, 'Entrenamiento', 'Suena en cada sesión de tu calendario.')}${A.entreno.on ? `<div class="campo" style="padding-bottom:10px">Avisar antes${chips('antes', String(A.entreno.antes), [['0', 'A la hora'], ['10', '10 min'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hora']])}</div>` : ''}${sw('apausas', A.pausas.on, 'Pausas activas', 'Dos minutos de pie durante el trabajo o el estudio.')}${A.pausas.on ? `<div class="campo" style="padding-bottom:10px">Cada${chips('cada', String(A.pausas.cada), [['60', '1 hora'], ['90', '1 h 30'], ['120', '2 horas'], ['180', '3 horas']])}</div>` : ''}${sw('afoto', A.foto.on, 'Foto del mes', 'El día 1, para comparar tu avance.')}</div>
<div class="pila"><h2>Mis alarmas</h2>${A.propias.map((p, i) => `<div class="bloque"><div class="fila"><input type="time" data-c="phora:${i}" value="${p.hora}" style="font-size:24px;font-weight:800;width:auto" aria-label="Hora"><button class="ic" data-a="pquita" data-x="${i}" aria-label="Quitar alarma">${ic('x')}</button></div><input data-c="ptxt:${i}" value="${esc(p.texto)}" placeholder="Preparar la ropa" aria-label="Nombre de la alarma">${chips('pdia:' + i, p.dias.map(String), ORD.map(d => [String(d), DL[d]]), 'dias')}${sw('pon:' + i, p.on, 'Activa')}</div>`).join('')}<button class="bt" data-a="pmas">Agregar alarma</button></div>
<div class="pila s"><h2>Próximas</h2>${px.map(a => `<div class="fila"><span>${a.tit}</span><span class="num">${DD[a.t.getDay()]} ${a.t.getDate()}, ${hhmm(a.t.getHours() * 60 + a.t.getMinutes())}</span></div>`).join('') || '<p class="sua">No hay alarmas activas.</p>'}</div>
${N ? (permiso === 'no' ? '<button class="bt am an" data-a="permiso">Permitir notificaciones</button>' : permiso === 'inexacta' ? '<p class="ojo">El teléfono puede retrasar los avisos. Permite las alarmas exactas para que suenen a tiempo.</p><button class="bt am an" data-a="exacta">Permitir alarmas exactas</button>' : '<p class="sua peq">Suenan aunque la app esté cerrada y sin internet. Abre Barra al menos cada dos semanas para renovarlas.</p>')
  : `<div class="pila"><h2>Que suenen con la app cerrada</h2><p>En esta versión los avisos suenan mientras Barra está abierta. Para lo demás, pasa tus sesiones y alarmas al calendario del teléfono: avisa sin internet.</p><button class="bt am an" data-a="ics">Pasar al calendario del teléfono</button>${'Notification' in window && Notification.permission === 'default' && !DEMO ? '<button class="bt an" data-a="permiso">Permitir notificaciones</button>' : ''}</div>`}</div>`;
}
let tProg; function programar() { if (N && S.listo) { clearTimeout(tProg); tProg = setTimeout(() => progNat().catch(e => console.warn(e)), 700); } }
async function progNat(pedir) {
  const L = N.LocalNotifications; let p = (await L.checkPermissions()).display;
  if (p !== 'granted' && (pedir || p === 'prompt')) p = (await L.requestPermissions()).display;
  if (p !== 'granted') { permiso = 'no'; return; }
  let ex = true; if (N.plataforma === 'android') ex = (await L.checkExactNotificationSetting()).exact_alarm === 'granted'; permiso = ex ? '' : 'inexacta';
  const pe = (await L.getPending()).notifications; if (pe.length) await L.cancel({ notifications: pe.map(n => ({ id: n.id })) });
  // iOS acepta 64 avisos pendientes por app; se dejan los más próximos
  const l = P.alarmas(S, new Date(), 14).slice(0, 60);
  if (l.length) await L.schedule({ notifications: l.map((a, i) => ({ id: i + 1, title: a.tit, body: a.txt, channelId: 'alarmas', isExactNotification: ex, schedule: { at: a.t, allowWhileIdle: true }, actionTypeId: a.tipo === 'entreno' ? 'ENTRENO' : 'SIMPLE', extra: { tipo: a.tipo } })) });
}
async function iniNat() {
  const L = N.LocalNotifications;
  if (N.plataforma === 'android') await L.createChannel({ id: 'alarmas', name: 'Alarmas de entrenamiento', importance: 5, visibility: 1, sound: 'alarma.wav', vibration: true });
  const pos = { id: 'posponer', title: 'Posponer 10 min' };
  await L.registerActionTypes({ types: [{ id: 'ENTRENO', actions: [{ id: 'empezar', title: 'Empezar', foreground: true }, pos] }, { id: 'SIMPLE', actions: [pos] }] });
  await L.addListener('localNotificationActionPerformed', async ({ actionId, notification: n }) => {
    if (actionId === 'posponer') await L.schedule({ notifications: [{ id: 900 + n.id % 60, title: n.title, body: n.body, channelId: 'alarmas', isExactNotification: permiso !== 'inexacta', schedule: { at: new Date(Date.now() + 6e5), allowWhileIdle: true }, actionTypeId: n.actionTypeId || 'SIMPLE' }] });
    else if (actionId === 'empezar') S.enCurso ? verSesion() : empezar();
    else { tab = 'hoy'; pintar(); }
  });
  N.App.addListener('backButton', () => { if (sesion.open) return pedirSalir(); if (hoja.open) return cerrar(); if (tab !== 'hoy') { tab = 'hoy'; return pintar(); } N.App.exitApp(); });
}
// Versión web: avisa mientras está abierta
let visto = Date.now(); function revisar() {
  if (N || !S.listo) return; const a = Date.now(), l = P.alarmas(S, new Date(visto), 1).concat(P.alarmas(S, dia(mas(hoy(), 0)), 1)).filter(x => x.t > visto && x.t <= a && a - x.t < 9e5); visto = a;
  if (!l.length || sesion.open) return; const x = l[0];
  hojaF = null; hoja.innerHTML = `<div class="alarma"><h1>${esc(x.tit)}</h1><p>${esc(x.txt)}</p>${x.tipo === 'entreno' ? '<button class="bt" data-a="empezar">Empezar</button>' : x.tipo === 'pausa' ? '<button class="bt" data-a="pausa">Hacer la pausa</button>' : ''}<div class="dos"><button class="bt" data-a="posponer">Posponer 10 min</button><button class="bt" data-a="cerrar">Listo</button></div></div>`; ultima = x;
  if (!hoja.open) hoja.showModal(); let n = 0; const s = setInterval(() => { if (++n > 20 || !hoja.querySelector('.alarma') || !hoja.open) return clearInterval(s); pito(880, .16); pito(1175, .16, .2); navigator.vibrate?.(300); }, 1100);
  if (document.hidden && 'Notification' in window && Notification.permission === 'granted') navigator.serviceWorker?.ready.then(r => r.showNotification(x.tit, { body: x.txt, icon: 'icons/icono-192.png', tag: 'barra' })).catch(() => {});
}
let ultima; setInterval(revisar, 10000);
let au; function pito(h, s, en = 0) { try { au ||= new (window.AudioContext || webkitAudioContext)(); au.resume(); const o = au.createOscillator(), g = au.createGain(), t = au.currentTime + en; o.frequency.value = h; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + s); o.connect(g).connect(au.destination); o.start(t); o.stop(t + s); } catch {} }
addEventListener('pointerdown', () => { try { au ||= new (window.AudioContext || webkitAudioContext)(); au.resume(); } catch {} }, { once: true });

async function entregar(nombre, texto, tipo) {
  if (N) { const r = await N.Filesystem.writeFile({ path: nombre, data: texto, directory: N.Directory.Cache, encoding: N.Encoding.UTF8 }); await N.Share.share({ title: nombre, files: [r.uri] }).catch(() => {}); return; }
  if (DEMO) { const d = await window.claude?.use?.('downloads').catch(() => null); if (!d) return avisar('En esta vista previa no se pueden descargar archivos.'); try { await d.save({ filename: nombre, data: new Blob([texto], { type: tipo }) }); } catch { avisar('No se guardó el archivo.'); } return; }
  const f = new File([texto], nombre, { type: tipo });
  if (matchMedia('(display-mode:standalone)').matches && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
function ics() {
  const z = d => iso(d).replace(/-/g, '') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00', q = t => t.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const pl = l => { const b = new TextEncoder(); let r = '', c = 0; for (const x of l) { const n = b.encode(x).length; if (c + n > 73) { r += '\r\n '; c = 1; } r += x; c += n; } return r; };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Barra//Calistenia//ES', 'CALSCALE:GREGORIAN'], sello = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  for (const a of P.alarmas(S, new Date(), 28, true)) { const an = Math.round((a.ini - a.t) / 6e4); L.push('BEGIN:VEVENT', `UID:${a.tipo}-${z(a.ini)}@barra`, 'DTSTAMP:' + sello, 'DTSTART:' + z(a.ini), 'DTEND:' + z(new Date(+a.ini + a.dur * 6e4)), 'SUMMARY:' + q(a.tipo === 'entreno' ? `Barra: entrenamiento de ${a.dur} min` : 'Barra: ' + a.tit), 'DESCRIPTION:' + q(a.txt), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + q(a.tit), `TRIGGER:-PT${an}M`, 'END:VALARM', 'END:VEVENT'); }
  L.push('END:VCALENDAR'); return L.map(pl).join('\r\n') + '\r\n';
}

/* ---------- Ajustes ---------- */
const hAjustes = () => cabH('Ajustes') + `<div class="hb pila l"><div class="pila"><h2>Tu cuenta</h2>${cNube()}</div><div class="pila"><h2>Sobre ti</h2>${fTi()}</div><div class="pila"><h2>Tu semana</h2>${fHorario()}</div><div class="pila"><h2>Tu entrenamiento</h2>${fEntreno()}</div><div class="pila"><h2>Tus datos</h2><p>Todo vive en este teléfono. Haz una copia si vas a cambiar de equipo.</p><div class="dos"><button class="bt" data-a="exportar">Guardar copia</button><button class="bt" data-a="importar">Abrir copia</button></div><button class="enl" style="color:var(--ro)" data-a="borrartodo">Borrar todos los datos</button></div></div>`;
const cabH = t => `<div class="hc"><h2>${esc(t)}</h2><button class="ic" data-a="cerrar" aria-label="Cerrar">${ic('x')}</button></div>`;
const hConf = (t, p, b, a, x = '') => () => cabH(t) + `<div class="hb"><p>${p}</p><button class="bt ro an" data-a="${a}" data-x="${x}">${b}</button><button class="bt an" data-a="cerrar">Cancelar</button></div>`;
const elegirArch = document.body.appendChild(Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json', hidden: true }));
elegirArch.onchange = async () => { const f = elegirArch.files[0]; elegirArch.value = ''; if (!f) return; try { poner(JSON.parse(await f.text())); avisar('Copia abierta.'); } catch { avisar('Ese archivo no es una copia de Barra.'); } };
// Revisa la copia campo por campo: puede venir de un archivo editado
function poner(d) {
  if (d?.v !== 1 || !Array.isArray(d.hist) || !d.perfil) throw new Error('Copia no válida');
  const H = /^\d\d:\d\d$/, F = /^\d{4}-\d\d-\d\d$/, B = Alm.BASE, n = (x, a) => a.includes(+x) ? +x : a[1], hh = (x, o) => H.test(x) ? x : o, ds = l => (Array.isArray(l) ? l : []).map(Number).filter(x => x >= 0 && x < 7), t = x => String(x ?? '').slice(0, 300), en = (x, o, v) => Object.hasOwn(o, x) ? x : v;
  const p = d.perfil, r = Alm.unir({ listo: true, cuenta: S.cuenta });
  r.perfil = { nombre: t(p.nombre), nivel: en(p.nivel, { basico: 1, medio: 1, alto: 1 }, 'basico'), despertar: hh(p.despertar, B.perfil.despertar), dormir: hh(p.dormir, B.perfil.dormir), dias: n(p.dias, [2, 3, 4, 5, 6]), dur: n(p.dur, [15, 30, 45]), pref: en(p.pref, { manana: 1, mediodia: 1, tarde: 1, noche: 1 }, 'manana'), barra: !!p.barra, silla: !!p.silla, festivos: !!p.festivos, bloques: (p.bloques || []).map(b => ({ tipo: en(b.tipo, { trabajo: 1, estudio: 1, otro: 1 }, 'otro'), dias: ds(b.dias), de: hh(b.de, '08:00'), a: hh(b.a, '17:00') })) };
  r.nivel = Math.min(Rt.NIVELES.length - 1, Math.max(0, Math.floor(+d.nivel) || 0)); r.ganados = (Array.isArray(d.ganados) ? d.ganados : []).map(t).slice(0, 5000);
  if (d.reto && EJID[d.reto.ej] && Rt.PROGS.some(p => p.id === d.reto.id)) r.reto = { id: d.reto.id, ej: d.reto.ej, base: +d.reto.base || 5, hechas: (d.reto.hechas || []).filter(f => F.test(f)).slice(0, Rt.ENT - 1) };
  for (const k in PATRON) if (EJID[d.paso?.[k]]?.pat === k) r.paso[k] = d.paso[k];
  r.eventos = (d.eventos || []).filter(e => F.test(e.fecha)).map(e => ({ id: uid(), fecha: e.fecha, tipo: en(e.tipo, TIPOEV, 'otro'), titulo: t(e.titulo), de: hh(e.de, ''), a: hh(e.a, '') }));
  for (const f in d.mov || {}) if (F.test(f)) r.mov[f] = d.mov[f].off ? { off: true } : { t: Math.min(1439, Math.max(0, +d.mov[f].t || 0)), dur: n(d.mov[f].dur, [15, 30, 45]) };
  r.hist = d.hist.filter(h => F.test(h.fecha)).map(h => ({ id: +h.id || uid(), fecha: h.fecha, hora: hh(h.hora, '00:00'), dur: +h.dur || 1, ...(Object.hasOwn(TIPO, h.tipo) ? { tipo: h.tipo } : {}), sens: en(h.sens, SEN, ''), nota: t(h.nota), ej: (h.ej || []).filter(e => EJID[e.id]).map(e => ({ id: e.id, series: (e.series || []).map(Number).filter(x => x > 0) })) }));
  const a = d.alarmas || {}; r.alarmas = { entreno: { on: !!a.entreno?.on, antes: +a.entreno?.antes || 0 }, pausas: { on: !!a.pausas?.on, cada: [60, 90, 120, 180].includes(+a.pausas?.cada) ? +a.pausas.cada : 120 }, foto: { on: !!a.foto?.on }, propias: (a.propias || []).map(x => ({ hora: hh(x.hora, '06:00'), dias: ds(x.dias), texto: t(x.texto), on: !!x.on })) };
  S = r; cerrar(); tab = 'hoy'; guardar();
}

/* ---------- Sesión en vivo ---------- */
let tic, vig; const C = () => S.enCurso;
function empezar(corta) {
  if (S.enCurso) return verSesion();
  const s = P.deDia(S, hoy()).ses, dur = corta ? 15 : s?.dur || S.perfil.dur;
  S.enCurso = { fecha: hoy(), ini: Date.now(), lista: P.armar(S, dur, corta ? S.hist.length : s?.n || 0).map(x => ({ ...x, hechas: [] })), i: 0, fase: 'ej' }; prep(); Alm.guardar(S); verSesion();
}
function pausa() { S.enCurso = { fecha: hoy(), ini: Date.now(), pausa: true, lista: PAUSA.map(id => ({ id, series: 1, meta: Math.min(EJID[id].min, 20), desc: 0, hechas: [] })), i: 0, fase: 'ej' }; prep(); Alm.guardar(S); verSesion(); }
function prep() { const c = C(), x = c.lista[c.i]; c.val = x.hechas.at(-1) || x.meta; c.crono = 0; }
async function verSesion() { cerrar(); pinSes(); if (!sesion.open) sesion.showModal(); try { vig = await navigator.wakeLock?.request('screen'); } catch {} clearInterval(tic); tic = setInterval(latido, 200); }
function pinSes() {
  const c = C(); if (!c) return; const x = c.lista[c.i], e = EJID[x.id], n = x.hechas.length;
  if (c.fase === 'fin') { sesion.innerHTML = finSes(); return; }
  const av = `<div class="avance">${c.lista.map((_, i) => `<i class="${i < c.i ? 'ya' : ''}"></i>`).join('')}</div>`;
  if (c.fase === 'desc') { const s = c.lista[c.sig], q = EJID[s.id]; sesion.innerHTML = `<div class="descanso"><h2>Descansa</h2><div class="reloj" id="rel"></div><p>Sigue: <b>${q.nom}</b>, ${s.series > 1 ? `serie ${s.hechas.length + 1} de ${s.series}, ` : ''}${cant(q, s.meta)}</p><div class="escena" style="width:200px;margin:auto;--fo:#ffffff70">${Figura.svg(s.id)}</div><div class="fila"><button class="bt" data-a="mas15">+15 s</button><button class="bt" data-a="saltard">Seguir ya</button></div></div>`; return latido(); }
  sesion.innerHTML = `<div class="ses"><div class="sup"><div class="fila"><b>${x.cal ? 'Calentamiento' : c.pausa ? 'Pausa activa' : c.tipo ? TIPO[c.tipo] : PATRON[e.pat]}</b><button class="ic" data-a="pedirsalir" aria-label="Salir">${ic('x')}</button></div>${av}<div class="escena">${Figura.svg(x.id)}</div></div>
<div class="med"><div class="fila"><h1 style="font-size:30px">${e.nom}</h1><button class="enl" data-a="ej" data-x="${e.id}">Cómo se hace</button></div>${x.series > 1 ? `<div class="series" aria-label="Series">${[...Array(x.series)].map((_, i) => `<i class="${i < n ? 'ya' : i === n ? 'va' : ''}">${x.hechas[i] ?? i + 1}</i>`).join('')}</div>` : ''}</div>
<div class="med" style="align-content:center">${e.u === 'seg' ? `<div class="reloj" id="rel">${c.crono ? '' : c.val}</div><p class="sua" style="text-align:center">segundos</p>` : `<div class="cta"><button class="bt" data-a="val" data-x="-1" aria-label="Menos">−</button><div><b>${c.val}</b><span>repeticiones</span></div><button class="bt" data-a="val" data-x="1" aria-label="Más">+</button></div>`}</div>
<div class="pie">${e.u === 'seg' ? c.crono ? '<button class="bt pri an" data-a="parar" style="min-height:60px;font-size:19px">Parar aquí</button>' : '<button class="bt pri an" data-a="crono" style="min-height:60px;font-size:19px">Iniciar conteo</button>' : '<button class="bt pri an" data-a="hecha" style="min-height:60px;font-size:19px">Serie hecha</button>'}<div class="dos"><button class="bt" data-a="facil" ${!x.cal && !c.pausa && !c.tipo && P.vecino(S, x.id, -1) ? '' : 'disabled'}>Más fácil</button><button class="bt" data-a="saltar">Saltar</button></div></div></div>`; latido();
}
let ulS; function latido() {
  const c = C(), r = $('#rel'); if (!c || !r) return;
  if (c.fase === 'desc') { const f = Math.ceil((c.hasta - Date.now()) / 1000); if (f <= 0) { pito(1175, .35); navigator.vibrate?.([200, 90, 200]); return aEj(); } if (f <= 3 && f !== ulS) pito(700, .1); ulS = f; r.textContent = Math.floor(f / 60) + ':' + String(f % 60).padStart(2, '0'); }
  else if (c.crono) { const f = Math.ceil((c.crono - Date.now()) / 1000); if (f > c.val) { r.textContent = f - c.val; if (f !== ulS) pito(600, .08); ulS = f; return; } if (f <= 0) { pito(1175, .4); navigator.vibrate?.(400); return hecha(c.val); } if (f <= 3 && f !== ulS) pito(700, .1); ulS = f; r.textContent = f; }
}
function aEj() { const c = C(); c.i = c.sig; c.fase = 'ej'; prep(); Alm.guardar(S); pinSes(); }
function hecha(v) { const c = C(), x = c.lista[c.i]; if (v > 0) x.hechas.push(v); sigue(x.hechas.length < x.series ? c.i : c.i + 1, x.desc); }
function sigue(i, d) { const c = C(); c.crono = 0; if (i >= c.lista.length) return c.pausa ? finPausa() : fin(); c.sig = i; if (d > 0) { c.fase = 'desc'; c.hasta = Date.now() + d * 1000; Alm.guardar(S); pinSes(); } else aEj(); }
function finPausa() { S.enCurso = null; cerrarSes(); guardar(); avisar('Pausa hecha. De vuelta a lo tuyo.'); }
function fin() {
  const c = C(); if (!c.lista.some(x => x.hechas.length)) { S.enCurso = null; cerrarSes(); guardar(); return avisar('Sesión cancelada: no hubo series.'); }
  c.fase = 'fin'; c.dur ||= Math.max(1, Math.min(180, Math.round((Date.now() - c.ini) / 6e4))); c.sens ||= ''; c.sube ||= c.tipo ? [] : c.lista.filter(x => !x.cal && x.hechas.length >= x.series && x.hechas.every(v => v >= EJID[x.id].max) && P.vecino(S, x.id, 1)).map(x => x.id); Alm.guardar(S); pinSes();
}
function finSes() {
  const c = C(), t = c.lista.filter(x => x.hechas.length && !x.cal);
  return `<div class="ses"><div class="sup"><div class="escena">${Figura.svg('dominada')}</div></div><div class="med pila l"><div class="pila s"><h1>${c.tipo === 'reto' ? 'Reto terminado' : c.tipo ? 'Prueba terminada' : 'Sesión terminada'}</h1><p>${plu(c.dur, 'minuto')} y ${plu(t.reduce((a, x) => a + x.hechas.length, 0), 'serie')}.</p></div>${c.sube.map(id => `<div class="bloque"><p>Completaste el máximo en <b>${EJID[id].nom}</b>. ¿Pasas a <b>${P.vecino(S, id, 1).nom}</b>?</p><button class="bt am" data-a="subir" data-x="${id}">Subir de nivel</button></div>`).join('')}<div class="campo">¿Cómo se sintió?${chips('sens', c.sens, Object.entries(SEN))}</div><label class="campo">Nota (opcional)<textarea data-c="notas" rows="2">${esc(c.nota)}</textarea></label></div><span></span><div class="pie"><button class="bt pri an" data-a="guardarses">Guardar</button></div></div>`;
}
function guardarSes() { const c = C(), d = new Date(c.ini); S.hist.push({ id: uid(), fecha: c.fecha, hora: hhmm(d.getHours() * 60 + d.getMinutes()), dur: c.dur, ...(c.tipo ? { tipo: c.tipo } : {}), sens: c.sens, nota: c.nota || '', ej: c.lista.map(x => ({ id: x.id, series: x.hechas })) }); S.enCurso = null; cerrarSes(); tab = c.tipo ? 'reto' : 'hoy';
  const x = c.lista.at(-1), g = []; let m = 'Guardado en tu histórico.';
  if (c.tipo === 'reto' && S.reto) {
    if (x.hechas.length < x.series) m = 'Guardado. Para sumar la entrega completa todas las series.';
    else { S.reto.hechas.push(c.fecha); if (S.reto.hechas.length >= Rt.ENT) { g.push({ t: nomR(S.reto.id) + ', completo' }); S.ganados.push('p:' + S.reto.id + ':' + c.fecha); S.reto = null; } else m = `Entrega ${S.reto.hechas.length} de ${Rt.ENT} hecha.`; }
  }
  const nv = Rt.revisar(S).concat(g); guardar(); nv.length ? celebrar(nv) : avisar(m); if (S.cuenta && navigator.onLine) sync(false); }
function cerrarSes() { clearInterval(tic); vig?.release?.().catch(() => {}); if (sesion.open) sesion.close(); }
const pedirSalir = () => C()?.fase === 'fin' ? cerrarSes() : abrir(() => cabH('¿Salir de la sesión?') + '<div class="hb"><button class="bt am an" data-a="cerrar">Seguir entrenando</button><button class="bt an" data-a="dejar">Dejar a medias y volver luego</button><button class="bt an" data-a="terminar">Terminar y guardar lo hecho</button></div>');
sesion.addEventListener('cancel', e => { e.preventDefault(); pedirSalir(); });

/* ---------- Nube ---------- */
async function sync(toque) {
  if (!S.cuenta || sinc) return; if (!navigator.onLine) return toque && avisar('Sin internet. Se copiará cuando vuelvas a tener conexión.');
  sinc = 'Copiando…'; refNube(); try { await Nube.sincronizar(S, toque, n => { sinc = `Copiando… ${plu(n, 'foto')}`; refNube(); }); S.nube.ultimo = Date.now(); Alm.guardar(S); fotos = await Alm.fotos(); if (toque) avisar('Copia al día.'); } catch (e) { if (e.existe && toque) abrir(hExiste); else if (toque) avisar(e.message); }
  sinc = ''; refNube();
}
const hExiste = () => cabH('Ya hay una copia en esta cuenta') + '<div class="hb"><p>Puedes traerla a este teléfono o reemplazarla con lo que tienes aquí.</p><button class="bt am an" data-a="rest2">Traer la copia</button><button class="bt an" data-a="reempl">Reemplazarla con lo de este teléfono</button></div>';
function refNube() { if (hojaF === hAjustes) reHoja(); else if (tab === 'prog' && subP === 'fotos') pintar(); }
addEventListener('online', () => sync(false));

/* ---------- Pintar ---------- */
const TABS = [['hoy', 'Hoy'], ['cal', 'Calendario'], ['reto', 'Retos'], ['ej', 'Ejercicios'], ['prog', 'Progreso']];
function pintar() {
  const v = { hoy: vHoy, cal: vCal, ej: vEj, prog: vProg, con: vCon, reto: vReto };
  $('#cab').hidden = $('#nav').hidden = !S.listo; if (!S.listo) { $('#vista').innerHTML = bienvenida(); $('#vista').style.paddingBottom = paso ? '' : 0; return; }
  $('#vista').style.paddingBottom = ''; $('#cab').className = tab === 'hoy' || tab === 'reto' ? 'am' : ''; $('#cab').innerHTML = `<b>Barra</b><button class="ic" data-a="alarmas" aria-label="Alarmas">${ic('camp')}</button><button class="ic" data-a="ajustes" aria-label="Ajustes">${ic('aj')}</button>`;
  const sc = [...document.querySelectorAll('#vista .esc')].map(x => x.scrollLeft); $('#vista').innerHTML = v[tab](); document.querySelectorAll('#vista .esc').forEach((x, i) => { if (sc[i]) x.scrollLeft = sc[i]; else { const a = x.querySelector('.act'); if (a) x.scrollLeft = a.offsetLeft - 18 - x.offsetLeft; } });
  $('#nav').innerHTML = TABS.map(([k, t]) => `<button data-a="tab" data-x="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(k)}${t}</button>`).join(''); grafica();
}
function abrir(f) { hojaF = f; hoja.innerHTML = f(); if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0; }
function reHoja() { if (hoja.open && hojaF) { const y = hoja.scrollTop; hoja.innerHTML = hojaF(); hoja.scrollTop = y; } }
function cerrar() { if (hoja.open) hoja.close(); hojaF = null; }
hoja.addEventListener('click', e => { if (e.target === hoja) cerrar(); }); hoja.addEventListener('close', () => { hojaF = null; });
const todo = () => { guardar(); reHoja(); };
const B = i => S.perfil.bloques[i], alt = (l, d) => l.includes(d) ? l.filter(x => x !== d) : [...l, d];
function verMov(f) { const s = P.deDia(S, f).ses; mv = { f, t: hhmm(s ? s.t : 1080), dur: s?.dur || S.perfil.dur }; abrir(hMover); }
const A = {
  tab: x => { tab = x; pintar(); scrollTo(0, 0); }, sig: () => { if (paso < 3) paso++; else { S.listo = true; tab = 'hoy'; guardar(); scrollTo(0, 0); return; } pintar(); scrollTo(0, 0); }, ant: () => { paso--; pintar(); scrollTo(0, 0); },
  async entrar(p) { if (DEMO) return avisar('El ingreso funciona en la app instalada, no en esta vista previa.'); try { S.cuenta = await Nube.entrar(p); trasEntrar(); } catch (e) { avisar(e.message || 'No se completó el ingreso.'); } },
  ejemplo, nivel: x => { S.perfil.nivel = x; todo(); }, ndias: x => { S.perfil.dias = +x; todo(); }, dur: x => { S.perfil.dur = +x; todo(); }, pref: x => { S.perfil.pref = x; todo(); },
  bmas: x => { S.perfil.bloques.push(x === 'trabajo' ? { tipo: x, dias: [1, 2, 3, 4, 5], de: '08:00', a: '17:00' } : { tipo: x, dias: [1, 2, 3, 4], de: '18:00', a: '21:00' }); todo(); }, bquita: i => { S.perfil.bloques.splice(i, 1); todo(); }, btipo: (x, i) => { B(i).tipo = x; todo(); }, bdia: (x, i) => { B(i).dias = alt(B(i).dias, +x); todo(); },
  empezar: () => { cerrar(); empezar(); }, libre: () => empezar(true), seguir: verSesion, pausa: () => { cerrar(); pausa(); }, posponer: () => { const x = ultima; cerrar(); setTimeout(() => { hoja.innerHTML = `<div class="alarma"><h1>${esc(x.tit)}</h1><p>${esc(x.txt)}</p><button class="bt" data-a="cerrar">Listo</button></div>`; if (!sesion.open && !hoja.open) hoja.showModal(); pito(880, .5); }, 6e5); },
  dia: x => { calF = x; pintar(); }, modo: x => { calM = !!x; pintar(); }, nav: x => { if (calM) { const d = dia(calF); calF = iso(new Date(d.getFullYear(), d.getMonth() + +x, 1)); } else calF = mas(calF, 7 * x); pintar(); },
  evnuevo: () => { ev = { fecha: calF, tipo: 'examen', titulo: '', de: '', a: '' }; abrir(hEvento); }, evtipo: x => { ev.tipo = x; reHoja(); }, evguardar: () => { if (!!ev.de !== !!ev.a) return avisar('Pon la hora de inicio y la de fin, o deja las dos vacías.'); S.eventos.push({ id: uid(), ...ev }); cerrar(); guardar(); }, evquita: x => { S.eventos = S.eventos.filter(e => e.id != x); guardar(); },
  pasar: x => { S.mov[hoy()] = { t: +x, dur: P.deDia(S, hoy()).ses.dur }; guardar(); avisar('Sesión a las ' + hhmm(+x) + '.'); }, mover: verMov, probar: x => { const [id, n] = x.split(':'); corto('prueba', { id, series: 1, meta: +n, desc: 0 }); }, aceptar: x => { S.reto = Rt.nuevo(S, x); guardar(); avisar('Reto aceptado. La primera entrega está lista.'); }, entrega: () => corto('reto', Rt.entrega(S.reto)), verruta: () => { cerrar(); tab = 'reto'; pintar(); scrollTo(0, 0); },
  rdejar: () => abrir(hConf('¿Abandonar el reto?', 'Pierdes el avance de este reto. Tu histórico y tu nivel no cambian.', 'Abandonar reto', 'rdejar2')), rdejar2: () => { S.reto = null; cerrar(); guardar(); }, mvd: x => { mv.dur = +x; reHoja(); }, mvguardar: () => { S.mov[mv.f] = { t: P.min(mv.t), dur: mv.dur }; cerrar(); guardar(); avisar('Sesión a las ' + mv.t + '.'); }, mvoff: () => { S.mov[mv.f] = { off: true }; cerrar(); guardar(); }, mvauto: () => { delete S.mov[mv.f]; cerrar(); guardar(); },
  ej: x => abrir(() => hEj(x)), nivelar: x => { S.paso[EJID[x].pat] = x; guardar(); cerrar(); avisar(EJID[x].nom + ' ya está en tu rutina.'); },
  subp: x => { subP = x; pintar(); }, verh: x => abrir(() => hHist(x)), hborrar: x => abrir(hConf('¿Borrar esta sesión?', 'Sale de tu histórico y de tus marcas.', 'Borrar sesión', 'hborrar2', x)), hborrar2: x => { S.hist = S.hist.filter(h => h.id != x); cerrar(); guardar(); },
  fnueva: () => archivo.click(), flado: x => { fn.lado = x; reHoja(); }, async fguardar() { try { await Alm.ponFoto({ id: uid(), fecha: fn.fecha, lado: fn.lado, blob: fn.blob, nube: null }); } catch { return avisar('No hay espacio para guardar la foto.'); } URL.revokeObjectURL(fn.u); fotos = await Alm.fotos(); cerrar(); pintar(); avisar('Foto guardada.'); if (S.nube.fotos) sync(false); },
  fver: x => abrir(() => hVer(x)), fborrar: x => abrir(hConf('¿Borrar la foto?', 'Se borra de este teléfono. Si ya se subió, la copia en la nube se queda allá.', 'Borrar foto', 'fborrar2', x)), async fborrar2(x) { await Alm.quitaFoto(+x); fotos = await Alm.fotos(); cerrar(); pintar(); }, comparar: () => { cmp = [0, fotos.length - 1]; abrir(hComp); },
  cat: x => { cat = x; pintar(); }, alarmas: async () => { abrir(hAlarmas); if (N) { await progNat().catch(() => {}); if (hojaF === hAlarmas) reHoja(); } }, antes: x => { S.alarmas.entreno.antes = +x; todo(); }, cada: x => { S.alarmas.pausas.cada = +x; todo(); },
  pmas: () => { S.alarmas.propias.push({ hora: '06:00', dias: [1, 2, 3, 4, 5], texto: '', on: true }); todo(); }, pquita: i => { S.alarmas.propias.splice(i, 1); todo(); }, pdia: (x, i) => { const p = S.alarmas.propias[i]; p.dias = alt(p.dias, +x); todo(); },
  async permiso() { if (N) { await progNat(true); if (permiso === 'no') avisar('Actívalas en los ajustes del teléfono, en Barra, Notificaciones.'); } else await Notification.requestPermission(); reHoja(); }, async exacta() { await N.LocalNotifications.changeExactNotificationSetting(); await progNat(); reHoja(); },
  ics: () => { const n = P.alarmas(S, new Date(), 28, true).length; if (!n) return avisar('No hay sesiones para pasar.'); entregar('barra-sesiones.ics', ics(), 'text/calendar'); },
  ajustes: () => abrir(hAjustes), cerrar, exportar: () => { const { cuenta, enCurso, ...d } = S; entregar(`barra-copia-${hoy()}.json`, JSON.stringify(d), 'application/json'); }, importar: () => elegirArch.click(), borrartodo: () => abrir(hConf('¿Borrar todo?', 'Se borran el histórico, el calendario, las alarmas y las fotos de este teléfono. No se puede deshacer.', 'Borrar todo', 'borrartodo2')),
  async borrartodo2() { if (S.cuenta) await Nube.salir(S.cuenta); await Alm.borrar(); if (N) { const L = N.LocalNotifications, q = (await L.getPending()).notifications; if (q.length) await L.cancel({ notifications: q }); } S = Alm.unir({}); P.limpiar(); fotos = []; paso = 0; cerrar(); pintar(); },
  sync: () => sync(true), rest: () => abrir(hConf('¿Recuperar la copia?', 'Lo que hay en este teléfono se reemplaza por la copia de la nube. Las fotos no cambian.', 'Recuperar copia', 'rest2')), async rest2() { cerrar(); try { poner(await Nube.restaurar(S)); S.nube.ultimo = Date.now(); Alm.guardar(S); avisar('Copia recuperada.'); } catch (e) { avisar(e.message); } },
  reempl: () => { S.nube.ultimo = 1; cerrar(); sync(true); },
  async salir() { await Nube.salir(S.cuenta); S.cuenta = null; S.nube = { fotos: false, ultimo: null }; todo(); },
  val: x => { C().val = Math.max(1, C().val + +x); pinSes(); }, hecha: () => hecha(C().val), crono: () => { const c = C(); c.crono = Date.now() + (c.val + 3) * 1000; pinSes(); }, parar: () => { const c = C(); hecha(Math.max(0, Math.min(c.val, Math.floor(c.val - (c.crono - Date.now()) / 1000)))); },
  saltar: () => sigue(C().i + 1, 0), facil: () => { const c = C(), x = c.lista[c.i], e = P.vecino(S, x.id, -1); if (!e) return; const nv = { ...x, id: e.id, meta: P.actual(S, e.pat) ? Math.round((e.min + e.max) / 2) : e.min, series: x.series - x.hechas.length, hechas: [] }; if (x.hechas.length) { x.series = x.hechas.length; c.lista.splice(++c.i, 0, nv); } else c.lista[c.i] = nv; prep(); pinSes(); }, mas15: () => { C().hasta += 15000; latido(); }, saltard: aEj, pedirsalir: pedirSalir, dejar: () => { cerrar(); cerrarSes(); pintar(); }, terminar: () => { cerrar(); fin(); },
  sens: x => { C().sens = x; pinSes(); }, subir: x => { S.paso[EJID[x].pat] = P.vecino(S, x, 1).id; C().sube = C().sube.filter(y => y !== x); P.limpiar(); Alm.guardar(S); pinSes(); avisar('Desde la próxima sesión: ' + EJID[S.paso[EJID[x].pat]].nom + '.'); }, guardarses: guardarSes
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [k, i] = b.dataset.a.split(':'); A[k]?.(b.dataset.x, i); });
const M = {
  nombre: v => S.perfil.nombre = v.trim().slice(0, 40), despertar: v => v && (S.perfil.despertar = v), dormir: v => v && (S.perfil.dormir = v), festivos: v => S.perfil.festivos = v, barra: v => S.perfil.barra = v, silla: v => S.perfil.silla = v, bde: (v, i) => v && (B(i).de = v), ba: (v, i) => v && (B(i).a = v),
  evtit: v => ev.titulo = v.trim(), evde: v => ev.de = v, eva: v => ev.a = v, mvt: v => v && (mv.t = v), ffecha: v => v && (fn.fecha = v), ejg: v => ejG = v, cmp0: v => cmp[0] = +v, cmp1: v => cmp[1] = +v, nfotos: v => { S.nube.fotos = v; if (v) setTimeout(() => sync(true)); },
  aentreno: v => S.alarmas.entreno.on = v, apausas: v => S.alarmas.pausas.on = v, afoto: v => S.alarmas.foto.on = v, phora: (v, i) => v && (S.alarmas.propias[i].hora = v), ptxt: (v, i) => S.alarmas.propias[i].texto = v.trim(), pon: (v, i) => S.alarmas.propias[i].on = v, notas: v => C().nota = v.trim()
};
document.addEventListener('change', e => { const [k, i] = (e.target.dataset.c || '').split(':'); if (!M[k]) return; M[k](e.target.type === 'checkbox' ? e.target.checked : e.target.value, i); if (k === 'notas') return Alm.guardar(S); if (['evtit', 'evde', 'eva', 'mvt', 'ffecha'].includes(k)) return; if (/^(nombre|despertar|dormir|bde|ba|ptxt)$/.test(k)) { guardar(S.listo); return; } todo(); });
document.addEventListener('input', e => { if (e.target.dataset.i === 'comp') $('#comp').style.setProperty('--x', e.target.value + '%'); });
function trasEntrar() { if (!S.perfil.nombre) S.perfil.nombre = (S.cuenta.nombre || '').split(' ')[0]; if (!S.listo && paso === 0) paso = 1; todo(); avisar('Entraste como ' + S.cuenta.correo + '.'); Nube.hayCopia(S).then(h => { if (h) abrir(hExiste); }).catch(() => {}); }

function ejemplo() {
  S = Alm.unir({ listo: true, perfil: { nombre: 'Andrés', nivel: 'medio', bloques: [{ tipo: 'trabajo', dias: [1, 2, 3, 4, 5], de: '08:00', a: '17:00' }, { tipo: 'estudio', dias: [1, 2, 3], de: '18:00', a: '21:30' }], despertar: '05:15', dormir: '22:45', dias: 4, barra: true, pref: 'manana' }, paso: { empuje: 'flexion', barra: 'supina', pierna: 'zancada', hombro: 'pica', core: 'plancha' } });
  const f0 = hoy(), l = P.lunes(f0); S.eventos = [{ id: 1, fecha: mas(l, 3), tipo: 'examen', titulo: 'Parcial de cálculo', de: '18:00', a: '20:00' }, { id: 2, fecha: mas(l, 12), tipo: 'viaje', titulo: 'Paseo familiar', de: '', a: '' }];
  for (let i = 63; i > 0; i--) { const f = mas(f0, -i), w = dia(f).getDay(), k = Math.floor((63 - i) / 9); if (![1, 3, 5, 6].includes(w) || i % 13 === 0) continue; const c = i % 3 === 0; S.hist.push({ id: 1e6 + i, fecha: f, hora: w === 6 ? '09:10' : '05:40', dur: c ? 16 : 31, sens: 'justo', nota: '', ej: [{ id: 'flexion', series: [6 + k, 6 + k, 5 + k] }, { id: 'supina', series: [3 + (k >> 1), 3 + (k >> 1), 3] }, { id: 'zancada', series: [8 + k, 8 + k, 8] }, ...(c ? [] : [{ id: 'plancha', series: [25 + 4 * k, 25 + 4 * k, 20 + 4 * k] }])] }); }
  Rt.revisar(S); S.reto = { id: 'pierna', ej: 'zancada', base: 14, hechas: [9, 7, 5, 3].map(n => mas(f0, -n)) }; tab = 'hoy'; guardar(); scrollTo(0, 0); avisar('Andrés y su histórico son de ejemplo. Bórralos en Ajustes.');
}

/* ---------- Arranque ---------- */
Alm.fotos().then(l => { fotos = l; if (l.length && S.listo && tab === 'prog') pintar(); }).catch(() => {});
if (S.hist.length && !S.ganados.length) { Rt.revisar(S); Alm.guardar(S); }
if (!N && !DEMO) try { const c = await Nube.regreso(); if (c) { S.cuenta = c; trasEntrar(); } } catch (e) { setTimeout(() => avisar(e.message), 300); }
pintar();
if (N) { await iniNat().catch(e => console.warn(e)); programar(); } else if (!DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (S.cuenta) sync(false);
let ultDia = hoy(); document.addEventListener('visibilitychange', () => { if (document.hidden) return; revisar(); programar(); if (sesion.open) navigator.wakeLock?.request('screen').then(w => vig = w).catch(() => {}); if (hoy() !== ultDia) { ultDia = hoy(); P.limpiar(); if (S.listo) pintar(); } });
})().catch(e => { document.querySelector('#vista').innerHTML = '<section class="sec"><h1>No se pudo abrir Barra</h1><p>Cierra la app y vuelve a abrirla. Si sigue igual, envía este mensaje:</p><p id="fallo"></p></section>'; document.querySelector('#fallo').textContent = e && (e.message || e); console.error(e); });
