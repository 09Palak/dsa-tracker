import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Questions.css';

function Questions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: 'all', topic: 'all', difficulty: 'all' });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await axios.get('/api/questions');
      setQuestions(response.data);
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Solved':
        return 'badge-solved';
      case 'Revisit':
        return 'badge-revisit';
      default:
        return 'badge-not-started';
    }
  };

  const getDifficultyBadgeClass = (difficulty) => {
    const lower = difficulty.toLowerCase();
    if (lower.includes('easy')) return 'badge-easy';
    if (lower.includes('hard')) return 'badge-hard';
    return 'badge-medium';
  };

  const filteredQuestions = questions.filter(q => {
    const matchesStatus = filter.status === 'all' || q.status === filter.status;
    const matchesTopic = filter.topic === 'all' || q.topic === filter.topic;
    const matchesDifficulty = filter.difficulty === 'all' || 
      q.difficulty.toLowerCase().includes(filter.difficulty.toLowerCase());
    const matchesSearch = q.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesTopic && matchesDifficulty && matchesSearch;
  });

  const topics = [...new Set(questions.map(q => q.topic))].sort();
  const difficulties = [...new Set(questions.map(q => q.difficulty))].sort();

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Questions</h1>

      <div className="card">
        <div className="filters">
          <input
            type="text"
            placeholder="Search questions..."
            className="input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          
          <div className="filter-row">
            <div className="filter-group">
              <label>Status</label>
              <select
                className="select"
                value={filter.status}
                onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              >
                <option value="all">All</option>
                <option value="Not Started">Not Started</option>
                <option value="Solved">Solved</option>
                <option value="Revisit">Revisit</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Topic</label>
              <select
                className="select"
                value={filter.topic}
                onChange={(e) => setFilter({ ...filter, topic: e.target.value })}
              >
                <option value="all">All Topics</option>
                {topics.map(topic => (
                  <option key={topic} value={topic}>{topic}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Difficulty</label>
              <select
                className="select"
                value={filter.difficulty}
                onChange={(e) => setFilter({ ...filter, difficulty: e.target.value })}
              >
                <option value="all">All</option>
                {difficulties.map(diff => (
                  <option key={diff} value={diff}>{diff}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="questions-header">
          <h2 className="card-title">
            {filteredQuestions.length} Question{filteredQuestions.length !== 1 ? 's' : ''}
          </h2>
        </div>

        {filteredQuestions.length === 0 ? (
          <p className="no-questions">No questions found matching your filters.</p>
        ) : (
          <div className="questions-list">
            {filteredQuestions.map((question, index) => (
              <Link
                key={question.id}
                to={`/questions/${question.id}`}
                className="question-item"
              >
                <div className="question-number">{index + 1}</div>
                <div className="question-content">
                  <div className="question-name">{question.name}</div>
                  <div className="question-meta">
                    <span className={`badge ${getDifficultyBadgeClass(question.difficulty)}`}>
                      {question.difficulty}
                    </span>
                    <span className="question-topic">{question.topic}</span>
                  </div>
                </div>
                <div className="question-status">
                  <span className={`badge ${getStatusBadgeClass(question.status)}`}>
                    {question.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Questions;


