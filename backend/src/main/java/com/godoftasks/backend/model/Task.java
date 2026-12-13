package com.godoftasks.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "El nombre no puede estar vacío")
    @Column(nullable = false)
    private String name;

    private String description;

    @NotNull(message = "La fecha de entrega es requerida")
    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    private Integer xp = 25;

    @NotBlank(message = "El estado es requerido")
    @Column(nullable = false)
    private String status = "Pendiente";

    public Task() {}

    public Task(String name, String description, LocalDate dueDate, Integer xp, String status) {
        this.name = name;
        this.description = description;
        this.dueDate = dueDate;
        this.xp = (xp != null) ? xp : 25;
        this.status = (status != null && !status.isBlank()) ? status : "Pendiente";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public Integer getXp() { return xp; }
    public void setXp(Integer xp) { this.xp = xp; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}