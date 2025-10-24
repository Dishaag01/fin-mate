import React, { useState } from 'react';
import { useTransactions } from '../context/TransactionContext';

const SavingsGoals = () => {
  const { 
    savingsGoals, 
    addSavingsGoal, 
    updateSavingsGoal, 
    deleteSavingsGoal,
    getSavingsProgress 
  } = useTransactions();
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    targetDate: '',
    description: ''
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.targetAmount && formData.targetDate) {
      addSavingsGoal({
        name: formData.name,
        targetAmount: parseFloat(formData.targetAmount),
        targetDate: formData.targetDate,
        description: formData.description
      });
      setFormData({ name: '', targetAmount: '', targetDate: '', description: '' });
      setShowForm(false);
    }
  };

  const handleUpdateAmount = (goalId, newAmount) => {
    const goal = savingsGoals.find(g => g.id === goalId);
    if (goal) {
      updateSavingsGoal({
        ...goal,
        currentAmount: parseFloat(newAmount)
      });
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#28a745';
    if (progress >= 75) return '#17a2b8';
    if (progress >= 50) return '#ffc107';
    return '#dc3545';
  };

  const getDaysRemaining = (targetDate) => {
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const progressGoals = getSavingsProgress();

  return (
    <div className="savings-goals">
      <div className="savings-header">
        <h2>🎯 Savings Goals</h2>
        <button 
          className="add-goal-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <i className="fas fa-plus"></i> Add Goal
        </button>
      </div>

      {/* Add Goal Form */}
      {showForm && (
        <div className="add-goal-form">
          <h3>Create New Savings Goal</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Goal Name</label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g., Emergency Fund, Vacation, New Car"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="targetAmount">Target Amount</label>
              <input
                type="number"
                id="targetAmount"
                value={formData.targetAmount}
                onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                step="0.01"
                min="0"
                required
                placeholder="0.00"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="targetDate">Target Date</label>
              <input
                type="date"
                id="targetDate"
                value={formData.targetDate}
                onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description (Optional)</label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Why is this goal important to you?"
                rows="3"
              />
            </div>
            
            <div className="form-actions">
              <button type="submit" className="submit-btn">
                Create Goal
              </button>
              <button 
                type="button" 
                className="cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Goals List */}
      <div className="goals-list">
        {progressGoals.length === 0 ? (
          <div className="no-goals">
            <i className="fas fa-bullseye"></i>
            <h3>No savings goals yet</h3>
            <p>Create your first savings goal to start building your financial future!</p>
          </div>
        ) : (
          progressGoals.map(goal => {
            const daysRemaining = getDaysRemaining(goal.targetDate);
            const isOverdue = daysRemaining < 0;
            const isCompleted = goal.progress >= 100;
            
            return (
              <div 
                key={goal.id} 
                className={`goal-card ${isCompleted ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
              >
                <div className="goal-header">
                  <div className="goal-info">
                    <h4>{goal.name}</h4>
                    {goal.description && <p className="goal-description">{goal.description}</p>}
                  </div>
                  <div className="goal-actions">
                    <button 
                      className="edit-btn"
                      onClick={() => {
                        const newAmount = prompt('Update current amount:', goal.currentAmount);
                        if (newAmount !== null && !isNaN(newAmount)) {
                          handleUpdateAmount(goal.id, newAmount);
                        }
                      }}
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete this goal?')) {
                          deleteSavingsGoal(goal.id);
                        }
                      }}
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
                
                <div className="goal-progress">
                  <div className="progress-header">
                    <span className="progress-text">
                      {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                    </span>
                    <span className="progress-percentage">
                      {goal.progress.toFixed(0)}%
                    </span>
                  </div>
                  
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: `${goal.progress}%`,
                        backgroundColor: getProgressColor(goal.progress)
                      }}
                    ></div>
                  </div>
                  
                  <div className="goal-details">
                    <div className="goal-remaining">
                      <span>Remaining: </span>
                      <span className="remaining-amount">
                        {formatCurrency(goal.targetAmount - goal.currentAmount)}
                      </span>
                    </div>
                    
                    <div className="goal-timeline">
                      <span className="target-date">
                        Target: {formatDate(goal.targetDate)}
                      </span>
                      <span className={`days-remaining ${isOverdue ? 'overdue' : ''}`}>
                        {isOverdue ? `${Math.abs(daysRemaining)} days overdue` : 
                         isCompleted ? 'Completed!' : 
                         `${daysRemaining} days remaining`}
                      </span>
                    </div>
                  </div>
                </div>
                
                {goal.progress < 100 && !isOverdue && (
                  <div className="goal-suggestions">
                    <p>
                      <strong>Tip:</strong> To reach your goal by {formatDate(goal.targetDate)}, 
                      you need to save {formatCurrency((goal.targetAmount - goal.currentAmount) / Math.max(daysRemaining, 1))} per day.
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Savings Summary */}
      {progressGoals.length > 0 && (
        <div className="savings-summary">
          <h3>Savings Summary</h3>
          <div className="summary-stats">
            <div className="summary-stat">
              <span className="stat-label">Total Goals</span>
              <span className="stat-value">{progressGoals.length}</span>
            </div>
            <div className="summary-stat">
              <span className="stat-label">Total Target</span>
              <span className="stat-value">
                {formatCurrency(progressGoals.reduce((sum, goal) => sum + goal.targetAmount, 0))}
              </span>
            </div>
            <div className="summary-stat">
              <span className="stat-label">Total Saved</span>
              <span className="stat-value">
                {formatCurrency(progressGoals.reduce((sum, goal) => sum + goal.currentAmount, 0))}
              </span>
            </div>
            <div className="summary-stat">
              <span className="stat-label">Completed</span>
              <span className="stat-value">
                {progressGoals.filter(goal => goal.progress >= 100).length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavingsGoals;
