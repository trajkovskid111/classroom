const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const userController = require('../controllers/userController');

// All routes require authentication
router.use(protect);

// Get current user (already handled by /auth/me)
// Update current user
router.patch('/me', userController.updateMe);

// Change password
router.patch('/change-password', userController.changePassword);

// Admin routes (professor only)
router.use(restrictTo('professor'));

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUser);
router.patch('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;