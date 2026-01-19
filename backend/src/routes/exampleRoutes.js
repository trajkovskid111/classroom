const express = require('express');
const router = express.Router();
const { protect, professorOnly, studentOnly, restrictTo } = require('../middleware/authMiddleware');
const { requirePermission } = require('../utils/permissions');

/**
 * @swagger
 * tags:
 *   name: Examples
 *   description: Example endpoints demonstrating authentication and authorization
 */

/**
 * @swagger
 * /api/v1/example/public:
 *   get:
 *     summary: Public route - no authentication required
 *     tags: [Examples]
 *     responses:
 *       200:
 *         description: Public route accessed successfully
 */
router.get('/public', (req, res) => {
  res.json({ message: 'Public route - no auth required' });
});

/**
 * @swagger
 * /api/v1/example/protected:
 *   get:
 *     summary: Protected route - requires authentication
 *     tags: [Examples]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Protected route accessed successfully
 *       401:
 *         description: Unauthorized - authentication required
 */
router.get('/protected', protect, (req, res) => {
  res.json({
    message: 'Protected route',
    user: req.user.email
  });
});

/**
 * @swagger
 * /api/v1/example/professor-only:
 *   get:
 *     summary: Professor only route - requires professor role
 *     tags: [Examples]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Professor route accessed successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - professor role required
 */
router.get('/professor-only', protect, professorOnly, (req, res) => {
  res.json({
    message: 'Professor only route',
    professor: req.user.fullName
  });
});

/**
 * @swagger
 * /api/v1/example/student-only:
 *   get:
 *     summary: Student only route - requires student role
 *     tags: [Examples]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student route accessed successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - student role required
 */
router.get('/student-only', protect, studentOnly, (req, res) => {
  res.json({
    message: 'Student only route',
    student: req.user.fullName
  });
});

/**
 * @swagger
 * /api/v1/example/multi-role:
 *   get:
 *     summary: Multi-role route - allows both professor and student
 *     tags: [Examples]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Multi-role route accessed successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get(
  '/multi-role',
  protect,
  restrictTo('professor', 'student'),
  (req, res) => {
    res.json({ message: 'Both roles allowed' });
  }
);

/**
 * @swagger
 * /api/v1/example/create-assignment:
 *   post:
 *     summary: Permission-based route - requires assignment create permission
 *     tags: [Examples]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Permission-based route accessed successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.post(
  '/create-assignment',
  protect,
  requirePermission('assignment', 'create'),
  (req, res) => {
    res.json({ message: 'Assignment created' });
  }
);

module.exports = router;