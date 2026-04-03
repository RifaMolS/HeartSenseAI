import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import NotificationBell from '../common/NotificationBell';

function LabDashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (!token || !storedUser) {
            navigate('/login');
            return;
        }

        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role !== 'lab') {
            alert("Unauthorized access");
            navigate('/login');
        } else {
            setUser(parsedUser);
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/';
    };

    if (!user) return null;

    return (
        <div className="flex h-screen bg-slate-50 tracking-tight">
            {/* Sidebar */}
            <aside className="w-80 bg-white border-r border-slate-200 hidden lg:flex flex-col flex-shrink-0 relative overflow-hidden shadow-2xl shadow-slate-200/50">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-rose-600"></div>
                
                <div className="p-8">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-600/20">
                            <span className="material-icons text-2xl">biotech</span>
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 leading-none tracking-tight">HeartSense</h2>
                            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1 inline-block italic">Laboratory Unit</span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-6 space-y-2 py-4">
                    {[
                        { to: '/lab', label: 'Unit Overview', icon: 'grid_view' },
                        { to: '/lab/tasks', label: 'Pending Tests', icon: 'pending_actions' },
                        { to: '/lab/completed', label: 'Verified Results', icon: 'task_alt' },
                        { to: '/lab/inventory', label: 'Resource Hub', icon: 'inventory_2' },
                    ].map((item) => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 group ${location.pathname === item.to ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/10' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-bold'}`}
                        >
                            <span className="material-icons opacity-70 group-hover:scale-110 transition-transform">{item.icon}</span>
                            <span className="font-bold text-sm tracking-wide">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-8 mt-auto">
                    <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 flex flex-col gap-4 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center font-black text-slate-900 shadow-sm border border-slate-100 uppercase">
                                {user.labname ? user.labname.charAt(0) : 'L'}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-xs font-black text-slate-900 truncate uppercase tracking-tight">{user.labname || 'Laboratory'}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="h-2 w-2 bg-emerald-500 rounded-full"></span>
                                    <p className="text-[9px] text-slate-400 font-black tracking-widest uppercase leading-none">Diagnostic Node</p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="w-full h-12 bg-rose-600 text-white rounded-xl hover:bg-slate-900 transition-all duration-300 font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 shadow-lg shadow-rose-200"
                        >
                            <span className="material-icons text-sm">logout</span> Exit Node
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/50">
                <header className="h-20 bg-white/80 backdrop-blur-md px-10 border-b border-slate-200 sticky top-0 z-40 flex justify-between items-center flex-shrink-0 animate-fade-in">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Diagnostic Controller</h1>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1 ml-0.5">Role: Technical Specialist • Unit: 04</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <button 
                            onClick={handleLogout}
                            className="text-[10px] font-black text-slate-400 hover:text-rose-500 uppercase tracking-widest transition-colors flex items-center gap-2"
                        >
                            <span className="material-icons text-sm">power_settings_new</span>
                            Sign Out
                        </button>
                        <div className="h-8 w-px bg-slate-200"></div>
                        {user && <NotificationBell userType="lab" userId={user.id} />}
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-10 animate-fade-in delay-100">
                    <div className="max-w-7xl mx-auto min-h-screen">
                        <div className="glass p-10 rounded-[2.5rem] border border-white shadow-xl bg-white/50">
                            <Outlet />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default LabDashboard;
