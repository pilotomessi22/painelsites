// Regras do negócio, sem nada de tela. Datas são texto local "AAAA-MM-DDTHH:MM", que dá para comparar direto.
const p2 = n => String(n).padStart(2, '0');
export const local = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
export const reais = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const dataCurta = iso => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '';

export const CONFIG = {
  vendedora: '', metaDia: 20, promoAte: '2026-12-31', comissao: 100, extraPct: 10,
  horaIni: '09:00', horaFim: '18:00', dias: [1, 2, 3, 4, 5],
};
export const TABELAS = {
  promo: { nome: 'Promoção', montagem: 497, mensal: 147 },
  normal: { nome: 'Normal', montagem: 797, mensal: 187 },
  antiga: { nome: 'Proposta antiga de dezembro', montagem: 297, mensal: 137 },
};
export const DESCONTO_MAX = 15;
export const tabelaDoDia = (agora, cfg) => agora.slice(0, 10) <= cfg.promoAte ? 'promo' : 'normal';

export const STATUS = {
  disponivel: 'Disponíveis', nao_respondeu: 'Não respondeu', retornar: 'Ligar depois',
  reuniao: 'Reunião marcada', vendida: 'Vendidas', recusada: 'Recusadas',
};
export const CHANCE = { alta: 'Chance alta', media: 'Chance média', baixa: 'Chance baixa' };
export const SITE = { nao: 'Site não encontrado', link: 'Só link na bio', verificar: 'Site não conferido' };

