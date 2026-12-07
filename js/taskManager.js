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
      <p class="mb-1">${description}</p>
      <small class="text-secondary">Fecha de entrega: ${dueDate}</small>
    </div>
  `;
};

class TaskManager {
  constructor(currentId = 0) {
    this.tasks = [];
    this.currentId = currentId;
  }

  addTask(name, description, dueDate, xp, status = 'Pendiente') {
    this.currentId++;

    const newTask = {
      id: this.currentId,
      name: name,
      description: description,
      dueDate: dueDate,
      xp: Number(xp) || 25,
      status: status
    };

    this.tasks.push(newTask);
  }

  updateTask(taskId, name, description, dueDate, xp, status) {
    const task = this.getTaskById(taskId);
    if (task) {
      task.name = name;
      task.description = description;
      task.dueDate = dueDate;
      task.xp = Number(xp) || 25;
      task.status = status;
    }
  }

  deleteTask(taskId) {
    this.tasks = this.tasks.filter(task => task.id !== taskId);
  }

  getTaskById(taskId) {
    return this.tasks.find(task => task.id === taskId) || null;
  }

  render() {
    const tasksHtmlList = this.tasks.map(task =>
      createTaskHtml(
        task.id,
        task.name,
        task.description,
        task.dueDate,
        task.xp || 25,
        task.status
      )
    );

    const contenedorMisiones = document.querySelector('#contenedorMisiones');
    contenedorMisiones.innerHTML = tasksHtmlList.join('\n');
  }

  save() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
    localStorage.setItem('currentId', String(this.currentId));
  }

  load() {
    if (localStorage.getItem('tasks')) {
      this.tasks = JSON.parse(localStorage.getItem('tasks'));
    }
    if (localStorage.getItem('currentId')) {
      this.currentId = Number(localStorage.getItem('currentId'));
    }
  }
}