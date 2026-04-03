import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

const AdminMeetingView = () => {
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

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    const renderHeader = () => (
        <div className="bg-slate-900 p-6 rounded-[2rem] shadow-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
            <div className="relative z-10">
                <span className="text-cyan-400 font-extrabold text-[9px] uppercase tracking-[0.3em] block mb-1">Corporate Sync Control</span>
                <h2 className="text-3xl font-black text-white tracking-tighter">
                    {monthNames[month]} <span className="text-white/20">{year}</span>
                </h2>
            </div>
            <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 backdrop-blur-xl relative z-10">
                <button onClick={prevMonth} className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all shadow-2xl active:scale-90 border border-white/5">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <div className="w-px h-8 bg-white/10 mx-2 self-center"></div>
                <button onClick={nextMonth} className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all shadow-2xl active:scale-90 border border-white/5">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>
        </div>
    );

    const renderCells = () => {
        const cells = [];
        const todayStr = new Date().toISOString().split('T')[0];

        for (let i = 0; i < firstDay; i++) {
            cells.push(<div key={`empty-${i}`} className="h-24 bg-slate-50/10 m-0.5 rounded-2xl border border-slate-100"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayMeetings = meetings.filter(m => m.date === dateStr);
            const isToday = dateStr === todayStr;

            cells.push(
                <div key={day} className={`h-24 p-2 m-0.5 rounded-2xl border transition-all duration-300 overflow-hidden group select-none ${isToday ? 'bg-cyan-50/50 border-cyan-400 shadow-lg ring-2 ring-cyan-500/5' : 'bg-white border-slate-100 hover:border-cyan-200'}`}>
                    <div className="flex justify-between items-center mb-1">
                        <span className={`w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-black transition-all ${isToday ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30' : 'text-slate-300 group-hover:text-cyan-400'}`}>
                            {day}
                        </span>
                        {isToday && <span className="text-[7px] font-black text-cyan-600 uppercase tracking-widest leading-none">Tdy</span>}
                    </div>
                    <div className="space-y-0.5 overflow-y-auto max-h-[60%] pr-0.5 scrollbar-hide">
                        {dayMeetings.map(meeting => (
                            <div 
                                key={meeting.id} 
                                onClick={() => setSelectedMeeting(meeting)}
                                className="px-1.5 py-0.5 bg-white border border-cyan-50 rounded shadow-sm border-l-[3px] border-l-cyan-600 hover:-translate-y-0.5 cursor-pointer active:scale-95 transition-all"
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
        <div className="max-w-[1300px] mx-auto animate-fadeIn px-6 py-4">
            <header className="mb-8 flex items-end justify-between select-none">
                <div className="space-y-2">
                    <div className="flex bg-cyan-100/50 w-fit px-3 py-1 rounded-lg border border-cyan-200/50">
                        <span className="text-cyan-700 font-black text-[9px] uppercase tracking-[0.2em] leading-none">Global Sync Surveillance</span>
                    </div>
                    <h1 className="text-4xl font-black text-[#0f172a] tracking-tightest leading-none">Meetings</h1>
                </div>
                <div className="pb-1">
                    <div className="px-5 py-3 bg-white border border-slate-100 rounded-2xl shadow-xl flex items-center gap-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest opacity-50">Sync Active:</span>
                        <span className="text-2xl font-black text-[#0f172a]">{meetings.length}</span>
                    </div>
                </div>
            </header>

            {renderHeader()}

            {loading ? (
                <div className="h-[400px] flex items-center justify-center bg-slate-50 rounded-3xl border border-white shadow-inner">
                    <div className="w-10 h-10 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="bg-slate-50/50 p-2 rounded-[2.5rem] border border-slate-200 shadow-[inset_0_4px_12px_rgba(0,0,0,0.02)]">
                    <div className="grid grid-cols-7 mb-4 px-2 select-none">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                            <div key={day} className="text-center">
                                <span className="text-slate-400 font-extrabold text-[10px] uppercase tracking-[0.3em] opacity-40">{day}</span>
                            </div>
                        ))}
                    </div>
                    {renderCells()}
                </div>
            )}

            {/* Admin Meeting Details Modal */}
            {selectedMeeting && (
                <div 
                    onClick={() => setSelectedMeeting(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[2px] animate-fadeIn cursor-pointer"
                >
                    <div 
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden border border-white flex flex-col animate-slideUp relative cursor-default"
                    >
                        <div className="p-6 bg-[#0f172a] text-white relative overflow-hidden">
                            <button 
                                onClick={() => setSelectedMeeting(null)}
                                className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/10 active:scale-90 cursor-pointer z-20"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <div className="relative z-10">
                                <span className="text-cyan-400 font-black text-[8px] uppercase tracking-[0.2em] block mb-2 leading-none">Sync Ledger / View</span>
                                <h3 className="text-xl font-black tracking-tight leading-tight">{selectedMeeting.subject}</h3>
                            </div>
                        </div>
                        <div className="p-6 space-y-5 bg-white">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-0.5">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-60">Venue</span>
                                    <p className="text-slate-800 font-extrabold text-sm truncate">{selectedMeeting.venue}</p>
                                </div>
                                <div className="space-y-0.5 text-right">
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-60">Temporal</span>
                                    <p className="text-slate-800 font-extrabold text-sm">{selectedMeeting.date}</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block opacity-60">Context</span>
                                <div className="bg-slate-50 p-4 rounded-[1.25rem] border border-slate-100 shadow-inner max-h-24 overflow-y-auto">
                                    <p className="text-slate-600 text-xs leading-relaxed font-bold tracking-tight">
                                        {selectedMeeting.description || "In-depth synchronization session regarding current project vectors and corporate objectives."}
                                    </p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedMeeting(null)}
                                className="w-full py-3 bg-slate-900 text-white rounded-[1.25rem] font-black uppercase tracking-[0.1em] text-[10px] hover:bg-cyan-600 transition-all shadow-xl active:scale-[0.97] cursor-pointer"
                            >
                                Close Sync View
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMeetingView;
