const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const fsPromises = require('fs').promises;
const path = require('path');
const multer = require('multer');
const csv = require('csv-parser');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Data file path
const DATA_FILE = path.join(__dirname, 'data', 'questions.json');
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fsPromises.mkdir(DATA_DIR, { recursive: true });
    await fsPromises.mkdir(UPLOADS_DIR, { recursive: true });
    // Initialize empty data structure if file doesn't exist
    try {
      await fsPromises.access(DATA_FILE);
    } catch {
      await fsPromises.writeFile(DATA_FILE, JSON.stringify({
        questions: [],
        lastUpdated: new Date().toISOString(),
        dailyStreak: 0,
        lastSolvedDate: null
      }, null, 2));
    }
  } catch (error) {
    console.error('Error ensuring data directory:', error);
  }
}

// Initialize data directory on startup
ensureDataDir();

// Configure multer for file uploads
const upload = multer({ dest: UPLOADS_DIR });

// Helper function to read data
async function readData() {
  try {
    const data = await fsPromises.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading data:', error);
    return { questions: [], lastUpdated: new Date().toISOString(), dailyStreak: 0, lastSolvedDate: null };
  }
}

// Helper function to write data
async function writeData(data) {
  try {
    await fsPromises.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing data:', error);
    return false;
  }
}

// Calculate progress statistics
function calculateStats(questions) {
  const total = questions.length;
  const completed = questions.filter(q => q.status === 'Solved').length;
  const remaining = total - completed;
  // Use Math.ceil to ensure at least 1% for any progress, or use toFixed(1) for decimals
  // Calculate progress percentage - show at least 1% if any questions completed, otherwise use exact calculation
  const progress = total > 0 
    ? (completed > 0 ? Math.max(1, Math.round((completed / total) * 100)) : 0)
    : 0;
  
  // Topic-wise progress
  const topicProgress = {};
  questions.forEach(q => {
    if (!topicProgress[q.topic]) {
      topicProgress[q.topic] = { total: 0, completed: 0 };
    }
    topicProgress[q.topic].total++;
    if (q.status === 'Solved') {
      topicProgress[q.topic].completed++;
    }
  });
  
  return { total, completed, remaining, progress, topicProgress };
}

// Routes