// melhor = horas em que o dono costuma ter folga para atender
export const SEGMENTOS = {
  restaurante: { nome: 'Restaurante e lanchonete', melhor: [[10, 11], [15, 18]], busca: 'lugar para comer',
    gancho: 'Quem quer pedir pelo WhatsApp pergunta o cardápio, o preço, a entrega, e alguém precisa parar para responder um por um.',
    clique: 'o cliente vê o cardápio, escolhe os pratos', chega: 'o pedido', exemplo: 'Oi! Quero 2 pratos do dia e 1 suco, para entregar no Centro.',
    pergunta: 'Hoje, como o cliente vê o cardápio de vocês?', extras: ['Cardápio com mais itens e fotos', 'Página de reservas para feriado e alta temporada'] },
  barbearia: { nome: 'Barbearia', melhor: [[9, 11], [14, 16]], busca: 'barbearia',
    gancho: 'O cliente pergunta preço e horário no WhatsApp bem na hora que você está com a máquina na mão, né?',
    clique: 'o cliente escolhe o corte, o dia e o horário que prefere', chega: 'o pedido', exemplo: 'Oi! Quero corte e barba, sexta à tarde.',
    pergunta: 'Hoje, como o pessoal marca horário com vocês?', extras: ['Agenda online com horários livres', 'Página de planos mensais de corte'] },
  salao: { nome: 'Salão e estética', melhor: [[9, 11], [14, 16]], busca: 'salão',
    gancho: 'Cliente nova pergunta serviço, preço e horário no WhatsApp, e é difícil responder no meio de um atendimento.',
    clique: 'a cliente escolhe o serviço, o dia e o horário que prefere', chega: 'o pedido', exemplo: 'Oi! Quero escova e manicure, sábado de manhã.',
    pergunta: 'Quando uma cliente nova chama, o que ela mais pergunta?', extras: ['Agenda online com horários livres', 'Página para noivas e festas'] },
  pousada: { nome: 'Pousada e hospedagem', melhor: [[10, 12], [14, 17]], busca: 'pousada',
    gancho: 'Cada hóspede pergunta as mesmas coisas no WhatsApp: data, quarto, valor, café da manhã. Isso toma um tempão.',
    clique: 'o hóspede escolhe as datas, o quarto e quantas pessoas vêm', chega: 'o pedido de reserva', exemplo: 'Oi! Quero um quarto de casal, de sexta a domingo, para 2 pessoas.',
    pergunta: 'Hoje, a maioria das reservas chega direto ou por aplicativo?', extras: ['Página de pacotes de feriado', 'Versão do site em espanhol ou inglês'] },
  petshop: { nome: 'Pet shop e veterinário', melhor: [[9, 11], [14, 17]], busca: 'pet shop',
    gancho: 'No WhatsApp é sempre a mesma conversa: qual o porte, qual o serviço, se busca em casa.',
    clique: 'o cliente escolhe o porte do pet, o serviço e o dia', chega: 'o pedido', exemplo: 'Oi! Quero banho e tosa para um cachorro pequeno, na quinta.',
    pergunta: 'O que o pessoal mais pergunta no WhatsApp de vocês?', extras: ['Agenda online com horários livres', 'Página de planos mensais'] },
  academia: { nome: 'Academia e pilates', melhor: [[10, 12], [14, 16]], busca: 'academia',
    gancho: 'Quem quer começar pergunta horário, plano e como faz para conhecer, e alguém responde tudo de novo a cada pessoa.',
    clique: 'o aluno vê os horários, escolhe a aula e o melhor dia', chega: 'o pedido', exemplo: 'Oi! Quero conhecer a aula de terça, no fim da tarde.',
    pergunta: 'Quem quer conhecer o espaço hoje faz como?', extras: ['Página de aula experimental', 'Página com a grade de horários'] },
  clinica: { nome: 'Clínica e consultório', melhor: [[9, 11], [14, 17]], busca: 'clínica',
    gancho: 'Antes de marcar, o paciente pergunta quem atende, onde fica e quais os horários, e a recepção repete isso o dia todo.',
    clique: 'o paciente escolhe a especialidade e o melhor período', chega: 'o pedido', exemplo: 'Oi! Quero marcar uma consulta, de preferência de manhã.',
    pergunta: 'Como um paciente novo costuma achar vocês?', extras: ['Página para cada especialidade', 'Página de dúvidas frequentes'] },
  oficina: { nome: 'Oficina e autopeças', melhor: [[9, 11], [14, 16]], busca: 'oficina',
    gancho: 'No WhatsApp você precisa perguntar o carro, o ano e o problema antes de conseguir ajudar.',
    clique: 'o cliente escolhe o serviço e coloca o modelo e o ano do carro', chega: 'o pedido', exemplo: 'Oi! Quero um orçamento de freio para um carro 2015.',
    pergunta: 'Hoje os clientes novos chegam mais por indicação ou pela internet?', extras: ['Página para cada serviço', 'Página de dúvidas frequentes'] },
  loja: { nome: 'Loja e comércio', melhor: [[10, 12], [14, 17]], busca: 'loja',
    gancho: 'O cliente pergunta se tem, quanto custa e se entrega, e alguém responde a mesma coisa várias vezes.',
    clique: 'o cliente vê os produtos, escolhe o que quer, o tamanho e a cor', chega: 'o pedido', exemplo: 'Oi! Quero a blusa azul, tamanho M, para retirar na loja.',
    pergunta: 'Vocês vendem mais na loja ou pelo WhatsApp?', extras: ['Vitrine com mais produtos', 'Página de promoções'] },
  passeio: { nome: 'Passeio e turismo', melhor: [[8, 9], [16, 19]], busca: 'passeio',
    gancho: 'O turista pergunta a rota, o horário, o preço e se tem vaga, tudo no WhatsApp e em cima da hora.',
    clique: 'o turista escolhe o passeio, o dia e quantas pessoas vão', chega: 'o pedido', exemplo: 'Oi! Quero o passeio de barco no sábado, para 4 pessoas.',
    pergunta: 'O turista hoje acha vocês como?', extras: ['Página para cada passeio', 'Versão do site em espanhol ou inglês'] },
  confeitaria: { nome: 'Confeitaria e padaria', melhor: [[10, 12], [14, 16]], busca: 'confeitaria',
    gancho: 'Encomenda de bolo no WhatsApp é muita pergunta: tamanho, sabor, recheio, data.',
    clique: 'o cliente escolhe o tamanho, o sabor e a data', chega: 'a encomenda', exemplo: 'Oi! Quero um bolo de chocolate para 20 pessoas, no dia 15.',
    pergunta: 'Como a pessoa faz uma encomenda com vocês hoje?', extras: ['Cardápio de festas e datas especiais', 'Página com mais produtos e fotos'] },
  outro: { nome: 'Outro', melhor: [[9, 11], [14, 17]], busca: 'esse serviço',
    gancho: 'No WhatsApp as perguntas se repetem: o que tem, quanto custa, como funciona.',
    clique: 'o cliente vê as opções e escolhe o que precisa', chega: 'o pedido', exemplo: 'Oi! Vi no site e quero esse serviço para a semana que vem.',
    pergunta: 'Hoje, como os clientes novos acham vocês?', extras: ['Página para cada serviço', 'Página de dúvidas frequentes'] },
};
// vale para todo site vendido: o cliente escolhe no site e o WhatsApp abre com a mensagem escrita
const noSite = s => `Com um site de vocês, ${s.clique}, toca num botão e ${s.chega} já chega pronto no seu WhatsApp. É menos trabalho para vocês.`.replace('a encomenda já chega pronto', 'a encomenda já chega pronta');
export const segmento = e => SEGMENTOS[e.segmento] || SEGMENTOS.outro;
export const bomHorario = (e, agora) => { const h = +agora.slice(11, 13); return segmento(e).melhor.some(([a, b]) => h >= a && h < b); };

