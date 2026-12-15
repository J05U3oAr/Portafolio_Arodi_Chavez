const mixer = (() => {
  const shelves = document.querySelector('#shelves');
  const racks = shelves.querySelectorAll('.rack');
  const panel = document.querySelector('#mix-panel');
  const title = document.querySelector('#mix-title');
  const hint = document.querySelector('#mix-hint');
  const results = document.querySelector('#mix-results');
  const clear = document.querySelector('#clear-mix');
  const projects = [...document.querySelectorAll('#projects .project-card')].map(card => ({
    card,
    name: card.querySelector('.project-name').textContent,
    stack: new Set([...card.querySelectorAll('.stack-tag')].map(tag => tag.textContent.trim()))
  }));
  const bottles = new Map();
  let selection = [];
  let matches = [];
  let pouringSince = null;

  function findProjects(names) {
    return projects.filter(project => names.every(name => project.stack.has(name)));
  }

  function makeMix(names) {
    const projects = findProjects(names);
    const garnish = projects.length === 1 ? projects[0].card.dataset.garnish : undefined;
    return { names, projects, garnish };
  }

  const specials = new Map();
  for (const page of document.querySelectorAll('#book [data-mix]')) {
    const mix = makeMix(page.dataset.mix.split(','));
    specials.set(page.querySelector('a').hash, mix);
    page.querySelector('.ingredients').textContent = mix.names.join(' + ');
    drawMix(page.querySelector('canvas').getContext('2d'), mix);
  }

  let currentMix;
  function update() {
    const [first, second] = selection;
    currentMix = makeMix(selection);
    matches = currentMix.projects;
    for (const [name, bottle] of bottles) {
      const selected = selection.includes(name);
      const compatible = first && !second && !selected && matches.some(p => p.stack.has(name));
      bottle.ariaPressed = String(selected);
      bottle.classList.toggle('compatible', Boolean(compatible));
      bottle.setAttribute('aria-label', compatible ? name + ', combina con ' + first : name);
    }
    clear.disabled = !first;
    results.hidden = !second || !matches.length;
    results.textContent = matches.length === 1 ? 'Ver proyecto →' : 'Ver proyectos →';
    if (!first) {
      title.textContent = 'Crea tu trago';
      hint.textContent = 'Elige dos botellas para descubrir un proyecto.';
    } else if (!second) {
      title.textContent = first + ' + ?';
      hint.textContent = 'Elige otra botella. Las que combinan brillan.';
    } else if (!matches.length) {
      title.textContent = 'Sin receta';
      hint.textContent = first + ' + ' + second + ' · Toca una botella para quitarla.';
    } else {
      title.textContent = matches.length === 1 ? matches[0].name : matches.length + ' proyectos';
      hint.textContent = first + ' + ' + second;
    }
  }

  function choose(name) {
    const removing = selection.includes(name);
    if (removing) selection = selection.filter(item => item !== name);
    else if (selection.length === 2) selection = [name];
    else selection.push(name);
    pouringSince = animated && !removing ? performance.now() : null;
    update();
    chime(removing ? [392] : selection.length === 2 && matches.length ? [523, 659, 784] : [523]);
    restartScene();
  }

  const ingredients = Object.keys(spirits);
  const perRack = Math.ceil(ingredients.length / racks.length);
  ingredients.forEach((name, i) => {
    const button = document.createElement('button');
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 32;
    canvas.setAttribute('aria-hidden', 'true');
    drawBottle(canvas.getContext('2d'), name, i);
    const label = document.createElement('span');
    label.textContent = name;
    button.append(canvas, label);
    button.style.setProperty('--liquid', spirits[name][1]);
    button.onclick = () => choose(name);
    racks[Math.floor(i / perRack)].append(button);
    bottles.set(name, button);
  });

  function display(active) {
    document.querySelector('main').classList.toggle('mixing', active);
    shelves.hidden = panel.hidden = !active;
    selection = [];
    pouringSince = null;
    if (active) {
      update();
      shelves.querySelector('button').focus({ preventScroll: true });
    }
  }

  function draw(time) {
    const progress = pouringSince === null || !animated ? 1 : Math.min(1, Math.max(0, time - pouringSince) / 850);
    if (progress === 1) pouringSince = null;
    drawBartender(animated ? time : 0, null, progress, currentMix);
  }

  function showProjects(mix) {
    const filtered = mix ? mix.projects : projects;
    for (const project of projects) {
      project.card.hidden = !filtered.includes(project);
      for (const tag of project.card.querySelectorAll('.stack-tag')) {
        tag.classList.toggle('ingredient', !!mix && mix.names.includes(tag.textContent.trim()));
      }
    }
    showSection('projects', mix);
  }

  results.onclick = () => showProjects(currentMix);
  document.querySelector('#all-projects').onclick = () => showProjects(null);
  document.querySelector('#exit-mix').onclick = () => backToBar();
  clear.onclick = () => {
    display(true);
    restartScene();
  };
  return {
    display, draw, specials, showProjects,
    get active() { return !shelves.hidden; },
    get pouring() { return pouringSince !== null; }
  };
})();
