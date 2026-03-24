const express = require('express');
const db = require('../db');
const { authMiddleware, roleGuard } = require('../middleware/auth');

const router = express.Router();

// GET /api/student/dashboard
router.get('/dashboard', authMiddleware, roleGuard('student'), (req, res) => {
  try {
    const userId = req.user.id;

    // Exams taken
    const examsTaken = db.prepare(
      "SELECT COUNT(*) as count FROM exam_attempts WHERE user_id = ? AND status = 'completed'"
    ).get(userId).count;

    // Average score
    const avgRow = db.prepare('SELECT AVG(score) as avg FROM results WHERE user_id = ?').get(userId);
    const avgScore = avgRow.avg ? Math.round(avgRow.avg) : 0;

    // Upcoming exams (published or active exams not yet attempted)
    const upcoming = db.prepare(`
      SELECT COUNT(*) as count FROM exams
      WHERE status IN ('published', 'active')
      AND id NOT IN (SELECT exam_id FROM exam_attempts WHERE user_id = ?)
    `).get(userId).count;

    // Rank (based on average score among all students)
    const allStudentAvgs = db.prepare(`
      SELECT user_id, AVG(score) as avg_score
      FROM results
      GROUP BY user_id
      ORDER BY avg_score DESC
    `).all();

    let rank = 0; // default empty rank
    const myIndex = allStudentAvgs.findIndex(s => s.user_id === userId);
    if (myIndex >= 0) rank = myIndex + 1;

    // Student's exams list
    const studentExams = db.prepare(`
      SELECT e.id, e.title, e.date as schedule, e.duration, e.status as exam_status,
        ea.status as attempt_status, r.score
      FROM exams e
      LEFT JOIN exam_attempts ea ON ea.exam_id = e.id AND ea.user_id = ?
      LEFT JOIN results r ON r.exam_id = e.id AND r.user_id = ?
      WHERE e.status IN ('published', 'active', 'completed')
      ORDER BY e.created_at DESC
    `).all(userId, userId).map(e => {
      let status = 'upcoming';
      if (e.attempt_status === 'completed') status = 'completed';
      else if (e.exam_status === 'active') status = 'available';
      else if (e.exam_status === 'completed' && e.attempt_status !== 'completed') status = 'missed';

      return {
        id: String(e.id),
        title: e.title,
        schedule: e.schedule || 'TBD',
        duration: e.duration,
        status,
        score: e.score != null ? Math.round(e.score) : undefined,
      };
    });

    res.json({
      success: true,
      data: {
        kpis: [
          { label: 'Exams Taken', value: examsTaken || 0, change: 0, trend: 'neutral' },
          { label: 'Avg Score', value: `${avgScore}%`, change: 0, trend: 'neutral' },
          { label: 'Upcoming', value: upcoming || 0, change: 0, trend: 'neutral' },
          { label: 'Rank', value: rank > 0 ? `#${rank}` : 'N/A', change: 0, trend: 'neutral' },
        ],
        exams: studentExams
      }
    });
  } catch (err) {
    console.error('Student dashboard error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
