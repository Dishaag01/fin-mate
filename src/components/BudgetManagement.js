import React, { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';

const BudgetManagement = () => {
  const { 
    budgets, 
    setBudget, 
    getBudgetStatus, 
    getOverBudgetCategories,
    getCategoryTotals 
  } = useTransactions();
  
  const [newBudget, setNewBudget] = useState({ category: '', amount: '' });
  const [editingCategory, setEditingCategory] = useState(null);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleSetBudget = (e) => {
    e.preventDefault();
    if (newBudget.category && newBudget.amount > 0) {
      setBudget(newBudget.category, newBudget.amount);
      setNewBudget({ category: '', amount: '' });
    }
  };

  const handleUpdateBudget = (category, amount) => {
    setBudget(category, amount);
    setEditingCategory(null);
  };

  const categories = [
    'food', 'transportation', 'entertainment', 'utilities', 
    'shopping', 'healthcare', 'other'
  ];

  const overBudgetCategories = getOverBudgetCategories();
  const categoryTotals = getCategoryTotals();

  return (
    <div className="budget-management">
      <h2>Budget Management</h2>
      
      {/* Budget Alerts */}
      {overBudgetCategories.length > 0 && (
        <div className="budget-alerts">
          <h3>⚠️ Budget Alerts</h3>
          {overBudgetCategories.map(({ category, budget, spent, percentage }) => (
            <div key={category} className="alert-card over-budget">
              <div className="alert-content">
                <h4>{category.charAt(0).toUpperCase() + category.slice(1)}</h4>
                <p>You've exceeded your budget by {formatCurrency(spent - budget)}</p>
                <div className="budget-bar">
                  <div 
                    className="budget-progress over-budget" 
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
                <p className="budget-stats">
                  Budget: {formatCurrency(budget)} | Spent: {formatCurrency(spent)} 
                  ({percentage.toFixed(0)}%)
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Set New Budget */}
      <div className="set-budget-section">
        <h3>Set Budget</h3>
        <form onSubmit={handleSetBudget} className="budget-form">
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={newBudget.category}
              onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
              required
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="amount">Monthly Budget</label>
            <input
              type="number"
              id="amount"
              value={newBudget.amount}
              onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
              step="0.01"
              min="0"
              required
              placeholder="0.00"
            />
          </div>
          <button type="submit" className="submit-btn">
            Set Budget
          </button>
        </form>
      </div>

      {/* Current Budgets */}
      <div className="current-budgets">
        <h3>Current Budgets</h3>
        {Object.keys(budgets).length === 0 ? (
          <p className="no-data">No budgets set yet. Create your first budget above!</p>
        ) : (
          <div className="budget-list">
            {Object.entries(budgets).map(([category, budget]) => {
              const status = getBudgetStatus(category);
              const spent = categoryTotals[category] || 0;
              const isOverBudget = status.percentage > 100;
              
              return (
                <div key={category} className={`budget-card ${isOverBudget ? 'over-budget' : ''}`}>
                  <div className="budget-header">
                    <h4>{category.charAt(0).toUpperCase() + category.slice(1)}</h4>
                    <div className="budget-amounts">
                      <span className="budget-total">{formatCurrency(budget)}</span>
                      <span className="budget-spent">{formatCurrency(spent)}</span>
                    </div>
                  </div>
                  
                  <div className="budget-progress-container">
                    <div className="budget-bar">
                      <div 
                        className={`budget-progress ${isOverBudget ? 'over-budget' : ''}`}
                        style={{ width: `${Math.min(status.percentage, 100)}%` }}
                      ></div>
                    </div>
                    <span className="budget-percentage">
                      {status.percentage.toFixed(0)}%
                    </span>
                  </div>
                  
                  <div className="budget-details">
                    <div className="budget-remaining">
                      <span>Remaining: </span>
                      <span className={status.remaining >= 0 ? 'positive' : 'negative'}>
                        {formatCurrency(status.remaining)}
                      </span>
                    </div>
                    
                    {editingCategory === category ? (
                      <div className="edit-budget">
                        <input
                          type="number"
                          value={budget}
                          onChange={(e) => handleUpdateBudget(category, e.target.value)}
                          step="0.01"
                          min="0"
                        />
                        <button 
                          onClick={() => setEditingCategory(null)}
                          className="cancel-btn"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setEditingCategory(category)}
                        className="edit-btn"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetManagement;
