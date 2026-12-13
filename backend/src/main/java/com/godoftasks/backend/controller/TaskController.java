package com.godoftasks.backend.controller;

import com.godoftasks.backend.model.Task;
import com.godoftasks.backend.repository.TaskRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {

    private final TaskRepository taskRepository;

    public TaskController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @GetMapping
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<Task> createTask(@Valid @RequestBody Task task) {
        if (task.getXp() == null) task.setXp(25);
        if (task.getStatus() == null || task.getStatus().isBlank()) {
            task.setStatus("Pendiente");
        }
        Task saved = taskRepository.save(task);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @Valid @RequestBody Task details) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setName(details.getName());
                    task.setDescription(details.getDescription());
                    task.setDueDate(details.getDueDate());
                    task.setXp(details.getXp() != null ? details.getXp() : task.getXp());
                    task.setStatus(details.getStatus());
                    return ResponseEntity.ok(taskRepository.save(task));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        if (!taskRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        taskRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
    
    @DeleteMapping("/trash")
    public ResponseEntity<Void> emptyTrash() {
        List<Task> deletedTasks = taskRepository.findAll().stream()
                .filter(t -> "Eliminada".equals(t.getStatus()))
                .toList();
        taskRepository.deleteAll(deletedTasks);
        return ResponseEntity.noContent().build();
    }
}