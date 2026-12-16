const dialog = document.querySelector('#details');
const book = document.querySelector('#book');
const cover = document.querySelector('#open-book');
const pages = [...book.querySelectorAll('.spread')];
let currentPage = 0;
const employee = document.querySelector('#employee');
const menu = [employee, ...book.querySelectorAll('a')];
const question = document.querySelector('#question');
const greeting = question.textContent;
const talk = document.querySelector('#talk');
const welcome = document.querySelector('#welcome');
const replies = document.querySelector('#replies');
const seeMenu = document.querySelector('#see-menu');
const makeCocktail = document.querySelector('#make-cocktail');
const motion = document.querySelector('#motion');
const sound = document.querySelector('#sound');
const voice = document.querySelector('#bartender-voice');
const lines = [...document.querySelectorAll('#line [data-start]')];
let currentLine = lines.at(-1);
let captionFrame;
const fullscreen = document.querySelector('#fullscreen');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const served = document.querySelector('#served').getContext('2d');
const prepared = new Set();
const preferenceKey = 'portfolio-reduced-motion';
let manuallyPaused = false;
try {
  manuallyPaused = localStorage.getItem(preferenceKey) === 'true';
} catch {
  // Some browsers block storage for locally opened files.
}
let animated = !reducedMotion.matches && !manuallyPaused;
let order = null;
let frame;
let lastDraw = -100;
let audio;
let lookTarget = 0;
let gaze = 0;

function showLine(line) {
  if (currentLine === line) return;
  currentLine.classList.remove('current');
  currentLine = line;
  currentLine.classList.add('current');
}

function stopGreeting() {
  cancelAnimationFrame(captionFrame);
  voice.pause();
  voice.currentTime = 0;
  showLine(lines.at(-1));
}

function playGreeting() {
  stopGreeting();
  const start = performance.now();
  let silent = sound.ariaPressed !== 'true';
  if (!silent) voice.play().catch(() => { silent = true; });

  function syncLine() {
    // Follow playback through buffering and use the same cues for silent visits.
    const seconds = silent ? (performance.now() - start) / 1000 : voice.currentTime;
    const line = lines.findLast(item => seconds >= Number(item.dataset.start));
    if (line === lines.at(-1) || (!silent && voice.ended)) {
      showLine(lines.at(-1));
      return;
    }
    showLine(line);
    captionFrame = requestAnimationFrame(syncLine);
  }
  syncLine();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopGreeting();
});
window.addEventListener('pagehide', stopGreeting);

function chime(notes) {
  if (sound.ariaPressed !== 'true') return;
  notes.forEach((frequency, i) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime + i * .085;
    tone.type = 'triangle';
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(.0001, start);
    volume.gain.exponentialRampToValueAtTime(.09, start + .008);
    volume.gain.exponentialRampToValueAtTime(.0001, start + .26);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + .28);
  });
}

sound.onclick = () => {
  audio ??= new AudioContext();
  audio.resume();
  const active = sound.ariaPressed !== 'true';
  sound.ariaPressed = String(active);
  sound.title = active ? 'Silenciar sonido' : 'Activar sonido';
  if (!active) stopGreeting();
  else if (!welcome.hidden) playGreeting();
  else chime([523, 659, 784]);
};

fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    fullscreen.hidden = true;
  }
};
document.onfullscreenchange = () => {
  fullscreen.ariaPressed = String(!!document.fullscreenElement);
  fullscreen.title = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
};

