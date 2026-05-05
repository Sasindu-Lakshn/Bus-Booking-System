const express = require('express');
const router = express.Router();
const { getOperatorSchedules, updateScheduleStatus, getPassengerList } = require('../controllers/operatorController');
const { createSchedule, deleteSchedule } = require('../controllers/scheduleController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);
router.use(authorize('operator', 'admin'));

router.get('/schedules', getOperatorSchedules);
router.post('/schedules', createSchedule);
router.patch('/schedules/:id/status', updateScheduleStatus);
router.delete('/schedules/:id', deleteSchedule);
router.get('/schedules/:id/passengers', getPassengerList);

module.exports = router;
