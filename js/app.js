import { TIPOS, ORIGENS } from './tipos.js';
import * as db from './db.js';
import * as lua from './lua.js';
import { html, cru, esc, plano, linhas, mencoes, rico } from './texto.js';
import { exemplos } from './exemplos.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
// A prévia no claude.ai roda dentro de um quadro, onde não há instalação nem download.
const PREVIA = window.self !== window.top;
const guarda = {
  ler(k, p = null) { try { return JSON.parse(localStorage.getItem('grimorio:' + k)) ?? p; } catch { return p; } },
  por(k, v) { try { localStorage.setItem('grimorio:' + k, JSON.stringify(v)); return true; } catch { return false; } },
  tirar(k) { try { localStorage.removeItem('grimorio:' + k); } catch {} },
  chaves() { try { return Object.keys(localStorage).filter(k => k.startsWith('grimorio:')).map(k => k.slice(9)); } catch { return []; } },
};
const dois = n => String(n).padStart(2, '0');
const dia = (d = new Date()) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const novoId = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
const dataLonga = d => d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const dataCurta = d => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
const dataDe = (d, h) => new Date(`${d}T${h || '12:00'}`);
const sul = () => guarda.ler('hemisferio', 'sul') === 'sul';
const conta = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

let registros = [], indice = new Map();
const achar = id => registros.find(r => r.id === id);
const porTitulo = t => registros.find(r => plano(r.titulo) === plano(t))?.id;
const icone = t => cru(`<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${TIPOS[t].icone}</svg>`);
const textoDe = r => {
  if (!indice.has(r.id)) indice.set(r.id, plano([r.titulo, TIPOS[r.tipo].nome, ...Object.values(r.campos), r.notas, r.tags.join(' '), r.onde].join(' \n ')));
  return indice.get(r.id);
};
const ordemData = r => r.tipo === 'diario' && r.campos.data ? r.campos.data + (r.campos.hora || '') : dia(new Date(r.criado));
const parados = l => l.sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR', { numeric: true }));
function vizinhos(r) {
  const saida = new Set(r.ligacoes), t = plano(r.titulo);
  for (const m of mencoes([r.notas, ...Object.values(r.campos)].join('\n'))) { const id = porTitulo(m); if (id) saida.add(id); }
  for (const o of registros) if (o.ligacoes.includes(r.id) || mencoes([o.notas, ...Object.values(o.campos)].join('\n')).includes(t)) saida.add(o.id);
  saida.delete(r.id);
  return [...saida].map(achar).filter(Boolean);
}
async function recarregar() { registros = (await db.listar()).filter(r => TIPOS[r.tipo]); indice.clear(); }
const canal = 'BroadcastChannel' in window ? new BroadcastChannel('grimorio') : null;
if (canal) canal.onmessage = async () => { await recarregar(); if (!$('#ficha')) mostrar(false); };
const mudou = () => { canal?.postMessage(1); guarda.por('mudancas', guarda.ler('mudancas', 0) + 1); };

// Avisos e diálogos
let relogio;
function avisar(texto, acao, fn, tempo = acao ? 9000 : 4000) {
  clearTimeout(relogio);
  const a = $('#aviso');
  a.innerHTML = html`<span>${texto}</span>${acao && html`<button type="button">${acao}</button>`}`.s;
  if (acao) $('button', a).onclick = () => { a.innerHTML = ''; fn(); };
  if (tempo) relogio = setTimeout(() => a.innerHTML = '', tempo);
}
function confirmar(titulo, texto, sim) {
  const d = $('#dialogo');
  d.innerHTML = html`<form method="dialog"><h2>${titulo}</h2><p>${texto}</p><div class="acoes"><button value="nao" autofocus>Cancelar</button><button class="forte" value="sim">${sim}</button></div></form>`.s;
  d.returnValue = ''; d.showModal();
  return new Promise(ok => d.onclose = () => ok(d.returnValue === 'sim'));
}