// Get all questions
app.get('/api/questions', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.questions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// Get single question
app.get('/api/questions/:id', async (req, res) => {
  try {
    const data = await readData();
    const question = data.questions.find(q => q.id === req.params.id);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    res.json(question);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch question' });
  }
});

// Update question
app.put('/api/questions/:id', async (req, res) => {
  try {
    const data = await readData();
    const index = data.questions.findIndex(q => q.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Question not found' });
    }
    
    // Update question
    data.questions[index] = { ...data.questions[index], ...req.body };
    
    // Update last updated timestamp
    data.lastUpdated = new Date().toISOString();
    
    // Update streak if question is marked as solved
    if (req.body.status === 'Solved' && data.questions[index].status !== 'Solved') {
      const today = new Date().toDateString();
      const lastSolved = data.lastSolvedDate ? new Date(data.lastSolvedDate).toDateString() : null;
      
      if (lastSolved === today) {
        // Already solved today, no change
      } else if (lastSolved === new Date(Date.now() - 86400000).toDateString()) {
        // Solved yesterday, increment streak
        data.dailyStreak = (data.dailyStreak || 0) + 1;
        data.lastSolvedDate = new Date().toISOString();
      } else {
        // New streak
        data.dailyStreak = 1;
        data.lastSolvedDate = new Date().toISOString();
      }
    }
    
    await writeData(data);
    res.json(data.questions[index]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update question' });
  }
});

// Get dashboard stats
app.get('/api/stats', async (req, res) => {
  try {
    const data = await readData();
    const stats = calculateStats(data.questions);
    res.json({
      ...stats,
      dailyStreak: data.dailyStreak || 0,
      lastSolvedDate: data.lastSolvedDate
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Get daily tracker data
app.get('/api/daily-tracker', async (req, res) => {
  try {
    const data = await readData();
    const today = new Date().toDateString();
    
    const todaySolved = data.questions.filter(q => {
      if (q.status === 'Solved' && q.solvedDate) {
        return new Date(q.solvedDate).toDateString() === today;
      }
      return false;
    });
    
    const pending = data.questions.filter(q => q.status !== 'Solved');
    
    // Calculate today's time spent (in minutes)
    const todayTimeSpent = todaySolved.reduce((sum, q) => sum + (q.timeSpent || 0), 0);
    
    // ------------ 30-day detailed progress (for chart + list) ------------
    const dailyProgress30 = {};
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // ------------ 1-year heatmap data ------------
    const oneYearAgo = new Date();
    oneYearAgo.setDate(oneYearAgo.getDate() - 365);
    const yearlyHeatmap = {};
    
    data.questions.forEach(q => {
      if (q.status === 'Solved' && q.solvedDate) {
        const solved = new Date(q.solvedDate);
        const solvedKey = solved.toDateString();

        // 30 day window
        if (solved >= thirtyDaysAgo) {
          if (!dailyProgress30[solvedKey]) {
            dailyProgress30[solvedKey] = {
              date: solvedKey,
              questionsSolved: 0,
              questions: [],
              timeSpent: 0
            };
          }
          dailyProgress30[solvedKey].questionsSolved++;
          dailyProgress30[solvedKey].questions.push({
            name: q.name,
            topic: q.topic,
            timeSpent: q.timeSpent || 0
          });
          dailyProgress30[solvedKey].timeSpent += (q.timeSpent || 0);
        }

        // 1 year window for heatmap / streak
        if (solved >= oneYearAgo) {
          if (!yearlyHeatmap[solvedKey]) {
            yearlyHeatmap[solvedKey] = {
              date: solvedKey,
              questionsSolved: 0,
              timeSpent: 0
            };
          }
          yearlyHeatmap[solvedKey].questionsSolved++;
          yearlyHeatmap[solvedKey].timeSpent += (q.timeSpent || 0);
        }
      }
    });
    
    // Convert 30-day progress to sorted array
    const dailyProgressArray = Object.values(dailyProgress30).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    // Build ordered list of days for last year for the heatmap
    const yearlyHeatmapArray = [];
    const dayCursor = new Date(oneYearAgo);
    while (dayCursor <= new Date()) {
      const key = dayCursor.toDateString();
      const entry = yearlyHeatmap[key] || {
        date: key,
        questionsSolved: 0,
        timeSpent: 0
      };
      yearlyHeatmapArray.push(entry);
      dayCursor.setDate(dayCursor.getDate() + 1);
    }

    // Calculate total active days & max streak from yearly data
    let totalActiveDays = 0;
    let maxStreak = 0;
    let currentStreak = 0;
    yearlyHeatmapArray.forEach(day => {
      if (day.questionsSolved > 0) {
        totalActiveDays += 1;
        currentStreak += 1;
        if (currentStreak > maxStreak) maxStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    });
    
    res.json({
      todaySolved: todaySolved.length,
      todaySolvedQuestions: todaySolved,
      pending: pending.length,
      pendingQuestions: pending.slice(0, 10), // First 10 pending
      streak: data.dailyStreak || 0,
      todayTimeSpent: Math.round(todayTimeSpent / 60), // Convert to hours
      dailyProgress: dailyProgressArray,
      yearlyHeatmap: yearlyHeatmapArray,
      totalActiveDays,
      maxStreak
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch daily tracker data' });
  }
});

// Import CSV file
app.post('/api/import', upload.single('file'), async (req, res) => {
  let filePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please select a CSV file.' });
    }
    
    const questions = [];
    filePath = req.file.path;
    
    console.log('Importing file:', req.file.originalname, 'Size:', req.file.size);
    
    // Parse CSV file
    await new Promise((resolve, reject) => {
      const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
      let rowCount = 0;
      let headers = null;
      
      stream
        .pipe(csv({
          skipEmptyLines: true,
          skipLinesWithError: false,
          mapHeaders: ({ header }) => {
            // Remove BOM (Byte Order Mark) that Google Sheets sometimes adds
            return header.replace(/^\uFEFF/, '').trim();
          }
        }))
        .on('headers', (headerList) => {
          headers = headerList;
          console.log('CSV Headers found:', headerList);
        })
        .on('data', (row) => {
          rowCount++;
          
          // Try multiple column name variations (case-insensitive, with/without spaces)
          const getColumnValue = (variations) => {
            for (const key in row) {
              const lowerKey = key.toLowerCase().trim();
              for (const variation of variations) {
                if (lowerKey === variation.toLowerCase().trim()) {
                  return row[key] || '';
                }
              }
            }
            return '';
          };
          
          // Expected CSV columns: Question Name, Topic, Difficulty, Question Link
          const questionName = getColumnValue(['Question Name', 'Question', 'Name', 'question', 'Problem', 'Title']) ||
                               row['Question Name'] || row['Question'] || row['Name'] || row['question'] || 
                               row['Problem'] || row['Title'] || '';
          
          const topic = getColumnValue(['Topic', 'topic', 'Category', 'category']) ||
                       row['Topic'] || row['topic'] || row['Category'] || row['category'] || 'Uncategorized';
          
          const difficulty = getColumnValue(['Difficulty', 'difficulty', 'Level', 'level']) ||
                            row['Difficulty'] || row['difficulty'] || row['Level'] || row['level'] || 'Medium';
          
          const questionLink = getColumnValue(['Question Link', 'Link', 'link', 'URL', 'url']) ||
                              row['Question Link'] || row['Link'] || row['link'] || row['URL'] || row['url'] || '';
          
          if (questionName && questionName.trim()) {
            questions.push({
              id: `q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              name: questionName.trim(),
              topic: topic.trim() || 'Uncategorized',
              difficulty: difficulty.trim() || 'Medium',
              link: questionLink.trim(),
              status: 'Not Started',
              solution: '',
              mistakes: '',
              learnings: '',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          }
        })
        .on('end', () => {
          console.log(`Parsed ${rowCount} rows, found ${questions.length} valid questions`);
          resolve();
        })
        .on('error', (err) => {
          console.error('CSV parsing error:', err);
          reject(new Error(`CSV parsing failed: ${err.message}`));
        });
    });
    
    // Delete uploaded file
    if (filePath) {
      try {
        await fsPromises.unlink(filePath);
      } catch (unlinkError) {
        console.warn('Could not delete uploaded file:', unlinkError);
      }
    }
    
    if (questions.length === 0) {
      return res.status(400).json({ 
        error: 'No valid questions found in CSV file. Please check:\n' +
               '1. CSV has headers: Question Name, Topic, Difficulty, Question Link\n' +
               '2. At least one row has a question name\n' +
               '3. File is valid CSV format'
      });
    }
    
    // Save questions to data file
    const data = await readData();
    data.questions = questions; // Replace existing questions
    data.lastUpdated = new Date().toISOString();
    const writeSuccess = await writeData(data);
    
    if (!writeSuccess) {
      return res.status(500).json({ error: 'Failed to save questions to database' });
    }
    
    console.log(`Successfully imported ${questions.length} questions`);
    res.json({ 
      message: `Successfully imported ${questions.length} questions`,
      count: questions.length 
    });
  } catch (error) {
    console.error('Import error:', error);
    
    // Clean up uploaded file on error
    if (filePath) {
      try {
        await fsPromises.unlink(filePath);
      } catch (unlinkError) {
        console.warn('Could not delete uploaded file:', unlinkError);
      }
    }
    
    // Provide more detailed error messages
    let errorMessage = 'Failed to import CSV file. ';
    if (error.message.includes('ENOENT')) {
      errorMessage += 'File not found or could not be read.';
    } else if (error.message.includes('parsing')) {
      errorMessage += 'CSV parsing error. Please ensure the file is a valid CSV format.';
    } else if (error.message.includes('permission')) {
      errorMessage += 'Permission denied. Check file permissions.';
    } else {
      errorMessage += error.message || 'Unknown error occurred.';
    }
    
    res.status(500).json({ error: errorMessage });
  }
});

// Debug endpoint to check CSV format (for troubleshooting)
app.post('/api/debug-csv', upload.single('file'), async (req, res) => {
  let filePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    filePath = req.file.path;
    const rows = [];
    const headers = [];
    
    await new Promise((resolve, reject) => {
      const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
      let firstRow = true;
      
      stream
        .pipe(csv())
        .on('headers', (headerList) => {
          headers.push(...headerList);
        })
        .on('data', (row) => {
          if (firstRow) {
            firstRow = false;
            headers.push(...Object.keys(row));
          }
          rows.push(row);
          if (rows.length >= 3) {
            resolve(); // Just get first 3 rows for debugging
            return;
          }
        })
        .on('end', resolve)
        .on('error', reject);
    });
    
    // Delete uploaded file
    if (filePath) {
      try {
        await fsPromises.unlink(filePath);
      } catch (e) {}
    }
    
    res.json({
      headers: headers.length > 0 ? headers : (rows[0] ? Object.keys(rows[0]) : []),
      sampleRows: rows.slice(0, 3),
      totalRows: rows.length
    });
  } catch (error) {
    if (filePath) {
      try {
        await fsPromises.unlink(filePath);
      } catch (e) {}
    }
    res.status(500).json({ error: error.message });
  }
});

// AI Assistant endpoint (placeholder)
app.post('/api/ai-assistant', async (req, res) => {
  try {
    const { questionId, question } = req.body;
    
    // Placeholder AI responses
    const responses = {
      mistakes: "Review your solution for edge cases. Common mistakes include: off-by-one errors, not handling empty inputs, and incorrect boundary conditions.",
      betterApproach: "Consider using a two-pointer technique or hash map for better time complexity. The optimal solution typically reduces time complexity from O(n²) to O(n).",
      keyConcept: "This problem uses the concept of [Topic]. Key points: understanding the problem constraints, identifying patterns, and optimizing space/time complexity.",
      summary: "Focus on understanding the core algorithm pattern. Practice similar problems to reinforce this concept."
    };
    
    // Simulate AI processing delay
    setTimeout(() => {
      res.json(responses);
    }, 1000);
  } catch (error) {
    res.status(500).json({ error: 'AI Assistant error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

