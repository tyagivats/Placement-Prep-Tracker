const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  topic: { type: String, enum: ['DSA', 'Aptitude', 'DBMS', 'OS', 'CN', 'OOPs', 'SQL', 'Interview', 'Other'], default: 'DSA' },
  isDone: { type: Boolean, default: false },
  dueDate: { type: Date },
  reminder: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);