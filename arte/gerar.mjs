// Gera toda a arte fixa do README. Mude os textos aqui e rode: node arte/gerar.mjs
// (A arena com o chefe e o ranking é desenhada por jogo/arena.cs.)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sprites, pixels } from './sprites.mjs';

const falas = [
  ['martelo', '1.', '', '“O que você anda construindo?”'],
  ['mochila', '2.', '', '“O que tem na mochila?”'],
  ['pergaminho', '3.', '', '“E no trabalho, você faz o quê?”'],
  ['olho', '4.', '[Percepção]', 'Olhar o que está no caderno.'],
  ['carta', '5.', '[Persuasão]', '“Bora numa aventura?”'],
  ['espada', '6.', '[Atacar]', 'Tem algo atrás da barraca...']
];

const mochila = [
  ['espada', 'C# e .NET', 'Arma principal'], ['martelo', 'ASP.NET Core', 'Ergue APIs'],
  ['adaga', 'Vue.js e Nuxt.js', 'Mão secundária'], ['arco', 'TypeScript e Sass', 'Acerta de longe'],
  ['pergaminho', 'EF Core e Dapper', 'Fala com o banco'], ['grimorio', 'PostgreSQL', 'Guarda tudo'],
  ['pocao', 'Redis', 'Efeito imediato'], ['coelho', 'RabbitMQ', 'Leva os recados'],
  ['escudo', 'xUnit', 'Apara os bugs'], ['caixote', 'Docker', 'Cabe em todo lugar'],
  ['engrenagem', 'CI/CD', 'Actions e Azure DevOps'], ['cristal', 'MAUI e Avalonia', 'Item raro']
];

const trabalho = [
  ['trofeu', 'Gamificação', ['Competições com missões,', 'times, pontos e ranking.']],
  ['portal', 'Integrações', ['Portais entre sistemas: APIs,', 'webhooks e OAuth 2.0.']],
  ['bota', 'Performance', ['Consultas mais leves, cache e', 'trabalho em segundo plano.']]
];

const meios = {
  widget_ia: ['AI Usage', 'Widget', ['Quanto resta de mana no', 'Claude, no Codex e no', 'Antigravity.'], 'Baixar'],
  widget_steam: ['Steam', 'Wishlist', ['A lista de desejos na área', 'de trabalho, com as', 'promoções no topo.'], 'Em construção'],
  bg3: ['BG3 Party', 'Builder', ['Monta a party do', 'nível 1 ao 12.'], 'Abrir'],
  dos2: ['DOS2 Build', 'Tracker', ['Acompanha builds de', 'Divinity: Original Sin 2.'], 'Abrir'],
  pomodoro: ['Pomodoro', 'Move.it', ['Um desafio de saúde a', 'cada ciclo de foco.'], 'Abrir'],
  qr: ['QR Studio', '', ['Runas de QR Code, feitas', 'no próprio navegador.'], 'Abrir']
};

const pasta = fileURLToPath(new URL('.', import.meta.url));
const FUNDO = '#17130f', LINHA = '#33291f', TINTA = '#f3e9dc', APAGADO = '#a8998a', BRASA = '#f48c06';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const txt = (x, y, tam, t, { cor = '', forte = false } = {}) =>
  `<text x="${x}" y="${y}" font-size="${tam}"${cor && ` class="${cor}"`}${forte ? ' font-weight="700"' : ''}>${esc(t)}</text>`;
const nitido = (conteudo, classe = '') => `<g shape-rendering="crispEdges"${classe && ` class="${classe}"`}>${conteudo}</g>`;
const icone = (nome, lado, x, y, classe) => nitido(pixels(sprites[nome], lado, x, y), classe);
const seta = (x, y) => nitido(`<path d="M${x} ${y}h4v3h4v3h4v3h-4v3h-4v3h-4z" fill="${BRASA}"/>`, 'seta');

// margem: espaço transparente à esquerda, para os cartões que ficam lado a lado
function salvar(nome, w, h, rotulo, conteudo, css = '', { largura = w, margem = 0 } = {}) {
  writeFileSync(`${pasta}${nome}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-margem} 0 ${largura} ${h}" role="img" aria-label="${esc(rotulo)}">
<style>
text{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;fill:${TINTA}}
.apagado{fill:${APAGADO}}.brasa{fill:${BRASA}}
.seta{animation:seta 1.4s steps(2) infinite}@keyframes seta{50%{transform:translateX(4px)}}
.boia{animation:boia 2.8s steps(4) infinite alternate}@keyframes boia{to{transform:translateY(-6px)}}
${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="8" fill="${FUNDO}" stroke="${LINHA}"/>
${conteudo}
</svg>
`);
}

// Falas: uma barra por opção do diálogo
falas.forEach(([sprite, numero, teste, fala], i) => {
  const xFala = teste ? 98 + teste.length * 10.6 : 90;
  salvar(`fala-${i + 1}`, 640, 56, `${numero} ${teste} ${fala}`,
    icone(sprite, 2, 14, 12, sprite === 'olho' ? 'pisca' : '') + txt(58, 34, 17, numero, { cor: 'brasa', forte: true })
    + (teste ? txt(88, 34, 17, teste, { cor: 'brasa' }) : '') + txt(xFala, 34, 17, fala),
    '.pisca{transform-origin:30px 28px;animation:pisca 5s infinite}@keyframes pisca{0%,94%,100%{transform:none}97%{transform:scaleY(.1)}}\n');
});

