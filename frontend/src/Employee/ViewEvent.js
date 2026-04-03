import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

const EmployeeEventView = () => {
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

    const getDaysInMonth = (year, month) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year, month) => {
        return new Date(year, month, 1).getDay();
    };

    const renderHeader = () => {
        const monthNames = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
        return (
            <div className="flex items-center justify-between mb-8 bg-white/50 backdrop-blur-md p-6 rounded-3xl border border-blue-100 shadow-sm">
                <div className="flex flex-col">
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">
                        {monthNames[currentDate.getMonth()]} <span className="text-blue-500">{currentDate.getFullYear()}</span>
                    </h2>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Company Events Calendar</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={prevMonth} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm active:scale-95">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button onClick={nextMonth} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm active:scale-95">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
            </div>
        );
    };

    const renderDays = () => {
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        return (
            <div className="grid grid-cols-7 mb-4">
                {days.map(day => (
                    <div key={day} className="text-center text-slate-400 font-black text-[10px] uppercase tracking-widest py-2">
                        {day}
                    </div>
                ))}
            </div>
        );
    };

    const renderCells = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = getFirstDayOfMonth(year, month);
        const cells = [];

        // Fill empty cells for previous month
        for (let i = 0; i < firstDay; i++) {
            cells.push(<div key={`empty-${i}`} className="h-40 bg-slate-50/30 border border-slate-100 rounded-2xl m-1"></div>);
        }

        // Fill actual days
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = events.filter(e => e.date === dateStr);
            const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

            cells.push(
                <div key={day} className={`h-40 p-4 border border-slate-100 rounded-2xl m-1 transition-all group hover:shadow-xl hover:shadow-blue-500/5 relative overflow-hidden ${isToday ? 'bg-blue-50/50 border-blue-200 ring-2 ring-blue-100 ring-offset-2' : 'bg-white'}`}>
                    <div className="flex justify-between items-center mb-2">
                        <span className={`w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-black transition-all ${isToday ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' : 'text-slate-300 group-hover:text-blue-400'}`}>
                            {day}
                        </span>
                        {isToday && <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest leading-none">Today</span>}
                    </div>
                    <div className="space-y-2 overflow-y-auto max-h-[80%] scrollbar-hide">
                        {dayEvents.map(event => (
                            <div 
                                key={event.id} 
                                onClick={() => setSelectedEvent(event)}
                                className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-sm cursor-pointer hover:scale-[1.02] transition-transform active:scale-95"
                            >
                                <p className="text-[10px] font-black text-white leading-tight line-clamp-2">{event.title}</p>
                                <p className="text-[8px] text-blue-100 font-bold mt-0.5 truncate">{event.venue}</p>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return <div className="grid grid-cols-7">{cells}</div>;
    };

    return (
        <div className="max-w-7xl mx-auto animate-fadeIn p-4">
            <div className="mb-10 flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight">Events Dashboard</h1>
                    <p className="text-slate-400 font-bold text-sm">Stay Updated with Company Gatherings</p>
                </div>
            </div>

            {renderHeader()}
            
            {loading ? (
                <div className="h-[60vh] flex flex-col items-center justify-center bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-6 text-slate-400 font-black uppercase tracking-widest text-xs">Accessing Calendar Data...</p>
                </div>
            ) : (
                <div className="bg-slate-50/50 p-4 rounded-[2.5rem] border border-slate-100 shadow-inner">
                    {renderDays()}
                    {renderCells()}
                </div>
            )}

            {/* Event Details Modal */}
            {selectedEvent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[2px] animate-fadeIn">
                    <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden border border-white flex flex-col animate-slideUp relative">
                        <div className="p-6 bg-gradient-to-br from-blue-600 to-indigo-700 text-white relative overflow-hidden">
                            <button 
                                onClick={() => setSelectedEvent(null)}
                                className="absolute top-4 right-4 p-1.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/10 active:scale-90"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <div className="relative z-10">
                                <span className="text-blue-100 font-black text-[8px] uppercase tracking-[0.2em] block mb-1 leading-none">Event Ledger / Entry</span>
                                <h3 className="text-xl font-black tracking-tight leading-tight">{selectedEvent.title}</h3>
                            </div>
                        </div>
                        <div className="p-6 space-y-6 bg-white">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-0.5">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-60">Venue</span>
                                    <p className="text-slate-800 font-extrabold text-xs truncate">{selectedEvent.venue}</p>
                                </div>
                                <div className="space-y-0.5 text-right">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-60">Temporal</span>
                                    <p className="text-slate-800 font-extrabold text-xs">{selectedEvent.date}</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-60">Narrative</span>
                                <div className="bg-slate-50 p-4 rounded-[1.25rem] border border-slate-100 shadow-inner max-h-24 overflow-y-auto">
                                    <p className="text-slate-600 text-[10px] leading-relaxed font-bold italic tracking-tight">
                                        {selectedEvent.description || "Official company-wide gathering aimed at fostering collaborative synergy and recognizing excellence within the workforce."}
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedEvent(null)}
                                className="w-full py-3 bg-slate-900 text-white rounded-[1.25rem] font-black uppercase tracking-[0.1em] text-[9px] hover:bg-blue-600 transition-all shadow-xl active:scale-[0.97]"
                            >
                                Dismiss Event Entry
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeEventView;