export const OBJECOES = [
  ['Já tenho Instagram', 'E o Instagram de vocês continua sendo muito importante. O site trabalha junto: a pessoa vê o post, entra no site, acha preço, endereço e já chama no WhatsApp. E quem procura no Google também encontra vocês.'],
  ['Já atendo pelo WhatsApp', 'Ótimo, e vai continuar atendendo por lá. A diferença é que o cliente já chega com tudo escolhido no site. Você responde menos pergunta repetida e só confirma.'],
  ['Está caro', 'Entendo. Pensa assim: a mensalidade já cobre a hospedagem, o endereço do site, a manutenção e os ajustes pequenos. E a montagem dá para parcelar no cartão. Quantos clientes a mais por mês já pagariam isso?'],
  ['Vou pensar', 'Claro, sem pressa. Só para eu te ajudar: ficou dúvida no preço ou em como o site vai funcionar? Se quiser, você vê a demonstração primeiro e pensa depois.'],
  ['Não tenho tempo', 'Por isso mesmo a gente faz tudo. Você só confere no final. Posso marcar 10 minutinhos no horário mais calmo do seu dia?'],
  ['Já tenho quem faça', 'Que bom! E já está no ar ou ainda está fazendo? Se quiser, o Italo te mostra a ideia dele e você compara, sem compromisso.'],
  ['Manda no WhatsApp', 'Mando sim. Qual é o melhor número? E já deixo um horário reservado para o Italo te mostrar direitinho. Amanhã de manhã ou de tarde?'],
  ['Isso é golpe?', 'Faz bem em perguntar. Você não paga nada agora. O Italo é de Araruama, faz uma chamada com você e mostra tudo antes de qualquer decisão.'],
  ['Por que pagar todo mês?', 'É o que mantém o site no ar: hospedagem, endereço do site, manutenção e ajustes pequenos. Você não precisa se preocupar com nada disso.'],
  ['Tem desconto?', 'Posso ver com o Italo o que dá para fazer. Se a gente conseguir uma condição boa, você fecha essa semana?'],
];

