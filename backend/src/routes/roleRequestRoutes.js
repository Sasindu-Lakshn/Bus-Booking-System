const express = require('express');
const router = express.Router();
const { createRequest, getAllRequests, approveRequest, rejectRequest, getMyRequests } = require('../controllers/roleRequestController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// User routes
router.post('/', protect, createRequest);
router.get('/my', protect, getMyRequests);

// Admin routes
router.get('/admin', protect, authorize('admin'), getAllRequests);
router.patch('/admin/:id/approve', protect, authorize('admin'), approveRequest);
router.patch('/admin/:id/reject', protect, authorize('admin'), rejectRequest);

module.exports = router;
