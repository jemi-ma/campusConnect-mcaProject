import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, MapPin, Users, IndianRupee, Trash2, Edit2, X, Check } from 'lucide-react';
import { useAuth } from '../App';

const AdminEventsPage = ({ apiBase }) => {
    const { token } = useAuth();
    const [events, setEvents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        date: '',
        location: '',
        price: 0,
        capacity: 50,
        imageUrl: ''
    });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchEvents();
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

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await axios.put(`${apiBase}/events/${editingId}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(`${apiBase}/events`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setIsModalOpen(false);
            setFormData({ title: '', description: '', date: '', location: '', price: 0, capacity: 50, imageUrl: '' });
            setEditingId(null);
            fetchEvents();
        } catch (error) {
            console.error('Error saving event:', error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
        try {
            await axios.delete(`${apiBase}/events/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchEvents();
        } catch (error) {
            console.error('Error deleting event:', error);
        }
    };

    const openEditModal = (event) => {
        setFormData({
            title: event.title,
            description: event.description,
            date: event.date.split('T')[0],
            location: event.location,
            price: event.price,
            capacity: event.capacity,
            imageUrl: event.imageUrl || ''
        });
        setEditingId(event._id);
        setIsModalOpen(true);
    };

    return (
        <div className="admin-page events-admin">
            <div className="page-header">
                <div className="header-content">
                    <h1 className="page-title">Event Management</h1>
                    <p className="page-subtitle">Create and manage upcoming college events</p>
                </div>
                <button
                    className="btn btn-primary btn-with-icon"
                    onClick={() => {
                        setEditingId(null);
                        setFormData({ title: '', description: '', date: '', location: '', price: 0, capacity: 50, imageUrl: '' });
                        setIsModalOpen(true);
                    }}
                >
                    <Plus size={20} /> Create Event
                </button>
            </div>

            {loading ? (
                <div className="loading-state">Loading events...</div>
            ) : (
                <div className="events-grid">
                    <AnimatePresence>
                        {events.map((event) => (
                            <motion.div
                                key={event._id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="event-card admin-variant"
                            >
                                <div className="event-image-container">
                                    {event.imageUrl ? (
                                        <img src={event.imageUrl} alt={event.title} className="event-card-image" />
                                    ) : (
                                        <div className="event-image-placeholder">
                                            <Calendar size={48} opacity={0.2} />
                                        </div>
                                    )}
                                    <div className="event-price-badge">₹{event.price}</div>
                                </div>
                                <div className="event-card-content">
                                    <h3 className="event-card-title">{event.title}</h3>
                                    <div className="event-meta">
                                        <div className="meta-item"><Calendar size={14} /> {new Date(event.date).toLocaleDateString()}</div>
                                        <div className="meta-item"><MapPin size={14} /> {event.location}</div>
                                        <div className="meta-item"><Users size={14} /> {event.registeredStudents.length} / {event.capacity}</div>
                                    </div>
                                    <div className="event-card-actions">
                                        <button className="btn-icon btn-edit" onClick={() => openEditModal(event)} title="Edit Event">
                                            <Edit2 size={18} />
                                        </button>
                                        <button className="btn-icon btn-delete" onClick={() => handleDelete(event._id)} title="Delete Event">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Event Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="modal-overlay">
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 50 }}
                            className="modal-content"
                        >
                            <div className="modal-header">
                                <h2>{editingId ? 'Edit Event' : 'Create New Event'}</h2>
                                <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="modal-form">
                                <div className="form-group">
                                    <label>Event Title</label>
                                    <input type="text" name="title" value={formData.title} onChange={handleInputChange} required placeholder="e.g. Annual Tech Fest 2026" />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Date</label>
                                        <input type="date" name="date" value={formData.date} onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Location</label>
                                        <input type="text" name="location" value={formData.location} onChange={handleInputChange} required placeholder="Auditorium / Block-C" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Price (₹)</label>
                                        <input type="number" name="price" value={formData.price} onChange={handleInputChange} required min="0" />
                                    </div>
                                    <div className="form-group">
                                        <label>Capacity</label>
                                        <input type="number" name="capacity" value={formData.capacity} onChange={handleInputChange} required min="1" />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea name="description" value={formData.description} onChange={handleInputChange} required placeholder="Tell students what this event is about..." rows="4" />
                                </div>
                                <div className="form-group">
                                    <label>Image URL (Optional)</label>
                                    <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleInputChange} placeholder="https://example.com/image.jpg" />
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary">{editingId ? 'Update Event' : 'Create Event'}</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminEventsPage;