// Lua
function desenhoLua(data, grande) {
  const a = lua.angulo(data), c = lua.contorno(a, 100, sul());
  const mares = `<g ${sul() ? 'transform="rotate(180)"' : ''}><path d="M-52 -46C-30 -72 0 -62 -4 -38C-8 -16 -34 -10 -48 -22C-58 -30 -60 -38 -52 -46Z"/><path d="M12 -48C28 -58 44 -46 40 -32C36 -20 18 -22 12 -30Z"/><path d="M30 -18C48 -26 62 -10 56 4C48 18 34 12 28 2Z"/><path d="M-82 -8C-66 -16 -46 -4 -48 18C-50 40 -66 44 -76 30C-84 18 -90 0 -82 -8Z"/><path d="M-34 24C-18 14 0 24 -4 40C-10 54 -30 52 -38 42Z"/><circle cx="70" cy="-34" r="9"/><circle cx="14" cy="66" r="5"/><circle cx="-14" cy="4" r="4"/></g>`;
  if (!grande) return cru(`<svg class="luinha" viewBox="-104 -104 208 208" aria-hidden="true"><circle r="100" class="sombra"/><path d="${c.d}" transform="${c.espelho}" class="luz"/></svg>`);
  const idade = a / 360, riscos = Array.from({ length: 120 }, (_, i) => {
    const g = i * 3, m = i % 30 === 0, p = i % 5 === 0;
    return `<line y1="${m ? -122 : p ? -128 : -131}" y2="-137" transform="rotate(${g})"/>`;
  }).join('');
  const fases = [0, 45, 90, 135, 180, 225, 270, 315].map(f => {
    const q = lua.contorno(f, 8, sul()), g = (sul() ? -f : f) * Math.PI / 180;
    return `<g transform="translate(${Math.sin(g) * 153} ${-Math.cos(g) * 153})"><circle r="8" class="sombra"/><path d="${q.d}" transform="${q.espelho}" class="luz"/><circle r="8" class="aro"/></g>`;
  }).join('');
  return cru(`<svg class="lua" viewBox="-168 -168 336 336" role="img" aria-label="${esc(lua.nome(data))}, ${Math.round(lua.iluminacao(a) * 100)}% iluminada">
    <defs><radialGradient id="g-luz" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#fff6f0"/><stop offset="1" stop-color="#dcbcb2"/></radialGradient><clipPath id="c-luz"><path d="${c.d}" transform="${c.espelho}"/></clipPath></defs>
    <circle r="166" class="fora"/><circle r="140" class="dentro"/><g class="riscos">${riscos}</g>${fases}
    <circle r="112" class="noite"/><circle r="100" class="sombra"/><g class="mar-escuro">${mares}</g>
    <g clip-path="url(#c-luz)"><circle r="101" fill="url(#g-luz)"/><g class="mar">${mares}</g></g>
    <path class="ponteiro" d="M0 -119L6 -107H-6Z" transform="rotate(${(sul() ? -1 : 1) * idade * 360})"/></svg>`);
}

