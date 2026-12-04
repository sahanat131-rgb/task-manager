const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that it is running, then try again.');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Something went wrong');
  }
  return res.status === 204 ? null : res.json();
}

export const fetchTasks = () => request('/tasks');
export const createTask = (data) =>
  request('/tasks', { method: 'POST', body: JSON.stringify(data) });
export const updateTask = (id, data) =>
  request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: 'DELETE' });