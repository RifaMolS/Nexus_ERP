import React, { useState } from 'react';

const ContactSupport = () => {
    const [activeTab, setActiveTab] = useState('new');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const [activePriority, setActivePriority] = useState('Medium');

    // Mock data for previous requests
    const [tickets] = useState([
        { id: 'TKT-992', subject: 'Payroll mismatch for February', category: 'Payroll', status: 'In Progress', date: '2026-03-12', priority: 'High' },
        { id: 'TKT-845', subject: 'Leave request not reflecting', category: 'HR', status: 'Resolved', date: '2026-03-05', priority: 'Medium' },
        { id: 'TKT-712', subject: 'VPN access issue', category: 'Technical', status: 'Resolved', date: '2026-02-28', priority: 'Low' },
    ]);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Extract values from form if they aren't fully managed by state yet
        const form = e.target;
        const data = {
            subject: form[0].value,
            category: form[1].value,
            priority: activePriority, // assuming I add a state for this or read from button
            message: form.querySelector('textarea').value
        };

        console.log('--- New Support Request Details ---');
        console.log('Subject:', data.subject);
        console.log('Category:', data.category);
        console.log('Priority:', activePriority);
        console.log('Message:', data.message);
        console.log('-----------------------------------');

        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitted(true);
            setTimeout(() => {
                setSubmitted(false);
                setActiveTab('history');
            }, 2000);
        }, 1500);
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Resolved': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'In Progress': return 'bg-blue-100 text-blue-700 border-blue-200';
            default: return 'bg-slate-100 text-slate-600 border-slate-200';
        }
    };

    const getPriorityStyle = (priority) => {
        switch (priority) {
            case 'High': return 'text-red-500';
            case 'Medium': return 'text-amber-500';
            default: return 'text-slate-400';
        }
    };

    return (
        <div className="max-w-5xl mx-auto animate-fadeIn space-y-8 pb-12">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] text-blue-600 mb-2 flex items-center gap-3">
                        <span className="w-10 h-px bg-blue-200"></span>
                        Support Hub
                    </h2>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight">How can we help you today?</h1>
                    <p className="text-slate-500 mt-2 font-medium">Get assistance from our dedicated support and HR team.</p>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner overflow-hidden">
                    <button
                        onClick={() => setActiveTab('new')}
                        className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${activeTab === 'new' ? 'bg-white text-blue-600 shadow-md transform scale-100' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        Create New Ticket
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${activeTab === 'history' ? 'bg-white text-blue-600 shadow-md transform scale-100' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                        Ticket History
                    </button>
                </div>
            </div>

            {/* Main Content Card */}
            <div className="bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden relative">

                {activeTab === 'new' ? (
                    <div className="p-10 md:p-12">
                        {submitted ? (
                            <div className="flex flex-col items-center justify-center py-20 animate-scaleIn">
                                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6 text-emerald-500 shadow-lg shadow-emerald-100 border-4 border-white ring-8 ring-emerald-50">
                                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <h3 className="text-2xl font-bold text-slate-800 mb-2">Request Sent Successfully!</h3>
                                <p className="text-slate-500 font-medium">An admin will look into your ticket and respond shortly.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl mx-auto">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Subject */}
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-focus-within:text-blue-500 transition-colors ml-1">Subject</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="What is your issue about?"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-700 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-semibold"
                                        />
                                    </div>

                                    {/* Category */}
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-focus-within:text-blue-500 transition-colors ml-1">Category</label>
                                        <select className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-700 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-semibold appearance-none cursor-pointer">
                                            <option>Technical Support</option>
                                            <option>Human Resources</option>
                                            <option>Payroll & Benefits</option>
                                            <option>General Inquiry</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {/* Priority */}
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-focus-within:text-blue-500 transition-colors ml-1">Priority Level</label>
                                        <div className="flex gap-4 p-1.5 bg-slate-50 border border-slate-200 rounded-2xl">
                                            {['Low', 'Medium', 'High'].map(p => (
                                                <button
                                                    key={p}
                                                    type="button"
                                                    onClick={() => setActivePriority(p)}
                                                    className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${activePriority === p ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
                                                >
                                                    {p}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Attachments (Placeholder) */}
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Attachments (Optional)</label>
                                        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-3 flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer group hover:border-blue-300">
                                            <div className="flex items-center gap-2 text-slate-400 group-hover:text-blue-500 transition-colors">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                                <span className="text-xs font-bold uppercase tracking-wider">Upload File</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Message */}
                                <div className="space-y-2 group">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-focus-within:text-blue-500 transition-colors ml-1">Detail Description</label>
                                    <textarea
                                        required
                                        rows="5"
                                        placeholder="Tell us more about your request..."
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-700 outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all font-semibold resize-none"
                                    ></textarea>
                                </div>

                                {/* Submit Button */}
                                <div className="flex justify-end pt-4">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className={`group relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-[0.15em] text-xs shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-1 transition-all active:translate-y-0 active:shadow-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    >
                                        <span className="relative z-10 flex items-center gap-3">
                                            {isSubmitting ? 'Processing...' : 'Submit Support Ticket'}
                                            {!isSubmitting && <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>}
                                        </span>
                                        <div className="absolute top-0 -left-[100%] w-full h-full bg-white/20 group-hover:left-[100%] transition-all duration-500 skew-x-[-30deg]"></div>
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">ID & Date</th>
                                    <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Subject / Category</th>
                                    <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Priority</th>
                                    <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                    <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tickets.map((ticket, index) => (
                                    <tr key={index} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors group">
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-slate-800">{ticket.id}</span>
                                                <span className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-tighter">{ticket.date}</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-slate-700 leading-tight">{ticket.subject}</span>
                                                <span className="inline-block mt-1 text-[10px] font-black text-blue-500 uppercase tracking-widest opacity-70">{ticket.category}</span>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <div className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest ${getPriorityStyle(ticket.priority)}`}>
                                                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                {ticket.priority}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-center md:text-left">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(ticket.status)}`}>
                                                {ticket.status}
                                            </span>
                                        </td>
                                        <td className="px-10 py-8">
                                            <button className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white hover:shadow-lg hover:shadow-blue-200 transition-all active:scale-95 group-hover:bg-slate-200 group-hover:text-slate-600">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Decorative Elements */}
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
            </div>

            {/* Quick Support Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-5 shadow-sm hover:shadow-md transition-all group">
                    <div className="h-12 w-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shrink-0 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </div>
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-800">Direct Internal Line</h4>
                        <p className="text-[11px] font-bold text-slate-400 mt-1">Ext: 404 (Mon-Fri 9-6)</p>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-5 shadow-sm hover:shadow-md transition-all group">
                    <div className="h-12 w-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                    </div>
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-800">HR Live Chat</h4>
                        <p className="text-[11px] font-bold text-slate-400 mt-1">Available for Urgent HR Issues</p>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-3xl border border-slate-100 flex items-center gap-5 shadow-sm hover:shadow-md transition-all group">
                    <div className="h-12 w-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 shrink-0 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-800">Knowledge Base</h4>
                        <p className="text-[11px] font-bold text-slate-400 mt-1">Self-service help protocols</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactSupport;
