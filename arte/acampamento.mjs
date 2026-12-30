// Moldes do acampamento, um por período do dia. Cada um começa nas cores do período anterior e muda para as suas.
// jogo/arena.cs escolhe o molde pela hora de Brasília e põe os visitantes no lugar do marcador.
import { mkdirSync, writeFileSync } from 'node:fs';
import { pixels } from './sprites.mjs';

const nome = 'Willian da Silva Almeida';
const ficha = [['Classe', 'Full stack (.NET e Vue.js)'], ['Nível', '5 anos criando SaaS'], ['Missão', 'Terminar o Component Gallery']];
const fala = '“Puxe um tronco e sente. O que você quer saber?”';

const P = 4, W = 840, H = 390, CHAO = 74, FALA = CHAO * P + 24;
const LINHA = '#33291f';
// cores: pintadas em cada período. camadas: opacidade. sol e lua: deslocamento [x, y] em pixels da arte (y = 90 fica atrás do chão).
const periodos = {
  noite: {
    cores: { ceu0: '#17130f', ceu1: '#17130f', ceu2: '#17130f', ceu3: '#17130f', ceu4: '#17130f', morro: '#1d1712', pinho0: '#2a2119', pinho1: '#241c15',
      chao: '#2a2119', topo: '#3a2d21', lona0: '#6b5038', lona1: '#4a3727', lona2: '#1a140f', tinta: '#f3e9dc', apagado: '#a8998a' },
    camadas: { estrelas: 1, nuvens: 0, fogo: 1, luz: 1, fumaca: 0 }, sol: [-16, 90], lua: [0, 12]
  },
  amanhecer: {
    cores: { ceu0: '#8d9a9c', ceu1: '#a9aca1', ceu2: '#c9b597', ceu3: '#e3bd8f', ceu4: '#f3cb96', morro: '#948f74', pinho0: '#56664f', pinho1: '#4b5a47',
      chao: '#8a7350', topo: '#6f7d4e', lona0: '#b58a58', lona1: '#8f6a42', lona2: '#3d2d20', tinta: '#221a14', apagado: '#40352b' },
    camadas: { estrelas: 0.15, nuvens: 0.7, fogo: 0, luz: 0.2, fumaca: 1 }, sol: [-16, 48], lua: [0, 90]
  },
  dia: {
    cores: { ceu0: '#b9d3d6', ceu1: '#c6dad6', ceu2: '#d3e0d3', ceu3: '#e0e5ce', ceu4: '#ebe6c8', morro: '#a9bf9d', pinho0: '#5f8260', pinho1: '#547556',
      chao: '#a58a5e', topo: '#7f9a5b', lona0: '#c79a63', lona1: '#a27a4b', lona2: '#4a3727', tinta: '#2b221b', apagado: '#564a3d' },
    camadas: { estrelas: 0, nuvens: 1, fogo: 0, luz: 0, fumaca: 1 }, sol: [0, 12], lua: [0, 90]
  },
  entardecer: {
    cores: { ceu0: '#2f2a2a', ceu1: '#573e34', ceu2: '#8a5236', ceu3: '#c97537', ceu4: '#f0a24a', morro: '#4a3529', pinho0: '#33291f', pinho1: '#2b221a',
      chao: '#3f3024', topo: '#574230', lona0: '#8a6442', lona1: '#644730', lona2: '#1f1712', tinta: '#f3e9dc', apagado: '#dcc4ab' },
    camadas: { estrelas: 0.3, nuvens: 0.35, fogo: 1, luz: 0.7, fumaca: 0 }, sol: [-16, 48], lua: [0, 90]
  }
};
const anterior = { noite: 'entardecer', amanhecer: 'noite', dia: 'amanhecer', entardecer: 'dia' };

// A cor pode ser um #hexadecimal fixo ou o nome de uma cor do período
const r = (x, y, w, h, c, extra = '') => `<rect x="${x * P}" y="${y * P}" width="${w * P}" height="${h * P}" ${c[0] === '#' ? 'fill' : 'class'}="${c}"${extra}/>`;
const camada = (nome, conteudo) => `<g class="${nome}">${conteudo}</g>`;
const nitido = (conteudo, extra = '') => `<g shape-rendering="crispEdges"${extra}>${conteudo}</g>`;

