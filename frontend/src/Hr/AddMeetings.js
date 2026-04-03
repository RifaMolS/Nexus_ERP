import React, { useState } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

function AddMeetings() {
    const [formData, setFormData] = useState({
        subject: '',
        date: '',
        venue: '',
        context: '',
        agenda: ''
    });
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const fetchMeetings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/api/hr/meetings/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setMeetings(response.data);
        } catch (error) {
            console.error('Error fetching meetings:', error);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchMeetings();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Authentication required. Please login again.');
            return;
        }

        try {
            if (editMode) {
                await axios.put(`${API_BASE_URL}/api/hr/meetings/${editingId}/`, formData, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                alert('Meeting updated successfully!');
            } else {
                const response = await axios.post(`${API_BASE_URL}/api/hr/meetings/`, formData, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                console.log('Meeting Created:', response.data);
                alert('Meeting scheduled successfully!');
            }
            handleClear();
            fetchMeetings();
        } catch (error) {
            console.error('Error saving meeting:', error);
            alert(error.response?.data?.detail || 'Failed to save meeting.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this meeting?')) return;
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`${API_BASE_URL}/api/hr/meetings/${id}/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert('Meeting deleted successfully!');
            fetchMeetings();
        } catch (error) {
            console.error('Error deleting meeting:', error);
            alert('Failed to delete meeting.');
        }
    };

    const handleEdit = (meeting) => {
        setEditMode(true);
        setEditingId(meeting.id);
        setFormData({
            subject: meeting.subject,
            date: meeting.date,
            venue: meeting.venue,
            context: meeting.context,
            agenda: meeting.agenda
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleClear = () => {
        setEditMode(false);
        setEditingId(null);
        setFormData({
            subject: '',
            date: '',
            venue: '',
            context: '',
            agenda: ''
        });
    };

    return (
        <div className="max-w-4xl mx-auto animate-fadeIn duration-500">
            <div className="bg-white rounded-[2rem] shadow-2xl shadow-teal-500/5 border border-teal-100/30 overflow-hidden backdrop-blur-sm">
                {/* Header Section */}
                <div className="bg-gradient-to-br from-teal-600 via-emerald-600 to-teal-700 p-10 relative overflow-hidden text-white">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-3">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={editMode ? "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" : "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"} />
                                </svg>
                            </div>
                            <h1 className="text-3xl font-extrabold tracking-tight">{editMode ? 'Update Meeting' : 'Schedule New Meeting'}</h1>
                        </div>
                        <p className="text-teal-50 mt-1 max-w-lg font-medium opacity-80 leading-relaxed">{editMode ? 'Modify the meeting schedule and invitees will be notified of changes.' : 'Organize team syncs, group discussions, or one-on-one sessions seamlessly.'}</p>
                    </div>
                </div>

                <div className="p-10">
                    <form className="space-y-8" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-2">
                            {/* Meeting Title */}
                            <div className="col-span-1 md:col-span-2 group">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 mb-2 block group-focus-within:text-teal-600 transition-colors">Meeting Subject</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        placeholder="e.g. Weekly Product Strategy Sync"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 flex items-center gap-3 px-6 focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500 focus:bg-white outline-none transition-all duration-300 font-semibold text-slate-700 shadow-sm"
                                        required
                                    />
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    </div>
                                </div>
                            </div>

                            {/* Date & Time */}
                            <div className="space-y-3">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 block">Scheduled Date</label>
                                <div className="relative group">
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Venue / Link */}
                            <div className="space-y-3">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 block">Venue or Link</label>
                                <div className="relative group">
                                    <input
                                        type="text"
                                        name="venue"
                                        value={formData.venue}
                                        onChange={handleChange}
                                        placeholder="Zoom Link or Room 402"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 shadow-sm"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div className="col-span-1 md:col-span-2 space-y-3">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 block">Meeting Context</label>
                                <textarea
                                    name="context"
                                    value={formData.context}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Provide context for attendees about why this meeting is scheduled..."
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500 focus:bg-white outline-none transition-all duration-300 font-medium text-slate-700 shadow-sm resize-none"
                                    required
                                ></textarea>
                            </div>

                            {/* Agenda */}
                            <div className="col-span-1 md:col-span-2 space-y-3">
                                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 block">Meeting Agenda</label>
                                <div className="relative">
                                    <textarea
                                        name="agenda"
                                        value={formData.agenda}
                                        onChange={handleChange}
                                        rows="4"
                                        placeholder="List specific points to be discussed (One per line)..."
                                        className="w-full bg-slate-50 border border-slate-200 rounded-[1.5rem] py-4 px-6 focus:ring-4 focus:ring-teal-500/5 focus:border-teal-500 focus:bg-white outline-none transition-all duration-300 font-medium text-slate-700 shadow-sm resize-none"
                                        required
                                    ></textarea>
                                    <div className="absolute right-4 bottom-4 w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600 border border-teal-100 shadow-sm opacity-50 group-hover:opacity-100 transition-all">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-5 pt-8 border-t border-slate-100 mt-4">
                            <button
                                type="button"
                                onClick={handleClear}
                                className="px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-2xl transition-all active:scale-95 text-xs uppercase tracking-widest border border-slate-200/50"
                            >
                                {editMode ? 'Cancel Edit' : 'Clear Fields'}
                            </button>
                            <button
                                type="submit"
                                className={`px-10 py-4 bg-gradient-to-r ${editMode ? 'from-amber-500 to-orange-600' : 'from-teal-600 to-emerald-600'} hover:opacity-90 text-white font-extrabold rounded-2xl shadow-xl active:scale-95 transition-all flex items-center gap-3 text-xs uppercase tracking-[0.15em]`}
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                </svg>
                                {editMode ? 'Update Meeting' : 'Create Meeting'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* View Meetings Section */}
            <div className="mt-12 space-y-8">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-teal-600/20">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">Scheduled Meetings</h2>
                    <div className="ml-auto flex items-center gap-2 bg-slate-100 px-4 py-1.5 rounded-full border border-slate-200">
                        <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></span>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{meetings.length} Scheduled</span>
                    </div>
                </div>

                {loading ? (
                    <div className="bg-white rounded-[2rem] p-20 text-center border border-slate-100 shadow-sm">
                        <div className="inline-block animate-spin rounded-full h-10 w-10 border-[3.5px] border-teal-500 border-t-transparent"></div>
                        <p className="mt-6 text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Synchronizing schedules...</p>
                    </div>
                ) : meetings.length === 0 ? (
                    <div className="bg-white rounded-[2rem] p-16 text-center border border-slate-100 shadow-sm group">
                        <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
                            <svg className="w-10 h-10 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No meetings on the horizon.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {meetings.map((meeting) => (
                            <div key={meeting.id} className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-100 border border-slate-50 hover:border-teal-100 transition-all duration-300 group">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="space-y-1 max-w-xl">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="bg-teal-50 text-teal-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-teal-100/50">Sync</span>
                                            <span className="text-slate-300 text-xs font-bold">Scheduled for {meeting.date}</span>
                                        </div>
                                        <h3 className="text-xl font-extrabold text-slate-800 group-hover:text-teal-600 transition-colors">{meeting.subject}</h3>
                                        <p className="text-slate-500 text-sm font-medium line-clamp-1 italic">{meeting.context}</p>
                                    </div>

                                    <div className="flex items-center gap-4 shrink-0">
                                        <div className="px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 group-hover:bg-teal-50 group-hover:border-teal-100 transition-colors">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Venue/Link</p>
                                            <p className="text-sm font-black text-slate-700">{meeting.venue}</p>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <button onClick={() => handleEdit(meeting)} className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 border border-amber-100 hover:bg-amber-100 transition-colors shadow-sm" title="Edit Meeting">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                            </button>
                                            <button onClick={() => handleDelete(meeting.id)} className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600 border border-rose-100 hover:bg-rose-100 transition-colors shadow-sm" title="Delete Meeting">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-8 border-t border-slate-50 flex flex-wrap gap-4">
                                    {meeting.agenda.split('\n').filter(a => a.trim()).map((point, idx) => (
                                        <div key={idx} className="flex items-center gap-2 bg-slate-50/50 px-4 py-2 rounded-xl text-xs font-bold text-slate-500 border border-slate-100">
                                            <div className="w-1.5 h-1.5 bg-teal-400 rounded-full"></div>
                                            {point}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AddMeetings;