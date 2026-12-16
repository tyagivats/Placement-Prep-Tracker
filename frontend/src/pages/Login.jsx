import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isRegister ? '/auth/register' : '/auth/login';
      const body = isRegister ? { name, ...form } : form;
      const res = await api.post(url, body);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.msg || 'Something went wrong');
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <div className="row w-100 glass-card overflow-hidden" style={{ maxWidth: '900px' }}>
        <div className="col-md-6 d-flex flex-column justify-content-center text-white p-5" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
          <h1 style={{ fontSize: '36px', fontWeight: '800' }}>🎯 Placement<br />Prep Tracker</h1>
          <p className="mt-3" style={{ opacity: 0.9 }}>Track your entire placement journey in one place.</p>
          <div className="mt-4">
            <p>✅ Track job applications and their status</p>
            <p>📚 Manage DSA, Aptitude and core subject tasks</p>
            <p>⏰ Never miss an application deadline</p>
            <p>📊 See your progress with charts and analytics</p>
          </div>
        </div>
        <div className="col-md-6 p-5">
          <h3 className="fw-bold">{isRegister ? 'Create Account ✨' : 'Welcome Back! 👋'}</h3>
          <p className="text-muted">{isRegister ? 'Sign up to start tracking your prep' : 'Log in to continue'}</p>
          <form onSubmit={handleSubmit} className="mt-4">
            {isRegister && <input className="form-control my-3" placeholder="👤 Full Name" value={name} onChange={e => setName(e.target.value)} required />}
            <input className="form-control my-3" placeholder="📧 Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            <input className="form-control my-3" placeholder="🔒 Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            <button className="btn btn-primary w-100 mt-2" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', padding: '12px' }}>{isRegister ? 'Register →' : 'Login →'}</button>
          </form>
          <p className="text-center mt-4" style={{ cursor: 'pointer', color: '#667eea', fontWeight: '600' }} onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
          </p>
          <p className="text-center text-muted small mt-3">Demo account: piku@test.com / 123456</p>
        </div>
      </div>
    </div>
  );
}