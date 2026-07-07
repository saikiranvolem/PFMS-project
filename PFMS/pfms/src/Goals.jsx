import React, { useState, useEffect } from 'react';

function Goals({ user }) {
  const [goals, setGoals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ goalName: '', targetAmount: '' });

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/goals/${user.user_id}`).then(res => res.json()).then(setGoals);
  }, [user.user_id]);

  const handleClose = () => { setShowModal(false); setEditId(null); setFormData({ goalName: '', targetAmount: '' }); };

  const handleEdit = (goal) => {
    setFormData({ goalName: goal.goalName, targetAmount: goal.amount });
    setEditId(goal.id); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, targetAmount: parseFloat(formData.targetAmount), user_id: user.user_id };
    const url = editId ? `http://127.0.0.1:8000/goals/${editId}` : 'http://127.0.0.1:8000/goals';
    await fetch(url, { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    handleClose(); window.location.reload();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this goal?")) {
      await fetch(`http://127.0.0.1:8000/goals/${id}`, { method: 'DELETE' });
      setGoals(goals.filter(g => g.id !== id));
    }
  };

  return (
    <div className="page-container">
      <div className="header-flex"><h2>My Goals</h2><button className="primary-btn" onClick={() => setShowModal(true)}>Add Goal</button></div>
      
      <div className="card-list">
        {goals.map(goal => (
          <div key={goal.id} className="dash-card" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: '15px', right: '15px', display: 'flex', gap: '8px' }}>
              <button onClick={() => handleEdit(goal)} style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', border: 'none', borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer' }}>✎</button>
              <button onClick={() => handleDelete(goal.id)} style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: 'none', borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer' }}>✕</button>
            </div>
            <h3 style={{ marginTop: '5px' }}>{goal.goalName}</h3>
            <h2 style={{ color: '#10b981' }}>Target: ${goal.amount}</h2>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content"><span className="close-btn" onClick={handleClose}>×</span>
            <h3>{editId ? "Edit Goal" : "Set New Goal"}</h3>
            <form onSubmit={handleSubmit} className="modal-form">
              <input placeholder="Goal Name" value={formData.goalName} onChange={e => setFormData({...formData, goalName: e.target.value})} required />
              <input placeholder="Target Amount" type="number" value={formData.targetAmount} onChange={e => setFormData({...formData, targetAmount: e.target.value})} required />
              <button type="submit" className="submit-btn">{editId ? "Save Changes" : "Submit"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default Goals;