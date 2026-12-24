import * as L from './logica.js';
import { marca, selo, icone, loja, rua, festa, corDe, escuroDe, fundoDe } from './desenhos.js';
import { conectar, gravar, dados, estado } from './dados.js';

const $ = s => document.querySelector(s), tela = $('#tela'), folha = $('#folha'), toast = $('#toast');
// tudo que vem dos dados passa por aqui antes de virar HTML
const h = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const agora = () => L.local(new Date());
const cfg = () => ({ ...L.CONFIG, ...dados.config.geral });
const lista = () => Object.entries(dados.empresas).map(([id, e]) => ({ ...e, id }));
const empresa = id => dados.empresas[id] && { ...dados.empresas[id], id };
const quando = iso => { const d = iso.slice(0, 10), hj = agora().slice(0, 10), am = L.local(new Date(Date.now() + 864e5)).slice(0, 10); return `${d === hj ? 'hoje' : d === am ? 'amanhã' : new Date(iso).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })} às ${iso.slice(11, 16)}`; };
const fone = t => t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t.length === 10 ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}` : t;
const opcoes = (mapa, atual) => Object.entries(mapa).map(([k, v]) => `<option value="${h(k)}" ${k === atual ? 'selected' : ''}>${h(v.nome || v)}</option>`).join('');
const escolhas = (nome, itens, atual) => `<div class="escolhas">${itens.map(([v, t]) => `<label><input type="radio" name="${nome}" value="${h(v)}" ${v === atual ? 'checked' : ''} required>${h(t)}</label>`).join('')}</div>`;
const EVENTO = { nao_atendeu: 'Não atendeu', retornar: 'Pediu para ligar depois', reuniao: 'Marcou reunião', vendeu: 'Vendeu', recusou: 'Recusou', bloquear: 'Pediu para não ligar', reabrir: 'Voltou para a lista' };

$('nav').innerHTML = [['hoje', 'Hoje'], ['empresas', 'Empresas'], ['agenda', 'Agenda'], ['comissao', 'Comissão'], ['gestao', 'Gestão']].map(([k, t]) => `<a href="#${k}">${icone(k)}<span>${t}</span></a>`).join('');
// Movimento. Todo laço lê o relógio (--t) e toda entrada lê a hora em que a tela abriu (--e): redesenhar não reinicia nada.
const raiz = document.documentElement, seg = () => performance.now() / 1000, parado = () => raiz.classList.contains('sem-motion') || matchMedia('(prefers-reduced-motion:reduce)').matches;
const letras = t => { let i = 0; return `<span class="letras" aria-hidden="true">${String(t).split(' ').map(p => `<span>${[...p].map(c => `<i style="--i:${i++}">${h(c)}</i>`).join('')}</span>`).join(' ')}</span>`; };
const titulo = (t, n = 1) => `<h${n} aria-label="${h(t)}">${letras(t)}</h${n}>`;
const compassar = (el, desde) => { el.style.setProperty('--t', `${-seg()}s`); el.style.setProperty('--e', `${desde - seg()}s`); };
// fora da vista, a animação dorme
const olho = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('fora', !x.isIntersecting)));
const vigiar = () => { olho.disconnect(); tela.querySelectorAll('.cena,.dica,.vitrine,.nota,.cabeca,.preco,.lista>li').forEach(x => olho.observe(x)); };
let digitado = '', digitaEm = 0, quadro = 0;
// o texto inteiro já ocupa o lugar dele; só a cor aparece letra por letra
function digitar() {
  const p = $('#proxima .gancho'); cancelAnimationFrame(quadro);
  if (!p || parado()) return;
  const texto = p.textContent, chave = $('#proxima button').dataset.abrir;
  if (digitado !== chave) { digitado = chave; digitaEm = seg() + .5; }
  const a = document.createElement('span'), b = document.createElement('span'); b.className = 'resto'; p.replaceChildren(a, b);
  let n = -1;
  const passo = () => {
    const k = Math.max(0, Math.min(texto.length, Math.floor((seg() - digitaEm) * 110)));
    if (k !== n) { n = k; a.textContent = texto.slice(0, k); b.textContent = texto.slice(k); }
    if (k < texto.length && p.isConnected) quadro = requestAnimationFrame(passo); else p.textContent = texto;
  };
  passo();
}
function movimento(ligado) { raiz.classList.toggle('sem-motion', !ligado); try { localStorage.setItem('movimento', ligado ? '1' : '0'); } catch {} }
try { if (localStorage.getItem('movimento') === '0') raiz.classList.add('sem-motion'); } catch {}
// aparelho fraco fica só com o essencial: decide pela memória ou medindo os quadros de verdade
if (navigator.deviceMemory <= 2 || navigator.connection?.saveData) raiz.classList.add('leve');
else setTimeout(() => { let q = 0, t0 = 0; const medir = t => { if (document.hidden) return; t0 ||= t; if (t - t0 < 2000) { q++; requestAnimationFrame(medir); } else if (q < 80) raiz.classList.add('leve'); }; requestAnimationFrame(medir); }, 3500);
let abaAntes = '', entrouEm = 0, htmlAntes = '';
let filtro = 'disponivel', busca = '', feitasAntes = null;

/* ---------- telas ---------- */
const tag = e => e.bloqueada ? '<span class="tag nao">Não ligar</span>' : ['vendida', 'recusada', 'reuniao'].includes(e.status) ? '' : `<span class="tag ${h(e.chance)}">${h(L.CHANCE[e.chance])}</span>`;
const sub = e => `${h(L.segmento(e).nome)}, ${h(e.cidade)}${e.exemplo ? ' (exemplo)' : ''}`;
const detalhe = e => e.status === 'reuniao' ? 'Reunião ' + quando(e.reuniao) : e.status === 'vendida' ? `${L.reais(e.venda.montagem)} + ${L.reais(e.venda.mensal)} por mês` : e.status === 'recusada' ? e.motivo : e.retorno ? 'Ligar ' + quando(e.retorno) : '';
const item = e => `<li><button class="item" data-abrir="${h(e.id)}">${loja(e)}<b>${h(e.nome)}</b><span class="p fraca">${sub(e)}</span>${detalhe(e) ? `<span class="p">${h(detalhe(e))}</span>` : ''}${tag(e)}</button></li>`;
const linhasComissao = () => L.comissoes(lista(), dados.pagamentos, cfg());
const dinheiro = l => { const seu = L.soma(l, 'paga') + L.soma(l, 'liberada'); return `<div class="nota"><svg class="gui" viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<path d="M-10 ${20 + i * 8}q40-${50 - i * 3} 80 0t80 0 80 0 80 0"/>`).join('')}</svg><div class="seu">${selo('#ff9a1f')}<p>Já é seu<b><span class="sr">${L.reais(seu)}</span>${letras(L.reais(seu))}</b></p></div><dl class="dinheiro"><div><dt>Já recebeu</dt><dd>${L.reais(L.soma(l, 'paga'))}</dd></div><div><dt>Liberado</dt><dd>${L.reais(L.soma(l, 'liberada'))}</dd></div><div><dt>Aguardando</dt><dd>${L.reais(L.soma(l, 'aguardando'))}</dd></div></dl></div>`; };


