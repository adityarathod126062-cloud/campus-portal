import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    // 🔒 JWT Token bhej kar secure data mangna (Rubric Requirement)
    fetch('http://localhost:5000/api/complaints', {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then(data => {
        setComplaints(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  }, [token]);

  if (loading) return <p style={{ padding: '20px' }}>Loading data...</p>;

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Dashboard {role === 'admin' ? '- All Complaints (Admin)' : '- My Complaints (Student)'}</h2>
        {role === 'student' && (
          <Link to="/submit" style={{ 
            textDecoration: 'none', 
            background: '#003366', 
            color: 'white', 
            padding: '10px 15px', 
            borderRadius: '5px' 
          }}>+ New Complaint</Link>
        )}
      </div>
      
      <div className="complaint-list" style={{ marginTop: '20px' }}>
        {complaints.length === 0 ? (
          <p>No complaints found or Access Denied.</p>
        ) : (
          complaints.map((c) => (
            <div className="complaint-card" key={c._id} style={{ 
              border: '1px solid #ddd', 
              padding: '15px', 
              marginBottom: '10px', 
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
              <div className="complaint-info">
                <h3 style={{ margin: '0 0 10px 0' }}>{c.title}</h3>
                <p style={{ fontSize: '14px', color: '#666' }}>
                  Category: {c.category} {role === 'admin' && `| Student: ${c.studentName}`}
                </p>
                <span className="status-badge" style={{ 
                  backgroundColor: c.status?.includes('Resolved') ? '#dcfce7' : '#fef3c7',
                  color: c.status?.includes('Resolved') ? '#166534' : '#d97706',
                  display: 'inline-block', 
                  padding: '5px 12px',
                  borderRadius: '15px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  marginTop: '10px'
                }}>
                  {c.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}