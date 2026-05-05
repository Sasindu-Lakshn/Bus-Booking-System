const express = require('express');
const router = express.Router();
const { searchSchedules, getScheduleSeatMap } = require('../controllers/scheduleController');

router.get('/search', searchSchedules);
router.get('/:id/seats', getScheduleSeatMap);

module.exports = router;