function showSection(id, mix = null) {
  prepared.add(id);
  order = null;
  question.textContent = greeting;
  const link = menu.find(item => item.hash === '#' + id);
  document.querySelector('#section-title').textContent = mix ? mix.names.join(' + ') : link === employee
    ? 'Empleado del mes' : link.closest('.recipe').querySelector('h2').textContent;
  document.querySelectorAll('section').forEach(section => {
    section.hidden = section.id !== id;
  });
  served.clearRect(0, 0, 20, 20);
  served.canvas.hidden = link === employee;
  if (mix) drawMix(served, mix);
  else if (!served.canvas.hidden) drawDrink(served, id, 0, 20);
  const close = document.querySelector('#close');
  const destination = lounge.active ? 'Volver al salón' : mixer.active ? 'Volver a la mezcla' : 'Volver a la barra';
  close.setAttribute('aria-label', destination);
  close.title = destination + ' (Esc)';
  if (!dialog.open) dialog.showModal();
  document.querySelector('.content').scrollTop = 0;
  close.focus();
  chime([784, 988, 1175]);
}

function serve({ id, mix }) {
  if (mix) mixer.showProjects(mix);
  else showSection(id);
}

function tick(time) {
  if (dialog.open || book.open) return;
  if (lounge.active) {
    lounge.update(time);
    // Arriving at the counter can switch views and start a new frame loop.
    if (lounge.active) frame = requestAnimationFrame(tick);
    return;
  }
  if (order) {
    const elapsed = time - order.started;
    const duration = order.mix ? 1700 : 1420;
    const progress = Math.max(0, Math.min(1, elapsed / duration));
    drawBartender(time, order.id, progress, order.mix);
    if (elapsed >= duration + 230) {
      serve(order);
      return;
    }
  } else if (mixer.pouring || time - lastDraw > 70 || !animated) {
    if (mixer.active) mixer.draw(time);
    else {
      // Two small steps keep the eye movement aligned with the pixel art.
      gaze = animated ? gaze + Math.sign(lookTarget - gaze) * .5 : 0;
      drawBartender(animated ? time : 0, null, 0, null, gaze);
    }
    lastDraw = time;
  }
  if (animated) frame = requestAnimationFrame(tick);
}

function restartScene() {
  cancelAnimationFrame(frame);
  lastDraw = -100;
  tick(performance.now());
}

function setMotion(enabled) {
  animated = enabled;
  motion.ariaPressed = String(enabled);
  motion.title = enabled ? 'Pausar animaciones' : 'Activar animaciones';
  document.body.classList.toggle('paused', !enabled);
  if (!animated && order) serve(order);
  restartScene();
}

motion.onclick = () => {
  manuallyPaused = animated;
  setMotion(!animated);
  try {
    localStorage.setItem(preferenceKey, String(manuallyPaused));
  } catch {
    // The control still works for this visit.
  }
};
reducedMotion.onchange = event => setMotion(!event.matches && !manuallyPaused);

function turnPage(direction) {
  pages[currentPage].hidden = true;
  currentPage = (currentPage + direction + pages.length) % pages.length;
  const page = pages[currentPage];
  page.hidden = false;
  page.classList.toggle('backwards', direction < 0);
  document.querySelector('#page-count').textContent = 'Página ' + (currentPage + 1) + ' de ' + pages.length;
  if (direction) chime([392, 494]);
}

function openBook() {
  stopGreeting();
  if (order || mixer.active) backToBar();
  turnPage(0);
  book.showModal();
  pages[currentPage].querySelector('a').focus({ preventScroll: true });
  chime([392, 523]);
}

cover.onclick = seeMenu.onclick = openBook;
for (const [choice, direction] of [[seeMenu, -1], [makeCocktail, 1]]) {
  choice.onpointerenter = choice.onfocus = () => { lookTarget = direction; };
  choice.onpointerleave = choice.onblur = () => { lookTarget = 0; };
}

replies.onkeydown = event => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  (event.target === seeMenu ? makeCocktail : seeMenu).focus();
};

function displayConversation(active) {
  welcome.hidden = replies.hidden = !active;
  document.querySelector('.menu').hidden = active;
  if (active) seeMenu.focus({ preventScroll: true });
  else stopGreeting();
  // Face the guest until they point to a reply or change the focus.
  lookTarget = gaze = 0;
}

