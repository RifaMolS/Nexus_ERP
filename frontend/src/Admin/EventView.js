import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

const AdminEventView = () => {
    const [events, setEvents] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        fetchEvents();
    }, []);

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

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
    };

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));
    };

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    const renderHeader = () => (
        <div className="bg-white/70 backdrop-blur-2xl p-6 rounded-3xl border border-cyan-100 shadow-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full animate-pulse"></div>
                    <span className="text-cyan-600 font-black text-[9px] uppercase tracking-[0.3em] block">Admin Event Ledger</span>
                </div>
                <h2 className="text-3xl font-black text-slate-800 tracking-tighter flex items-center gap-3">
                    {monthNames[month]} <span className="text-slate-300 font-medium tracking-tightest text-2xl">{year}</span>
                </h2>
            </div>
            <div className="flex bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200 backdrop-blur-md relative z-10">
                <button onClick={prevMonth} className="p-3 bg-white hover:bg-cyan-50 text-slate-400 hover:text-cyan-600 rounded-xl transition-all shadow-sm active:scale-90 border border-slate-100">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <div className="w-px h-8 bg-slate-200 mx-2 self-center"></div>
                <button onClick={nextMonth} className="p-3 bg-white hover:bg-cyan-50 text-slate-400 hover:text-cyan-600 rounded-xl transition-all shadow-sm active:scale-90 border border-slate-100">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>
        </div>
    );

    const renderCells = () => {
        const cells = [];
        const todayStr = new Date().toISOString().split('T')[0];

        for (let i = 0; i < firstDay; i++) {
            cells.push(<div key={`empty-${i}`} className="h-32 bg-slate-50/20 m-1 rounded-2xl border border-slate-100"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = events.filter(e => e.date === dateStr);
            const isToday = dateStr === todayStr;

            cells.push(
                <div key={day} className={`h-32 p-3 m-1 rounded-3xl border transition-all duration-300 group relative overflow-hidden select-none hover:-translate-y-0.5 ${isToday ? 'bg-cyan-50 border-cyan-400 shadow-xl ring-4 ring-cyan-500/5' : 'bg-white border-slate-100 hover:border-cyan-100'}`}>
                    <div className="flex justify-between items-center mb-2">
                        <span className={`w-7 h-7 flex items-center justify-center rounded-full text-base font-black italic tracking-tighter transition-all ${isToday ? 'bg-cyan-600 text-white shadow-lg' : 'text-slate-300 group-hover:text-cyan-400'}`}>
                            {day}
                        </span>
                        {isToday && <span className="text-[8px] font-black text-cyan-600 uppercase tracking-widest leading-none">Today</span>}
                    </div>
                    <div className="space-y-1.5 overflow-y-auto max-h-[60%] pr-0.5 scrollbar-thin scrollbar-thumb-cyan-100 scrollbar-track-transparent">
                        {dayEvents.map(event => (
                            <div 
                                key={event.id} 
                                onClick={() => setSelectedEvent(event)}
                                className="p-2 bg-white border border-slate-100 rounded-xl shadow-sm border-l-[3px] border-l-cyan-500 hover:border-cyan-200 transition-all cursor-pointer relative z-10 active:scale-95"
                            >
                                <p className="text-[9px] font-black text-slate-800 leading-tight truncate uppercase tracking-tight">{event.title}</p>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return <div className="grid grid-cols-7">{cells}</div>;
    };

    return (
        <div className="max-w-[1400px] mx-auto animate-fadeIn p-6">
            <header className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] rounded-2xl flex items-center justify-center text-white shadow-xl relative group overflow-hidden">
                        <svg className="w-7 h-7 relative z-10 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                    </div>
                    <div className="space-y-0.5">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Global Events</h1>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[9px] opacity-70">Corporate Activity Ledger</p>
                    </div>
                </div>
                <div className="hidden lg:flex items-center gap-4 bg-white/50 backdrop-blur-md px-5 py-3 rounded-2xl border border-slate-100 shadow-sm text-right">
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Total</span>
                        <span className="text-2xl font-black text-slate-800 leading-none">{events.length}</span>
                    </div>
                    <div className="w-px h-8 bg-slate-200"></div>
                    <div className="w-8 h-8 bg-cyan-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-cyan-600" fill="currentColor" viewBox="0 0 20 20"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" /></svg>
                    </div>
                </div>
            </header>

            {renderHeader()}

            {loading ? (
                <div className="h-[400px] flex flex-col items-center justify-center bg-white/50 backdrop-blur-3xl rounded-[3rem] border border-white shadow-inner">
                    <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-6 text-slate-400 font-black uppercase tracking-[0.4em] text-[7px] animate-pulse">Loading Catalog</p>
                </div>
            ) : (
                <div className="bg-white/40 backdrop-blur-xl p-6 rounded-[3rem] border border-white shadow-2xl relative">
                    <div className="grid grid-cols-7 mb-6 px-2 select-none">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                            <div key={day} className="text-center">
                                <span className="text-slate-400 font-black text-xs uppercase tracking-[0.3em] opacity-40">{day}</span>
                            </div>
                        ))}
                    </div>
                    {renderCells()}
                </div>
            )}

            {/* Admin Event Details Modal */}
            {selectedEvent && (
                <div 
                    onClick={() => setSelectedEvent(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-[2px] animate-fadeIn cursor-pointer"
                >
                    <div 
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden border border-white flex flex-col animate-slideUp relative cursor-default"
                    >
                        <div className="p-6 bg-gradient-to-br from-[#0f172a] to-[#1e1b4b] text-white relative overflow-hidden">
                            <button 
                                onClick={() => setSelectedEvent(null)}
                                className="absolute top-4 right-4 p-1.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/5 active:scale-90 cursor-pointer z-20"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <div className="relative z-10">
                                <span className="text-cyan-400 font-black text-[8px] uppercase tracking-[0.2em] block mb-1 leading-none">Entry Detail</span>
                                <h3 className="text-xl font-black tracking-tight leading-tight">{selectedEvent.title}</h3>
                            </div>
                        </div>
                        <div className="p-6 space-y-6 bg-white">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-0.5">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-50">Venue</span>
                                    <p className="text-slate-900 font-extrabold text-xs truncate">{selectedEvent.venue}</p>
                                </div>
                                <div className="space-y-0.5 text-right">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-50">Temporal</span>
                                    <p className="text-slate-900 font-extrabold text-xs">{selectedEvent.date}</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-50">Strategic Overview</span>
                                <div className="bg-slate-50 p-4 rounded-[1.25rem] border border-slate-100 shadow-inner relative overflow-y-auto max-h-24">
                                    <p className="text-slate-700 text-[10px] leading-relaxed font-bold tracking-tight">
                                        {selectedEvent.description || "High-level corporate initiative focused on organizational alignment, workforce synergy, and the baseline distribution of strategic assets."}
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedEvent(null)}
                                className="w-full py-3 bg-[#0f172a] text-white rounded-[1.25rem] font-black uppercase tracking-[0.2em] text-[10px] hover:bg-cyan-600 transition-all shadow-xl active:scale-[0.98] cursor-pointer"
                            >
                                Close Entry Log
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminEventView;
