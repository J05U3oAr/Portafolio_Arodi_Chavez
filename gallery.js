(() => {
  const albums = {
    calculadora: [
      ['division', 'División con decimales', 'CALC-9000 muestra 3.1428571 tras dividir 22 entre 7.', 'portrait'],
      ['error', 'División entre cero', 'La pantalla muestra ERROR en rojo tras dividir 8 entre 0.', 'portrait'],
      ['teclado', 'Teclado en Storybook', 'El teclado se muestra por separado con las funciones que reciben las pulsaciones de sus botones.'],
      ['pantalla', 'Pantalla en Storybook', 'El componente de pantalla muestra 3.14159, el valor decimal del panel de controles.']
    ],
    breakout: [
      ['duelo', 'Dos jugadores', 'Dos palas comparten el tablero de bloques de colores. El marcador está empatado a 20 puntos.'],
      ['menu', 'Menú principal', 'El menú de Breakout permite iniciar una partida, consultar las instrucciones y ver los puntajes destacados.'],
      ['controles', 'Controles del teclado', 'El primer jugador usa A y D, y el segundo usa las flechas. P pausa la partida y Q permite salir.'],
      ['individual', 'Partida individual a velocidad rápida', 'Una sola pala devuelve la pelota hacia los bloques. El jugador lleva 10 puntos.'],
      ['resultado', 'Resultado de la partida', 'La partida de dos jugadores termina 30 a 20. El juego ofrece reintentar o volver al menú.']
    ],
    nexus: [
      ['mapa', 'Mapa de viviendas', 'Vista 3D con filtros de disponibilidad, ocupación y tipo de oferta.'],
      ['calendario', 'Calendario de reservas', 'La administración consulta la ocupación del mes y las próximas reservas.'],
      ['residente', 'Panel del residente', 'Estado de cuenta, visitas y próximas reservas de la vivienda.'],
      ['historial', 'Historial del inquilino', 'Reservas de la cuenta filtradas por fecha, con su horario y estado.'],
      ['finanzas', 'Resumen financiero', 'Cobros, saldos pendientes y gráfica de ingresos diarios en quetzales.'],
      ['acceso', 'Inicio de sesión', 'Acceso para administradores, guardias, residentes e inquilinos.']
    ],
    agichat: [
      ['adaptacion', 'Película y libro', 'La ficha del libro de Philip K. Dick muestra su relación con la película Blade Runner.'],
      ['recomendacion', 'Recomendación de cine', 'Sofía muestra una ficha de Blade Runner con su año y enlaces a TMDB e IMDb.'],
      ['fuentes', 'Fuentes consultables', 'La comparación reúne referencias a TMDB, IMDb y Google Books.'],
      ['error', 'Servicio no disponible', 'El chat señala el envío fallido y muestra un mensaje ante una caída simulada del servicio.']
    ],
    mediproyecto: [
      ['calendario', 'Calendario de recordatorios', 'El calendario marca el día de una cita ficticia y la muestra en los recordatorios próximos.'],
      ['formulario', 'Programar un recordatorio', 'Formulario para indicar el nombre de una cita, la fecha y la hora.'],
      ['inicio', 'Inicio de HusL', 'Menú de la app con accesos a guías, mapa, recordatorios y emergencias.'],
      ['guias', 'Biblioteca de guías', 'Lista de guías de primeros auxilios que incluye fracturas, quemaduras y desmayos.']
    ],
    hidrogeno: [
      ['laboratorio', 'Laboratorio del cilindro', 'El cilindro con la salida abierta muestra la presión, la temperatura, el hidrógeno restante y el caudal.'],
      ['mediciones', 'Cambios de presión', 'La gráfica registra los cambios de presión al variar la temperatura y el volumen del cilindro.'],
      ['potencia', 'Potencia durante el recorrido', 'La gráfica compara la demanda del vehículo con la potencia de la celda de combustible y del banco de supercapacitores.'],
      ['metricas', 'Resultados del recorrido urbano', 'Tabla de consumo de hidrógeno y energía entregada por la celda en los 300 segundos del recorrido de ejemplo.']
    ]
  };
  const contextLabels = { calculadora: 'CALC-9000', breakout: 'En terminal', agichat: 'Demo simulada', mediproyecto: 'En emulador' };
  const viewer = document.querySelector('#gallery');
  const stage = viewer.querySelector('.gallery-stage');
  const image = stage.querySelector('img');
  const zoom = viewer.querySelector('.gallery-zoom');
  let album, index, start, albumOrientation;

  function setZoom(enabled) {
    stage.classList.toggle('zoomed', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.textContent = enabled ? 'Ajustar' : 'Ampliar';
    // Skip part of the Nexus sidebar on small screens while keeping it reachable by scrolling.
    const offset = enabled && album === 'nexus' && stage.clientWidth < 680 ? image.clientWidth * 0.18 : 0;
    stage.scrollTo(offset, 0);
  }

  function display(i) {
    const slides = albums[album];
    index = (i + slides.length) % slides.length;
    const [file, label, description, orientation = albumOrientation] = slides[index];
    viewer.dataset.orientation = orientation;
    setZoom(false);
    image.alt = description;
    image.src = 'Media/' + album + '/' + file + '.webp';
    viewer.querySelector('.gallery-label').textContent = label;
    viewer.querySelector('.gallery-position').textContent =
      (index + 1) + ' de ' + slides.length + ' · ' + (contextLabels[album] ?? 'Datos de ejemplo');
  }

  for (const cover of document.querySelectorAll('[data-gallery]')) {
    cover.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      album = cover.dataset.gallery;
      albumOrientation = cover.dataset.orientation ?? 'landscape';
      viewer.querySelector('h2').textContent = cover.closest('article').querySelector('h3').textContent;
      display(0);
      viewer.showModal();
    });
  }
  viewer.querySelector('.gallery-prev').onclick = () => display(index - 1);
  viewer.querySelector('.gallery-next').onclick = () => display(index + 1);
  viewer.querySelector('.gallery-close').onclick = () => viewer.close();
  viewer.onclick = event => {
    if (event.target === viewer) viewer.close();
  };
  document.querySelector('#details').addEventListener('close', () => viewer.close());
  viewer.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target === stage && stage.classList.contains('zoomed')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      display(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  };
  zoom.onclick = () => {
    setZoom(!stage.classList.contains('zoomed'));
    stage.focus({ preventScroll: true });
  };
  stage.ontouchstart = event => {
    start = event.touches.length === 1 && !stage.classList.contains('zoomed') ? event.touches[0] : null;
  };
  stage.ontouchend = event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
      display(index + (dx < 0 ? 1 : -1));
    }
    start = null;
  };
})();
