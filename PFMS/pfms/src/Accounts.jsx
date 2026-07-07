import React, { useState, useEffect } from 'react';

function Accounts({ user }) {
  const [accounts, setAccounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editAccountId, setEditAccountId] = useState(null); 
  const [formData, setFormData] = useState({ cardName: '', cardNumber: '', cardType: 'Debit', expiryDate: '', cvv: '', amount: '' });

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/accounts/${user.user_id}`)
      .then(res => res.json())
      .then(setAccounts);
  }, [user.user_id]);

  const handleCloseModal = () => {
    setShowModal(false);
    setEditAccountId(null);
    setFormData({ cardName: '', cardNumber: '', cardType: 'Debit', expiryDate: '', cvv: '', amount: '' });
  };

  const handleEdit = (acc) => {
    setFormData({
      cardName: acc.accountName || '',
      cardNumber: acc.accountNumber || '',
      cardType: acc.cardType || 'Debit',
      expiryDate: '12/30', // Dummy date to bypass the browser's 'required' block
      cvv: acc.CVV || '',
      amount: acc.balance || 0
    });
    setEditAccountId(acc.id); 
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // BUG FIX: Ensure CVV and Amount are ALWAYS valid numbers before sending to Python
    const safeCvv = parseInt(formData.cvv) || 0;
    const safeAmount = parseFloat(formData.amount) || 0;

    const payload = { 
      ...formData, 
      cvv: safeCvv, 
      amount: safeAmount, 
      user_id: user.user_id 
    };

    try {
      let res;
      if (editAccountId) {
        // UPDATE Existing Account
        res = await fetch(`http://127.0.0.1:8000/accounts/${editAccountId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // CREATE New Account
        res = await fetch('http://127.0.0.1:8000/accounts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      // BUG FIX: Check if the backend accepted it BEFORE refreshing the page!
      if (res.ok) {
        handleCloseModal();
        window.location.reload(); 
      } else {
        // If FastAPI rejects it, show the exact error on the screen
        const errorData = await res.json();
        alert("Backend Error: " + JSON.stringify(errorData.detail));
      }
    } catch (error) {
      alert("Network Error: Make sure your FastAPI backend terminal is running!");
    }
  };

  const handleDelete = async (accountId) => {
    const confirmDelete = window.confirm("Are you sure you want to remove this card?");
    if (confirmDelete) {
      const res = await fetch(`http://127.0.0.1:8000/accounts/${accountId}`, { method: 'DELETE' });
      if (res.ok) setAccounts(accounts.filter(acc => acc.id !== accountId));
    }
  };

  return (
    <div className="page-container">
      <div className="header-flex">
        <h2>Balances</h2>
        <button className="primary-btn" onClick={() => { handleCloseModal(); setShowModal(true); }}>
          Add Account
        </button>
      </div>

      <div className="card-list">
        {accounts.map(acc => (
          <div key={acc.id} className="credit-card">
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0 }}>{acc.accountName}</h4>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '14px', fontStyle: 'italic', opacity: 0.8, marginRight: '10px' }}>{acc.cardType}</span>
                
                <button 
                  onClick={() => handleEdit(acc)} 
                  style={{ 
                    background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', border: '1px solid #38bdf8', 
                    borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer', 
                    display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '12px'
                  }}
                  title="Edit Card"
                >
                  ✎
                </button>

                <button 
                  onClick={() => handleDelete(acc.id)} 
                  style={{ 
                    background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: '1px solid #ef4444', 
                    borderRadius: '50%', width: '26px', height: '26px', cursor: 'pointer', fontWeight: 'bold',
                    display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '12px'
                  }}
                  title="Remove Card"
                >
                  ✕
                </button>
              </div>
            </div>

            <p style={{ letterSpacing: '2px', marginTop: '25px', marginBottom: '20px' }}>
              **** **** **** {acc.accountNumber ? acc.accountNumber.slice(-4) : "0000"}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <h2 style={{ margin: 0, color: '#38bdf8' }}>${acc.balance}</h2>
              <span style={{ fontSize: '13px', opacity: 0.7 }}>CVV: {acc.CVV || "***"}</span>
            </div>

          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <span className="close-btn" onClick={handleCloseModal}>×</span>
            <h3>{editAccountId ? "Edit Account" : "Add Account"}</h3>
            
            <form onSubmit={handleSubmit} className="modal-form">
              <input placeholder="Card Number" value={formData.cardNumber} onChange={e => setFormData({...formData, cardNumber: e.target.value})} required />
              <input placeholder="Card Name" value={formData.cardName} onChange={e => setFormData({...formData, cardName: e.target.value})} required />
              
              <select value={formData.cardType} onChange={e => setFormData({...formData, cardType: e.target.value})}>
                <option value="Debit">Debit</option>
                <option value="Credit">Credit</option>
              </select>

              <input placeholder="Expiry Date (MM/YY)" value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})} required />
              <input placeholder="CVV" type="number" value={formData.cvv} onChange={e => setFormData({...formData, cvv: e.target.value})} required />
              <input placeholder="Amount" type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
              
              <button type="submit" className="submit-btn">{editAccountId ? "Save Changes" : "Submit"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Accounts;