import React from 'react';
import { useTransactions } from '../context/TransactionContext';
import SummaryCards from './SummaryCards';
import RecentTransactions from './RecentTransactions';

const SimpleDashboard = () => {
  const { 
    getTotalIncome, 
    getTotalExpenses, 
    getBalance, 
    getRecentTransactions 
  } = useTransactions();

  const totalIncome = getTotalIncome();
  const totalExpenses = getTotalExpenses();
  const balance = getBalance();
  const recentTransactions = getRecentTransactions();

  return (
    <div className="simple-dashboard">
      <div className="dashboard-header">
        <h2>Welcome to FinMate</h2>
        <p>Your personal finance overview</p>
      </div>
      
      <SummaryCards 
        totalIncome={totalIncome}
        totalExpenses={totalExpenses}
        balance={balance}
      />
      
      <RecentTransactions transactions={recentTransactions} />
      
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-btn primary">
            <i className="fas fa-plus"></i>
            Add Transaction
          </button>
          <button className="action-btn secondary">
            <i className="fas fa-chart-pie"></i>
            View Reports
          </button>
        </div>
      </div>
    </div>
  );
};

export default SimpleDashboard;