// Mochila: grade de itens
{
  const cel = 72, topo = 16;
  salvar('mochila', 640, topo * 2 + 6 * cel, `Mochila: ${mochila.map(([, n, d]) => `${n} (${d.toLowerCase()})`).join(', ')}`,
    mochila.map(([sprite, nome, papel], i) => {
      const x = 16 + (i % 2) * 308, y = topo + Math.floor(i / 2) * cel;
      return `<rect x="${x}" y="${y + 4}" width="300" height="${cel - 8}" rx="4" fill="#1f1913"/><rect x="${x + 6}" y="${y + 8}" width="56" height="56" rx="3" fill="#0f0c0a" stroke="${LINHA}"/>`
        + icone(sprite, 3, x + 10, y + 12) + txt(x + 76, y + 33, 17, nome, { forte: true }) + txt(x + 76, y + 54, 14.5, papel, { cor: 'apagado' });
    }).join('\n'));
}

// Trabalho: três ofícios
salvar('trabalho', 640, 372, `Full stack em produtos SaaS, com foco em back-end .NET. ${trabalho.map(([, n, d]) => `${n}: ${d.join(' ')}`).join(' ')}`,
  txt(28, 42, 17, '“Full stack em produtos SaaS, com foco') + txt(28, 66, 17, 'em back-end .NET. Sou de três ofícios:”')
  + trabalho.map(([sprite, nome, linhas], i) => {
    const y = 88 + i * 90;
    return `<rect x="16" y="${y}" width="608" height="82" rx="4" fill="#1f1913"/>` + icone(sprite, 4, 32, y + 9)
      + txt(118, y + 28, 19, nome, { cor: 'brasa', forte: true }) + linhas.map((l, j) => txt(118, y + 50 + j * 21, 16, l)).join('');
  }).join('\n'));

// Missão principal: vitrine de componentes que se mexem
{
  const P = 3, b = (x, y, w, h, c, extra = '') => `<rect x="${x * P}" y="${y * P}" width="${w * P}" height="${h * P}" fill="${c}"${extra}/>`;
  const vitrine = b(8, 9, 62, 52, '#5a4431') + b(10, 11, 58, 48, '#0f0c0a') + b(10, 27, 58, 2, '#7a5d42') + b(10, 44, 58, 2, '#7a5d42') + b(6, 61, 66, 3, '#7a5d42')
    + b(14, 17, 16, 8, '#8d8072') + b(15, 18, 14, 6, '#4d4137') + b(15, 18, 14, 6, '#f48c06', ' class="liga"') + b(16, 19, 5, 4, '#f3e9dc', ' class="botao"') // switch
    + b(38, 20, 25, 2, '#4d4137') + b(38, 20, 14, 2, '#f48c06') + b(50, 17, 4, 8, '#f3e9dc', ' class="desliza"') // slider
    + [0, 1, 2, 3].map((i) => b(14 + i * 5, 33, 4, 11, '#ffba3b', ` class="barra" style="animation-delay:${i * 0.35}s"`)).join('') // gráfico
    + b(40, 33, 23, 9, '#c4621a') + b(40, 33, 23, 7, '#f48c06') + b(45, 36, 13, 1, '#17130f') // botão
    + [0, 1, 2, 3, 4].map((i) => pixels(['..e..', 'eeeee', '.eee.', '.e.e.'], P, (14 + i * 7) * P, 52 * P, { e: i < 4 ? '#ffba3b' : '#4d4137' })).join('') // avaliação
    + b(52, 49, 12, 8, '#8d8072') + b(53, 50, 10, 6, '#0f0c0a') + b(55, 52, 1, 2, '#f48c06', ' class="cursor"'); // campo
  salvar('missao-gallery', 640, 208, 'Missão principal: Component Gallery. 56 componentes .NET MAUI em 210 variantes, com o código para copiar.',
    nitido(vitrine) + txt(246, 40, 15, 'Missão principal', { cor: 'apagado' }) + txt(246, 70, 25, 'Component Gallery', { forte: true })
    + ['56 componentes .NET MAUI em 210', 'variantes, do cru ao desenhado à', 'mão, com o código para copiar.'].map((l, i) => txt(246, 100 + i * 23, 16, l)).join('')
    + txt(246, 184, 16, 'Ver a vitrine', { cor: 'brasa', forte: true }) + seta(382, 171),
    `.liga{animation:liga 4s steps(1) infinite}@keyframes liga{0%{opacity:0}50%{opacity:1}}
.botao{animation:botao 4s steps(1) infinite}@keyframes botao{50%{transform:translateX(21px)}}
.desliza{animation:desliza 5s steps(8) infinite alternate}@keyframes desliza{from{transform:translateX(-18px)}to{transform:translateX(18px)}}
.barra{transform-box:fill-box;transform-origin:bottom;animation:barra 2.2s steps(5) infinite alternate}@keyframes barra{from{transform:scaleY(.3)}}
.cursor{animation:cursor 1s steps(1) infinite}@keyframes cursor{50%{opacity:0}}\n`);
}