export function roteiro(e, cfg, agora) {
  const s = segmento(e), v = cfg.vendedora || '[seu nome]', promo = tabelaDoDia(agora, cfg) === 'promo';
  const t = TABELAS[promo ? 'promo' : 'normal'];
  const entrada = e.elogio ? `Vi o Instagram de vocês e gostei muito ${e.elogio}.` : `Achei vocês pesquisando ${s.busca} em ${e.cidade}.`;
  const falta = e.site === 'nao' ? ' Só que procurei o site e não achei.' : e.site === 'link' ? ' Só que na bio só tem um link simples, ainda não tem um site de vocês.' : '';
  const passos = [
    ['abertura', 'Comece assim', `Oi, tudo bem? Aqui é a ${v}, da Ponto Bom Digital. Eu trabalho com o Italo, de Araruama, que cria sites profissionais. É com o dono que eu falo?`],
    ['gancho', 'O gancho', `${entrada}${falta} ${e.dor || s.gancho} ${noSite(s)}`],
    ['pergunta', 'Pergunte e escute', s.pergunta],
    ['como', 'Explique o site', `Funciona assim: ${s.clique}. Aí toca no botão e o WhatsApp abre com a mensagem já escrita, por exemplo: “${s.exemplo}” Você não precisa ficar perguntando tudo, só confere e confirma.`],
    ['convite', 'Faça o convite', 'O Italo pode te mostrar como ficaria o site de vocês. São 10 minutinhos, sem compromisso. Fica melhor amanhã de manhã ou de tarde?'],
    ['preco', 'Só se perguntar o preço', promo
      ? `A montagem está ${reais(t.montagem)}, e depois são ${reais(t.mensal)} por mês, já com hospedagem, manutenção e ajustes pequenos. Esse preço vale até ${dataCurta(cfg.promoAte)}. Depois vai para ${reais(797)} mais ${reais(187)} por mês. Quem fecha antes continua pagando o preço menor.`
      : `A montagem é ${reais(t.montagem)}, e depois são ${reais(t.mensal)} por mês, já com hospedagem, manutenção e ajustes pequenos. Dá para parcelar a montagem no cartão.`],
    ['fechar', 'Antes de desligar', 'Combinado! Vou anotar o dia e a hora aqui. Esse número tem WhatsApp? Te mando a confirmação por lá.'],
  ];
  return passos.map(([id, titulo, original]) => {
    const o = e.roteiro?.[id];
    // texto de preço editado na promoção não pode sobreviver à troca de tabela
    const vale = o && (id !== 'preco' || o.promo === promo);
    return { id, titulo, original, texto: vale ? o.texto : original, editado: !!vale };
  });
}
export function mensagemWhats(e, cfg) {
  const v = cfg.vendedora || '[seu nome]';
  const porque = e.elogio ? `Vi o Instagram de vocês e gostei muito ${e.elogio}.` : `Achei vocês pesquisando ${segmento(e).busca} em ${e.cidade}.`;
  return `Oi, tudo bem? Aqui é a ${v}, da Ponto Bom Digital. Trabalho com o Italo, de Araruama, que cria sites profissionais.\n\n${porque} ${e.dor || segmento(e).gancho}\n\n${noSite(segmento(e))}\n\nQuer ver uma demonstração de como ficaria o site de vocês, sem compromisso?`;
}
export const mensagemReuniao = (e, cfg) => `Oi! Aqui é a ${cfg.vendedora || '[seu nome]'}, da Ponto Bom Digital. Confirmando a conversa com o Italo sobre o site: dia ${dataCurta(e.reuniao)}, às ${e.reuniao.slice(11)}. Qualquer mudança, me avisa por aqui. Até lá!`;

const emDias = (agora, dias, hora) => {
  const d = new Date(agora); d.setDate(d.getDate() + dias);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return local(d).slice(0, 11) + hora;
};
// Quem não atendeu volta em outro período; na quarta tentativa descansa 30 dias.
export function proximaTentativa(agora, tentativas) {
  if (tentativas >= 4) return emDias(agora, 30, '10:00');
  return agora.slice(11) < '12:00' ? agora.slice(0, 11) + '15:00' : emDias(agora, 1, '10:00');
}