function cena(periodo) {
  const agora = periodos[periodo], antes = periodos[anterior[periodo]];
  let semente = 7;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

  const ceu = [0, 1, 2, 3, 4].map((i) => r(0, i * 15, 210, 15, `ceu${i}`)).join('');

  let estrelas = '';
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(rnd() * 208) + 1, y = Math.floor(rnd() * 44) + 2;
    if ((x < 134 && y > 7) || (x > 182 && x < 202 && y < 22)) continue; // deixa livres o texto e a lua
    estrelas += r(x, y, 1, 1, '#cdbda8', ` class="e${i % 3}"`);
  }
  const nuvem = (x, y) => r(x + 3, y, 7, 2, '#f7f1e3') + r(x, y + 2, 15, 2, '#f7f1e3') + r(x + 2, y + 4, 11, 1, '#e6e4d6');
  const nuvens = `<g class="vento">${nuvem(140, 9)}${nuvem(163, 30)}</g><g class="vento lento">${nuvem(148, 22)}${nuvem(120, 3)}</g>`;

  // sol e lua ficam em y = 0 e sobem ou descem pela classe
  const disco = (cor) => Array.from({ length: 13 }, (_, i) => i - 6).map((y) => {
    const m = Math.floor(Math.sqrt(42 - y * y));
    return r(192 - m, y, m * 2 + 1, 1, cor);
  }).join('');
  const sol = disco('#ffd36b') + r(189, -3, 4, 3, '#ffe6a3');
  const lua = disco('#e9dcc9') + r(189, -3, 3, 2, '#cdbda8') + r(194, 2, 2, 2, '#cdbda8') + r(190, 3, 1, 1, '#cdbda8');

  let morros = '';
  for (let x = 0; x < 210; x++) {
    const topo = Math.round(CHAO - 14 + 5 * Math.sin(x / 17) + 3 * Math.sin(x / 7 + 1));
    morros += r(x, topo, 1, CHAO - topo, 'morro');
  }
  const pinheiros = [[4, 15], [13, 11], [22, 16], [33, 12], [55, 17], [64, 22], [204, 24], [197, 17]].map(([cx, alt], i) => {
    let s = r(cx, CHAO - 2, 1, 2, '#3d2d20');
    for (let j = 0; j < alt; j++) {
      const m = Math.floor(((j % 5) + j * 0.55) / 1.6);
      s += r(cx - m, CHAO - 2 - alt + j, m * 2 + 1, 1, `pinho${i % 2}`);
    }
    return s;
  }).join('');

  let barraca = '';
  for (let i = 0; i < 19; i++) {
    const y = CHAO - 19 + i;
    barraca += r(91 - i, y, i + 1, 1, 'lona0') + r(92, y, Math.ceil(i * 0.55) + 1, 1, 'lona1');
    if (i > 6) barraca += r(86 - Math.floor((i - 6) * 0.35), y, Math.floor((i - 6) * 0.7) + 1, 1, 'lona2');
  }

  let chao = r(0, CHAO, 210, 6, 'chao') + r(0, CHAO, 210, 1, 'topo');
  for (let i = 0; i < 26; i++) chao += r(Math.floor(rnd() * 206), CHAO + 2 + Math.floor(rnd() * 3), 2, 1, 'topo');

  // Três troncos vazios: é onde os visitantes sentam
  const troncos = [110, 128, 146].map((x) => pixels(['WWWWWWWW', 'WwwwwwwW', 'WWWWWWWW'], P, x * P, (CHAO - 2) * P, { W: '#5a4431', w: '#7a5d42' })).join('');

  const pessoa = pixels([
    '......CCCC....', '....CCCCCCC...', '...CCCCCCCCC..', '...CDDDDCCCC..', '...DEDEDCCCC..', '...DDDDDCCCC..',
    '....DDDCCCC...', '....CCCCCCCC..', 'G..CCCCCCCCCC.', 'GL.CCCCCCCCCC.', 'GL.cccCCCCCCC.', 'GLccccCCCCCCC.',
    'LLLLLL.CCCCCC.', '..PPPPPPCCCCC.', '..PPPPPPPCCCC.', '..PP..WWWWWWWW', '..PP..WwwwwwwW', '.BBB..WWWWWWWW'
  ], P, 183 * P, (CHAO - 17) * P, {
    C: '#c4621a', c: '#dd7a2a', D: '#1a140f', E: '#f3e9dc', G: '#ffe0a8', L: '#8d8072', P: '#4d4137', B: '#2b221b', W: '#5a4431', w: '#7a5d42'
  });

  const lenha = r(163, CHAO + 1, 13, 2, '#5a4431') + r(161, CHAO + 2, 6, 1, '#6e5239') + r(172, CHAO + 2, 6, 1, '#6e5239');
  const fogo = [
      ['.....F.....', '....FF.....', '...FFF..F..', '..FFFFF.F..', '..FFYFFFF..', '.FFYYYFFF..', '.FFYBYYFFF.', '.FYYBBYYFF.', '.FYBBBBYYF.', '..YBBBBYF..'],
      ['....F......', '....FF..F..', '..F.FFF.F..', '..FFFFFFF..', '..FFFYYFF..', '..FFYYYFFF.', '.FFYYBYYFF.', '.FFYBBYYFF.', '.FYYBBBYYF.', '..FYBBBBY..'],
      ['......F....', '..F..FF....', '..F..FFF...', '..FFFFFF...', '..FFFYFFF..', '.FFFYYYFF..', '.FFYYBYFFF.', '.FYYBBBYFF.', '.FYBBBBYYF.', '..FYBBBYF..']
    ].map((q, i) => `<g class="f${i}">${pixels(q, P, 164 * P, (CHAO - 9) * P, { F: '#f48c06', Y: '#ffba3b', B: '#ffe9bd' })}</g>`).join('')
      + [[167, 0], [171, 1.1], [169, 2.2], [173, 3]].map(([x, d]) => r(x, CHAO - 12, 1, 1, '#ffba3b', ` class="b" style="animation-delay:${d}s"`)).join('');
  const fumaca = r(166, CHAO, 7, 1, '#4a3727') + r(168, CHAO, 1, 1, '#c4621a') + r(171, CHAO, 1, 1, '#c4621a')
      + [[167, 2, 0], [170, 3, 1.4], [168, 2, 2.8], [171, 3, 4.2]].map(([x, t, d]) => r(x, CHAO - 4, t, t, '#8f8a80', ` class="puf" style="animation-delay:${d}s"`)).join('');

  // Cada propriedade parte do valor do período anterior e chega ao atual
  const muda = (classe, prop, de, para) => `.${classe}{${prop}:${para}${de === para ? '' : `;animation:${classe} 7s ease-in-out .5s both`}}${de === para ? '' : `@keyframes ${classe}{from{${prop}:${de}}}`}`;
  const transicao = [
    ...Object.keys(agora.cores).map((k) => muda(k, 'fill', antes.cores[k], agora.cores[k])),
    ...Object.keys(agora.camadas).map((k) => muda(k, 'opacity', antes.camadas[k], agora.camadas[k])),
    ...['sol', 'lua'].map((k) => muda(k, 'transform', `translate(${antes[k].map((v) => `${v * P}px`)})`, `translate(${agora[k].map((v) => `${v * P}px`)})`))
  ].join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Acampamento em pixel art (${periodo}): alguém de capuz usa o notebook ao lado da fogueira">
