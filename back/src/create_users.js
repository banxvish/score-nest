const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('./db');

console.log('Generating users...');

// Clear existing users (and associated data just in case)
db.exec(`
  DELETE FROM responses;
  DELETE FROM results;
  DELETE FROM exam_attempts;
  DELETE FROM users;
`);

const passwordStr = 'pass1234';
const passwordHash = bcrypt.hashSync(passwordStr, 10);

const insertUser = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');

const credentials = [];
credentials.push('========================================================');
credentials.push('                EXAMFLOW LOGIN CREDENTIALS              ');
credentials.push('========================================================\n');

// 1 Admin
insertUser.run('Admin One', 'admin1@examflow.com', passwordHash, 'admin');
credentials.push('[ADMIN]');
credentials.push('Name: Admin One | Email: admin1@examflow.com | Pass: pass1234\n');

// 2 Staff
credentials.push('[STAFF]');
for(let i=1; i<=2; i++) {
  const name = `Staff ${i}`;
  const email = `staff${i}@examflow.com`;
  insertUser.run(name, email, passwordHash, 'staff');
  credentials.push(`Name: ${name.padEnd(10, ' ')} | Email: ${email.padEnd(20, ' ')} | Pass: pass1234`);
}
credentials.push('');

// 30 Students
credentials.push('[STUDENTS]');
for(let i=1; i<=30; i++) {
  const name = `Student ${i}`;
  const email = `student${i}@examflow.com`;
  insertUser.run(name, email, passwordHash, 'student');
  // Format nicely for text file
  credentials.push(`Name: ${name.padEnd(10, ' ')} | Email: ${email.padEnd(21, ' ')} | Pass: pass1234`);
}

const txtPath = path.join(__dirname, '..', 'credentials.txt');
fs.writeFileSync(txtPath, credentials.join('\n'), 'utf8');

console.log('✅ Created 1 Admin, 2 Staff, 30 Students.');
console.log('📄 Credentials saved to credentials.txt');
