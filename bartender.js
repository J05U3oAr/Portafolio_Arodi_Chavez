// The model uses a 144 × 120 stage. Its counter line is at y = 96.
const stage = document.querySelector('#bartender');
const pen = stage.getContext('2d');
const mixSprite = document.createElement('canvas');
mixSprite.width = mixSprite.height = 20;
const mixPen = mixSprite.getContext('2d');
const ink = '#160f29';
const shade = '#68618a';
const shadow = '#3f365d';
const lilac = '#aba3c6';
const light = '#d3cfe0';
const white = '#f9e9ed';
const rose = '#ff7ea1';
const blue = '#72d8f6';

function box(x, y, width, height, color) {
  pen.fillStyle = color;
  pen.fillRect(Math.round(x), Math.round(y), width, height);
}

// Scanlines keep the character's contours aligned to whole pixels.
function oval(x, y, rx, ry, color) {
  for (let offset = -ry; offset <= ry; offset++) {
    const half = Math.round(rx * Math.sqrt(1 - (offset / (ry + .14)) ** 2));
    box(x - half, y + offset, half * 2 + 1, 1, color);
  }
}

function head(blink, gaze, eyeOffset) {
  oval(72, 40, 20, 21, ink);
  oval(72, 40, 18, 19, shade);
  oval(72, 38, 18, 17, lilac);
  oval(71, 37, 16, 16, light);
  oval(71, 35, 15, 13, '#e2dcec');
  box(54, 35, 1, 10, rose);
  box(55, 44, 1, 4, rose);
  box(90, 35, 1, 10, blue);
  box(89, 44, 1, 4, blue);
  box(61, 27, 3, 2, white);
  box(64, 25, 5, 2, white);
  for (const x of [63, 78]) {
    box(x + gaze, (blink ? 43 : 39) + eyeOffset, 4, blink ? 1 : 6, ink);
    if (!blink) box(x + gaze + 1, 40 + eyeOffset, 1, 1, white);
  }
}

function vest() {
  box(64, 50, 16, 17, ink);
  box(66, 53, 12, 12, shade);
  box(48, 66, 48, 30, ink);
  box(53, 62, 38, 6, ink);
  box(58, 59, 28, 6, ink);
  box(50, 68, 44, 28, '#2d274a');
  box(55, 64, 34, 12, '#2d274a');
  box(59, 61, 26, 4, light);
  for (let row = 0; row < 24; row++) {
    const half = 12 - Math.floor(row / 2);
    box(72 - half - 2, 62 + row, 2 * half + 5, 1, ink);
    box(72 - half, 62 + row, 2 * half + 1, 1, row < 9 ? light : lilac);
    box(72 - half - 4, 62 + row, 2, 1, '#594266');
    box(72 + half + 3, 62 + row, 2, 1, '#443f6c');
  }
  box(71, 85, 2, 11, ink);
  box(72, 88, 2, 2, '#ffcb79');
  box(72, 94, 2, 2, '#ffcb79');
  box(81, 80, 9, 3, '#ed9065');
  box(81, 80, 8, 1, '#ffeb9d');
  for (const x of [63, 74]) {
    box(x, 63, 8, 8, ink);
    box(x + 1, 64, 6, 5, '#ad285b');
    box(x + 1, 64, 5, 2, rose);
    box(x === 63 ? 68 : 74, 63, 3, 2, ink);
    box(x === 63 ? 68 : 74, 69, 3, 2, ink);
  }
  box(69, 64, 6, 6, ink);
  box(70, 65, 4, 4, '#ed4972');
}

function sleeve(x, endX, endY, radius) {
  const length = Math.ceil(Math.hypot(endX - x, endY - 73));
  for (const [size, color, dy] of [[radius, ink, 0], [radius - 2, shade, 0],
    [radius - 3, lilac, -1], [radius - 5, light, -3]]) {
    for (let i = 0; i <= length; i++) {
      oval(x + (endX - x) * i / length, 73 + (endY - 73) * i / length + dy, size, size, color);
    }
  }
}

function hand(x, y, side) {
  oval(x, y, 9, 6, ink);
  oval(x, y, 7, 5, shade);
  oval(x, y - 1, 7, 4, lilac);
  oval(x + side, y - 2, 5, 3, light);
  box(x - 4, y + 1, 1, 3, shade);
  box(x, y + 1, 1, 3, shade);
  box(x + 4, y + 1, 1, 3, shade);
  box(x - 3, y - 4, 6, 1, white);
}

const recipes = {
  projects: { color: '#65fafa', shakes: 3, tool: 'shaker' },
  skills: { color: '#81f795', shakes: 2, tool: 'bottle' },
  'api-demo': { color: '#c181ff', shakes: 0, tool: 'shaker' },
  contact: { color: '#ffb344', shakes: 1, tool: 'bottle' }
};

