import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const emptyForm = { title: '', topic: 'DSA', dueDate: '' };
const TOPICS = ['DSA', 'Aptitude', 'DBMS', 'OS', 'CN', 'OOPs', 'SQL', 'Interview', 'Other'];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = () => api.get('/tasks').then(res => setTasks(res.data));
  useEffect(() => { load(); }, []);

  // Add or Update - both handled here
  const saveTask = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/tasks/${editingId}`, form);
    } else {
      await api.post('/tasks', form);
    }
    cancelEdit();
    load();
  };

  // Clicking Edit fills the form with that task's details
  const startEdit = (task) => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      topic: task.topic,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const toggle = async (t) => { await api.put(`/tasks/${t._id}`, { isDone: !t.isDone }); load(); };
  const deleteTask = async (id) => {
    if (window.confirm('Delete this task?')) {
      await api.delete(`/tasks/${id}`);
      if (id === editingId) cancelEdit();
      load();
    }
  };

  const getTopicColor = (t) => ({
    DSA: 'bg-primary',
    Aptitude: 'bg-warning text-dark',
    DBMS: 'bg-info text-dark',
    OS: 'bg-dark',
    CN: 'bg-danger',
    OOPs: 'bg-secondary',
    SQL: 'bg-primary',
    Interview: 'bg-success'
  }[t] || 'bg-secondary');

  return (
    <div className="container mt-4 pb-4">
      <div className="main-box">
        <Link to="/dashboard" style={{ textDecoration: 'none', fontWeight: '600' }}>← Back to Dashboard</Link>
        <h2 className="fw-bold mt-2">Preparation Tasks ✅</h2>
        <p className="text-muted">{editingId ? '✏️ Editing task: make your changes and click Update' : 'Small steps every day add up. Stay consistent!'}</p>
        <form className="mt-3" onSubmit={saveTask}>
          <div className="row g-2">
            <div className="col-md-5"><input className="form-control" placeholder="✍️ Task - e.g. Solve 10 DSA Questions" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
            <div className="col-md-3">
              <select className="form-control" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}>
                {TOPICS.map(topic => <option key={topic}>{topic}</option>)}
              </select>
            </div>
            <div className="col-md-2"><input className="form-control" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></div>
            <div className="col-md-2 d-flex gap-2">
              <button className="btn btn-success flex-fill">{editingId ? '💾 Update' : '+ Add Task'}</button>
              {editingId && <button type="button" className="btn btn-outline-secondary" onClick={cancelEdit}>✖</button>}
            </div>
          </div>
        </form>
      </div>

      {tasks.map(t => (
        <div key={t._id} className="main-box mt-0 mb-2 d-flex justify-content-between align-items-center" style={{ padding: '16px 22px', opacity: t.isDone ? 0.7 : 1, outline: t._id === editingId ? '2px solid #10B981' : 'none' }}>
          <div>
            <span style={{ textDecoration: t.isDone ? 'line-through' : 'none', fontSize: '17px' }}>
              <input type="checkbox" checked={t.isDone} onChange={() => toggle(t)} className="me-3" style={{ transform: 'scale(1.4)', accentColor: '#10B981' }} />
              {t.isDone ? '🎉 ' : '📌 '}{t.title} <span className={`badge ${getTopicColor(t.topic)} ms-2`}>{t.topic}</span>
            </span>
            {t.dueDate && <div className="small text-muted ms-5 mt-1">📅 Due: {new Date(t.dueDate).toLocaleDateString()}</div>}
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary btn-sm" onClick={() => startEdit(t)}>✏️</button>
            <button className="btn btn-outline-danger btn-sm" onClick={() => deleteTask(t._id)}>🗑️</button>
          </div>
        </div>
      ))}
      {tasks.length === 0 && <div className="main-box text-center"><h4>📚 No tasks yet</h4><p className="text-muted">Add your first task above to get started!</p></div>}
    </div>
  );
}