export function registrar(e, tipo, dados, agora) {
  const hist = [...(e.hist || []), { t: agora, tipo, nota: dados.nota || '' }];
  const base = { hist, retorno: null };
  switch (tipo) {
    case 'nao_atendeu': {
      const tentativas = (e.tentativas || 0) + 1;
      return { ...base, status: 'nao_respondeu', tentativas, retorno: proximaTentativa(agora, tentativas) };
    }
    case 'retornar': return { ...base, status: 'retornar', retorno: dados.quando };
    case 'reuniao': return { ...base, status: 'reuniao', reuniao: dados.quando, contato: dados.contato || e.contato || '' };
    case 'vendeu': {
      const t = TABELAS[dados.tabela], pct = Number(dados.desconto ?? 0);
      if (!t || !(pct >= 0 && pct <= DESCONTO_MAX)) throw new Error(`O desconto vai de 0% a ${DESCONTO_MAX}%.`);
      return { ...base, status: 'vendida', venda: { em: agora, tabela: dados.tabela, desconto: pct, montagem: Math.round(t.montagem * (100 - pct)) / 100, mensal: t.mensal, forma: dados.forma } };
    }
    case 'recusou': return { ...base, status: 'recusada', motivo: dados.motivo || '' };
    case 'bloquear': return { ...base, status: 'recusada', motivo: 'Pediu para não ligar', bloqueada: true };
    case 'reabrir': return { ...base, status: 'disponivel', motivo: '' };
  }
  throw new Error('Resultado desconhecido: ' + tipo);
}

const LIGACAO = ['nao_atendeu', 'retornar', 'reuniao', 'recusou', 'bloquear', 'vendeu'];
export const eventos = (empresas, desde, ate = '9999') => empresas.flatMap(e => (e.hist || []).filter(h => h.t >= desde && h.t < ate));
export const ligacoesDoDia = (empresas, agora) => eventos(empresas, agora.slice(0, 10), agora.slice(0, 10) + 'U').filter(h => LIGACAO.includes(h.tipo)).length;

export function fila(empresas, agora) {
  const pontos = e => (e.status === 'retornar' ? 100 : 0) + ({ alta: 30, media: 20, baixa: 10 }[e.chance] || 15) + (bomHorario(e, agora) ? 15 : 0) - (e.tentativas || 0) * 3;
  return empresas
    .filter(e => !e.bloqueada && (e.status === 'disponivel' || (['nao_respondeu', 'retornar'].includes(e.status) && (e.retorno || '') <= agora)))
    .sort((a, b) => pontos(b) - pontos(a) || a.nome.localeCompare(b.nome));
}

export function avisosReuniao(empresas, quando, exceto, cfg, agora) {
  const avisos = [], ms = new Date(quando).getTime();
  if (quando < agora) avisos.push('Esse horário já passou.');
  const outra = empresas.find(e => e.id !== exceto && e.status === 'reuniao' && Math.abs(new Date(e.reuniao) - ms) < 36e5);
  if (outra) avisos.push(`O Italo já tem reunião com ${outra.nome} às ${outra.reuniao.slice(11)}.`);
  const h = quando.slice(11);
  if (!cfg.dias.includes(new Date(quando).getDay()) || h < cfg.horaIni || h >= cfg.horaFim) avisos.push('Fora do horário de reuniões do Italo.');
  return avisos;
}

// Uma linha por comissão. Só é liberada quando o cliente paga.
export function comissoes(empresas, pagamentos, cfg) {
  return empresas.filter(e => e.status === 'vendida').flatMap(e => {
    const p = pagamentos[e.id] || {};
    const sit = x => x.pagaEm ? 'paga' : x.clientePagou ? 'liberada' : 'aguardando';
    return [
      { id: e.id, extra: -1, nome: e.nome, desc: 'Venda do site', valor: p.comissao ?? cfg.comissao, situacao: sit(p), data: p.clientePagou || e.venda.em },
      ...(p.extras || []).map((x, i) => ({ id: e.id, extra: i, nome: e.nome, desc: x.nome, valor: x.comissao, situacao: x.pagaEm ? 'paga' : 'liberada', data: x.em })),
    ];
  }).sort((a, b) => b.data.localeCompare(a.data));
}
export const soma = (linhas, situacao, mes = '') => linhas.filter(l => l.situacao === situacao && l.data.startsWith(mes)).reduce((t, l) => t + l.valor, 0);

