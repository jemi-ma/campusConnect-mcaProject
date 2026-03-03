import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import { Payment } from '../models/Payment.js';
import { Event } from '../models/Event.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_RH9Kx0Ibt9neI6',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'CjIJyaqKbJzhUNR9J0zu4KjI'
});

// Create an order
router.post('/create-order', requireAuth, async (req, res) => {
    try {
        const { eventId } = req.body;
        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: 'Event not found' });

        if (event.registeredStudents.length >= event.capacity) {
            return res.status(400).json({ message: 'Event is full' });
        }

        const options = {
            amount: event.price * 100, // amount in the smallest currency unit (paise)
            currency: 'INR',
            receipt: `receipt_${Date.now()}`
        };

        const order = await razorpay.orders.create(options);

        const payment = new Payment({
            student: req.user._id,
            event: eventId,
            amount: event.price,
            razorpayOrderId: order.id,
            status: 'pending'
        });

        await payment.save();

        res.json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Verify payment
router.post('/verify-payment', requireAuth, async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'CjIJyaqKbJzhUNR9J0zu4KjI')
            .update(body.toString())
            .digest('hex');

        const isAuthentic = expectedSignature === razorpay_signature;

        if (isAuthentic) {
            const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
            if (!payment) return res.status(404).json({ message: 'Payment record not found' });

            payment.razorpayPaymentId = razorpay_payment_id;
            payment.razorpaySignature = razorpay_signature;
            payment.status = 'captured';
            payment.ticketId = `TKT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
            await payment.save();

            // Update event with registered student
            await Event.findByIdAndUpdate(payment.event, {
                $addToSet: { registeredStudents: payment.student }
            });

            res.json({ message: 'Payment verified successfully', ticketId: payment.ticketId });
        } else {
            res.status(400).json({ message: 'Invalid signature' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get tickets for current user
router.get('/my-tickets', requireAuth, async (req, res) => {
    try {
        const tickets = await Payment.find({ student: req.user._id, status: 'captured' })
            .populate('event')
            .sort({ createdAt: -1 });
        res.json(tickets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get specific ticket
router.get('/ticket/:ticketId', requireAuth, async (req, res) => {
    try {
        const payment = await Payment.findOne({ ticketId: req.params.ticketId })
            .populate('event')
            .populate('student', 'name email rollNumber department');

        if (!payment) return res.status(404).json({ message: 'Ticket not found' });

        // Check if user owns this ticket or is admin
        if (payment.student._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        res.json(payment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
