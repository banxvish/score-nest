const db = require('./db');

console.log('Seeding exactly 5 mock exams and 5 mock results...');

try {
  // Clear any existing exam data (leaving the users table intact)
  db.exec(`
    DELETE FROM responses;
    DELETE FROM results;
    DELETE FROM exam_attempts;
    DELETE FROM questions;
    DELETE FROM exams;
  `);

  const adminQuery = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  const adminId = adminQuery ? adminQuery.id : 1;

  // 1. Create exactly 5 Exams
  const examsData = [
    { title: 'Information Security Basics', date: '2026-03-25', duration: 45, status: 'active', total_marks: 100 },
    { title: 'Cloud Computing Fundamentals', date: '2026-03-26', duration: 60, status: 'published', total_marks: 100 },
    { title: 'Data Structures Midterm', date: '2026-03-27', duration: 90, status: 'completed', total_marks: 100 },
    { title: 'Intro to React Engineering', date: '2026-03-28', duration: 30, status: 'active', total_marks: 100 },
    { title: 'Advanced System Architecture', date: '2026-03-29', duration: 120, status: 'draft', total_marks: 100 }
  ];

  const insertExam = db.prepare('INSERT INTO exams (title, date, duration, status, total_marks, created_by) VALUES (?, ?, ?, ?, ?, ?)');
  const examIds = [];

  for (const ex of examsData) {
    const info = insertExam.run(ex.title, ex.date, ex.duration, ex.status, ex.total_marks, adminId);
    examIds.push(info.lastInsertRowid);
  }

  console.log('✅ Created 5 Exams');

  // 2. Create 5 questions for each exam
  const insertQ = db.prepare('INSERT INTO questions (exam_id, question_text, options, correct_answer, difficulty, question_type) VALUES (?, ?, ?, ?, ?, ?)');

  for (const eId of examIds) {
    for (let i = 1; i <= 5; i++) {
      const opts = JSON.stringify(['Correct Option', 'Wrong Option 1', 'Wrong Option 2', 'Wrong Option 3']);
      insertQ.run(eId, `Sample Question ${i} for Exam Topic`, opts, 'Correct Option', 'medium', 'mcq');
    }
  }

  // 3. Create exactly 5 Exam Attempts and Results
  const getStudents = db.prepare("SELECT id FROM users WHERE role = 'student' LIMIT 5").all();
  if (getStudents.length < 5) {
    console.log("Not enough students, skipped results seeding");
    process.exit();
  }

  const insertAttempt = db.prepare("INSERT INTO exam_attempts (user_id, exam_id, status, submitted_at) VALUES (?, ?, 'completed', CURRENT_TIMESTAMP)");
  const insertResult = db.prepare("INSERT INTO results (attempt_id, user_id, exam_id, score, total_marks, passed) VALUES (?, ?, ?, ?, ?, ?)");
  const insertResponse = db.prepare("INSERT INTO responses (attempt_id, question_id, selected_answer) VALUES (?, ?, ?)");

  const mockScores = [
    { student: getStudents[0].id, exam: examIds[0], score: 85, passed: 1 },
    { student: getStudents[1].id, exam: examIds[2], score: 92, passed: 1 },
    { student: getStudents[2].id, exam: examIds[2], score: 35, passed: 0 },
    { student: getStudents[3].id, exam: examIds[3], score: 78, passed: 1 },
    { student: getStudents[4].id, exam: examIds[1], score: 60, passed: 1 }
  ];

  for (const item of mockScores) {
    const attemptInfo = insertAttempt.run(item.student, item.exam);
    const attemptId = attemptInfo.lastInsertRowid;
    
    insertResult.run(attemptId, item.student, item.exam, item.score, 100, item.passed);
    
    // mock 5 responses
    const qIds = db.prepare("SELECT id FROM questions WHERE exam_id = ?").all(item.exam);
    for (const q of qIds) {
      insertResponse.run(attemptId, q.id, item.passed ? 'Correct Option' : 'Wrong Option 1');
    }
  }

  console.log('✅ Created 5 Results and corresponding reports');
  console.log('🎉 Done!');

} catch (err) {
  console.error("Error creating mock content:", err);
}
