// Percorre o painel no navegador: PAINEL=http://localhost:8123 node testes/tela.mjs [pasta de imagens]
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.env.PAINEL || 'http://localhost:8123', pasta = process.argv[2];
const b = await chromium.launch(), erros = [];
const foto = async (p, n) => pasta && (await new Promise(r => setTimeout(r, 450)), p.screenshot({ path: `${pasta}/${n}.png` }));
async function abrir(w, hh, data = '2026-12-23T10:30:00', dark) {
  const c = await b.newContext({ viewport: { width: w, height: hh }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', colorScheme: dark ? 'dark' : 'light' }), p = await c.newPage(); p.setDefaultTimeout(4000);
  await p.clock.install({ time: new Date(data + '-03:00') });
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && erros.push(m.text()));
  await p.goto(url); return p;
}
const largura = async (p, n) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && (!folha.open || folha.scrollWidth <= folha.clientWidth)), 'rolagem lateral em ' + n);
const p = await abrir(390, 844), botao = n => p.getByRole('button', { name: n, exact: true });
await botao('Carregar exemplos').click(); await p.getByText('Exemplos carregados').waitFor();
await p.clock.runFor(4000); await foto(p, 'hoje');
await botao('Ver roteiro e ligar').click(); await p.clock.runFor(500); await foto(p, 'ficha');
const primeira = await p.locator('#folha h2').first().textContent();
await botao('Editar').click(); await p.locator('#r-abertura').fill('Oi! <b>teste</b>'); await botao('Salvar roteiro').click();
await p.getByText('Oi! <b>teste</b>').waitFor();
await botao('Reunião').click(); await p.locator('#quando').fill('2026-12-24T14:00'); await p.clock.runFor(500); await foto(p, 'reuniao'); await botao('Marcar reunião').click();
await p.getByText('Reunião marcada', { exact: true }).waitFor(); await p.clock.runFor(1500);
assert.notEqual(await p.locator('#proxima h2').textContent(), primeira);
assert.equal(await p.locator('.rua .acesa').count(), 1);
await botao('Ver roteiro e ligar').click(); await botao('Reunião').click(); await p.locator('#quando').fill('2026-12-24T14:30');
assert.match(await p.locator('#choque').textContent(), /já tem reunião/);
await botao('Voltar').click(); await botao('Não atendeu').click(); await p.getByText('Ligar de novo hoje às 15:00').waitFor();
await botao('Desfazer').click(); await p.getByText('Desfeito').waitFor(); assert.equal(await p.locator('.rua .acesa').count(), 1);
await p.goto(url + '#agenda'); await p.getByRole('button', { name: primeira }).click(); await largura(p, 'ficha');
await botao('Vendeu').click(); await p.locator('#desconto').fill('10'); await p.getByText('Pix', { exact: true }).click(); assert.match(await p.locator('#conta').textContent(), /447,30.*Avise/);
await p.clock.runFor(500); await foto(p, 'venda'); await botao('Registrar venda').click(); await p.getByText('Venda registrada!').waitFor(); await foto(p, 'festa'); await botao('Continuar').click();
await p.goto(url + '#comissao'); assert.match(await p.locator('.dinheiro').textContent(), /LiberadoR\$ 0AguardandoR\$ 100/);
await p.goto(url + '#gestao'); await p.clock.runFor(8000); await foto(p, 'gestao'); await botao('Cliente pagou').click(); await botao('Já paguei').click();
await p.goto(url + '#comissao'); assert.match(await p.locator('.dinheiro').textContent(), /Já recebeuR\$ 100/); await foto(p, 'comissao');
await p.getByRole('button', { name: primeira }).click(); await botao('Registrar extra pago').click(); await p.locator('#x-nome').fill('Página'); await p.locator('#x-valor').fill('200'); assert.equal(await p.locator('#x-com').inputValue(), '20.00'); await botao('Salvar extra').click();
await botao('Fechar').click(); assert.match(await p.locator('.dinheiro').textContent(), /LiberadoR\$ 20/);
await p.goto(url + '#gestao'); await botao('Importar lista').click(); await p.locator('#colado').fill('nome;telefone;cidade\n<img src=x onerror=alert(1)>;22911111111;Saquarema\nDoces da Vila;;São Pedro da Aldeia'); assert.match(await p.locator('#previa').textContent(), /1 para importar.*já está na lista/);
await botao('Importar').click(); await p.getByText('1 empresa importada').waitFor();
await botao('Apagar exemplos').click(); await p.getByText('Exemplos apagados').waitFor();
await p.goto(url + '#empresas'); assert.equal(await p.locator('.lista li').count(), 1); assert.equal(await p.locator('main img').count(), 0);
await p.locator('.item').click(); await botao('Não ligar mais').click(); await botao('Não ligar mais').click(); await p.getByText('Empresa fora da fila').waitFor();
await p.locator('#busca').fill('saqua'); await p.locator('.item').click(); assert.equal(await p.locator('a[href^="tel:"]').count(), 0); await botao('Fechar').click();
for (const [w, hh, dark] of [[360, 740, false], [390, 844, true], [1300, 850, false]]) {
  const q = await abrir(w, hh, '2027-01-04T10:30:00', dark); await q.getByRole('button', { name: 'Carregar exemplos' }).click(); await q.getByText('Exemplos carregados').waitFor(); await q.clock.runFor(5000);
  assert.match(await q.locator('main').textContent(), /797.*187/);
  for (const a of ['hoje', 'empresas', 'agenda', 'comissao', 'gestao']) { await q.goto(url + '#' + a); await q.clock.runFor(1500); await largura(q, a + w); await foto(q, `${a}-${w}`); }
  await q.getByRole('button', { name: 'Nome, meta e horários' }).click(); await largura(q, 'ajustes' + w); await q.clock.runFor(500); await foto(q, `ajustes-${w}`);
}
await b.close(); assert.deepEqual(erros, []); console.log('Tela ok');
