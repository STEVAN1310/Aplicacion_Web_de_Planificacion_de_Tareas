document.addEventListener('DOMContentLoaded', async () => {
  const taskManager = new TaskManager();

  // --- AUTENTICACIÓN DE USUARIOS (SUPABASE AUTH) ---
  const AUTH_BASE = 'https://gmpgxloprsabspauzipw.supabase.co/auth/v1';
  const AUTH_KEY = 'sb_publishable_aKPUTfyq9cPDeVFsSs_v8g_ilk3YqDe';

  const infoUsuarioActivo = document.querySelector('#infoUsuarioActivo');
  const btnAbrirAuth = document.querySelector('#btnAbrirAuth');
  const btnCerrarSesion = document.querySelector('#btnCerrarSesion');
  const formAuth = document.querySelector('#formAuth');
  const tituloModalAuth = document.querySelector('#tituloModalAuth');
  const btnSubmitAuth = document.querySelector('#btnSubmitAuth');
  const textoCambiarAuth = document.querySelector('#textoCambiarAuth');
  const linkCambiarAuth = document.querySelector('#linkCambiarAuth');
  const alertaAuth = document.querySelector('#alertaAuth');

  let esModoRegistro = false;

  function actualizarUIUsuario() {
    const session = JSON.parse(localStorage.getItem('supabase_session_godoftasks') || 'null');
    if (session && session.user) {
      if (infoUsuarioActivo) infoUsuarioActivo.textContent = `⚔️ ${session.user.email}`;
      if (btnAbrirAuth) btnAbrirAuth.classList.add('d-none');
      if (btnCerrarSesion) btnCerrarSesion.classList.remove('d-none');
    } else {
      if (infoUsuarioActivo) {
        infoUsuarioActivo.textContent = IS_LOCAL ? '👤 Modo Local (Spring Boot)' : '👤 Sin sesión iniciada';
      }
      if (btnAbrirAuth) btnAbrirAuth.classList.remove('d-none');
      if (btnCerrarSesion) btnCerrarSesion.classList.add('d-none');
    }
  }

  if (linkCambiarAuth) {
    linkCambiarAuth.addEventListener('click', (e) => {
      e.preventDefault();
      esModoRegistro = !esModoRegistro;
      if (alertaAuth) alertaAuth.classList.add('d-none');
      tituloModalAuth.textContent = esModoRegistro ? 'Crear Cuenta Nueva' : 'Iniciar Sesión';
      btnSubmitAuth.textContent = esModoRegistro ? 'Registrarme' : 'Entrar';
      textoCambiarAuth.textContent = esModoRegistro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?';
      linkCambiarAuth.textContent = esModoRegistro ? 'Inicia sesión aquí' : 'Regístrate aquí';
    });
  }

  if (formAuth) {
    formAuth.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.querySelector('#authEmail').value.trim();
      const password = document.querySelector('#authPassword').value;

      const endpoint = esModoRegistro
        ? `${AUTH_BASE}/signup`
        : `${AUTH_BASE}/token?grant_type=password`;

      try {
        alertaAuth.classList.add('d-none');
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'apikey': AUTH_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error_description || data.msg || 'Error de autenticación');
        }

        localStorage.setItem('supabase_session_godoftasks', JSON.stringify(data));
        actualizarUIUsuario();

        const modalEl = document.querySelector('#modalAuth');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
        formAuth.reset();

        await taskManager.load();
        taskManager.render();
        actualizarEstadisticasYLogros();
        renderizarCalendario();
      } catch (err) {
        alertaAuth.textContent = err.message;
        alertaAuth.classList.remove('d-none');
      }
    });
  }

  if (btnCerrarSesion) {
    btnCerrarSesion.addEventListener('click', () => {
      localStorage.removeItem('supabase_session_godoftasks');
      actualizarUIUsuario();
      taskManager.tasks = [];
      taskManager.render();
      actualizarEstadisticasYLogros();
      renderizarCalendario();
    });
  }

  actualizarUIUsuario();

  // --- REFERENCIAS GENERALES ---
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
  const navPapelera = document.querySelector('#navPapelera');

  const vistaMisiones = document.querySelector('#vistaMisiones');
  const vistaCalendario = document.querySelector('#vistaCalendario');
  const vistaLogros = document.querySelector('#vistaLogros');
  const vistaPapelera = document.querySelector('#vistaPapelera');

  function mostrarVista(vistaActiva, navActivo) {
    [vistaMisiones, vistaCalendario, vistaLogros, vistaPapelera].forEach(v => {
      if (v) v.classList.add('d-none');
    });
    [navMisiones, navCalendario, navLogros, navPapelera].forEach(n => {
      if (n) n.classList.remove('active', 'fw-bold');
    });

    if (vistaActiva) {
      vistaActiva.classList.remove('d-none');
      vistaActiva.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (navActivo) {
      navActivo.classList.add('active', 'fw-bold');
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

  if (navPapelera) {
    navPapelera.addEventListener('click', (e) => {
      e.preventDefault();
      mostrarVista(vistaPapelera, navPapelera);
    });
  }

  // --- CREAR NUEVA MISIÓN ---
  if (taskForm) {
    taskForm.addEventListener('submit', async (e) => {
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

      try {
        alertaError.classList.add('d-none');
        await taskManager.addTask(nombre, descripcion, fecha, xp);
        taskManager.render();
        actualizarEstadisticasYLogros();
        renderizarCalendario();

        taskForm.reset();
        const modalEl = document.querySelector('#modalNuevaMision');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
      } catch (err) {
        alertaError.textContent = 'Error al guardar la misión. Inicia sesión o verifica tu conexión.';
        alertaError.classList.remove('d-none');
        console.error(err);
      }
    });
  }

  // --- EDITAR MISIÓN ---
  const formEditarMision = document.querySelector('#formEditarMision');
  const alertaErrorEditar = document.querySelector('#alertaErrorEditar');

  if (formEditarMision) {
    formEditarMision.addEventListener('submit', async (e) => {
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

      try {
        alertaErrorEditar.classList.add('d-none');
        const tareaActual = taskManager.getTaskById(id);
        const estadoActual = tareaActual ? tareaActual.status : 'Pendiente';

        await taskManager.updateTask(id, nombre, descripcion, fecha, xp, estadoActual);
        taskManager.render();
        actualizarEstadisticasYLogros();
        renderizarCalendario();

        const modalEl = document.querySelector('#modalEditarMision');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
      } catch (err) {
        alertaErrorEditar.textContent = 'Error al actualizar la misión.';
        alertaErrorEditar.classList.remove('d-none');
        console.error(err);
      }
    });
  }

  // --- EVENTOS EN LA LISTA DE MISIONES (COMPLETAR, EDITAR, ENVIAR A PAPELERA) ---
  if (listaMisiones) {
    listaMisiones.addEventListener('click', async (e) => {
      const item = e.target.closest('.mision-item');
      if (!item) return;
      const taskId = Number(item.dataset.taskId);

      // Completar / Desmarcar
      if (e.target.classList.contains('done-checkbox')) {
        const tarea = taskManager.getTaskById(taskId);
        if (tarea) {
          const nuevoEstado = e.target.checked ? 'Completada' : 'Pendiente';
          try {
            await taskManager.updateTask(
              tarea.id, tarea.name, tarea.description, tarea.dueDate, tarea.xp || 25, nuevoEstado
            );
            taskManager.render();
            actualizarEstadisticasYLogros();
            renderizarCalendario();
          } catch (err) {
            e.target.checked = !e.target.checked;
            alert('Error al actualizar el estado.');
            console.error(err);
          }
        }
      }

      // Abrir modal de Edición
      if (e.target.classList.contains('edit-button')) {
        const tarea = taskManager.getTaskById(taskId);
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

      // Enviar misión a la papelera (Soft Delete)
      if (e.target.classList.contains('delete-button')) {
        const tarea = taskManager.getTaskById(taskId);
        if (tarea) {
          try {
            await taskManager.updateTask(
              tarea.id, tarea.name, tarea.description, tarea.dueDate, tarea.xp || 25, 'Eliminada'
            );
            taskManager.render();
            actualizarEstadisticasYLogros();
            renderizarCalendario();
          } catch (err) {
            alert('Error al mover la misión a la papelera.');
            console.error(err);
          }
        }
      }
    });
  }

  // --- EVENTOS DENTRO DE LA PAPELERA ---
  const contenedorPapelera = document.querySelector('#contenedorPapelera');
  const btnVaciarPapelera = document.querySelector('#btnVaciarPapelera');

  if (contenedorPapelera) {
    contenedorPapelera.addEventListener('click', async (e) => {
      const item = e.target.closest('.mision-item');
      if (!item) return;
      const taskId = Number(item.dataset.taskId);

      // Restaurar misión
      if (e.target.classList.contains('restore-button')) {
        const tarea = taskManager.getTaskById(taskId);
        if (tarea) {
          try {
            await taskManager.updateTask(
              tarea.id, tarea.name, tarea.description, tarea.dueDate, tarea.xp || 25, 'Pendiente'
            );
            taskManager.render();
            actualizarEstadisticasYLogros();
            renderizarCalendario();
          } catch (err) {
            alert('Error al restaurar la misión.');
            console.error(err);
          }
        }
      }

      // Borrar definitivamente
      if (e.target.classList.contains('hard-delete-button')) {
        try {
          await taskManager.deleteTask(taskId);
          taskManager.render();
          actualizarEstadisticasYLogros();
          renderizarCalendario();
        } catch (err) {
          alert('Error al eliminar definitivamente la misión.');
          console.error(err);
        }
      }
    });
  }

  if (btnVaciarPapelera) {
    btnVaciarPapelera.addEventListener('click', async () => {
      const eliminadas = taskManager.tasks.filter(t => t.status === 'Eliminada');
      if (eliminadas.length === 0) return;

      if (!confirm(`¿Vaciar la papelera? Se borrarán ${eliminadas.length} misión(es) para siempre.`)) return;

      try {
        if (IS_LOCAL) {
          const res = await fetch(`${JAVA_API_URL}/trash`, { method: 'DELETE', headers: JAVA_HEADERS });
          if (!res.ok) throw new Error('Error vaciando papelera en Spring Boot');
        } else {
          const res = await fetch(`${SUPABASE_URL}?status=eq.Eliminada`, {
            method: 'DELETE',
            headers: getSupabaseHeaders()
          });
          if (!res.ok) throw new Error('Error vaciando papelera en Supabase');
        }
        taskManager.tasks = taskManager.tasks.filter(t => t.status !== 'Eliminada');
        taskManager.render();
      } catch (err) {
        alert('Error al vaciar la papelera.');
        console.error(err);
      }
    });
  }

  // --- ESTADÍSTICAS, XP, NIVEL Y LOGROS ---
  function actualizarEstadisticasYLogros() {
    if (!taskManager || !Array.isArray(taskManager.tasks)) return;

    const activas = taskManager.tasks.filter(t => t.status !== 'Eliminada');
    const total = activas.length;
    const completadas = activas.filter(t => t.status === 'Completada').length;
    const pendientes = total - completadas;

    const xpTotal = activas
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

    const tareas = (taskManager && Array.isArray(taskManager.tasks))
      ? taskManager.tasks.filter(t => t.status !== 'Eliminada')
      : [];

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

  // --- CARGA INICIAL DE MISIONES ---
  try {
    await taskManager.load();
    taskManager.render();
    actualizarEstadisticasYLogros();
    renderizarCalendario();
  } catch (err) {
    console.error('Error cargando TaskManager:', err);
  }

  // --- MODO CONCENTRACIÓN (POMODORO) ---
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
        tocarNota(audioCtxGlobal, 440, 0, 1.5, 'sine', 0.22);
        tocarNota(audioCtxGlobal, 554.37, 0.1, 1.5, 'sine', 0.22);
        tocarNota(audioCtxGlobal, 659.25, 0.2, 1.5, 'sine', 0.22);
      }
    } catch (e) {
      console.warn('No se pudo reproducir el tono:', e);
    }
  }

  if (btnProbarTono) {
    btnProbarTono.addEventListener('click', reproducirAlertaSonora);
  }

  function formatearTiempo(totalSegundos) {
    const h = Math.floor(totalSegundos / 3600);
    const m = Math.floor((totalSegundos % 3600) / 60);
    const s = totalSegundos % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function actualizarDisplayPomodoro() {
    if (displayPomodoro) {
      displayPomodoro.textContent = formatearTiempo(segundosRestantes);
    }
  }

  function leerInputsTiempo() {
    const h = Math.max(0, Math.min(24, parseInt(inputHorasPomodoro?.value || '0', 10) || 0));
    const m = Math.max(0, Math.min(59, parseInt(inputMinutosPomodoro?.value || '0', 10) || 0));
    const total = (h * 3600) + (m * 60);
    return total > 0 ? total : 25 * 60;
  }

  function detenerPomodoro() {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
    estaCorriendo = false;
    if (btnIniciarPomodoro) btnIniciarPomodoro.textContent = '▶ Iniciar';
  }

  botonesPresetTiempo.forEach(btn => {
    btn.addEventListener('click', () => {
      detenerPomodoro();
      const h = parseInt(btn.dataset.horas, 10) || 0;
      const m = parseInt(btn.dataset.mins, 10) || 0;
      if (inputHorasPomodoro) inputHorasPomodoro.value = h;
      if (inputMinutosPomodoro) inputMinutosPomodoro.value = m;
      segundosRestantes = (h * 3600) + (m * 60);
      actualizarDisplayPomodoro();
    });
  });

  if (inputHorasPomodoro) {
    inputHorasPomodoro.addEventListener('change', () => {
      if (!estaCorriendo) {
        segundosRestantes = leerInputsTiempo();
        actualizarDisplayPomodoro();
      }
    });
  }

  if (inputMinutosPomodoro) {
    inputMinutosPomodoro.addEventListener('change', () => {
      if (!estaCorriendo) {
        segundosRestantes = leerInputsTiempo();
        actualizarDisplayPomodoro();
      }
    });
  }

  if (btnIniciarPomodoro) {
    btnIniciarPomodoro.addEventListener('click', () => {
      if (estaCorriendo) {
        detenerPomodoro();
        btnIniciarPomodoro.textContent = '▶ Reanudar';
        return;
      }

      if (segundosRestantes <= 0) {
        segundosRestantes = leerInputsTiempo();
      }

      estaCorriendo = true;
      btnIniciarPomodoro.textContent = '⏸ Pausar';
      tiempoObjetivo = Date.now() + (segundosRestantes * 1000);

      intervaloPomodoro = setInterval(() => {
        const diff = Math.max(0, Math.ceil((tiempoObjetivo - Date.now()) / 1000));
        segundosRestantes = diff;
        actualizarDisplayPomodoro();

        if (segundosRestantes <= 0) {
          detenerPomodoro();
          reproducirAlertaSonora();
          alert('⚔️ ¡Tiempo de concentración completado!');
        }
      }, 250);
    });
  }

  if (btnReiniciarPomodoro) {
    btnReiniciarPomodoro.addEventListener('click', () => {
      detenerPomodoro();
      segundosRestantes = leerInputsTiempo();
      actualizarDisplayPomodoro();
    });
  }

  actualizarDisplayPomodoro();

  // --- TEMA CLARO / OSCURO ---
  const btnTema = document.querySelector('#btnTema');
  if (localStorage.getItem('temaGodOfTasks') === 'claro') {
    document.body.classList.add('light-mode');
    if (btnTema) btnTema.textContent = '🌙 Modo Oscuro';
  }

  if (btnTema) {
    btnTema.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const esClaro = document.body.classList.contains('light-mode');
      btnTema.textContent = esClaro ? '🌙 Modo Oscuro' : '☀️ Modo Claro';
      localStorage.setItem('temaGodOfTasks', esClaro ? 'claro' : 'oscuro');
    });
  }

  // --- MÚSICA DE ENFOQUE (SPOTIFY) ---
  const selectorMusica = document.querySelector('#selectorMusica');
  const inputBuscarMusica = document.querySelector('#inputBuscarMusica');
  const btnBuscarMusica = document.querySelector('#btnBuscarMusica');
  const reproductorSpotify = document.querySelector('#reproductorSpotify');

  if (selectorMusica && reproductorSpotify) {
    selectorMusica.addEventListener('change', (e) => {
      reproductorSpotify.src = e.target.value;
    });
  }

  function cargarMusicaSpotify() {
    if (!inputBuscarMusica || !reproductorSpotify) return;
    const valor = inputBuscarMusica.value.trim();
    if (!valor) return;

    const matchSpotify = valor.match(/open\.spotify\.com\/(playlist|album|track|episode)\/([a-zA-Z0-9]+)/);
    if (matchSpotify) {
      const tipo = matchSpotify[1];
      const id = matchSpotify[2];
      reproductorSpotify.src = `https://open.spotify.com/embed/${tipo}/${id}?utm_source=generator&theme=0`;
      inputBuscarMusica.value = '';
    } else {
      window.open(`https://open.spotify.com/search/${encodeURIComponent(valor)}`, '_blank');
    }
  }

  if (btnBuscarMusica) {
    btnBuscarMusica.addEventListener('click', cargarMusicaSpotify);
  }
  if (inputBuscarMusica) {
    inputBuscarMusica.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        cargarMusicaSpotify();
      }
    });
  }
});