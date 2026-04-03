import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import API_BASE_URL from '../apiConfig';

function ResetPassword() {
    const navigate = useNavigate();
    const { uid, token } = useParams();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (password !== confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/api/accounts/reset-password/`, {
                uid,
                token,
                new_password: password
            });
            alert(response.data.message);
            navigate('/login');
        } catch (error) {
            console.error('Error reset password:', error);
            alert(error.response?.data?.error || 'Failed to reset password. Link might be expired.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Dynamic Background Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-100 rounded-full blur-[120px] translate-x-1/2 -translate-y-1/2 opacity-70"></div>
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-100 rounded-full blur-[100px] -translate-x-1/4 translate-y-1/4 opacity-60"></div>

            <div className="w-full max-w-lg relative z-10 animate-fadeIn">
                <div className="bg-white rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(20,184,166,0.15)] border border-white p-10 backdrop-blur-sm">
                    {/* Header */}
                    <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-gradient-to-tr from-emerald-600 to-teal-600 rounded-3xl flex items-center justify-center text-white mx-auto shadow-xl shadow-emerald-600/30 mb-6 -rotate-3 hover:rotate-0 transition-transform duration-500">
                            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h1 className="text-4xl font-black text-slate-800 tracking-tight leading-tight">Create New <br /><span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 italic">Password</span></h1>
                        <p className="text-slate-500 font-medium mt-4 leading-relaxed max-w-[280px] mx-auto text-sm italic">Use a mix of characters for ultimate security.</p>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className="space-y-2 group">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 block group-focus-within:text-emerald-600 transition-colors">New Password</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 flex items-center gap-3 px-6 focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 shadow-sm"
                                />
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 group">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2 block group-focus-within:text-emerald-600 transition-colors">Confirm New Password</label>
                            <div className="relative">
                                <input
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 flex items-center gap-3 px-6 focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white outline-none transition-all duration-300 font-bold text-slate-700 shadow-sm"
                                />
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 21a11.955 11.955 0 01-9.618-7.016 11.955 11.955 0 019.618-7.016c2.424 0 4.696.721 6.601 1.964m5.019 1.052c.113.332.22.668.318 1.011l-3.328 1.109" /></svg>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black rounded-2xl shadow-xl shadow-emerald-500/30 active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-xs mt-4 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? 'Updating...' : 'Update Credentials'}
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                            </svg>
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-100 text-center">
                        <button
                            onClick={() => navigate('/login')}
                            className="text-slate-400 hover:text-emerald-600 font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-2 mx-auto"
                        >
                            Nevermind, I remember now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResetPassword;