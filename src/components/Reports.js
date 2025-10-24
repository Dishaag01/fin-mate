import React, { useMemo } from 'react';
import { useTransactions } from '../context/TransactionContext';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Reports = () => {
  const { 
    transactions, 
    getTotalIncome, 
    getTotalExpenses, 
    getBalance, 
    getCategoryTotals 
  } = useTransactions();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const monthlySummary = useMemo(() => {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const monthlyTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === currentMonth && 
             transactionDate.getFullYear() === currentYear;
    });

    const monthlyIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const monthlyExpenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return {
      income: monthlyIncome,
      expenses: monthlyExpenses,
      balance: monthlyIncome - monthlyExpenses,
      transactionCount: monthlyTransactions.length
    };
  }, [transactions]);

  const topCategories = useMemo(() => {
    const categoryTotals = getCategoryTotals();
    return Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
  }, [getCategoryTotals]);

  const spendingTrends = useMemo(() => {
    const currentDate = new Date();
    const months = [];
    const expenseData = [];

    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      months.push(monthName);

      const monthExpenses = transactions
        .filter(t => {
          const transactionDate = new Date(t.date);
          return transactionDate.getFullYear() === date.getFullYear() && 
                 transactionDate.getMonth() === date.getMonth() &&
                 t.type === 'expense';
        })
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      expenseData.push(monthExpenses);
    }

    return { months, expenseData };
  }, [transactions]);

  const trendsData = {
    labels: spendingTrends.months,
    datasets: [
      {
        label: 'Monthly Expenses',
        data: spendingTrends.expenseData,
        borderColor: 'rgb(220, 53, 69)',
        backgroundColor: 'rgba(220, 53, 69, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const trendsOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '$' + value.toFixed(0);
          }
        }
      }
    }
  };

  return (
    <div className="reports-section">
      <h2>Financial Reports</h2>
      <div className="reports-grid">
        <div className="report-card">
          <h3>Monthly Summary</h3>
          <div className="report-content">
            <div className="summary-item">
              <span>Total Income:</span>
              <span style={{ color: '#28a745', fontWeight: 'bold' }}>
                {formatCurrency(monthlySummary.income)}
              </span>
            </div>
            <div className="summary-item">
              <span>Total Expenses:</span>
              <span style={{ color: '#dc3545', fontWeight: 'bold' }}>
                {formatCurrency(monthlySummary.expenses)}
              </span>
            </div>
            <div className="summary-item">
              <span>Balance:</span>
              <span style={{ 
                color: monthlySummary.balance >= 0 ? '#28a745' : '#dc3545', 
                fontWeight: 'bold' 
              }}>
                {formatCurrency(monthlySummary.balance)}
              </span>
            </div>
            <div className="summary-item">
              <span>Transactions:</span>
              <span>{monthlySummary.transactionCount}</span>
            </div>
          </div>
        </div>

        <div className="report-card">
          <h3>Top Categories</h3>
          <div className="report-content">
            {topCategories.length > 0 ? (
              topCategories.map(([category, amount]) => (
                <div key={category} className="category-item">
                  <span className="category-name">
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </span>
                  <span className="category-amount">
                    {formatCurrency(amount)}
                  </span>
                </div>
              ))
            ) : (
              <p>No expense data available</p>
            )}
          </div>
        </div>

        <div className="report-card">
          <h3>Spending Trends</h3>
          <Line data={trendsData} options={trendsOptions} />
        </div>
      </div>
    </div>
  );
};

export default Reports;
