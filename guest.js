// Visitante en una cuadrícula de 32 × 48. El origen está entre sus zapatos.
function drawGuest(ctx, player, walking) {
  const { x, y, facing, back, stride } = player;
  const outline = '#180f2b';
  const hair = '#302043';
  const skin = '#ffb87f';
  const sleeve = '#f6e1cb';
  const rose = '#ff467f';
  const wine = '#98255c';
  const shoe = '#6679c5';
  const step = walking ? Math.round(2 * Math.sin(stride)) : 0;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.fillStyle = '#10091ea8';
  ctx.beginPath();
  ctx.ellipse(0, -3, 47, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(4 * facing, 4);

  function rect(left, top, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(left, top - 48, width, height);
  }

  function leg(side) {
    const offset = side * step;
    const left = side * 4 - 3 + offset;
    const sole = 47 - Math.max(0, offset);
    rect(left, 35, 7, sole - 35, outline);
    rect(left + 1, 36, 5, sole - 39, '#44396c');
    rect(left + 1, 40, 3, 2, '#292452');
    rect(left + 4, 37, 2, 3, shoe);
    rect(left, sole - 4, 8, 5, outline);
    rect(left + 1, sole - 3, 5, 2, shoe);
    rect(left + 1, sole - 1, 7, 1, sleeve);
  }

  function arm(side) {
    const left = (side === 1 ? 6 : -11) - side * step;
    const top = 26 - Math.abs(step);
    rect(left, top, 6, 11, outline);
    rect(left + 1, top + 1, 4, 6, sleeve);
    rect(left + 1, top + 2, 1, 5, '#bc7791');
    rect(left + 2, top + 6, 3, 1, '#e99ca1');
    rect(left + 1, top + 7, 4, 2, wine);
    rect(left + 1, top + 9, 4, 1, skin);
  }

  leg(-1);
  leg(1);
  ctx.translate(0, Math.abs(step) === 2 ? -1 : 0);
  arm(1);
  rect(-8, 23, 17, 15, outline);
  rect(-7, 24, 15, 11, wine);
  rect(-6, 24, 13, 9, rose);
  rect(-6, 24, 13, 2, '#ff949b');
  rect(-6, 31, 2, 2, '#bf3061');
  rect(5, 31, 2, 2, '#bf3061');
  rect(-6, 33, 13, 1, '#e12e6c');
  rect(-6, 35, 13, 1, sleeve);
  if (back) {
    rect(-2, 28, 6, 2, sleeve);
    rect(0, 26, 2, 6, sleeve);
    rect(-5, 24, 12, 2, wine);
  } else {
    rect(1, 25, 2, 10, outline);
    rect(4, 27, 2, 2, sleeve);
    rect(-4, 27, 2, 2, sleeve);
  }
  arm(-1);

  // Cabello, rostro y audífonos.
  rect(-10, 6, 21, 16, outline);
  rect(-12, 9, 25, 9, outline);
  rect(-7, 21, 16, 4, outline);
  rect(-7, 3, 15, 5, outline);
  rect(-4, 2, 9, 2, outline);
  rect(-9, 7, 19, 13, hair);
  rect(-6, 4, 13, 4, hair);
  rect(-4, 3, 8, 1, '#6a426f');
  rect(-2, 6, 6, 2, '#50315c');
  rect(4, 7, 3, 2, '#50315c');
  rect(-8, 10, 10, 1, '#442859');
  rect(6, 11, 4, 2, '#754276');
  rect(-8, 8, 4, 2, '#604270');
  rect(-5, 5, 6, 2, '#815281');
  rect(7, 7, 3, 2, '#c0709c');
  rect(9, 9, 2, 3, '#ff9ab1');
  if (!back) {
    rect(-5, 14, 16, 6, '#e58159');
    rect(-4, 16, 13, 7, '#e58159');
    rect(-3, 14, 13, 7, skin);
    rect(-1, 21, 9, 1, skin);
    rect(-1, 15, 2, 4, outline);
    rect(7, 15, 2, 4, outline);
    rect(7, 15, 1, 1, sleeve);
    rect(-1, 15, 1, 1, sleeve);
    rect(-4, 19, 3, 1, '#e66a63');
    rect(-5, 12, 4, 3, hair);
    rect(2, 12, 3, 2, hair);
    rect(7, 11, 3, 2, hair);
  } else {
    rect(-6, 18, 12, 5, hair);
    rect(-4, 22, 8, 2, outline);
    rect(-6, 18, 2, 3, '#462453');
    rect(-3, 17, 9, 2, '#251938');
    rect(-4, 20, 3, 2, '#251938');
    rect(3, 20, 2, 2, '#251938');
    rect(6, 13, 5, 7, outline);
    rect(7, 14, 3, 5, '#5c53ae');
    rect(9, 15, 2, 3, '#67d9ff');
  }
  rect(-10, 8, 2, 7, '#9679e7');
  rect(-8, 6, 2, 3, '#b9cbff');
  rect(-6, 5, 2, 2, '#b9cbff');
  rect(-11, 13, 6, 8, outline);
  rect(-10, 14, 4, 6, '#5c53ae');
  rect(-10, 15, 3, 4, '#66e4fc');
  rect(-10, 15, 2, 2, '#c8fcff');
  ctx.restore();
}
