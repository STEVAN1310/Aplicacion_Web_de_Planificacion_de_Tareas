const taskManager = new TaskManager();

function validFormFieldInput(data) {
  if (!data.name || !data.description || !data.date || !data.xp || !data.status) {
    return false;
  }


  const hoy = new Date();
  const fechaHoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

  if (data.date < fechaHoyStr) {
    return false;
  }

  return true;
}

function actualizarProgreso() {
  const totalMisiones = taskManager.tasks.length;
  const misionesCompletadas = taskManager.tasks.filter(task => task.status === 'Completada');
  const completadas = misionesCompletadas.length;

  const xpGanados = misionesCompletadas.reduce((total, task) => total + (Number(task.xp) || 25), 0);

  const contadorCompletadas = document.querySelector('#contadorCompletadas');
  if (contadorCompletadas) {
    contadorCompletadas.textContent = `Misiones completadas: ${completadas} de ${totalMisiones} | XP Total: ${xpGanados} XP`;
  }

  const xpPorNivel = 200;
  const nivelActual = Math.floor(xpGanados / xpPorNivel) + 1;
  const xpEnNivelActual = xpGanados % xpPorNivel;
  const porcentajeNivel = Math.round((xpEnNivelActual / xpPorNivel) * 100);

  const barraProgreso = document.querySelector('#barraProgreso');
  if (barraProgreso) {
    barraProgreso.value = porcentajeNivel;
  }

  const rangos = [
    'Guerrero Novato',
    'Explorador Constante',
    'Comandante Élite',
    'Maestro de la Disciplina',
    'Dios de las Tareas'
  ];
  const nombreRango = rangos[Math.min(nivelActual - 1, rangos.length - 1)];

  const nivelTexto = document.querySelector('#nivelTexto');
  if (nivelTexto) {
    nivelTexto.textContent = `Nivel ${nivelActual} - ${nombreRango} (${xpEnNivelActual}/${xpPorNivel} XP - ${porcentajeNivel}%)`;
  }
}

