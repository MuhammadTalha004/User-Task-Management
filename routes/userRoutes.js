const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const userCtrl = require('../controllers/userController');

// PUBLIC
router.post('/dashboard',userCtrl.dashboard)
router.post('/register', userCtrl.register);
router.post('/login', userCtrl.login);

// USER
router.get('/me/profile', protect, userCtrl.getProfile);
router.put('/me/update', protect, upload, userCtrl.updateProfile);
router.post('/me/tasks', protect, userCtrl.addTask);

// ADMIN
router.get('/admin', protect, adminOnly, userCtrl.getAllUsers);
router.post('/admin/create', protect, adminOnly, upload, userCtrl.adminCreateUser);
router.delete('/admin/:id', protect, adminOnly, userCtrl.adminDeleteUser);
router.put('/admin/update', protect, adminOnly, upload, userCtrl.updateProfile)

module.exports = router;
