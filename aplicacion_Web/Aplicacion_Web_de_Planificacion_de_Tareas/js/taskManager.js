const IS_LOCAL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const JAVA_API_URL = 'http://localhost:8080/api/tasks';
const SUPABASE_BASE = 'https://gmpgxloprsabspauzipw.supabase.co';
const SUPABASE_URL = `${SUPABASE_BASE}/rest/v1/tasks`;
const SUPABASE_KEY = 'sb_publishable_aKPUTfyq9cPDeVFsSs_v8g_ilk3YqDe';

function getSupabaseHeaders() {
  const session = JSON.parse(localStorage.getItem('supabase_session_godoftasks') || 'null');
  const token = session && session.access_token ? session.access_token : SUPABASE_KEY;

  return {
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  };
}

const JAVA_HEADERS = {
  'Content-Type': 'application/json'
};

const createTaskHtml = (id, name, description, dueDate, xp, status) => {
  const isCompleted = status === 'Completada';
  const badgeClass = isCompleted ? 'bg-success' : 'bg-info text-dark';
  const completedClass = isCompleted ? 'mision-completada' : '';

  return `
    <div class="mision-item ${completedClass}" data-task-id="${id}">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <div>
          <input type="checkbox" class="done-checkbox form-check-input me-2" ${isCompleted ? 'checked' : ''}>
          <span class="nombre-mision fw-bold">${name}</span>
          <span class="badge ${badgeClass} ms-2">${status}</span>
        </div>
        <div class="d-flex align-items-center gap-2">
          <span class="text-info fw-bold me-2">+${xp} XP</span>
          <button class="edit-button btn btn-sm btn-outline-info">Editar</button>
          <button class="delete-button btn btn-sm btn-outline-danger">Eliminar</button>
        </div>
      </div>
      <p class="mb-1">${description || ''}</p>
      <small class="text-secondary">Fecha de entrega: ${dueDate}</small>
    </div>
  `;
};

class TaskManager {
  constructor() {
    this.tasks = [];
  }

  async load() {
    if (IS_LOCAL) {
      const response = await fetch(JAVA_API_URL, { headers: JAVA_HEADERS });
      if (!response.ok) throw new Error('Error cargando misiones desde Spring Boot');
      const data = await response.json();
      this.tasks = data.map(t => ({
        id: t.id, name: t.name, description: t.description,
        dueDate: t.dueDate, xp: t.xp || 25, status: t.status
      }));
    } else {
      const response = await fetch(`${SUPABASE_URL}?select=*&order=id.asc`, { headers: getSupabaseHeaders() });
      if (!response.ok) throw new Error('Error cargando misiones desde Supabase');
      const data = await response.json();
      this.tasks = data.map(t => ({
        id: t.id, name: t.name, description: t.description,
        dueDate: t.due_date, xp: t.xp || 25, status: t.status
      }));
    }
  }

  async addTask(name, description, dueDate, xp, status = 'Pendiente') {
    if (IS_LOCAL) {
      const response = await fetch(JAVA_API_URL, {
        method: 'POST',
        headers: JAVA_HEADERS,
        body: JSON.stringify({ name, description, dueDate, xp: Number(xp) || 25, status })
      });
      if (!response.ok) throw new Error('Error creando misión en Spring Boot');
      const created = await response.json();
      this.tasks.push({
        id: created.id, name: created.name, description: created.description,
        dueDate: created.dueDate, xp: created.xp || 25, status: created.status
      });
    } else {
      const response = await fetch(SUPABASE_URL, {
        method: 'POST',
        headers: getSupabaseHeaders(),
        body: JSON.stringify({ name, description, due_date: dueDate, xp: Number(xp) || 25, status })
      });
      if (!response.ok) throw new Error('Error creando misión en Supabase');
      const [created] = await response.json();
      this.tasks.push({
        id: created.id, name: created.name, description: created.description,
        dueDate: created.due_date, xp: created.xp || 25, status: created.status
      });
    }
  }

