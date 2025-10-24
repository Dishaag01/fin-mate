import React, { createContext, useContext, useReducer, useEffect } from 'react';

const TransactionContext = createContext();

const initialState = {
  transactions: [],
  budgets: {},
  savingsGoals: [],
  recommendations: [],
  alerts: [],
  loading: false,
  error: null
};

const transactionReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'LOAD_TRANSACTIONS':
      return { ...state, transactions: action.payload, loading: false };
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [...state.transactions, action.payload] };
    case 'DELETE_TRANSACTION':
      return { 
        ...state, 
        transactions: state.transactions.filter(t => t.id !== action.payload) 
      };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map(t => 
          t.id === action.payload.id ? action.payload : t
        )
      };
    case 'SET_BUDGET':
      return { ...state, budgets: { ...state.budgets, ...action.payload } };
    case 'ADD_SAVINGS_GOAL':
      return { ...state, savingsGoals: [...state.savingsGoals, action.payload] };
    case 'UPDATE_SAVINGS_GOAL':
      return {
        ...state,
        savingsGoals: state.savingsGoals.map(goal => 
          goal.id === action.payload.id ? action.payload : goal
        )
      };
    case 'DELETE_SAVINGS_GOAL':
      return { 
        ...state, 
        savingsGoals: state.savingsGoals.filter(goal => goal.id !== action.payload) 
      };
    case 'ADD_RECOMMENDATION':
      return { ...state, recommendations: [...state.recommendations, action.payload] };
    case 'ADD_ALERT':
      return { ...state, alerts: [...state.alerts, action.payload] };
    case 'CLEAR_ALERTS':
      return { ...state, alerts: [] };
    default:
      return state;
  }
};

