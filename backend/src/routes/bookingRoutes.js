const express = require('express');
const router = express.Router();
const { createBooking, processPayment, getTicketData, cancelBooking, getMyBookings, deleteBooking } = require('../controllers/bookingController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, createBooking);
router.post('/pay', protect, processPayment);
router.get('/my', protect, getMyBookings);
router.get('/:id', protect, getTicketData);
router.post('/:id/cancel', protect, cancelBooking);
router.delete('/:id', protect, deleteBooking);

module.exports = router;
