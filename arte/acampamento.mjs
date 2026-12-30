// Gera acampamento.svg, a cena de abertura.
import { writeFileSync } from 'node:fs';

const P = 4, W = 840, H = 356, CHAO = 66; // o chão começa na linha 66 (264px)

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r = (x, y, w, h, c, extra = '') => `<rect x="${x * P}" y="${y * P}" width="${w * P}" height="${h * P}" fill="${c}"${extra}/>`;
const sprite = (linhas, ox, oy, cores) => linhas.map((l, y) => {
  let s = '';
  for (let x = 0; x < l.length;) {
    let f = x; while (f < l.length && l[f] === l[x]) f++;
    if (cores[l[x]]) s += r(ox + x, oy + y, f - x, 1, cores[l[x]]);
    x = f;
  }
  return s;
}).join('');

// céu
let estrelas = '';
for (let i = 0; i < 46; i++) {
  const x = Math.floor(rnd() * 208) + 1, y = Math.floor(rnd() * 40) + 2;
  if (x < 112 && y > 8) continue; // deixa o texto limpo
  if (x > 182 && x < 202 && y < 22) continue; // e a lua
  estrelas += r(x, y, 1, 1, '#cdbda8', ` class="e${i % 3}"`);
}
let lua = '';
for (let y = -6; y <= 6; y++) {
  const m = Math.floor(Math.sqrt(42 - y * y));
  lua += r(192 - m, 12 + y, m * 2 + 1, 1, '#e9dcc9');
}
lua += r(189, 9, 3, 2, '#cdbda8') + r(194, 14, 2, 2, '#cdbda8') + r(190, 15, 1, 1, '#cdbda8');

// morros e pinheiros
let morros = '';
for (let x = 0; x < 210; x++) {
  const a = Math.round(52 + 5 * Math.sin(x / 17) + 3 * Math.sin(x / 7 + 1));
  morros += r(x, a, 1, CHAO - a, '#1d1712');
}
const pinheiro = (cx, alt, cor) => {
  let s = r(cx, CHAO - 2, 1, 2, '#1a140f');
  for (let i = 0; i < alt; i++) {
    const m = Math.floor(((i % 5) + i * 0.55) / 1.6);
    s += r(cx - m, CHAO - 2 - alt + i, m * 2 + 1, 1, cor);
  }
  return s;
};
const pinheiros = [[4, 15], [13, 11], [22, 16], [33, 12], [112, 17], [121, 22], [204, 24], [197, 17]]
  .map(([x, h], i) => pinheiro(x, h, i % 2 ? '#241c15' : '#2a2119')).join('');

// barraca
let barraca = '';
for (let i = 0; i < 19; i++) {
  barraca += r(141 - i, CHAO - 19 + i, i + 1, 1, '#6b5038') + r(142, CHAO - 19 + i, Math.ceil(i * 0.55) + 1, 1, '#4a3727');
  if (i > 6) barraca += r(136 - Math.floor((i - 6) * 0.35), CHAO - 19 + i, Math.floor((i - 6) * 0.7) + 1, 1, '#1a140f');
}

// quem está no acampamento
const pessoa = sprite([
  '......CCCC....', '....CCCCCCC...', '...CCCCCCCCC..', '...CDDDDCCCC..', '...DEDEDCCCC..', '...DDDDDCCCC..',
  '....DDDCCCC...', '....CCCCCCCC..', 'G..CCCCCCCCCC.', 'GL.CCCCCCCCCC.', 'GL.cccCCCCCCC.', 'GLccccCCCCCCC.',
  'LLLLLL.CCCCCC.', '..PPPPPPCCCCC.', '..PPPPPPPCCCC.', '..PP..WWWWWWWW', '..PP..WwwwwwwW', '.BBB..WWWWWWWW'
], 183, CHAO - 17, {
  C: '#c4621a', c: '#dd7a2a', D: '#1a140f', E: '#f3e9dc', G: '#ffe0a8', L: '#8d8072', P: '#4d4137', B: '#2b221b', W: '#5a4431', w: '#7a5d42'
});

