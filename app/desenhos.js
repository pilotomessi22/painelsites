// Ilustrações: a marca, a lojinha de cada empresa, a rua da meta do dia e os ícones.
const onda = (cx, cy, r, amp, n) => Array.from({ length: 121 }, (_, i) => { const a = i / 120 * Math.PI * 2, q = r + amp * Math.cos(n * a); return `${i ? 'L' : 'M'}${(cx + q * Math.sin(a)).toFixed(1)} ${(cy - q * Math.cos(a)).toFixed(1)}`; }).join('') + 'z';
const SELO = onda(50, 42, 36, 3, 12);
export const selo = (cor = '#0a8f5b') => `<svg class="selo" viewBox="8 0 84 84" aria-hidden="true"><path d="${SELO}" fill="${cor}"/><path d="M34 43l11 11 21-23" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const marca = (fundo = '#2b3bff', frente = '#fff') => `<svg class="marca" viewBox="0 0 100 104" aria-hidden="true"><path d="M28 66h44L50 103z" fill="${fundo}"/><path d="${SELO}" fill="${fundo}"/>${[0, 1, 2, 3].map(i => `<path d="M${26 + i * 12} 20h12v13a6 6 0 0 1-12 0z" fill="${i % 2 ? frente : '#ff9a1f'}"/>`).join('')}<path d="M36 52l10 10 19-20" fill="none" stroke="${frente}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const I = {
  hoje: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>', empresas: '<path d="M4 9h16v11H4zM3 9l2-5h14l2 5"/><path d="M9 20v-6h6v6"/>', agenda: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  comissao: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-1-1.400-1.400-2.500-1.400-1.500 0-2.600.8-2.600 2 0 2.900 5.300 1.400 5.300 4.300 0 1.300-1.200 2.100-2.700 2.100-1.300 0-2.300-.5-2.800-1.600M12 6v12"/>', gestao: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>',
  fone: '<path d="M6 3h3l2 5-2.500 2a12 12 0 0 0 5.500 5.500l2-2.500 5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', balao: '<path d="M4 20l1.500-4.500A8 8 0 1 1 9 19z"/>',
  nao_atendeu: '<path d="M4 14c5-5 11-5 16 0l-2.500 3-3.500-1.500v-2.500h-4v2.500L6.500 17z"/><path d="M12 8V3M9 5l3 3 3-3"/>', retornar: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l3 2M5 3L2.500 5.500M19 3l2.500 2.500"/>', reuniao: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 15l2 2 4-4"/>',
  vendeu: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 20h8"/>', recusou: '<path d="M6 6l12 12M18 6L6 18"/>', bloquear: '<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>',
};
export const icone = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// [parede, toldo, escuro, símbolo 24x24]
const TIPO = {
  restaurante: ['#ff5a4a', '#ffe08a', '#7d1424', '<path d="M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21V3c-3 1-4 5-3.500 9H17"/>'],
  barbearia: ['#2b3bff', '#ff5a4a', '#131a7a', '<path d="M8 6h8v12H8zM7 3h10M7 21h10M8 13l8-6M8 18l8-6"/>'],
  salao: ['#ff4f93', '#ffd9e8', '#86124a', '<circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="18" r="2.500"/><path d="M8 16L17 3M16 16L7 3"/>'],
  pousada: ['#00a3b8', '#ffcf33', '#045160', '<path d="M3 19V7M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-8v6"/><circle cx="6.500" cy="12" r="1.500"/>'],
  petshop: ['#ff9a1f', '#2b3bff', '#7f3a00', '<circle cx="6" cy="11" r="1.500"/><circle cx="10" cy="7" r="1.500"/><circle cx="14" cy="7" r="1.500"/><circle cx="18" cy="11" r="1.500"/><path d="M12 12c-3 0-5 3-5 5s2 2 5 2 5 0 5-2-2-5-5-5z"/>'],
  academia: ['#6a3df0', '#c9f24d', '#2c1278', '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>'],
  clinica: ['#12b886', '#fff', '#05533b', '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>'],
  oficina: ['#3d4a68', '#ff9a1f', '#171e33', '<path d="M20 7a5 5 0 0 1-7 5.500L6.500 20 4 17.500 11.500 11A5 5 0 0 1 17 4l-3 3 3 3z"/>'],
  loja: ['#e0338a', '#ffcf33', '#6b0d42', '<path d="M5 8h14l1 12H4zM8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>'],
  passeio: ['#1390e8', '#fff', '#073c75', '<path d="M3 17h18l-3 4H6zM12 14V3l7 11zM9 14V7l-4 7z"/>'],
  confeitaria: ['#f27ab0', '#8b4a2b', '#6d1f44', '<path d="M6 13h12l-2 8H8zM5 13a3 3 0 0 1 2-5 5 5 0 0 1 10 0 3 3 0 0 1 2 5M12 3V2"/>'],
  outro: ['#2b3bff', '#ff9a1f', '#131a7a', '<path d="M12 3l2.700 6 6.300.6-4.800 4.200 1.500 6.200L12 16.700 6.300 20l1.500-6.200L3 9.600 9.300 9z"/>'],
};
const tipo = e => TIPO[e.segmento] || TIPO.outro;
export const corDe = e => tipo(e)[0], escuroDe = e => tipo(e)[2], fundoDe = e => ({ '#fff': '#ffcf33', '#8b4a2b': '#ffe3b0' })[tipo(e)[1]] || tipo(e)[1];
const conta = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
// a fachada nasce do tipo e do nome: a mesma empresa tem sempre a mesma loja
export function loja(e) {
  const [cor, toldo, esc, simb] = tipo(e), k = conta(e.nome), t = k % 3, lado = k % 2, fechada = e.status === 'recusada';
  const topo = [`<path d="M14 40V20h92v20z" fill="${cor}"/><path d="M10 15h100v7H10z" fill="${esc}"/>`, `<path d="M14 40V26L60 4l46 22v14z" fill="${cor}"/><path d="M8 28L60 3l52 25" fill="none" stroke="${esc}" stroke-width="6" stroke-linejoin="round"/>`, `<path d="M14 40V24h18a28 20 0 0 1 56 0h18v16z" fill="${cor}"/><path d="M12 24h20a28 20 0 0 1 56 0h20" fill="none" stroke="${esc}" stroke-width="5"/>`][t];
  const porta = lado ? 72 : 24, vit = lado ? 22 : 54;
  return `<svg class="loja ${fechada ? 'fechada' : ''}" viewBox="0 0 120 112" aria-hidden="true">${topo}<path d="M14 38h92v70H14z" fill="${cor}"/><circle cx="60" cy="27" r="14" fill="#fff"/><g transform="translate(50.400 17.400) scale(.8)" fill="none" stroke="${esc}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${simb}</g>
  <path d="M${porta} 66h24v42h-24z" fill="${esc}"/><path d="M${porta + 4} 71h16v16h-16z" fill="${fechada ? '#8890a8' : '#ffe08a'}"/><circle cx="${porta + 19}" cy="93" r="1.800" fill="#fff"/><path d="M${vit} 66h44v28H${vit}z" fill="${esc}"/><path d="M${vit + 3} 69h38v22H${vit + 3}z" fill="${fechada ? '#8890a8' : '#ffe08a'}"/><path d="M${vit + 8} 91l14-22h7L${vit + 15} 91z" fill="#fff" opacity=".55"/>
  <g class="toldo">${Array.from({ length: 7 }, (_, i) => `<path d="M${8 + i * 14.860} 46h14.860v13a7.430 7.430 0 0 1-14.860 0z" fill="${i % 2 ? '#fff' : toldo === '#fff' ? esc : toldo}"/>`).join('')}<path d="M8 43h104v5H8z" fill="${esc}"/></g><path d="M4 106h112v6H4z" fill="${esc}"/></svg>`;
}

