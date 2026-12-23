// Guarda os dados. Para trocar por Supabase depois, basta reescrever este arquivo com as mesmas funções.
// empresas/{id}, pagamentos/{id da empresa}, config/geral
const CHAVE = 'painel-vendas-v1', COLECOES = ['empresas', 'pagamentos', 'config'];
export const dados = { empresas: {}, pagamentos: {}, config: {} };
export const estado = { pronto: false, modo: 'carregando' }; // nuvem | aparelho | carregando | erro
let db, mudou = () => {};
const filas = {};

function lerLocal() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } }

export async function conectar(aoMudar) {
  mudou = aoMudar;
  db = window.claude?.use ? await window.claude.use('db').catch(() => null) : null;
  if (!db) {
    Object.assign(dados, lerLocal());
    addEventListener('storage', e => { if (e.key === CHAVE) { Object.assign(dados, lerLocal()); mudou(); } });
    estado.pronto = true; estado.modo = 'aparelho';
    return mudou();
  }
  const confirmadas = new Set();
  const relogio = setTimeout(() => { estado.modo = 'erro'; mudou(); }, 10000);
  for (const c of COLECOES) db.collection(c).onSnapshot(s => {
    dados[c] = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
    if (!s.metadata.fromCache) confirmadas.add(c);
    if (confirmadas.size === COLECOES.length) { clearTimeout(relogio); estado.pronto = true; estado.modo = 'nuvem'; }
    mudou();
  }, () => { clearTimeout(relogio); estado.pronto = false; estado.modo = 'erro'; mudou(); });
}

// Uma gravação por vez em cada documento. valor null apaga.
export function gravar(colecao, id, valor) {
  if (!estado.pronto) return Promise.reject(new Error('Os dados ainda não carregaram.'));
  if (!db) {
    const novo = { ...lerLocal() }; novo[colecao] = { ...novo[colecao] };
    if (valor) novo[colecao][id] = valor; else delete novo[colecao][id];
    try { localStorage.setItem(CHAVE, JSON.stringify(novo)); } catch { return Promise.reject(new Error('O aparelho não deixou salvar.')); }
    dados[colecao] = novo[colecao]; mudou();
    return Promise.resolve();
  }
  const ref = db.doc(`${colecao}/${id}`), chave = ref.path;
  const vez = (filas[chave] || Promise.resolve()).catch(() => {}).then(() => valor ? ref.set(valor) : ref.delete());
  filas[chave] = vez;
  return vez;
}
