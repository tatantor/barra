// Ingreso con Google o Microsoft y copia en Google Drive u OneDrive.
// Solo pide permiso para la carpeta de la app: no puede ver el resto de tus archivos.
(() => {
const C = window.BARRA_CONFIG || { google: {}, microsoft: {} }, N = () => window.Nativo;
const GS = 'https://www.googleapis.com/auth/drive.file', MS = 'openid profile email offline_access User.Read Files.ReadWrite.AppFolder';
const MSU = 'https://login.microsoftonline.com/common/oauth2/v2.0/', KT = 'barra.token', RED = 'co.barra.calistenia://auth/microsoft';
const leer = () => { try { return JSON.parse(localStorage.getItem(KT)); } catch { return null; } };
const poner = t => { try { t ? localStorage.setItem(KT, JSON.stringify(t)) : localStorage.removeItem(KT); } catch {} };
const vence = s => Date.now() + ((+s || 3600) - 120) * 1000;
const falta = p => new Error(`El acceso con ${p === 'google' ? 'Google' : 'Microsoft'} todavía no está activado. Por ahora toca Usar sin cuenta: después podrás conectar tu cuenta en Ajustes sin perder nada.`);
const listo = p => p === 'google' ? !!(N() ? N().plataforma === 'ios' ? C.google.ios : C.google.web : C.google.web) : !!C.microsoft.id;
const pedir = async (url, tok, op = {}) => {
  const r = await fetch(url, { ...op, headers: { Authorization: 'Bearer ' + tok, ...op.headers } });
  if (!r.ok) { const e = new Error(r.status === 401 ? 'La sesión venció. Vuelve a entrar.' : 'La nube respondió con error ' + r.status); e.st = r.status; throw e; }
  return r;
};
let ini; const nativoIni = () => ini ||= N().SocialLogin.initialize({
  ...(C.google.web || C.google.ios ? { google: { webClientId: C.google.web, iOSClientId: C.google.ios, mode: 'online' } } : {}),
  ...(C.microsoft.id ? { oauth2: { microsoft: { appId: C.microsoft.id, authorizationBaseUrl: MSU + 'authorize', accessTokenEndpoint: MSU + 'token', redirectUrl: RED, scope: MS, pkceEnabled: true, androidUseCustomTabs: true } } } : {})
});
const gis = () => window.google?.accounts?.oauth2 ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => no(new Error('No se pudo abrir Google. Revisa tu conexión.')); document.head.append(s); });
async function googleWeb(correo) {
  await gis();
  return new Promise((ok, no) => google.accounts.oauth2.initTokenClient({
    client_id: C.google.web, scope: 'openid email profile ' + GS, login_hint: correo, prompt: correo ? '' : 'select_account',
    callback: r => r.error ? no(new Error('Google no completó el ingreso.')) : !google.accounts.oauth2.hasGrantedAllScopes(r, GS) ? no(new Error('Falta marcar el permiso de Drive en la ventana de Google.')) : ok({ prov: 'google', t: r.access_token, v: vence(r.expires_in) }),
    error_callback: e => no(new Error(e.type === 'popup_closed' ? 'Cerraste la ventana de Google antes de terminar.' : 'El navegador bloqueó la ventana de Google.'))
  }).requestAccessToken());
}
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const aqui = () => location.origin + location.pathname.replace(/index\.html$/, '');
async function msIr() {
  const ver = b64(crypto.getRandomValues(new Uint8Array(48))), est = b64(crypto.getRandomValues(new Uint8Array(12)));
  localStorage.setItem('barra.ms', JSON.stringify({ ver, est }));
  const ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ver)));
  location.href = MSU + 'authorize?' + new URLSearchParams({ client_id: C.microsoft.id, response_type: 'code', redirect_uri: aqui(), scope: MS, code_challenge: ch, code_challenge_method: 'S256', state: est, prompt: 'select_account' });
  return new Promise(() => {});
}
async function msToken(d) {
  const r = await fetch(MSU + 'token', { method: 'POST', body: new URLSearchParams({ client_id: C.microsoft.id, scope: MS, ...d }) }), j = await r.json();
  if (!r.ok) throw new Error('Microsoft no completó el ingreso.');
  return { prov: 'microsoft', t: j.access_token, v: vence(j.expires_in), r: j.refresh_token || d.refresh_token };
}
async function quien(tk) {
  if (tk.prov === 'google') { const j = await (await pedir('https://www.googleapis.com/oauth2/v3/userinfo', tk.t)).json(); return { prov: 'google', nombre: j.name || '', correo: j.email || '' }; }
  const j = await (await pedir('https://graph.microsoft.com/v1.0/me', tk.t)).json(); return { prov: 'microsoft', nombre: j.displayName || '', correo: j.mail || j.userPrincipalName || '' };
}
async function googleNat() {
  await nativoIni();
  const { result: r } = await N().SocialLogin.login({ provider: 'google', options: { scopes: ['email', 'profile', GS] } });
  if (!r.accessToken?.token) throw new Error('Google no dio permiso para guardar en Drive.');
  return { prov: 'google', t: r.accessToken.token, v: vence(3600), quien: { prov: 'google', nombre: r.profile?.name || '', correo: r.profile?.email || '' } };
}
const deOauth = (r, viejo) => ({ prov: 'microsoft', t: r.accessToken?.token, v: vence(r.expiresIn), r: r.refreshToken || viejo });
async function entrar(p) {
  if (!listo(p)) throw falta(p);
  if (!navigator.onLine) throw new Error('El primer ingreso necesita internet. Después la app funciona sin conexión.');
  let tk;
  if (p === 'google') tk = N() ? await googleNat() : await googleWeb();
  else if (N()) { await nativoIni(); tk = deOauth((await N().SocialLogin.login({ provider: 'oauth2', options: { providerId: 'microsoft' } })).result); }
  else return msIr();
  const q = tk.quien || await quien(tk); delete tk.quien; poner(tk); return q;
}
// Al volver de Microsoft en la versión web
async function regreso() {
  const q = new URLSearchParams(location.search); if (!q.has('state') || !(q.has('code') || q.has('error'))) return null;
  let g; try { g = JSON.parse(localStorage.getItem('barra.ms')); localStorage.removeItem('barra.ms'); } catch {}
  history.replaceState(null, '', aqui());
  if (!g || g.est !== q.get('state')) return null;
  if (q.has('error')) throw new Error('Microsoft no completó el ingreso.');
  const tk = await msToken({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: aqui(), code_verifier: g.ver });
  const c = await quien(tk); poner(tk); return c;
}
async function token(cuenta, toque) {
  let tk = leer(); if (tk && tk.prov === cuenta.prov && tk.v > Date.now()) return tk.t;
  if (cuenta.prov === 'microsoft' && tk?.r) {
    if (N()) { await nativoIni(); tk = deOauth(await N().SocialLogin.refreshToken({ provider: 'oauth2', providerId: 'microsoft', refreshToken: tk.r }), tk.r); }
    else tk = await msToken({ grant_type: 'refresh_token', refresh_token: tk.r });
  } else if (cuenta.prov === 'google' && toque) { tk = N() ? await googleNat() : await googleWeb(cuenta.correo); delete tk.quien; }
  else throw new Error('Toca Sincronizar para renovar el permiso.');
  poner(tk); return tk.t;
}
const DR = 'https://www.googleapis.com/drive/v3/files', GR = 'https://graph.microsoft.com/v1.0/me/drive/special/approot', CARP = 'Barra - Avances';
async function buscar(t, q) { return (await (await pedir(`${DR}?fields=files(id,name)&q=${encodeURIComponent(q + ' and trashed=false')}`, t)).json()).files; }
let carpeta;
async function carp(t) {
  if (carpeta) return carpeta;
  const l = await buscar(t, `name='${CARP}' and mimeType='application/vnd.google-apps.folder'`);
  return carpeta = l[0]?.id || (await (await pedir(DR + '?fields=id', t, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: CARP, mimeType: 'application/vnd.google-apps.folder' }) })).json()).id;
}
async function subir(prov, t, nombre, blob, id) {
  if (prov === 'microsoft') return (await (await pedir(`${GR}:/${encodeURIComponent(nombre)}:/content`, t, { method: 'PUT', headers: { 'Content-Type': blob.type }, body: blob })).json()).id;
  const lim = 'barra' + Date.now(), meta = id ? {} : { name: nombre, parents: [await carp(t)] };
  const body = new Blob([`--${lim}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${lim}\r\nContent-Type: ${blob.type}\r\n\r\n`, blob, `\r\n--${lim}--`]);
  return (await (await pedir(`https://www.googleapis.com/upload/drive/v3/files${id ? '/' + id : ''}?uploadType=multipart&fields=id`, t, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + lim }, body })).json()).id;
}
const ARCH = 'barra-datos.json';
async function copiaEn(p, t) {
  if (p === 'google') return (await buscar(t, `name='${ARCH}'`))[0]?.id || null;
  try { return (await (await pedir(`${GR}:/${ARCH}`, t)).json()).id; } catch (e) { if (e.st === 404) return null; throw e; }
}
const hayCopia = async S => !!await copiaEn(S.cuenta.prov, await token(S.cuenta, false));
async function sincronizar(S, toque, avance) {
  const p = S.cuenta.prov, t = await token(S.cuenta, toque), id = await copiaEn(p, t); let n = 0;
  // Teléfono nuevo: nunca pisa una copia anterior sin preguntar
  if (id && !S.nube.ultimo) { const e = new Error('Ya hay una copia en esta cuenta.'); e.existe = true; throw e; }
  if (S.nube.fotos) for (const f of await Alm.fotos()) if (f.nube !== p) {
    await subir(p, t, `${f.fecha}_${f.lado}_${f.id}.jpg`, f.blob); f.nube = p; await Alm.ponFoto(f); avance?.(++n);
  }
  const { cuenta, enCurso, ...d } = S;
  await subir(p, t, ARCH, new Blob([JSON.stringify(d)], { type: 'application/json' }), id);
  return n;
}
async function restaurar(S) {
  const p = S.cuenta.prov, t = await token(S.cuenta, true); let r;
  if (p === 'google') { const l = await buscar(t, `name='${ARCH}'`); if (!l[0]) throw new Error('No hay una copia guardada en esta cuenta.'); r = await pedir(`${DR}/${l[0].id}?alt=media`, t); }
  else try { r = await pedir(`${GR}:/${ARCH}:/content`, t); } catch (e) { throw e.st === 404 ? new Error('No hay una copia guardada en esta cuenta.') : e; }
  return r.json();
}
async function salir(cuenta) {
  const tk = leer(); poner(null); carpeta = null;
  try { if (N()) { await nativoIni(); await N().SocialLogin.logout(cuenta.prov === 'google' ? { provider: 'google' } : { provider: 'oauth2', providerId: 'microsoft' }); } else if (tk?.prov === 'google' && window.google) google.accounts.oauth2.revoke(tk.t); } catch {}
}
window.Nube = { listo, hayCopia, entrar, regreso, sincronizar, restaurar, salir };
})();
