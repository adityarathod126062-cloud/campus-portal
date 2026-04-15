import { useState, useEffect } from 'react';

interface Complaint {
  _id: string;
  studentName: string;
  title: string;
  category: string;
  status: string;
}

export default function Admin() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  // 🔒 Token lene ka function
  const getToken = () => localStorage.getItem('token');

  const fetchComplaints = () => {
    fetch('http://localhost:5000/api/complaints', {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    })
      .then(res => res.json())
      .then(data => setComplaints(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleResolve = async (id: string) => {
    await fetch(`http://localhost:5000/api/complaints/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}` 
      },
      body: JSON.stringify({ status: 'Resolved ✅' })
    });
    fetchComplaints(); 
  };

  const handleDelete = async (id: string) => {
    await fetch(`http://localhost:5000/api/complaints/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    fetchComplaints(); 
  };

  return (
    <div>
      <h2>🛡️ Admin Control Panel</h2>
      <p style={{ color: 'gray', marginBottom: '20px' }}>Manage all student complaints from here.</p>
      
      <div className="complaint-list">
        {complaints.length === 0 ? <p>No complaints. Good job!</p> : null}
        
        {complaints.map((c) => (
          <div className="complaint-card" key={c._id}>
            <div className="complaint-info">
              <h3>{c.title}</h3>
              <p style={{ margin: '5px 0' }}>Category: <b>{c.category}</b></p>
              <p style={{ margin: '0', fontSize: '0.9rem', color: 'gray' }}>Reported by: {c.studentName}</p>
              <span className="status-badge" style={{ 
                backgroundColor: c.status.includes('Resolved') ? '#dcfce7' : '#fef3c7',
                color: c.status.includes('Resolved') ? '#166534' : '#d97706',
                display: 'inline-block', marginTop: '10px'
              }}>
                {c.status}
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              {c.status.includes('Pending') && ( 
                <button 
                  onClick={() => handleResolve(c._id)}
                  style={{ background: '#22c55e', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Mark Resolve
                </button>
              )}
              <button 
                onClick={() => handleDelete(c._id)}
                style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}