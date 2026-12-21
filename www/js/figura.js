// Dibuja a la persona en cada ejercicio. Cada pose guarda hombro (s), cadera (h), mano (m), pie (f)
// y hacia dónde doblan codo (e) y rodilla (k); codos y rodillas se calculan solos.
(() => {
const BR = 13.5, PI = 17.5;
function doblar(a, b, l, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), 2 * l - .01) || .01;
  const an = Math.atan2(dy, dx), g = Math.acos(d / (2 * l)) * dir;
  const j = [a[0] + l * Math.cos(an + g), a[1] + l * Math.sin(an + g)];
  return [j, [a[0] + d * Math.cos(an), a[1] + d * Math.sin(an)]];
}
const mix = (p, q, t) => p && q ? [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t] : p;
const n = v => v.toFixed(1), P = ps => 'M' + ps.map(p => n(p[0]) + ' ' + n(p[1])).join('L');
const PROP = {
  suelo: '',
  barra: '<path class="metal" d="M-900 8H1020"/><path class="moleteado" d="M-900 8H1020"/>',
  pared: '<path class="obj" d="M90 -10V92"/>',
  pared2: '<path class="obj" d="M86 -10V92"/>',
  silla: '<path class="obj" d="M74 71H100M78 71V92M96 71V92"/>',
  sillaIzq: '<path class="obj" d="M8 71H36M12 71V92M32 71V92"/>',
  sillaAtras: '<path class="obj" d="M12 69H41M16 69V92M37 69V92M14 69V46"/>',
  asiento: '<path class="obj" d="M22 75H46M26 75V92M42 75V92"/>',
  mesa: '<path class="obj" d="M46 50H92M88 50V92"/>',
  mesaSilla: '<path class="obj" d="M46 50H88M100 71H122M104 71V92M118 71V92"/>',
  paralelas: '<path class="metal" d="M30 57H92M36 57V92M86 57V92"/>',
  tacos: '<path class="obj" d="M53 91V86H63V91"/>'
};
const G = {
  pared:{o:'pared',a:{s:[62,35],h:[53,59],m:[88,36],f:[40,91],e:1,k:1},b:{s:[74,42],h:[59.6,63],m:[88,39],f:[40,91]}},
  inclinada:{o:'silla',a:{s:[78,46],h:[60,65],m:[82,70],f:[36,90],e:1,k:1},b:{s:[87,57],h:[65,71],m:[82,70],f:[36,90]}},
  rodillas:{a:{s:[70,66],h:[48.5,80],m:[72,91],f:[22,79],e:1,k:-1},b:{s:[76,82],h:[51,86],m:[72,91],f:[22,79]}},
  flexion:{a:{s:[74,65],h:[50,75],m:[76,91],f:[18,89],e:1,k:1},b:{s:[77,81],h:[52,84],m:[76,91],f:[18,89]}},
  diamante:{a:{s:[74,65],h:[50,75],m:[71,91],f:[18,89],e:1,k:1},b:{s:[78,81],h:[52,84],m:[71,91],f:[18,89]}},
  declinada:{o:'sillaIzq',a:{s:[82,66],h:[56,67],m:[82,91],f:[22,68],e:1,k:1},b:{s:[81,81],h:[55.5,76],m:[82,91],f:[22,68]}},
  fondosilla:{o:'sillaAtras',a:{s:[43,42],h:[47,67],m:[40,68],f:[75,88],e:1,k:-1},b:{s:[43,55],h:[49,80],m:[40,68],f:[75,88]}},
  pica:{a:{s:[68,76],h:[48,60],m:[88,91],f:[34,91],e:-1,k:-1},b:{s:[72,82],h:[52,63],m:[88,91],f:[34,91]}},
  paralelas:{o:'paralelas',a:{s:[60,30],h:[58,56],m:[60,56],f:[46,84],e:1,k:-1},b:{s:[67,43],h:[58,67],m:[60,56],f:[42,86]}},
  pino:{o:'pared2',a:{s:[70,65],h:[74,39],m:[70,91],f:[82,5],e:1,k:1},b:{s:[68,76],h:[74,51],m:[70,91],f:[82,17]}},
  superman:{a:{s:[70,87],h:[45,88],m:[96,89],f:[11,89],e:1,k:1},b:{s:[69,80],h:[45,88],m:[93,71],f:[12,79]}},
  remo:{o:'mesa',a:{s:[52,77],h:[77,83],m:[55,51],f:[110,90],e:1,k:-1},b:{s:[55,63],h:[78,74],m:[55,51],f:[110,90]}},
  remopies:{o:'mesaSilla',a:{s:[50,75],h:[76,73],m:[55,51],f:[110,68],e:1,k:-1},b:{s:[54,62],h:[79,66],m:[55,51],f:[110,68]}},
  colgado:{o:'barra',v:[13,34,30]},
  negativa:{o:'barra',v:[15,14,34]},
  supina:{o:'barra',v:[9,34.5,14]},
  dominada:{o:'barra',v:[19,32.5,14]},
  dominadaL:{o:'barra',a:{s:[58,34],h:[56,60],m:[62,8],f:[90,57],e:1,k:-1},b:{s:[55,16],h:[53,42],m:[62,8],f:[87,39]}},
  asilla:{o:'asiento',a:{s:[58,32],h:[57,57],m:[66,56],f:[60,91],e:1,k:-1},b:{s:[53,48],h:[39,70],m:[78,52],f:[60,91]}},
  sentadilla:{a:{s:[58,32],h:[57,57],m:[66,56],f:[60,91],e:1,k:-1},b:{s:[56,56],h:[39,76],m:[81,58],f:[60,91]}},
  zancada:{a:{s:[57,37],h:[57,62],m:[60,62],f:[76,91],f2:[37,90],e:1,k:-1,k2:-1},b:{s:[57,49],h:[56,75],m:[60,74],f:[76,91],f2:[31,90]}},
  bulgara:{o:'sillaIzq',a:{s:[60,33],h:[57,58],m:[63,58],f:[64,91],f2:[29,68],e:1,k:-1,k2:-1},b:{s:[60,48],h:[53,73],m:[64,72],f:[64,91],f2:[29,68]}},
  cajonuna:{o:'asiento',a:{s:[58,32],h:[57,57],m:[80,46],f:[60,91],f2:[80,82],e:1,k:-1,k2:-1},b:{s:[53,48],h:[39,70],m:[78,52],f:[60,91],f2:[73,76]}},
  pistol:{a:{s:[58,32],h:[57,57],m:[82,42],f:[60,91],f2:[82,80],e:1,k:-1,k2:-1},b:{s:[60,60],h:[44,80],m:[86,60],f:[60,91],f2:[78,77]}},
  puente:{a:{s:[32,87],h:[57,88],m:[56,91],f:[80,91],e:1,k:-1},b:{s:[32,87],h:[56,74],m:[56,91],f:[80,91]}},
  puenteuna:{a:{s:[32,87],h:[57,88],m:[56,91],f:[80,91],f2:[91,76],e:1,k:-1,k2:-1},b:{s:[32,87],h:[56,74],m:[56,91],f:[80,91],f2:[88,58]}},
  plancharod:{a:{s:[70,77.5],h:[47,82],m:[83,91],f:[20,79],e:1,k:-1},b:{s:[70,77],h:[47,80.5],m:[83,91],f:[20,79]}},
  plancha:{a:{s:[70,77.5],h:[45,82],m:[83,91],f:[11,90],e:1,k:1},b:{s:[70,77],h:[45,80.5],m:[83,91],f:[11,90]}},
  piernastumbado:{a:{s:[38,87],h:[64,88],m:[62,91],f:[98,86],e:-1,k:-1},b:{s:[38,87],h:[64,88],m:[62,91],f:[68,54]}},
  hollow:{a:{s:[44,81],h:[68,88],m:[19,75],f:[101,79],e:1,k:-1},b:{s:[45,79],h:[68,88],m:[20,70],f:[100,75]}},
  lsit:{o:'tacos',a:{s:[57,61],h:[57,84],m:[58,86],f:[91,84],e:1,k:-1},b:{s:[57,60],h:[57,83],m:[58,86],f:[91,80]}},
  perro:{a:{s:[68,75],h:[48,59],m:[88,91],f:[34,91],e:-1,k:-1},b:{s:[66,76],h:[47,58],m:[88,91],f:[33,91]}},
  flexor:{a:{s:[56,50],h:[54,75],m:[60,25],f:[78,91],f2:[24,90],e:1,k:-1,k2:-1},b:{s:[60,53],h:[57,78],m:[60,27],f:[78,91],f2:[24,90]}},
  marcha:{a:{s:[58,32],h:[57,57],m:[72,50],f:[60,91],f2:[72,82],e:-1,k:-1,k2:-1},b:{s:[58,31],h:[57,57],m:[52,56],f:[60,91],f2:[66,64]}},
  estirar:{a:{s:[58,32],h:[57,57],m:[64,57],f:[59,91],e:-1,k:-1},b:{s:[58,31],h:[57,57],m:[59,5],f:[59,91]}},
  profunda:{a:{s:[55,57],h:[41,78],m:[74,70],f:[60,91],e:1,k:-1},b:{s:[53,56],h:[41,79],m:[73,69],f:[60,91]}}
};
const brazo = (s, c, m) => `<path class="bi" d="${P([s, c])}"/><path class="ante" d="${P([s, c, m])}"/>`;
const pierna = (h, r, f, x = '') => `<g class="${x}"><path class="muslo" d="${P([h, r])}"/><path class="tibia" d="${P([h, r, f])}"/></g>`;
// De frente, colgado de la barra: v = [separación de manos, altura de hombros al inicio, al final]
function frente([w, a, b], t) {
  const y = a + (b - a) * t, X = 60; let r = '';
  for (const d of [-1, 1]) {
    const [c, m] = doblar([X + d * 7, y], [X + d * w, 8], BR, d), [k, f] = doblar([X + d * 3, y + 25], [X + d * 7, y + 58], PI, d * -1);
    r += pierna([X + d * 4, y + 25], k, f) + brazo([X + d * 8, y + 2], c, m);
  }
  const T = [[-9, 0], [-10.5, 6], [-6, 19], [-6.5, 26], [6.5, 26], [6, 19], [10.5, 6], [9, 0]].map(p => [X + p[0], y + p[1]]);
  return `${r}<path class="torso" d="${P(T)}Z"/><path class="cuello" d="${P([[X, y], [X, y - 5]])}"/><circle class="cabeza" cx="${X}" cy="${n(y - 9.5)}" r="5.6"/>`;
}
function cuerpo(g, t) {
  if (g.v) return frente(g.v, t);
  const A = g.a, B = g.b, q = k => mix(A[k], B[k], t);
  const s = q('s'), h = q('h'), [c, m] = doblar(s, q('m'), BR, A.e), [r, f] = doblar(h, q('f'), PI, A.k);
  const L = Math.hypot(s[0] - h[0], s[1] - h[1]) || 1;
  const cab = [s[0] + (s[0] - h[0]) / L * 10, s[1] + (s[1] - h[1]) / L * 10];
  let otra = '';
  if (A.f2) { const [r2, f2] = doblar(h, q('f2'), PI, A.k2 || A.k); otra = pierna(h, r2, f2, 'atras'); }
  const u = [(h[0] - s[0]) / L, (h[1] - s[1]) / L], q2 = (t, w) => [s[0] + u[0] * L * t - u[1] * w, s[1] + u[1] * L * t + u[0] * w];
  const T = [q2(-.04, 3), q2(.22, 5.6), q2(.68, 3.4), q2(1.04, 4.2), q2(1.04, -4.2), q2(.68, -3.2), q2(.22, -5), q2(-.04, -3)];
  return `${otra}<path class="torso" d="${P(T)}Z"/><path class="cuello" d="${P([s, cab])}"/>${pierna(h, r, f)}${brazo(s, c, m)}<circle class="cabeza" cx="${n(cab[0])}" cy="${n(cab[1])}" r="5.6"/>`;
}
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
window.Figura = {
  existe: id => id in G,
  // mov: se anima mientras esté en pantalla
  svg(id, mov = true, sin = false, t = mov ? 0 : .5) {
    const g = G[id]; if (!g) return '';
    return `<svg class="fig" viewBox="-2 -8 124 104" aria-hidden="true" ${mov ? `data-fig="${id}"` : ''}>${sin ? '' : `<path class="piso" d="M-900 94H1020"/>${PROP[g.o || 'suelo']}`}<g>${cuerpo(g, t)}</g></svg>`;
  }
};
let ult = 0;
function paso(ms) {
  requestAnimationFrame(paso);
  if (ms - ult < 33 || document.hidden) return; ult = ms;
  const vivos = document.querySelectorAll('svg[data-fig]'); if (!vivos.length) return;
  const f = (ms % 3200) / 3200, t = quieto.matches ? .5 : (1 - Math.cos(f * 2 * Math.PI)) / 2, e = t * t * (3 - 2 * t);
  for (const v of vivos) v.lastElementChild.innerHTML = cuerpo(G[v.dataset.fig], e);
}
requestAnimationFrame(paso);
})();