function pourTool(recipe, x, y, tilt) {
  const bottle = recipe.tool === 'bottle';
  pen.save();
  pen.translate(x, y);
  pen.rotate(-tilt);
  box(-7, -10, 14, 22, ink);
  box(-5, -9, 10, 19, bottle ? recipe.color : shade);
  box(-4, -9, 3, 18, bottle ? '#fff7b6' : light);
  box(-6, -11, 12, 3, ink);
  box(-4, -16, 8, 6, ink);
  box(-2, -15, 4, 5, bottle ? recipe.color : light);
  box(-5, -11, 10, 2, white);
  box(-5, -6, 10, 5, bottle ? white : lilac);
  pen.restore();
}

function finishDrink(id, x, y, slide) {
  if (id === 'contact') {
    // La cuenta acompaña al último pedido.
    const left = x + 13;
    box(left, y - 8, 15, 10, '#f6dabc');
    box(left + 2, y - 6, 11, 1, shadow);
    box(left + 2, y - 4, 7, 1, shadow);
    box(left + 9, y - 1, 4, 1, '#b84756');
  }
  if (id === 'api-demo') {
    for (let i = 0; i < 7; i++) {
      const phase = (slide + i / 7) % 1;
      const offset = Math.sin(i * 5) * 6;
      box(x + offset, y - 13 - slide * 6 - phase * 19, 2, 2, i % 2 ? palette.x : palette.v);
    }
  }
  if (id === 'skills' && slide < .65) {
    for (let i = 0; i < 3; i++) {
      const top = y - 39 + 38 * slide - i * 3;
      box(x - 6 + i * 5, top, 4, 3, palette.k);
      box(x - 5 + i * 5, top + 2, 4, 2, palette.i);
    }
  }
}

function drawBartender(time, order, progress = 0, mix = null, look = 0) {
  // A menu order pours both layers in sequence before sliding the glass forward.
  const firstPour = order && mix && progress < .5;
  if (order && mix) {
    if (firstPour) mix = { names: mix.names.slice(0, 1) };
    progress = firstPour ? progress * 2 : progress * 2 - 1;
  }
  const recipe = mix?.names.length
    ? { color: spirits[mix.names.at(-1)][1], shakes: 1, tool: 'bottle' }
    : recipes[order];
  const rise = Math.min(1, progress / .18, (1 - progress) / .24);
  const shake = recipe && progress < .45 ? Math.sin(progress * recipe.shakes * Math.PI * 2 / .45) * rise : 0;
  const tilt = Math.max(0, Math.min(1, (progress - .43) * 10, (.78 - progress) * 10));
  const toolX = Math.round(105 - rise * 10 + shake * 6);
  const toolY = Math.round(95 - rise * 39 - shake * 6);
  // Pull the existing glass back from the guest before adding a layer.
  const pullBack = mix && !order ? Math.max(0, 1 - progress / .34) : 0;
  const slide = firstPour ? 0 : Math.max(pullBack, (progress - .73) / .27);
  const serveX = Math.round(61 + 11 * Math.sin(slide * Math.PI / 2));
  const serveY = Math.round(99 + 10 * slide);
  const leftX = Math.round(39 + 12 * Math.sin(progress * Math.PI));

  pen.clearRect(0, 0, stage.width, stage.height);
  oval(72, 98, 44, 3, '#190e2e88');
  pen.save();
  pen.beginPath();
  pen.rect(0, 0, 144, 96);
  pen.clip();
  vest();
  sleeve(50, leftX - 2, 91, 9);
  sleeve(94, toolX + 3, toolY - 3, 9);
  pen.translate(Math.round(rise * 2 + look), Math.round(Math.sin(time / 560) + rise * 2));
  const eyeOffset = look < 0 ? Math.round(-2 * look) : Math.round(-look);
  head(time % 3900 > 3760, Math.round(rise + 3 * look), eyeOffset);
  pen.restore();

  hand(leftX, 95, -1);
  if (recipe && progress > .04 && progress < .9) {
    pourTool(recipe, toolX - 5, toolY, tilt * 2 + shake * .22);
    if (progress > .52 && progress < .7) {
      for (let y = 62; y < 93; y++) {
        const x = 76 - 15 * Math.sqrt((y - 62) / 31);
        box(x, y, 2, 1, recipe.color);
      }
    }
  }
  hand(toolX, toolY, 1);
  if (mix || (recipe && progress >= .4)) {
    oval(serveX, serveY, 12, 2, '#160f2988');
    pen.save();
    pen.translate(serveX, serveY);
    pen.scale(1 + slide * .38, 1 + slide * .38);
    const fill = Math.max(0, Math.min(1, (progress - .52) / .18));
    if (mix) {
      mixPen.clearRect(0, 0, 20, 20);
      drawMix(mixPen, mix, fill);
      pen.imageSmoothingEnabled = false;
      pen.drawImage(mixSprite, -10, -20);
    } else {
      drawDrink(pen, order, -10, 0, fill);
    }
    pen.restore();
    if (progress > .73) finishDrink(order, serveX, serveY, slide);
    if (slide > .5 && (!mix || (mix.names.length === 2 && fill === 1))) {
      for (const [x, y] of [[serveX - 16, serveY - 21], [serveX + 15, serveY - 14]]) {
        box(x, y - 2, 1, 5, white);
        box(x - 2, y, 5, 1, white);
      }
    }
  }
}
