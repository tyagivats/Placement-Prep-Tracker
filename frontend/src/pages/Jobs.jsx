import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const emptyForm = { company: '', role: '', status: 'Applied', deadline: '', link: '' };

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const load = () => api.get('/jobs').then(res => setJobs(res.data));
  useEffect(() => { load(); }, []);

  // Add or Update - both handled here
  const saveJob = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/jobs/${editingId}`, form);
    } else {
      await api.post('/jobs', form);
    }
    cancelEdit();
    load();
  };

  // Clicking Edit fills the form with that job's details
  const startEdit = (job) => {
    setEditingId(job._id);
    setForm({
      company: job.company,
      role: job.role,
      status: job.status,
      deadline: job.deadline ? job.deadline.slice(0, 10) : '',
      link: job.link || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const updateStatus = async (id, status) => { await api.put(`/jobs/${id}`, { status }); load(); };
  const deleteJob = async (id) => {
    if (window.confirm('Delete this job?')) {
      await api.delete(`/jobs/${id}`);
      if (id === editingId) cancelEdit();
      load();
    }
  };

  // Search (company or role) + Status filter
  const filteredJobs = jobs.filter(j => {
    const text = search.toLowerCase();
    const matchesSearch = j.company.toLowerCase().includes(text) || j.role.toLowerCase().includes(text);
    const matchesStatus = statusFilter === 'All' || j.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getBadge = (s) => {
    if (s === 'Applied') return 'bg-primary';
    if (s === 'Interview') return 'bg-warning text-dark';
    if (s === 'Offer') return 'bg-success';
    return 'bg-danger';
  };
  const getEmoji = (s) => s === 'Applied' ? '📝' : s === 'Interview' ? '🎤' : s === 'Offer' ? '🎉' : '💔';

  return (
    <div className="container mt-4 pb-4">
      <div className="main-box">
        <Link to="/dashboard" style={{ textDecoration: 'none', fontWeight: '600' }}>← Back to Dashboard</Link>
        <h2 className="fw-bold mt-2">Job Applications 💼</h2>
        <p className="text-muted">{editingId ? '✏️ Editing job: make your changes and click Update' : 'Track all your job applications in one place'}</p>
        <form className="mt-3" onSubmit={saveJob}>
          <div className="row g-2">
            <div className="col-md-3"><input className="form-control" placeholder="🏢 Company - e.g. Google" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} required /></div>
            <div className="col-md-3"><input className="form-control" placeholder="💻 Role - e.g. SDE Intern" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} required /></div>
            <div className="col-md-2"><select className="form-control" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option>Applied</option><option>Interview</option><option>Offer</option><option>Rejected</option></select></div>
            <div className="col-md-2"><input className="form-control" type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} /></div>
            <div className="col-md-2 d-flex gap-2">
              <button className="btn btn-primary flex-fill" style={{ background: 'linear-gradient(135deg,#6366F1,#8B5CF6)', border: 'none' }}>
                {editingId ? '💾 Update' : '+ Add Job'}
              </button>
              {editingId && <button type="button" className="btn btn-outline-secondary" onClick={cancelEdit}>✖</button>}
            </div>
          </div>
        </form>
      </div>

      {jobs.length > 0 && (
        <div className="main-box mt-0 mb-3" style={{ padding: '14px 22px' }}>
          <div className="row g-2 align-items-center">
            <div className="col-md-6"><input className="form-control" placeholder="🔍 Search by company or role..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            <div className="col-md-3">
              <select className="form-control" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option>All</option><option>Applied</option><option>Interview</option><option>Offer</option><option>Rejected</option>
              </select>
            </div>
            <div className="col-md-3 text-muted small text-md-end">Showing {filteredJobs.length} of {jobs.length} jobs</div>
          </div>
        </div>
      )}

      <div className="row g-3">
        {filteredJobs.map(j => (
          <div className="col-md-4" key={j._id}>
            <div className="main-box mt-0 h-100" style={j._id === editingId ? { outline: '2px solid #8B5CF6' } : {}}>
              <div className="d-flex justify-content-between"><h5 className="fw-bold mb-0">{getEmoji(j.status)} {j.company}</h5><span className={`badge ${getBadge(j.status)}`}>{j.status}</span></div>
              <p className="text-muted mt-1">{j.role}</p>
              <p className="small">📅 Deadline: <b>{j.deadline ? new Date(j.deadline).toLocaleDateString() : 'No deadline'}</b></p>
              <select className="form-control form-control-sm" value={j.status} onChange={e => updateStatus(j._id, e.target.value)}>
                <option>Applied</option><option>Interview</option><option>Offer</option><option>Rejected</option>
              </select>
              <div className="d-flex gap-2 mt-2">
                <button className="btn btn-outline-primary btn-sm flex-fill" onClick={() => startEdit(j)}>✏️ Edit</button>
                <button className="btn btn-outline-danger btn-sm flex-fill" onClick={() => deleteJob(j._id)}>🗑️ Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {jobs.length > 0 && filteredJobs.length === 0 && <div className="main-box text-center"><h5>🔍 No jobs match your search</h5><p className="text-muted mb-0">Try a different search or filter</p></div>}
      {jobs.length === 0 && <div className="main-box text-center"><h4>😔 No jobs added yet</h4><p className="text-muted">Add your first company above to get started!</p></div>}
    </div>
  );
}