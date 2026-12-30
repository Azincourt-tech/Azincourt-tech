// Sprites de 16x16. Com 8 colunas por linha, a metade direita é o espelho da esquerda.
export const cores = {
  k: '#0f0c0a', w: '#f3e9dc', g: '#a8998a', l: '#cdbda8', s: '#8d8072', d: '#5a4431', b: '#7a5d42',
  o: '#f48c06', y: '#ffba3b', r: '#c4621a', R: '#b8401f', n: '#7d9455', p: '#4d4137', D: '#1a140f'
};

const s = (texto) => texto.trim().split(/\s+/);

export const sprites = {
  martelo: s(`........ ..llllll .lllllll .lssssss .lssssss .sssssss ..ssssss .......b .......d .......b .......d
    .......b .......d .......b .......d ......yy`),
  mochila: s(`........ .....ddd ....d... ...rrrrr ..rrrrrr ..rrrrrr ..rrrrrr ..rDDDDD ..rrrrry ..rrrrry .drrrrrr
    .drbbbbb .drbdddb .drbbbbb ..rrrrrr ..dddddd`),
  pergaminho: s(`........ ..dbbbbb .dbbbbbb ..dddddd ...wwwww ...wgggg ...wwwww ...wgggg ...wwwww ...wgggw ...wwwww
    ...wwwRR ...wwwRR ..dddddd .dbbbbbb ..dbbbbb`),
  olho: s(`........ ........ ........ .....ggg ...ggwww ..gwwwoo .gwwwook .gwwwokk .gwwwokk .gwwwook ..gwwwoo
    ...ggwww .....ggg ........ ........ ........`),
  carta: s(`........ ........ ........ .wwwwwww .wgwwwww .wwgwwww .wwwgwww .wwwwgRR .wwwwwRR .wwwgwRR .wwgwwww
    .wgwwwww .wwwwwww ........ ........ ........`),
  espada: s(`..............ww .............wwl ............wwl. ...........wwl.. ..........wwl... .........wwl....
    ........wwl..... .......wwl...... ..y...wwl....... ..yy.wwl........ ...yywl......... ....yyy.........
    ...dbyyy........ ..db...yy....... .yb............. .yy.............`),
  adaga: s(`................ ................ ............ww.. ...........wwl.. ..........wwl... .........wwl....
    ........wwl..... ....o..wwl...... ....oowwl....... .....ool........ ....dboo........ ...db..oo.......
    ..ob............ ..oo............ ................ ................`),
  arco: s(`................ ....bbb......... ....w.bbb....... ....w...bb...... ....w....bb..... ....w.....bb....
    ....w.....bb.... oo..w......b.l.. .oyyyyyyyyyyyll. oo..w......b.l.. ....w.....bb.... ....w.....bb....
    ....w....bb..... ....w...bb...... ....w.bbb....... ....bbb.........`),
  grimorio: s(`................ ..rrrrrrrrrrrr.. .rrrrrrrrrrrrr.. .rdrrrrrrrrrrr.. .rdrrrryyrrrrr.. .rdrrryrryrrrr..
    .rdrrryrryrrrr.. .rdrrrryyrrrrr.. .rdrrrrrrrrrrr.. .rdrryyyyyyrrr.. .rdrrrrrrrrrrr.. .rdrrrrrrrrrrr..
    .rrwwwwwwwwwww.. .rwwgggggggggw.. ..rrrrrrrrrrrr.. ................`),
  pocao: s(`........ ......bb ......bb .....lll ......lD ......lD .....lDD ....lDDD ...lDDDD ...loooo ..looooo
    ..loyooo ..looooo ...loooo ....llll ........`),
  coelho: s(`...ww... ..wwww.. ..wrrw.. ..wrrw.. ..wrrw.. ..wrrw.. ...wwwww ..wwwwww .wwwwwww .wwkkwww .wwkkwww
    .wwwwwwr .wwwwwwk ..wwwwww ...wwwww ........`),
  escudo: s(`........ .lllllll .lrrrrrw .lrrrrrw .lrrrrrw .lrrrrrw .lwwwwww .lwwwwww .lrrrrrw ..lrrrrw ..lrrrrw
    ...lrrrw ....lrrw .....lrw ......ll ........`),
  caixote: s(`........ ........ .ddddddd .dbbbbbb .ddddddd .dbdbbbb .dbbdbbb .dbbbdbb .dbbbbdb .dbbbbbd .dbbbbdb
    .dbbbdbb .dbbdbbb .ddddddd .dbbbbbb .ddddddd`),
  engrenagem: s(`........ ......ll ..l...ll .lll.lll ..llllll ...llsss ..lls... lllls... lllls... ..lls...
    ...llsss ..llllll .lll.lll ..l...ll ......ll ........`),
  cristal: s(`........ ........ ........ ...yyyyy ..ywwyyy .yywyyyy .ooooooo .oooyyyy ..ooyyyy ...ooyyy ....ooyy
    .....ooy ......oo .......o ........ ........`),
  trofeu: s(`........ ..yyyyyy yyyooooo y.yooooo y.yooooo .yyooooo ..yooooo ...ooooo ....oooo ......oo ......oo
    ......oo .....ooo ....dddd ...ddddd ........`),
  portal: s(`........ ....llll ..llssss .llsoooo .lsooooo .lsooyyy .lsooyyw .lsooyww .lsooyww .lsooyyw .lsooyyy
    .lsooooo .lsooooo .lsooooo llsooooo ssssssss`),
  bota: s(`................ ......rrrr...... ......rrrr...... .ww...ryyr...... wwww..rrrr...... .wwww.rrrr......
    ..wwwwrrrr...... ...wwwrrrr...... ....wwrrrr...... ......rrrrr..... ......rrrrrrr... .....rrrrrrrrr..
    .....rrrrrrrrrr. .....dddddddddd. .....dd...ddddd. ................`),
  bau: s(`........ ........ ..dddddd .dbbbbbb .dbbbbbb .dddddyy ..yyoyyy .yyyyyoy .ddddddd .dbbbbyy .dbbbbyk
    .dbbbbyy .dbbbbbb .dbbbbbb .ddddddd ........`),
  castelo: s(`........ l.l....y lll....y lsl..... lsl..l.l lsl..lll lslllsss lsssssss lskssssk lskssssk lsssssss
    lsssssdd lssssddd lssssddd lssssddd llllllll`),
  caveira: s(`....wwww ..wwwwww .wwwwwww .wwwwwww .wkkkwww .wkkkwww .wkkkwww .wwwwwwk ..lwwwwk ...lwwww ...wwwww
    ...wkwkw ...wkwkw ...lllll ....llll ........`),
  tomate: s(`........ .......n .......n ....nn.n ...Rnnnn ..RRRnnR .RRRRRRR .RRRRRRR .RRRRRRR .RRRRRRR .RRRRRRR
    ..RRRRRR ...RRRRR .....RRR ........ ........`),
  corvo: s(`................ ................ .........sss.... ........sswsoo.. ........ssssso.. .ss....ssss.....
    .ssss.sssss..... ..sssssssss..... ...sppppsss..... ....sppppss..... ..sssssss....... .sss...o........
    .......oo....... ................ ................ ................`)
};

