// Todo se guarda en el teléfono. Datos en localStorage con copia en IndexedDB; fotos en IndexedDB.
(() => {
const K = 'barra.v1';
const BASE = {
  v: 1, listo: false, cuenta: null,
  perfil: { nombre: '', nivel: 'basico', bloques: [], despertar: '06:00', dormir: '22:30', dias: 3, dur: 30, pref: 'manana', barra: false, silla: true, festivos: true },
  nivel: 0, ganados: [], reto: null, paso: {}, eventos: [], mov: {}, hist: [], enCurso: null,
  alarmas: { entreno: { on: true, antes: 15 }, pausas: { on: false, cada: 120 }, foto: { on: true }, propias: [] },
  nube: { fotos: false, ultimo: null }
};
let bd; const abrir = () => bd ||= new Promise((ok, no) => {
  const r = indexedDB.open('barra', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('fotos', { keyPath: 'id' }); r.result.createObjectStore('kv'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
// Algunos navegadores dejan la base sin responder: no se espera más de ms
const plazo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('El almacenamiento no responde')), ms))]);
const tx = async (s, modo, fn) => { const d = await abrir(); return new Promise((ok, no) => { const t = d.transaction(s, modo), q = fn(t.objectStore(s)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };
const unir = o => { const r = structuredClone(BASE); for (const k in o) r[k] = o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && BASE[k] && typeof BASE[k] === 'object' ? { ...r[k], ...o[k] } : o[k]; return r; };
window.Alm = {
  BASE, unir,
  async cargar() {
    let o = null; try { o = JSON.parse(localStorage.getItem(K)); } catch {}
    if (!o) try { o = await plazo(tx('kv', 'readonly', s => s.get(K)), 1500); } catch {}
    try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch {}
    return unir(o || {});
  },
  guardar(S) {
    let ok = true; try { localStorage.setItem(K, JSON.stringify(S)); } catch { ok = false; }
    tx('kv', 'readwrite', s => s.put(JSON.parse(JSON.stringify(S)), K)).catch(() => { if (!ok) console.warn('No se pudo guardar'); });
  },
  fotos: () => tx('fotos', 'readonly', s => s.getAll()).then(l => l.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id)),
  ponFoto: f => tx('fotos', 'readwrite', s => s.put(f)),
  quitaFoto: id => tx('fotos', 'readwrite', s => s.delete(id)),
  async borrar() { try { localStorage.removeItem(K); } catch {} await tx('kv', 'readwrite', s => s.clear()).catch(() => {}); await tx('fotos', 'readwrite', s => s.clear()).catch(() => {}); }
};
})();
