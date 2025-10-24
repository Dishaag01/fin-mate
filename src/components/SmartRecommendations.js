import React, { useState, useEffect } from 'react';
import { useTransactions } from '../context/TransactionContext';

const SmartRecommendations = () => {
  const { 
    generateRecommendations, 
    setBudget, 
    addSavingsGoal,
    getTotalIncome,
    getTotalExpenses 
  } = useTransactions();
  
  const [recommendations, setRecommendations] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const newRecommendations = generateRecommendations();
    setRecommendations(newRecommendations);
  }, [generateRecommendations]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleRecommendationAction = (recommendation) => {
    switch (recommendation.action) {
      case 'set_budget':
        if (recommendation.suggestedAmount) {
          setBudget(recommendation.category, recommendation.suggestedAmount);
          alert(`Budget set for ${recommendation.category}: ${formatCurrency(recommendation.suggestedAmount)}`);
        }
        break;
      case 'create_savings_goal':
        if (recommendation.suggestedAmount) {
          const goalName = prompt('Enter a name for your savings goal:');
          if (goalName) {
            addSavingsGoal({
              name: goalName,
              targetAmount: recommendation.suggestedAmount,
              targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 30 days from now
            });
            alert(`Savings goal "${goalName}" created with target of ${formatCurrency(recommendation.suggestedAmount)}`);
          }
        }
        break;
      default:
        console.log('Action not implemented:', recommendation.action);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'budget': return 'fas fa-wallet';
      case 'insight': return 'fas fa-lightbulb';
      case 'alert': return 'fas fa-exclamation-triangle';
      case 'savings': return 'fas fa-piggy-bank';
      case 'optimization': return 'fas fa-chart-line';
      default: return 'fas fa-info-circle';
    }
  };

  const filteredRecommendations = recommendations.filter(rec => {
    if (filter === 'all') return true;
    return rec.type === filter;
  });

  const totalIncome = getTotalIncome();
  const totalExpenses = getTotalExpenses();
  const balance = totalIncome - totalExpenses;

  return (
    <div className="smart-recommendations">
      <div className="recommendations-header">
        <h2>🤖 Smart Recommendations</h2>
        <p>AI-powered insights to help you manage your finances better</p>
      </div>

      {/* Financial Overview */}
      <div className="financial-overview">
        <div className="overview-card">
          <h3>Your Financial Health</h3>
          <div className="overview-stats">
            <div className="stat">
              <span className="stat-label">Monthly Income</span>
              <span className="stat-value income">{formatCurrency(totalIncome)}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Monthly Expenses</span>
              <span className="stat-value expense">{formatCurrency(totalExpenses)}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Remaining</span>
              <span className={`stat-value ${balance >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(balance)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="recommendation-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({recommendations.length})
        </button>
        <button 
          className={`filter-btn ${filter === 'budget' ? 'active' : ''}`}
          onClick={() => setFilter('budget')}
        >
          Budget
        </button>
        <button 
          className={`filter-btn ${filter === 'savings' ? 'active' : ''}`}
          onClick={() => setFilter('savings')}
        >
          Savings
        </button>
        <button 
          className={`filter-btn ${filter === 'insight' ? 'active' : ''}`}
          onClick={() => setFilter('insight')}
        >
          Insights
        </button>
        <button 
          className={`filter-btn ${filter === 'alert' ? 'active' : ''}`}
          onClick={() => setFilter('alert')}
        >
          Alerts
        </button>
      </div>

      {/* Recommendations List */}
      <div className="recommendations-list">
        {filteredRecommendations.length === 0 ? (
          <div className="no-recommendations">
            <i className="fas fa-check-circle"></i>
            <h3>Great job!</h3>
            <p>No recommendations at the moment. Keep up the good financial habits!</p>
          </div>
        ) : (
          filteredRecommendations.map((recommendation) => (
            <div 
              key={recommendation.id} 
              className={`recommendation-card ${recommendation.priority}`}
            >
              <div className="recommendation-header">
                <div className="recommendation-icon">
                  <i className={getTypeIcon(recommendation.type)}></i>
                </div>
                <div className="recommendation-content">
                  <h4>{recommendation.title}</h4>
                  <p>{recommendation.message}</p>
                </div>
                <div className="recommendation-priority">
                  <span 
                    className="priority-badge"
                    style={{ backgroundColor: getPriorityColor(recommendation.priority) }}
                  >
                    {recommendation.priority.toUpperCase()}
                  </span>
                </div>
              </div>
              
              {recommendation.action && (
                <div className="recommendation-actions">
                  <button 
                    className="action-btn"
                    onClick={() => handleRecommendationAction(recommendation)}
                  >
                    {recommendation.action === 'set_budget' && 'Set Budget'}
                    {recommendation.action === 'create_savings_goal' && 'Create Goal'}
                    {recommendation.action === 'review_category' && 'Review Category'}
                    {recommendation.action === 'review_weekend_spending' && 'Review Spending'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Tips Section */}
      <div className="financial-tips">
        <h3>💡 Financial Tips</h3>
        <div className="tips-grid">
          <div className="tip-card">
            <i className="fas fa-piggy-bank"></i>
            <h4>50/30/20 Rule</h4>
            <p>Allocate 50% for needs, 30% for wants, and 20% for savings and debt repayment.</p>
          </div>
          <div className="tip-card">
            <i className="fas fa-chart-line"></i>
            <h4>Track Daily</h4>
            <p>Record every expense to maintain awareness of your spending patterns.</p>
          </div>
          <div className="tip-card">
            <i className="fas fa-calendar-alt"></i>
            <h4>Plan Ahead</h4>
            <p>Set monthly budgets and review them weekly to stay on track.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartRecommendations;
