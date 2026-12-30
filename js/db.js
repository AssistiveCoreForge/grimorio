// Armazenamento local (IndexedDB). Nada aqui sai do aparelho.
let aberto;
function abrir() {
  return aberto ??= new Promise((ok, erro) => {
    const r = indexedDB.open('grimorio', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('registros', { keyPath: 'id' });
      r.result.createObjectStore('imagens', { keyPath: 'id' });
    };
    r.onsuccess = () => {
      r.result.onversionchange = () => r.result.close();
      ok(r.result);
    };
    r.onerror = () => { aberto = null; erro(r.error); };
  });
}
// Executa fn numa transação e só resolve quando os dados estão gravados.
async function tx(lojas, modo, fn) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const t = db.transaction(lojas, modo);
    const pedido = fn(...[].concat(lojas).map(l => t.objectStore(l)));
    t.oncomplete = () => ok(pedido?.result);
    t.onabort = t.onerror = () => erro(t.error);
  });
}
export const listar = () => tx('registros', 'readonly', s => s.getAll());
export const gravar = r => tx('registros', 'readwrite', s => s.put(r));
export const apagar = id => tx('registros', 'readwrite', s => s.delete(id));
export const imagem = id => tx('imagens', 'readonly', s => s.get(id));
export const imagens = () => tx('imagens', 'readonly', s => s.getAll());
export const idsImagens = () => tx('imagens', 'readonly', s => s.getAllKeys());
export const gravarImagem = i => tx('imagens', 'readwrite', s => s.put(i));
export const apagarImagem = id => tx('imagens', 'readwrite', s => s.delete(id));
export const gravarTudo = (rs, is) => tx(['registros', 'imagens'], 'readwrite', (a, b) => {
  rs.forEach(r => a.put(r)); is.forEach(i => b.put(i));
});
export const limpar = () => tx(['registros', 'imagens'], 'readwrite', (a, b) => { a.clear(); b.clear(); });
