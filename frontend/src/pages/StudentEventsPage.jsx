import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, Users, IndianRupee, Ticket, ArrowRight, X, CheckCircle } from 'lucide-react';
import { useAuth } from '../App';
import { loadScript } from '../utils/scriptLoader';

const StudentEventsPage = ({ apiBase }) => {
    const { token, user } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [myTickets, setMyTickets] = useState([]);
    const [activeTab, setActiveTab] = useState('browse'); // 'browse' or 'my-tickets'

    useEffect(() => {
        fetchEvents();
        fetchMyTickets();
    }, []);

    const fetchEvents = async () => {
        try {
            const response = await axios.get(`${apiBase}/events`);
            setEvents(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching events:', error);
            setLoading(false);
        }
    };

    const fetchMyTickets = async () => {
        try {
            const response = await axios.get(`${apiBase}/payments/my-tickets`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMyTickets(response.data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
        }
    };

    const handlePayment = async (event) => {
        const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');

        if (!res) {
            alert('Razorpay SDK failed to load. Are you online?');
            return;
        }

        try {
            // Create order on backend
            const result = await axios.post(`${apiBase}/payments/create-order`, {
                eventId: event._id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const { amount, id: order_id, currency } = result.data;

            const options = {
                key: 'rzp_test_RH9Kx0Ibt9neI6', // Replace with your Public Key ID
                amount: amount.toString(),
                currency: currency,
                name: "CampusConnect Events",
                description: `Registration for ${event.title}`,
                order_id: order_id,
                handler: async (response) => {
                    try {
                        const verifyRes = await axios.post(`${apiBase}/payments/verify-payment`, {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        }, {
                            headers: { Authorization: `Bearer ${token}` }
                        });

                        if (verifyRes.data.ticketId) {
                            alert('Payment successful! Your ticket is generated.');
                            fetchEvents();
                            fetchMyTickets();
                            setSelectedEvent(null);
                            setActiveTab('my-tickets');
                        }
                    } catch (err) {
                        console.error('Verification failed:', err);
                        alert('Payment verification failed.');
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                },
                theme: {
                    color: "#6366f1",
                },
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();
        } catch (error) {
            console.error('Error creating order:', error);
            alert(error.response?.data?.message || 'Error creating order');
        }
    };

    return (
        <div className="student-page events-student">
            <div className="page-header">
                <div className="header-content">
                    <h1 className="page-title">College Events</h1>
                    <p className="page-subtitle">Discover and participate in upcoming events</p>
                </div>
                <div className="tab-control">
                    <button
                        className={`tab-btn ${activeTab === 'browse' ? 'active' : ''}`}
                        onClick={() => setActiveTab('browse')}
                    >
                        Browse Events
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'my-tickets' ? 'active' : ''}`}
                        onClick={() => setActiveTab('my-tickets')}
                    >
                        My Tickets
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="loading-state">Loading events...</div>
            ) : (
                <div className="content-container">
                    <AnimatePresence mode="wait">
                        {activeTab === 'browse' ? (
                            <motion.div
                                key="browse"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="events-grid"
                            >
                                {events.map((event) => {
                                    const isRegistered = myTickets.some(t => t.event._id === event._id);
                                    return (
                                        <motion.div
                                            key={event._id}
                                            whileHover={{ y: -5 }}
                                            className="event-card student-variant"
                                            onClick={() => setSelectedEvent(event)}
                                        >
                                            <div className="event-image-container">
                                                {event.imageUrl ? (
                                                    <img src={event.imageUrl} alt={event.title} className="event-card-image" />
                                                ) : (
                                                    <div className="event-image-placeholder">
                                                        <Calendar size={48} opacity={0.2} />
                                                    </div>
                                                )}
                                                <div className="event-price-badge">
                                                    {event.price === 0 ? 'FREE' : `₹${event.price}`}
                                                </div>
                                                {isRegistered && (
                                                    <div className="registered-badge">
                                                        <CheckCircle size={14} /> Registered
                                                    </div>
                                                )}
                                            </div>
                                            <div className="event-card-content">
                                                <h3 className="event-card-title">{event.title}</h3>
                                                <div className="event-meta">
                                                    <div className="meta-item"><Calendar size={14} /> {new Date(event.date).toLocaleDateString()}</div>
                                                    <div className="meta-item"><MapPin size={14} /> {event.location}</div>
                                                </div>
                                                <button className="btn btn-block btn-secondary-outline">View Details</button>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </motion.div>
                        ) : (
                            <motion.div
                                key="tickets"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="tickets-list"
                            >
                                {myTickets.length === 0 ? (
                                    <div className="empty-state">
                                        <Ticket size={48} opacity={0.2} />
                                        <p>No tickets found. Register for an event to get started!</p>
                                    </div>
                                ) : (
                                    myTickets.map((ticket) => (
                                        <div key={ticket._id} className="ticket-item-card">
                                            <div className="ticket-info">
                                                <h3>{ticket.event.title}</h3>
                                                <div className="ticket-meta">
                                                    <span><Calendar size={14} /> {new Date(ticket.event.date).toLocaleDateString()}</span>
                                                    <span><Ticket size={14} /> {ticket.ticketId}</span>
                                                </div>
                                            </div>
                                            <button
                                                className="btn btn-primary"
                                                onClick={() => window.location.href = `/ticket/${ticket.ticketId}`}
                                            >
                                                View Ticket
                                            </button>
                                        </div>
                                    ))
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* Event Details Modal */}
            <AnimatePresence>
                {selectedEvent && (
                    <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="modal-content event-details-modal"
                            onClick={e => e.stopPropagation()}
                        >
                            <button className="btn-close" onClick={() => setSelectedEvent(null)}>
                                <X size={24} />
                            </button>
                            <div className="modal-body">
                                <div className="event-hero">
                                    {selectedEvent.imageUrl ? (
                                        <img src={selectedEvent.imageUrl} alt={selectedEvent.title} />
                                    ) : (
                                        <div className="hero-placeholder"><Calendar size={64} /></div>
                                    )}
                                </div>
                                <div className="event-info-detailed">
                                    <h2>{selectedEvent.title}</h2>
                                    <div className="info-grid">
                                        <div className="info-box">
                                            <Calendar className="icon" />
                                            <div>
                                                <label>Date & Time</label>
                                                <span>{new Date(selectedEvent.date).toLocaleString()}</span>
                                            </div>
                                        </div>
                                        <div className="info-box">
                                            <MapPin className="icon" />
                                            <div>
                                                <label>Location</label>
                                                <span>{selectedEvent.location}</span>
                                            </div>
                                        </div>
                                        <div className="info-box">
                                            <Users className="icon" />
                                            <div>
                                                <label>Availability</label>
                                                <span>{selectedEvent.capacity - selectedEvent.registeredStudents.length} slots left</span>
                                            </div>
                                        </div>
                                        <div className="info-box">
                                            <IndianRupee className="icon" />
                                            <div>
                                                <label>Registration Fee</label>
                                                <span>₹{selectedEvent.price}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="description">
                                        <h3>About the Event</h3>
                                        <p>{selectedEvent.description}</p>
                                    </div>
                                    <div className="modal-actions-sticky">
                                        {myTickets.some(t => t.event._id === selectedEvent._id) ? (
                                            <button className="btn btn-success btn-block" disabled>
                                                Already Registered
                                            </button>
                                        ) : (
                                            <button
                                                className="btn btn-primary btn-block btn-lg"
                                                onClick={() => handlePayment(selectedEvent)}
                                            >
                                                Register Now <ArrowRight size={20} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentEventsPage;
