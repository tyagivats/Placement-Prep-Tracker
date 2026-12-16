const express = require('express');
const Job = require('../models/Job');
const auth = require('../middleware/auth');
const router = express.Router();

// Add Job
router.post('/', auth, async (req, res) => {
  try {
    const job = new Job({ ...req.body, user: req.user });
    await job.save();
    res.json(job);
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

// Get All Jobs
router.get('/', auth, async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

// Update Job (status change ya poora edit - dono)
router.put('/:id', auth, async (req, res) => {
  try {
    const { user, _id, ...updates } = req.body; // user aur _id kabhi change nahi hone chahiye
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      updates,
      { new: true, runValidators: true }
    );
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    res.json(job);
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

// Delete Job
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user });
    if (!job) return res.status(404).json({ msg: 'Job not found' });
    res.json({ msg: 'Job deleted' });
  } catch (err) { res.status(500).json({ msg: err.message }); }
});

module.exports = router;