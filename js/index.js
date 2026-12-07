document.addEventListener('DOMContentLoaded', () => {
  // Inicialización de TaskManager
  let taskManager;
  try {
    taskManager = new TaskManager();
    if (typeof taskManager.load === 'function') taskManager.load();
    if (typeof taskManager.render === 'function') taskManager.render();
  } catch (err) {
    console.error('Error cargando TaskManager:', err);
  }

  const listaMisiones = document.querySelector('#contenedorMisiones');
  const taskForm = document.querySelector('#formNuevaMision');
  const alertaError = document.querySelector('#alertaError');

  // BLOQUEO DE FECHAS PASADAS
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  const fechaMinima = `${yyyy}-${mm}-${dd}`;

  const inputFechaNueva = document.querySelector('#fechaMision');
  const inputFechaEditar = document.querySelector('#editFechaMision');
  if (inputFechaNueva) inputFechaNueva.setAttribute('min', fechaMinima);
  if (inputFechaEditar) inputFechaEditar.setAttribute('min', fechaMinima);

  // NAVEGACIÓN ENTRE VISTAS
  const navMisiones = document.querySelector('#navMisiones');
  const navCalendario = document.querySelector('#navCalendario');
  const navLogros = document.querySelector('#navLogros');

  const vistaMisiones = document.querySelector('#vistaMisiones');
  const vistaCalendario = document.querySelector('#vistaCalendario');
  const vistaLogros = document.querySelector('#vistaLogros');

  function mostrarVista(vistaActiva, navActivo) {
    [vistaMisiones, vistaCalendario, vistaLogros].forEach(v => {
      if (v) v.classList.add('d-none');
    });
    [navMisiones, navCalendario, navLogros].forEach(n => {
      if (n) n.classList.remove('active', 'fw-bold');
    });

    if (vistaActiva) {
      vistaActiva.classList.remove('d-none');
      vistaActiva.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (navActivo) {
      navActivo.classList.add('active', 'fw-bold');
      // Actualiza el hash de la URL (#Misiones, #Calendario, #Logros) sin saltar de golpe
      const hash = navActivo.getAttribute('href');
      if (hash) history.replaceState(null, '', hash);
  }
}

  if (navMisiones) {
    navMisiones.addEventListener('click', (e) => {
      e.preventDefault();
      mostrarVista(vistaMisiones, navMisiones);
    });
  }


  if (navCalendario) {
    navCalendario.addEventListener('click', (e) => {
      e.preventDefault();
      mostrarVista(vistaCalendario, navCalendario);
      renderizarCalendario();
    });
  }

  if (navLogros) {
    navLogros.addEventListener('click', (e) => {
      e.preventDefault();
      mostrarVista(vistaLogros, navLogros);
      actualizarEstadisticasYLogros();
    });
  }

  // --- CREAR NUEVA MISIÓN ---
  if (taskForm) {
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nombre = document.querySelector('#nombreMision').value.trim();
      const descripcion = document.querySelector('#descripcionMision').value.trim();
      const fecha = document.querySelector('#fechaMision').value;
      const xp = parseInt(document.querySelector('#xpMision').value, 10) || 25;

      if (!nombre || !descripcion || !fecha) {
        alertaError.textContent = 'Por favor completa todos los campos de la misión.';
        alertaError.classList.remove('d-none');
        return;
      }

      if (fecha < fechaMinima) {
        alertaError.textContent = 'No puedes asignar una fecha anterior al día de hoy.';
        alertaError.classList.remove('d-none');
        return;
      }

      alertaError.classList.add('d-none');
      taskManager.addTask(nombre, descripcion, fecha, xp);
      taskManager.save();
      taskManager.render();
      actualizarEstadisticasYLogros();
      renderizarCalendario();

      taskForm.reset();
      const modalEl = document.querySelector('#modalNuevaMision');
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();
    });
  }

  // --- EDITAR MISIÓN ---
  const formEditarMision = document.querySelector('#formEditarMision');
  const alertaErrorEditar = document.querySelector('#alertaErrorEditar');

  if (formEditarMision) {
    formEditarMision.addEventListener('submit', (e) => {
      e.preventDefault();

      const id = Number(document.querySelector('#editIdMision').value);
      const nombre = document.querySelector('#editNombreMision').value.trim();
      const descripcion = document.querySelector('#editDescripcionMision').value.trim();
      const fecha = document.querySelector('#editFechaMision').value;
      const xp = parseInt(document.querySelector('#editXpMision').value, 10) || 25;

      if (!nombre || !descripcion || !fecha) {
        alertaErrorEditar.textContent = 'Todos los campos son obligatorios.';
        alertaErrorEditar.classList.remove('d-none');
        return;
      }

      if (fecha < fechaMinima) {
        alertaErrorEditar.textContent = 'La fecha de entrega no puede ser anterior a hoy.';
        alertaErrorEditar.classList.remove('d-none');
        return;
      }

      alertaErrorEditar.classList.add('d-none');

      const tarea = taskManager.tasks.find(t => Number(t.id) === id);
      if (tarea) {
        tarea.name = nombre;
        tarea.description = descripcion;
        tarea.dueDate = fecha;
        tarea.xp = xp;
        taskManager.save();
        taskManager.render();
        actualizarEstadisticasYLogros();
        renderizarCalendario();
      }

      const modalEl = document.querySelector('#modalEditarMision');
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();
    });
  }

  // --- EVENTOS EN LA LISTA DE MISIONES (COMPLETAR, EDITAR, ELIMINAR) ---
  if (listaMisiones) {
    listaMisiones.addEventListener('click', (e) => {
      const item = e.target.closest('.mision-item');
      if (!item) return;
      const taskId = Number(item.dataset.taskId);

      // Completar / Desmarcar
      if (e.target.classList.contains('done-checkbox')) {
        const tarea = taskManager.tasks.find(t => Number(t.id) === taskId);
        if (tarea) {
          tarea.status = e.target.checked ? 'Completada' : 'Pendiente';
          taskManager.save();
          taskManager.render();
          actualizarEstadisticasYLogros();
          renderizarCalendario();
        }
      }

      // Abrir modal de Edición
      if (e.target.classList.contains('edit-button')) {
        const tarea = taskManager.tasks.find(t => Number(t.id) === taskId);
        if (tarea) {
          document.querySelector('#editIdMision').value = tarea.id;
          document.querySelector('#editNombreMision').value = tarea.name;
          document.querySelector('#editDescripcionMision').value = tarea.description;
          document.querySelector('#editFechaMision').value = tarea.dueDate;
          document.querySelector('#editXpMision').value = tarea.xp || 25;
          if (alertaErrorEditar) alertaErrorEditar.classList.add('d-none');

          const modalEditar = new bootstrap.Modal(document.querySelector('#modalEditarMision'));
          modalEditar.show();
        }
      }

      // Eliminar misión
      if (e.target.classList.contains('delete-button')) {
        taskManager.tasks = taskManager.tasks.filter(t => Number(t.id) !== taskId);
        taskManager.save();
        taskManager.render();
        actualizarEstadisticasYLogros();
        renderizarCalendario();
      }
    });
  }

  // --- ESTADÍSTICAS, XP, NIVEL Y LOGROS ---
  function actualizarEstadisticasYLogros() {
    if (!taskManager || !Array.isArray(taskManager.tasks)) return;

    const total = taskManager.tasks.length;
    const completadas = taskManager.tasks.filter(t => t.status === 'Completada').length;
    const pendientes = total - completadas;

    const xpTotal = taskManager.tasks
      .filter(t => t.status === 'Completada')
      .reduce((acc, t) => acc + (Number(t.xp) || 25), 0);

    const nivel = Math.floor(xpTotal / 100) + 1;
    const xpNivelActual = xpTotal % 100;

    const elComp = document.querySelector('#statCompletadas');
    const elPend = document.querySelector('#statPendientes');
    const elNivel = document.querySelector('#nivelUsuario');
    const elXpAct = document.querySelector('#xpActual');
    const elXpSig = document.querySelector('#xpSiguiente');
    const elBarra = document.querySelector('#barraProgresoXP');

    if (elComp) elComp.textContent = completadas;
    if (elPend) elPend.textContent = pendientes;
    if (elNivel) elNivel.textContent = nivel;
    if (elXpAct) elXpAct.textContent = xpNivelActual;
    if (elXpSig) elXpSig.textContent = 100;
    if (elBarra) elBarra.style.width = `${xpNivelActual}%`;

    const contenedorLogros = document.querySelector('#contenedorLogros');
    if (contenedorLogros) {
      const listaLogros = [
        { icono: '⚔️', titulo: 'Primer Paso', desc: 'Completa tu primera misión', desbloqueado: completadas >= 1 },
        { icono: '🔥', titulo: 'En Racha', desc: 'Completa 3 misiones', desbloqueado: completadas >= 3 },
        { icono: '⚡', titulo: 'Cazador de XP', desc: 'Acumula 100 XP (Nivel 2)', desbloqueado: xpTotal >= 100 },
        { icono: '👑', titulo: 'Dios de las Tareas', desc: 'Completa 10 misiones', desbloqueado: completadas >= 10 }
      ];

      contenedorLogros.innerHTML = listaLogros.map(l => `
        <div class="col-md-6">
          <div class="logro-card ${l.desbloqueado ? 'desbloqueado' : ''}">
            <div class="d-flex align-items-center gap-3">
              <span class="fs-2">${l.icono}</span>
              <div>
                <h6 class="mb-1 fw-bold text-info">${l.titulo}</h6>
                <small class="text-secondary d-block">${l.desc}</small>
                <span class="badge ${l.desbloqueado ? 'bg-success' : 'bg-secondary'} mt-1">
                  ${l.desbloqueado ? 'Desbloqueado' : 'Bloqueado'}
                </span>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    }
  }

  actualizarEstadisticasYLogros();

  // --- CALENDARIO MENSUAL VISUAL ---
  const contenedorCalendario = document.querySelector('#contenedorCalendario');
  const tituloMesCalendario = document.querySelector('#tituloMesCalendario');
  const btnMesAnterior = document.querySelector('#btnMesAnterior');
  const btnMesSiguiente = document.querySelector('#btnMesSiguiente');
  const btnHoyCalendario = document.querySelector('#btnHoyCalendario');

  let fechaVistaCalendario = new Date();

  function renderizarCalendario() {
    if (!contenedorCalendario) return;

    const year = fechaVistaCalendario.getFullYear();
    const month = fechaVistaCalendario.getMonth();

    const nombresMeses = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    if (tituloMesCalendario) {
      tituloMesCalendario.textContent = `${nombresMeses[month]} ${year}`;
    }

    const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    let html = diasSemana.map(d => `<div class="calendario-dia-header">${d}</div>`).join('');

    const primerDiaSemana = (new Date(year, month, 1).getDay() + 6) % 7;
    const diasEnMes = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < primerDiaSemana; i++) {
      html += `<div class="calendario-celda celda-vacia"></div>`;
    }

    const tareas = (taskManager && Array.isArray(taskManager.tasks)) ? taskManager.tasks : [];

    for (let dia = 1; dia <= diasEnMes; dia++) {
      const fechaStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
      const esHoy = fechaStr === fechaMinima;

      const misionesDelDia = tareas.filter(t => t.dueDate === fechaStr);
      const eventosHtml = misionesDelDia.map(t => `
        <div class="evento-calendario ${t.status === 'Completada' ? 'evento-completado' : ''}" title="${t.name} (+${t.xp || 25} XP)">
          ${t.name}
        </div>
      `).join('');

      html += `
        <div class="calendario-celda ${esHoy ? 'celda-hoy' : ''}">
          <span class="numero-dia">${dia}</span>
          ${eventosHtml}
        </div>
      `;
    }

    contenedorCalendario.innerHTML = html;
  }

  if (btnMesAnterior) {
    btnMesAnterior.addEventListener('click', () => {
      fechaVistaCalendario.setMonth(fechaVistaCalendario.getMonth() - 1);
      renderizarCalendario();
    });
  }

  if (btnMesSiguiente) {
    btnMesSiguiente.addEventListener('click', () => {
      fechaVistaCalendario.setMonth(fechaVistaCalendario.getMonth() + 1);
      renderizarCalendario();
    });
  }

  if (btnHoyCalendario) {
    btnHoyCalendario.addEventListener('click', () => {
      fechaVistaCalendario = new Date();
      renderizarCalendario();
    });
  }

  // --- MODO CONCENTRACIÓN (CON HORAS, MINUTOS, TONOS, SEGUNDO PLANO Y NOTIFICACIÓN) ---
  const displayPomodoro = document.querySelector('#displayPomodoro');
  const inputHorasPomodoro = document.querySelector('#inputHorasPomodoro');
  const inputMinutosPomodoro = document.querySelector('#inputMinutosPomodoro');
  const btnIniciarPomodoro = document.querySelector('#btnIniciarPomodoro');
  const btnReiniciarPomodoro = document.querySelector('#btnReiniciarPomodoro');
  const botonesPresetTiempo = document.querySelectorAll('.btn-preset-tiempo');
  const selectorTonoPomodoro = document.querySelector('#selectorTonoPomodoro');
  const btnProbarTono = document.querySelector('#btnProbarTono');

  let segundosRestantes = 25 * 60;
  let intervaloPomodoro = null;
  let tiempoObjetivo = null;
  let estaCorriendo = false;
  let audioCtxGlobal = null;

  // Cargar tono guardado previamente
  const tonoGuardado = localStorage.getItem('tonoPomodoroGodOfTasks');
  if (tonoGuardado && selectorTonoPomodoro) {
    selectorTonoPomodoro.value = tonoGuardado;
  }

  if (selectorTonoPomodoro) {
    selectorTonoPomodoro.addEventListener('change', (e) => {
      localStorage.setItem('tonoPomodoroGodOfTasks', e.target.value);
    });
  }

  function tocarNota(audioCtx, frecuencia, inicio, duracion, tipo = 'sine', volumen = 0.25) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, audioCtx.currentTime + inicio);

    gain.gain.setValueAtTime(volumen, audioCtx.currentTime + inicio);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + inicio + duracion);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(audioCtx.currentTime + inicio);
    osc.stop(audioCtx.currentTime + inicio + duracion);
  }

  function reproducirAlertaSonora() {
    try {
      if (!audioCtxGlobal) {
        audioCtxGlobal = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtxGlobal.state === 'suspended') {
        audioCtxGlobal.resume();
      }

      const tono = selectorTonoPomodoro ? selectorTonoPomodoro.value : 'campana';

      if (tono === 'campana') {
        tocarNota(audioCtxGlobal, 880, 0, 1.2, 'sine', 0.35);
        tocarNota(audioCtxGlobal, 1318.5, 0.35, 1.4, 'sine', 0.25);
      } else if (tono === 'victoria') {
        tocarNota(audioCtxGlobal, 523.25, 0, 0.18, 'triangle', 0.35);
        tocarNota(audioCtxGlobal, 659.25, 0.16, 0.18, 'triangle', 0.35);
        tocarNota(audioCtxGlobal, 783.99, 0.32, 0.18, 'triangle', 0.35);
        tocarNota(audioCtxGlobal, 1046.5, 0.48, 0.8, 'triangle', 0.4);
      } else if (tono === 'digital') {
        tocarNota(audioCtxGlobal, 987.77, 0, 0.12, 'square', 0.2);
        tocarNota(audioCtxGlobal, 987.77, 0.18, 0.12, 'square', 0.2);
        tocarNota(audioCtxGlobal, 987.77, 0.36, 0.12, 'square', 0.2);
        tocarNota(audioCtxGlobal, 987.77, 0.54, 0.25, 'square', 0.2);
      } else if (tono === 'acorde') {
        tocarNota(audioCtxGlobal, 523.25, 0, 1.5, 'sine', 0.25);
        tocarNota(audioCtxGlobal, 659.25, 0.08, 1.5, 'sine', 0.25);
        tocarNota(audioCtxGlobal, 783.99, 0.16, 1.5, 'sine', 0.25);
      }
    } catch (e) {
      console.error('Error al reproducir sonido:', e);
    }
  }

  if (btnProbarTono) {
    btnProbarTono.addEventListener('click', () => {
      reproducirAlertaSonora();
    });
  }

  function enviarNotificacionEscritorio() {
    reproducirAlertaSonora();
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('¡Sesión de concentración terminada! 🔥', {
        body: 'Tu temporizador en GOD OF TASKS ha finalizado.'
      });
    } else {
      alert('¡Sesión de concentración terminada! 🔥');
    }
  }

  function actualizarDisplayPomodoro() {
    if (!displayPomodoro) return;
    const hrs = Math.floor(segundosRestantes / 3600);
    const mins = Math.floor((segundosRestantes % 3600) / 60);
    const secs = segundosRestantes % 60;
    const textoTiempo = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    displayPomodoro.textContent = textoTiempo;
    document.title = estaCorriendo ? `(${textoTiempo}) GOD OF TASKS` : 'GOD OF TASKS';
  }

  function establecerTiempo(horas, mins) {
    if (estaCorriendo) return;
    let h = parseInt(horas, 10);
    let m = parseInt(mins, 10);

    if (isNaN(h) || h < 0) h = 0;
    if (h > 24) h = 24;
    if (isNaN(m) || m < 0) m = 0;
    if (m > 59) m = 59;
    if (h === 0 && m === 0) m = 1;

    if (inputHorasPomodoro) inputHorasPomodoro.value = h;
    if (inputMinutosPomodoro) inputMinutosPomodoro.value = m;

    segundosRestantes = (h * 3600) + (m * 60);
    actualizarDisplayPomodoro();
  }

  botonesPresetTiempo.forEach(btn => {
    btn.addEventListener('click', () => {
      establecerTiempo(btn.dataset.horas, btn.dataset.mins);
    });
  });

  if (inputHorasPomodoro) {
    inputHorasPomodoro.addEventListener('change', () => {
      establecerTiempo(inputHorasPomodoro.value, inputMinutosPomodoro ? inputMinutosPomodoro.value : 0);
    });
  }

  if (inputMinutosPomodoro) {
    inputMinutosPomodoro.addEventListener('change', () => {
      establecerTiempo(inputHorasPomodoro ? inputHorasPomodoro.value : 0, inputMinutosPomodoro.value);
    });
  }

  if (btnIniciarPomodoro) {
    btnIniciarPomodoro.addEventListener('click', () => {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }

      if (!estaCorriendo) {
        estaCorriendo = true;
        btnIniciarPomodoro.textContent = '⏸ Pausar';
        btnIniciarPomodoro.classList.replace('btn-outline-info', 'btn-outline-warning');
        if (inputHorasPomodoro) inputHorasPomodoro.disabled = true;
        if (inputMinutosPomodoro) inputMinutosPomodoro.disabled = true;

        tiempoObjetivo = Date.now() + segundosRestantes * 1000;

        intervaloPomodoro = setInterval(() => {
         segundosRestantes = Math.max(0, Math.round((tiempoObjetivo - Date.now()) / 1000));
          actualizarDisplayPomodoro();

          if (segundosRestantes <= 0) {
            clearInterval(intervaloPomodoro);
            estaCorriendo = false;
            btnIniciarPomodoro.textContent = '▶ Iniciar';
            btnIniciarPomodoro.classList.replace('btn-outline-warning', 'btn-outline-info');
            if (inputHorasPomodoro) inputHorasPomodoro.disabled = false;
            if (inputMinutosPomodoro) inputMinutosPomodoro.disabled = false;
            enviarNotificacionEscritorio();
          }
        }, 500);
      } else {
        clearInterval(intervaloPomodoro);
        estaCorriendo = false;
        btnIniciarPomodoro.textContent = '▶ Iniciar';
        btnIniciarPomodoro.classList.replace('btn-outline-warning', 'btn-outline-info');
        if (inputHorasPomodoro) inputHorasPomodoro.disabled = false;
        if (inputMinutosPomodoro) inputMinutosPomodoro.disabled = false;
        actualizarDisplayPomodoro();
      }
    });
  }

  if (btnReiniciarPomodoro) {
    btnReiniciarPomodoro.addEventListener('click', () => {
      clearInterval(intervaloPomodoro);
      estaCorriendo = false;
      if (btnIniciarPomodoro) {
        btnIniciarPomodoro.textContent = '▶ Iniciar';
        btnIniciarPomodoro.classList.replace('btn-outline-warning', 'btn-outline-info');
      }
      if (inputHorasPomodoro) inputHorasPomodoro.disabled = false;
      if (inputMinutosPomodoro) inputMinutosPomodoro.disabled = false;
      establecerTiempo(
        inputHorasPomodoro ? inputHorasPomodoro.value : 0,
        inputMinutosPomodoro ? inputMinutosPomodoro.value : 25
      );
    });
  }

  // --- MÚSICA DE ENFOQUE (SELECTOR + BUSCADOR Y ENLACES DIRECTOS) ---
  const selectorMusica = document.querySelector('#selectorMusica');
  const reproductorSpotify = document.querySelector('#reproductorSpotify');
  const inputBuscarMusica = document.querySelector('#inputBuscarMusica');
  const btnBuscarMusica = document.querySelector('#btnBuscarMusica');

  if (selectorMusica && reproductorSpotify) {
    selectorMusica.addEventListener('change', (e) => {
      reproductorSpotify.src = e.target.value;
    });
  }

  function procesarBusquedaMusica() {
    if (!inputBuscarMusica || !reproductorSpotify) return;
    const consulta = inputBuscarMusica.value.trim();
    if (!consulta) return;

    // 1. Si el usuario pegó un enlace de Spotify (canción, playlist, álbum o artista), lo carga dentro del reproductor
    if (consulta.includes('open.spotify.com/')) {
      try {
        const url = new URL(consulta);
        const rutaLimpia = url.pathname.replace(/^\/intl-[a-z]{2}/, '');
        reproductorSpotify.src = `https://open.spotify.com/embed${rutaLimpia}?utm_source=generator&theme=0`;
        inputBuscarMusica.value = '';
        return;
      } catch (err) {
        console.warn('Enlace de Spotify no válido:', err);
      }
    }

    // 2. Si coincide con alguna opción de tu selector, la selecciona y la reproduce al instante
    if (selectorMusica) {
      const opcionCoincidente = Array.from(selectorMusica.options).find(opt =>
        opt.text.toLowerCase().includes(consulta.toLowerCase())
      );
      if (opcionCoincidente) {
        selectorMusica.value = opcionCoincidente.value;
        reproductorSpotify.src = opcionCoincidente.value;
        inputBuscarMusica.value = '';
        return;
      }
    }

    // 3. Si es cualquier otra canción o artista, abre la búsqueda directa en Spotify en otra pestaña
    window.open(`https://open.spotify.com/search/${encodeURIComponent(consulta)}`, '_blank', 'noopener');
  }

  if (btnBuscarMusica) {
    btnBuscarMusica.addEventListener('click', procesarBusquedaMusica);
  }

if (inputBuscarMusica) {
    inputBuscarMusica.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        procesarBusquedaMusica();
      }
    });
  }

  // --- MODO CLARO / MODO NOCHE ---
  const btnTema = document.querySelector('#btnTema');
  const temaGuardado = localStorage.getItem('temaGodOfTasks');

  if (temaGuardado === 'claro') {
    document.body.classList.add('light-mode');
    if (btnTema) btnTema.textContent = '🌙 Modo Noche';
  }

  if (btnTema) {
    btnTema.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const esClaro = document.body.classList.contains('light-mode');

      btnTema.textContent = esClaro ? '🌙 Modo Noche' : '☀️ Modo Claro';
      localStorage.setItem('temaGodOfTasks', esClaro ? 'claro' : 'noche');
    });
  }
});