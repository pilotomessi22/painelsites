import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../app/logica.js';
const cfg = { ...L.CONFIG, vendedora: 'Ana' };
const E = (o = {}) => ({ id: 'a', nome: 'Loja A', segmento: 'loja', cidade: 'Araruama', chance: 'media', site: 'nao', status: 'disponivel', hist: [], ...o });

test('preço troca sozinho depois do prazo', () => {
  assert.equal(L.tabelaDoDia('2026-12-31T23:59', cfg), 'promo');
  assert.equal(L.tabelaDoDia('2027-01-01T00:00', cfg), 'normal');
  const preco = a => L.roteiro(E(), cfg, a).find(p => p.id === 'preco').texto;
  assert.match(preco('2026-12-23T10:00'), /497.*147/);
  assert.match(preco('2027-01-02T10:00'), /797.*187/);
  assert.doesNotMatch(preco('2027-01-02T10:00'), /497/);
});
test('preço editado na promoção não aparece depois dela; o resto editado fica', () => {
  const e = E({ roteiro: { preco: { texto: 'só 497', promo: true }, abertura: { texto: 'Oi!', promo: true } } });
  const r = L.roteiro(e, cfg, '2027-01-02T10:00');
  assert.equal(r.find(p => p.id === 'preco').editado, false);
  assert.equal(r.find(p => p.id === 'abertura').texto, 'Oi!');
});
test('não diz que falta site sem ter conferido', () => {
  assert.doesNotMatch(L.roteiro(E({ site: 'verificar' }), cfg, '2026-12-23T10:00')[1].texto, /não achei/);
});
test('desconto até 15% e venda guarda o preço', () => {
  const v = d => L.registrar(E(), 'vendeu', { tabela: 'promo', desconto: d, forma: 'Pix' }, '2026-12-23T10:00');
  assert.deepEqual([v(10).venda.montagem, v(10).venda.mensal], [447.3, 147]);
  for (const d of [16, -1, NaN, 'x']) assert.throws(() => v(d));
});
test('comissão só libera quando o cliente paga', () => {
  const e = E({ status: 'vendida', venda: { em: '2026-12-23T10:00' } });
  const c = p => L.comissoes([e], { a: p }, cfg);
  assert.equal(c(undefined)[0].situacao, 'aguardando');
  assert.equal(L.soma(c({ clientePagou: '2027-01-03T10:00' }), 'liberada', '2027-01'), 100);
  assert.equal(L.soma(c({ clientePagou: '2027-01-03T10:00' }), 'liberada', '2026-12'), 0);
  const x = c({ clientePagou: '2027-01-03T10:00', pagaEm: '2027-01-05T10:00', extras: [{ nome: 'Página', comissao: 20, em: '2027-01-09T10:00' }] });
  assert.equal(L.soma(x, 'paga'), 100); assert.equal(L.soma(x, 'liberada'), 20);
});
test('fila: retorno vencido primeiro, bloqueada e futuro fora', () => {
  const agora = '2026-12-23T10:30';
  const f = L.fila([E({ id: '1', chance: 'alta' }), E({ id: '2', status: 'retornar', retorno: '2026-12-23T10:00', chance: 'baixa' }), E({ id: '3', status: 'retornar', retorno: '2026-12-24T10:00' }), E({ id: '4', bloqueada: true }), E({ id: '5', status: 'reuniao' })], agora);
  assert.deepEqual(f.map(e => e.id), ['2', '1']);
});
test('não atendeu: outro período, pula domingo, descansa na quarta', () => {
  assert.equal(L.proximaTentativa('2026-12-23T10:00', 1), '2026-12-23T15:00');
  assert.equal(L.proximaTentativa('2026-12-26T16:00', 1), '2026-12-28T10:00');
  assert.ok(L.proximaTentativa('2026-12-23T10:00', 4) > '2027-01-20');
});
test('agenda avisa choque e horário fora', () => {
  const o = E({ id: 'b', nome: 'B', status: 'reuniao', reuniao: '2026-12-24T14:00' }), agora = '2026-12-23T10:00';
  assert.match(L.avisosReuniao([o], '2026-12-24T14:30', 'a', cfg, agora)[0], /já tem reunião/);
  assert.equal(L.avisosReuniao([o], '2026-12-24T15:00', 'a', cfg, agora).length, 0);
  assert.equal(L.avisosReuniao([o], '2026-12-24T14:00', 'b', cfg, agora).length, 0);
  assert.equal(L.avisosReuniao([], '2026-12-27T14:00', 'a', cfg, agora).length, 1);
});
test('importa, normaliza e pula repetidas', () => {
  const t = 'Nome;Tipo;Cidade;WhatsApp;Instagram;Chance;Site\n"Bar ""do"" Zé; matriz";restaurante;Saquarema;+55 (22) 90000-0001;https://www.instagram.com/barze/?hl=pt;alta;não tem site\nBar 2;;;22900000001;;;\n;;;;;;';
  const r = L.importar(t, []);
  assert.equal(r.novas.length, 1); assert.equal(r.puladas.length, 1);
  assert.deepEqual(r.novas[0], { nome: 'Bar "do" Zé; matriz', segmento: 'restaurante', cidade: 'Saquarema', telefone: '22900000001', instagram: 'barze', chance: 'alta', site: 'nao', elogio: '', dor: '' });
  assert.ok(L.importar('Loja X;Araruama', []).erro);
  const volta = L.importar(L.exportar([{ ...r.novas[0], status: 'disponivel' }]), []).novas[0];
  assert.deepEqual(volta, r.novas[0]);
});
test('conta só ligações de hoje', () => {
  assert.equal(L.ligacoesDoDia([E({ hist: [{ t: '2026-12-23T09:00', tipo: 'nao_atendeu' }, { t: '2026-12-23T23:59', tipo: 'recusou' }, { t: '2026-12-22T09:00', tipo: 'recusou' }, { t: '2026-12-23T09:00', tipo: 'reabrir' }] })], '2026-12-23T12:00'), 2);
});

test('todo roteiro explica o pedido pronto no WhatsApp, com ou sem dor própria', () => {
  for (const segmento of Object.keys(L.SEGMENTOS)) for (const dor of ['', 'Dor da empresa.']) {
    const e = E({ segmento, dor }), r = L.roteiro(e, cfg, '2026-12-23T10:00'), p = id => r.find(x => x.id === id).texto;
    for (const t of [p('gancho'), L.mensagemWhats(e, cfg)]) { assert.match(t, /pront[oa] no seu WhatsApp/); assert.doesNotMatch(t, /undefined/); if (dor) assert.match(t, /Dor da empresa/); }
    assert.match(p('como'), /mensagem já escrita, por exemplo: “Oi!/);
  }
});