function endConversation() {
  stopGreeting();
  if (history.state?.fromLounge) {
    history.back();
    return;
  }
  backToBar();
  talk.focus({ preventScroll: true });
}

document.querySelector('#end-talk').onclick = endConversation;

document.querySelector('#prev').onclick = () => turnPage(-1);
document.querySelector('#next').onclick = () => turnPage(1);
document.querySelector('#close-book').onclick = () => book.close();
book.onclose = restartScene;
book.onclick = event => {
  if (event.target === book) book.close();
};
book.onkeydown = event => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  const onOrder = event.target.matches('a');
  turnPage(event.key === 'ArrowRight' ? 1 : -1);
  if (onOrder) pages[currentPage].querySelector('a').focus({ preventScroll: true });
};

let swipeStart;
book.ontouchstart = event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null;
};
book.ontouchend = event => {
  if (!swipeStart) return;
  const dx = event.changedTouches[0].clientX - swipeStart.clientX;
  const dy = event.changedTouches[0].clientY - swipeStart.clientY;
  swipeStart = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) turnPage(dx < 0 ? 1 : -1);
};

function navigate(animate = false) {
  if (book.open) book.close();
  if (dialog.open) dialog.close();
  const inspecting = location.hash === employee.hash && history.state?.fromLounge;
  lounge.display(!location.hash || location.hash === '#salon' || inspecting);
  mixer.display(location.hash === '#projects');
  const selected = menu.find(item => item.hash === location.hash);
  const talking = location.hash === talk.hash;
  talk.hidden = talking || !!selected || lounge.active;
  displayConversation(talking);
  order = null;
  question.textContent = greeting;
  for (const item of menu) {
    if (selected === item) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  if (selected && !mixer.active) {
    const id = selected.hash.slice(1);
    const request = { id, mix: mixer.specials.get(selected.hash) };
    if (selected === employee || !animate || !animated || prepared.has(id)) {
      serve(request);
    } else {
      cover.focus({ preventScroll: true });
      question.textContent = 'Preparando tu bebida…';
      chime([392, 523]);
      order = { ...request, started: performance.now() };
    }
  }
  restartScene();
}

function visitView(hash) {
  const state = lounge.active && (hash === talk.hash || hash === employee.hash) ? { fromLounge: true } : null;
  if (order) history.replaceState(state, '', hash);
  else if (location.hash !== hash) history.pushState(state, '', hash);
  navigate(order?.id !== hash.slice(1));
  // Only a deliberate interaction starts the greeting. History restores the choices silently.
  if (hash === talk.hash) playGreeting();
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link === employee && lounge.active) return lounge.inspect();
    visitView(link.hash);
  };
});

function backToBar() {
  const fromMixer = mixer.active;
  history.replaceState(null, '', location.pathname + location.search + '#hero');
  navigate();
  if (fromMixer) cover.focus({ preventScroll: true });
}

function closeSection() {
  if (lounge.active) return history.back();
  if (!mixer.active) return backToBar();
  dialog.close();
  restartScene();
}

document.querySelector('#close').onclick = closeSection;
dialog.oncancel = event => {
  event.preventDefault();
  closeSection();
};
dialog.onclick = event => {
  if (event.target === dialog) closeSection();
};
window.onhashchange = () => navigate();
window.onkeydown = event => {
  if (dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
  if (lounge.active) return lounge.keydown(event);
  if (event.repeat) return;
  if (book.open) return;
  if (event.key === 'Escape' && !welcome.hidden) return endConversation();
  if (event.key.toLowerCase() === 'e' && !talk.hidden) talk.click();
  if (event.key.toLowerCase() === 'm') cover.click();
  if ((order || mixer.active) && event.key === 'Escape') backToBar();
  menu.find(item => item.getAttribute('aria-keyshortcuts') === event.key)?.click();
};
// A reload on the old landing URL should start at the entrance too.
if (location.hash === '#hero') history.replaceState(null, '', '#salon');
setMotion(animated);
navigate();
