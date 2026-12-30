import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCheck,
  Circle,
  ClipboardList,
  Clock3,
  ListTodo,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";

import {
  addTask,
  clearCompletedTasks,
  countTasks,
  filterTasks,
  readTasks,
  removeTask,
  toggleTask,
  type Task,
} from "@/lib/tasks";

const STORAGE_KEY = "taskflow.tasks.v1";
type TaskFilter = "all" | "active" | "completed";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TaskFlow — your day, in focus" },
      {
        name: "description",
        content: "A calmer way to plan your day, track progress, and get things done.",
      },
      { property: "og:title", content: "TaskFlow — your day, in focus" },
      {
        property: "og:description",
        content: "A calmer way to plan your day, track progress, and get things done.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [taskText, setTaskText] = useState("");
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      setTasks(readTasks(window.localStorage.getItem(STORAGE_KEY)));
    } catch {
      setTasks([]);
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // The list remains usable for this visit if browser storage is unavailable.
    }
  }, [storageReady, tasks]);

  const counts = useMemo(() => countTasks(tasks), [tasks]);
  const visibleTasks = useMemo(() => filterTasks(tasks, filter), [tasks, filter]);
  const completion = counts.total === 0 ? 0 : Math.round((counts.completed / counts.total) * 100);
  const dateLabel = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  function handleAddTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!taskText.trim()) return;
    setTasks((currentTasks) => addTask(currentTasks, taskText, crypto.randomUUID()));
    setTaskText("");
  }

  function handleTaskListClick(event: React.MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return;
    const actionButton = event.target.closest<HTMLButtonElement>("[data-task-action]");
    if (!actionButton) return;
    const action = actionButton.dataset["taskAction"];
    const taskId = actionButton.dataset["taskId"];
    if (!taskId) return;

    if (action === "toggle") setTasks((currentTasks) => toggleTask(currentTasks, taskId));
    if (action === "delete") setTasks((currentTasks) => removeTask(currentTasks, taskId));
  }

  function handleClearCompleted() {
    if (counts.completed === 0) return;
    if (!window.confirm(`Clear ${counts.completed} completed task${counts.completed === 1 ? "" : "s"}? This can't be undone.`)) {
      return;
    }
    setTasks((currentTasks) => clearCompletedTasks(currentTasks));
  }

  return (
    <div className="taskflow-shell">
      <aside className="app-sidebar" aria-label="Main navigation">
        <a className="brand-lockup" href="/" aria-label="TaskFlow home">
          <span className="brand-mark"><ListTodo size={21} strokeWidth={2.2} aria-hidden="true" /></span>
          <span className="brand-name">Task<span>Flow</span></span>
        </a>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          <button className="side-nav-item side-nav-item-active" type="button" aria-current="page">
            <ClipboardList size={18} aria-hidden="true" />
            <span>My tasks</span>
            <span className="nav-count">{counts.total}</span>
          </button>
          <button className="side-nav-item" type="button" onClick={() => setFilter("active")}>
            <Circle size={18} aria-hidden="true" />
            <span>In progress</span>
            <span className="nav-count">{counts.pending}</span>
          </button>
          <button className="side-nav-item" type="button" onClick={() => setFilter("completed")}>
            <CheckCheck size={18} aria-hidden="true" />
            <span>Completed</span>
            <span className="nav-count">{counts.completed}</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="focus-card">
            <div className="focus-icon"><Sparkles size={17} aria-hidden="true" /></div>
            <p className="focus-title">Make space for focus</p>
            <p className="focus-copy">One clear next step is all you need.</p>
          </div>
          <div className="sidebar-footnote"><span className="status-dot" /> Your tasks stay on this device</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><ListTodo size={19} strokeWidth={2.2} aria-hidden="true" /></span>
            <span className="brand-name">Task<span>Flow</span></span>
          </div>
          <div className="topbar-date"><CalendarDays size={16} aria-hidden="true" /> {dateLabel}</div>
          <div className="topbar-avatar" aria-label="Your workspace">TF</div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL WORKSPACE</p>
              <h1>Manage Your Tasks,<br className="heading-break" /> Simplify Your Life</h1>
              <p className="welcome-copy">A little progress each day adds up to something wonderful.</p>
            </div>
            <div className="welcome-decoration" aria-hidden="true">
              <div className="decoration-orbit orbit-one" />
              <div className="decoration-orbit orbit-two" />
              <div className="decoration-spark"><Check size={23} strokeWidth={2.7} /></div>
            </div>
          </section>

          <section className="stats-grid" aria-label="Task statistics">
            <article className="stat-card">
              <div className="stat-topline"><span className="stat-icon stat-icon-blue"><ClipboardList size={18} aria-hidden="true" /></span><span className="stat-trend"><TrendingUp size={13} aria-hidden="true" /> Today</span></div>
              <p className="stat-label">Total tasks</p>
              <p className="stat-value" data-testid="total-count">{counts.total}</p>
              <p className="stat-caption">In your personal list</p>
            </article>
            <article className="stat-card">
              <div className="stat-topline"><span className="stat-icon stat-icon-purple"><CheckCheck size={18} aria-hidden="true" /></span><span className="stat-trend stat-trend-purple"><ArrowUpRight size={13} aria-hidden="true" /> Done</span></div>
              <p className="stat-label">Completed</p>
              <p className="stat-value" data-testid="completed-count">{counts.completed}</p>
              <p className="stat-caption">Every step counts</p>
            </article>
            <article className="stat-card">
              <div className="stat-topline"><span className="stat-icon stat-icon-amber"><Clock3 size={18} aria-hidden="true" /></span><span className="stat-trend stat-trend-amber"><ArrowDownRight size={13} aria-hidden="true" /> To go</span></div>
              <p className="stat-label">Still to do</p>
              <p className="stat-value" data-testid="pending-count">{counts.pending}</p>
              <p className="stat-caption">You’ve got this</p>
            </article>
          </section>

          <section className="progress-card" aria-label="Completion progress">
            <div className="progress-copy-wrap">
              <div className="progress-badge"><CheckCheck size={17} aria-hidden="true" /></div>
              <div>
                <p className="progress-title">Your daily progress</p>
                <p className="progress-subtitle"><strong>{counts.pending}</strong> {counts.pending === 1 ? "task" : "tasks"} left to complete</p>
              </div>
            </div>
            <div className="progress-meter-wrap">
              <div className="progress-meter-label"><span>Completion</span><strong data-testid="completion-percent">{completion}%</strong></div>
              <div className="progress-track" role="progressbar" aria-label="Task completion" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100}>
                <span className="progress-fill" style={{ width: `${completion}%` }} />
              </div>
            </div>
          </section>

          <section className="tasks-section" aria-labelledby="tasks-heading">
            <div className="tasks-section-heading">
              <div>
                <p className="section-kicker">YOUR PLAN</p>
                <h2 id="tasks-heading">Tasks for today</h2>
              </div>
              {counts.completed > 0 && (
                <button className="clear-button" type="button" onClick={handleClearCompleted}>
                  <Trash2 size={15} aria-hidden="true" /> Clear completed
                </button>
              )}
            </div>

            <form className="add-task-form" onSubmit={handleAddTask}>
              <span className="add-input-icon"><Plus size={19} aria-hidden="true" /></span>
              <input
                aria-label="Add a task"
                autoComplete="off"
                maxLength={180}
                onChange={(event) => setTaskText(event.target.value)}
                placeholder="What would you like to get done?"
                value={taskText}
              />
              <button className="add-task-button" type="submit"><Plus size={17} aria-hidden="true" /><span>Add task</span></button>
            </form>

            <div className="task-list-card">
              <div className="task-list-toolbar">
                <div className="filter-tabs" role="group" aria-label="Filter tasks">
                  <button className={`filter-tab${filter === "all" ? " filter-tab-active" : ""}`} type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All tasks <span>{counts.total}</span></button>
                  <button className={`filter-tab${filter === "active" ? " filter-tab-active" : ""}`} type="button" aria-pressed={filter === "active"} onClick={() => setFilter("active")}>Active <span>{counts.pending}</span></button>
                  <button className={`filter-tab${filter === "completed" ? " filter-tab-active" : ""}`} type="button" aria-pressed={filter === "completed"} onClick={() => setFilter("completed")}>Completed <span>{counts.completed}</span></button>
                </div>
                <span className="list-count">{filter === "all" ? "All of your tasks" : filter === "active" ? "Ready for your focus" : "Look how far you’ve come"}</span>
              </div>

              {visibleTasks.length > 0 ? (
                <div className="task-list" onClick={handleTaskListClick}>
                  {visibleTasks.map((task, index) => (
                    <article className={`task-row${task.done ? " task-row-done" : ""}`} key={task.id}>
                      <button
                        className="task-checkbox"
                        type="button"
                        data-task-action="toggle"
                        data-task-id={task.id}
                        aria-label={task.done ? `Mark ${task.text} as active` : `Mark ${task.text} as complete`}
                        aria-pressed={task.done}
                      >
                        {task.done && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                      </button>
                      <div className="task-row-content">
                        <span className="task-text">{task.text}</span>
                        <span className="task-meta"><span className={`task-priority-dot priority-${index % 3}`} /> {task.done ? "Completed" : "Today"}</span>
                      </div>
                      <button className="delete-task-button" type="button" data-task-action="delete" data-task-id={task.id} aria-label={`Delete ${task.text}`}>
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-illustration"><ClipboardList size={27} aria-hidden="true" /><span><Check size={12} aria-hidden="true" /></span></div>
                  <h3>{counts.total === 0 ? "A fresh start" : filter === "active" ? "All caught up!" : "Nothing here just yet"}</h3>
                  <p>{counts.total === 0 ? "Add your first task above and make today count." : filter === "active" ? "You’ve completed everything on your list. Nice work." : "Tasks matching this view will show up here."}</p>
                </div>
              )}

              <div className="task-list-footer">
                <span><span className="footer-check"><Check size={11} aria-hidden="true" /></span> Changes save automatically on this device</span>
                <span>{counts.pending} remaining</span>
              </div>
            </div>
          </section>

          <footer className="page-footer"><span>Built for a little more clarity.</span><span>TaskFlow <span className="footer-dot">·</span> Keep moving forward</span></footer>
        </div>
      </main>
    </div>
  );
}