function actualizarRacha() {
  const hoy = new Date().toDateString();
  const ultimaFecha = localStorage.getItem('ultimaFechaRacha');
  let racha = Number(localStorage.getItem('rachaDias')) || 0;

  const hayCompletadas = taskManager.tasks.some(t => t.status === 'Completada');

  if (hayCompletadas && ultimaFecha !== hoy) {
    const ayer = new Date(Date.now() - 86400000).toDateString();
    racha = (ultimaFecha === ayer) ? racha + 1 : 1;
    localStorage.setItem('rachaDias', racha);
    localStorage.setItem('ultimaFechaRacha', hoy);
  }

  const rachaTexto = document.querySelector('#rachaTexto');
  if (rachaTexto) {
    rachaTexto.textContent = `🔥 ${racha} ${racha === 1 ? 'día seguido' : 'días seguidos'}`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Fijar fecha mínima al día de hoy
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  const fechaMinima = `${anio}-${mes}-${dia}`;

  const dateInput = document.querySelector('#newTaskDateInput');
  if (dateInput) {
    dateInput.min = fechaMinima;
  }

  // Cargar datos iniciales
  taskManager.load();
  taskManager.render();
  actualizarProgreso();
  actualizarRacha();

  // --- REFERENCIAS DE VISTAS Y NAVEGACIÓN ---
  const vistaDashboard = document.querySelector('#vistaDashboard');
  const vistaCalendario = document.querySelector('#vistaCalendario');
  const vistaLogros = document.querySelector('#vistaLogros');
  const navLinks = document.querySelectorAll('.sidebar-panel .nav-link');

  // --- LÓGICA DEL CALENDARIO ---
  const contenedorCalendario = document.querySelector('#contenedorCalendario');
  const filtroFechaCalendario = document.querySelector('#filtroFechaCalendario');
  const btnFiltroHoy = document.querySelector('#btnFiltroHoy');
  const btnFiltroTodas = document.querySelector('#btnFiltroTodas');

  function renderizarCalendario(fechaFiltro = '') {
    if (!contenedorCalendario) return;

    let misionesFiltradas = [...taskManager.tasks];
    if (fechaFiltro) {
      misionesFiltradas = misionesFiltradas.filter(t => t.dueDate === fechaFiltro);
    }

    misionesFiltradas.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    if (misionesFiltradas.length === 0) {
      contenedorCalendario.innerHTML = `
        <p class="text-secondary text-center my-4">No hay misiones programadas para esta fecha.</p>
      `;
      return;
    }

    contenedorCalendario.innerHTML = misionesFiltradas.map(task => {
      const completada = task.status === 'Completada';
      return `
        <div class="mision-item d-flex justify-content-between align-items-center ${completada ? 'mision-completada' : ''}">
          <div>
            <span class="badge bg-info text-dark me-2">📅 ${task.dueDate}</span>
            <span class="nombre-mision fw-bold">${task.name}</span>
            <p class="mb-0 small text-secondary mt-1">${task.description}</p>
          </div>
          <div class="text-end">
            <span class="text-info fw-bold d-block">+${task.xp || 25} XP</span>
            <span class="badge ${completada ? 'bg-success' : 'bg-secondary'}">${task.status}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- LÓGICA DE LOGROS Y MEDALLAS ---
  const contenedorLogros = document.querySelector('#contenedorLogros');
  const contadorLogros = document.querySelector('#contadorLogros');

  function renderizarLogros() {
    if (!contenedorLogros) return;

    const completadas = taskManager.tasks.filter(t => t.status === 'Completada');
    const totalCompletadas = completadas.length;
    const xpTotal = completadas.reduce((acc, t) => acc + (Number(t.xp) || 25), 0);
    const rachaActual = Number(localStorage.getItem('rachaDias')) || 0;
    const nivelActual = Math.floor(xpTotal / 200) + 1;

    const listaLogros = [
      {
        icono: '⚔️',
        titulo: 'Primera Conquista',
        descripcion: 'Completa tu primera misión.',
        desbloqueado: totalCompletadas >= 1
      },
      {
        icono: '🛡️',
        titulo: 'Guerrero Constante',
        descripcion: 'Completa 5 misiones en total.',
        desbloqueado: totalCompletadas >= 5
      },
      {
        icono: '🔥',
        titulo: 'En Llamas',
        descripcion: 'Mantén una racha de 3 días seguidos.',
        desbloqueado: rachaActual >= 3
      },
      {
        icono: '⚡',
        titulo: 'Ascenso de Rango',
        descripcion: 'Alcanza el Nivel 2 (200 XP).',
        desbloqueado: nivelActual >= 2
      },
      {
        icono: '👑',
        titulo: 'God of Tasks',
        descripcion: 'Acumula 500 XP completando misiones.',
        desbloqueado: xpTotal >= 500
      }
    ];

    const desbloqueadosCount = listaLogros.filter(l => l.desbloqueado).length;
    if (contadorLogros) {
      contadorLogros.textContent = `${desbloqueadosCount} / ${listaLogros.length} Desbloqueados`;
    }

    contenedorLogros.innerHTML = listaLogros.map(logro => `
      <div class="col-md-6">
        <div class="logro-card ${logro.desbloqueado ? 'logro-desbloqueado' : 'logro-bloqueado'}">
          <div class="d-flex align-items-center gap-3">
            <span class="fs-1">${logro.icono}</span>
            <div>
              <h5 class="mb-1 fw-bold ${logro.desbloqueado ? 'text-info' : 'text-secondary'}">
                ${logro.titulo}
              </h5>
              <p class="mb-1 small text-secondary">${logro.descripcion}</p>
              <span class="badge ${logro.desbloqueado ? 'bg-success' : 'bg-secondary'}">
                ${logro.desbloqueado ? 'Desbloqueado' : 'Bloqueado'}
              </span>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }

  // --- CAMBIO DE PESTAÑAS EN EL MENÚ LATERAL ---
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const destino = link.getAttribute('href');

      if (destino === '#Calendario') {
        e.preventDefault();
        vistaDashboard.classList.add('d-none');
        vistaLogros.classList.add('d-none');
        vistaCalendario.classList.remove('d-none');
        renderizarCalendario();
      } else if (destino === '#Logros') {
        e.preventDefault();
        vistaDashboard.classList.add('d-none');
        vistaCalendario.classList.add('d-none');
        vistaLogros.classList.remove('d-none');
        renderizarLogros();
      } else if (destino === '#Inicio' || destino === '#Misiones') {
        vistaCalendario.classList.add('d-none');
        vistaLogros.classList.add('d-none');
        vistaDashboard.classList.remove('d-none');
      }
    });
  });

  if (filtroFechaCalendario) {
    filtroFechaCalendario.addEventListener('change', (e) => {
      renderizarCalendario(e.target.value);
    });
  }

  if (btnFiltroHoy) {
    btnFiltroHoy.addEventListener('click', () => {
      filtroFechaCalendario.value = fechaMinima;
      renderizarCalendario(fechaMinima);
    });
  }

  if (btnFiltroTodas) {
    btnFiltroTodas.addEventListener('click', () => {
      filtroFechaCalendario.value = '';
      renderizarCalendario('');
    });
  }

  // --- FORMULARIO MODAL (CREAR Y EDITAR MISIÓN) ---
  let editingTaskId = null;
  const taskForm = document.querySelector('#taskForm');
  const alertError = document.querySelector('#alertError');
  const contenedorMisiones = document.querySelector('#contenedorMisiones');
  const modalElement = document.querySelector('#modalNuevaMision');
  const modalTitle = modalElement.querySelector('.modal-title');
  const btnNuevaMision = document.querySelector('#btnNuevaMision');

  btnNuevaMision.addEventListener('click', () => {
    editingTaskId = null;
    modalTitle.textContent = 'Nueva Misión';
    alertError.classList.add('d-none');
    taskForm.reset();
  });

  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = document.querySelector('#newTaskNameInput').value.trim();
    const description = document.querySelector('#newTaskDescriptionInput').value.trim();
    const date = document.querySelector('#newTaskDateInput').value;
    const xp = document.querySelector('#newTaskXpInput').value;
    const status = document.querySelector('#newTaskStatusInput').value;

    const formData = { name, description, date, xp, status };

    if (!validFormFieldInput(formData)) {
      alertError.classList.remove('d-none');
    } else {
      alertError.classList.add('d-none');

      if (editingTaskId !== null) {
        taskManager.updateTask(editingTaskId, name, description, date, xp, status);
      } else {
        taskManager.addTask(name, description, date, xp, status);
      }

      taskManager.save();
      taskManager.render();
      actualizarProgreso();
      actualizarRacha();
      renderizarCalendario(filtroFechaCalendario ? filtroFechaCalendario.value : '');
      renderizarLogros();

      editingTaskId = null;
      taskForm.reset();

      const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);
      modalInstance.hide();
    }
  });

  // --- COMPLETAR, EDITAR O ELIMINAR MISIÓN ---
  contenedorMisiones.addEventListener('click', (event) => {
    const parentTask = event.target.closest('.mision-item');
    if (!parentTask) return;
    const taskId = Number(parentTask.dataset.taskId);

    if (event.target.classList.contains('done-checkbox')) {
      const task = taskManager.getTaskById(taskId);
      if (task) {
        task.status = event.target.checked ? 'Completada' : 'Pendiente';
        taskManager.save();
        taskManager.render();
        actualizarProgreso();
        actualizarRacha();
        renderizarLogros();
      }
    }

    if (event.target.classList.contains('edit-button')) {
      const task = taskManager.getTaskById(taskId);
      if (task) {
        editingTaskId = taskId;
        modalTitle.textContent = 'Editar Misión';
        alertError.classList.add('d-none');

        document.querySelector('#newTaskNameInput').value = task.name;
        document.querySelector('#newTaskDescriptionInput').value = task.description;
        document.querySelector('#newTaskDateInput').value = task.dueDate;
        document.querySelector('#newTaskXpInput').value = String(task.xp || 25);
        document.querySelector('#newTaskStatusInput').value = task.status;

        const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);
        modalInstance.show();
      }
    }

    if (event.target.classList.contains('delete-button')) {
      taskManager.deleteTask(taskId);
      taskManager.save();
      taskManager.render();
      actualizarProgreso();
      renderizarLogros();
    }
  });

  // --- MODO CONCENTRACIÓN (POMODORO 25 MIN) ---
  let tiempoRestante = 25 * 60;
  let intervaloPomodoro = null;
  const pomodoroDisplay = document.querySelector('#pomodoroDisplay');
  const btnPomodoro = document.querySelector('#btnPomodoro');
  const btnResetPomodoro = document.querySelector('#btnResetPomodoro');

  function actualizarReloj() {
    const minutos = Math.floor(tiempoRestante / 60).toString().padStart(2, '0');
    const segundos = (tiempoRestante % 60).toString().padStart(2, '0');
    pomodoroDisplay.textContent = `${minutos}:${segundos}`;
  }

  btnPomodoro.addEventListener('click', () => {
    if (intervaloPomodoro) {
      clearInterval(intervaloPomodoro);
      intervaloPomodoro = null;
      btnPomodoro.textContent = 'Iniciar';
    } else {
      btnPomodoro.textContent = 'Pausar';
      intervaloPomodoro = setInterval(() => {
        if (tiempoRestante > 0) {
          tiempoRestante--;
          actualizarReloj();
        } else {
          clearInterval(intervaloPomodoro);
          intervaloPomodoro = null;
          btnPomodoro.textContent = 'Iniciar';
          alert('¡Tiempo de concentración terminado! Excelente disciplina.');
        }
      }, 1000);
    }
  });

  btnResetPomodoro.addEventListener('click', () => {
    clearInterval(intervaloPomodoro);
    intervaloPomodoro = null;
    tiempoRestante = 25 * 60;
    btnPomodoro.textContent = 'Iniciar';
    actualizarReloj();
  });
  
  // --- SELECTOR DE MÚSICA (SPOTIFY) ---
  const selectorPlaylist = document.querySelector('#selectorPlaylist');
  const spotifyPlayer = document.querySelector('#spotifyPlayer');

  if (selectorPlaylist && spotifyPlayer) {
    selectorPlaylist.addEventListener('change', (e) => {
      spotifyPlayer.src = e.target.value;
    });
  }
});