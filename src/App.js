import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Signup from './components/Signup';
import SimpleDashboard from './components/SimpleDashboard';
import SimpleTransactions from './components/SimpleTransactions';
import ExpenseCategories from './components/ExpenseCategories';
import { TransactionProvider } from './context/TransactionContext';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fas fa-tachometer-alt' },
    { id: 'transactions', label: 'Transactions', icon: 'fas fa-list' },
    { id: 'categories', label: 'Expense Categories', icon: 'fas fa-tags' }
  ];

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    // Store user data in localStorage
    localStorage.setItem('finmate_user', JSON.stringify(userData));
  };

  const handleSignup = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    // Store user data in localStorage
    localStorage.setItem('finmate_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('finmate_user');
  };

  // Check for existing user on app load
  useEffect(() => {
    const savedUser = localStorage.getItem('finmate_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  // Show authentication screens if not logged in
  if (!isAuthenticated) {
    return (
      <div className="auth-wrapper">
        {authMode === 'login' ? (
          <Login 
            onLogin={handleLogin}
            onSwitchToSignup={() => setAuthMode('signup')}
          />
        ) : (
          <Signup 
            onSignup={handleSignup}
            onSwitchToLogin={() => setAuthMode('login')}
          />
        )}
      </div>
    );
  }

  return (
    <TransactionProvider>
      <div className="container">
        <header className="header">
          <div className="header-content">
            <h1><i className="fas fa-chart-line"></i> FinMate</h1>
            <p>Welcome back, {user?.name || 'User'}!</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </header>

        <nav className="nav-tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <i className={tab.icon}></i> {tab.label}
            </button>
          ))}
        </nav>

        <div className="tab-content active">
          {activeTab === 'dashboard' && <SimpleDashboard />}
          {activeTab === 'transactions' && <SimpleTransactions />}
          {activeTab === 'categories' && <ExpenseCategories />}
        </div>
      </div>
    </TransactionProvider>
  );
}

export default App;
