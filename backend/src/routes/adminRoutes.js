const express = require('express');
const router = express.Router();
const { getUsers, toggleUserStatus, addAdmin, getReports, deleteUser } = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.post('/add-admin', addAdmin);
router.get('/reports', getReports);

module.exports = router;
