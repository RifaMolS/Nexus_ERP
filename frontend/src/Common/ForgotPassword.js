import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../apiConfig';

function ForgotPassword() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/api/accounts/forgot-password/`, { email });
            alert(response.data.message);
        } catch (error) {
            console.error('Error:', error);
            alert(error.response?.data?.error || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Dynamic Background Elements */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-100 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 opacity-70"></div>
            <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-indigo-100 rounded-full blur-[100px] translate-x-1/4 translate-y-1/4 opacity-60"></div>

            <div className="w-full max-w-lg relative z-10 animate-fadeIn">
                {/* Back to Login Link */}
                <button
                    onClick={() => navigate('/login')}
                    className="group flex items-center gap-2 text-slate-400 hover:text-blue-600 font-bold text-sm mb-8 transition-all hover:-translate-x-1"
                >
                    <svg className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Login
                </button>

                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-500/10 border border-white p-10 backdrop-blur-sm">
                    {/* Header */}
                    <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center text-white mx-auto shadow-xl shadow-blue-600/30 mb-6 rotate-3 hover:rotate-0 transition-transform duration-500">
                            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                            </svg>
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 tracking-tight leading-tight">Forgot <br /><span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 italic">Password?</span></h1>
                        <p className="text-slate-500 font-medium mt-4 leading-relaxed max-w-[280px] mx-auto text-sm">No worries! Extra-secure reset link will be sent to your inbox.</p>
                    </div>

                    <form className="space-y-8" onSubmit={handleSubmit}>
                        <div className="space-y-2 group">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 block group-focus-within:text-blue-600 transition-colors">Registered Email</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@company.com"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 flex items-center gap-3 px-6 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 shadow-sm placeholder:text-slate-300 placeholder:font-medium"
                                />
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-300 transition-colors">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-5 bg-gradient-to-br from-slate-800 to-slate-900 hover:from-blue-600 hover:to-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-slate-900/10 hover:shadow-blue-600/30 active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-[0.15em] text-xs border border-white/10 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? 'Sending...' : 'Send Reset Link'}
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                        </button>
                    </form>

                    {/* Footer Assistance */}
                    <div className="mt-12 pt-8 border-t border-slate-100 text-center">
                        <p className="text-slate-400 text-sm font-semibold">Still lost? Reach out to <a href="mailto:it@nexuserp.com" className="text-blue-600 hover:underline">IT Support</a></p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;