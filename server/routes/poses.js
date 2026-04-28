const express = require('express');
const { poses, badges } = require('../data/poses');

const router = express.Router();

// GET /api/poses - Get all poses
router.get('/', (req, res) => {
  res.json({ success: true, count: poses.length, poses });
});

// GET /api/poses/badges/all - Get all badges
router.get('/badges/all', (req, res) => {
  res.json({ success: true, count: badges.length, badges });
});

// GET /api/poses/:id - Get single pose
router.get('/:id', (req, res) => {
  const pose = poses.find(p => p.id === req.params.id);
  if (!pose) return res.status(404).json({ success: false, message: 'Pose not found' });
  res.json({ success: true, pose });
});

module.exports = router;
