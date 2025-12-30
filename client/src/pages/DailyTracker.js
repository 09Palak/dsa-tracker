import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './DailyTracker.css';

function DailyTracker() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDailyData();
    // Refresh every minute
    const interval = setInterval(fetchDailyData, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchDailyData = async () => {
    try {
      const response = await axios.get('/api/daily-tracker');
      setData(response.data);
    } catch (error) {
      console.error('Error fetching daily tracker data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStreakEmoji = (streak) => {
    if (streak === 0) return '💤';
    if (streak < 7) return '🔥';
    if (streak < 30) return '🔥🔥';
    return '🔥🔥🔥';
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const formatMinutes = (minutes) => {
    if (!minutes || minutes <= 0) return '0 min';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs === 0) return `${mins} min`;
    if (mins === 0) return `${hrs} h`;
    return `${hrs} h ${mins} min`;
  };

  if (!data) {
    return (
      <div className="page-container">
        <p>No data available</p>
      </div>
    );
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="page-container">
      <h1 className="page-title">Daily Tracker</h1>
      <p className="date-display">{today}</p>

      <div className="stats-grid">
        <div className="stat-card streak-card">
          <div className="stat-value">
            {getStreakEmoji(data.streak)} {data.streak}
          </div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{data.todaySolved}</div>
          <div className="stat-label">Solved Today</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{data.pending}</div>
          <div className="stat-label">Pending Questions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {formatMinutes((data.todayTimeSpent || 0) * 60)}
          </div>
          <div className="stat-label">Time Today</div>
        </div>
      </div>

      {data.yearlyHeatmap && data.yearlyHeatmap.length > 0 && (
        <div className="card">
          <div className="year-summary-header">
            <h2 className="card-title">Yearly Activity</h2>
            <div className="year-summary-stats">
              <span className="badge badge-easy">
                {data.totalActiveDays} active days
              </span>
              <span className="badge badge-solved">
                max streak {data.maxStreak}
              </span>
            </div>
          </div>
          <div className="year-heatmap">
            {data.yearlyHeatmap.map((day, index) => {
              const maxSolved = Math.max(
                ...data.yearlyHeatmap.map((d) => d.questionsSolved || 0),
                1
              );
              const intensity = day.questionsSolved / maxSolved;
              let color = '#222';
              if (intensity > 0 && intensity <= 0.33) color = '#14532d';
              else if (intensity <= 0.66) color = '#16a34a';
              else if (intensity > 0.66) color = '#22c55e';

              const tooltip = `${new Date(day.date).toLocaleDateString(
                'en-US'
              )} - ${day.questionsSolved} solved, ${formatMinutes(
                day.timeSpent
              )}`;

              return (
                <div
                  key={index}
                  className="heatmap-cell"
                  style={{ backgroundColor: color }}
                  title={tooltip}
                ></div>
              );
            })}
          </div>
          <p className="heatmap-caption">
            Darker green means more questions solved and more time spent,
            similar to LeetCode's yearly heatmap.
          </p>
        </div>
      )}

      {data.dailyProgress && data.dailyProgress.length > 0 && (
        <div className="card">
          <h2 className="card-title">Daily Progress Chart (Last 30 Days)</h2>
          <div className="daily-progress-chart">
            {data.dailyProgress.map((day, index) => (
              <div key={index} className="day-bar-container">
                <div className="day-bar-wrapper">
                  <div 
                    className="day-bar" 
                    style={{ 
                      height: `${Math.max(10, (day.questionsSolved / Math.max(...data.dailyProgress.map(d => d.questionsSolved))) * 200)}px`,
                      backgroundColor: day.questionsSolved > 0 ? '#4a9eff' : '#444'
                    }}
                    title={`${day.date}: ${day.questionsSolved} questions, ${Math.round(day.timeSpent / 60)}h`}
                  ></div>
                </div>
                <div className="day-label">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="day-stats">
                  <span className="day-questions">{day.questionsSolved}Q</span>
                  {day.timeSpent > 0 && (
                    <span className="day-time">{Math.round(day.timeSpent / 60)}h</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-color" style={{ backgroundColor: '#4a9eff' }}></span>
              <span>Questions Solved</span>
            </div>
            <div className="legend-item">
              <span className="legend-color" style={{ backgroundColor: '#10b981' }}></span>
              <span>Time Spent (hours)</span>
            </div>
          </div>
        </div>
      )}

      {data.dailyProgress && data.dailyProgress.length > 0 && (
        <div className="card">
          <h2 className="card-title">Recent Activity Details</h2>
          <div className="activity-list">
            {data.dailyProgress.slice(-7).reverse().map((day, index) => (
              <div key={index} className="activity-day">
                <div className="activity-header">
                  <h3>{new Date(day.date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'long', 
                    day: 'numeric' 
                  })}</h3>
                  <div className="activity-stats">
                    <span className="badge badge-solved">{day.questionsSolved} Solved</span>
                    {day.timeSpent > 0 && (
                      <span className="badge badge-easy">{Math.round(day.timeSpent / 60)}h</span>
                    )}
                  </div>
                </div>
                <div className="activity-questions">
                  {day.questions.map((q, qIndex) => (
                    <div key={qIndex} className="activity-question">
                      <span className="question-name">{q.name}</span>
                      <span className="question-topic">{q.topic}</span>
                      {q.timeSpent > 0 && (
                        <span className="question-time">{Math.round(q.timeSpent / 60)}h</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="card-title">Today's Solved Questions</h2>
        {data.todaySolvedQuestions.length === 0 ? (
          <p className="empty-state">
            No questions solved today. Start solving to build your streak! 💪
          </p>
        ) : (
          <div className="questions-list">
            {data.todaySolvedQuestions.map((question) => (
              <Link
                key={question.id}
                to={`/questions/${question.id}`}
                className="question-item"
              >
                <div className="question-content">
                  <div className="question-name">{question.name}</div>
                  <div className="question-meta">
                    <span className="badge badge-easy">{question.difficulty}</span>
                    <span className="question-topic">{question.topic}</span>
                  </div>
                </div>
                <div className="question-status">
                  <span className="badge badge-solved">✓ Solved</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="card-title">Next Pending Questions</h2>
        {data.pendingQuestions.length === 0 ? (
          <p className="empty-state">
            🎉 Congratulations! All questions are completed!
          </p>
        ) : (
          <>
            <div className="questions-list">
              {data.pendingQuestions.map((question, index) => (
                <Link
                  key={question.id}
                  to={`/questions/${question.id}`}
                  className="question-item"
                >
                  <div className="question-number">{index + 1}</div>
                  <div className="question-content">
                    <div className="question-name">{question.name}</div>
                    <div className="question-meta">
                      <span className={`badge ${
                        question.difficulty?.toLowerCase().includes('easy') ? 'badge-easy' :
                        question.difficulty?.toLowerCase().includes('hard') ? 'badge-hard' :
                        'badge-medium'
                      }`}>
                        {question.difficulty}
                      </span>
                      <span className="question-topic">{question.topic}</span>
                    </div>
                  </div>
                  <div className="question-status">
                    <span className="badge badge-not-started">
                      {question.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            {data.pending > 10 && (
              <div className="view-all">
                <Link to="/questions" className="btn btn-secondary">
                  View All {data.pending} Pending Questions
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      <div className="card motivation-card">
        <h2 className="card-title">Keep Going! 💪</h2>
        <p className="motivation-text">
          {data.todaySolved === 0
            ? "Start solving problems today to begin your streak!"
            : data.streak >= 7
            ? `Amazing! You've maintained a ${data.streak}-day streak! Keep it up!`
            : `You're on a ${data.streak}-day streak! Consistency is key to mastering DSA.`
          }
        </p>
        <div className="motivation-actions">
          <Link to="/questions" className="btn btn-primary">
            Start Solving
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DailyTracker;