const cena = (n, w, hh, alt = '') => `<img class="cena-${n}" src="img/${n}.webp" width="${w}" height="${hh}" alt="${alt}" loading="lazy" decoding="async">`;
const atendente = () => cena('atendente', 480, 459);
// uma resposta pronta por dia, na ordem do roteiro
const dica = t => { const [o, resp] = L.OBJECOES[Math.floor(Date.parse(t.slice(0, 10)) / 864e5) % L.OBJECOES.length]; return `<section class="dica">${atendente()}<div><p class="p">Dica de hoje</p><h2>Se falarem “${h(o)}”</h2><p>${h(resp)}</p></div></section>`; };
const vazia = () => `<div class="vazio">${atendente()}<h2>Nenhuma empresa ainda</h2><p>Traga a sua lista ou carregue exemplos para testar.</p><div class="linha"><button class="forte" data-folha="importar">Importar lista</button><button data-acao="exemplos">Carregar exemplos</button></div></div>`;

const TELAS = {
  hoje() {
    const c = cfg(), t = agora(), es = lista(), f = L.fila(es, t), e = f[0], n = L.ligacoesDoDia(es, t);
    const falta = Math.max(0, c.metaDia - n), reunioes = es.filter(x => x.status === 'reuniao' && x.reuniao.startsWith(t.slice(0, 10))).sort((a, b) => a.reuniao.localeCompare(b.reuniao));
    const l = linhasComissao(), promo = L.tabelaDoDia(t, c) === 'promo', dias = Math.round((new Date(c.promoAte + 'T00:00') - new Date(t.slice(0, 10) + 'T00:00')) / 864e5) + 1;
    const passos = e && L.roteiro(e, c, t);
    const hora = +t.slice(11, 13), hd = hora < 12 ? 'manha' : hora < 18 ? 'tarde' : 'noite', oi = { manha: 'Bom dia', tarde: 'Boa tarde', noite: 'Boa noite' }[hd];
    return `<header class="ceu ${hd}"><div class="dentro"><div class="logo">${hd === 'manha' ? marca() : marca('#fff', '#2b3bff')}Ponto Bom Digital</div>${titulo(oi + (c.vendedora ? ', ' + c.vendedora : '!'))}<p>${falta ? (n ? `${n} de ${c.metaDia} janelas acesas hoje` : 'Cada ligação acende uma janela.') : `Rua toda acesa! ${n} ligações hoje.`}</p></div>${rua(n, c.metaDia, feitasAntes, hd === 'noite')}</header>
      <div class="caixa sobe">${e ? `<section class="proxima" id="proxima" style="--cor:${fundoDe(e)}"><div class="vitrine"><i class="raios"></i>${loja(e)}${[0, 1, 2, 3].map(n => `<i class="brilho" style="--n:${n}"></i>`).join('')}</div><div class="linha">${tag(e)}<span class="tag">${e.status === 'retornar' ? 'Pediu retorno ' + h(quando(e.retorno)) : L.bomHorario(e, t) ? 'Bom horário agora' : 'Próxima da fila'}</span></div>
        <div>${titulo(e.nome, 2)}<p class="fraca">${sub(e)}</p></div><p class="gancho">${h(passos[1].texto)}</p>
        <div class="acoes"><button class="forte" data-abrir="${h(e.id)}">${icone('fone')}Ver roteiro e ligar</button></div></section>`
      : es.length ? `<section class="proxima">${cena('meta', 900, 506)}<h2>Fila em dia</h2><p>Ninguém para ligar agora. Quem pediu retorno aparece aqui na hora certa.</p></section>` : vazia()}
      <section class="preco"><p>Preço de hoje<b>${L.reais(promo ? 497 : 797)}</b><span>+ ${L.reais(promo ? 147 : 187)} por mês</span></p>${promo ? `<p class="conta"><b>${dias}</b>${dias > 1 ? 'dias para subir' : 'último dia'}</p>` : ''}</section>${es.length ? dica(t) : ''}</div>
      <div class="caixa duas"><section><h2>Reuniões de hoje</h2>${reunioes.length ? `<ul class="lista">${reunioes.map(item).join('')}</ul>` : '<p class="fraca">Nenhuma reunião hoje.</p>'}</section><section><h2>Sua comissão</h2>${dinheiro(l)}</section></div>`;
  },
  empresas() {
    return `<div class="caixa cabeca e"><div class="flutua">${icone('empresas')}</div><div class="linha entre">${titulo('Empresas')}<button data-folha="empresa">Adicionar</button></div>
      <label for="busca">Buscar<input id="busca" type="search" placeholder="Nome, cidade ou tipo" value="${h(busca)}"></label></div><div class="caixa" id="resultados">${resultados()}</div>`;
  },
  agenda() {
    const es = lista().filter(e => !e.bloqueada), t = agora(), l = es.flatMap(e => e.status === 'reuniao' ? [{ e, em: e.reuniao }] : e.status === 'retornar' && e.retorno ? [{ e, em: e.retorno }] : []).sort((a, b) => a.em.localeCompare(b.em));
    const dias = [...new Set(l.map(x => x.em.slice(0, 10)))], c = cfg();
    return `<div class="caixa cabeca a"><div class="flutua">${icone('agenda')}</div>${titulo('Agenda')}<p class="fraca">Reuniões do Italo e retornos combinados. Horário de reunião: ${h(c.horaIni)} às ${h(c.horaFim)}.</p></div><div class="caixa">${dias.map(d => `<section><h2>${h(quando(d + 'T00:00').replace(/ às.*/, ''))}${d < t.slice(0, 10) ? ' (sem resultado)' : ''}</h2><ul class="lista">${l.filter(x => x.em.startsWith(d)).map(x => item(x.e)).join('')}</ul></section>`).join('') || `<div class="vazio">${atendente()}<h2>Agenda livre</h2><p>As reuniões aparecem aqui quando você marca no fim da ligação.</p></div>`}</div>`;
  },
  comissao() {
    const l = linhasComissao(), c = cfg(), nome = { aguardando: 'Cliente ainda não pagou', liberada: 'Liberada', paga: 'Recebida' };
    return `<div class="caixa cabeca c"><div class="flutua">${icone('comissao')}</div>${titulo('Comissão')}<p>${L.reais(c.comissao)} por site vendido, liberados quando o cliente paga.</p></div><div class="caixa">${dinheiro(l)}</div>
      <div class="caixa"><h2>Venda por venda</h2>${l.length ? `<ul class="lista">${l.map(x => `<li><button class="item" data-abrir="${h(x.id)}">${loja(empresa(x.id))}<b>${h(x.nome)}</b><span class="p fraca">${h(x.desc)}, ${L.dataCurta(x.data)}</span><span class="p linha">${x.situacao === 'paga' ? selo() : ''}${nome[x.situacao]}</span><b class="valor">${L.reais(x.valor)}</b></button></li>`).join('')}</ul>` : '<p class="fraca">A primeira venda aparece aqui.</p>'}</div>`;
  },
  gestao() {
    const es = lista(), c = cfg(), mes = agora().slice(0, 7), ev = L.eventos(es, mes), n = t => ev.filter(x => x.tipo === t).length;
    const lig = ev.filter(x => x.tipo !== 'reabrir' && x.tipo !== 'vendeu').length, funil = [['Ligações', lig], ['Reuniões marcadas', n('reuniao')], ['Vendas', n('vendeu')], ['Recusas', n('recusou') + n('bloquear')]], max = Math.max(1, ...funil.map(x => x[1]));
    const vend = es.filter(e => e.status === 'vendida'), pg = id => dados.pagamentos[id] || {}, mensal = vend.filter(e => pg(e.id).clientePagou).reduce((t, e) => t + e.venda.mensal, 0);
    const esperando = vend.filter(e => !pg(e.id).clientePagou), aPagar = linhasComissao().filter(x => x.situacao === 'liberada');
    return `<div class="caixa cabeca g"><div class="flutua">${icone('gestao')}</div>${titulo('Gestão')}<p class="fraca">Parte do Italo. Nesta versão não há senha, então quem abre o painel vê tudo.</p></div>
      <div class="caixa duas"><section><h2>Clientes para confirmar pagamento</h2>${esperando.length ? `<ul class="lista">${esperando.map(e => `<li class="linha entre" style="padding:12px 0"><span><b>${h(e.nome)}</b><br><span class="p">${L.reais(e.venda.montagem)}, ${h(e.venda.forma)}${e.venda.desconto ? `. <span class="alerta">Desconto de ${h(e.venda.desconto)}%, confira</span>` : ''}</span></span><button data-acao="clientePagou" data-id="${h(e.id)}">Cliente pagou</button></li>`).join('')}</ul>` : '<p class="fraca">Nenhum pagamento pendente.</p>'}</section>
      <section><h2>Comissão para pagar</h2>${aPagar.length ? `<p><b>${L.reais(aPagar.reduce((t, x) => t + x.valor, 0))}</b> no total</p><ul class="lista">${aPagar.map(x => `<li class="linha entre" style="padding:12px 0"><span><b>${h(x.nome)}</b><br><span class="p">${h(x.desc)}, ${L.reais(x.valor)}</span></span><button data-acao="comissaoPaga" data-id="${h(x.id)}" data-extra="${x.extra}">Já paguei</button></li>`).join('')}</ul>` : '<p class="fraca">Nenhuma comissão para pagar.</p>'}</section></div>
      <div class="caixa duas"><section><h2>Resultado deste mês</h2>${funil.map(([t, v]) => `<div class="barra"><span>${t}</span><i style="width:${v / max * 100}%"></i><b>${v}</b></div>`).join('')}<p>Mensalidades ativas: <b>${L.reais(mensal)} por mês</b></p></section>
      <section><h2>Lista de empresas</h2><div class="linha"><button class="forte" data-folha="importar">Importar lista</button><button data-folha="empresa">Adicionar uma</button><button data-acao="exportar">Copiar cópia de segurança</button>${es.some(e => e.exemplo) ? '<button class="perigo" data-acao="limparExemplos">Apagar exemplos</button>' : ''}</div><h2>Ajustes</h2><div class="linha"><button data-folha="ajustes">Nome, meta e horários</button><button data-acao="movimento" aria-pressed="${!raiz.classList.contains('sem-motion')}">Animações neste aparelho: ${raiz.classList.contains('sem-motion') ? 'desligadas' : 'ligadas'}</button></div></section></div>`;
  },
};
function resultados() {
  const es = lista(); if (!es.length) return vazia();
  const q = busca.trim().toLowerCase(), acha = e => [e.nome, e.cidade, L.segmento(e).nome].join(' ').toLowerCase().includes(q);
  const ordem = new Map(L.fila(es, agora()).map((e, i) => [e.id, i]));
  const f = es.filter(e => (q || e.status === filtro) && acha(e)).sort((a, b) => (ordem.get(a.id) ?? 1e6) - (ordem.get(b.id) ?? 1e6) || (a.reuniao || a.retorno || '').localeCompare(b.reuniao || b.retorno || '') || a.nome.localeCompare(b.nome));
  return `<div class="filtros" role="group" aria-label="Situação">${Object.entries(L.STATUS).map(([k, t]) => `<button data-filtro="${k}" aria-pressed="${!q && k === filtro}">${t} ${es.filter(e => e.status === k).length}</button>`).join('')}</div>${f.length ? `<ul class="lista">${f.map(item).join('')}</ul>` : `<p class="fraca" style="padding:16px 0">${q ? 'Nada encontrado com essa busca.' : 'Nenhuma empresa nesta lista.'}</p>`}`;
}

