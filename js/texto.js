// html`...` escapa todo valor inserido; só o que passa por cru() entra como marcação.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);
class Cru { constructor(s) { this.s = s; } toString() { return this.s; } }
export const cru = s => new Cru(String(s));
const val = v => v instanceof Cru ? v.s : Array.isArray(v) ? v.map(val).join('') : v === false || v == null ? '' : esc(v);
export const html = (p, ...v) => cru(p.reduce((a, s, i) => a + val(v[i - 1]) + s));
export const plano = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const linhas = s => String(s ?? '').split('\n').map(l => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean);
export const mencoes = s => [...String(s ?? '').matchAll(/\[\[([^\[\]\n]+)\]\]/g)].map(m => plano(m[1]));

// Formatação leve: ## título, - lista, > citação, **negrito**, *itálico*, [[outro registro]]
export function rico(s, achar) {
  const emLinha = t => esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[\[([^\[\]\n]+)\]\]/g, (_, t) => {
      const id = achar(t.replace(/&(amp|lt|gt|quot|#39);/g, m => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[m]));
      return id ? `<a href="#ver-${esc(id)}">${t}</a>` : `<span class="falta" title="Ainda não existe registro com este título">${t}</span>`;
    });
  return cru(String(s ?? '').split(/\n{2,}/).map(b => {
    const ls = b.split('\n').filter(l => l.trim());
    if (!ls.length) return '';
    if (/^#{1,3} /.test(ls[0])) return `<h3>${emLinha(ls[0].replace(/^#+ /, ''))}</h3>` + (ls.length > 1 ? rico(ls.slice(1).join('\n'), achar) : '');
    if (ls.every(l => /^\s*[-*•] /.test(l))) return `<ul>${ls.map(l => `<li>${emLinha(l.replace(/^\s*[-*•] /, ''))}</li>`).join('')}</ul>`;
    if (ls.every(l => /^\s*\d+[.)] /.test(l))) return `<ol>${ls.map(l => `<li>${emLinha(l.replace(/^\s*\d+[.)] /, ''))}</li>`).join('')}</ol>`;
    if (ls.every(l => l.startsWith('>'))) return `<blockquote>${ls.map(l => emLinha(l.replace(/^>\s?/, ''))).join('<br>')}</blockquote>`;
    return `<p>${ls.map(emLinha).join('<br>')}</p>`;
  }).join(''));
}
