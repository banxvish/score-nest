const bcrypt = require('bcryptjs');
const db = require('./db');

console.log('🌱 Seeding database...');

// Clear existing data
db.exec(`
  DELETE FROM responses;
  DELETE FROM results;
  DELETE FROM exam_attempts;
  DELETE FROM questions;
  DELETE FROM exams;
  DELETE FROM users;
`);

// Create users
const password = bcrypt.hashSync('password', 10);

db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run('Admin User', 'admin@exam.io', password, 'admin');
db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run('Staff User', 'staff@exam.io', password, 'staff');
console.log('✅ Users seeded');
console.log('🎉 Database seeded successfully!');
