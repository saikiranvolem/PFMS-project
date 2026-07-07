import React, { useState, useEffect } from 'react';

function Dashboard({ user }) {
  const [data, setData] = useState({
    balance: 0,
    transactions: [],
    bills: [],
    expenseBreakdown: [],
    totalIncome: 0,
    totalExpense: 0
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch all data simultaneously
        const [accRes, txnRes, billRes] = await Promise.all([
          fetch(`http://127.0.0.1:8000/accounts/${user.user_id}`),
          fetch(`http://127.0.0.1:8000/transactions/${user.user_id}`),
          fetch(`http://127.0.0.1:8000/bills/${user.user_id}`)
        ]);

        const accounts = await accRes.json();
        const transactions = await txnRes.json();
        const bills = await billRes.json();

        // 1. Calculate Total Balance
        const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

        // 2. Calculate Expense Breakdown & Income vs Expense
        const expenseMap = {};
        let totalExp = 0;
        let totalInc = 0;

        transactions.forEach(txn => {
          if (txn.transactionType === 'Debit') {
            // Group expenses by their goal/category
            expenseMap[txn.goal_name] = (expenseMap[txn.goal_name] || 0) + txn.amount;
            totalExp += txn.amount;
          } else if (txn.transactionType === 'Credit') {
            totalInc += txn.amount;
          }
        });

        // Convert grouped expenses into percentages
        const breakdown = Object.keys(expenseMap).map(key => ({
          category: key,
          percentage: totalExp > 0 ? ((expenseMap[key] / totalExp) * 100).toFixed(1) : 0
        }));

        setData({
          balance: totalBalance,
          transactions: transactions.reverse(), // Put newest transactions at the top
          bills: bills,
          expenseBreakdown: breakdown,
          totalIncome: totalInc,
          totalExpense: totalExp
        });

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };

    fetchDashboardData();
  }, [user.user_id]);

  // Calculate Bar Heights for the Graph (Max height 120px)
  const maxAmount = Math.max(data.totalIncome, data.totalExpense, 1); // Avoid dividing by zero
  const incomeHeight = (data.totalIncome / maxAmount) * 120;
  const expenseHeight = (data.totalExpense / maxAmount) * 120;

  return (
    <div className="page-container">
      <div className="header-flex">
        <h2>Hi, {user.username}</h2>
      </div>
      
      <div className="dashboard-grid">
        
        {/* Total Balance Card */}
        <div className="dash-card">
          <h3>Total Balance</h3>
          <h2 style={{ fontSize: '2.5rem', color: '#4f46e5' }}>${data.balance.toFixed(2)}</h2>
        </div>

        {/* Expense Breakdown Card */}
        <div className="dash-card">
          <h3>Expense Breakdown</h3>
          {data.expenseBreakdown.length > 0 ? (
            <ul className="dash-list">
              {data.expenseBreakdown.map((item, index) => (
                <li key={index}><strong>{item.category}:</strong> {item.percentage}%</li>
              ))}
            </ul>
          ) : (
            <p>No expenses recorded yet.</p>
          )}
        </div>

        {/* Upcoming Bills Card */}
        <div className="dash-card">
          <h3>Upcoming Bills</h3>
          {data.bills.length > 0 ? (
            <ul className="dash-list">
              {data.bills.slice(0, 3).map(bill => (
                <li key={bill.id}>
                  <strong>{bill.billname}</strong>: ${bill.amount} <br/>
                  <span style={{ fontSize: '12px', color: 'gray' }}>Due: {bill.duedate}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No immediate bills due.</p>
          )}
        </div>

        {/* Recent Transactions Card */}
        <div className="dash-card wide">
          <h3>Recent Transactions</h3>
          {data.transactions.length > 0 ? (
            <table className="data-table" style={{ marginTop: '10px' }}>
              <tbody>
                {data.transactions.slice(0, 4).map(txn => (
                  <tr key={txn.id}>
                    <td>{txn.date}</td>
                    <td><strong>{txn.goal_name}</strong></td>
                    <td style={{ color: txn.transactionType === 'Credit' ? 'green' : 'red', fontWeight: 'bold' }}>
                      {txn.transactionType === 'Credit' ? '+' : '-'}${txn.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>You have no recent transactions.</p>
          )}
        </div>

        {/* Income vs Expense Graph */}
        <div className="dash-card wide">
          <h3>Income vs Expense Graph</h3>
          <div className="bar-graph-container">
            <div className="bar-group">
              <div className="bar income-bar" style={{ height: `${incomeHeight}px` }}></div>
              <span>Income (${data.totalIncome})</span>
            </div>
            <div className="bar-group">
              <div className="bar expense-bar" style={{ height: `${expenseHeight}px` }}></div>
              <span>Expense (${data.totalExpense})</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;