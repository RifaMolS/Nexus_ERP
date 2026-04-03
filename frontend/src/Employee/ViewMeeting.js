import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

const EmployeeMeetingView = () => {
    const [meetings, setMeetings] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [selectedMeeting, setSelectedMeeting] = useState(null);

    useEffect(() => {
        fetchMeetings();
    }, []);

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

    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const renderHeader = () => (
        <div className="bg-white/80 backdrop-blur-xl p-4 rounded-3xl border border-indigo-100 shadow-lg mb-6 flex items-center justify-between gap-4">
            <div className="flex flex-col">
                <span className="text-indigo-500 font-black text-[10px] uppercase tracking-widest leading-none mb-1">Company Meetings</span>
                <h2 className="text-xl font-extrabold text-slate-800 tracking-tight leading-none">
                    {monthNames[currentDate.getMonth()]} <span className="text-slate-300 font-light">{currentDate.getFullYear()}</span>
                </h2>
            </div>
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
                <button onClick={prevMonth} className="p-2 bg-white hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-all shadow-sm active:scale-90 border border-transparent">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={nextMonth} className="p-2 bg-white hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition-all shadow-sm active:scale-90 border border-transparent ml-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>
        </div>
    );

    const renderCells = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = getFirstDayOfMonth(year, month);
        const cells = [];
        const today = new Date();

        for (let i = 0; i < firstDay; i++) {
            cells.push(<div key={`empty-${i}`} className="h-24 bg-slate-50/20 m-0.5 rounded-xl border border-dotted border-slate-200"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayMeetings = meetings.filter(m => m.date === dateStr);
            const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;

            cells.push(
                <div key={day} className={`h-24 p-2 m-0.5 rounded-2xl border transition-all duration-300 overflow-hidden group select-none ${isToday ? 'bg-indigo-50 border-indigo-400 shadow-md ring-2 ring-indigo-500/5' : 'bg-white border-slate-100 hover:border-indigo-100'}`}>
                    <div className="flex justify-between items-center mb-1">
                        <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[9px] font-black transition-all ${isToday ? 'bg-indigo-600 text-white' : 'text-slate-300 group-hover:text-indigo-400'}`}>
                            {day}
                        </span>
                        {isToday && <span className="text-[7px] font-black text-indigo-500 uppercase tracking-tighter">Today</span>}
                        {dayMeetings.length > 0 && !isToday && <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>}
                    </div>
                    <div className="space-y-0.5 overflow-y-auto max-h-[60%] pr-0.5 scrollbar-hide">
                        {dayMeetings.map(meeting => (
                            <div
                                key={meeting.id}
                                onClick={() => setSelectedMeeting(meeting)}
                                className="px-1.5 py-0.5 bg-white border border-indigo-50 rounded shadow-sm border-l-[3px] border-l-indigo-600 hover:-translate-y-0.5 cursor-pointer active:scale-95 transition-all"
                            >
                                <p className="text-[9px] font-black text-slate-800 leading-tight truncate">{meeting.subject}</p>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return <div className="grid grid-cols-7">{cells}</div>;
    };

    return (
        <div className="max-w-[1200px] mx-auto animate-fadeIn px-4 py-2">
            <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 bg-gradient-to-tr from-slate-900 to-indigo-700 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                </div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Sync Schedule</h1>
            </div>

            {renderHeader()}

            {loading ? (
                <div className="h-64 flex items-center justify-center bg-white rounded-3xl border border-slate-100 shadow-sm">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="bg-slate-50/50 p-2 rounded-3xl border border-slate-100 shadow-inner">
                    <div className="grid grid-cols-7 mb-2 px-1">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                            <div key={day} className="text-center text-slate-400 font-extrabold text-[9px] uppercase tracking-[0.1em]">
                                {day}
                            </div>
                        ))}
                    </div>
                    {renderCells()}
                </div>
            )}

            {/* Meeting Details Modal */}
            {selectedMeeting && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fadeIn">
                    <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-slideUp">
                        <div className="p-6 bg-indigo-600 text-white relative">
                            <button
                                onClick={() => setSelectedMeeting(null)}
                                className="absolute top-4 right-4 p-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <span className="text-indigo-200 font-bold text-[8px] uppercase tracking-widest block mb-1">Sync Details</span>
                            <h3 className="text-xl font-black tracking-tight">{selectedMeeting.subject}</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-0.5">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Venue</span>
                                    <p className="text-slate-800 font-extrabold text-sm truncate">{selectedMeeting.venue}</p>
                                </div>
                                <div className="space-y-0.5 text-right">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Schedule</span>
                                    <p className="text-slate-800 font-extrabold text-sm">{selectedMeeting.date}</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Description</span>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 max-h-32 overflow-y-auto">
                                    <p className="text-slate-600 text-xs leading-relaxed font-bold">
                                        {selectedMeeting.description || "In-depth synchronization session regarding current project vectors and corporate objectives."}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedMeeting(null)}
                                className="w-full py-3 bg-slate-900 text-white rounded-xl font-black uppercase tracking-widest text-[9px] hover:bg-indigo-600 transition-colors shadow-lg active:scale-95"
                            >
                                Close Details
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeMeetingView;
