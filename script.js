class Tarea {
    constructor(id, descripcion, fechaLimite = null) {
        this.id = id;
        this.descripcion = descripcion;
        this.estado = "pendiente";
        this.fechaCreacion = new Date().toLocaleString();
        this.fechaLimite = fechaLimite;
    }

    cambiarEstado = (nuevoEstado) => {
        this.estado = nuevoEstado;
    };
}

class GestorTareas {
    constructor() {
        this.tareas = JSON.parse(localStorage.getItem("tareas")) || [];
    }

    guardar = () => {
        localStorage.setItem("tareas", JSON.stringify(this.tareas));
    };

    agregarTarea = (descripcion, fecha) => {
        const nueva = new Tarea(Date.now(), descripcion, fecha);

        // Simular retardo
        setTimeout(() => {
            this.tareas = [...this.tareas, nueva];
            this.guardar();
            ui.render();
            ui.notificar("Tarea agregada correctamente");
        }, 1000);
    };

    eliminarTarea = (id) => {
        this.tareas = this.tareas.filter(t => t.id !== id);
        this.guardar();
        ui.render();
    };

    cambiarEstado = (id) => {
        this.tareas = this.tareas.map(t =>
            t.id === id ? { ...t, estado: "completada" } : t
        );
        this.guardar();
        ui.render();
    };
}

const gestor = new GestorTareas();

const ui = {
    render: () => {
        const lista = document.getElementById("task-list");
        lista.innerHTML = "";

        gestor.tareas.forEach(({ id, descripcion, estado, fechaLimite }) => {
            const li = document.createElement("li");
            li.className = estado === "completada" ? "completada" : "";

            li.innerHTML = `
                <strong>${descripcion}</strong><br>
                <small>Creada: ${new Date().toLocaleDateString()}</small>
                ${fechaLimite ? `<br><small>Vence: ${fechaLimite}</small>` : ""}
                <br>
                <button onclick="gestor.cambiarEstado(${id})">✔</button>
                <button onclick="gestor.eliminarTarea(${id})">🗑</button>
            `;

            // Evento mouseover
            li.addEventListener("mouseover", () => {
                li.style.opacity = "0.8";
            });

            li.addEventListener("mouseout", () => {
                li.style.opacity = "1";
            });

            lista.appendChild(li);

            // Contador regresivo si tiene fecha límite
            if (fechaLimite) {
                const intervalo = setInterval(() => {
                    const restante = new Date(fechaLimite) - new Date();
                    if (restante <= 0) {
                        clearInterval(intervalo);
                        alert(`⏰ La tarea "${descripcion}" venció`);
                    }
                }, 1000);
            }
        });
    },

    notificar: (mensaje) => {
        const notif = document.getElementById("notification");
        notif.textContent = mensaje;
        notif.classList.remove("hidden");

        setTimeout(() => {
            notif.classList.add("hidden");
        }, 2000);
    }
};

document.getElementById("task-form").addEventListener("submit", e => {
    e.preventDefault();
    const input = document.getElementById("task-input");
    const fecha = document.getElementById("task-date");
    gestor.agregarTarea(input.value, fecha.value);
    input.value = "";
    fecha.value = "";
});

// Evento keyup
document.getElementById("task-input").addEventListener("keyup", e => {
    console.log(`Escribiendo: ${e.target.value}`);
});

// Fetch API con try/catch
const cargarDesdeAPI = async () => {
    try {
        const res = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=1");
        if (!res.ok) throw new Error("Error API");
        const data = await res.json();
        gestor.agregarTarea(`${data[0].title} (API)`);
    } catch (error) {
        console.error("Error:", error);
    }
};

cargarDesdeAPI();
ui.render();