// Peças
const resumo = r => {
  const c = r.campos, p = [c.classe, c.categoria, c.tradicao, c.autor, c.finalidade, c.intencao, c.dominios, c.significado, c.definicao, c.pratica, r.notas].filter(Boolean);
  return p.slice(0, 2).join('. ').replace(/\[\[|\]\]|\*\*|^#+ /gm, '').replace(/\s+/g, ' ').slice(0, 150);
};
const linha = r => html`<li><a class="linha" href="#ver-${r.id}">${icone(r.tipo)}<span class="miolo"><strong>${r.titulo}</strong><span>${resumo(r)}</span></span>
  <span class="lado">${r.tipo === 'diario' && r.campos.data ? html`${desenhoLua(dataDe(r.campos.data, r.campos.hora))}${dataCurta(dataDe(r.campos.data))}` : TIPOS[r.tipo].nome}${r.favorito && html`<b class="fav" title="Favorito">★<i class="oculto">Favorito</i></b>`}</span></a></li>`;
const faixaExemplos = () => registros.some(r => r.exemplo) ? html`<p class="nota">${PREVIA ? 'Esta é uma prévia: não guarde aqui registros de verdade. ' : ''}O acervo contém registros de exemplo. <button class="link" data-acao="tirar-exemplos">Remover exemplos</button></p>` : PREVIA ? html`<p class="nota">Esta é uma prévia: não guarde aqui registros de verdade.</p>` : '';

// Telas
function inicio() {
  const agora = new Date(), prox = lua.proximas(agora, 4), n = {};
  registros.forEach(r => n[r.tipo] = (n[r.tipo] || 0) + 1);
  const recentes = [...registros].sort((a, b) => b.alterado.localeCompare(a.alterado)).slice(0, 5), favs = parados(registros.filter(r => r.favorito));
  const pend = guarda.ler('mudancas', 0);
  return html`<section class="ceu"><div class="ceu-in">${desenhoLua(agora, true)}
    <div><h1 tabindex="-1">${lua.nome(agora)}</h1><p class="hoje">${dataLonga(agora)}, dia regido ${({ Sol: 'pelo Sol', Lua: 'pela Lua' })[lua.regente(agora)] || 'por ' + lua.regente(agora)}. ${Math.round(lua.iluminacao(lua.angulo(agora)) * 100)}% do disco iluminado.</p>
    <ol class="fases">${prox.map(p => html`<li>${desenhoLua(p.data)}<strong>${p.data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</strong><span>${p.nome}</span></li>`)}</ol>
    <form id="busca-inicio" class="busca" role="search"><label class="oculto" for="q0">Buscar no acervo</label><input id="q0" type="search" placeholder="Buscar nome, erva, tradição…" autocomplete="off"><button class="forte">Buscar</button></form></div></div></section>
  <div class="corpo">${faixaExemplos()}
    ${!PREVIA && pend >= 10 && html`<p class="nota">${pend} mudanças desde o último backup. <a href="#ajustes">Fazer backup</a></p>`}
    <section><h2>Acervo</h2><ul class="tipos">${Object.entries(TIPOS).map(([k, t]) => html`<li><a href="#tipo-${k}">${icone(k)}<strong>${t.plural}</strong><span>${t.resumo}</span><b>${n[k] || 0}</b></a></li>`)}</ul></section>
    ${registros.length ? html`<div class="duas"><section><h2>Alterados por último</h2><ul class="lista">${recentes.map(linha)}</ul></section>
      <section><h2>Favoritos</h2>${favs.length ? html`<ul class="lista">${favs.map(linha)}</ul>` : html`<p class="vazio">Marque um registro como favorito para tê-lo à mão aqui.</p>`}</section></div>`
      : html`<section class="comeco"><h2>As páginas estão em branco</h2><p>Comece por algo que você já conhece bem: uma entidade, uma erva, o último ritual que fez.</p><p class="acoes"><a class="botao forte" href="#novo">Criar o primeiro registro</a><button data-acao="por-exemplos">Ver com exemplos</button></p></section>`}
  </div>`;
}

const filtro = { q: '', tag: '', origem: '', fav: false, ordem: 'titulo' };
function resultados(tipo) {
  const ps = plano(filtro.q).split(/\s+/).filter(Boolean);
  const l = registros.filter(r => (!tipo || r.tipo === tipo) && (!filtro.tag || r.tags.includes(filtro.tag)) && (!filtro.origem || r.origem === filtro.origem) && (!filtro.fav || r.favorito) && ps.every(p => textoDe(r).includes(p)));
  if (tipo === 'diario') return l.sort((a, b) => ordemData(b).localeCompare(ordemData(a)));
  if (filtro.ordem === 'recente') return l.sort((a, b) => b.alterado.localeCompare(a.alterado));
  parados(l);
  return ps.length ? l.sort((a, b) => plano(b.titulo).includes(ps[0]) - plano(a.titulo).includes(ps[0])) : l;
}
function pintarLista(tipo) {
  const l = resultados(tipo), filtrado = filtro.q || filtro.tag || filtro.origem || filtro.fav;
  $('#achados').innerHTML = html`<p class="conta" role="status">${conta(l.length, 'registro', 'registros')}${filtrado && html` <button class="link" data-acao="limpar-filtro">Limpar filtros</button>`}</p>
    ${l.length ? html`<ul class="lista">${l.map(linha)}</ul>` : html`<div class="comeco"><p>${filtrado ? 'Nada encontrado com esses filtros.' : 'Nenhum registro aqui ainda.'}</p><p><a class="botao" href="#novo${tipo ? '-' + tipo : ''}">${tipo ? TIPOS[tipo].artigo : 'Novo registro'}</a></p></div>`}`.s;
}
function acervo(tipo) {
  const tags = [...new Set(registros.filter(r => !tipo || r.tipo === tipo).flatMap(r => r.tags))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  if (filtro.tag && !tags.includes(filtro.tag)) filtro.tag = '';
  return html`<div class="corpo"><div class="cabeca"><h1 tabindex="-1">${tipo ? TIPOS[tipo].plural : 'Acervo'}</h1><a class="botao forte" href="#novo${tipo ? '-' + tipo : ''}">${tipo ? TIPOS[tipo].artigo : 'Novo registro'}</a></div>
    <nav class="fichas" aria-label="Tipos"><a href="#acervo" ${!tipo && cru('aria-current="page"')}>Tudo</a>${Object.entries(TIPOS).map(([k, t]) => html`<a href="#tipo-${k}" ${k === tipo && cru('aria-current="page"')}>${t.plural}</a>`)}</nav>
    <div class="filtros"><label class="largo">Buscar<input id="q" type="search" value="${filtro.q}" autocomplete="off"></label>
      <label>Etiqueta<select id="f-tag"><option value="">Todas</option>${tags.map(t => html`<option ${t === filtro.tag && 'selected'}>${t}</option>`)}</select></label>
      <label>Origem<select id="f-origem"><option value="">Todas</option>${Object.entries(ORIGENS).map(([k, v]) => html`<option value="${k}" ${k === filtro.origem && 'selected'}>${v}</option>`)}</select></label>
      ${tipo !== 'diario' && html`<label>Ordem<select id="f-ordem"><option value="titulo">Título</option><option value="recente" ${filtro.ordem === 'recente' && 'selected'}>Alteração</option></select></label>`}
      <label class="caixa"><input id="f-fav" type="checkbox" ${filtro.fav && 'checked'}>Só favoritos</label></div>
    <div id="achados"></div></div>`;
}

function campoLido([k, rotulo, fmt], v, r) {
  if (!v) return '';
  if (k === 'data' || k === 'hora') return '';
  let c;
  if (fmt === 'linhas') c = html`<ul>${linhas(v).map(l => html`<li>${l}</li>`)}</ul>`;
  else if (fmt === 'passos') c = html`<ol class="passos">${linhas(v).map(l => html`<li>${rico(l, porTitulo)}</li>`)}</ol>`;
  else if (fmt === 'url') c = /^https?:\/\//i.test(v) ? html`<a href="${v}" target="_blank" rel="noopener noreferrer">${v}</a>` : html`${v}`;
  else c = rico(v, porTitulo);
  return html`<div class="campo ${fmt === 'texto' || fmt === 'url' ? 'curto' : 'longo'} c-${k}"><h2>${rotulo}</h2><div>${c}</div></div>`;
}
function ver(r) {
  const t = TIPOS[r.tipo], viz = vizinhos(r), cs = t.campos.map(c => [c, campoLido(c, r.campos[c[0]], r)]).filter(c => c[1]);
  const curtos = cs.filter(([c]) => ['texto', 'url'].includes(c[2])).map(c => c[1]), longos = cs.filter(([c]) => !['texto', 'url'].includes(c[2])).map(c => c[1]);
  const quando = r.tipo === 'diario' && r.campos.data && dataDe(r.campos.data, r.campos.hora);
  return html`<article class="ficha"><header class="rosto"><div class="rosto-in"><a class="volta" href="#tipo-${r.tipo}">${t.plural}</a>
      <h1 tabindex="-1">${r.titulo}</h1>
      ${quando && html`<p class="quando">${desenhoLua(quando)}<span>${dataLonga(quando)} de ${quando.getFullYear()}${r.campos.hora && ', ' + r.campos.hora}. ${lua.nome(quando)}.</span></p>`}
      <div class="acoes"><a class="botao" href="#editar-${r.id}">Editar</a><button data-acao="favorito" aria-pressed="${r.favorito}">${r.favorito ? '★ Favorito' : '☆ Favoritar'}</button><button data-acao="apagar">Apagar</button></div></div>${icone(r.tipo)}</header>
    <div class="corpo ler"><div class="principal">${r.imagens.length > 0 && html`<div class="imagens">${r.imagens.map((id, i) => html`<a data-img="${id}"><img alt="Imagem ${i + 1} de ${r.titulo}"></a>`)}</div>`}
      ${longos}${r.notas && html`<div class="campo longo"><h2>Notas</h2><div>${rico(r.notas, porTitulo)}</div></div>`}
      ${!longos.length && !r.notas && !r.imagens.length && html`<p class="vazio">Só os dados básicos por enquanto. <a href="#editar-${r.id}">Completar o registro</a></p>`}</div>
    <aside>${curtos}
      ${(r.origem || r.onde) && html`<div class="campo curto"><h2>Origem da informação</h2><div>${r.origem && html`<p>${ORIGENS[r.origem]}</p>`}${r.onde && html`<p>${r.onde}</p>`}</div></div>`}
      ${r.tags.length > 0 && html`<div class="campo curto"><h2>Etiquetas</h2><p class="tags">${r.tags.map(x => html`<button data-tag="${x}">${x}</button>`)}</p></div>`}
      ${viz.length > 0 && html`<div class="campo curto"><h2>Ligado a</h2><ul class="ligados">${viz.map(v => html`<li><a href="#ver-${v.id}">${icone(v.tipo)}<span>${v.titulo}</span></a></li>`)}</ul></div>`}
      <p class="datas">Criado em ${dataCurta(new Date(r.criado))}. Alterado em ${dataCurta(new Date(r.alterado))}.</p></aside></div></article>`;
}

const escolher = () => html`<div class="corpo"><h1 tabindex="-1">O que você quer registrar?</h1><ul class="tipos">${Object.entries(TIPOS).map(([k, t]) => html`<li><a href="#novo-${k}">${icone(k)}<strong>${t.nome}</strong><span>${t.resumo}</span></a></li>`)}</ul></div>`;

// Formulário, com rascunho salvo a cada mudança
let form = null;
const vazio = tipo => ({ id: novoId(), tipo, titulo: '', campos: tipo === 'diario' ? { data: dia(), hora: '' } : {}, notas: '', tags: [], ligacoes: [], imagens: [], origem: '', onde: '', favorito: false });
function abrirForm(tipo, orig) {
  const chave = 'rascunho:' + (orig ? orig.id : 'novo-' + tipo), r = guarda.ler(chave);
  form = { chave, orig, novo: !orig, recuperado: !!r, sujo: !!r, reg: r || structuredClone(orig || vazio(tipo)) };
  return telaForm();
}
function entrada([k, rotulo, fmt, ajuda], v = '') {
  const id = 'c-' + k, lista = Array.isArray(ajuda);
  const dica = lista ? '' : ajuda || { linhas: 'Um item por linha', passos: 'Um passo por linha. A numeração é automática.' }[fmt];
  const c = fmt === 'longo' || fmt === 'linhas' || fmt === 'passos' ? html`<textarea id="${id}" data-campo="${k}" rows="${fmt === 'passos' ? 5 : 3}">${cru('\n')}${v}</textarea>`
    : html`<input id="${id}" data-campo="${k}" type="${{ data: 'date', hora: 'time', url: 'url' }[fmt] || 'text'}" value="${v}" ${lista && cru(`list="l-${k}"`)} autocomplete="off">${lista && html`<datalist id="l-${k}">${ajuda.map(o => html`<option value="${o}">`)}</datalist>`}`;
  return html`<label class="${['longo', 'linhas', 'passos'].includes(fmt) ? 'largo' : ''}">${rotulo}${c}${dica && html`<small>${dica}</small>`}</label>`;
}
function telaForm() {
  const { reg: r, novo } = form, t = TIPOS[r.tipo], todas = [...new Set(registros.flatMap(x => x.tags))];
  return html`<form id="ficha" class="corpo editar" novalidate><h1 tabindex="-1">${novo ? t.artigo : 'Editar ' + t.nome.toLowerCase()}</h1>
    ${form.recuperado && html`<p class="nota">Rascunho não salvo recuperado. <button type="button" class="link" data-acao="descartar">Descartar</button></p>`}
    <label class="titulo">Título<input id="titulo" value="${r.titulo}" autocomplete="off" aria-describedby="erro"></label><p id="erro" class="erro" role="alert"></p>
    <div class="grade">${t.campos.map(c => entrada(c, r.campos[c[0]]))}
      <label class="largo">Notas<textarea id="notas" rows="8">${cru('\n')}${r.notas}</textarea><small>Use [[Título]] para citar outro registro, **negrito**, *itálico*, - para listas e ## para subtítulos.</small></label></div>
    <fieldset><legend>Imagens</legend><div id="imgs" class="imagens"></div><label class="botao arquivo">Adicionar imagens<input id="arq" type="file" accept="image/*" multiple></label></fieldset>
    <fieldset><legend>Ligar a outros registros</legend><div id="ligs" class="tags"></div><label>Procurar registro<input id="lig-q" type="search" autocomplete="off"></label><ul id="lig-r" class="ligados"></ul></fieldset>
    <div class="grade"><label>Etiquetas<input id="tags" value="${r.tags.join(', ')}" autocomplete="off"><small>Separe por vírgula${todas.length ? '. Já usadas: ' + todas.slice(0, 8).join(', ') : ''}</small></label>
      <label>Origem da informação<select id="origem"><option value="">Não informada</option>${Object.entries(ORIGENS).map(([k, v]) => html`<option value="${k}" ${k === r.origem && 'selected'}>${v}</option>`)}</select></label>
      <label class="largo">Onde encontrei<input id="onde" value="${r.onde}" autocomplete="off"><small>Livro e página, pessoa, aula, sonho</small></label></div>
    <div class="acoes fixas"><button class="forte">Salvar</button><button type="button" data-acao="cancelar">Cancelar</button><span id="estado" role="status"></span></div></form>`;
}
const lerTags = s => [...new Map(s.split(/[,;\n]/).map(t => t.trim().toLowerCase()).filter(Boolean).map(t => [t, t])).values()];
function colher() {
  const r = form.reg;
  r.titulo = $('#titulo').value; r.notas = $('#notas').value; r.onde = $('#onde').value; r.origem = $('#origem').value; r.tags = lerTags($('#tags').value);
  $$('[data-campo]').forEach(e => r.campos[e.dataset.campo] = e.value);
}
let esperaRascunho;
function rascunhar(ja) {
  clearTimeout(esperaRascunho);
  if (!form || !$('#ficha')) return;
  form.sujo = true;
  const f = () => { if (!form || !$('#ficha')) return; colher(); $('#estado').textContent = guarda.por(form.chave, form.reg) ? 'Rascunho guardado' : ''; };
  ja ? f() : esperaRascunho = setTimeout(f, 300);
}
addEventListener('pagehide', () => { if (form?.sujo) rascunhar(true); });
const urls = new Map();
async function urlImagem(id) {
  if (!urls.has(id)) { const i = await db.imagem(id); if (!i) return ''; urls.set(id, URL.createObjectURL(i.blob)); }
  return urls.get(id);
}
function pintarImagens() {
  $('#imgs').innerHTML = form.reg.imagens.map((id, i) => html`<figure data-img="${id}"><img alt="Imagem ${i + 1}"><button type="button" data-tirar-img="${id}">Remover</button></figure>`.s).join('');
  carregarImagens();
}
const carregarImagens = () => $$('[data-img]').forEach(async e => {
  const u = await urlImagem(e.dataset.img).catch(() => '');
  if (!u) return e.remove();
  $('img', e).src = u; if (e.tagName === 'A') { e.href = u; e.target = '_blank'; }
});
function pintarLigacoes() {
  const r = form.reg, q = plano($('#lig-q').value);
  $('#ligs').innerHTML = r.ligacoes.map(achar).filter(Boolean).map(o => html`<button type="button" data-desligar="${o.id}" aria-label="Remover ligação com ${o.titulo}">${o.titulo} ×</button>`.s).join('');
  $('#lig-r').innerHTML = !q ? '' : registros.filter(o => o.id !== r.id && !r.ligacoes.includes(o.id) && plano(o.titulo).includes(q)).slice(0, 8).map(o => html`<li><button type="button" data-ligar="${o.id}">${icone(o.tipo)}<span>${o.titulo}</span></button></li>`.s).join('') || '<li class="vazio">Nenhum registro com esse nome.</li>';
}
async function reduzir(arq) {
  const u = URL.createObjectURL(arq);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const e = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * e)); c.height = Math.max(1, Math.round(im.naturalHeight * e));
    const x = c.getContext('2d'), png = arq.type === 'image/png' && arq.size < 5e5;
    if (!png) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
    x.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(ok => c.toBlob(ok, png ? 'image/png' : 'image/jpeg', .85));
    if (!b) throw Error('imagem'); return b;
  } finally { URL.revokeObjectURL(u); }
}
async function salvar() {
  colher();
  const f = form, r = f.reg;
  r.titulo = r.titulo.trim();
  if (!r.titulo) { $('#erro').textContent = 'Dê um título para salvar.'; $('#titulo').focus(); return; }
  if (r.campos.url && !/^[a-z]+:/i.test(r.campos.url)) r.campos.url = 'https://' + r.campos.url;
  const agora = new Date().toISOString();
  const pronto = { ...r, campos: Object.fromEntries(Object.entries(r.campos).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)), notas: r.notas.trim(), onde: r.onde.trim(), criado: r.criado || agora, alterado: agora };
  delete pronto.exemplo;
  try { await db.gravar(pronto); } catch { return avisar('Não foi possível salvar. O texto continua no rascunho; verifique o espaço livre do aparelho.'); }
  clearTimeout(esperaRascunho); guarda.tirar(f.chave); form = null; mudou();
  if (!PREVIA) navigator.storage?.persist?.().catch(() => {});
  await recarregar(); trocar('ver-' + pronto.id); avisar('Registro salvo.');
}

