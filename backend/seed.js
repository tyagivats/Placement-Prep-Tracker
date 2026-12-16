const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Job = require('./models/Job');
const Task = require('./models/Task');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({}); await Job.deleteMany({}); await Task.deleteMany({});

  const hashed = await bcrypt.hash('123456', 10);
  const user = await User.create({ name: 'Piku', email: 'piku@test.com', password: hashed });

  await Job.create([
    { user: user._id, company: 'Google', role: 'SDE Intern', status: 'Interview', deadline: new Date('2026-12-20'), link: 'https://careers.google.com' },
    { user: user._id, company: 'Amazon', role: 'SDE - 1', status: 'Applied', deadline: new Date('2026-12-25'), link: '' },
    { user: user._id, company: 'Microsoft', role: 'Software Engineer', status: 'Offer', deadline: new Date('2026-12-15'), link: '' },
    { user: user._id, company: 'Infosys', role: 'System Engineer', status: 'Applied', deadline: new Date('2026-12-30'), link: '' },
    { user: user._id, company: 'TCS', role: 'Digital Profile', status: 'Rejected', deadline: new Date('2026-11-30'), link: '' },
  ]);

  await Task.create([
    { user: user._id, title: 'Solve 10 DSA Questions - Arrays', topic: 'DSA', isDone: true, dueDate: new Date('2026-12-10') },
    { user: user._id, title: 'Revise DBMS - Normalization', topic: 'DSA', isDone: false, dueDate: new Date('2026-12-11') },
    { user: user._id, title: 'Practice 20 Aptitude Questions', topic: 'Aptitude', isDone: false, dueDate: new Date('2026-12-12') },
    { user: user._id, title: 'Mock Interview - HR Questions', topic: 'Interview', isDone: true, dueDate: new Date('2026-12-09') },
    { user: user._id, title: 'Learn React Hooks', topic: 'Other', isDone: false, dueDate: new Date('2026-12-13') },
  ]);

  console.log('Seed Done! Login: piku@test.com / 123456');
  process.exit();
}
seed();