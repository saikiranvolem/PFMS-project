import React, { useState, useEffect } from 'react';

function Transactions({ user }) {
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ accountName: '', goal: '', paymentType: 'Credit', dateOfPayment: '', amount: '' });

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/transactions/${user.user_id}`).then(res => res.json()).then(setTransactions);
  }, [user.user_id]);

  const handleClose = () => { setShowModal(false); setEditId(null); setFormData({ accountName: '', goal: '', paymentType: 'Credit', dateOfPayment: '', amount: '' }); };

  const handleEdit = (txn) => {
    setFormData({ accountName: txn.accountName, goal: txn.goal_name, paymentType: txn.transactionType, dateOfPayment: txn.date, amount: txn.amount });
    setEditId(txn.id); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...formData, amount: parseFloat(formData.amount), user_id: user.user_id };
    const url = editId ? `http://127.0.0.1:8000/transactions/${editId}` : 'http://127.0.0.1:8000/transactions';
    await fetch(url, { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    handleClose(); window.location.reload();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this transaction?")) {
      await fetch(`http://127.0.0.1:8000/transactions/${id}`, { method: 'DELETE' });
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  return (
    <div className="page-container">
      <div className="header-flex"><h2>Transaction Table</h2><button className="primary-btn" onClick={() => setShowModal(true)}>Add Transaction</button></div>
      <table className="data-table">
        <thead><tr><th>Type</th><th>Account</th><th>Goal</th><th>Date</th><th>Amount</th><th>Actions</th></tr></thead>
        <tbody>
          {transactions.map(txn => (
            <tr key={txn.id}>
              <td>{txn.transactionType}</td><td>{txn.accountName}</td><td>{txn.goal_name}</td><td>{txn.date}</td><td>${txn.amount}</td>
              <td style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => handleEdit(txn)} style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontSize: '16px' }}>✎</button>
                <button onClick={() => handleDelete(txn.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}>✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content"><span className="close-btn" onClick={handleClose}>×</span>
            <h3>{editId ? "Edit Transaction" : "Add Transaction"}</h3>
            <form onSubmit={handleSubmit} className="modal-form">
              <input placeholder="Account Name" value={formData.accountName} onChange={e => setFormData({...formData, accountName: e.target.value})} required />
              <input placeholder="Goal Reference" value={formData.goal} onChange={e => setFormData({...formData, goal: e.target.value})} required />
              <select value={formData.paymentType} onChange={e => setFormData({...formData, paymentType: e.target.value})}><option>Credit</option><option>Debit</option></select>
              <input type="date" value={formData.dateOfPayment} onChange={e => setFormData({...formData, dateOfPayment: e.target.value})} required />
              <input placeholder="Amount" type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
              <button type="submit" className="submit-btn">{editId ? "Save Changes" : "Submit"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export default Transactions;