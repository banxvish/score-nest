const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Initialize DB (creates tables)
require('./db');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/student');
const examRoutes = require('./routes/exams');
const resultRoutes = require('./routes/results');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/results', resultRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Sandy API is running', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Sandy Backend API running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   POST /api/auth/login`);
  console.log(`   POST /api/auth/register`);
  console.log(`   GET  /api/auth/me`);
  console.log(`   GET  /api/admin/dashboard`);
  console.log(`   GET  /api/student/dashboard`);
  console.log(`   GET  /api/exams`);
  console.log(`   POST /api/exams`);
  console.log(`   GET  /api/exams/:id`);
  console.log(`   DELETE /api/exams/:id`);
  console.log(`   POST /api/exams/:id/submit`);
  console.log(`   GET  /api/results/:examId`);
  console.log(`   GET  /api/results/user/:userId`);
  console.log(`\n💡 Run 'npm run seed' to populate demo data\n`);
});
