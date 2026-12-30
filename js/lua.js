// Fase da lua calculada no aparelho (termos principais de Meeus, cap. 48).
const rad = g => g * Math.PI / 180, mod = g => ((g % 360) + 360) % 360;
export function angulo(data) { // 0 nova, 90 quarto crescente, 180 cheia, 270 quarto minguante
  const T = (data.getTime() / 864e5 + 2440587.5 - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, L = 134.9633964 + 477198.8675055 * T;
  const s = x => Math.sin(rad(x));
  return mod(D + 6.289 * s(L) - 2.1 * s(M) + 1.274 * s(2 * D - L) + 0.658 * s(2 * D) + 0.214 * s(2 * L) + 0.11 * s(D));
}
export const iluminacao = a => (1 - Math.cos(rad(a))) / 2;
const PRINCIPAIS = ['Lua nova', 'Quarto crescente', 'Lua cheia', 'Quarto minguante'];
const ENTRE = ['Crescente côncava', 'Crescente gibosa', 'Minguante gibosa', 'Minguante côncava'];
export function nome(data) {
  const i = new Date(data); i.setHours(0, 0, 0, 0);
  const f = new Date(i); f.setDate(f.getDate() + 1);
  const a = Math.floor(angulo(i) / 90), b = Math.floor(angulo(f) / 90);
  return a !== b ? PRINCIPAIS[b] : ENTRE[Math.floor(angulo(data) / 90)];
}
export function proximas(data, n = 4) {
  const r = []; let t = data.getTime(), q = Math.floor(angulo(data) / 90);
  while (r.length < n) {
    const u = t + 36e5, k = Math.floor(angulo(new Date(u)) / 90);
    if (k !== q) {
      let a = t, b = u;
      while (b - a > 6e4) { const m = (a + b) / 2; Math.floor(angulo(new Date(m)) / 90) === q ? a = m : b = m; }
      r.push({ nome: PRINCIPAIS[k], data: new Date(b) }); q = k;
    }
    t = u;
  }
  return r;
}
// Contorno da parte iluminada, num disco de raio r centrado em 0,0.
export function contorno(a, r, sul) {
  const c = Math.cos(rad(a)), direita = (a < 180) !== sul;
  const d = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.max(Math.abs(c) * r, .01)} ${r} 0 0 ${c > 0 ? 0 : 1} 0 ${-r}Z`;
  return { d, espelho: direita ? '' : 'scale(-1 1)' };
}
export const regente = d => ['Sol', 'Lua', 'Marte', 'Mercúrio', 'Júpiter', 'Vênus', 'Saturno'][d.getDay()];
