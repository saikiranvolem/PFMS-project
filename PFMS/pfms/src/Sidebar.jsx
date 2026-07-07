import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">FinTrack</div>
      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "active-link" : ""}>Dashboard</NavLink>
        <NavLink to="/accounts">Balances / Accounts</NavLink>
        <NavLink to="/transactions">Transactions</NavLink>
        <NavLink to="/bills">Bills</NavLink>
        <NavLink to="/goals">Goals</NavLink>
      </nav>
    </div>
  );
}

export default Sidebar;