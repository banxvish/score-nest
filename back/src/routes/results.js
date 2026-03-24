const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/results/:examId - get results for an exam (admin view)
router.get('/:examId', authMiddleware, (req, res) => {
  try {
    const examId = parseInt(req.params.examId);
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(examId);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    const results = db.prepare(`
      SELECT r.*, u.name as student, u.email
      FROM results r
      JOIN users u ON r.user_id = u.id
      WHERE r.exam_id = ?
      ORDER BY r.score DESC
    `).all(examId);

    // Score distribution
    const barData = [
      { range: '0-20', count: 0 },
      { range: '21-40', count: 0 },
      { range: '41-60', count: 0 },
      { range: '61-80', count: 0 },
      { range: '81-100', count: 0 },
    ];

    let passCount = 0;
    let failCount = 0;

    results.forEach(r => {
      if (r.score <= 20) barData[0].count++;
      else if (r.score <= 40) barData[1].count++;
      else if (r.score <= 60) barData[2].count++;
      else if (r.score <= 80) barData[3].count++;
      else barData[4].count++;

      if (r.passed) passCount++;
      else failCount++;
    });

    // Reports data
    const reports = results.map(r => ({
      id: r.id,
      student: r.student,
      exam: exam.title,
      date: r.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
      score: Math.round(r.score),
      status: r.passed ? 'pass' : 'fail'
    }));

    res.json({
      success: true,
      data: {
        exam: { id: String(exam.id), title: exam.title },
        barData,
        pieData: [
          { name: 'Pass', value: passCount },
          { name: 'Fail', value: failCount }
        ],
        reports
      }
    });
  } catch (err) {
    console.error('Get results error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/results/user/:userId - get results for a specific user
router.get('/user/:userId', authMiddleware, (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    const results = db.prepare(`
      SELECT r.*, e.title as exam_title
      FROM results r
      JOIN exams e ON r.exam_id = e.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `).all(userId);

    // Get detailed answer review for the latest result
    let answerReview = [];
    if (results.length > 0) {
      const latestAttemptId = results[0].attempt_id;
      answerReview = db.prepare(`
        SELECT q.question_text as q, resp.selected_answer as selected, q.correct_answer as correct
        FROM responses resp
        JOIN questions q ON resp.question_id = q.id
        WHERE resp.attempt_id = ?
      `).all(latestAttemptId).map(a => ({
        ...a,
        isCorrect: a.selected === a.correct
      }));
    }

    const mapped = results.map(r => ({
      id: r.id,
      examTitle: r.exam_title,
      score: Math.round(r.score),
      totalMarks: r.total_marks,
      passed: !!r.passed,
      date: r.created_at
    }));

    res.json({
      success: true,
      data: {
        results: mapped,
        answerReview
      }
    });
  } catch (err) {
    console.error('Get user results error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
