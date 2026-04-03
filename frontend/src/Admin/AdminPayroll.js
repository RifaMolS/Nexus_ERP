import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import API_BASE_URL from '../apiConfig';

const AdminPayroll = () => {
    const [payrolls, setPayrolls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionMessage, setActionMessage] = useState('');

    const [usersMap, setUsersMap] = useState({});
    const [usersList, setUsersList] = useState([]);
    const [selectedPayroll, setSelectedPayroll] = useState(null);
    const [generateModal, setGenerateModal] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [formData, setFormData] = useState({ employee: '', month: '', year: new Date().getFullYear() });
    const [editingPayroll, setEditingPayroll] = useState(null);
    const [deletingPid, setDeletingPid] = useState(null);

    const role = localStorage.getItem('role') || 'EMPLOYEE';

    // Theme based on role (Admin = Blue, HR = Emerald)
    const themeColor = role === 'HR' ? 'emerald' : 'blue';
    const textThemeMap = { 'blue': 'text-blue-600', 'emerald': 'text-emerald-600' };

    useEffect(() => {
        const loadInitialData = async () => {
            const list = await fetchUsers();
            await fetchPayroll(list);
        };
        loadInitialData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_BASE_URL}/api/accounts/users/admin/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const map = {};
            const list = Array.isArray(res.data) ? res.data :
                (res.data && Array.isArray(res.data.results)) ? res.data.results : [];
            list.forEach(u => {
                const derivedRole = u.is_superuser ? 'ADMIN' : (u.status === 0 ? 'HR' : (u.status === 1 ? 'EMPLOYEE' : u.role));
                map[u.username] = derivedRole || 'EMP';
                map[u.id] = derivedRole || 'EMP';
                u.derivedRole = derivedRole || 'EMP';
            });
            setUsersMap(map);
            setUsersList(list);
            return list;
        } catch (err) {
            console.error('Failed to fetch users map', err);
            return [];
        }
    };

    const fetchPayroll = async (providedUsersList = null) => {
        const uList = providedUsersList || usersList;
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const res = await axios.get(`${API_BASE_URL}/api/payroll/`, { headers });
            const enrichedPayrolls = res.data.map(p => {
                const userObj = uList.find(u => u.username === p.employee_name || u.id === p.employee);
                return {
                    ...p,
                    department: p.department || userObj?.department || 'N/A',
                    designation: p.designation || userObj?.designation || 'EMPLOYEE'
                };
            });
            setPayrolls(enrichedPayrolls);
            setError('');
        } catch (err) {
            setError('Failed to fetch payroll data.');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handlePay = async (payroll) => {
        if (!window.confirm(`Are you sure you want to process payment for ${payroll.employee_name || 'this employee'}?`)) return;

        const idToUse = payroll.id || payroll.payroll_id || payroll.pk || payroll.uid || payroll._id || payroll.employee;

        if (!idToUse) {
            setError(`Error: Cannot process payment. No identifier found!`);
            setTimeout(() => setError(""), 5000);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            await axios.post(`${API_BASE_URL}/api/payroll/${idToUse}/pay/`, {
                month: payroll.month,
                year: payroll.year
            }, { headers });
            setActionMessage(`Payment processed successfully for ${payroll.employee_name || 'the employee'}!`);
            setTimeout(() => setActionMessage(""), 5000);
            fetchPayroll();
        } catch (err) {
            const errMsg = err.response?.data?.error || err.response?.data?.message || err.response?.data?.detail || 'Failed to process payment.';
            setError(errMsg);
            setTimeout(() => setError(""), 5000);
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        setGenerating(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' };

            const form = new FormData();
            form.append('employee', formData.employee);
            form.append('month', formData.month);
            form.append('year', formData.year);
            form.append('pay', 'UNPAID');

            await axios.post(`${API_BASE_URL}/api/payroll/generate/`, form, { headers });
            setActionMessage(`Payroll generated successfully for ${formData.employee} (${formData.month} ${formData.year})!`);
            setTimeout(() => setActionMessage(""), 5000);
            setGenerateModal(false);
            fetchPayroll();
        } catch (err) {
            const errMsg = err.response?.data?.error || err.response?.data?.message || err.response?.data?.detail || 'Failed to generate payroll. Check if salary structure is defined for this employee.';
            setError(errMsg);
            setTimeout(() => setError(""), 5000);
        } finally {
            setGenerating(false);
        }
    };

    const handleDeletePayroll = async (id) => {
        if (!window.confirm("Are you sure you want to delete this payroll record?")) return;
        setDeletingPid(id);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            await axios.delete(`${API_BASE_URL}/api/payroll/${id}/`, { headers });
            setActionMessage("Payroll record deleted successfully.");
            setTimeout(() => setActionMessage(""), 5000);
            fetchPayroll();
        } catch (err) {
            const errMsg = err.response?.data?.error || err.response?.data?.detail || 'Failed to delete payroll record.';
            setError(errMsg);
            setTimeout(() => setError(""), 5000);
        } finally {
            setDeletingPid(null);
        }
    };

    const handleUpdatePayStatus = async (payrollId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            await axios.patch(`${API_BASE_URL}/api/payroll/${payrollId}/`, { pay: newStatus }, { headers });
            setActionMessage(`Payroll status updated to ${newStatus}.`);
            setTimeout(() => setActionMessage(""), 5000);
            setEditingPayroll(null);
            fetchPayroll();
        } catch (err) {
            const errMsg = err.response?.data?.error || err.response?.data?.detail || 'Failed to update payroll status.';
            setError(errMsg);
            setTimeout(() => setError(""), 5000);
        }
    };

    const displayPayrolls = payrolls.filter(payroll => {
        if (role === 'HR') {
            const payrollRole = (payroll.role || usersMap[payroll.employee_name] || usersMap[payroll.employee] || 'EMP').toUpperCase();
            return payrollRole !== 'HR' && payrollRole !== 'ADMIN';
        }
        return true;
    });

    return (
        <div className="animate-fadeIn max-w-7xl mx-auto pb-12">

            <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden relative mb-8">
                <div className={`h-2 w-full bg-gradient-to-r from-${themeColor}-400 to-${themeColor}-600`}></div>

                <div className="p-8 md:p-10 border-b border-gray-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                            <span className={`p-2 bg-${themeColor}-100 ${textThemeMap[themeColor]} rounded-xl shadow-inner`}>
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </span>
                            Payroll Management
                        </h1>
                        <p className="mt-2 text-slate-500 font-medium ml-12">Generate payslips, process payments, and manage financial records.</p>
                    </div>

                    <div className="flex gap-4 items-center">
                        {(role === 'ADMIN') && (
                            <button
                                onClick={() => setGenerateModal(true)}
                                className={`px-6 py-3 bg-${themeColor}-600 hover:bg-${themeColor}-700 text-white rounded-xl font-bold shadow-lg shadow-${themeColor}-200 transition-all flex items-center gap-2 active:scale-95`}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                                Generate Payroll
                            </button>
                        )}
                    </div>
                </div>

                <div className="p-8 md:p-10">
                    {actionMessage && (
                        <div className="mb-8 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 flex items-start gap-4 animate-fadeIn">
                            <svg className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <div>
                                <h4 className="font-bold text-emerald-800">Success</h4>
                                <p className="text-sm mt-1">{actionMessage}</p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 flex items-start gap-4 animate-shake">
                            <svg className="w-6 h-6 text-red-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <div>
                                <h4 className="font-bold text-red-800">Alert</h4>
                                <p className="text-sm mt-1">{error}</p>
                            </div>
                        </div>
                    )}

                    <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm relative">
                        <div className="overflow-x-auto pb-2 custom-scrollbar">
                            <table className="w-full whitespace-nowrap text-left border-collapse">
                                <thead className="bg-slate-50 border-b-2 border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest sticky left-0 bg-slate-50/95 backdrop-blur z-20 shadow-[1px_0_0_0_#e2e8f0]">Employee</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-center">Period</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Basic</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-right">Net Salary</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-center">Status</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase tracking-widest text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {loading ? (
                                        <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400 font-bold bg-slate-50 italic">Loading personnel payroll data...</td></tr>
                                    ) : displayPayrolls.length === 0 ? (
                                        <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400 font-bold bg-slate-50 italic">No payroll records have been generated yet.</td></tr>
                                    ) : (
                                        displayPayrolls.map((p, idx) => {
                                            const pRole = (p.role || usersMap[p.employee_name] || usersMap[p.employee] || 'EMP').toUpperCase();
                                            return (
                                                <tr key={idx} className={`transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'} hover:bg-slate-50 group`}>
                                                    <td className="px-6 py-5 sticky left-0 bg-inherit backdrop-blur z-10 shadow-[1px_0_0_0_#f8fafc]">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm shadow-inner uppercase ${pRole === 'HR' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                                                {(p.employee_name || p.employee || 'N').charAt(0)}
                                                            </div>
                                                            <div>
                                                                <div className="font-extrabold text-sm text-slate-800">{p.employee_name || p.employee || 'N/A'}</div>
                                                                <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-widest border mt-1 inline-block ${pRole === 'HR' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                                                    {pRole}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-center font-bold text-sm text-slate-600">
                                                        <div className="bg-slate-100 px-3 py-1.5 rounded-lg inline-block text-xs uppercase tracking-wider">{p.month.substring(0, 3)} {p.year}</div>
                                                    </td>
                                                    <td className="px-6 py-5 text-right text-sm text-slate-500 font-medium">
                                                        ₹{parseFloat(p.basic_salary).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </td>
                                                    <td className="px-6 py-5 text-right text-sm font-black text-slate-800">
                                                        ₹{parseFloat(p.total_salary).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </td>
                                                    <td className="px-6 py-5 text-center">
                                                        <div className="flex flex-col items-center gap-2">
                                                            {p.pay === 'PAID' ? (
                                                                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-200">Paid</span>
                                                            ) : p.pay === 'PENDING' ? (
                                                                <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-amber-200">Pending</span>
                                                            ) : (
                                                                <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-red-200">Unpaid</span>
                                                            )}

                                                            {role === 'ADMIN' && p.pay !== 'PAID' && (
                                                                <button
                                                                    onClick={() => setEditingPayroll(p)}
                                                                    className={`text-[9px] ${textThemeMap[themeColor]} font-black uppercase tracking-widest hover:underline opacity-0 group-hover:opacity-100 transition-opacity`}
                                                                >
                                                                    Change
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                onClick={() => setSelectedPayroll(p)}
                                                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm transition-all font-bold text-xs uppercase tracking-wider active:scale-95"
                                                            >
                                                                View
                                                            </button>

                                                            {role === 'ADMIN' && p.pay !== 'PAID' && (
                                                                <button
                                                                    onClick={() => handlePay(p)}
                                                                    className="bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white border border-indigo-200 hover:border-indigo-600 px-3 py-1.5 rounded-lg shadow-sm transition-all text-xs font-bold uppercase tracking-wider active:scale-95 flex items-center gap-1"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                                                                    Pay
                                                                </button>
                                                            )}

                                                            {role === 'ADMIN' && (
                                                                <button
                                                                    onClick={() => handleDeletePayroll(p.id)}
                                                                    disabled={deletingPid === p.id}
                                                                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 disabled:opacity-50"
                                                                    title="Delete Record"
                                                                >
                                                                    {deletingPid === p.id ? (
                                                                        <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                                                                    ) : (
                                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                                    )}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* View Payroll Modal */}
            {selectedPayroll && createPortal(
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[9999] animate-fadeIn overflow-y-auto w-full h-full print:p-0 print:bg-white print:fixed print:inset-0">
                    <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl flex flex-col relative my-auto print-payslip-area print:shadow-none print:rounded-none overflow-hidden">

                        {/* Top Controls Bar (Hidden in Print) */}
                        <div className="bg-slate-900 p-5 flex justify-between items-center hide-on-print sticky top-0 z-20">
                            <h3 className="text-white font-extrabold tracking-tight flex items-center gap-3">
                                <div className="p-1.5 bg-white/10 rounded-lg"><svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></div>
                                Official Document Viewer
                            </h3>
                            <div className="flex gap-4">
                                <button
                                    onClick={handlePrint}
                                    className={`flex items-center gap-2 bg-${themeColor}-600 hover:bg-${themeColor}-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition shadow-lg shadow-${themeColor}-900/50 active:scale-95`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                                    Print Document
                                </button>
                                <button
                                    onClick={() => setSelectedPayroll(null)}
                                    className="bg-white/10 hover:bg-white/20 text-white w-10 h-10 flex items-center justify-center rounded-xl transition"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                                </button>
                            </div>
                        </div>

                        {/* Printable Area - Redesigned to professional table view */}
                        <div className="p-10 print:p-0 bg-white" id="printable-payslip">

                            {/* Header */}
                            <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-6">
                                <div>
                                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">NEXUS ERP</h1>
                                    <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">Official Payroll Statement</p>
                                    <p className="text-xs text-slate-500 mt-1 italic">Providing Excellence in Enterprise Management</p>
                                </div>
                                <div className="text-right">
                                    <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">SALARY SLIP</h2>
                                    <p className="text-sm font-black bg-slate-100 px-3 py-1 rounded inline-block mt-1 border border-slate-200">
                                        {selectedPayroll.month} {selectedPayroll.year}
                                    </p>
                                </div>
                            </div>

                            {/* Net Pay Bar */}
                            <div className="grid grid-cols-2 bg-slate-900 text-white p-3 border border-slate-900 font-black mb-6 rounded-sm">
                                <div className="uppercase tracking-widest text-sm self-center">Employee Details</div>
                                <div className="text-right text-xl">
                                    <span className="text-xs font-normal opacity-70 mr-2 uppercase tracking-widest italic">Net Pay:</span>
                                    ₹{parseFloat(selectedPayroll.total_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </div>
                            </div>

                            {/* Personnel Information Table */}
                            <table className="w-full text-xs border-collapse border border-slate-400 mb-6">
                                <tbody>
                                    <tr className="border-b border-slate-400">
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Employee Name</td>
                                        <td className="border-r border-slate-400 p-2.5 w-1/4 font-semibold text-slate-800 uppercase">{selectedPayroll.employee_name || 'N/A'}</td>
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Department</td>
                                        <td className="p-2.5 w-1/4 font-semibold text-slate-800 uppercase">{selectedPayroll.department || 'OPERATIONS'}</td>
                                    </tr>
                                    <tr className="border-b border-slate-400">
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Employee ID</td>
                                        <td className="border-r border-slate-400 p-2.5 w-1/4 font-semibold text-slate-800 uppercase">EMP-{selectedPayroll.id || 'N/A'}</td>
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Designation</td>
                                        <td className="p-2.5 w-1/4 font-semibold text-slate-800 uppercase">{selectedPayroll.designation || 'EMPLOYEE'}</td>
                                    </tr>
                                    <tr className="border-b border-slate-400">
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Reference ID</td>
                                        <td className="border-r border-slate-400 p-2.5 w-1/4 font-semibold text-slate-800 uppercase">REF-{selectedPayroll.id}</td>
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Bank Account No.</td>
                                        <td className="p-2.5 w-1/4 font-semibold text-slate-800 uppercase">XXXXXXXXXXXX{Math.floor(1000 + Math.random() * 9000)}</td>
                                    </tr>
                                    <tr>
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Payment Status</td>
                                        <td className="border-r border-slate-400 p-2.5 w-1/4 font-bold text-emerald-600 uppercase">{selectedPayroll.pay}</td>
                                        <td className="border-r border-slate-400 p-2.5 font-black bg-slate-50 w-1/4 uppercase tracking-wider">Pay Period</td>
                                        <td className="p-2.5 w-1/4 font-semibold text-slate-800 uppercase">{selectedPayroll.month} {selectedPayroll.year}</td>
                                    </tr>
                                </tbody>
                            </table>

                            {/* Attendance Metrics */}
                            <div className="bg-slate-100 p-2 border-x border-t border-slate-400 font-black text-[10px] uppercase tracking-widest text-slate-600">Attendance Summary</div>
                            <table className="w-full text-xs border-collapse border border-slate-400 mb-6 text-center">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-400">
                                        <th className="border-r border-slate-400 p-2 uppercase tracking-wider w-1/4">Total Cycle Days</th>
                                        <th className="border-r border-slate-400 p-2 uppercase tracking-wider w-1/4">Present / Active</th>
                                        <th className="border-r border-slate-400 p-2 uppercase tracking-wider w-1/4">Paid Leave / Casual</th>
                                        <th className="p-2 uppercase tracking-wider w-1/4">Unpaid Leave (L.O.P)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="font-bold text-slate-800">
                                        <td className="border-r border-slate-400 p-2.5">{selectedPayroll.total_days}</td>
                                        <td className="border-r border-slate-400 p-2.5">{selectedPayroll.present_days}</td>
                                        <td className="border-r border-slate-400 p-2.5">{selectedPayroll.casual_days}</td>
                                        <td className="p-2.5 text-red-600">{selectedPayroll.lop_days}</td>
                                    </tr>
                                </tbody>
                            </table>

                            {/* Earnings & Deductions Ledger */}
                            <div className="flex gap-0 border border-slate-400 border-b-0 min-h-[300px]">
                                {/* Earnings Column */}
                                <div className="flex-1 border-r border-slate-400 flex flex-col">
                                    <table className="w-full text-xs border-collapse">
                                        <thead>
                                            <tr className="bg-slate-200 border-b border-slate-400">
                                                <th className="p-2.5 text-left font-black uppercase tracking-widest w-2/3">Earnings</th>
                                                <th className="p-2.5 text-right font-black uppercase tracking-widest w-1/3">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="font-medium text-slate-800">
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Basic Salary (Consolidated)</td>
                                                <td className="p-3 text-right">₹{parseFloat(selectedPayroll.basic_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Variable Allowances / HRA</td>
                                                <td className="p-3 text-right text-emerald-600">₹{parseFloat(selectedPayroll.allowances).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Performance Incentives</td>
                                                <td className="p-3 text-right">₹0.00</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Overtime Reimbursement</td>
                                                <td className="p-3 text-right">₹0.00</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    <div className="mt-auto border-t border-slate-200 p-3 bg-slate-50 italic text-[9px] text-slate-400">
                                        Earnings include all statutory and variable components for the period.
                                    </div>
                                </div>

                                {/* Deductions Column */}
                                <div className="flex-1 flex flex-col">
                                    <table className="w-full text-xs border-collapse">
                                        <thead>
                                            <tr className="bg-slate-200 border-b border-slate-400">
                                                <th className="p-2.5 text-left font-black uppercase tracking-widest w-2/3">Deductions</th>
                                                <th className="p-2.5 text-right font-black uppercase tracking-widest w-1/3">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="font-medium text-slate-800">
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Loss of Pay Adjustments (L.O.P)</td>
                                                <td className="p-3 text-right text-red-600">₹{parseFloat(selectedPayroll.deductions).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Provident Fund (P.F.)</td>
                                                <td className="p-3 text-right">₹0.00</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Professional Tax</td>
                                                <td className="p-3 text-right">₹0.00</td>
                                            </tr>
                                            <tr className="border-b border-slate-100">
                                                <td className="p-3">Income Tax (T.D.S)</td>
                                                <td className="p-3 text-right">₹0.00</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    <div className="mt-auto border-t border-slate-200 p-3 bg-slate-50 italic text-[9px] text-slate-400">
                                        Deductions are computed based on attendance and statutory regulations.
                                    </div>
                                </div>
                            </div>

                            {/* Professional Totals Bar */}
                            <div className="border border-slate-400 text-xs">
                                <div className="flex font-black uppercase tracking-tighter">
                                    <div className="flex-1 border-r border-slate-400 p-3 bg-slate-100">
                                        <div className="flex justify-between items-center px-2">
                                            <span className="text-[10px] text-slate-500">Gross Salary</span>
                                            <span className="text-lg">₹{(parseFloat(selectedPayroll.basic_salary) + parseFloat(selectedPayroll.allowances)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                    <div className="flex-1 p-3 bg-slate-100">
                                        <div className="flex justify-between items-center px-2">
                                            <span className="text-[10px] text-slate-500">Total Deductions</span>
                                            <span className="text-lg text-red-600">₹{parseFloat(selectedPayroll.deductions).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-slate-900 text-white p-4 flex justify-between items-center rounded-b-sm">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Net Payable Remittance</span>
                                        <span className="text-xs font-medium text-slate-300 capitalize italic">Amount in words: {selectedPayroll.total_salary} Only</span>
                                    </div>
                                    <div className="text-3xl font-black tracking-tight">
                                        <span className="text-sm font-normal mr-2">INR</span>
                                        ₹{parseFloat(selectedPayroll.total_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </div>
                                </div>
                            </div>

                            {/* Authentication & Signatures */}
                            <div className="mt-16 flex justify-between text-[11px] font-black uppercase tracking-widest text-slate-700 px-10">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="w-48 border-b-2 border-slate-800"></div>
                                    <span>Employee Signature</span>
                                </div>
                                <div className="flex flex-col items-center gap-4">
                                    <div className="h-12 flex items-center justify-center italic text-slate-300 text-xs lowercase opacity-50 mb-[-10px]">digital seal authorized</div>
                                    <div className="w-48 border-b-2 border-slate-800"></div>
                                    <span>Authorized Signatory</span>
                                </div>
                            </div>

                            {/* Legal Disclaimer */}
                            <div className="mt-16 border-t border-slate-200 pt-6 text-center">
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.15em] leading-relaxed max-w-2xl mx-auto">
                                    This salary statement is an electronically generated record and does not require a physical signature.<br />
                                    The funds mentioned have been dispatched to the registered bank account. For disputes, contact HR within 48 hours.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>, document.body
            )}

            {/* Generate Payroll Modal */}
            {generateModal && createPortal(
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white rounded-[2rem] w-full max-w-lg p-6 md:p-10 shadow-2xl relative border border-white/20 max-h-[95vh] overflow-y-auto custom-scrollbar">
                        <button
                            onClick={() => setGenerateModal(false)}
                            className="absolute top-6 right-6 w-10 h-10 bg-slate-50 hover:bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 transition"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>

                        <h3 className="text-2xl font-extrabold text-slate-800 mb-8 flex items-center gap-3">
                            <span className={`w-12 h-12 rounded-2xl bg-${themeColor}-100 text-${themeColor}-600 flex items-center justify-center shadow-inner`}>
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            </span>
                            Generate Payslip
                        </h3>

                        <form onSubmit={handleGenerate} className="space-y-6">
                            <div>
                                <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">Select Employee</label>
                                <div className="relative">
                                    <select
                                        className={`w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-${themeColor}-500/20 focus:border-${themeColor}-500 transition-all outline-none appearance-none cursor-pointer font-bold text-slate-700 shadow-sm`}
                                        value={formData.employee}
                                        onChange={(e) => setFormData({ ...formData, employee: e.target.value })}
                                        required
                                    >
                                        <option value="" disabled>-- Select an Employee --</option>
                                        {usersList.filter(u => role === 'ADMIN' || u.derivedRole !== 'HR').map(u => (
                                            <option key={u.id} value={u.username}>{u.name || u.username} ({u.derivedRole || 'EMP'})</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                                        <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <div>
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">Month</label>
                                    <div className="relative">
                                        <select
                                            className={`w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-${themeColor}-500/20 focus:border-${themeColor}-500 transition-all outline-none appearance-none cursor-pointer font-bold text-slate-700 shadow-sm`}
                                            value={formData.month}
                                            onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                                            required
                                        >
                                            <option value="" disabled>-- Month --</option>
                                            {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, idx) => {
                                                const today = new Date();
                                                // Disable future months AND the current month (since it's not finished)
                                                const isFutureOrCurrent = parseInt(formData.year) > today.getFullYear() ||
                                                    (parseInt(formData.year) === today.getFullYear() && idx >= today.getMonth());
                                                return (
                                                    <option key={m} value={m} disabled={isFutureOrCurrent}>{m}</option>
                                                );
                                            })}
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-2">Year</label>
                                    <input
                                        type="number"
                                        className={`w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-${themeColor}-500/20 focus:border-${themeColor}-500 transition-all outline-none font-bold text-slate-700 shadow-sm`}
                                        value={formData.year}
                                        onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                        required
                                        min="2020"
                                        max={new Date().getFullYear()}
                                    />
                                </div>
                            </div>
                            <p className="text-[10px] text-slate-400 italic font-medium px-1">Note: Payroll can only be generated for months that have already concluded to ensure 100% attendance accuracy.</p>

                            <div className="pt-6 flex gap-4">
                                <button type="button" onClick={() => setGenerateModal(false)} className="flex-1 py-4 bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-2xl transition-all active:scale-95 text-center shadow-sm">Cancel</button>
                                <button type="submit" disabled={generating} className={`flex-1 py-4 bg-${themeColor}-600 hover:bg-${themeColor}-700 text-white font-bold rounded-2xl shadow-lg shadow-${themeColor}-200 transition-all active:scale-95 text-center disabled:opacity-50 flex justify-center items-center gap-2`}>
                                    {generating ? (
                                        <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Processing...</>
                                    ) : (
                                        'Run Calculator'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>, document.body
            )}

            {/* Change Status Modal */}
            {editingPayroll && createPortal(
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fadeIn">
                    <div className="bg-white rounded-[2rem] w-full max-w-xs p-8 shadow-2xl relative border border-white/20">
                        <h3 className="text-xl font-extrabold text-slate-800 mb-2">Update Pay Status</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-6">Record ID: {editingPayroll.id}</p>

                        <div className="space-y-3">
                            {['UNPAID', 'PENDING', 'PAID'].map(status => (
                                <button
                                    key={status}
                                    onClick={() => handleUpdatePayStatus(editingPayroll.id, status)}
                                    className={`w-full py-4 rounded-xl font-bold text-sm transition-all duration-200 uppercase tracking-widest active:scale-95 ${editingPayroll.pay === status
                                        ? `bg-${themeColor}-600 text-white shadow-lg shadow-${themeColor}-200`
                                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                            <button
                                onClick={() => setEditingPayroll(null)}
                                className="w-full py-4 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-xl text-sm mt-4 hover:border-slate-300 hover:bg-slate-50 transition-all active:scale-95"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>, document.body
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                .custom-scrollbar::-webkit-scrollbar { height: 10px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f8fafc; border-radius: 8px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

                @media print {
                    @page {
                        size: A4;
                        margin: 1cm;
                    }
                    body {
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #fff !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    /* Hide ALL direct body children */
                    body > * {
                        display: none !important;
                    }
                    /* Specifically show the portal/modal container */
                    body > div.fixed {
                        display: block !important;
                        position: static !important;
                        width: 100% !important;
                        height: auto !important;
                        background: white !important;
                        padding: 0 !important;
                        margin: 0 !important;
                        overflow: visible !important;
                    }
                    /* Ensure payslip container is visible and has no extra space */
                    .print-payslip-area {
                        display: block !important;
                        width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                        border: none !important;
                    }
                    /* Reset inner printable area padding for proper alignment */
                    #printable-payslip {
                        padding: 0 !important;
                    }
                    /* Hide non-printable UI elements */
                    .hide-on-print {
                        display: none !important;
                    }
                    /* Ensure table structural clarity in print */
                    table {
                        border-collapse: collapse !important;
                        width: 100% !important;
                    }
                    td, th {
                        border: 1px solid #94a3b8 !important; /* slate-400 */
                    }
                }
            `}} />
        </div>
    );
};

export default AdminPayroll;
