const express = require('express');
const Task = require('../models/Task');
const auth = require('../middleware/auth');
const router = express.Router();

// Add Task
router.post('/', auth, async (req, res) => {
  try {
    const task = new Task({ ...req.body, user: req.user });
    await task.save();
    res.json(task);
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

// Get All Tasks
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

// Update Task (tick/untick ya poora edit - dono)
router.put('/:id', auth, async (req, res) => {
  try {
    const { user, _id, ...updates } = req.body;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    res.json(task);
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

// Delete Task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user });
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    res.json({ msg: 'Task deleted' });
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

module.exports = router;