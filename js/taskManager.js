class TaskManager {
    constructor(currendId = 0) {
        this.tasks = [];
        this.currendId = currendId;
    }

    addTask(name, descripction, dueDate, status = 'PORHACER') {
        this.currendId++;

        const newTask = {
            id: this.currendId,
            name: name,
            descripction: descripction,
            dueDate: dueDate,
            status: 'PORHACER'
        };
        this.tasks.push(newTask);
    }
}