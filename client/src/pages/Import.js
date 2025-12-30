import React, { useState } from 'react';
import axios from 'axios';
import './Import.css';

function Import() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setError(null);
        setResult(null);
      } else {
        setError('Please select a CSV file');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('/api/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResult({
        success: true,
        message: response.data.message,
        count: response.data.count,
      });
      setFile(null);
      
      // Reset file input
      const fileInput = document.getElementById('file-input');
      if (fileInput) {
        fileInput.value = '';
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to import file. Please try again.';
      console.error('Import error:', err);
      setError(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Import Google Sheet</h1>

      <div className="card">
        <h2 className="card-title">How to Import</h2>
        <ol className="import-instructions">
          <li>Open your Google Sheet: <a href="https://docs.google.com/spreadsheets/d/1T5-nGsJ9WNwna44e9WWRD0jlZIT5KxVOGvylcvvVrY8/edit?gid=0#gid=0" target="_blank" rel="noopener noreferrer" className="link">Open Sheet</a></li>
          <li>Go to <strong>File → Download → Comma Separated Values (.csv)</strong></li>
          <li>Select the downloaded CSV file below</li>
          <li>Click "Import Questions" to automatically create all questions</li>
        </ol>
      </div>

      <div className="card">
        <h2 className="card-title">CSV Format Requirements</h2>
        <p className="format-info">
          Your CSV file should have the following columns (case-insensitive):
        </p>
        <ul className="format-list">
          <li><strong>Question Name</strong> or <strong>Question</strong> - The problem title</li>
          <li><strong>Topic</strong> or <strong>Category</strong> - The topic/category</li>
          <li><strong>Difficulty</strong> or <strong>Level</strong> - Easy, Medium, or Hard</li>
          <li><strong>Question Link</strong> or <strong>Link</strong> or <strong>URL</strong> - The problem URL</li>
        </ul>
        <p className="format-note">
          Note: The app will automatically detect these columns even if they have slightly different names.
        </p>
      </div>

      <div className="card">
        <h2 className="card-title">Upload CSV File</h2>
        
        <div className="upload-area">
          <input
            id="file-input"
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="file-input"
          />
          {file && (
            <div className="file-info">
              <span className="file-name">📄 {file.name}</span>
              <span className="file-size">
                ({(file.size / 1024).toFixed(2)} KB)
              </span>
            </div>
          )}
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {result && (
          <div className="success-message">
            ✅ {result.message}
            <br />
            <small>Imported {result.count} questions successfully!</small>
          </div>
        )}

        <button
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={!file || uploading}
          style={{ marginTop: '1rem', width: '100%' }}
        >
          {uploading ? 'Importing...' : 'Import Questions'}
        </button>
      </div>

      <div className="card">
        <h2 className="card-title">Important Notes</h2>
        <ul className="notes-list">
          <li>⚠️ Importing will <strong>replace</strong> all existing questions. Make sure to backup your data if needed.</li>
          <li>✅ Questions will be created in the same order as they appear in your spreadsheet.</li>
          <li>💾 All your solutions, mistakes, and learnings will be preserved if you re-import.</li>
          <li>🔄 You can import multiple times to update your question list.</li>
        </ul>
      </div>
    </div>
  );
}

export default Import;