// Ajustes, backup
let convite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (location.hash === '#ajustes') mostrar(false); });
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function ajustes() {
  const ult = guarda.ler('backup');
  return html`<div class="corpo"><h1 tabindex="-1">Ajustes</h1><div class="ajustes">
    <section><h2>Backup</h2><p>Seus registros ficam só neste aparelho, neste navegador. Limpar os dados do navegador apaga tudo, então guarde uma cópia de tempos em tempos.</p>
      <p>${ult ? 'Último backup: ' + dataCurta(new Date(ult)) + '.' : 'Nenhum backup feito ainda.'} ${conta(registros.length, 'registro', 'registros')} no acervo.</p>
      ${PREVIA ? html`<p class="nota">O download não funciona nesta prévia, só no app publicado.</p>` : html`<p class="acoes"><button class="forte" data-acao="exportar">Baixar backup</button></p>`}
      <label class="botao arquivo">Restaurar de um arquivo<input id="importar" type="file" accept=".json,application/json"></label><p><small>Restaurar junta o arquivo ao acervo. Se um registro existir nos dois, fica a versão mais recente.</small></p></section>
    <section><h2>Instalar</h2>${PREVIA ? html`<p>Disponível quando o app estiver publicado no seu endereço.</p>` : instalado() ? html`<p>O Grimório já está instalado neste aparelho.</p>` : convite ? html`<p>Instale para abrir como aplicativo, mesmo sem internet.</p><button class="forte" data-acao="instalar">Instalar o Grimório</button>` : html`<p>No iPhone ou iPad, abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. No Android ou computador, use a opção Instalar do menu do navegador.</p>`}</section>
    <section><h2>Lua</h2><fieldset class="opcoes"><legend>De onde você observa o céu</legend>${[['sul', 'Hemisfério sul'], ['norte', 'Hemisfério norte']].map(([k, v]) => html`<label class="caixa"><input type="radio" name="hem" id="hem-${k}" value="${k}" ${(k === 'sul') === sul() && 'checked'}>${v}</label>`)}</fieldset><p><small>Muda o lado iluminado do desenho. As fases são iguais nos dois.</small></p></section>
    <section><h2>Privacidade</h2><p>O app não tem conta, servidor nem rastreamento. Os registros não têm senha: quem usar este navegador desbloqueado consegue lê-los. O arquivo de backup também não é criptografado.</p>
      ${registros.some(r => r.exemplo) && html`<p><button data-acao="tirar-exemplos">Remover exemplos</button></p>`}<p><button data-acao="apagar-tudo">Apagar todo o acervo</button></p></section></div></div>`;
}
const paraTexto = b => new Promise((ok, e) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => e(f.error); f.readAsDataURL(b); });
async function exportar() {
  try {
    const usadas = new Set(registros.flatMap(r => r.imagens)), imagens = [];
    for (const i of await db.imagens()) if (usadas.has(i.id)) imagens.push({ id: i.id, dados: await paraTexto(i.blob) });
    const b = new Blob([JSON.stringify({ app: 'grimorio', versao: 1, exportado: new Date().toISOString(), registros, imagens }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `grimorio-${dia()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    guarda.por('backup', new Date().toISOString()); guarda.por('mudancas', 0); mostrar(false); avisar('Backup gerado. Confira se o arquivo foi salvo.');
  } catch { avisar('Não foi possível gerar o backup.'); }
}
const idBom = s => typeof s === 'string' && /^[\w-]{1,80}$/.test(s), tx = s => typeof s === 'string' ? s : typeof s === 'number' ? String(s) : '';
const dataBoa = s => typeof s === 'string' && !isNaN(Date.parse(s)) ? new Date(s).toISOString() : new Date(0).toISOString();
function limparRegistro(r) { // um backup é um arquivo externo: só entra o que tem a forma certa
  if (!r || !idBom(r.id) || !Object.hasOwn(TIPOS, r.tipo) || !tx(r.titulo).trim()) return null;
  const ids = l => Array.isArray(l) ? [...new Set(l.filter(idBom))] : [], campos = {};
  for (const [k, , f] of TIPOS[r.tipo].campos) {
    const v = tx(r.campos?.[k]);
    if (v && !(f === 'data' && !/^\d{4}-\d\d-\d\d$/.test(v)) && !(f === 'hora' && !/^\d\d:\d\d$/.test(v))) campos[k] = v;
  }
  return { id: r.id, tipo: r.tipo, titulo: tx(r.titulo).trim(), campos, notas: tx(r.notas), tags: Array.isArray(r.tags) ? lerTags(r.tags.map(tx).join(',')) : [], ligacoes: ids(r.ligacoes), imagens: ids(r.imagens), origem: Object.hasOwn(ORIGENS, r.origem) ? r.origem : '', onde: tx(r.onde), favorito: r.favorito === true, criado: dataBoa(r.criado), alterado: dataBoa(r.alterado), ...(r.exemplo === true && { exemplo: true }) };
}
async function importar(arq) {
  try {
    const j = JSON.parse(await arq.text());
    if (j?.app !== 'grimorio' || !Array.isArray(j.registros)) return avisar('Este arquivo não é um backup do Grimório.');
    if (j.versao > 1) return avisar('Este backup é de uma versão mais nova. Atualize o app antes de restaurar.');
    const bons = j.registros.map(limparRegistro).filter(Boolean), entram = bons.filter(r => !achar(r.id) || achar(r.id).alterado < r.alterado);
    const quero = new Set(bons.flatMap(r => r.imagens)), tenho = new Set(await db.idsImagens()), imgs = [];
    for (const i of Array.isArray(j.imagens) ? j.imagens : []) {
      const m = idBom(i?.id) && quero.has(i.id) && !tenho.has(i.id) && /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(tx(i.dados));
      if (m) imgs.push({ id: i.id, criado: Date.now(), blob: new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] }) });
    }
    await db.gravarTudo(entram, imgs); if (entram.length) mudou(); await recarregar(); mostrar(false);
    const ruins = j.registros.length - bons.length;
    avisar(`${conta(entram.length, 'registro restaurado', 'registros restaurados')}, ${bons.length - entram.length} já atualizados${ruins ? `, ${ruins} ignorados por erro no arquivo` : ''}.`, null, null, 8000);
  } catch { avisar('Não foi possível ler este arquivo.'); }
}
async function faxina() { // imagens sem dono há mais de um dia (registro apagado ou rascunho descartado)
  const uso = new Set(registros.flatMap(r => r.imagens));
  guarda.chaves().filter(k => k.startsWith('rascunho:')).forEach(k => guarda.ler(k)?.imagens?.forEach(i => uso.add(i)));
  for (const i of await db.imagens()) if (!uso.has(i.id) && Date.now() - i.criado > 864e5) await db.apagarImagem(i.id);
}
async function porExemplos() {
  const agora = new Date().toISOString();
  await db.gravarTudo(exemplos(dia()).map(r => ({ ...r, criado: agora, alterado: agora })), []); canal?.postMessage(1); await recarregar();
}

// Ações
const ir = h => { location.hash = h; };
const trocar = h => { history.replaceState(null, '', '#' + h); mostrar(); };
const acoes = {
  async 'por-exemplos'() { await porExemplos(); mostrar(); },
  async 'tirar-exemplos'() { for (const r of registros.filter(r => r.exemplo)) await db.apagar(r.id); canal?.postMessage(1); await recarregar(); mostrar(false); avisar('Exemplos removidos.'); },
  'limpar-filtro'() { Object.assign(filtro, { q: '', tag: '', origem: '', fav: false }); mostrar(false); $('#q')?.focus(); },
  async favorito() { const r = achar(rota()[1]); if (!r) return; await db.gravar({ ...r, favorito: !r.favorito }); mudou(); await recarregar(); mostrar(false); $('[data-acao=favorito]')?.focus(); },
  async apagar() {
    const r = achar(rota()[1]); if (!r) return;
    await db.apagar(r.id); mudou(); await recarregar(); trocar('tipo-' + r.tipo);
    avisar(`“${r.titulo}” apagado.`, 'Desfazer', async () => { await db.gravar(r); mudou(); await recarregar(); ir('ver-' + r.id); });
  },
  async descartar() { const { orig, reg } = form; clearTimeout(esperaRascunho); guarda.tirar(form.chave); form = null; pintar(abrirForm(reg.tipo, orig)); depois(); },
  async cancelar() {
    if (form.sujo && !await confirmar('Descartar as alterações?', 'O que você escreveu desde a última vez que salvou será perdido.', 'Descartar')) return;
    const f = form; clearTimeout(esperaRascunho); guarda.tirar(f.chave); form = null; trocar(f.orig ? 'ver-' + f.orig.id : 'tipo-' + f.reg.tipo);
  },
  exportar,
  async instalar() { const c = convite; convite = null; c?.prompt(); await c?.userChoice; mostrar(false); },
  async 'apagar-tudo'() {
    if (!await confirmar('Apagar todo o acervo?', `${conta(registros.length, 'registro será apagado', 'registros serão apagados')} deste aparelho, com imagens e rascunhos. Não dá para desfazer. Baixe um backup antes se quiser manter uma cópia.`, 'Apagar tudo')) return;
    await db.limpar(); guarda.chaves().filter(k => k.startsWith('rascunho:')).forEach(guarda.tirar); guarda.por('mudancas', 0); canal?.postMessage(1); await recarregar(); mostrar(false); avisar('Acervo apagado.');
  },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.acao) Promise.resolve(acoes[d.acao]()).catch(() => avisar('Não foi possível concluir. Tente de novo.'));
  else if (d.tag) { Object.assign(filtro, { q: '', origem: '', fav: false, tag: d.tag }); ir('acervo'); }
  else if (d.ligar) { form.reg.ligacoes.push(d.ligar); $('#lig-q').value = ''; pintarLigacoes(); rascunhar(); $('#lig-q').focus(); }
  else if (d.desligar) { form.reg.ligacoes = form.reg.ligacoes.filter(i => i !== d.desligar); pintarLigacoes(); rascunhar(); $('#lig-q').focus(); }
  else if (d.tirarImg) { form.reg.imagens = form.reg.imagens.filter(i => i !== d.tirarImg); pintarImagens(); rascunhar(); }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'busca-inicio') { e.preventDefault(); Object.assign(filtro, { q: $('#q0').value, tag: '', origem: '', fav: false }); ir('acervo'); }
  if (e.target.id === 'ficha') { e.preventDefault(); const b = $('.fixas .forte'); if (b.disabled) return; b.disabled = true; salvar().finally(() => b.disabled = false); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'lig-q') { e.preventDefault(); $('#lig-r button')?.click(); }
  if (e.key === '/' && !e.target.closest('input,textarea,select,dialog')) { const q = $('#q') || $('#q0'); if (q) { e.preventDefault(); q.focus(); } }
});
document.addEventListener('input', e => {
  const i = e.target.id;
  if (i === 'lig-q') return pintarLigacoes();
  if (e.target.closest('#ficha') && i !== 'arq') { if (i === 'titulo') $('#erro').textContent = ''; return rascunhar(); }
  if (i === 'q') filtro.q = e.target.value; else if (i === 'f-tag') filtro.tag = e.target.value; else if (i === 'f-origem') filtro.origem = e.target.value;
  else if (i === 'f-ordem') filtro.ordem = e.target.value; else if (i === 'f-fav') filtro.fav = e.target.checked; else return;
  pintarLista(rota()[0] === 'tipo' ? rota()[1] : '');
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.name === 'hem') { guarda.por('hemisferio', t.value); avisar('Preferência guardada.'); }
  if (t.id === 'importar' && t.files[0]) { await importar(t.files[0]); t.value = ''; }
  if (t.id === 'arq') {
    const f = form; let ruins = 0;
    for (const a of [...t.files]) try { const i = { id: novoId(), criado: Date.now(), blob: await reduzir(a) }; await db.gravarImagem(i); f.reg.imagens.push(i.id); } catch { ruins++; }
    t.value = '';
    if (f === form && $('#ficha')) { pintarImagens(); rascunhar(true); }
    if (ruins) avisar(`${conta(ruins, 'imagem não pôde', 'imagens não puderam')} ser adicionada${ruins > 1 ? 's' : ''}. Use JPEG, PNG ou WebP.`);
  }
});

// Navegação
const rota = () => { const [, a, b] = /^#?([a-z]*)(?:-(.+))?$/.exec(location.hash) || []; return [a || 'inicio', b || '']; };
const pintar = h => { app.innerHTML = h.s; };
const depois = () => { if ($('#ficha')) { pintarImagens(); pintarLigacoes(); } else carregarImagens(); };
function mostrar(nova = true) {
  const [a, b] = rota(), tipo = Object.hasOwn(TIPOS, b) ? b : '', r = achar(b);
  form = null;
  const nada = html`<div class="corpo comeco"><h1 tabindex="-1">Página não encontrada</h1><p>Este registro pode ter sido apagado.</p><p><a class="botao" href="#acervo">Ir para o acervo</a></p></div>`;
  const tela = a === 'inicio' ? inicio() : a === 'acervo' ? acervo('') : a === 'tipo' && tipo ? acervo(tipo) : a === 'ver' && r ? ver(r) : a === 'novo' ? (tipo ? abrirForm(tipo) : escolher()) : a === 'editar' && r ? abrirForm(r.tipo, r) : a === 'ajustes' ? ajustes() : nada;
  pintar(tela); depois();
  if (a === 'acervo' || a === 'tipo' && tipo) pintarLista(tipo);
  const atual = a === 'inicio' ? '#inicio' : a === 'novo' ? '#novo' : a === 'ajustes' ? '#ajustes' : tipo === 'diario' || r?.tipo === 'diario' ? '#tipo-diario' : '#acervo';
  $$('#nav a').forEach(l => l.getAttribute('href') === atual ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  document.title = a === 'inicio' ? 'Grimório' : `${$('h1')?.textContent} · Grimório`;
  if (nova) { scrollTo(0, 0); $('h1')?.focus({ preventScroll: true }); }
}
// Antes de sair do formulário, o que estava digitado vira rascunho.
addEventListener('hashchange', () => { if (form?.sujo && $('#ficha')) { rascunhar(true); avisar('O que você escreveu ficou guardado como rascunho.'); } mostrar(); });

// Início
try {
  await recarregar();
  if (PREVIA && !registros.length && !guarda.ler('previa')) { await porExemplos(); guarda.por('previa', 1); }
  mostrar(false); faxina().catch(() => {});
} catch {
  pintar(html`<div class="corpo comeco"><h1>O acervo não abriu</h1><p>O navegador bloqueou o armazenamento local. Isso acontece em janelas anônimas ou quando os dados de sites estão desativados.</p></div>`);
}
if (!PREVIA && 'serviceWorker' in navigator) {
  const tinha = !!navigator.serviceWorker.controller; let indo = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !indo) { indo = true; if (form?.sujo) rascunhar(true); location.reload(); } });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const oferecer = w => avisar('Há uma versão nova do Grimório.', 'Atualizar', () => w.postMessage('atualizar'), 0);
    if (reg.waiting && tinha) oferecer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) oferecer(w); }); });
  }).catch(() => {});
}
