import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
// 👇 YAHAN CAPITAL 'P' KAR DIYA HAI 👇
import Home from './Pages/Home';
import Submit from './Pages/Submit';
import Admin from './Pages/Admin';
import './App.css';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [role, setRole] = useState(localStorage.getItem('role') || '');
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authPass, setAuthPass] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isRegistering ? '/api/register' : '/api/login';
    
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authName, password: authPass })
      });
      const data = await res.json();

      if (res.ok) {
        if (isRegistering) {
          alert("Account created! You can now login.");
          setIsRegistering(false);
          setAuthPass('');
        } else {
          setToken(data.token); setUsername(data.username); setRole(data.role);
          localStorage.setItem('token', data.token);
          localStorage.setItem('username', data.username);
          localStorage.setItem('role', data.role);
        }
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const logout = () => {
    setToken(''); setUsername(''); setRole('');
    localStorage.clear();
  };

  // --- LOGIN SCREEN ---
  if (!token) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f3f4f6' }}>
        <form onSubmit={handleAuth} style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', textAlign: 'center', width: '300px' }}>
          <h2 style={{ color: '#4f46e5', marginTop: 0 }}>{isRegistering ? 'Student Register' : 'Campus Login'}</h2>
          <p style={{ color: 'gray', fontSize: '0.9rem', marginBottom: '20px' }}>
            {isRegistering ? 'Register as "admin" for admin rights' : 'Login to manage complaints'}
          </p>
          <input type="text" placeholder="Username" required value={authName} onChange={e => setAuthName(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '15px', boxSizing: 'border-box' }} />
          <input type="password" placeholder="Password" required value={authPass} onChange={e => setAuthPass(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '15px', boxSizing: 'border-box' }} />
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            {isRegistering ? 'Register' : 'Login'}
          </button>
          <p onClick={() => setIsRegistering(!isRegistering)} style={{ color: '#4f46e5', cursor: 'pointer', fontSize: '0.9rem', marginTop: '15px' }}>
            {isRegistering ? 'Already have an account? Login' : "New student? Register"}
          </p>
        </form>
      </div>
    );
  }

  // --- SECURE CAMPUS PORTAL ---
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <h1>🎓 Campus Portal <span style={{fontSize:'1rem', fontWeight:'normal'}}>({role})</span></h1>
          <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <Link to="/">Dashboard</Link>
            <Link to="/submit">Submit Issue</Link>
            {/* SIRF ADMIN KO DIKHEGA */}
            {role === 'admin' && <Link to="/admin" style={{ background: '#ef4444', color: 'white' }}>Admin Panel</Link>}
            <button onClick={logout} style={{ background: 'transparent', border: '1px solid white', color: 'white', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/submit" element={<Submit />} />
            {role === 'admin' && <Route path="/admin" element={<Admin />} />}
          </Routes>
        </main>
      </div>
    </Router>
  );
}