import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import NotificationBell from '../common/NotificationBell';

function AdminDashboard() {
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
        if (parsedUser.role !== 'admin') {
            alert("Unauthorized access");
            navigate('/login');
        } else {
            setUser(parsedUser);
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    if (!user) return null;

    return (
        <div className="flex h-screen bg-slate-50 tracking-tight">
            {/* Sidebar */}
            <aside className="w-80 bg-white border-r border-slate-200 hidden lg:flex flex-col flex-shrink-0 relative overflow-hidden">
                <div className="p-8 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-rose-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-200 group-hover:scale-110 transition-transform duration-300">
                            <span className="text-2xl">❤️</span>
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 leading-none tracking-tight">HeartSense</h2>
                            <span className="text-[9px] font-black text-rose-600 uppercase tracking-[0.2em] mt-1 inline-block opacity-80">System Intelligence</span>
                        </div>
                    </div>
                </div>

                {/* Unified Profile Section - Light Theme */}
                <div className="px-6 mb-8 relative z-10">
                    <div className="bg-slate-50 rounded-[2.5rem] p-6 border border-slate-100 shadow-sm group hover:bg-slate-100 transition-all duration-300 cursor-pointer">
                        <div className="flex items-center gap-4">
                            <div className="h-14 w-14 bg-white rounded-[1.5rem] flex items-center justify-center font-black text-rose-500 border border-slate-200 text-xl shadow-sm">
                                {user?.email?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-sm font-black text-slate-900 truncate tracking-tight">{user?.email?.split('@')[0] || 'Administrator'}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                    <p className="text-[9px] text-slate-400 font-bold tracking-widest uppercase">System Root</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 overflow-y-auto relative z-10 custom-scrollbar">
                    {[
                        { to: '/admin', label: 'Dashboard Overview', icon: '📊' },
                        { to: '/admin/manage-doctors', label: 'Specialists Unit', icon: '👨‍⚕️' },
                        { to: '/admin/manage-labs', label: 'Laboratory Hub', icon: '🧪' },
                        { to: '/admin/manage-patients', label: 'Patient Network', icon: '👥' },
                        { to: '/admin/reports', label: 'Health Analytics', icon: '📈' }
                    ].map((item) => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={`flex items-center gap-4 px-6 py-4 rounded-[1.5rem] transition-all duration-300 group ${location.pathname === item.to
                                ? 'bg-rose-500 text-white shadow-xl shadow-rose-500/20'
                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
                        >
                            <span className="text-xl opacity-80 group-hover:scale-110 transition-transform">{item.icon}</span>
                            <span className="font-bold text-sm tracking-wide">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-8 mt-auto relative z-10">
                    <button
                        onClick={handleLogout}
                        className="w-full h-14 bg-rose-600 text-white rounded-[1.5rem] flex items-center justify-center gap-3 transition-all duration-300 font-black text-xs uppercase tracking-widest shadow-lg shadow-rose-200 hover:bg-slate-900 active:scale-95"
                    >
                        <span className="material-icons text-base">logout</span> Terminate Session
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#f8fafc]">
                <header className="h-20 bg-white/80 backdrop-blur-xl px-12 border-b border-slate-200 sticky top-0 z-40 flex justify-between items-center transition-all animate-fade-in">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-black text-slate-900 tracking-tighter">Administrator Panel</h1>
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-rose-100 mt-1">v2.0.4</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1 ml-0.5">Real-time Node Oversight • Active Monitoring</p>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Active Status Badge from HomeHub style */}
                        <div className="hidden md:flex items-center gap-3 px-5 py-2.5 bg-rose-50 rounded-2xl border border-rose-100 shadow-sm">
                            <span className="h-2 w-2 bg-rose-500 rounded-full animate-ping"></span>
                            <span className="text-[10px] font-black text-rose-700 uppercase tracking-widest">Active Status</span>
                        </div>

                        <div className="h-12 w-px bg-slate-200 hidden sm:block"></div>

                        <button 
                            onClick={handleLogout}
                            className="text-[10px] font-black text-slate-400 hover:text-rose-500 uppercase tracking-widest transition-colors flex items-center gap-2"
                        >
                            <span className="material-icons text-sm">power_settings_new</span>
                            Log Out
                        </button>
                        <div className="h-8 w-px bg-slate-200"></div>

                        {user && <NotificationBell userType="admin" userId={user.id} />}
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-10 animate-fade-in delay-100">
                    <div className="max-w-7xl mx-auto min-h-screen">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
}

export default AdminDashboard;
