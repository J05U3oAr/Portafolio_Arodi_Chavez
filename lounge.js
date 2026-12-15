const lounge = (() => {
  const room = document.querySelector('#room');
  const world = document.querySelector('#world');
  const interior = world.querySelector('img');
  const viewport = document.querySelector('#viewport');
  const canvas = document.querySelector('#actors');
  const ctx = canvas.getContext('2d');
  const action = document.querySelector('#approach');
  const toggle = document.querySelector('#explore');
  const hint = document.querySelector('#walk-hint');
  const stairs = { x: 1400, y: 722 };
  const landing = { x: 1330, y: 655 };
  const carpet = { x: 1000, y: 565 };
  const player = { ...carpet, facing: -1, back: true, stride: 0 };
  const counter = { x: 609, y: 472 };
  const held = new Set();
  const directions = {
    arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0]
  };
  let destination;
  let nearby = false;
  let visited = false;
  let previousTime = performance.now();
  let lastPaint = -100;
  let zoom = 1;

  // Floor boundaries in the 1774 × 887 background. Each vertical slice is
  // continuous, so a route can slide past the counter, chairs and coffee table.
  const rear = [
    [100, 541], [234, 499], [241, 460], [313, 437], [326, 482],
    [414, 514], [914, 353], [930, 307], [978, 295], [1328, 404],
    [1390, 440], [1356, 475], [1520, 550], [1635, 516]
  ];
  const front = [
    [100, 551], [205, 596], [235, 575], [405, 553], [497, 602],
    [514, 738], [849, 863], [1635, 559]
  ];

  function edgeAt(edge, x) {
    const i = edge.findIndex(point => point[0] >= x);
    if (i === 0) return edge[0][1];
    const [x1, y1] = edge[i - 1];
    const [x2, y2] = edge[i];
    return y1 + (x - x1) * (y2 - y1) / (x2 - x1);
  }

  function floorPoint(x, y) {
    x = Math.max(rear[0][0], Math.min(rear.at(-1)[0], x));
    return { x, y: Math.max(edgeAt(rear, x), Math.min(edgeAt(front, x), y)) };
  }

  function positionCamera() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) return;
    const fit = Math.min(width / canvas.width, height / canvas.height);
    zoom = Math.max(fit, Math.min(.56, height / 665, width / 715));
    const spanX = width / zoom;
    const spanY = height / zoom;
    // In portrait mode, look a little ahead towards the bartender.
    const focusX = Math.max(player.x - spanX * .29, Math.min(player.x + spanX * .29, 630));
    const left = spanX >= canvas.width ? (spanX - canvas.width) / 2
      : Math.max(spanX - canvas.width, Math.min(0, spanX / 2 - focusX));
    const top = spanY >= canvas.height ? (spanY - canvas.height) / 2
      : Math.max(spanY - canvas.height, Math.min(0, spanY * .61 - player.y));
    world.style.transform = 'translate(' + Math.round(left * zoom) + 'px, ' +
      Math.round(top * zoom) + 'px) scale(' + zoom + ')';
  }

  function walkIn() {
    Object.assign(player, stairs);
    destination = landing;
  }

  function cancelRoute() {
    if (destination === landing) Object.assign(player, landing);
    destination = null;
  }

  function move(seconds) {
    const walkingIn = destination === landing || destination === carpet;
    if (walkingIn && !animated) {
      destination = null;
      Object.assign(player, carpet);
      positionCamera();
      return true;
    }
    if (walkingIn && !interior.complete) return false;
    let dx = 0;
    let dy = 0;
    for (const key of held) {
      dx += directions[key][0];
      dy += directions[key][1];
    }
    if (destination) {
      dx = destination.x - player.x;
      dy = destination.y - player.y;
    }
    const distance = Math.hypot(dx, dy);
    if (!distance) return false;
    const speed = 340 * seconds;
    const step = destination ? Math.min(distance, speed) : speed;
    const x = player.x + dx * step / distance;
    const y = player.y + dy * step / distance;
    // Only the short climb from the stairs starts outside the playable floor.
    const next = destination === landing ? { x, y } : floorPoint(x, y);
    // Keep a steep edge beside a chair from pulling the visitor up the screen.
    if (Math.abs(next.y - player.y) > speed && !destination) return false;
    const advance = Math.hypot(next.x - player.x, next.y - player.y);
    if (advance > .01) {
      if (Math.abs(dx) > .1) player.facing = Math.sign(dx);
      player.back = dy < -.1;
      player.stride += advance / 20;
      player.x = next.x;
      player.y = next.y;
      positionCamera();
    }
    if (destination && Math.hypot(destination.x - player.x, destination.y - player.y) < 1) {
      destination = destination === landing ? carpet : null;
    }
    return advance > .01;
  }

  function proximity() {
    const inRange = Math.hypot(player.x - counter.x, (player.y - counter.y) * 1.45) < 146;
    if (inRange === nearby) return;
    nearby = inRange;
    action.classList.toggle('ready', nearby);
    hint.textContent = nearby ? 'El bartender te espera' : 'Acércate al bartender';
    if (nearby && destination !== counter) chime([659, 880]);
  }

  function paint(time, moving) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    drawBartender(animated ? time : 0);
    // Draw the torso above the diagonal edge of the counter and rest both
    // hands on top. The close-up and the room share the same model.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(425, 140);
    ctx.lineTo(670, 140);
    ctx.lineTo(670, 272);
    ctx.lineTo(425, 347);
    ctx.clip();
    ctx.drawImage(stage, 0, 0, 144, 89, 430, 141, 243, 150);
    ctx.restore();
    ctx.drawImage(stage, 29, 89, 20, 14, 479, 292, 34, 24);
    ctx.drawImage(stage, 95, 89, 20, 14, 589, 265, 34, 24);

    if (destination && destination !== landing && destination !== carpet) {
      ctx.strokeStyle = '#ffecb3';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(destination.x, destination.y, 23, 11, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }
    drawGuest(ctx, player, animated && moving);
    const lift = animated ? Math.round(Math.sin(time / 310) * 4) : 0;
    const markerX = nearby ? 551 : player.x;
    const markerY = (nearby ? 137 : player.y - 221) + lift;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#200e32';
      ctx.fillRect(markerX - 24 + 4 * i, markerY + i * 4, 48 - i * 8, 4);
    }
    ctx.fillStyle = nearby ? '#ff88aa' : '#8ffff9';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(markerX - 16 + 4 * i, markerY + 4 + i * 4, 32 - i * 8, 4);
    }
  }

  function update(time) {
    const seconds = Math.min(.05, Math.max(0, (time - previousTime) / 1000));
    previousTime = time;
    const approaching = destination === counter;
    const moving = move(seconds);
    proximity();
    // Walking near the counter by yourself never starts a conversation.
    if (approaching && !destination && nearby) {
      visitView('#hablar');
      return;
    }
    if (moving || (animated && time - lastPaint > 65)) {
      paint(time, moving);
      lastPaint = time;
    }
  }

  function resetInput() {
    held.clear();
    cancelRoute();
  }

  function display(active) {
    resetInput();
    room.hidden = !active;
    document.querySelector('main').hidden = active;
    document.body.classList.toggle('exploring', active);
    toggle.querySelector('span').textContent = active ? 'Ver barra' : visited ? 'Volver al bar' : 'Explorar bar';
    if (active) {
      if (!visited && animated) walkIn();
      visited = true;
      previousTime = performance.now();
      positionCamera();
      paint(previousTime, false);
      viewport.focus({ preventScroll: true });
    }
  }

  function switchView() {
    const entering = room.hidden;
    history.pushState(null, '', entering ? '#salon' : '#hero');
    navigate();
    if (!entering) toggle.focus({ preventScroll: true });
  }

  function approach() {
    cancelRoute();
    if (nearby) {
      visitView('#hablar');
    } else {
      destination = counter;
      viewport.focus({ preventScroll: true });
    }
  }

  function keydown(event) {
    const key = event.key.toLowerCase();
    if (Object.hasOwn(directions, key)) {
      event.preventDefault();
      cancelRoute();
      held.add(key);
    } else if (!event.repeat && key === 'escape') {
      switchView();
    } else if (!event.repeat && key === 'e') {
      approach();
    }
  }

  canvas.onclick = event => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / zoom;
    const y = (event.clientY - bounds.top) / zoom;
    if (x > 438 && x < 675 && y > 120 && y < 355) {
      approach();
    } else {
      cancelRoute();
      destination = floorPoint(x, y);
    }
  };
  toggle.onclick = switchView;
  action.onclick = approach;
  window.addEventListener('keyup', event => held.delete(event.key.toLowerCase()));
  window.addEventListener('blur', resetInput);
  new ResizeObserver(positionCamera).observe(viewport);
  return { display, keydown, update, get active() { return !room.hidden; } };
})();