const aba = () => TELAS[location.hash.slice(1)] ? location.hash.slice(1) : 'hoje';
function mostrarResultados() { htmlAntes = ''; $('#resultados').innerHTML = resultados(); vigiar(); }
function desenhar() {
  const a = aba(), avisos = { aparelho: 'Modo de teste: os dados ficam só neste aparelho.', erro: 'Sem conexão com os dados. Espere voltar antes de registrar.' };
  document.querySelectorAll('nav a').forEach(l => l.hash === '#' + a ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  $('#aviso').hidden = !avisos[estado.modo]; $('#aviso').textContent = avisos[estado.modo] || '';
  if (!estado.pronto) { htmlAntes = ''; tela.innerHTML = '<div class="caixa"><p>Carregando…</p></div>'; return; }
  if (a === 'empresas' && document.activeElement?.id === 'busca') { mostrarResultados(); return; }
  const html = TELAS[a]();
  if (html === htmlAntes) return;
  if (a !== abaAntes) { abaAntes = a; entrouEm = seg(); }
  compassar(tela, entrouEm); tela.innerHTML = htmlAntes = html; vigiar();
  if (a === 'hoje') { digitar(); const n = L.ligacoesDoDia(lista(), agora()); setTimeout(() => feitasAntes = n, feitasAntes === null ? 0 : 1500); }
}

/* ---------- folha (ficha e formulários) ---------- */
let atual = null;
const cab = (t, s = '') => `<header class="cab"><div><h2>${h(t)}</h2>${s ? `<p>${s}</p>` : ''}</div><button data-fechar>${atual.volta ? 'Voltar' : 'Fechar'}</button></header>`;
const FOLHAS = {
  ficha({ id }) {
    const e = empresa(id); if (!e) return `${cab('Empresa apagada')}`;
    const c = cfg(), p = dados.pagamentos[id] || {}, tel = e.telefone, s = L.segmento(e), vendida = e.status === 'vendida';
    const contatos = e.bloqueada ? '<p class="alerta">Esta empresa pediu para não receber contato.</p>' : `<div class="dupla">${tel ? `<a class="bt forte" href="tel:+55${h(tel)}">${icone('fone')}Ligar ${h(fone(tel))}</a><a class="bt" target="_blank" rel="noopener" href="https://wa.me/55${h(tel)}">${icone('balao')}Abrir WhatsApp</a>` : '<p class="alerta">Sem telefone.</p>'}</div><div class="linha">${tel ? '<button class="nua" data-copiar="fone">Copiar número</button>' : ''}<button class="nua" data-copiar="${e.status === 'reuniao' ? 'reuniao' : 'whats'}">Copiar mensagem${e.status === 'reuniao' ? ' de confirmação' : ''}</button>${e.instagram ? `<a class="bt nua" target="_blank" rel="noopener" href="https://www.instagram.com/${encodeURIComponent(e.instagram)}/">Ver Instagram</a>` : ''}</div>`;
    const venda = vendida ? `<section><h2>Venda</h2><p><b>${L.reais(e.venda.montagem)}</b> de montagem e <b>${L.reais(e.venda.mensal)}</b> por mês. ${h(e.venda.forma)}${e.venda.desconto ? `, com ${h(e.venda.desconto)}% de desconto` : ''}.</p><p class="fraca">${p.clientePagou ? 'Cliente pagou em ' + L.dataCurta(p.clientePagou) : 'Aguardando o pagamento do cliente'}. Este preço continua valendo para o cliente.</p></section>
      <section><h2>Como vender mais para este cliente</h2><p>Espere o site ficar pronto e o cliente elogiar. Aí pergunte: "O que ajudaria mais vocês agora?" Depois sugira uma coisa só:</p><ul class="lista">${s.extras.map(x => `<li style="padding:12px 0"><b>${h(x)}</b></li>`).join('')}</ul><p class="fraca">Combine o valor com o Italo antes de oferecer.</p>${p.clientePagou ? `<button data-folha="extra" data-id="${h(id)}">Registrar extra pago</button>` : ''}</section>` : '';
    const falas = L.roteiro(e, c, agora());
    const script = vendida || e.bloqueada ? '' : `<section><div class="linha entre"><h2>O que falar</h2><button data-folha="editarRoteiro" data-id="${h(id)}">Editar</button></div><div class="falas">${falas.map(f => `<div class="${f.id}"><h3>${h(f.titulo)}${f.editado ? ' (editado)' : ''}</h3><p>${h(f.texto)}</p>${f.id === 'como' ? cena('pedido', 720, 675, 'Celular com três produtos, um deles marcado, e o pedido voando para a loja') : ''}</div>`).join('')}</div></section>
      <section><h2>Se a pessoa disser…</h2><div>${L.OBJECOES.map(([q, r]) => `<details name="obj"><summary>${h(q)}</summary><p>${h(r)}</p></details>`).join('')}</div></section>`;
    return `<div class="frente" style="--cor:${corDe(e)};--esc:${escuroDe(e)}">${cab(e.nome, sub(e))}${loja(e)}</div><div class="corpo"><section>${contatos}<div class="linha">${tag(e)}<span class="tag">${h(L.SITE[e.site])}</span>${!e.bloqueada && !vendida ? `<span class="tag">Melhor hora: ${s.melhor.map(([a, b]) => `${a}h às ${b}h`).join(' ou ')}</span>` : ''}</div>${detalhe(e) && !vendida ? `<p><b>${h(detalhe(e))}</b></p>` : ''}${e.contato ? `<p>Falar com ${h(e.contato)}</p>` : ''}${e.notas ? `<p style="white-space:pre-wrap">${h(e.notas)}</p>` : ''}</section>${venda}${script}
      <section><h2>Histórico</h2>${e.hist?.length ? `<ul class="lista">${[...e.hist].reverse().map(x => `<li style="padding:10px 0"><b>${h(EVENTO[x.tipo] || x.tipo)}</b> <span class="fraca">${L.dataCurta(x.t)} às ${h(x.t.slice(11, 16))}</span>${x.nota ? `<br>${h(x.nota)}` : ''}</li>`).join('')}</ul>` : '<p class="fraca">Nenhum contato ainda.</p>'}</section>
      <div class="linha"><button data-folha="empresa" data-id="${h(id)}">Editar dados</button>${e.status === 'recusada' && !e.bloqueada ? `<button data-res="reabrir">Voltar para disponíveis</button>` : ''}</div></div>
      ${vendida || e.bloqueada || e.status === 'recusada' ? '' : `<div class="resultado"><b>${e.status === 'reuniao' ? 'Como foi a reunião?' : 'Como foi a ligação?'}</b><div class="g">${e.status === 'reuniao' ? '' : `<button data-res="nao_atendeu">${icone('nao_atendeu')}Não atendeu</button>`}<button data-res="retornar">${icone('retornar')}Ligar depois</button><button data-res="reuniao" class="${e.status === 'reuniao' ? '' : 'forte'}">${icone('reuniao')}${e.status === 'reuniao' ? 'Remarcar' : 'Reunião'}</button><button data-res="vendeu" class="${e.status === 'reuniao' ? 'forte' : ''}">${icone('vendeu')}Vendeu</button><button data-res="recusou">${icone('recusou')}Recusou</button><button data-res="bloquear" class="perigo">${icone('bloquear')}Não ligar mais</button></div></div>`}`;
  },
  resultado({ id, tipo }) {
    const e = empresa(id), t = agora(), c = cfg(), am = L.proximaTentativa(t.slice(0, 11) + '13:00', 1), nota = '<label for="nota">Anotação (opcional)<input id="nota" name="nota" autocomplete="off"></label>', hora = (r, v) => `<label for="quando">${r}<input id="quando" name="quando" type="datetime-local" min="${t}" value="${v}" required></label><p class="alerta" id="choque"></p>`;
    const corpo = {
      retornar: () => hora('Quando ligar de novo?', am) + nota,
      reuniao: () => hora('Dia e hora da reunião', e.reuniao && e.reuniao > t ? e.reuniao : am) + `<label for="contato">Com quem é a reunião?<input id="contato" name="contato" value="${h(e.contato)}" autocomplete="off"></label>` + nota,
      recusou: () => `<fieldset><legend>Por que recusou?</legend>${escolhas('motivo', ['Achou caro', 'Já tem site', 'Não vê necessidade', 'Sem tempo', 'Outro motivo'].map(x => [x, x]))}</fieldset>` + nota,
      bloquear: () => '<p>A empresa sai da fila e os botões de contato somem. Isso não volta para a lista de disponíveis.</p>' + nota,
      vendeu: () => `<fieldset><legend>Preço combinado</legend>${escolhas('tabela', Object.entries(L.TABELAS).map(([k, v]) => [k, `${v.nome}: ${v.montagem} + ${v.mensal}/mês`]), L.tabelaDoDia(t, c))}</fieldset>
        <label for="desconto">Desconto na montagem, em % (até ${L.DESCONTO_MAX})<input id="desconto" name="desconto" type="number" inputmode="decimal" min="0" max="${L.DESCONTO_MAX}" step="0.5" value="0" required></label><p id="conta" aria-live="polite"></p>
        <fieldset><legend>Como vai pagar?</legend>${escolhas('forma', [['Pix', 'Pix'], ['Cartão à vista', 'Cartão à vista'], ['Cartão parcelado', 'Cartão parcelado']])}</fieldset>` + nota,
    }[tipo]();
    return `${cab({ retornar: 'Ligar depois', reuniao: 'Marcar reunião', recusou: 'Recusou', bloquear: 'Não ligar mais', vendeu: 'Vendeu!' }[tipo], h(e.nome))}<form class="corpo" data-form="resultado">${corpo}<button class="forte">${{ retornar: 'Salvar retorno', reuniao: 'Marcar reunião', recusou: 'Salvar', bloquear: 'Não ligar mais', vendeu: 'Registrar venda' }[tipo]}</button></form>`;
  },
  editarRoteiro({ id }) {
    const e = empresa(id);
    return `${cab('Editar roteiro', h(e.nome))}<form class="corpo" data-form="roteiro"><p class="fraca">A mudança vale só para esta empresa. Deixe um campo vazio para voltar ao texto original.</p>${L.roteiro(e, cfg(), agora()).map(f => `<label for="r-${f.id}">${h(f.titulo)}<textarea id="r-${f.id}" name="${f.id}">${h(f.texto)}</textarea></label>`).join('')}<button class="forte">Salvar roteiro</button><button type="button" data-acao="roteiroOriginal" data-id="${h(id)}">Voltar tudo ao original</button></form>`;
  },
  empresa({ id }) {
    const e = id ? empresa(id) : { cidade: 'Araruama', segmento: 'restaurante', chance: 'media', site: 'nao' };
    const cp = (n, r, x = '') => `<label for="e-${n}">${r}<input id="e-${n}" name="${n}" value="${h(e[n])}" autocomplete="off" ${x}></label>`;
    const sl = (n, r, m) => `<label for="e-${n}">${r}<select id="e-${n}" name="${n}">${opcoes(m, e[n])}</select></label>`;
    return `${cab(id ? 'Editar dados' : 'Nova empresa')}<form class="corpo" data-form="empresa">${cp('nome', 'Nome', 'required')}<div class="campos">${cp('telefone', 'Telefone com DDD', 'type="tel"')}${cp('instagram', 'Instagram', 'placeholder="@empresa"')}${sl('segmento', 'Tipo de negócio', L.SEGMENTOS)}${cp('cidade', 'Cidade', 'required')}${sl('chance', 'Chance de venda', L.CHANCE)}${sl('site', 'Site', L.SITE)}</div>
      <label for="e-elogio">Um elogio verdadeiro. Complete: "Gostei muito…"<input id="e-elogio" name="elogio" value="${h(e.elogio)}" placeholder="das fotos dos pratos"></label>
      <label for="e-dor">O problema que o site resolve<textarea id="e-dor" name="dor" placeholder="Deixe vazio para usar o gancho do tipo de negócio">${h(e.dor)}</textarea></label><label for="e-notas">Anotações<textarea id="e-notas" name="notas">${h(e.notas)}</textarea></label><p class="alerta" id="erro"></p><button class="forte">Salvar empresa</button>${id ? `<button type="button" class="perigo" data-acao="apagar" data-id="${h(id)}">Apagar empresa</button>` : ''}</form>`;
  },
  importar: () => `${cab('Importar lista')}<form class="corpo" data-form="importar"><p>Copie da planilha e cole aqui, com os títulos na primeira linha. Só o nome é obrigatório. Empresas repetidas são puladas.</p><p class="p fraca">Colunas: ${L.CABECALHO.join(', ')}</p><label for="arquivo">Arquivo CSV<input id="arquivo" type="file" accept=".csv,text/csv,text/plain"></label><label for="colado">Ou cole a lista<textarea id="colado" name="colado" rows="8" placeholder="nome;segmento;cidade;telefone;instagram;chance"></textarea></label><p id="previa" aria-live="polite"></p><button class="forte" disabled id="btImportar">Importar</button></form>`,
  extra: ({ id }) => `${cab('Registrar extra pago', h(empresa(id).nome))}<form class="corpo" data-form="extra"><label for="x-nome">O que foi vendido<input id="x-nome" name="nome" required></label><label for="x-valor">Valor pago (R$)<input id="x-valor" name="valor" type="number" inputmode="decimal" min="1" step="0.01" required></label><label for="x-com">Comissão da vendedora (R$)<input id="x-com" name="comissao" type="number" inputmode="decimal" min="0" step="0.01" required></label><p class="fraca">Sugestão: ${cfg().extraPct}% do valor. Pode mudar.</p><button class="forte">Salvar extra</button></form>`,
  ajustes() {
    const c = cfg();
    return `${cab('Ajustes')}<form class="corpo" data-form="ajustes"><label for="c-vendedora">Nome da vendedora<input id="c-vendedora" name="vendedora" value="${h(c.vendedora)}"></label><div class="campos"><label for="c-metaDia">Meta de ligações por dia<input id="c-metaDia" name="metaDia" type="number" min="1" max="100" value="${h(c.metaDia)}" required></label><label for="c-promoAte">Último dia da promoção<input id="c-promoAte" name="promoAte" type="date" value="${h(c.promoAte)}" required></label><label for="c-horaIni">Reuniões a partir de<input id="c-horaIni" name="horaIni" type="time" value="${h(c.horaIni)}" required></label><label for="c-horaFim">Reuniões até<input id="c-horaFim" name="horaFim" type="time" value="${h(c.horaFim)}" required></label></div>
      <fieldset><legend>Dias de reunião</legend><div class="escolhas">${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d, i) => `<label><input type="checkbox" id="c-dia${i}" name="dias" value="${i}" ${c.dias.includes(i) ? 'checked' : ''}>${d}</label>`).join('')}</div></fieldset><button class="forte">Salvar ajustes</button></form>`;
  },
};
// o aviso pode estar dentro da folha: não some quando ela é redesenhada
function pintar(html) { const dentro = folha.contains(toast); compassar(folha, seg()); raiz.classList.add('coberto'); folha.innerHTML = html; if (dentro) folha.append(toast); }
function abrir(nome, arg = {}, volta = null) {
  atual = { nome, arg, volta };
  pintar(FOLHAS[nome](arg)); if (!folha.open) folha.showModal(); folha.scrollTop = 0;
  if (nome === 'resultado') conferir(folha.querySelector('form'));
}
function fechar() { const v = atual?.volta; if (v && (!v.arg.id || empresa(v.arg.id))) abrir(v.nome, v.arg); else { atual = null; folha.close(); } }
folha.addEventListener('close', () => { raiz.classList.remove('coberto'); document.body.append(toast); });
folha.addEventListener('cancel', ev => { ev.preventDefault(); fechar(); });

let tempo;
function avisar(texto, desfazer) {
  const t = toast; clearTimeout(tempo);
  t.innerHTML = `<span></span>${desfazer ? '<button>Desfazer</button>' : ''}`; t.firstChild.textContent = texto;
  if (desfazer) t.lastChild.onclick = () => { t.classList.remove('on'); desfazer(); };
  // o dialog cobre a página, então o aviso entra nele quando está aberto
  (folha.open ? folha : document.body).append(t); t.classList.add('on');
  tempo = setTimeout(() => t.classList.remove('on'), desfazer ? 7000 : 3500);
}
const semId = ({ id, ...e }) => e;
async function salvar(col, id, valor, ok, desfazer) {
  try { await gravar(col, id, valor); if (ok) avisar(ok, desfazer); return true; }
  catch (er) { avisar(er?.code === 'quota_exceeded' ? 'O espaço acabou. Apague empresas antigas.' : er?.code === 'invalid_argument' ? 'Sem permissão para salvar. Peça acesso de editor.' : 'Não salvou. Tente de novo.'); return false; }
}
async function resultado(id, tipo, d = {}) {
  const e = empresa(id), novo = { ...semId(e), ...L.registrar(e, tipo, d, agora()) };
  const texto = { nao_atendeu: `Anotado. Ligar de novo ${quando(novo.retorno || agora())}`, retornar: 'Retorno salvo', reuniao: 'Reunião marcada', vendeu: 'Venda registrada!', recusou: 'Recusa anotada', bloquear: 'Empresa fora da fila', reabrir: 'Voltou para disponíveis' }[tipo];
  const cartao = $('#proxima'), antes = L.ligacoesDoDia(lista(), agora());
  atual = null; folha.close();
  if (cartao && !matchMedia('(prefers-reduced-motion:reduce)').matches) await cartao.animate([{}, { transform: 'translateX(110%) rotate(5deg)', opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished;
  const salvou = await salvar('empresas', id, novo, texto, () => salvar('empresas', id, semId(e), 'Desfeito'));
  const meta = cfg().metaDia, bateu = salvou && antes < meta && L.ligacoesDoDia([...lista().filter(x => x.id !== id), novo], agora()) >= meta;
  const festaMeta = () => bateu && comemorar('#5b2a8f', cena('meta', 900, 506), 'Meta batida!', `<p>${meta} ligações hoje. A rua inteira está acesa por sua causa.</p>`);
  if (salvou && tipo === 'vendeu') comemorar(fundoDe(novo), cena('venda', 640, 572), 'Vendeu!', `<p>${h(e.nome)} vai ganhar um ponto bom na internet.</p><p class="mais">+ ${L.reais(cfg().comissao)}</p><p>Libera quando o cliente pagar.</p>`, festaMeta);
  else festaMeta();
  if (salvou && cartao) $('#proxima')?.animate([{ transform: 'translateY(24px)', opacity: 0 }, {}], { duration: 320, easing: 'ease-out' });
}
function comemorar(cor, imagem, nome, texto, depois) {
  const f = document.createElement('div'); f.id = 'festa'; f.style.setProperty('--cor', cor); compassar(f, seg());
  f.innerHTML = `<div>${imagem}${titulo(nome, 2)}${texto}<button class="forte">Continuar</button></div>`;
  const fim = () => { f.remove(); tela.focus({ preventScroll: true }); depois?.(); };
  f.querySelector('button').onclick = fim; f.onkeydown = ev => ev.key === 'Escape' && fim();
  document.body.append(f); f.querySelector('button').focus();
  if (!parado()) festa(f, raiz.classList.contains('leve') ? 24 : 60);
}
function copiar(texto) { navigator.clipboard.writeText(texto).then(() => avisar('Copiado'), () => avisar('Não deu para copiar neste aparelho')); }

function conferir(f) {
  const { arg } = atual, d = new FormData(f);
  if (arg.tipo === 'reuniao' && d.get('quando')) $('#choque').textContent = L.avisosReuniao(lista(), d.get('quando'), arg.id, cfg(), agora()).join(' ');
  if (arg.tipo === 'vendeu') { const t = L.TABELAS[d.get('tabela')], p = +d.get('desconto'); $('#conta').innerHTML = `Montagem: <b>${L.reais(Math.round(t.montagem * (100 - p)) / 100)}</b>. ${p ? '<span class="alerta">Avise o Italo sobre o desconto antes de fechar.</span>' : ''}`; }
}

const EXEMPLOS = [
  ['Restaurante Maré Mansa', 'restaurante', 'Araruama', 'alta', 'nao', 'das fotos dos pratos', 'O cardápio está só em foto antiga, e o pessoal pergunta o preço nos comentários.'],
  ['Barbearia Ponto Certo', 'barbearia', 'Araruama', 'alta', 'link', 'do acabamento dos cortes', ''],
  ['Pousada Brisa da Lagoa', 'pousada', 'Saquarema', 'media', 'nao', 'da vista da varanda', ''],
  ['Pet Amigo Banho e Tosa', 'petshop', 'Iguaba Grande', 'media', 'verificar', '', ''],
  ['Doces da Vila', 'confeitaria', 'São Pedro da Aldeia', 'alta', 'nao', 'dos bolos decorados', ''],
  ['Studio Corpo Leve', 'academia', 'Cabo Frio', 'baixa', 'link', '', ''],
].map(([nome, segmento, cidade, chance, site, elogio, dor], i) => ({ nome, segmento, cidade, chance, site, elogio, dor, telefone: `2290000000${i + 1}`, instagram: '', status: 'disponivel', hist: [], exemplo: true }));

const ACOES = {
  movimento() { movimento(raiz.classList.contains('sem-motion')); desenhar(); $('[data-acao=movimento]').focus(); },
  async exemplos() { for (const [i, e] of EXEMPLOS.entries()) if (!await salvar('empresas', 'exemplo-' + (i + 1), e)) return; avisar('Exemplos carregados'); },
  async limparExemplos() { for (const e of lista().filter(x => x.exemplo)) { if (dados.pagamentos[e.id] && !await salvar('pagamentos', e.id, null)) return; if (!await salvar('empresas', e.id, null)) return; } avisar('Exemplos apagados'); },
  exportar: () => copiar(L.exportar(lista())),
  clientePagou({ id }) { const p = dados.pagamentos[id]; salvar('pagamentos', id, { ...p, clientePagou: agora(), comissao: cfg().comissao }, 'Comissão liberada', () => salvar('pagamentos', id, p || null, 'Desfeito')); },
  comissaoPaga({ id, extra }) { const p = dados.pagamentos[id], i = +extra; salvar('pagamentos', id, i < 0 ? { ...p, pagaEm: agora() } : { ...p, extras: p.extras.map((x, j) => j === i ? { ...x, pagaEm: agora() } : x) }, 'Comissão marcada como paga', () => salvar('pagamentos', id, p, 'Desfeito')); },
  async roteiroOriginal({ id }) { if (await salvar('empresas', id, { ...semId(empresa(id)), roteiro: {} }, 'Roteiro original de volta')) fechar(); },
  async apagar({ id }) { const e = empresa(id); if (dados.pagamentos[id]?.clientePagou) return avisar('Esta venda já foi paga. Não dá para apagar.'); if (await salvar('empresas', id, null)) { atual = null; folha.close(); avisar('Empresa apagada', () => salvar('empresas', id, semId(e), 'Empresa de volta')); } },
};
const FORMS = {
  resultado: d => resultado(atual.arg.id, atual.arg.tipo, Object.fromEntries(d)),
  async roteiro(d) {
    const e = empresa(atual.arg.id), t = agora(), promo = L.tabelaDoDia(t, cfg()) === 'promo', r = {};
    for (const f of L.roteiro(e, cfg(), t)) { const x = d.get(f.id).trim(); if (x && x !== f.original) r[f.id] = { texto: x, promo }; }
    if (await salvar('empresas', e.id, { ...semId(e), roteiro: r }, 'Roteiro salvo')) fechar();
  },
  async empresa(d) {
    const { id } = atual.arg, b = Object.fromEntries(d), n = { ...L.normalizar(b), notas: b.notas.trim() }, r = L.repetida({ ...n, id }, lista());
    if (r) { $('#erro').textContent = `${r.nome} já está na lista com os mesmos dados.`; return; }
    const novoId = id || crypto.randomUUID();
    if (!await salvar('empresas', novoId, { ...(id ? semId(empresa(id)) : { status: 'disponivel', hist: [] }), ...n }, 'Empresa salva')) return;
    if (id) fechar(); else abrir('ficha', { id: novoId });
  },
  async importar(d) {
    const { novas } = L.importar(d.get('colado'), lista()); let n = 0; $('#btImportar').disabled = true;
    for (const e of novas) { if (!await salvar('empresas', crypto.randomUUID(), { ...e, notas: '', status: 'disponivel', hist: [] })) break; $('#previa').textContent = `Importando ${++n} de ${novas.length}…`; }
    if (n === novas.length) { atual = null; folha.close(); avisar(`${n} ${n === 1 ? 'empresa importada' : 'empresas importadas'}`); } else { avisar(`Parou em ${n} de ${novas.length}. Importe de novo: as repetidas são puladas.`); previa(); }
  },
  async extra(d) { const { id } = atual.arg, p = dados.pagamentos[id]; if (await salvar('pagamentos', id, { ...p, extras: [...(p.extras || []), { nome: d.get('nome'), valor: +d.get('valor'), comissao: +d.get('comissao'), em: agora() }] }, 'Extra registrado')) fechar(); },
  async ajustes(d) { const n = { ...cfg(), ...Object.fromEntries(d), metaDia: +d.get('metaDia'), dias: d.getAll('dias').map(Number) }; if (await salvar('config', 'geral', n, 'Ajustes salvos')) fechar(); },
};
function previa() {
  const t = $('#colado').value; if (!t.trim()) { $('#previa').textContent = ''; $('#btImportar').disabled = true; return; }
  const r = L.importar(t, lista());
  $('#previa').textContent = r.erro || `${r.novas.length} para importar: ${r.novas.slice(0, 3).map(e => e.nome).join(', ')}${r.novas.length > 3 ? '…' : ''}. ${r.puladas.length ? `Puladas: ${r.puladas.slice(0, 5).join('; ')}${r.puladas.length > 5 ? '…' : ''}.` : ''}`;
  $('#btImportar').disabled = !r.novas.length;
}

/* ---------- eventos ---------- */
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.abrir) abrir('ficha', { id: d.abrir });
  else if (d.folha) abrir(d.folha, { id: d.id }, folha.open ? { nome: atual.nome, arg: atual.arg } : null);
  else if ('fechar' in d) fechar();
  else if (d.filtro) { filtro = d.filtro; busca = ''; const x = $('.filtros').scrollLeft; desenhar(); $('.filtros').scrollLeft = x; $(`[data-filtro=${filtro}]`).focus({ preventScroll: true }); }
  else if (d.res) { const { id } = atual.arg; ['nao_atendeu', 'reabrir'].includes(d.res) ? resultado(id, d.res) : abrir('resultado', { id, tipo: d.res }, { nome: 'ficha', arg: { id } }); }
  else if (d.copiar) { const e = empresa(atual.arg.id); copiar(d.copiar === 'fone' ? fone(e.telefone) : d.copiar === 'reuniao' ? L.mensagemReuniao(e, cfg()) : L.mensagemWhats(e, cfg())); }
  else if (d.acao) ACOES[d.acao](d);
});
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = ev.target, b = f.querySelector('button.forte'); if (b.disabled) return;
  b.disabled = true; try { await FORMS[f.dataset.form](new FormData(f)); } catch (er) { avisar(er.message); } finally { if (f.dataset.form !== 'importar') b.disabled = false; }
});
document.addEventListener('input', async ev => {
  const i = ev.target;
  if (i.id === 'busca') { busca = i.value; mostrarResultados(); }
  else if (i.id === 'arquivo') { if (i.files[0]) { $('#colado').value = await i.files[0].text(); previa(); } }
  else if (i.id === 'colado') previa();
  else if (i.id === 'x-valor') $('#x-com').value = (i.value * cfg().extraPct / 100).toFixed(2);
  else if (atual?.nome === 'resultado') conferir(i.form);
});
addEventListener('hashchange', () => { busca = ''; desenhar(); scrollTo(0, 0); tela.focus({ preventScroll: true }); });
// a fila e o preço dependem da hora
setInterval(() => { if (!document.hidden && !folha.open) desenhar(); }, 60000);

// uma nova versão recarrega a página: guarda o que estava aberto e digitado
const campos = () => [...folha.querySelectorAll('input:not([type=file]),textarea,select')];
window.claude?.hot?.snapshot?.(() => ({ atual, v: atual ? campos().map(c => /radio|checkbox/.test(c.type) ? c.checked : c.value) : [] }));
let guardado = null;
window.claude?.hot?.ready?.(d => { guardado = d; restaurar(); });
function restaurar() {
  if (!estado.pronto || !guardado?.atual || !FOLHAS[guardado.atual.nome]) return;
  const { atual: a, v } = guardado; guardado = null;
  if (a.arg.id && !empresa(a.arg.id)) return;
  abrir(a.nome, a.arg, a.volta);
  const cs = campos(); if (cs.length === v.length) cs.forEach((c, i) => { if (typeof v[i] === 'boolean') c.checked = v[i]; else c.value = v[i]; });
  if (a.nome === 'importar') previa();
}
desenhar();
conectar(() => {
  desenhar(); restaurar();
  if (atual?.nome === 'ficha' && folha.open) { const y = folha.scrollTop; pintar(FOLHAS.ficha(atual.arg)); folha.scrollTop = y; }
});
