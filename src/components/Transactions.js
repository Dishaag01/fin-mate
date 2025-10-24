import React, { useState, useMemo } from 'react';
import { useTransactions } from '../context/TransactionContext';

const Transactions = () => {
  const { transactions, deleteTransaction } = useTransactions();
  const [categoryFilter, setCategoryFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(transaction => {
      const matchesCategory = !categoryFilter || transaction.category === categoryFilter;
      const matchesType = !typeFilter || transaction.type === typeFilter;
      return matchesCategory && matchesType;
    });
  }, [transactions, categoryFilter, typeFilter]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(id);
    }
  };

  if (transactions.length === 0) {
    return (
      <div>
        <div className="transactions-header">
          <h2>All Transactions</h2>
        </div>
        <div className="transactions-list">
          <p className="no-data">No transactions found.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="transactions-header">
        <h2>All Transactions</h2>
        <div className="filter-controls">
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="income">Income</option>
            <option value="food">Food</option>
            <option value="transportation">Transportation</option>
            <option value="entertainment">Entertainment</option>
            <option value="utilities">Utilities</option>
            <option value="shopping">Shopping</option>
            <option value="healthcare">Healthcare</option>
            <option value="other">Other</option>
          </select>
          <select 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>
      </div>
      
      <div className="transactions-list">
        {filteredTransactions.map(transaction => (
          <div key={transaction.id} className="transaction-item">
            <div className="transaction-info">
              <div className="transaction-description">
                {transaction.description}
              </div>
              <div className="transaction-category">
                {transaction.category}
              </div>
              <div className="transaction-date">
                {formatDate(transaction.date)}
              </div>
            </div>
            <div className="transaction-actions">
              <div className={`transaction-amount ${transaction.type}`}>
                {transaction.type === 'income' ? '+' : '-'}
                {formatCurrency(transaction.amount)}
              </div>
              <button 
                className="delete-btn"
                onClick={() => handleDelete(transaction.id)}
                title="Delete transaction"
              >
                <i className="fas fa-trash"></i>
              </button>
            </div>
          </div>
        ))}
        
        {filteredTransactions.length === 0 && (
          <p className="no-data">No transactions match the selected filters.</p>
        )}
      </div>
    </div>
  );
};

export default Transactions;
