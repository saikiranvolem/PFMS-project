import React, { useState, useEffect } from 'react';

function Bills({ user }) {
  const [bills, setBills] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ billName: '', itemDescription: '', dueDate: '', amount: '' });

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/bills/${user.user_id}`).then(res => res.json()).then(setBills);
  }, [user.user_id]);

  const handleClose = () => { setShowModal(false); setEditId(null); setFormData({ billName: '', itemDescription: '', dueDate: '', amount: '' }); };

  const handleEdit = (bill) => {
    setFormData({ billName: bill.billname, itemDescription: bill.itemdesc, dueDate: bill.duedate, amount: bill.amount });
    setEditId(bill.id); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, amount: parseFloat(formData.amount), user_id: user.user_id };
    const url = editId ? `http://127.0.0.1:8000/bills/${editId}` : 'http://127.0.0.1:8000/bills';
    await fetch(url, { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    handleClose(); window.location.reload();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this bill?")) {
      await fetch(`http://127.0.0.1:8000/bills/${id}`, { method: 'DELETE' });
      setBills(bills.filter(b => b.id !== id));
    }
  };

  return (
    <div className="page-container">
      <div className="header-flex"><h2>Upcoming Bills</h2><button className="primary-btn" onClick={() => setShowModal(true)}>Add Bill</button></div>
      <table className="data-table">
        <thead><tr><th>Bill Name</th><th>Description</th><th>Due Date</th><th>Amount</th><th>Actions</th></tr></thead>
        <tbody>
          {bills.map(bill => (
            <tr key={bill.id}>
              <td>{bill.billname}</td><td>{bill.itemdesc}</td><td>{bill.duedate}</td><td>${bill.amount}</td>
              <td style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => handleEdit(bill)} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontSize: '16px' }}>✎</button>
                <button onClick={() => handleDelete(bill.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}>✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content"><span className="close-btn" onClick={handleClose}>×</span>
            <h3>{editId ? "Edit Bill" : "Add New Bill"}</h3>
            <form onSubmit={handleSubmit} className="modal-form">
              <input placeholder="Bill Name" value={formData.billName} onChange={e => setFormData({...formData, billName: e.target.value})} required />
              <input placeholder="Item Description" value={formData.itemDescription} onChange={e => setFormData({...formData, itemDescription: e.target.value})} required />
              <input type="date" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} required />
              <input placeholder="Amount" type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
              <button type="submit" className="submit-btn">{editId ? "Save Changes" : "Submit"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default Bills;