# Quick Start Guide

## Installation

1. **Install all dependencies**:
   ```bash
   npm run install-all
   ```

2. **Start the application**:
   ```bash
   npm run dev
   ```

   This starts both the backend (port 5000) and frontend (port 3000).

3. **Open your browser**:
   Navigate to `http://localhost:3000`

## First Time Setup

1. **Import your Google Sheet**:
   - Go to the Google Sheet: https://docs.google.com/spreadsheets/d/1T5-nGsJ9WNwna44e9WWRD0jlZIT5KxVOGvylcvvVrY8/edit?gid=0#gid=0
   - Click **File → Download → Comma Separated Values (.csv)**
   - In the app, go to **Import Sheet** (sidebar)
   - Select the downloaded CSV file
   - Click **Import Questions**

2. **Start solving**:
   - Go to **Questions** to see all imported questions
   - Click on any question to start solving
   - Write your solution, document mistakes and learnings
   - Change status to "Solved" when done

## Features

- ✅ **Auto-save**: All changes save automatically after 2 seconds
- ✅ **Progress Tracking**: Dashboard shows your overall progress
- ✅ **Daily Streak**: Track consecutive days of solving problems
- ✅ **Topic Progress**: See progress by topic/category
- ✅ **AI Assistant**: Get insights (placeholder for now)

## Troubleshooting

### Port Already in Use
- Backend: Set `PORT=5001 npm run server` (or any available port)
- Frontend: React will automatically use next available port

### Import Not Working
- Ensure CSV has headers: Question Name, Topic, Difficulty, Question Link
- Check browser console for errors
- Verify file is valid CSV format

### Data Not Saving
- Check `server/data/` directory exists
- Ensure write permissions
- Check browser console for API errors

## Development

- **Backend only**: `npm run server`
- **Frontend only**: `npm run client`
- **Both**: `npm run dev` (recommended)

## Data Storage

All data is stored in `server/data/questions.json`. This file contains:
- All questions
- Solutions, mistakes, learnings
- Progress tracking
- Daily streak information

**Note**: This file is gitignored by default. Your data stays local.


