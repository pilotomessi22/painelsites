// Capa do link e post do Instagram: node marca/capa.mjs
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const foto = 'data:image/webp;base64,' + readFileSync(new URL('originais/capa.webp', import.meta.url)).toString('base64');
const b = await chromium.launch();
for (const [arq, w, h, corpo, pos, topo] of [['app/img/capa.jpg', 1200, 630, 66, '50% 100%', 26], ['marca/post-instagram.jpg', 1080, 1350, 104, '40% 100%', 120]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&display=block"><style>body{margin:0;width:${w}px;height:${h}px;background:#2297da;overflow:hidden;position:relative;font-family:Unbounded;color:#fff;text-align:center}img{position:absolute;left:0;bottom:0;width:100%;height:${h > w ? 900 : 675}px;object-fit:cover;object-position:${pos};mask-image:linear-gradient(#0000,#000 ${h > w ? 22 : 0}%)}div{position:absolute;inset:${topo}px 40px auto;display:grid;justify-items:center;gap:${corpo / (h > w ? 5 : 9)}px}h1{font:800 ${corpo}px/1.02 Unbounded;letter-spacing:-.04em;margin:0}p{font:600 ${corpo * .33}px/1.35 Unbounded;margin:0}</style><img src="${foto}"><div><h1>Ponto Bom${h > w ? '<br>' : ' '}Digital</h1><p>O melhor ponto do seu negócio${h > w ? '<br>' : ' '}é na internet.</p></div>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: arq, type: 'jpeg', quality: 84 });
}
await b.close();
