const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Customer = require('../models/Customer');

// POST /api/bookings - Create a room booking
router.post('/', async (req, res, next) => {
  try {
    const { roomId, customerId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    if (isNaN(checkIn) || isNaN(checkOut) || checkOut <= checkIn) {
      return res.status(400).json({ message: 'checkOutDate must be after checkInDate' });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.status === 'Maintenance') {
      return res.status(400).json({ message: 'Room is under Maintenance' });
    }
    if (numberOfGuests > room.capacity) {
      return res.status(400).json({ message: 'numberOfGuests exceeds room capacity' });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const overlap = await Booking.findOne({
      roomId,
      bookingStatus: 'Confirmed',
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn },
    });
    if (overlap) {
      return res.status(409).json({ message: 'Room is already booked for these dates' });
    }

    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * room.pricePerNight;

    const booking = await Booking.create({
      roomId,
      customerId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount,
    });

    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings - Retrieve all bookings
router.get('/', async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('roomId', 'roomNumber roomType pricePerNight status')
      .populate('customerId', 'customerName email phone')
      .sort({ bookingDate: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/customer/:customerId - Bookings for one customer
router.get('/customer/:customerId', async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customerId: req.params.customerId })
      .populate('roomId', 'roomNumber roomType pricePerNight')
      .sort({ bookingDate: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/:id - Retrieve booking by ID
router.get('/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('roomId')
      .populate('customerId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

// PUT /api/bookings/:id/cancel - Cancel a booking
router.put('/:id/cancel', async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { bookingStatus: 'Cancelled' },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
