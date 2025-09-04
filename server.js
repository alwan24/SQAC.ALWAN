const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allows your web app to connect
app.use(bodyParser.json()); // Parse JSON data
app.use(bodyParser.urlencoded({ extended: true }));

// Data file path
const DATA_FILE = path.join(__dirname, 'data.json');

// Initialize data file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ achievements: [] }));
}

// Helper function to read data
function readData() {
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
}

// Helper function to write data
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// API ENDPOINTS

// Get all achievements (with optional filtering)
app.get('/api/achievements', (req, res) => {
  try {
    const data = readData();
    let achievements = data.achievements;
    
    // Apply filters if provided
    const { category, studentName } = req.query;
    if (category) {
      achievements = achievements.filter(a => a.category === category);
    }
    if (studentName) {
      achievements = achievements.filter(a => a.studentName === studentName);
    }
    
    res.json({ status: 'success', data: achievements });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Get all unique student names
app.get('/api/students', (req, res) => {
  try {
    const data = readData();
    const students = [...new Set(data.achievements.map(a => a.studentName))];
    res.json({ status: 'success', data: students });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Add new achievement
app.post('/api/achievements', (req, res) => {
  try {
    const { studentName, title, description, category, date, link } = req.body;
    
    // Validate required fields
    if (!studentName || !title || !description || !category || !date) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Missing required fields' 
      });
    }
    
    const data = readData();
    const newAchievement = {
      id: Date.now(), // Simple ID generation
      studentName,
      title,
      description,
      category,
      date,
      link: link || ''
    };
    
    data.achievements.push(newAchievement);
    writeData(data);
    
    res.json({ status: 'success', data: newAchievement });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API endpoints:`);
  console.log(`  GET  /api/achievements - Get all achievements`);
  console.log(`  GET  /api/students - Get all student names`);
  console.log(`  POST /api/achievements - Add new achievement`);
});