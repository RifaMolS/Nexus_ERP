import React, { useState, useEffect } from 'react';

function AddTasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newTasks, setNewTasks] = useState([{ title: '', description: '', hours: '' }]);
    const [editingId, setEditingId] = useState(null);

    const fetchTasks = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/tasks/', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (response.ok) {
                setTasks(data);
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleTaskInput = (idx, field, value) => {
        const updated = [...newTasks];
        updated[idx][field] = value;
        setNewTasks(updated);
    };

    const handleAddTaskRow = () => setNewTasks([...newTasks, { title: '', description: '', hours: '' }]);
    const handleRemoveTaskRow = (idx) => setNewTasks(newTasks.filter((_, i) => i !== idx));

    const handleSubmitTasks = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        try {
            if (editingId) {
                // Handle Update
                const task = newTasks[0];
                const response = await fetch(`http://localhost:8000/api/tasks/${editingId}/`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title: task.title,
                        description: task.description,
                        hours: task.hours,
                        date: new Date().toISOString().split('T')[0]
                    })
                });
                if (!response.ok) throw new Error("Update failed");
                alert('Task updated successfully!');
            } else {
                // Handle Create
                for (const task of newTasks) {
                    const response = await fetch('http://localhost:8000/api/tasks/', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            title: task.title,
                            description: task.description,
                            hours: task.hours,
                            status: 'Pending',
                            date: new Date().toISOString().split('T')[0]
                        })
                    });
                    
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(JSON.stringify(errorData));
                    }
                }
                alert('Tasks logged successfully!');
            }

            setEditingId(null);
            setNewTasks([{ title: '', description: '', hours: '' }]);
            fetchTasks();
        } catch (error) {
            console.error('Error submitting tasks:', error);
            alert('Failed to process tasks. Please check again.');
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        if (currentStatus === 'Completed') return; // Don't unmark completed tasks
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`http://localhost:8000/api/tasks/${id}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: 'Completed' })
            });

            if (response.ok) {
                fetchTasks();
            }
        } catch (error) {
            console.error('Error updating task status:', error);
        }
    };

    const editTask = (task) => {
        setEditingId(task.id);
        setNewTasks([{ title: task.title, description: task.description, hours: task.hours }]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const deleteTask = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`http://localhost:8000/api/tasks/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                fetchTasks();
            }
        } catch (error) {
            console.error('Error deleting task:', error);
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-10 animate-fadeIn">
            {/* Page Header */}
            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-8 rounded-[2rem] shadow-xl shadow-blue-500/5 border border-blue-50">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m3 4L10 14l-3-3" /></svg>
                        </div>
                        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Task Management</h1>
                    </div>
                    <p className="text-slate-500 font-medium ml-1">Track your productivity, log hours, and manage daily deliverables.</p>
                </div>
                <div className="flex items-center gap-4 bg-blue-50/50 p-2 rounded-2xl border border-blue-100/50">
                    <div className="px-4 py-2 bg-white rounded-xl shadow-sm border border-blue-100 flex flex-col items-center min-w-[100px]">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Tasks</span>
                        <span className="text-xl font-black text-blue-600">{tasks.length}</span>
                    </div>
                    <div className="px-4 py-2 bg-white rounded-xl shadow-sm border border-emerald-100 flex flex-col items-center min-w-[100px]">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Done</span>
                        <span className="text-xl font-black text-emerald-600">{tasks.filter(t => t.status === 'Completed').length}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                {/* Form Section */}
                <div className="xl:col-span-4">
                    <div className="bg-white p-8 rounded-[2rem] border border-blue-100 shadow-xl shadow-blue-500/5 sticky top-8">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                            </div>
                            <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">
                                {editingId ? 'Edit Task' : 'New Tasks'}
                            </h2>
                        </div>

                        <form onSubmit={handleSubmitTasks} className="space-y-6">
                            {newTasks.map((task, idx) => (
                                <div key={idx} className="p-6 bg-slate-50/50 rounded-[1.5rem] border border-slate-100 relative group hover:bg-white hover:border-blue-200 transition-all duration-300">
                                    {newTasks.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveTaskRow(idx)}
                                            className="absolute -top-2 -right-2 w-8 h-8 bg-white text-slate-400 hover:text-red-500 shadow-md border border-slate-100 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-10"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    )}
                                    <div className="space-y-4">
                                        <div className="space-y-1">
                                            <input
                                                type="text"
                                                required
                                                placeholder="Task Heading"
                                                className="w-full bg-transparent border-b-2 border-slate-200 py-2 text-sm font-bold text-slate-800 focus:border-blue-500 outline-none transition-colors placeholder:text-slate-300"
                                                value={task.title}
                                                onChange={(e) => handleTaskInput(idx, 'title', e.target.value)}
                                            />
                                        </div>
                                        <textarea
                                            placeholder="Activity details..."
                                            rows="2"
                                            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 outline-none transition-all resize-none font-medium"
                                            value={task.description}
                                            onChange={(e) => handleTaskInput(idx, 'description', e.target.value)}
                                        ></textarea>
                                        <div className="flex items-center gap-3 relative">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            </div>
                                            <input
                                                type="number"
                                                step="0.01"
                                                placeholder="Working Hours"
                                                className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs font-bold text-slate-700 focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 outline-none transition-all"
                                                value={task.hours}
                                                onChange={(e) => handleTaskInput(idx, 'hours', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {!editingId && (
                                <button
                                    type="button"
                                    onClick={handleAddTaskRow}
                                    className="w-full py-4 text-xs font-black text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-2xl transition-all border-2 border-blue-200 border-dashed uppercase tracking-widest active:scale-[0.98]"
                                >
                                    + Add Row
                                </button>
                            )}

                            <button
                                type="submit"
                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-2xl shadow-[0_10px_30px_-10px_rgba(37,99,235,0.4)] active:scale-95 transition-all uppercase tracking-[0.2em] text-xs"
                            >
                                {editingId ? 'Update Task' : 'Log Productivity'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* List Section */}
                <div className="xl:col-span-8">
                    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-500/5 min-h-[600px] flex flex-col">
                        <div className="flex items-center justify-between mb-10">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                </div>
                                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Activity Log</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Real-time update</span>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex-1 flex flex-col items-center justify-center">
                                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                <p className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Syncing logs...</p>
                            </div>
                        ) : tasks.length > 0 ? (
                            <div className="space-y-4">
                                {tasks.map((task) => (
                                    <div
                                        key={task.id}
                                        className={`group p-6 rounded-[1.75rem] border-2 transition-all duration-300 relative overflow-hidden ${task.status === 'Completed'
                                            ? 'bg-slate-50/50 border-slate-100 opacity-80'
                                            : 'bg-white border-blue-50 hover:border-blue-300 shadow-sm hover:shadow-xl hover:shadow-blue-500/10'
                                            }`}
                                    >
                                        <div className="relative z-10 flex items-start gap-5">
                                            <button
                                                onClick={() => toggleStatus(task.id, task.status)}
                                                className={`mt-1 flex-shrink-0 w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${task.status === 'Completed'
                                                    ? 'bg-emerald-500 border-emerald-500 text-white rotate-0'
                                                    : 'border-slate-200 text-transparent hover:border-blue-500 hover:rotate-12 bg-white'
                                                    }`}
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                            </button>

                                            <div className="flex-1">
                                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                                    <div>
                                                        <h3 className={`text-lg font-bold text-slate-800 transition-all ${task.status === 'Completed' ? 'line-through text-slate-400' : ''}`}>
                                                            {task.title}
                                                        </h3>
                                                        {task.description && (
                                                            <p className="text-sm text-slate-500 mt-1 font-medium leading-relaxed max-w-2xl">{task.description}</p>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100 opacity-0 group-hover:opacity-100 transition-all">
                                                        <button
                                                            onClick={() => editTask(task)}
                                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all shadow-none hover:shadow-sm"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                        </button>
                                                        <div className="w-px h-4 bg-slate-200"></div>
                                                        <button
                                                            onClick={() => deleteTask(task.id)}
                                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-lg transition-all shadow-none hover:shadow-sm"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="mt-5 flex flex-wrap items-center gap-6">
                                                    <span className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] px-3 py-1.5 rounded-full ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full ${task.status === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500 animate-pulse'}`}></div>
                                                        {task.status}
                                                    </span>
                                                    {task.hours && (
                                                        <div className="flex items-center gap-2 text-slate-400 font-bold text-xs bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/50">
                                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                            {task.hours} Hours Logged
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-2 text-slate-300 font-bold text-[10px] uppercase tracking-wider ml-auto">
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                        {task.date}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-300 opacity-50">
                                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100">
                                    <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                </div>
                                <p className="font-bold uppercase tracking-widest text-xs">Awaiting productivity logs...</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddTasks;