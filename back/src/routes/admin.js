const express = require('express');
const db = require('../db');
const { authMiddleware, roleGuard } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/dashboard
router.get('/dashboard', authMiddleware, roleGuard('admin', 'staff'), (req, res) => {
  try {
    const totalExams = db.prepare('SELECT COUNT(*) as count FROM exams').get().count;
    const activeStudents = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'").get().count;

    // Average score from results
    const avgRow = db.prepare('SELECT AVG(score) as avg FROM results').get();
    const avgScore = avgRow.avg ? Math.round(avgRow.avg) : 0;

    // Pass rate
    const totalResults = db.prepare('SELECT COUNT(*) as count FROM results').get().count;
    const passedResults = db.prepare('SELECT COUNT(*) as count FROM results WHERE passed = 1').get().count;
    const passRate = totalResults > 0 ? Math.round((passedResults / totalResults) * 100) : 0;

    // Recent activity
    const recentActivity = db.prepare(`
      SELECT r.id, u.name as student, e.title as exam, r.score, r.created_at as date
      FROM results r
      JOIN users u ON r.user_id = u.id
      JOIN exams e ON r.exam_id = e.id
      ORDER BY r.created_at DESC
      LIMIT 5
    `).all();

    const activity = recentActivity.map(a => ({
      text: `${a.student} scored ${Math.round(a.score)}% on ${a.exam}`,
      time: a.date || 'recently'
    }));

    // Recent exams
    const recentExams = db.prepare(`
      SELECT e.id, e.title, e.date, e.duration, e.status,
        (SELECT COUNT(*) FROM questions WHERE exam_id = e.id) as totalQuestions,
        (SELECT COUNT(DISTINCT ea.user_id) FROM exam_attempts ea WHERE ea.exam_id = e.id) as totalStudents
      FROM exams e
      ORDER BY e.created_at DESC
      LIMIT 5
    `).all().map(e => ({
      ...e,
      id: String(e.id)
    }));

    // Chart data (performance over months)
    const chartData = [
      { month: 'Nov', average: 70 },
      { month: 'Dec', average: 72 },
      { month: 'Jan', average: 75 },
      { month: 'Feb', average: 78 },
      { month: 'Mar', average: avgScore || 76 },
    ];

    res.json({
      success: true,
      data: {
        kpis: [
          { label: 'Total Exams', value: totalExams || 0, change: 0, trend: 'neutral' },
          { label: 'Active Students', value: activeStudents.toLocaleString(), change: 0, trend: 'neutral' },
          { label: 'Avg Score', value: `${avgScore}%`, change: 0, trend: 'neutral' },
          { label: 'Pass Rate', value: `${passRate}%`, change: 0, trend: 'neutral' },
        ],
        chartData,
        activity,
        recentExams
      }
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/admin/students
router.get('/students', authMiddleware, roleGuard('admin', 'staff'), (req, res) => {
  try {
    const students = db.prepare(`
      SELECT id, name, email, role, created_at as joined, 'active' as status
      FROM users
      WHERE role = 'student'
      ORDER BY name ASC
    `).all().map(s => ({
      ...s,
      joined: s.joined ? s.joined.split(' ')[0] : 'Just now'
    }));

    res.json({ success: true, data: students });
  } catch (err) {
    console.error('Admin get students error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
