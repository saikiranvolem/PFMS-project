import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './Auth';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import Accounts from './Accounts';
import Transactions from './Transactions';
import Bills from './Bills';
import Goals from './Goals';
import './App.css';

function App() {
  const [user, setUser] = useState(null); // stores { user_id, username }

  return (
    <BrowserRouter>
      <div className="app-container">
        {!user ? (
          <Routes>
            <Route path="*" element={<Auth setUser={setUser} />} />
          </Routes>
        ) : (
          <div className="dashboard-layout">
            <Sidebar />
            <div className="main-content">
              <Routes>
                <Route path="/dashboard" element={<Dashboard user={user} />} />
                <Route path="/accounts" element={<Accounts user={user} />} />
                <Route path="/transactions" element={<Transactions user={user} />} />
                <Route path="/bills" element={<Bills user={user} />} />
                <Route path="/goals" element={<Goals user={user} />} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
              </Routes>
            </div>
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;