import React, { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';

const SimpleTransactions = () => {
  const { transactions, deleteTransaction } = useTransactions();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    type: '',
    amount: '',
    description: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.type && formData.amount && formData.description && formData.category) {
      // This would normally call addTransaction from context
      alert('Transaction added successfully! (Demo mode)');
      setFormData({
        type: '',
        amount: '',
        description: '',
        category: '',
        date: new Date().toISOString().split('T')[0]
      });
      setShowAddForm(false);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(id);
    }
  };

  return (
    <div className="simple-transactions">
      <div className="transactions-header">
        <h2>Transaction Management</h2>
        <button 
          className="add-transaction-btn"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <i className="fas fa-plus"></i>
          {showAddForm ? 'Cancel' : 'Add Transaction'}
        </button>
      </div>

      {showAddForm && (
        <div className="add-transaction-form">
          <h3>Add New Transaction</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Type</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Enter description"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>
                  {formData.type === 'income' ? (
                    <option value="income">Income</option>
                  ) : (
                    <>
                      <option value="food">Food & Dining</option>
                      <option value="travel">Travel & Transport</option>
                      <option value="rent">Rent & Housing</option>
                      <option value="entertainment">Entertainment</option>
                      <option value="shopping">Shopping</option>
                      <option value="utilities">Utilities</option>
                      <option value="healthcare">Healthcare</option>
                      <option value="other">Other</option>
                    </>
                  )}
                </select>
              </div>
              
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="submit-btn">
              <i className="fas fa-check"></i>
              Add Transaction
            </button>
          </form>
        </div>
      )}

      <div className="transactions-list">
        <h3>All Transactions</h3>
        {transactions.length === 0 ? (
          <div className="no-transactions">
            <i className="fas fa-receipt"></i>
            <p>No transactions yet</p>
            <p>Add your first transaction to get started!</p>
          </div>
        ) : (
          <div className="transaction-items">
            {transactions.map(transaction => (
              <div key={transaction.id} className="transaction-item">
                <div className="transaction-info">
                  <div className="transaction-description">
                    {transaction.description}
                  </div>
                  <div className="transaction-details">
                    <span className="transaction-category">
                      {transaction.category}
                    </span>
                    <span className="transaction-date">
                      {formatDate(transaction.date)}
                    </span>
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
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleTransactions;
