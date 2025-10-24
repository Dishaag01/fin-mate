import React, { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';

const ExpenseCategories = () => {
  const { 
    getCategoryTotals, 
    setBudget, 
    getBudgetStatus,
    getOverBudgetCategories 
  } = useTransactions();
  
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [budgetAmount, setBudgetAmount] = useState('');

  const categories = [
    { id: 'food', name: 'Food & Dining', icon: 'fas fa-utensils', color: '#ef4444' },
    { id: 'travel', name: 'Travel & Transport', icon: 'fas fa-plane', color: '#3b82f6' },
    { id: 'rent', name: 'Rent & Housing', icon: 'fas fa-home', color: '#8b5cf6' },
    { id: 'entertainment', name: 'Entertainment', icon: 'fas fa-film', color: '#f59e0b' },
    { id: 'shopping', name: 'Shopping', icon: 'fas fa-shopping-bag', color: '#10b981' },
    { id: 'utilities', name: 'Utilities', icon: 'fas fa-bolt', color: '#f97316' },
    { id: 'healthcare', name: 'Healthcare', icon: 'fas fa-heart', color: '#ec4899' },
    { id: 'other', name: 'Other', icon: 'fas fa-ellipsis-h', color: '#6b7280' }
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getCategorySpending = (categoryId) => {
    const totals = getCategoryTotals();
    return totals[categoryId] || 0;
  };

  const getBudgetStatusForCategory = (categoryId) => {
    return getBudgetStatus(categoryId);
  };

  const getTotalSpending = () => {
    const totals = getCategoryTotals();
    return Object.values(totals).reduce((sum, amount) => sum + amount, 0);
  };

  const getTopSpendingCategories = () => {
    const totals = getCategoryTotals();
    return Object.entries(totals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);
  };

  const getSavingsRecommendations = () => {
    const recommendations = [];
    const totals = getCategoryTotals();
    const totalSpending = getTotalSpending();
    
    // Find categories where spending is high
    Object.entries(totals).forEach(([category, amount]) => {
      const percentage = (amount / totalSpending) * 100;
      
      if (percentage > 30) {
        const categoryInfo = categories.find(cat => cat.id === category);
        recommendations.push({
          category: categoryInfo?.name || category,
          amount: amount,
          percentage: percentage,
          suggestion: getSuggestionForCategory(category, amount)
        });
      }
    });

    return recommendations;
  };

  const getSuggestionForCategory = (category, amount) => {
    const suggestions = {
      entertainment: `Consider reducing entertainment expenses by 20% to save ${formatCurrency(amount * 0.2)}`,
      shopping: `Try to limit shopping to essentials and save ${formatCurrency(amount * 0.3)}`,
      food: `Cook more at home and reduce dining out to save ${formatCurrency(amount * 0.25)}`,
      travel: `Use public transport or carpool to reduce travel costs by ${formatCurrency(amount * 0.15)}`,
      other: `Review and eliminate unnecessary expenses to save ${formatCurrency(amount * 0.2)}`
    };
    
    return suggestions[category] || `Consider reducing ${category} expenses by 20% to save ${formatCurrency(amount * 0.2)}`;
  };

  const handleSetBudget = (e) => {
    e.preventDefault();
    if (selectedCategory && budgetAmount > 0) {
      setBudget(selectedCategory, budgetAmount);
      setSelectedCategory('');
      setBudgetAmount('');
      setShowBudgetForm(false);
    }
  };

  const overBudgetCategories = getOverBudgetCategories();
  const savingsRecommendations = getSavingsRecommendations();
  const topSpending = getTopSpendingCategories();

  return (
    <div className="expense-categories">
      <div className="categories-header">
        <h2>Expense Categories & Budget Management</h2>
        <button 
          className="set-budget-btn"
          onClick={() => setShowBudgetForm(!showBudgetForm)}
        >
          <i className="fas fa-wallet"></i>
          Set Budget
        </button>
      </div>

      {/* Budget Overrun Alerts */}
      {overBudgetCategories.length > 0 && (
        <div className="budget-alerts">
          <h3>⚠️ Budget Alerts</h3>
          {overBudgetCategories.map(({ category, budget, spent, percentage }) => {
            const categoryInfo = categories.find(cat => cat.id === category);
            return (
              <div key={category} className="alert-card over-budget">
                <div className="alert-icon">
                  <i className={categoryInfo?.icon || 'fas fa-exclamation-triangle'}></i>
                </div>
                <div className="alert-content">
                  <h4>{categoryInfo?.name || category}</h4>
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
            );
          })}
        </div>
      )}

      {/* Set Budget Form */}
      {showBudgetForm && (
        <div className="budget-form-section">
          <h3>Set Monthly Budget</h3>
          <form onSubmit={handleSetBudget} className="budget-form">
            <div className="form-group">
              <label>Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                required
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Monthly Budget</label>
              <input
                type="number"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                step="0.01"
                min="0"
                required
                placeholder="0.00"
              />
            </div>
            <button type="submit" className="submit-btn">
              <i className="fas fa-check"></i>
              Set Budget
            </button>
          </form>
        </div>
      )}

      {/* Categories Grid */}
      <div className="categories-grid">
        {categories.map(category => {
          const spending = getCategorySpending(category.id);
          const budgetStatus = getBudgetStatusForCategory(category.id);
          const isOverBudget = budgetStatus.percentage > 100;
          
          return (
            <div key={category.id} className={`category-card ${isOverBudget ? 'over-budget' : ''}`}>
              <div className="category-header">
                <div className="category-icon" style={{ backgroundColor: category.color }}>
                  <i className={category.icon}></i>
                </div>
                <div className="category-info">
                  <h4>{category.name}</h4>
                  <p className="spending-amount">{formatCurrency(spending)}</p>
                </div>
              </div>
              
              {budgetStatus.budget > 0 && (
                <div className="budget-progress-section">
                  <div className="budget-info">
                    <span>Budget: {formatCurrency(budgetStatus.budget)}</span>
                    <span>{budgetStatus.percentage.toFixed(0)}% used</span>
                  </div>
                  <div className="budget-bar">
                    <div 
                      className={`budget-progress ${isOverBudget ? 'over-budget' : ''}`}
                      style={{ 
                        width: `${Math.min(budgetStatus.percentage, 100)}%`,
                        backgroundColor: isOverBudget ? '#ef4444' : category.color
                      }}
                    ></div>
                  </div>
                  <div className="budget-remaining">
                    Remaining: {formatCurrency(budgetStatus.remaining)}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Savings Recommendations */}
      {savingsRecommendations.length > 0 && (
        <div className="savings-recommendations">
          <h3>💡 Savings Recommendations</h3>
          <p>Here are some ways to reduce your expenses:</p>
          <div className="recommendations-list">
            {savingsRecommendations.map((rec, index) => (
              <div key={index} className="recommendation-item">
                <div className="recommendation-header">
                  <h4>{rec.category}</h4>
                  <span className="spending-percentage">{rec.percentage.toFixed(0)}% of total spending</span>
                </div>
                <p className="recommendation-text">{rec.suggestion}</p>
                <div className="recommendation-amount">
                  Current spending: {formatCurrency(rec.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Spending Categories */}
      {topSpending.length > 0 && (
        <div className="top-spending">
          <h3>📊 Top Spending Categories</h3>
          <div className="spending-list">
            {topSpending.map(([category, amount], index) => {
              const categoryInfo = categories.find(cat => cat.id === category);
              return (
                <div key={category} className="spending-item">
                  <div className="spending-rank">#{index + 1}</div>
                  <div className="spending-info">
                    <div className="spending-category">
                      <i className={categoryInfo?.icon || 'fas fa-circle'} style={{ color: categoryInfo?.color }}></i>
                      {categoryInfo?.name || category}
                    </div>
                    <div className="spending-amount">{formatCurrency(amount)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseCategories;
