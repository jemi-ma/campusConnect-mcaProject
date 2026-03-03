import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, User, Mail, Hash, ArrowLeft, Download, Share2, IndianRupee } from 'lucide-react';
import { useAuth } from '../App';

const TicketPage = ({ apiBase }) => {
    const { ticketId } = useParams();
    const { token } = useAuth();
    const navigate = useNavigate();
    const [ticketData, setTicketData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTicket();
    }, [ticketId]);

    const fetchTicket = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${apiBase}/payments/ticket/${ticketId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data) {
                setTicketData(response.data);
            } else {
                setError('No ticket data received from server.');
            }
        } catch (error) {
            console.error('Error fetching ticket:', error);
            setError(error.response?.data?.message || 'Failed to load ticket. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) return (
        <div className="status-container loading-state">
            <div className="spinner"></div>
            <p>Generating your ticket...</p>
        </div>
    );

    if (error || !ticketData) return (
        <div className="status-container error-state">
            <h2>Oops!</h2>
            <p>{error || 'Ticket not found or unauthorized.'}</p>
            <button className="btn btn-primary" onClick={() => navigate('/events')}>Back to Events</button>
        </div>
    );

    const { event, student, ticketId: tId, amount, createdAt } = ticketData;

    // Additional defensive checks
    if (!event || !student) {
        return (
            <div className="status-container error-state">
                <h2>Incomplete Ticket</h2>
                <p>This ticket seems to have missing information. Please contact support.</p>
                <button className="btn btn-primary" onClick={() => navigate('/events')}>Back to Events</button>
            </div>
        );
    }

    return (
        <div className="ticket-page-container">
            <div className="page-header print-hide">
                <button className="btn-back" onClick={() => navigate(-1)}>
                    <ArrowLeft size={20} /> Back to Events
                </button>
                <div className="header-actions">
                    <button className="btn btn-secondary-outline btn-with-icon" onClick={handlePrint}>
                        <Download size={18} /> Download PDF
                    </button>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="ticket-card"
            >
                <div className="ticket-header">
                    <div className="event-brand">
                        <h1 className="logo-text">Campus<span>Connect</span></h1>
                        <p className="event-type">Official Event Entry Pass</p>
                    </div>
                    <div className="ticket-id-section">
                        <label>Ticket ID</label>
                        <span className="id-value">{tId}</span>
                    </div>
                </div>

                <div className="ticket-body">
                    <div className="event-main-info">
                        <h2 className="event-title">{event.title}</h2>
                        <div className="meta-row">
                            <div className="meta-block">
                                <Calendar size={18} className="icon" />
                                <div>
                                    <label>Date & Time</label>
                                    <span>{new Date(event.date).toLocaleString()}</span>
                                </div>
                            </div>
                            <div className="meta-block">
                                <MapPin size={18} className="icon" />
                                <div>
                                    <label>Location</label>
                                    <span>{event.location}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="separator">
                        <div className="cut-edge left"></div>
                        <div className="dash-line"></div>
                        <div className="cut-edge right"></div>
                    </div>

                    <div className="attendee-info-section">
                        <div className="attendee-details">
                            <div className="info-item">
                                <User size={16} />
                                <div>
                                    <label>Attendee Name</label>
                                    <span>{student.name}</span>
                                </div>
                            </div>
                            <div className="info-item">
                                <Mail size={16} />
                                <div>
                                    <label>Email Address</label>
                                    <span>{student.email}</span>
                                </div>
                            </div>
                            <div className="info-item">
                                <Hash size={16} />
                                <div>
                                    <label>Roll Number</label>
                                    <span>{student.rollNumber || 'N/A'}</span>
                                </div>
                            </div>
                            <div className="info-item">
                                <IndianRupee size={16} />
                                <div>
                                    <label>Amount Paid</label>
                                    <span>₹{amount}</span>
                                </div>
                            </div>
                        </div>

                        <div className="qr-container">
                            <div className="qr-box">
                                <QRCodeSVG
                                    value={tId}
                                    size={120}
                                    level="H"
                                    includeMargin={true}
                                />
                            </div>
                            <p className="qr-hint">Scan at entry</p>
                        </div>
                    </div>
                </div>

                <div className="ticket-footer">
                    <p className="terms">This ticket is non-transferable and requires a valid college ID for verification at the venue.</p>
                    <div className="issued-on">Issued on: {new Date(createdAt).toLocaleDateString()}</div>
                </div>
            </motion.div>

            <div className="ticket-instructions print-hide">
                <h3>Instructions:</h3>
                <ul>
                    <li>Please carry a physical or digital copy of this ticket.</li>
                    <li>Reach the venue at least 15 minutes before the start time.</li>
                    <li>College ID is mandatory for event entry.</li>
                </ul>
            </div>
        </div>
    );
};

export default TicketPage;
