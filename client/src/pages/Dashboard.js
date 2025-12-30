import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="page-container">
        <h1 className="page-title">Dashboard</h1>
        <div className="card">
          <p>No data available. Please import your Google Sheet first.</p>
          <Link to="/import" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Import Questions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Questions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.remaining}</div>
          <div className="stat-label">Remaining</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {stats.total > 0 && stats.completed > 0
              ? (stats.completed / stats.total * 100).toFixed(1)
              : 0}%
          </div>
          <div className="stat-label">Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.dailyStreak || (stats.completed > 0 ? 1 : 0)}</div>
          <div className="stat-label">Day Streak 🔥</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalTimeSpent || 0}h</div>
          <div className="stat-label">Total Time Spent</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.todayTimeSpent || 0}h</div>
          <div className="stat-label">Time Today</div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Overall Progress</h2>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ 
              width: `${stats.total > 0 && stats.completed > 0
                ? Math.max(1, (stats.completed / stats.total * 100))
                : 0}%` 
            }}
          ></div>
        </div>
        <p className="progress-text">
          {stats.completed} out of {stats.total} questions completed
        </p>
      </div>

      <div className="card">
        <h2 className="card-title">Topic-wise Progress</h2>
        <div className="topic-progress-list">
          {Object.entries(stats.topicProgress || {}).map(([topic, progress]) => {
            const topicProgress = progress.total > 0 
              ? Math.round((progress.completed / progress.total) * 100) 
              : 0;
            return (
              <div key={topic} className="topic-progress-item">
                <div className="topic-header">
                  <span className="topic-name">{topic}</span>
                  <span className="topic-stats">
                    {progress.completed}/{progress.total}
                  </span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${topicProgress}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Quick Actions</h2>
        <div className="quick-actions">
          <Link to="/questions" className="btn btn-primary">
            View All Questions
          </Link>
          <Link to="/daily-tracker" className="btn btn-secondary">
            Daily Tracker
          </Link>
          <Link to="/import" className="btn btn-secondary">
            Import More Questions
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

