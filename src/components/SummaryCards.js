import React from 'react';

const SummaryCards = ({ totalIncome, totalExpenses, balance }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="summary-cards">
      <div className="card income-card">
        <div className="card-icon">
          <i className="fas fa-arrow-up"></i>
        </div>
        <div className="card-content">
          <h3>Total Income</h3>
          <p className="amount">{formatCurrency(totalIncome)}</p>
        </div>
      </div>
      
      <div className="card expense-card">
        <div className="card-icon">
          <i className="fas fa-arrow-down"></i>
        </div>
        <div className="card-content">
          <h3>Total Expenses</h3>
          <p className="amount">{formatCurrency(totalExpenses)}</p>
        </div>
      </div>
      
      <div className="card balance-card">
        <div className="card-icon">
          <i className="fas fa-wallet"></i>
        </div>
        <div className="card-content">
          <h3>Balance</h3>
          <p className="amount" style={{ 
            color: balance >= 0 ? '#28a745' : '#dc3545' 
          }}>
            {formatCurrency(balance)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SummaryCards;
