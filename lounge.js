const lounge = (() => {
  const room = document.querySelector('#room');
  const world = document.querySelector('#world');
  const interior = world.querySelector('img');
  const viewport = document.querySelector('#viewport');
  const canvas = document.querySelector('#actors');
  const ctx = canvas.getContext('2d');
  const toggle = document.querySelector('#explore');
  const hint = document.querySelector('#walk-hint');
  const stairs = { x: 1400, y: 722 };
  const landing = { x: 1330, y: 655 };
  const carpet = { x: 1000, y: 565 };
  const player = { ...carpet, facing: -1, back: true, stride: 0 };
  const counter = {
    x: 609, y: 472, radius: 146, markerX: 551, markerY: 137,
    hash: '#hablar', hint: 'El bartender te espera', button: document.querySelector('#approach')
  };
  const stranger = document.querySelector('#stranger');
  const table = {
    x: 454, y: 554, radius: 120, markerX: 268, markerY: 401,
    hash: '#mesa', hint: 'El desconocido'
  };
  const poster = {
    x: 1246, y: 419, radius: 116, markerX: 1327, markerY: 93,
    hint: 'Empleado del mes', preview: true
  };
  const stops = [counter, table, poster];
  let introduced = false;
  let asking = false;
  function introduce() {
    introduced = true;
    room.classList.add('introduced');
    stranger.setAttribute('aria-label', 'Hablar con el desconocido');
  }
  const held = new Set();
  const directions = {
    arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
    arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0]
  };
  let destination;
  let nearby;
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
    // Pan from the counter to the sofa as the guest crosses the rug on narrow screens.
    const lookAt = 630 + Math.max(0, player.x - carpet.x) * 2.8
      - Math.max(0, 720 - player.x);
    const focusX = Math.max(player.x - spanX * .29, Math.min(player.x + spanX * .29, lookAt));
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
    asking = false;
    if (destination === landing) Object.assign(player, landing);
    destination = null;
  }

  function move(seconds) {
    const walkingIn = destination === landing || destination === carpet;
    if (destination && !animated) {
      const goal = walkingIn ? carpet : destination;
      player.facing = goal.x < player.x ? -1 : 1;
      player.back = goal.y < player.y;
      player.x = goal.x;
      player.y = goal.y;
      destination = null;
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
    const inRange = stops.find(point => (introduced || point !== table) &&
      Math.hypot(player.x - point.x, (player.y - point.y) * 1.45) < point.radius
    );
    const message = asking ? 'Pregunta por Arodi en la barra' : inRange?.hint ?? 'Explora el bar';
    if (hint.textContent !== message) hint.textContent = message;
    if (inRange === nearby) return;
    if (nearby === poster && inRange !== poster) posterDismissed = false;
    nearby = inRange;
    counter.button.classList.toggle('ready', Boolean(nearby));
    counter.button.disabled = !nearby;
    counter.button.firstChild.textContent = nearby === poster ? 'Ver cartel ' : 'Hablar ';
    counter.button.setAttribute('aria-label', nearby === poster ? 'Ampliar cartel del empleado del mes' : nearby === table ? 'Hablar con el desconocido' : 'Hablar con el bartender');
    if (nearby === poster) showPoster();
    if (nearby && destination !== nearby) chime([659, 880]);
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
    // A visitor walking behind the seat passes behind the seated figure.
    stranger.classList.toggle('in-front', player.x < 370);
    const markerX = nearby?.markerX ?? player.x;
    const markerY = (nearby?.markerY ?? player.y - 221) + lift;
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
    const approaching = destination;
    const moving = move(seconds);
    proximity();
    // The poster opens on approach. Conversations require the interaction key.
    if (approaching === poster && !destination && approaching === nearby) {
      arrive(approaching);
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
      proximity();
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

  function arrive(point) {
    if (point === poster) {
      posterDismissed = false;
      return showPoster();
    }
    const prompt = asking;
    visitView(point.hash);
    if (prompt) document.querySelector('#ask-arodi').focus({ preventScroll: true });
  }

  function approach(point) {
    cancelRoute();
    if (point === table && !introduced) {
      hint.textContent = 'Pregunta al bartender para conocer al desconocido';
      return;
    }
    if (nearby === point) return;
    destination = point;
    viewport.focus({ preventScroll: true });
  }

  const posterDialog = document.querySelector('#poster');
  let posterDismissed = false;
  function showPoster() {
    if (posterDismissed || posterDialog.open || document.querySelector('#details').open) return;
    posterDialog.showModal();
  }
  posterDialog.addEventListener('close', () => { posterDismissed = true; });
  document.querySelector('#close-poster').onclick = () => posterDialog.close();

  function keydown(event) {
    const key = event.key.toLowerCase();
    if (posterDialog.open) return;
    if (Object.hasOwn(directions, key)) {
      event.preventDefault();
      cancelRoute();
      held.add(key);
    } else if (!event.repeat && key === 'escape') {
      switchView();
    } else if (!event.repeat && key === 'e') {
      if (nearby) arrive(nearby);
    }
  }

  interior.onclick = event => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / zoom;
    const y = (event.clientY - bounds.top) / zoom;
    if (x > 438 && x < 675 && y > 120 && y < 355) {
      approach(counter);
    } else if (x > 1288 && x < 1370 && y > 180 && y < 290) {
      approach(poster);
    } else if (x > 222 && x < 423 && y > 568 && y < 683) {
      approach(table);
    } else {
      cancelRoute();
      destination = floorPoint(x, y);
    }
  };
  stranger.onclick = () => approach(table);
  document.querySelector('#employee').onclick = () => approach(poster);
  toggle.onclick = switchView;
    counter.button.onclick = () => { if (nearby) arrive(nearby); };
  window.addEventListener('keyup', event => held.delete(event.key.toLowerCase()));
  window.addEventListener('blur', resetInput);
  new ResizeObserver(positionCamera).observe(viewport);
  return {
    display, keydown, update, introduce,
    visitTable: () => approach(table),
    get introduced() { return introduced; },
    get active() { return !room.hidden; }
  };
})();