const PREDIOS = [[4, 64, 96, '#ff5a4a', '#7d1424'], [72, 74, 128, '#2b3bff', '#131a7a'], [150, 88, 108, '#ff9a1f', '#7f3a00'], [242, 70, 138, '#e0338a', '#6b0d42'], [316, 80, 102, '#00a3b8', '#045160']];
// uma janela por ligação da meta
export function rua(feitas, meta, antes, noite) {
  const chao = 214, ordem = Array.from({ length: meta }, (_, i) => i % 5), usados = [0, 0, 0, 0, 0], total = ordem.reduce((a, p) => (a[p]++, a), [0, 0, 0, 0, 0]);
  const janelas = [[], [], [], [], []];
  ordem.forEach((p, i) => {
    const [x, w, alt] = PREDIOS[p], n = total[p], cols = n <= 6 ? 2 : 4, lin = Math.ceil(n / cols), k = usados[p]++, cw = (w - 12) / cols, ch = (alt - 50) / lin;
    const acesa = i < feitas;
    janelas[p].push(`<rect class="${acesa ? 'acesa' : 'janela'} ${antes !== null && acesa && i >= antes ? 'nova' : ''}" x="${(x + 6 + (k % cols) * cw + cw * .17).toFixed(1)}" y="${(chao - alt + 10 + Math.floor(k / cols) * ch).toFixed(1)}" width="${(cw * .66).toFixed(1)}" height="${(ch * .7).toFixed(1)}" rx="2.500"/>`);
  });
  const predio = ([x, w, alt, c, esc], p) => `<g><path d="M${x} ${chao - alt}h${w}v${alt}h-${w}z" fill="${c}"/><path d="M${x - 3} ${chao - alt - 6}h${w + 6}v8h-${w + 6}z" fill="${esc}"/>${janelas[p].join('')}<path d="M${x + 7} ${chao - 24}h${w * .5}v18h-${w * .5}z" fill="#ffe08a"/><path d="M${x + w - 24} ${chao - 26}h16v26h-16z" fill="${esc}"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${(x - 2 + i * (w + 4) / 6).toFixed(1)} ${chao - 38}h${((w + 4) / 6).toFixed(1)}v8a${((w + 4) / 12).toFixed(1)} 6 0 0 1-${((w + 4) / 6).toFixed(1)} 0z" fill="${i % 2 ? '#fff' : ['#ffcf33', '#ff5a4a', '#2b3bff', '#ffcf33', '#ff9a1f'][p]}"/>`).join('')}</g>`;
  const arvore = (x, s) => `<g transform="translate(${x} ${chao}) scale(${s})"><path d="M-2-16h4V0h-4z" fill="#5b2f1c"/><path d="M0-52c13 0 18 12 14 22s-8 14-14 14-10-4-14-14 1-22 14-22z" fill="#0f9d6b"/></g>`;
  const chaoSvg = `<svg class="rua" viewBox="0 0 400 240"><path d="M0 214C50 140 90 118 140 136s80-34 140-24 90 60 120 102z" fill="${noite ? '#3b2387' : '#4cc38a'}" opacity="${noite ? 1 : .75}"/>${PREDIOS.map(predio).join('')}${arvore(70, .7)}${arvore(148, .62)}${arvore(314, .8)}${arvore(398, .9)}<path d="M0 ${chao}h400v26H0z" fill="#14123a"/><path d="M0 ${chao}h400v5H0z" fill="#fff" opacity=".85"/></svg>`;
  const nuvem = '<svg viewBox="0 0 64 36"><path d="M12 34a11 11 0 0 1 1-21 17 17 0 0 1 32-3 13 13 0 0 1 7 24z" fill="#fff"/></svg>';
  const ceu = noite
    ? `<svg class="lua" viewBox="0 0 40 40"><path d="M26 4a17 17 0 1 0 10 25A15 15 0 0 1 26 4z" fill="#fff3c9"/></svg>${[[8, 17], [23, 6], [43, 19], [60, 8], [72, 25], [94, 33], [33, 28]].map(([x, y], i) => `<i class="estrela" style="left:${x}%;top:${y}%;--n:${i}"></i>`).join('')}<i class="cadente"></i>`
    : `<div class="sol"><svg viewBox="0 0 80 80">${Array.from({ length: 12 }, (_, i) => `<path d="M37.500 1h5l-1 11h-3z" fill="#ffcf33" transform="rotate(${i * 30} 40 40)"/>`).join('')}<circle cx="40" cy="40" r="24" fill="#ffcf33"/></svg></div>${[0, 1, 2].map(n => `<div class="voa" style="--n:${n}">${nuvem}</div>`).join('')}`;
  const roda = x => `<circle cx="${x}" cy="33" r="5.500" fill="#14123a"/><circle cx="${x}" cy="33" r="2.200" fill="#fff"/>`;
  const kombi = `<svg viewBox="0 0 68 39"><path d="M3 18h62v11a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" fill="#ff5a4a"/><path d="M3 18V8a6 6 0 0 1 6-6h43c6 0 11 8 13 16z" fill="#fff"/><path d="M9 7h11v8H9zM23 7h11v8H23zM37 7h11v8H37zM51 7c4 0 7 4 9 8h-9z" fill="#2b3bff"/><path d="M62 21h4v5h-4z" fill="#ffcf33"/>${roda(16)}${roda(52)}</svg>`;
  const moto = `<svg viewBox="0 0 46 39"><path d="M27 8h16v14H27z" fill="#ff9a1f"/><path d="M8 31l5-17h4M10 28h12l4-6h14v7H26" fill="none" stroke="#14123a" stroke-width="3.500" stroke-linejoin="round"/><path d="M24 22l-2-12 7 1 2 11z" fill="#2b3bff"/><path d="M23 13l-8 3" stroke="#2b3bff" stroke-width="3.500" stroke-linecap="round"/><circle cx="24" cy="5" r="5" fill="#ff4f93"/>${roda(8)}${roda(36)}</svg>`;
  return `<div class="cena" aria-hidden="true">${ceu}${chaoSvg}<div class="passa vai"><div>${kombi}</div></div><div class="passa vem"><div>${moto}</div></div></div>`;
}

const CORES = ['#ff9a1f', '#2b3bff', '#ff4f93', '#ffcf33', '#12b886', '#fff'];
export function festa(onde, n = 60) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, f = 120 + Math.random() * 260; p.className = 'papel'; p.style.background = CORES[i % 6]; onde.append(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * f}px,${Math.sin(a) * f - 120}px) rotate(${f * 2}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * f * 1.300}px,${Math.sin(a) * f + 480}px) rotate(${f * 5}deg)`, opacity: 0 }], { duration: 1900 + Math.random() * 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
  }
}
