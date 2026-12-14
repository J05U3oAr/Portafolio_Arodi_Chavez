const dialog = document.querySelector('dialog');
const employee = document.querySelector('#employee');
const menu = [employee, ...document.querySelectorAll('nav a')];
const question = document.querySelector('#question');
const greeting = question.textContent;
const motion = document.querySelector('#motion');
const sound = document.querySelector('#sound');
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
  chime([523, 659, 784]);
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

function showSection(id) {
  prepared.add(id);
  order = null;
  question.textContent = greeting;
  const link = menu.find(item => item.hash === '#' + id);
  document.querySelector('#section-title').textContent = link === employee
    ? 'Empleado del mes' : link.lastChild.textContent.trim();
  document.querySelectorAll('section').forEach(section => {
    section.hidden = section.id !== id;
  });
  served.clearRect(0, 0, 20, 20);
  served.canvas.hidden = link === employee;
  if (!served.canvas.hidden) drawDrink(served, id, 0, 20);
  if (!dialog.open) dialog.showModal();
  document.querySelector('.content').scrollTop = 0;
  document.querySelector('#close').focus();
  chime([784, 988, 1175]);
}

function tick(time) {
  if (dialog.open) return;
  if (lounge.active) {
    lounge.update(time);
    frame = requestAnimationFrame(tick);
    return;
  }
  if (order) {
    const elapsed = time - order.started;
    const progress = Math.max(0, Math.min(1, elapsed / 1420));
    drawBartender(time, order.id, progress);
    if (elapsed >= 1650) {
      showSection(order.id);
      return;
    }
  } else if (time - lastDraw > 70 || !animated) {
    drawBartender(animated ? time : 0);
    lastDraw = time;
  }
  if (animated) frame = requestAnimationFrame(tick);
}

function restartScene() {
  cancelAnimationFrame(frame);
  tick(performance.now());
}

function setMotion(enabled) {
  animated = enabled;
  motion.ariaPressed = String(enabled);
  motion.title = enabled ? 'Pausar animaciones' : 'Activar animaciones';
  document.body.classList.toggle('paused', !enabled);
  if (!animated && order) showSection(order.id);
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

function navigate(animate = false) {
  lounge.display(location.hash === '#salon');
  const selected = menu.find(item => item.hash === location.hash);
  order = null;
  question.textContent = greeting;
  for (const item of menu) {
    if (selected === item) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  if (dialog.open) dialog.close();
  if (selected) {
    const id = selected.hash.slice(1);
    if (selected === employee || !animate || !animated || prepared.has(id)) {
      showSection(id);
    } else {
      selected.focus({ preventScroll: true });
      question.textContent = 'Preparando tu bebida…';
      chime([392, 523]);
      order = { id, started: performance.now() };
    }
  }
  restartScene();
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (order) history.replaceState(null, '', link.hash);
    else if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate(order?.id !== link.hash.slice(1));
  };
});

function backToBar() {
  history.replaceState(null, '', location.pathname + location.search + '#hero');
  navigate();
}

document.querySelector('#close').onclick = backToBar;
dialog.oncancel = event => {
  event.preventDefault();
  backToBar();
};
dialog.onclick = event => {
  if (event.target === dialog) backToBar();
};
window.onhashchange = () => navigate();
window.onkeydown = event => {
  if (dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
  if (lounge.active) return lounge.keydown(event);
  if (event.repeat) return;
  if (order && event.key === 'Escape') backToBar();
  if (/^[1-5]$/.test(event.key)) menu[Number(event.key) - 1].click();
};
setMotion(animated);
navigate();
