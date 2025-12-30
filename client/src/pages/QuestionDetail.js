import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import './QuestionDetail.css';

function QuestionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [autoSaveTimeout, setAutoSaveTimeout] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [timeSpent, setTimeSpent] = useState(0); // minutes in current session

  useEffect(() => {
    fetchQuestion();
    // Start timer when question loads
    const timerStart = Date.now();
    setStartTime(timerStart);
    
    return () => {
      // Save time when component unmounts
      const elapsed = Math.floor((Date.now() - timerStart) / 1000 / 60); // whole minutes
      if (elapsed > 0 && question) {
        saveTimeSpent(elapsed);
      }
    };
  }, [id]);
  
  // Track time spent
  useEffect(() => {
    if (!startTime) return;
    
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000 / 60); // whole minutes
      setTimeSpent(elapsed);
    }, 60000); // Update every minute (per spec: minutes, then hours)
    
    return () => clearInterval(interval);
  }, [startTime]);
  
  const saveTimeSpent = async (minutes) => {
    if (!question || minutes <= 0) return;
    
    try {
      const totalTime = (question.timeSpent || 0) + minutes;
      await axios.put(`/api/questions/${id}`, {
        ...question,
        timeSpent: totalTime
      });
    } catch (error) {
      console.error('Error saving time:', error);
    }
  };

  useEffect(() => {
    // Auto-save after 2 seconds of inactivity (only for solution, mistakes, learnings)
    // Status changes are saved immediately via handleStatusChange, so exclude status from auto-save
    if (question && (question.solution || question.mistakes || question.learnings)) {
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
      const timeout = setTimeout(() => {
        handleSave();
      }, 2000);
      setAutoSaveTimeout(timeout);
    }
    return () => {
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }
    };
  }, [question?.solution, question?.mistakes, question?.learnings]);

  const fetchQuestion = async () => {
    try {
      const response = await axios.get(`/api/questions/${id}`);
      setQuestion(response.data);
    } catch (error) {
      console.error('Error fetching question:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!question || saving) return;
    
    setSaving(true);
    try {
      const updateData = {
        ...question,
        updatedAt: new Date().toISOString(),
      };
      
      if (question.status === 'Solved' && !question.solvedDate) {
        updateData.solvedDate = new Date().toISOString();
      }
      
      const response = await axios.put(`/api/questions/${id}`, updateData);
      setQuestion(response.data);
    } catch (error) {
      console.error('Error saving question:', error);
      alert('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setQuestion({
      ...question,
      [field]: value,
    });
  };

  const handleStatusChange = async (newStatus) => {
    // Clear any pending auto-save to prevent race condition
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
      setAutoSaveTimeout(null);
    }
    
    // Calculate time spent if marking as solved
    let finalTimeSpent = question.timeSpent || 0;
    if (newStatus === 'Solved' && startTime) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000 / 60); // whole minutes
      finalTimeSpent = (question.timeSpent || 0) + elapsed;
    }
    
    const updatedQuestion = {
      ...question,
      status: newStatus,
      updatedAt: new Date().toISOString(),
      timeSpent: finalTimeSpent
    };
    
    if (newStatus === 'Solved' && !question.solvedDate) {
      updatedQuestion.solvedDate = new Date().toISOString();
    }
    
    // Update local state immediately for UI responsiveness
    setQuestion(updatedQuestion);
    
    // Save immediately (don't wait for auto-save)
    setSaving(true);
    try {
      const response = await axios.put(`/api/questions/${id}`, updatedQuestion);
      setQuestion(response.data); // Use server response to ensure consistency
      // Reset timer if solved
      if (newStatus === 'Solved') {
        setStartTime(null);
        setTimeSpent(0);
      }
    } catch (error) {
      console.error('Error saving status:', error);
      alert('Failed to save status. Please try again.');
      // Revert on error
      setQuestion(question);
    } finally {
      setSaving(false);
    }
  };

  const handleAskAI = async () => {
    setAiLoading(true);
    setAiResponse(null);
    
    try {
      const response = await axios.post('/api/ai-assistant', {
        questionId: id,
        question: question,
      });
      setAiResponse(response.data);
    } catch (error) {
      console.error('Error calling AI assistant:', error);
      alert('Failed to get AI response');
    } finally {
      setAiLoading(false);
    }
  };

  const getDifficultyBadgeClass = (difficulty) => {
    const lower = difficulty?.toLowerCase() || '';
    if (lower.includes('easy')) return 'badge-easy';
    if (lower.includes('hard')) return 'badge-hard';
    return 'badge-medium';
  };

  const formatMinutes = (minutes) => {
    if (!minutes || minutes <= 0) return '0 min';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs === 0) return `${mins} min`;
    if (mins === 0) return `${hrs} h`;
    return `${hrs} h ${mins} min`;
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="page-container">
        <p>Question not found</p>
        <button onClick={() => navigate('/questions')} className="btn btn-primary">
          Back to Questions
        </button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="question-detail-header">
        <button onClick={() => navigate('/questions')} className="btn btn-secondary">
          ← Back
        </button>
        {saving && <span className="save-indicator">Saving...</span>}
      </div>

      <div className="card">
        <div className="question-header">
          <h1 className="question-title">{question.name}</h1>
          <div className="question-badges">
            <span className={`badge ${getDifficultyBadgeClass(question.difficulty)}`}>
              {question.difficulty}
            </span>
            <span className="badge badge-not-started">{question.topic}</span>
          </div>
        </div>

        {question.link && (
          <a
            href={question.link}
            target="_blank"
            rel="noopener noreferrer"
            className="question-link"
          >
            🔗 Open Problem Link
          </a>
        )}

        <div className="status-selector">
          <label>Status:</label>
          <div className="status-buttons">
            <button
              className={`btn ${question.status === 'Not Started' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleStatusChange('Not Started')}
            >
              Not Started
            </button>
            <button
              className={`btn ${question.status === 'Solved' ? 'btn-success' : 'btn-secondary'}`}
              onClick={() => handleStatusChange('Solved')}
            >
              Solved
            </button>
            <button
              className={`btn ${question.status === 'Revisit' ? 'btn-danger' : 'btn-secondary'}`}
              onClick={() => handleStatusChange('Revisit')}
            >
              Revisit
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="time-tracker">
          <span className="time-label">⏱️ Time Spent:</span>
          <span className="time-value">
            {timeSpent > 0 ? formatMinutes(timeSpent) : 'Just started'}
            {question.timeSpent > 0 && ` (Total: ${formatMinutes(question.timeSpent)})`}
          </span>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">Solution, Mistakes & Learnings</h2>
        <div className="solution-mistakes-learnings-grid">
          <div className="solution-section">
            <h3 className="section-title">Solution</h3>
            <textarea
              className="textarea code-editor"
              value={question.solution || ''}
              onChange={(e) => handleChange('solution', e.target.value)}
              placeholder="Write your solution here..."
              spellCheck={false}
            />
            {question.solution && (
              <div className="code-preview">
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ borderRadius: '6px', marginTop: '1rem' }}
                >
                  {question.solution}
                </SyntaxHighlighter>
              </div>
            )}
          </div>

          <div className="mistakes-section">
            <h3 className="section-title">Mistakes</h3>
            <textarea
              className="textarea"
              value={question.mistakes || ''}
              onChange={(e) => handleChange('mistakes', e.target.value)}
              placeholder="Document mistakes you made while solving this problem..."
            />
          </div>

          <div className="learnings-section">
            <h3 className="section-title">Key Learnings</h3>
            <textarea
              className="textarea"
              value={question.learnings || ''}
              onChange={(e) => handleChange('learnings', e.target.value)}
              placeholder="Write down key concepts, patterns, or insights you learned..."
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="ai-assistant-header">
          <h2 className="card-title">AI Assistant</h2>
          <button
            className="btn btn-primary"
            onClick={handleAskAI}
            disabled={aiLoading}
          >
            {aiLoading ? 'Thinking...' : 'Ask AI'}
          </button>
        </div>
        
        {aiResponse && (
          <div className="ai-response">
            <div className="ai-section">
              <h3>Mistakes in Logic:</h3>
              <p>{aiResponse.mistakes}</p>
            </div>
            <div className="ai-section">
              <h3>Better Approach:</h3>
              <p>{aiResponse.betterApproach}</p>
            </div>
            <div className="ai-section">
              <h3>Key Concept:</h3>
              <p>{aiResponse.keyConcept}</p>
            </div>
            <div className="ai-section">
              <h3>Learning Summary:</h3>
              <p>{aiResponse.summary}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default QuestionDetail;

