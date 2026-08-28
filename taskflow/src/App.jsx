/* DESIGN: Planner digital com coluna de progresso, papel quente e foco na leitura das tarefas. */
import { useEffect, useMemo, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskItem from "./components/TaskItem";
import "./App.css";

const STORAGE_KEY = "taskflow-tasks";

const exampleTasks = [
  {
    id: 1,
    title: "Planejar a próxima sessão de estudos",
    priority: "alta",
    completed: false,
    createdAt: "2026-08-27T10:00:00.000Z",
  },
  {
    id: 2,
    title: "Organizar as anotações da semana",
    priority: "media",
    completed: false,
    createdAt: "2026-08-26T10:00:00.000Z",
  },
  {
    id: 3,
    title: "Separar um tempo para revisão",
    priority: "baixa",
    completed: true,
    createdAt: "2026-08-25T10:00:00.000Z",
  },
];

function getInitialTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    return savedTasks ? JSON.parse(savedTasks) : exampleTasks;
  } catch {
    return exampleTasks;
  }
}

function App() {
  const [tasks, setTasks] = useState(getInitialTasks);
  const [filter, setFilter] = useState("todas");
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
  }, [darkMode]);

  function addTask(title, priority) {
    const text = title.trim();

    if (!text) {
      alert("Digite uma tarefa antes de adicionar.");
      return false;
    }

    const newTask = {
      id: Date.now(),
      title: text,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks([newTask, ...tasks]);
    return true;
  }

  function toggleTask(id) {
    setTasks(tasks.map((task) => (
      task.id === id ? { ...task, completed: !task.completed } : task
    )));
  }

  function removeTask(id) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  function editTask(id, title, priority) {
    setTasks(tasks.map((task) => (
      task.id === id ? { ...task, title, priority } : task
    )));
  }

  function clearTasks() {
    if (tasks.length && window.confirm("Deseja excluir todas as tarefas?")) {
      setTasks([]);
    }
  }

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const hasSelectedStatus =
        filter === "todas" ||
        (filter === "pendentes" && !task.completed) ||
        (filter === "concluidas" && task.completed);

      return hasSelectedStatus && task.title.toLowerCase().includes(search.toLowerCase());
    });
  }, [tasks, filter, search]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span /></div>
          <div>
            <strong>TaskFlow</strong>
            <small>ORBIT</small>
          </div>
        </div>

        <button className="theme-button" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "Modo claro" : "Modo escuro"}
        </button>

        <p className="eyebrow">SEU COMPASSO</p>
        <h1>O ritmo do seu dia começa aqui.</h1>
        <p className="sidebar-description">Organize suas tarefas em passos pequenos, claros e possíveis.</p>

        <div className="progress-area">
          <div className="progress-ring" style={{ "--progress": `${progress * 3.6}deg` }}>
            <div><strong>{progress}</strong><small>FEITO</small></div>
          </div>
          <h2>Seu percurso</h2>
          <p>{completedCount} de {tasks.length} tarefa{tasks.length === 1 ? "" : "s"} concluída{completedCount === 1 ? "" : "s"}.</p>
          <div className="side-stats"><span>{pendingCount} ABERTAS</span><span>{completedCount} FEITAS</span></div>
        </div>
      </aside>

      <main className="content">
        <header className="content-header">
          <div>
            <p className="eyebrow">ORGANIZAÇÃO DIÁRIA</p>
            <h2>Dê forma ao que importa hoje.</h2>
          </div>
          <div className="total-note"><strong>{String(tasks.length).padStart(2, "0")}</strong><span>NO CADERNO</span></div>
        </header>

        <TaskForm onAdd={addTask} />

        <section className="tasks-section">
          <div className="section-header">
            <div><p className="eyebrow">RITMO DE TRABALHO</p><h2>Suas anotações</h2></div>
            <button className="clear-button" onClick={clearTasks}>Limpar todas</button>
          </div>

          <div className="filters">
            <div className="filter-buttons">
              <button className={filter === "todas" ? "active" : ""} onClick={() => setFilter("todas")}>Todas</button>
              <button className={filter === "pendentes" ? "active" : ""} onClick={() => setFilter("pendentes")}>Pendentes</button>
              <button className={filter === "concluidas" ? "active" : ""} onClick={() => setFilter("concluidas")}>Concluídas</button>
            </div>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar tarefas" aria-label="Pesquisar tarefas" />
          </div>

          <div className="summary">
            <div><strong>{tasks.length}</strong><span>Total</span></div>
            <div><strong>{pendingCount}</strong><span>Abertas</span></div>
            <div><strong>{completedCount}</strong><span>Feitas</span></div>
          </div>

          <div className="task-list">
            {visibleTasks.length ? (
              visibleTasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={toggleTask} onRemove={removeTask} onEdit={editTask} />
              ))
            ) : (
              <p className="empty-message">Nenhuma tarefa encontrada neste recorte.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