// Missão secundária: ClientManager
salvar('missao-clientmanager', 640, 140, 'ClientManager: API de clientes e documentos com .NET 9, DDD, RavenDB e testes unitários.',
  icone('castelo', 5, 32, 30) + txt(142, 40, 21, 'ClientManager', { forte: true })
  + txt(142, 68, 16, 'O castelo da guilda: API de clientes e') + txt(142, 90, 16, 'documentos com DDD, RavenDB e testes.')
  + txt(142, 119, 16, 'Entrar no código', { cor: 'brasa', forte: true }) + seta(308, 106));

// Cartões de meia largura
const meio = (nome, desenho, altura, lado, css) => {
  const [t1, t2, linhas, acao] = meios[nome];
  salvar(`card-${nome.replace('_', '-')}`, 316, altura, `${t1} ${t2}: ${linhas.join(' ')}`,
    desenho + txt(98, 44, 18, t1, { forte: true }) + (t2 ? txt(98, 67, 18, t2, { forte: true }) : '')
    + linhas.map((l, i) => txt(20, 110 + i * 22, 15.5, l)).join('')
    + txt(20, altura - 18, 15.5, acao, { cor: 'brasa', forte: true }) + seta(20 + acao.length * 9.5 + 10, altura - 30), css,
    { largura: 320, margem: lado === 'direita' ? 4 : 0 });
};
const frasco = (x, nivel, cor, i) => nitido(pixels(['..bb..', '.llll.', '.l..l.', 'l....l', 'l....l', 'l....l', 'l....l', 'l....l', 'l....l', 'l....l', 'llllll'], 4, x, 26, { b: '#7a5d42', l: '#cdbda8' })
  + `<rect x="${x + 4}" y="${26 + (10 - nivel) * 4}" width="16" height="${nivel * 4}" fill="${cor}" class="nivel" style="animation-delay:${i * 0.7}s"/>`);
meio('widget_ia', frasco(14, 6, '#f48c06', 0) + frasco(40, 3, '#c4621a', 1) + frasco(66, 5, '#ffba3b', 2), 208, 'esquerda',
  '.nivel{transform-box:fill-box;transform-origin:bottom;animation:nivel 3.5s steps(4) infinite alternate}@keyframes nivel{to{transform:scaleY(.45)}}\n');
meio('widget_steam', icone('bau', 4, 18, 18), 208, 'direita');
for (const [nome, sprite, lado] of [['bg3', 'grupo', 'esquerda'], ['dos2', 'caveira', 'direita'], ['pomodoro', 'tomate', 'esquerda'], ['qr', 'runa', 'direita']])
  meio(nome, icone(sprite, 4, 18, 18), 184, lado);

// Carta para o LinkedIn
salvar('carta', 640, 132, 'Mande um corvo: falar comigo no LinkedIn',
  icone('corvo', 5, 24, 22, 'boia') + icone('carta', 2, 84, 66, 'boia') + txt(142, 46, 21, 'Mande um corvo', { forte: true })
  + txt(142, 74, 16, '“Gosto de como isso começa. Me chama.”') + txt(142, 108, 16, 'Abrir o LinkedIn', { cor: 'brasa', forte: true }) + seta(308, 95));

// Botão de ataque
salvar('atacar', 640, 112, 'Rolar o d20. Abre uma issue pronta: é só clicar em Create. Um 20 causa 40 de dano, um 1 cura o chefe, e cada pessoa ataca uma vez por hora.',
  `<rect x="16" y="26" width="212" height="64" rx="4" fill="#8a4a0c"/><rect x="16" y="20" width="212" height="62" rx="4" fill="${BRASA}"/>
<g class="dado" fill="none" stroke="${FUNDO}" stroke-width="2.5" stroke-linejoin="round"><path d="M50 33l16 9v18l-16 9-16-9V42z"/><path d="M50 41l10 16H40z"/></g>
<text x="80" y="57" font-size="19" font-weight="700" style="fill:${FUNDO}">Rolar o d20</text>`
  + txt(248, 38, 15, 'Abre uma issue: clique em Create.') + txt(248, 62, 15, '20 causa 40 de dano. 1 cura o chefe.', { cor: 'apagado' })
  + txt(248, 86, 15, 'Um ataque por pessoa a cada hora.', { cor: 'apagado' }),
  '.dado{transform-origin:50px 51px;animation:gira 4s ease-in-out infinite}@keyframes gira{0%,75%{transform:rotate(0)}100%{transform:rotate(360deg)}}\n');

// Rodapé: código da arena
salvar('codigo', 640, 64, 'Como a arena funciona: um script em C# no GitHub Actions',
  icone('engrenagem', 2, 14, 16) + txt(58, 38, 16, 'Espiar como a arena funciona (C# no Actions)') + seta(606, 25));

await import('./acampamento.mjs');
