import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

function HRDashboard() {
    const navigate = useNavigate();
    const username = localStorage.getItem('username');
    const [stats, setStats] = useState({
        pendingApprovals: 0,
        directReports: 0
    });
    const [upcoming, setUpcoming] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers = { Authorization: `Bearer ${token}` };

                const [leavesRes, usersRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/leave/`, { headers }).catch(() => ({ data: [] })),
                    axios.get(`${API_BASE_URL}/api/accounts/users/admin/`, { headers }).catch(() => ({ data: [] }))
                ]);

                // Calculate pending approvals (Employee leaves that are pending)
                const leaves = Array.isArray(leavesRes.data) ? leavesRes.data :
                    (leavesRes.data && Array.isArray(leavesRes.data.results)) ? leavesRes.data.results : [];

                const map = {};
                const fetchedUsers = Array.isArray(usersRes.data) ? usersRes.data :
                    (usersRes.data && Array.isArray(usersRes.data.results)) ? usersRes.data.results : [];

                fetchedUsers.forEach(u => {
                    const derivedRole = u.is_superuser ? 'ADMIN' : (u.status === 0 ? 'HR' : (u.status === 1 ? 'EMPLOYEE' : u.role));
                    map[u.id] = { role: derivedRole };
                    map[u.username] = { role: derivedRole };
                });

                const pendingApprovals = leaves.filter(l => {
                    const role = l.role || map[l.user]?.role || map[l.userid?.username || l.userid]?.role;
                    return role === 'EMPLOYEE' && l.status === 'PENDING';
                }).length;

                // Calculate Direct Reports (Employees)
                const directReports = fetchedUsers.filter(u => {
                    const derivedRole = u.is_superuser ? 'ADMIN' : (u.status === 0 ? 'HR' : (u.status === 1 ? 'EMPLOYEE' : u.role));
                    return derivedRole === 'EMPLOYEE';
                }).length;

                setStats({ pendingApprovals, directReports });

                // Fetch upcoming events/meetings
                const [eventsRes, meetingsRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/hr/events/`, { headers }).catch(() => ({ data: [] })),
                    axios.get(`${API_BASE_URL}/api/hr/meetings/`, { headers }).catch(() => ({ data: [] }))
                ]);

                const combined = [
                    ...eventsRes.data.map(e => ({ ...e, type: 'EVENT' })),
                    ...meetingsRes.data.map(m => ({ ...m, type: 'MEETING', title: m.subject }))
                ].sort((a, b) => new Date(a.date) - new Date(b.date))
                .filter(item => new Date(item.date) >= new Date().setHours(0,0,0,0));

                setUpcoming(combined.slice(0, 4));
            } catch (err) {
                console.error("Error fetching HR dashboard data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">

            <div className="bg-gradient-to-br from-emerald-600 to-teal-800 rounded-3xl p-10 shadow-lg text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
                <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-emerald-400 opacity-20 rounded-full blur-3xl pointer-events-none"></div>

                <div className="relative z-10 w-full">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 drop-shadow-sm flex items-center gap-3">
                        Welcome Back, {username || 'HR'}!
                        <span className="text-2xl">✨</span>
                    </h1>
                    <p className="text-emerald-100 font-medium text-lg max-w-xl">
                        Here is an overview of human resources activity and management status today.
                    </p>
                </div>

                <div className="relative z-10 hidden md:block mt-6 md:mt-0">
                    <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-inner">
                        <div className="text-emerald-50 text-xs font-bold uppercase tracking-widest text-center mb-1 opacity-80">Current Date</div>
                        <div className="text-2xl font-black tracking-wider">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <h3 className="text-sm font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2 pt-4">
                <span className="w-8 h-px bg-emerald-200"></span>
                Quick Metrics
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex items-center gap-6 transition-all hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>

                    <div className="h-20 w-20 bg-gradient-to-br from-teal-100 to-emerald-100 rounded-2xl flex items-center justify-center text-teal-600 shadow-inner group-hover:scale-110 transition-transform duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Pending Approvals</p>
                        <h3 className="text-4xl font-extrabold text-slate-800 flex items-baseline gap-2">
                            {loading ? <div className="h-8 w-16 bg-slate-200 animate-pulse rounded"></div> : stats.pendingApprovals}
                            {!loading && stats.pendingApprovals > 0 && <span className="text-sm font-bold text-amber-500 flex items-center"><svg className="w-4 h-4 mr-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>Action Required</span>}
                        </h3>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex items-center gap-6 transition-all hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>

                    <div className="h-20 w-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center text-blue-600 shadow-inner group-hover:scale-110 transition-transform duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Direct Reports</p>
                        <h3 className="text-4xl font-extrabold text-slate-800 flex items-baseline gap-2">
                            {loading ? <div className="h-8 w-16 bg-slate-200 animate-pulse rounded"></div> : stats.directReports}
                            {!loading && <span className="text-sm font-bold text-slate-400">Employees</span>}
                        </h3>
                    </div>
                </div>
            </div>

            {/* Upcoming Schedule Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2">
                        <span className="w-8 h-px bg-emerald-200"></span>
                        Upcoming Schedule
                    </h3>
                    
                    {loading ? (
                        <div className="flex justify-center py-10 bg-white rounded-3xl border border-slate-100">
                            <div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent"></div>
                        </div>
                    ) : upcoming.length === 0 ? (
                        <div className="bg-white p-10 rounded-3xl border border-slate-100 text-center text-slate-400 font-medium">
                            No upcoming events or meetings scheduled.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {upcoming.map((item, idx) => (
                                <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                                    <div className={`absolute top-0 right-0 w-16 h-16 opacity-10 transition-transform group-hover:scale-110 ${item.type === 'EVENT' ? 'bg-emerald-500 rounded-bl-full' : 'bg-teal-500 rounded-bl-full'}`}></div>
                                    <div className="flex items-start gap-4">
                                        <div className={`p-3 rounded-2xl ${item.type === 'EVENT' ? 'bg-emerald-50 text-emerald-600' : 'bg-teal-50 text-teal-600'}`}>
                                            {item.type === 'EVENT' ? (
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                            ) : (
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                                            )}
                                        </div>
                                        <div>
                                            <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${item.type === 'EVENT' ? 'text-emerald-500' : 'text-teal-500'}`}>{item.type}</p>
                                            <h4 className="font-extrabold text-slate-800 line-clamp-1">{item.title}</h4>
                                            <p className="text-xs text-slate-400 font-bold mt-1 flex items-center gap-1">
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                                {item.date} @ {item.venue}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="space-y-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2">
                        <span className="w-8 h-px bg-emerald-200"></span>
                        Status Center
                    </h3>
                    <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 opacity-20 rounded-full blur-3xl -mr-16 -mt-16 transition-transform group-hover:scale-150"></div>
                        <h4 className="text-lg font-bold mb-4 relative z-10">Quick Actions</h4>
                        <div className="space-y-3 relative z-10">
                            <button onClick={() => navigate('/hr-dashboard/add-employee')} className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-white/10 italic">
                                New Staff Registration
                            </button>
                            <button onClick={() => navigate('/hr-dashboard/events')} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-900/20">
                                Broadcast Event
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Info */}
            <div className="bg-slate-50 rounded-3xl border border-slate-200/60 shadow-inner p-10 text-center text-slate-500 relative overflow-hidden mt-8">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-30 pointer-events-none"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 mb-6 text-emerald-500 animate-bounce">
                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <h3 className="text-2xl font-extrabold text-slate-800 mb-3 tracking-tight">System Operational</h3>
                    <p className="max-w-md text-lg leading-relaxed text-slate-500 font-medium">All HR modules are synchronized. You can manage your team, events, and meetings with maximum efficiency.</p>
                </div>
            </div>
        </div>
    );
}

export default HRDashboard;
