const express = require('express');
const router = express.Router();
const { getAllRoutes, getRouteById, createRoute, updateRoute, deleteRoute } = require('../controllers/routeController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/', getAllRoutes);
router.get('/:id', getRouteById);

router.post('/', protect, authorize('admin'), createRoute);
router.put('/:id', protect, authorize('admin'), updateRoute);
router.delete('/:id', protect, authorize('admin'), deleteRoute);

module.exports = router;
