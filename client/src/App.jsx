import { useEffect, useState } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask } from './api';
import './App.css';

const STATUSES = ['todo', 'in-progress', 'done'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | error | ready
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let ignore = false;
    fetchTasks()
      .then((data) => {
        if (!ignore) {
          setTasks(data);
          setStatus('ready');
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
          setStatus('error');
        }
      });
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  function retry() {
    setStatus('loading');
    setError('');
    setReloadKey((k) => k + 1);
  }

  async function handleAdd(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setActionError('Please enter a task title.');
      return;
    }
    setSaving(true);
    setActionError('');
    try {
      const created = await createTask({ title: trimmed });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
    } catch (err) {
      setActionError(err.message); // title stays in the box so the user can retry
    } finally {
      setSaving(false);
    }
  }

  async function handleStatus(task, newStatus) {
    setBusyId(task._id);
    setActionError('');
    try {
      const updated = await updateTask(task._id, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(task) {
    setBusyId(task._id);
    setActionError('');
    try {
      await deleteTask(task._id);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="app">
      <h1>Task Manager</h1>

      {status === 'loading' && <p className="state">Loading tasks…</p>}

      {status === 'error' && (
        <div className="state error" role="alert">
          <p>{error}</p>
          <button onClick={retry}>Try again</button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <form className="add-form" onSubmit={handleAdd}>
            <input
              value={title}
              onChange={(e) => {
  setTitle(e.target.value);
  if (actionError) setActionError('');
}}
              placeholder="What needs doing?"
              maxLength={120}
              aria-label="New task title"
            />
            <button type="submit" disabled={saving}>
              {saving ? 'Adding…' : 'Add'}
            </button>
          </form>

          {actionError && (
            <p className="inline-error" role="alert">
              {actionError}
            </p>
          )}

          {tasks.length === 0 ? (
            <p className="state">No tasks yet. Add your first one above.</p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <li key={task._id} className="task">
                  <span className={`task-title ${task.status === 'done' ? 'done' : ''}`}>
                    {task.title}
                  </span>
                  <div className="task-actions">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatus(task, e.target.value)}
                      disabled={busyId === task._id}
                      aria-label={`Status for ${task.title}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      className="danger"
                      onClick={() => handleDelete(task)}
                      disabled={busyId === task._id}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}