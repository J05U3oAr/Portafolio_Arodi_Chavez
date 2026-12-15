// Four shades per bottle, from the glass rim to the deepest shadow.
const spirits = {
  Docker:     ['#befaff', '#35cdfc', '#1275da', '#233684'],
  PostgreSQL: ['#edeeff', '#92adff', '#5457d8', '#372680'],
  MySQL:      ['#ffefb3', '#ffae47', '#ed5723', '#8c2235'],
  'Node.js':  ['#efffc7', '#a7ea55', '#3fa648', '#16574b'],
  JavaScript: ['#fffec8', '#ffdf48', '#ea9123', '#9c4025'],
  React:      ['#cefff8', '#3cefe2', '#139eb9', '#224577'],
  Rust:       ['#ffe6ca', '#ff9260', '#c64a27', '#782238'],
  Blender:    ['#fff2b9', '#ffc44a', '#ed7822', '#a33237'],
  Python:     ['#dafffe', '#51c0ff', '#2477a4', '#243964'],
  Kotlin:     ['#ffddf9', '#f884dc', '#bd409f', '#631f73'],
  Android:    ['#ccffdc', '#51ed98', '#12ad7d', '#125859'],
  TypeScript: ['#d6efff', '#6fbaff', '#3360ef', '#272478'],
  'C++':      ['#ffe1c7', '#ff7261', '#d52e49', '#831640'],
  ASCII:      ['#ffe3ed', '#ff83a5', '#eb3674', '#8a1752'],
  Vite:       ['#fde1ff', '#c58aff', '#9741ea', '#502283'],
  FastAPI:    ['#d4fff7', '#39e2bc', '#0d9889', '#105068'],
  Zustand:    ['#fff1da', '#e3a4ff', '#8649c6', '#422668'],
  Storybook:  ['#ffdfec', '#ff7299', '#ed246c', '#75164c']
};

function drawBottle(ctx, name, shape) {
  const [glint, bright, mid, dark] = spirits[name];
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const shoulder = [11, 9, 13, 10][shape % 4];
  const radius = [7, 6, 9, 7][shape % 4];
  const outline = '#210e25';
  const top = Math.max(0, shoulder - 10);
  for (let y = top; y < 32; y++) {
    const r = Math.min(radius, 3 + 2 * Math.max(0, y - shoulder), radius - Math.max(0, y - 29));
    rect(10 - r, y, 2 * r, 1, outline);
    if (y === top || y === 31) continue;
    rect(11 - r, y, 2 * r - 2, 1, dark);
    rect(12 - r, y, 2 * r - 4, 1, y < shoulder + 4 ? dark : mid);
    rect(11 - r, y, 1, 1, bright);
    if (y < 29) rect(8 + r, y, 1, 1, mid);
    if (y > shoulder && y < shoulder + 5) rect(13 - r, y, r - 2, 1, bright);
  }
  rect(6, top, 8, 4, outline);
  rect(7, top + 1, 6, 2, '#ac5136');
  rect(7, top + 1, 4, 1, '#ffdc79');
  rect(8, top + 4, 4, 1, bright);
  rect(8, shoulder - 2, 4, 1, '#ffce77');
  rect(12 - radius, shoulder + 4, 1, 5, glint);
  rect(13 - radius, shoulder + 3, 3, 1, glint);
  rect(12 - radius, 19, 2 * radius - 4, 8, dark);
  rect(12 - radius, 20, 2 * radius - 4, 6, '#ffc17c');
  rect(12 - radius, 20, 2 * radius - 6, 5, '#fff1bf');
  rect(9, 21, 2, 4, dark);
  rect(8, 22, 4, 2, dark);
  rect(9, 22, 2, 1, bright);
  rect(12 - radius, 28, radius - 1, 1, bright);
  rect(14 - radius, 30, 2 * radius - 8, 1, mid);
}

const garnishes = {
  citrus: [
    '    ooo   ',
    '  oyayyo  ',
    ' oyaaayyo ',
    ' ayaoaayo ',
    ' ayyyyyyo ',
    '   oyyo   '
  ],
  planet: [
    '   xvv    ',
    '  xcvvu  a',
    ' xccvvuaa ',
    ' vvvuaay  ',
    ' vuaayun  ',
    ' aayuun   ',
    'a  unn    '
  ],
  chat: [
    ' cccccccc ',
    'chhhhhhhhc',
    'chhhhhhhhc',
    'chdhdhdhhc',
    'chhhhhhhhc',
    ' cchccccc ',
    '  c       '
  ]
};

// Both the counter and the project window use this 20 × 20 sprite.
function drawMix(ctx, { names, garnish = 'citrus' }, fill = 1) {
  const rows = [
    '     ww             ',
    '      ww            ',
    '       ww           ',
    '        w           ',
    '  wwwwwwwwwwwwww    ',
    '  wg     w     gb   ',
    '  wghhggwwgggwwgb   ',
    '  w             b   ',
    '  w             b   ',
    '   w           b    ',
    '   w           b    ',
    '   w           b    ',
    '   w           b    ',
    '   w           b    ',
    '   w           b    ',
    '   w           b    ',
    '   wgwwwwggggggb    ',
    '   gbbbbbbbbbbbb    '
  ];
  function paint(sprite, left, top) {
    sprite.forEach((row, i) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ' ') continue;
        ctx.fillStyle = palette[row[x]];
        ctx.fillRect(left + x, top + i, 1, 1);
      }
    });
  }
  if (names.length === 2 && fill === 1) {
    const art = garnishes[garnish];
    paint(art, 10, 7 - art.length);
  }
  paint(rows, 0, 2);
  names.forEach((name, layer) => {
    const colors = spirits[name];
    const depth = layer === 0 ? 5 : 4;
    const height = layer === names.length - 1 ? Math.round(depth * fill) : depth;
    for (let i = 0; i < height; i++) {
      const y = 17 - layer * 5 - i;
      const inset = y < 11 ? 3 : 4;
      for (let x = inset; x < 19 - inset; x++) {
        const shine = x === inset || (x + y * 3) % 13 === 1;
        const shade = x >= 13 || i === 0 ? 2 : 1;
        ctx.fillStyle = colors[shine ? 0 : shade];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}
