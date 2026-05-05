const express = require('express');
const router = express.Router();
const { getAllLocations, searchLocations, createLocation, updateLocation, deleteLocation } = require('../controllers/locationController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/', getAllLocations);
router.get('/search', searchLocations);

router.post('/', protect, authorize('admin'), createLocation);
router.put('/:id', protect, authorize('admin'), updateLocation);
router.delete('/:id', protect, authorize('admin'), deleteLocation);

module.exports = router;