// fogueira
const quadros = [
  ['.....F.....', '....FF.....', '...FFF..F..', '..FFFFF.F..', '..FFYFFFF..', '.FFYYYFFF..', '.FFYBYYFFF.', '.FYYBBYYFF.', '.FYBBBBYYF.', '..YBBBBYF..'],
  ['....F......', '....FF..F..', '..F.FFF.F..', '..FFFFFFF..', '..FFFYYFF..', '..FFYYYFFF.', '.FFYYBYYFF.', '.FFYBBYYFF.', '.FYYBBBYYF.', '..FYBBBBY..'],
  ['......F....', '..F..FF....', '..F..FFF...', '..FFFFFF...', '..FFFYFFF..', '.FFFYYYFF..', '.FFYYBYFFF.', '.FYYBBBYFF.', '.FYBBBBYYF.', '..FYBBBYF..']
].map((q, i) => `<g class="f${i}">${sprite(q, 164, CHAO - 9, { F: '#f48c06', Y: '#ffba3b', B: '#ffe9bd' })}</g>`).join('');
const lenha = r(163, CHAO + 1, 13, 2, '#5a4431') + r(161, CHAO + 2, 6, 1, '#6e5239') + r(172, CHAO + 2, 6, 1, '#6e5239');
const fagulhas = [[167, 0], [171, 1.1], [169, 2.2], [173, 3]]
  .map(([x, d]) => r(x, CHAO - 12, 1, 1, '#ffba3b', ` class="b" style="animation-delay:${d}s"`)).join('');

let chao = r(0, CHAO, 210, 6, '#2a2119') + r(0, CHAO, 210, 1, '#3a2d21');
for (let i = 0; i < 26; i++) chao += r(Math.floor(rnd() * 206), CHAO + 2 + Math.floor(rnd() * 3), 2, 1, '#3a2d21');

const fala = '“Puxe um tronco e sente. O que você quer saber?”';
const ficha = [['Classe', 'Full stack (.NET e Vue.js)'], ['Nível', '5 anos criando SaaS'], ['Missão', 'Terminar o Component Gallery']];

writeFileSync(new URL('acampamento.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Acampamento à noite em pixel art: alguém de capuz usa o notebook ao lado da fogueira">
<style>
text{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;fill:#f3e9dc}
.m{fill:#a8998a}
.e0,.e1,.e2{animation:pisca 4s steps(2) infinite}.e1{animation-delay:1.3s}.e2{animation-delay:2.6s}
.f0,.f1,.f2{opacity:0;animation:fogo .66s steps(1) infinite}.f0{opacity:1}.f1{animation-delay:.22s}.f2{animation-delay:.44s}
.luz{animation:luz 2.4s ease-in-out infinite}
.b{opacity:0;animation:sobe 4s linear infinite}
.fala{animation:escreve 2.6s steps(48) .6s both}
.seta{animation:pisca 1.1s steps(2) infinite}
@keyframes pisca{50%{opacity:.25}}
@keyframes fogo{0%{opacity:1}33.4%{opacity:0}}
@keyframes luz{50%{opacity:.72}}
@keyframes sobe{0%{opacity:0;transform:translate(0,0)}8%{opacity:1}100%{opacity:0;transform:translate(14px,-120px)}}
@keyframes escreve{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<clipPath id="q"><rect width="${W}" height="${H}" rx="10"/></clipPath>
<clipPath id="t"><rect class="fala" x="0" y="292" width="${W}" height="60"/></clipPath>
<radialGradient id="g"><stop offset="0" stop-color="#f48c06" stop-opacity=".42"/><stop offset="1" stop-color="#f48c06" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#q)">
<rect width="${W}" height="${H}" fill="#17130f"/>
<g shape-rendering="crispEdges">${estrelas}${lua}${morros}${pinheiros}${barraca}${chao}</g>
<ellipse class="luz" cx="678" cy="240" rx="190" ry="120" fill="url(#g)"/>
<g shape-rendering="crispEdges">${pessoa}${lenha}${quadros}${fagulhas}</g>
<text x="36" y="66" font-size="29" font-weight="700">Willian da Silva Almeida</text>
${ficha.map(([k, v], i) => `<text x="36" y="${106 + i * 30}" font-size="18" class="m">${k}</text><text x="122" y="${106 + i * 30}" font-size="18">${v}</text>`).join('\n')}
<rect y="288" width="${W}" height="${H - 288}" fill="#0f0c0a"/><rect y="288" width="${W}" height="1" fill="#33291f"/>
<g clip-path="url(#t)"><text x="36" y="329" font-size="20">${fala}</text></g>
<path class="seta" d="M792 318h16l-8 10z" fill="#f48c06"/>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="10" fill="none" stroke="#33291f"/>
</svg>
`);