<style>
text{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace}
${transicao}
.e0,.e1,.e2{animation:pisca 4s steps(2) infinite}.e1{animation-delay:1.3s}.e2{animation-delay:2.6s}
.f0,.f1,.f2{opacity:0;animation:chama .66s steps(1) infinite}.f0{opacity:1}.f1{animation-delay:.22s}.f2{animation-delay:.44s}
.brilho{animation:brilho 2.4s ease-in-out infinite}
.b{opacity:0;animation:sobe 4s linear infinite}
.puf{opacity:0;animation:puf 5.6s linear infinite}
.vento{animation:vento 50s steps(24) infinite alternate}.lento{animation-duration:80s}
.fala{animation:escreve 2.6s steps(48) .6s both}
.seta{animation:pisca 1.1s steps(2) infinite}
@keyframes pisca{50%{opacity:.25}}
@keyframes chama{0%{opacity:1}33.4%{opacity:0}}
@keyframes brilho{50%{opacity:.72}}
@keyframes sobe{0%{opacity:0;transform:translate(0,0)}8%{opacity:1}100%{opacity:0;transform:translate(14px,-120px)}}
@keyframes puf{0%{opacity:0;transform:translate(0,0)}12%{opacity:.75}100%{opacity:0;transform:translate(26px,-130px)}}
@keyframes vento{to{transform:translateX(96px)}}
@keyframes escreve{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<clipPath id="q"><rect width="${W}" height="${H}" rx="10"/></clipPath>
<clipPath id="t"><rect class="fala" x="0" y="${FALA + 4}" width="${W}" height="60"/></clipPath>
<radialGradient id="g"><stop offset="0" stop-color="#f48c06" stop-opacity=".42"/><stop offset="1" stop-color="#f48c06" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#q)">
${nitido(ceu + camada('estrelas', estrelas) + camada('sol', sol) + camada('lua', lua) + camada('nuvens', nuvens) + morros + pinheiros + barraca + chao + troncos)}
${camada('luz', `<ellipse class="brilho" cx="678" cy="${CHAO * P - 24}" rx="210" ry="125" fill="url(#g)"/>`)}
<!--visitantes-->
${nitido(pessoa + lenha + camada('fumaca', fumaca) + camada('fogo', fogo))}
<text x="36" y="66" font-size="33" font-weight="700" class="tinta">${nome}</text>
${ficha.map(([k, v], i) => `<text x="36" y="${106 + i * 32}" font-size="20.5" class="apagado">${k}</text><text x="136" y="${106 + i * 32}" font-size="20.5" class="tinta">${v}</text>`).join('\n')}
<rect y="${FALA}" width="${W}" height="${H - FALA}" fill="#0f0c0a"/><rect y="${FALA}" width="${W}" height="1" fill="${LINHA}"/>
<g clip-path="url(#t)"><text x="36" y="${FALA + 43}" font-size="22" fill="#f3e9dc">${fala}</text></g>
<path class="seta" d="M784 ${FALA + 31}h20l-10 12z" fill="#f48c06"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="${LINHA}"/>
</svg>
`;
}

const pasta = new URL('moldes/', import.meta.url);
mkdirSync(pasta, { recursive: true });
for (const periodo of Object.keys(periodos)) writeFileSync(new URL(`acampamento-${periodo}.svg`, pasta), cena(periodo));