// Três aventureiros: um atrás e dois na frente.
const capuz = s('..CCCC.. .CCCCCC. .CDDDDC. .CwDDwC. .CDDDDC. .CCCCCC. CCCCCCCC CCCCCCCC CCCCCCCC CCCCCCCC');
const grade = Array.from({ length: 16 }, () => Array(16).fill('.'));
for (const [x0, y0, cor] of [[4, 0, 'g'], [0, 6, 'r'], [8, 6, 'b']])
  capuz.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') grade[y0 + y][x0 + x] = c === 'C' ? cor : c; }));
sprites.grupo = grade.map((l) => l.join(''));

// Runa em forma de QR Code: três marcadores e um miolo fixo.
sprites.runa = Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
  for (const [cx, cy] of [[1, 1], [10, 1], [1, 10]]) {
    const a = x - cx, b = y - cy;
    if (a >= 0 && a < 5 && b >= 0 && b < 5) return a === 0 || a === 4 || b === 0 || b === 4 ? 'w' : a === 2 && b === 2 ? 'o' : '.';
    if (a >= -1 && a < 6 && b >= -1 && b < 6) return '.';
  }
  return x > 0 && x < 15 && y > 0 && y < 15 && (x * 7 + y * 5 + x * y) % 3 === 0 ? 'l' : '.';
}).join(''));

for (const [nome, linhas] of Object.entries(sprites)) {
  if (linhas.length !== 16) throw new Error(`${nome}: ${linhas.length} linhas`);
  const largura = linhas[0].length;
  linhas.forEach((l, i) => {
    if (l.length !== largura || ![8, 16].includes(largura)) throw new Error(`${nome}, linha ${i}: ${l.length} colunas`);
    if (largura === 8) linhas[i] = l + [...l].reverse().join('');
  });
}

export const pixels = (linhas, lado, x0 = 0, y0 = 0, paleta = cores) => linhas.map((linha, y) => {
  let svg = '';
  for (let x = 0; x < linha.length;) {
    let fim = x;
    while (fim < linha.length && linha[fim] === linha[x]) fim++;
    if (paleta[linha[x]]) svg += `<rect x="${x0 + x * lado}" y="${y0 + y * lado}" width="${(fim - x) * lado}" height="${lado}" fill="${paleta[linha[x]]}"/>`;
    x = fim;
  }
  return svg;
}).join('');
