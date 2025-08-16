import { useState } from "react";
import api from "../api";
import "../index.css"; // Importing the CSS file

const empty = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
  tags: "",
};

export default function TaskForm({
  initial = empty,
  onCreated,
  onUpdated,
  editingId,
}) {
  const [form, setForm] = useState(initial);
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const payload = {
        ...form,
        tags: form.tags
          ? form.tags
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      };
      if (editingId) {
        await api.patch(`/tasks/${editingId}`, payload);
        onUpdated && onUpdated();
      } else {
        await api.post("/tasks", payload);
        setForm(empty);
        onCreated && onCreated();
      }
    } catch (e) {
      setErr("Save failed");
    }
  };

  return (
    <form onSubmit={submit} className="form-container">
      <div className="form-row">
        <input
          className="input-field"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          className="input-field"
          placeholder="Due date (yyyy-mm-dd)"
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
        />
      </div>
      <textarea
        className="input-field"
        rows="3"
        placeholder="Description"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />
      <div className="form-row">
        <select
          className="input-field"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option value="todo">Todo</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <select
          className="input-field"
          value={form.priority}
          onChange={(e) => setForm({ ...form, priority: e.target.value })}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          className="input-field"
          placeholder="Tags (comma separated)"
          value={form.tags}
          onChange={(e) => setForm({ ...form, tags: e.target.value })}
        />
      </div>
      {err && <p className="error-text">{err}</p>}
      <div>
        <button className="btn-primary">
          {editingId ? "Update task" : "Add task"}
        </button>
      </div>
    </form>
  );
}