  async updateTask(taskId, name, description, dueDate, xp, status) {
    if (IS_LOCAL) {
      const response = await fetch(`${JAVA_API_URL}/${taskId}`, {
        method: 'PUT',
        headers: JAVA_HEADERS,
        body: JSON.stringify({ name, description, dueDate, xp: Number(xp) || 25, status })
      });
      if (!response.ok) throw new Error('Error actualizando misión en Spring Boot');
      const updated = await response.json();
      const index = this.tasks.findIndex(t => Number(t.id) === Number(taskId));
      if (index !== -1 && updated) {
        this.tasks[index] = {
          id: updated.id, name: updated.name, description: updated.description,
          dueDate: updated.dueDate, xp: updated.xp || 25, status: updated.status
        };
      }
    } else {
      const response = await fetch(`${SUPABASE_URL}?id=eq.${taskId}`, {
        method: 'PATCH',
        headers: getSupabaseHeaders(),
        body: JSON.stringify({ name, description, due_date: dueDate, xp: Number(xp) || 25, status })
      });
      if (!response.ok) throw new Error('Error actualizando misión en Supabase');
      const [updated] = await response.json();
      const index = this.tasks.findIndex(t => Number(t.id) === Number(taskId));
      if (index !== -1 && updated) {
        this.tasks[index] = {
          id: updated.id, name: updated.name, description: updated.description,
          dueDate: updated.due_date, xp: updated.xp || 25, status: updated.status
        };
      }
    }
  }

  async deleteTask(taskId) {
    if (IS_LOCAL) {
      const response = await fetch(`${JAVA_API_URL}/${taskId}`, {
        method: 'DELETE',
        headers: JAVA_HEADERS
      });
      if (!response.ok) throw new Error('Error eliminando misión en Spring Boot');
    } else {
      const response = await fetch(`${SUPABASE_URL}?id=eq.${taskId}`, {
        method: 'DELETE',
        headers: getSupabaseHeaders()
      });
      if (!response.ok) throw new Error('Error eliminando misión en Supabase');
    }
    this.tasks = this.tasks.filter(t => Number(t.id) !== Number(taskId));
  }

  getTaskById(taskId) {
    return this.tasks.find(t => Number(t.id) === Number(taskId)) || null;
  }

  render() {
    const activas = this.tasks.filter(t => t.status !== 'Eliminada');
    const eliminadas = this.tasks.filter(t => t.status === 'Eliminada');

    // Renderizar misiones activas
    const contenedorMisiones = document.querySelector('#contenedorMisiones');
    if (contenedorMisiones) {
      contenedorMisiones.innerHTML = activas.map(task =>
        createTaskHtml(task.id, task.name, task.description, task.dueDate, task.xp || 25, task.status)
      ).join('\n');
    }

    // Actualizar contador y renderizar papelera
    const contenedorPapelera = document.querySelector('#contenedorPapelera');
    const badgePapelera = document.querySelector('#badgePapelera');
    if (badgePapelera) badgePapelera.textContent = eliminadas.length;

    if (contenedorPapelera) {
      contenedorPapelera.innerHTML = eliminadas.length === 0
        ? '<p class="text-secondary small mb-0">La papelera está vacía.</p>'
        : eliminadas.map(task => `
            <div class="mision-item opacity-75" data-task-id="${task.id}">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="nombre-mision fw-bold text-decoration-line-through">${task.name}</span>
                <div class="d-flex gap-2">
                  <button class="restore-button btn btn-sm btn-outline-success">♻️ Restaurar</button>
                  <button class="hard-delete-button btn btn-sm btn-outline-danger">Borrar definitivo</button>
                </div>
              </div>
              <small class="text-secondary">${task.description || ''} — Entrega: ${task.dueDate}</small>
            </div>
          `).join('\n');
    }
  }
}