# ⚔️ GOD OF TASKS — Planificador de Tareas Gamificado Full-Stack

Aplicación web full-stack de gestión y planificación de tareas con mecánicas de gamificación (sistema de experiencia **XP**, niveles, rachas de disciplina y temporizador **Pomodoro** de concentración), respaldada por una API REST en **Java / Spring Boot** y persistencia en la nube con **PostgreSQL (Supabase)**.

🌐 **Demo en vivo (GitHub Pages):** [https://stevan1310.github.io/Aplicacion_Web_de_Planificacion_de_Tareas/](https://stevan1310.github.io/Aplicacion_Web_de_Planificacion_de_Tareas/)

---

## ✨ Características Principales

- **Sistema de Gamificación:** Gana puntos de experiencia (`+XP`) al completar misiones, sube de nivel y mantén tu racha diaria de disciplina.
- **Gestión CRUD de Misiones:** Crea, consulta, edita, completa y elimina tareas con fecha de entrega, descripción y recompensa de XP personalizada.
- **Modo Concentración (Pomodoro):** Temporizador personalizable con accesos rápidos (`25m`, `1h`, `2h`) y alarma sonora al finalizar el bloque de enfoque.
- **Arquitectura Híbrida Inteligente:**
  - **Entorno Local (`localhost`):** Se conecta directamente al backend en **Spring Boot (`http://localhost:8080/api/tasks`)**.
  - **Entorno Producción (`GitHub Pages`):** Se sincroniza automáticamente con la API REST de **Supabase** para garantizar disponibilidad 24/7 sin servidor local.

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **HTML5 / CSS3 / Bootstrap 5** — Interfaz responsiva y temática gamificada.
- **JavaScript (ES6+)** — Programación orientada a objetos (`TaskManager`), consumo asíncrono con `Fetch API` y manipulación dinámica del DOM.

### Backend & Base de Datos
- **Java 25 & Spring Boot** — Arquitectura en capas (`Model`, `Repository`, `Controller`).
- **Spring Data JPA / Hibernate** — Mapeo objeto-relacional (ORM) y generación de consultas SQL.
- **PostgreSQL (Supabase)** — Base de datos relacional en la nube conectada mediante JDBC (Session Pooler).

---

## 📂 Estructura del Proyecto

```text
Aplicacion_Web_de_Planificacion_de_Tareas/
├── index.html                                          # Punto de entrada y redirección para GitHub Pages
├── README.md                                           # Documentación del proyecto
├── aplicacion_Web/
│   └── Aplicacion_Web_de_Planificacion_de_Tareas/
│       ├── index.html                                  # Interfaz principal de GOD OF TASKS
│       ├── css/                                        # Estilos personalizados
│       └── js/
│           ├── taskManager.js                          # Lógica CRUD híbrida (Spring Boot / Supabase)
│           └── index.js                                # Controladores de eventos, XP, racha y Pomodoro
└── backend/
    ├── pom.xml                                         # Dependencias Maven (Spring Web, JPA, PostgreSQL)
    └── src/main/
        ├── java/.../backend/
        │   ├── model/Task.java                         # Entidad JPA mapeada a la tabla 'tasks'
        │   ├── repository/TaskRepository.java          # Interfaz JpaRepository
        │   └── controller/TaskController.java          # Endpoints REST (/api/tasks) con soporte CORS
        └── resources/
            └── application.properties                  # Configuración de datasource y Hibernate
