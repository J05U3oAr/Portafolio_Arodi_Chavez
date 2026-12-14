// Each character is one pixel. The menu and the serving animation share the same art.
const palette = {
  w: '#fff7eb', g: '#adbcf5', b: '#6971ad', d: '#4d3d80',
  p: '#ff75b5', r: '#f02f6e', m: '#9f205c', l: '#ffcfde',
  o: '#ff892c', y: '#ffcd4e', a: '#fff599', t: '#c84a18',
  c: '#63fff5', s: '#21bfd9', e: '#1176a6', h: '#c1fffb',
  k: '#a8ed47', i: '#32be70', j: '#168366', f: '#e2ff9d',
  v: '#bf80ff', u: '#8746e4', n: '#6333b9', x: '#f3ccff'
};

const drinks = {
  about: [
    '               ww   ',
    '              ww    ',
    '             ww     ',
    '            ww      ',
    ' wwwwwwwwwwwwwwwwww ',
    '  wg       w    wg  ',
    '   wppplllplppppg   ',
    '    wlrprrprrprg    ',
    '     wlrprrrpmg     ',
    '      wlprrrmg      ',
    '       wprrmg       ',
    '        wrmg        ',
    '         wg         ',
    '         wg         ',
    '         wg         ',
    '         wg         ',
    '         wg         ',
    '        wggb        ',
    '     wwwwwggggb     '
  ],
  projects: [
    '     ww       ooo   ',
    '      ww    oyaaao  ',
    '       ww  oyayayyo ',
    '        w  ayaaaaao ',
    '  wwwwwwwwwwwwwwao  ',
    '  wg   g  g ayygo   ',
    '   wghhwwggwwhsg    ',
    '   whcchwhhchhsg    ',
    '   whcccchhccssg    ',
    '    whssccssseg     ',
    '    whcscsssseg     ',
    '    whssssseebg     ',
    '    whcccsseebg     ',
    '    whssseeeebg     ',
    '    wscssseeebg     ',
    '    wseeeeeeebg     ',
    '    wggwwgggggb     ',
    '    gbbbbbbbbbb     '
  ],
  skills: [
    '           kk       ',
    '    fkk   kki  fk   ',
    '     kki  ki  ki    ',
    '      ji  j iji     ',
    '   fkkkijjjii       ',
    '     iiiijj   www   ',
    '   wwwwwwwwwwwwwg   ',
    '   wg  ki   gg bg   ',
    '   whfffwggffkkbg   ',
    '   whkiifffkkiibg   ',
    '   wfiijifkiikibg   ',
    '   whiikfkkkijjbg   ',
    '   whkkkiiiijjkbg   ',
    '   wfiijijjkkjibg   ',
    '   whiikkkijjjjbg   ',
    '   wkiiiijjjjjjbg   ',
    '   wgwwwwgggggggb   ',
    '   gbbbbbbbbbbbbb   '
  ],
  'api-demo': [
    '             ww     ',
    '            ww      ',
    '           ww       ',
    '    rvv   ww        ',
    '   rvxvv ww         ',
    '    ruv ww          ',
    '  wwwwwwwwwwwwwwww  ',
    '   wgg       ggbg   ',
    '   wvxxvvvxvvvuvg   ',
    '   wxuvvvuvvuuung   ',
    '    wxvuuuuunnng    ',
    '     wvuunuunng     ',
    '       ggwwgb       ',
    '         wg         ',
    '         wg         ',
    '         wg         ',
    '         wg         ',
    '        wggb        ',
    '     wwwwwggggb     '
  ],
  contact: [
    '           iii      ',
    '          jj  ji    ',
    '         ij    j    ',
    '       rrr          ',
    '      rplrr         ',
    '      mrrrm         ',
    '  wwwwwwwwwwwwwwww  ',
    '  wg  gg   gg   bg  ',
    '  wgaaaawwwyyyyybg  ',
    '  wwaayyywaayoyobg  ',
    '  wyayooyyoaayytbg  ',
    '  wwyyyooyyyootobg  ',
    '  wyoooyoyootottbg  ',
    '  wwoooyyoottottbg  ',
    '  wyoottooottottbg  ',
    '  wottttttttttttbg  ',
    '  wgwwwwwggggggggb  ',
    '  gbbbbbbbbbbbbbbb  '
  ]
};

function drawDrink(context, id, x, y, fill = 1) {
  const rows = drinks[id];
  rows.forEach((row, index) => {
    const height = rows.length - index;
    [...row].forEach((pixel, column) => {
      if (pixel === ' ') return;
      if (fill < 1 && height > 2 + fill * 12 && !'wgb'.includes(pixel)) return;
      context.fillStyle = palette[pixel];
      context.fillRect(column + x, y - height, 1, 1);
    });
  });
}

document.querySelectorAll('[data-drink]').forEach(icon => {
  drawDrink(icon.getContext('2d'), icon.dataset.drink, 0, 20);
});
