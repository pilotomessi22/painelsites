// Confere a gravação na nuvem com um banco simulado: PAINEL=http://localhost:8123 node testes/nuvem.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage(), erros = []; p.setDefaultTimeout(5000);
p.on('pageerror', e => erros.push(e.message));
await p.addInitScript(() => {
  const mem = {}, ouv = {}, snap = c => ({ docs: Object.entries(mem[c] || {}).map(([id, v]) => ({ id, exists: true, data: () => Object.freeze(v) })), metadata: { fromCache: false } });
  const db = { collection: c => ({ onSnapshot: f => { ouv[c] = f; setTimeout(() => f(snap(c)), 50); } }), doc: path => { const [c, id] = path.split('/'); const emit = async () => { await new Promise(r => setTimeout(r, 5)); ouv[c](snap(c)); }; return { path, set: v => { if (window.falhar) return Promise.reject({ code: 'unavailable' }); (mem[c] ??= {})[id] = JSON.parse(JSON.stringify(v)); return emit(); }, delete: () => { delete mem[c]?.[id]; return emit(); } }; } };
  window.claude = { use: async n => n === 'db' ? db : null }; window.mem = mem;
});
await p.goto(process.env.PAINEL || 'http://localhost:8123');
await p.getByRole('button', { name: 'Carregar exemplos' }).click(); await p.getByText('Exemplos carregados').waitFor();
assert.equal(await p.locator('#aviso').isVisible(), false);
await p.getByRole('button', { name: 'Ver roteiro e ligar' }).click(); await p.getByRole('button', { name: 'Não atendeu' }).click(); await p.getByText('Anotado.').waitFor();
assert.equal(await p.evaluate(() => Object.values(mem.empresas).filter(e => e.status === 'nao_respondeu' && !('id' in e)).length), 1);
await p.evaluate(() => { window.falhar = true; });
await p.getByRole('button', { name: 'Ver roteiro e ligar' }).click(); await p.getByRole('button', { name: 'Não atendeu' }).click(); await p.getByText('Não salvou. Tente de novo.').waitFor();
assert.equal(await p.locator('.salina .sal').count(), 1);
await b.close(); assert.deepEqual(erros, []); console.log('Nuvem ok');
