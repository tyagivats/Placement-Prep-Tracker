import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const TOPICS = ['DSA', 'Aptitude', 'DBMS', 'OS', 'CN', 'OOPs', 'SQL', 'Interview', 'Other'];

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showReminder, setShowReminder] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    api.get('/jobs').then(res => setJobs(res.data));
    api.get('/tasks').then(res => setTasks(res.data));
  }, []);

  const doneTasks = tasks.filter(t => t.isDone).length;
  const pendingTasks = tasks.length - doneTasks;
  const progress = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;

  const countStatus = (s) => jobs.filter(j => j.status === s).length;
  const jobData = ['Applied', 'Interview', 'Offer', 'Rejected'].map(status => ({ name: status, value: countStatus(status) }));
  const COLORS = ['#667eea', '#FFBB28', '#00C49F', '#FF8042'];
  const logout = () => { localStorage.clear(); window.location.href = '/'; };

  const pct = (n) => jobs.length ? Math.round((n / jobs.length) * 100) : 0;
  const responseRate = pct(countStatus('Interview') + countStatus('Offer'));
  const offerRate = pct(countStatus('Offer'));
  const rejectionRate = pct(countStatus('Rejected'));

  const topicData = TOPICS.map(topic => {
    const list = tasks.filter(t => t.topic === topic);
    const done = list.filter(t => t.isDone).length;
    return { name: topic, Done: done, Pending: list.length - done };
  }).filter(d => d.Done + d.Pending > 0);

  // Deadline Alerts - deadlines in the next 15 days
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = (d) => Math.ceil((new Date(d).setHours(0, 0, 0, 0) - today) / (1000 * 60 * 60 * 24));
  const upcoming = jobs
    .filter(j => j.deadline && (j.status === 'Applied' || j.status === 'Interview'))
    .map(j => ({ ...j, left: daysLeft(j.deadline) }))
    .filter(j => j.left >= 0 && j.left <= 15)
    .sort((a, b) => a.left - b.left);
  const alertColor = (d) => d <= 3 ? 'danger' : d <= 7 ? 'warning' : 'primary';
  const leftText = (d) => d === 0 ? 'Due today!' : d === 1 ? 'Due tomorrow!' : `${d} days left`;

  // --- REMINDER SYSTEM: Pending Tasks ---
  const pendingTaskList = tasks.filter(t => !t.isDone);
  const totalNotifications = pendingTaskList.length + upcoming.length;

  return (
    <div className="container mt-4 pb-4">
      <div className="main-box d-flex justify-content-between align-items-center">
        <div><h2 className="fw-bold mb-0">Hello, {user.name || 'there'} 👋</h2><p className="text-muted mb-0">Here's how your placement prep is going.</p></div>
        <div className="d-flex align-items-center gap-2">
          {/* 🔔 BELL ICON - REMINDER SYSTEM */}
          <div onClick={() => setShowReminder(!showReminder)} style={{ cursor: 'pointer', fontSize: '26px', position: 'relative', background: '#f0f0f0', padding: '5px 12px', borderRadius: '50%' }}>
            🔔
            {totalNotifications > 0 && (
              <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', fontSize: '11px', padding: '2px 6px', borderRadius: '50%', fontWeight: 'bold' }}>
                {totalNotifications}
              </span>
            )}
          </div>
          <button className="btn btn-danger" onClick={logout}>Logout</button>
        </div>
      </div>

      {/* REMINDER DROPDOWN - Bell pe click karne pe khulega */}
      {showReminder && (
        <div className="main-box mt-3" style={{ background: '#fff3cd', border: '1px solid #ffc107' }}>
          <h5>🔔 Reminders & Notifications</h5>
          {totalNotifications === 0 ? (
            <p className="text-muted mb-0">No pending tasks! Sab complete hai 🎉</p>
          ) : (
            <>
              {pendingTaskList.map(t => (
                <p key={t._id} className="mb-1">⏰ Task Pending: <b>{t.title}</b> ({t.topic}) {t.dueDate ? `- Due: ${new Date(t.dueDate).toLocaleDateString()}` : ''}</p>
              ))}
              {upcoming.map(j => (
                <p key={j._id} className="mb-1">📅 Job Deadline: <b>{j.company}</b> - {j.role} - {leftText(j.left)}</p>
              ))}
            </>
          )}
        </div>
      )}

      <div className="row g-3">
        <div className="col-md-3"><div className="stat-card stat-1"><h5>💼 Total Jobs</h5><h1>{jobs.length}</h1><small>Applications</small></div></div>
        <div className="col-md-3"><div className="stat-card stat-2"><h5>📚 Total Tasks</h5><h1>{tasks.length}</h1><small>To Prepare</small></div></div>
        <div className="col-md-3"><div className="stat-card stat-3"><h5>✅ Tasks Done</h5><h1>{doneTasks}</h1><small>Completed</small></div></div>
        <div className="col-md-3"><div className="stat-card stat-4"><h5>⏳ Pending</h5><h1>{pendingTasks}</h1><small>Remaining</small></div></div>
      </div>

      <div className="row g-3 mt-0">
        <div className="col-md-4"><div className="main-box mt-0 text-center">
          <small className="text-muted fw-semibold">📬 Response Rate</small>
          <h2 className="fw-bold mb-0" style={{ color: '#667eea' }}>{responseRate}%</h2>
          <small className="text-muted">Got an interview or offer</small>
        </div></div>
        <div className="col-md-4"><div className="main-box mt-0 text-center">
          <small className="text-muted fw-semibold">🏆 Offer Rate</small>
          <h2 className="fw-bold mb-0" style={{ color: '#00C49F' }}>{offerRate}%</h2>
          <small className="text-muted">Applications that led to an offer</small>
        </div></div>
        <div className="col-md-4"><div className="main-box mt-0 text-center">
          <small className="text-muted fw-semibold">📉 Rejection Rate</small>
          <h2 className="fw-bold mb-0" style={{ color: '#FF8042' }}>{rejectionRate}%</h2>
          <small className="text-muted">Applications rejected</small>
        </div></div>
      </div>

      <div className="main-box mt-3">
        <h5>⏰ Upcoming Deadlines</h5>
        {upcoming.length === 0 ? (
          <p className="text-muted mb-0">No deadlines in the next 15 days 😌</p>
        ) : (
          upcoming.map(j => (
            <div key={j._id} className={`alert alert-${alertColor(j.left)} d-flex justify-content-between align-items-center py-2 mb-2`}>
              <span><b>{j.company}</b> - {j.role} <span className="badge bg-light text-dark ms-2">{j.status}</span></span>
              <span className="fw-bold">{new Date(j.deadline).toLocaleDateString()} · {leftText(j.left)}</span>
            </div>
          ))
        )}
      </div>

      <div className="main-box mt-3">
        <div className="d-flex justify-content-between"><h5>🎯 Overall Preparation Progress</h5><b>{progress}%</b></div>
        <div className="progress mt-2" style={{ height: '18px', borderRadius: '10px' }}>
          <div className="progress-bar" style={{ width: `${progress}%`, background: 'linear-gradient(90deg,#667eea,#764ba2)' }}></div>
        </div>
        <p className="text-muted mt-2 mb-0">{progress === 100 ? 'All tasks complete! 🎉' : progress > 50 ? 'Great work, more than halfway there!' : 'Good start, keep going!'}</p>
      </div>

      <div className="row g-3">
        <div className="col-md-6"><div className="main-box mt-0"><h5>Jobs by Status 📊</h5>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={jobData} dataKey="value" nameKey="name" outerRadius={85} label>
                {jobData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div></div>
        <div className="col-md-6"><div className="main-box mt-0"><h5>Tasks by Topic 📈</h5>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topicData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Done" fill="#00C49F" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Pending" fill="#FF8042" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div></div>
      </div>

      <div className="d-flex gap-3 mt-3">
        <Link to="/jobs" className="btn btn-primary flex-fill" style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)', border: 'none' }}>💼 Manage Jobs →</Link>
        <Link to="/tasks" className="btn btn-success flex-fill">✅ Manage Tasks →</Link>
      </div>
    </div>
  );
}