export const TransactionProvider = ({ children }) => {
  const [state, dispatch] = useReducer(transactionReducer, initialState);

  // Load transactions from localStorage on mount
  useEffect(() => {
    const savedTransactions = localStorage.getItem('financeTrackerTransactions');
    if (savedTransactions) {
      try {
        const transactions = JSON.parse(savedTransactions);
        dispatch({ type: 'LOAD_TRANSACTIONS', payload: transactions });
      } catch (error) {
        console.error('Error loading transactions:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load transactions' });
      }
    }
  }, []);

  // Save transactions to localStorage whenever transactions change
  useEffect(() => {
    if (state.transactions.length > 0 || localStorage.getItem('financeTrackerTransactions')) {
      localStorage.setItem('financeTrackerTransactions', JSON.stringify(state.transactions));
    }
  }, [state.transactions]);

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now().toString(),
      date: transaction.date || new Date().toISOString().split('T')[0]
    };
    dispatch({ type: 'ADD_TRANSACTION', payload: newTransaction });
  };

  const deleteTransaction = (id) => {
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  };

  const updateTransaction = (transaction) => {
    dispatch({ type: 'UPDATE_TRANSACTION', payload: transaction });
  };

  const getTransactionsByType = (type) => {
    return state.transactions.filter(t => t.type === type);
  };

  const getTransactionsByCategory = (category) => {
    return state.transactions.filter(t => t.category === category);
  };

  const getTotalIncome = () => {
    return state.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  const getTotalExpenses = () => {
    return state.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  };

  const getBalance = () => {
    return getTotalIncome() - getTotalExpenses();
  };

  const getRecentTransactions = (limit = 5) => {
    return state.transactions
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  };

  const getTransactionsByMonth = (year, month) => {
    return state.transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getFullYear() === year && 
             transactionDate.getMonth() === month;
    });
  };

  const getCategoryTotals = () => {
    const categoryTotals = {};
    state.transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
      });
    return categoryTotals;
  };

  // Budget Management
  const setBudget = (category, amount) => {
    dispatch({ type: 'SET_BUDGET', payload: { [category]: parseFloat(amount) } });
  };

  const getBudgetStatus = (category) => {
    const budget = state.budgets[category] || 0;
    const spent = getCategoryTotals()[category] || 0;
    const remaining = budget - spent;
    const percentage = budget > 0 ? (spent / budget) * 100 : 0;
    
    return {
      budget,
      spent,
      remaining,
      percentage: Math.min(percentage, 100)
    };
  };

  const getOverBudgetCategories = () => {
    const overBudget = [];
    Object.keys(state.budgets).forEach(category => {
      const status = getBudgetStatus(category);
      if (status.percentage > 100) {
        overBudget.push({ category, ...status });
      }
    });
    return overBudget;
  };

  // Savings Goals
  const addSavingsGoal = (goal) => {
    const newGoal = {
      ...goal,
      id: Date.now().toString(),
      currentAmount: 0,
      createdAt: new Date().toISOString()
    };
    dispatch({ type: 'ADD_SAVINGS_GOAL', payload: newGoal });
  };

  const updateSavingsGoal = (goal) => {
    dispatch({ type: 'UPDATE_SAVINGS_GOAL', payload: goal });
  };

  const deleteSavingsGoal = (id) => {
    dispatch({ type: 'DELETE_SAVINGS_GOAL', payload: id });
  };

  const getSavingsProgress = () => {
    return state.savingsGoals.map(goal => {
      const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
      return { ...goal, progress: Math.min(progress, 100) };
    });
  };

  // Smart Recommendations
  const generateRecommendations = () => {
    const recommendations = [];
    const totalIncome = getTotalIncome();
    const totalExpenses = getTotalExpenses();
    const categoryTotals = getCategoryTotals();
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    // Analyze spending patterns
    const monthlyTransactions = getTransactionsByMonth(currentYear, currentMonth);
    const weekendSpending = monthlyTransactions.filter(t => {
      const day = new Date(t.date).getDay();
      return (day === 0 || day === 6) && t.type === 'expense';
    }).reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const weekdaySpending = monthlyTransactions.filter(t => {
      const day = new Date(t.date).getDay();
      return day >= 1 && day <= 5 && t.type === 'expense';
    }).reduce((sum, t) => sum + parseFloat(t.amount), 0);

    // Recommendation 1: Budget suggestions
    if (totalIncome > 0) {
      const suggestedFoodBudget = totalIncome * 0.15; // 15% of income
      const suggestedTransportBudget = totalIncome * 0.10; // 10% of income
      const suggestedEntertainmentBudget = totalIncome * 0.05; // 5% of income

      if (!state.budgets.food || state.budgets.food === 0) {
        recommendations.push({
          id: 'budget-food',
          type: 'budget',
          title: 'Set a Food Budget',
          message: `Based on your income, consider setting a food budget of $${suggestedFoodBudget.toFixed(0)} per month.`,
          priority: 'high',
          action: 'set_budget',
          category: 'food',
          suggestedAmount: suggestedFoodBudget
        });
      }

      if (!state.budgets.transportation || state.budgets.transportation === 0) {
        recommendations.push({
          id: 'budget-transport',
          type: 'budget',
          title: 'Set a Transportation Budget',
          message: `Consider setting a transportation budget of $${suggestedTransportBudget.toFixed(0)} per month.`,
          priority: 'medium',
          action: 'set_budget',
          category: 'transportation',
          suggestedAmount: suggestedTransportBudget
        });
      }
    }

    // Recommendation 2: Weekend spending analysis
    if (weekendSpending > weekdaySpending * 1.5) {
      recommendations.push({
        id: 'weekend-spending',
        type: 'insight',
        title: 'Higher Weekend Spending Detected',
        message: `You're spending ${((weekendSpending / weekdaySpending - 1) * 100).toFixed(0)}% more on weekends. Consider planning weekend activities with a budget in mind.`,
        priority: 'medium',
        action: 'review_weekend_spending'
      });
    }

    // Recommendation 3: Category analysis
    Object.entries(categoryTotals).forEach(([category, amount]) => {
      const budget = state.budgets[category];
      if (budget && amount > budget * 0.8) {
        recommendations.push({
          id: `budget-alert-${category}`,
          type: 'alert',
          title: `${category.charAt(0).toUpperCase() + category.slice(1)} Budget Alert`,
          message: `You've spent ${((amount / budget) * 100).toFixed(0)}% of your ${category} budget. Consider reducing spending in this category.`,
          priority: 'high',
          action: 'review_category',
          category: category
        });
      }
    });

    // Recommendation 4: Savings suggestions
    if (totalIncome > totalExpenses && totalIncome - totalExpenses > 100) {
      const potentialSavings = totalIncome - totalExpenses;
      recommendations.push({
        id: 'savings-opportunity',
        type: 'savings',
        title: 'Savings Opportunity',
        message: `You have $${potentialSavings.toFixed(0)} left over this month. Consider setting up a savings goal!`,
        priority: 'high',
        action: 'create_savings_goal',
        suggestedAmount: potentialSavings * 0.5
      });
    }

    // Recommendation 5: Spending reduction suggestions
    const topCategory = Object.entries(categoryTotals).sort(([,a], [,b]) => b - a)[0];
    if (topCategory && topCategory[1] > totalIncome * 0.3) {
      recommendations.push({
        id: 'reduce-spending',
        type: 'optimization',
        title: 'Consider Reducing Top Category Spending',
        message: `Your ${topCategory[0]} spending ($${topCategory[1].toFixed(0)}) represents ${((topCategory[1] / totalIncome) * 100).toFixed(0)}% of your income. Consider ways to reduce this.`,
        priority: 'medium',
        action: 'review_category',
        category: topCategory[0]
      });
    }

    return recommendations;
  };

  const addRecommendation = (recommendation) => {
    dispatch({ type: 'ADD_RECOMMENDATION', payload: recommendation });
  };

  const addAlert = (alert) => {
    dispatch({ type: 'ADD_ALERT', payload: alert });
  };

  const clearAlerts = () => {
    dispatch({ type: 'CLEAR_ALERTS' });
  };

  const value = {
    ...state,
    addTransaction,
    deleteTransaction,
    updateTransaction,
    getTransactionsByType,
    getTransactionsByCategory,
    getTotalIncome,
    getTotalExpenses,
    getBalance,
    getRecentTransactions,
    getTransactionsByMonth,
    getCategoryTotals,
    setBudget,
    getBudgetStatus,
    getOverBudgetCategories,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    getSavingsProgress,
    generateRecommendations,
    addRecommendation,
    addAlert,
    clearAlerts
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
};
