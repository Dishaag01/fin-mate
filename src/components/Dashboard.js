import React from 'react';
import { useTransactions } from '../context/TransactionContext';
import SummaryCards from './SummaryCards';
import MonthlyChart from './MonthlyChart';
import CategoryChart from './CategoryChart';
import RecentTransactions from './RecentTransactions';

const Dashboard = () => {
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
    <div className="dashboard-grid">
      <SummaryCards 
        totalIncome={totalIncome}
        totalExpenses={totalExpenses}
        balance={balance}
      />
      
      <div className="charts-section">
        <MonthlyChart />
        <CategoryChart />
      </div>
      
      <RecentTransactions transactions={recentTransactions} />
    </div>
  );
};

export default Dashboard;
