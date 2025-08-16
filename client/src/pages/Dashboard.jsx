import { useEffect, useMemo, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import "./Dashboard.css"; // Import external CSS

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [tags, setTags] = useState("");
  const [sort, setSort] = useState("createdAt_desc");

  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(false);

  const params = useMemo(() => {
    const p = { sort, page: meta.page };
    if (q) p.q = q;
    if (status) p.status = status;
    if (priority) p.priority = priority;
    if (tags) p.tags = tags;
    return p;
  }, [q, status, priority, tags, sort, meta.page]);

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get("/tasks", { params: { ...params, page } });
      setTasks(data.items);
      setMeta({ total: data.total, page: data.page, pages: data.pages });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1);
  }, [q, status, priority, tags, sort]);

  return (
    <div>
      {/* Header */}
      <header>
        <h1>📋 TaskMan</h1>
        <div>
          <span className="user-greeting">Hi, {user?.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      {/* Main */}
      <main>
        {/* Filters */}
        <section>
          <div className="filters">
            <input
              placeholder="Search title/description..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Status (all)</option>
              <option value="todo">Todo</option>
              <option value="in-progress">In progress</option>
              <option value="done">Done</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="">Priority (all)</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input
              placeholder="Tags (comma separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="createdAt_desc">Newest</option>
              <option value="createdAt_asc">Oldest</option>
              <option value="dueDate_asc">Due date ↑</option>
              <option value="dueDate_desc">Due date ↓</option>
              <option value="priority_asc">Priority ↑</option>
              <option value="priority_desc">Priority ↓</option>
            </select>
          </div>
        </section>

        {/* Create form */}
        <section>
          <TaskForm onCreated={() => load(meta.page)} />
        </section>

        {/* List */}
        <section>
          {loading ? (
            <div className="loading">Loading…</div>
          ) : (
            <TaskList
              tasks={tasks}
              meta={meta}
              onPage={(page) => load(page)}
              onUpdate={() => load(meta.page)}
              onDelete={() => load(meta.page)}
            />
          )}
        </section>
      </main>
    </div>
  );
}
