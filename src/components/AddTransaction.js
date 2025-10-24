import React, { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';

const AddTransaction = () => {
  const { addTransaction } = useTransactions();
  const [formData, setFormData] = useState({
    type: '',
    amount: '',
    description: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-update category options based on type
    if (name === 'type') {
      setFormData(prev => ({
        ...prev,
        category: ''
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.type || !formData.amount || !formData.description || !formData.category) {
      alert('Please fill in all fields');
      return;
    }

    const transaction = {
      ...formData,
      amount: parseFloat(formData.amount)
    };

    addTransaction(transaction);
    
    // Reset form
    setFormData({
      type: '',
      amount: '',
      description: '',
      category: '',
      date: new Date().toISOString().split('T')[0]
    });

    alert('Transaction added successfully!');
  };

  const getCategoryOptions = () => {
    if (formData.type === 'income') {
      return (
        <option value="income">Income</option>
      );
    } else if (formData.type === 'expense') {
      return (
        <>
          <option value="food">Food</option>
          <option value="transportation">Transportation</option>
          <option value="entertainment">Entertainment</option>
          <option value="utilities">Utilities</option>
          <option value="shopping">Shopping</option>
          <option value="healthcare">Healthcare</option>
          <option value="other">Other</option>
        </>
      );
    } else {
      return (
        <option value="">Select Category</option>
      );
    }
  };

  return (
    <div className="add-transaction-form">
      <h2>Add New Transaction</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="type">Transaction Type</label>
          <select
            id="type"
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
          <label htmlFor="amount">Amount</label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            step="0.01"
            min="0"
            required
            placeholder="0.00"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <input
            type="text"
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            placeholder="Enter description"
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            {getCategoryOptions()}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            type="date"
            id="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="submit-btn">
          <i className="fas fa-plus"></i> Add Transaction
        </button>
      </form>
    </div>
  );
};

export default AddTransaction;
