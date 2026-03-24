const express = require('express');
const db = require('../db');
const { authMiddleware, roleGuard } = require('../middleware/auth');

const router = express.Router();

// GET /api/exams - get all exams
router.get('/', authMiddleware, (req, res) => {
  try {
    const exams = db.prepare(`
      SELECT e.id, e.title, e.date, e.duration, e.status, e.total_marks,
        (SELECT COUNT(*) FROM questions WHERE exam_id = e.id) as totalQuestions,
        (SELECT COUNT(DISTINCT ea.user_id) FROM exam_attempts ea WHERE ea.exam_id = e.id) as totalStudents
      FROM exams e
      ORDER BY e.created_at DESC
    `).all().map(e => ({
      id: String(e.id),
      title: e.title,
      date: e.date,
      duration: e.duration,
      status: e.status,
      totalQuestions: e.totalQuestions,
      totalStudents: e.totalStudents || 0,
    }));

    res.json({ success: true, data: exams });
  } catch (err) {
    console.error('Get exams error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/exams/:id - get exam with questions
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(req.params.id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    const questions = db.prepare('SELECT * FROM questions WHERE exam_id = ?').all(exam.id).map(q => ({
      id: q.id,
      text: q.question_text,
      options: JSON.parse(q.options),
      // Only send correct answer to admin/staff
      ...(req.user.role !== 'student' ? { correctAnswer: q.correct_answer } : {}),
      difficulty: q.difficulty,
      type: q.question_type,
    }));

    res.json({
      success: true,
      data: {
        id: String(exam.id),
        title: exam.title,
        date: exam.date,
        duration: exam.duration,
        status: exam.status,
        totalMarks: exam.total_marks,
        questions
      }
    });
  } catch (err) {
    console.error('Get exam error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/exams - create exam with questions
router.post('/', authMiddleware, roleGuard('admin', 'staff'), (req, res) => {
  try {
    const { title, duration, totalMarks, date, status, questions } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const examResult = db.prepare(
      'INSERT INTO exams (title, duration, total_marks, date, status, created_by) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      title,
      duration || 60,
      totalMarks || 100,
      date || new Date().toISOString().split('T')[0],
      status || 'draft',
      req.user.id
    );

    const examId = examResult.lastInsertRowid;

    // Insert questions
    if (questions && questions.length > 0) {
      const insertQ = db.prepare(
        'INSERT INTO questions (exam_id, question_text, options, correct_answer, difficulty, question_type) VALUES (?, ?, ?, ?, ?, ?)'
      );

      const insertMany = db.transaction((qs) => {
        for (const q of qs) {
          const options = Array.isArray(q.options) ? JSON.stringify(q.options) : q.options;
          const correct = q.correct || q.correctAnswer || q.options?.[q.correctIndex] || '';
          insertQ.run(examId, q.text || q.question, options, correct, q.difficulty || 'medium', q.type || 'mcq');
        }
      });

      insertMany(questions);
    }

    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(examId);
    const qCount = db.prepare('SELECT COUNT(*) as count FROM questions WHERE exam_id = ?').get(examId).count;

    res.status(201).json({
      success: true,
      data: {
        id: String(exam.id),
        title: exam.title,
        date: exam.date,
        duration: exam.duration,
        status: exam.status,
        totalQuestions: qCount,
        totalStudents: 0
      }
    });
  } catch (err) {
    console.error('Create exam error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/exams/:id
router.delete('/:id', authMiddleware, roleGuard('admin', 'staff'), (req, res) => {
  try {
    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(req.params.id);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    // Delete cascade: questions, attempts, responses, results
    db.prepare('DELETE FROM responses WHERE attempt_id IN (SELECT id FROM exam_attempts WHERE exam_id = ?)').run(exam.id);
    db.prepare('DELETE FROM results WHERE exam_id = ?').run(exam.id);
    db.prepare('DELETE FROM exam_attempts WHERE exam_id = ?').run(exam.id);
    db.prepare('DELETE FROM questions WHERE exam_id = ?').run(exam.id);
    db.prepare('DELETE FROM exams WHERE id = ?').run(exam.id);

    res.json({ success: true, message: 'Exam deleted' });
  } catch (err) {
    console.error('Delete exam error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/exams/:id/submit - student submits an exam
router.post('/:id/submit', authMiddleware, roleGuard('student'), (req, res) => {
  try {
    const examId = parseInt(req.params.id);
    const userId = req.user.id;
    const { answers } = req.body; // { questionId: selectedAnswer, ... }

    const exam = db.prepare('SELECT * FROM exams WHERE id = ?').get(examId);
    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    // Check if user already submitted this exam
    let completedAttempt = db.prepare(
      "SELECT id FROM exam_attempts WHERE user_id = ? AND exam_id = ? AND status = 'completed'"
    ).get(userId, examId);

    if (completedAttempt) {
      return res.status(403).json({ success: false, message: 'You have already completed this exam' });
    }

    // Check for existing in-progress attempt or create one
    let attempt = db.prepare(
      "SELECT * FROM exam_attempts WHERE user_id = ? AND exam_id = ? AND status = 'in-progress'"
    ).get(userId, examId);

    if (!attempt) {
      const result = db.prepare(
        'INSERT INTO exam_attempts (user_id, exam_id, status) VALUES (?, ?, ?)'
      ).run(userId, examId, 'in-progress');
      attempt = db.prepare('SELECT * FROM exam_attempts WHERE id = ?').get(result.lastInsertRowid);
    }

    // Get all questions for this exam
    const questions = db.prepare('SELECT * FROM questions WHERE exam_id = ?').all(examId);

    // Store responses and calculate score
    let correctCount = 0;
    const insertResponse = db.prepare(
      'INSERT INTO responses (attempt_id, question_id, selected_answer) VALUES (?, ?, ?)'
    );

    const processSubmission = db.transaction(() => {
      for (const q of questions) {
        const selected = answers?.[String(q.id)] ?? answers?.[q.id] ?? '';
        insertResponse.run(attempt.id, q.id, String(selected));

        // Compare – handle index-based or text-based answers
        const options = JSON.parse(q.options);
        let isCorrect = false;

        if (String(selected) === q.correct_answer) {
          isCorrect = true;
        } else if (!isNaN(selected) && options[parseInt(selected)] === q.correct_answer) {
          isCorrect = true;
        }

        if (isCorrect) correctCount++;
      }

      const totalQ = questions.length;
      const score = totalQ > 0 ? (correctCount / totalQ) * 100 : 0;
      const passed = score >= 40;

      // Update attempt
      db.prepare(
        "UPDATE exam_attempts SET status = 'completed', submitted_at = CURRENT_TIMESTAMP WHERE id = ?"
      ).run(attempt.id);

      // Create result
      db.prepare(
        'INSERT INTO results (attempt_id, user_id, exam_id, score, total_marks, passed) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(attempt.id, userId, examId, score, exam.total_marks, passed ? 1 : 0);

      return { score: Math.round(score), correctCount, total: totalQ, passed };
    });

    const result = processSubmission();

    // Build answer review
    const answerReview = questions.map(q => {
      const selected = answers?.[String(q.id)] ?? answers?.[q.id] ?? '';
      const options = JSON.parse(q.options);
      let selectedText = String(selected);
      if (!isNaN(selected) && options[parseInt(selected)]) {
        selectedText = options[parseInt(selected)];
      }

      return {
        q: q.question_text,
        selected: selectedText,
        correct: q.correct_answer,
        isCorrect: selectedText === q.correct_answer
      };
    });

    res.json({
      success: true,
      data: {
        score: result.score,
        correctCount: result.correctCount,
        total: result.total,
        passed: result.passed,
        answerReview
      }
    });
  } catch (err) {
    console.error('Submit exam error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
