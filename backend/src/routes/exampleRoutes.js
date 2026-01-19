const express = require('express');
const router = express.Router();
const { protect, professorOnly, studentOnly, restrictTo } = require('../middleware/authMiddleware');
const { requirePermission } = require('../utils/permissions');

// Public route
router.get('/public', (req, res) => {
  res.json({ message: 'Public route - no auth required' });
});

// Protected route - any authenticated user
router.get('/protected', protect, (req, res) => {
  res.json({
    message: 'Protected route',
    user: req.user.email
  });
});

// Professor only route
router.get('/professor-only', protect, professorOnly, (req, res) => {
  res.json({
    message: 'Professor only route',
    professor: req.user.fullName
  });
});

// Student only route
router.get('/student-only', protect, studentOnly, (req, res) => {
  res.json({
    message: 'Student only route',
    student: req.user.fullName
  });
});

// Multiple roles allowed
router.get(
  '/multi-role',
  protect,
  restrictTo('professor', 'student'),
  (req, res) => {
    res.json({ message: 'Both roles allowed' });
  }
);

// Permission-based route
router.post(
  '/create-assignment',
  protect,
  requirePermission('assignment', 'create'),
  (req, res) => {
    res.json({ message: 'Assignment created' });
  }
);

module.exports = router;