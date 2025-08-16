import { useState } from "react";
import api from "../api";
import TaskForm from "./TaskForm";
import "../index.css"; // Importing the CSS file

function Row({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const start = () => setEditing(true);
  const stop = () => setEditing(false);

  const remove = async () => {
    if (!confirm("Delete this task?")) return;
    await api.delete(`/tasks/${task._id}`);
    onDelete();
  };

  return (
    <div className="task-row">
      {editing ? (
        <div>
          <TaskForm
            initial={{
              title: task.title,
              description: task.description,
              status: task.status,
              priority: task.priority,
              dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
              tags: (task.tags || []).join(", "),
            }}
            editingId={task._id}
            onUpdated={() => {
              stop();
              onUpdate();
            }}
          />
          <button className="btn-secondary mt-3" onClick={stop}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="task-display">
          <div>
            <div className="task-title">{task.title}</div>
            <div className="task-desc">{task.description}</div>
            <div className="task-meta">
              <span>Status: {task.status}</span>
              <span>• Priority: {task.priority}</span>
              {task.dueDate && (
                <span>
                  • Due: {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
              {task.tags?.length ? (
                <span>• Tags: {task.tags.join(", ")}</span>
              ) : null}
            </div>
          </div>
          <div className="task-actions">
            <button className="btn-secondary" onClick={start}>
              Edit
            </button>
            <button className="btn-danger" onClick={remove}>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TaskList({ tasks, meta, onPage, onUpdate, onDelete }) {
  if (!tasks.length) return <div className="empty-text">No tasks found.</div>;

  return (
    <div>
      {tasks.map((t) => (
        <Row key={t._id} task={t} onUpdate={onUpdate} onDelete={onDelete} />
      ))}

      <div className="pagination">
        <div className="pagination-info">Total: {meta.total}</div>
        <div className="pagination-controls">
          <button
            className="btn-secondary"
            onClick={() => onPage(meta.page - 1)}
            disabled={meta.page <= 1}
          >
            Prev
          </button>
          <span className="pagination-page">
            Page {meta.page} / {meta.pages}
          </span>
          <button
            className="btn-secondary"
            onClick={() => onPage(meta.page + 1)}
            disabled={meta.page >= meta.pages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