export const digitos = t => { const d = String(t || '').replace(/\D/g, ''); return d.length > 11 && d.startsWith('55') ? d.slice(2) : d; };
export const usuarioInsta = t => String(t || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '');
const limpa = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const achar = (mapa, t, padrao) => { const x = limpa(t); return !x ? padrao : Object.keys(mapa).find(k => x === k || limpa(mapa[k].nome || mapa[k]).includes(x) || x.includes(k)) || padrao; };

const COLUNAS = { nome: 'nome', empresa: 'nome', segmento: 'segmento', tipo: 'segmento', cidade: 'cidade', telefone: 'telefone', whatsapp: 'telefone', instagram: 'instagram', chance: 'chance', site: 'site', elogio: 'elogio', dor: 'dor' };
export const CABECALHO = ['nome', 'segmento', 'cidade', 'telefone', 'instagram', 'chance', 'site', 'elogio', 'dor'];

function linhasCSV(texto) {
  const t = texto.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'), topo = t.trimStart().split('\n')[0];
  const sep = ['\t', ';', ','].find(s => topo.includes(s)) || ';';
  const linhas = [[]]; let campo = '', aspas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) { if (c !== '"') campo += c; else if (t[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
    else if (c === '"' && !campo) aspas = true;
    else if (c === sep || c === '\n') { linhas.at(-1).push(campo.trim()); campo = ''; if (c === '\n') linhas.push([]); }
    else campo += c;
  }
  linhas.at(-1).push(campo.trim());
  return linhas.filter(l => l.some(Boolean));
}
export function normalizar(b) {
  return { nome: String(b.nome || '').trim(), segmento: achar(SEGMENTOS, b.segmento, 'outro'), cidade: b.cidade || 'Araruama', telefone: digitos(b.telefone),
    instagram: usuarioInsta(b.instagram), chance: achar(CHANCE, b.chance, 'media'), site: achar(SITE, b.site, 'verificar'), elogio: b.elogio || '', dor: b.dor || '' };
}
export function repetida(e, lista) {
  return lista.find(x => (!e.id || x.id !== e.id) && ((e.telefone && x.telefone === e.telefone) || (e.instagram && limpa(x.instagram) === limpa(e.instagram)) || (limpa(x.nome) === limpa(e.nome) && limpa(x.cidade) === limpa(e.cidade))));
}
export function importar(texto, existentes) {
  const [topo = [], ...resto] = linhasCSV(texto), cols = topo.map(c => COLUNAS[limpa(c)]);
  if (!cols.includes('nome')) return { erro: 'A primeira linha precisa ter os títulos das colunas, e uma delas precisa ser "nome".', novas: [], puladas: [] };
  const novas = [], puladas = [];
  for (const l of resto) {
    const e = normalizar(Object.fromEntries(cols.map((c, i) => [c, l[i] || ''])));
    if (!e.nome) puladas.push('Linha sem nome');
    else if (repetida(e, [...existentes, ...novas])) puladas.push(`${e.nome}: já está na lista`);
    else novas.push(e);
  }
  return { novas, puladas };
}
// aspas simples na frente impede que o Excel execute um campo como fórmula
const celula = v => { const s = String(v ?? ''); return '"' + (/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"'; };
export const exportar = empresas => [[...CABECALHO, 'situacao'], ...empresas.map(e => [...CABECALHO.map(c => e[c]), e.bloqueada ? 'Não ligar' : STATUS[e.status]])].map(l => l.map(celula).join(';')).join('\n');
