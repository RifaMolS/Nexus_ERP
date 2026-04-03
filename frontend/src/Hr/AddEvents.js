import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

function AddEvents() {
    const [formData, setFormData] = useState({
        title: '',
        date: '',
        venue: '',
        description: ''
    });
    const [banner, setBanner] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const fetchEvents = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/api/hr/events/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setEvents(response.data);
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchEvents();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setBanner(file);
            console.log('--- File Selected ---');
            console.log('Name:', file.name);
            console.log('Size:', (file.size / 1024).toFixed(2), 'KB');
            console.log('---------------------');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Authentication required. Please login again.');
            return;
        }

        const data = new FormData();
        data.append('title', formData.title);
        data.append('date', formData.date);
        data.append('venue', formData.venue);
        data.append('description', formData.description);
        if (banner) {
            data.append('banner', banner);
        }

        try {
            if (editMode) {
                await axios.put(`${API_BASE_URL}/api/hr/events/${editingId}/`, data, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
                alert('Event updated successfully!');
            } else {
                const response = await axios.post(`${API_BASE_URL}/api/hr/events/`, data, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
                console.log('Event Created:', response.data);
                alert('Event created successfully!');
            }
            handleReset();
            fetchEvents();
        } catch (error) {
            console.error('Error saving event:', error);
            alert(error.response?.data?.detail || 'Failed to save event. Check console.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`${API_BASE_URL}/api/hr/events/${id}/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert('Event deleted successfully!');
            fetchEvents();
        } catch (error) {
            console.error('Error deleting event:', error);
            alert('Failed to delete event.');
        }
    };

    const handleEdit = (event) => {
        setEditMode(true);
        setEditingId(event.id);
        setFormData({
            title: event.title,
            date: event.date,
            venue: event.venue,
            description: event.description
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReset = () => {
        setEditMode(false);
        setEditingId(null);
        setFormData({
            title: '',
            date: '',
            venue: '',
            description: ''
        });
    };

    return (
        <div className="max-w-4xl mx-auto animate-fadeIn">
            <div className="bg-white rounded-3xl shadow-xl shadow-emerald-500/5 border border-emerald-100/50 overflow-hidden">
                {/* Header Section */}
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-white relative">
                    {editMode && (
                        <span className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">Edit Mode</span>
                    )}
                    <h1 className="text-3xl font-extrabold tracking-tight">{editMode ? 'Update Event' : 'Create New Event'}</h1>
                    <p className="text-emerald-100 mt-2 opacity-90">{editMode ? 'Modify the event details and save changes.' : 'Fill in the details below to broadcast a new company event.'}</p>
                </div>

                <div className="p-8">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Event Title */}
                            <div className="col-span-1 md:col-span-2 space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-wider">Event Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Annual Team Retreat 2024"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-200"
                                    required
                                />
                            </div>

                            {/* Event Date */}
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-wider">Event Date</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-200"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Venue */}
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-wider">Venue</label>
                                <input
                                    type="text"
                                    name="venue"
                                    value={formData.venue}
                                    onChange={handleChange}
                                    placeholder="Conference Hall A or Virtual"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-200"
                                    required
                                />
                            </div>

                            {/* Description */}
                            <div className="col-span-1 md:col-span-2 space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-wider">Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="4"
                                    placeholder="Provide detailed information about the event..."
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 px-5 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-200 resize-none"
                                    required
                                ></textarea>
                            </div>

                            {/* Banner Upload */}
                            <div className="col-span-1 md:col-span-2 space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-wider">Banner Image</label>
                                <div className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all group cursor-pointer ${banner ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50/50 border-slate-200 hover:bg-emerald-50/30 hover:border-emerald-200'}`}>
                                    <input type="file" className="hidden" id="banner-upload" onChange={handleFileChange} accept="image/*" />
                                    <label htmlFor="banner-upload" className="cursor-pointer">
                                        <div className={`w-16 h-16 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 transition-transform ${banner ? 'bg-emerald-500 text-white' : 'bg-white text-emerald-500 border border-slate-100 group-hover:scale-110'}`}>
                                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-bold text-slate-600">
                                            {banner ? `Selected: ${banner.name}` : 'Click to upload or drag and drop'}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
                                            {banner ? `${(banner.size / 1024).toFixed(2)} KB` : 'PNG, JPG or WEBP (Max 5MB)'}
                                        </p>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-4 pt-4">
                            <button
                                type="button"
                                onClick={handleReset}
                                className="px-8 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl transition-all active:scale-95"
                            >
                                {editMode ? 'Cancel' : 'Reset'}
                            </button>
                            <button
                                type="submit"
                                className={`px-10 py-3.5 bg-gradient-to-r ${editMode ? 'from-amber-500 to-orange-600 shadow-amber-500/20' : 'from-emerald-600 to-teal-600 shadow-emerald-600/20'} text-white font-bold rounded-2xl shadow-lg active:scale-95 transition-all flex items-center gap-2`}
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={editMode ? "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" : "M12 6v6m0 0v6m0-6h6m-6 0H6"} />
                                </svg>
                                {editMode ? 'Update Changes' : 'Publish Event'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* View Events Section */}
            <div className="mt-12 space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">Recent Events</h2>
                    <span className="bg-emerald-100 text-emerald-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">{events.length} Total</span>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent"></div>
                        <p className="mt-4 text-slate-400 font-bold uppercase tracking-widest text-xs">Loading events...</p>
                    </div>
                ) : events.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
                        <p className="text-slate-400 font-bold">No events created yet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {events.map((event) => (
                            <div key={event.id} className="bg-white rounded-3xl overflow-hidden shadow-lg shadow-slate-200/50 border border-slate-100 group hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300">
                                {event.banner && (
                                    <div className="h-40 overflow-hidden relative">
                                        <img src={event.banner} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-black text-emerald-600 uppercase tracking-widest">Event</div>
                                    </div>
                                )}
                                <div className="p-6 relative">
                                    <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit(event)} className="p-2 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-100 transition-colors shadow-sm" title="Edit Event">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                        </button>
                                        <button onClick={() => handleDelete(event.id)} className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors shadow-sm" title="Delete Event">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                    <div className="flex justify-between items-start mb-2 pr-16">
                                        <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{event.title}</h3>
                                        <span className="text-xs font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg shrink-0 ml-2">{event.date}</span>
                                    </div>
                                    <p className="text-slate-500 text-sm mb-4 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                        {event.venue}
                                    </p>
                                    <p className="text-slate-600 text-sm line-clamp-2 leading-relaxed italic">{event.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AddEvents;