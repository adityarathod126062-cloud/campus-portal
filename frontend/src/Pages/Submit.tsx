import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Submit() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('WiFi');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const token = localStorage.getItem('token');

    try {
      const response = await fetch('http://localhost:5000/api/complaints', {
        method: 'POST',
        // 🔒 Headers mein Token bhej rahe hain
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, category })
      });
      
      if (response.ok) {
        navigate('/'); // Save hote hi Home par jao
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Something went wrong!");
      }
    } catch (error) {
      console.error("Error saving data:", error);
    }
  };

  return (
    <div>
      <h2>Report an Issue</h2>
      <form className="complaint-form" onSubmit={handleSubmit} style={{ flexDirection: 'column' }}>
        <label>Issue Description</label>
        <input 
          type="text" 
          className="input-field"
          placeholder="What is the issue?" 
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        
        <label style={{ marginTop: '10px' }}>Category</label>
        <select 
          className="select-field"
          value={category} 
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="WiFi">WiFi</option>
          <option value="Cleanliness">Cleanliness</option>
          <option value="Infrastructure">Infrastructure</option>
          <option value="Canteen">Canteen</option>
        </select>
        
        <button type="submit" className="submit-btn" style={{ marginTop: '20px' }}>Submit Complaint</button>
      </form>
    </div>
  );
}