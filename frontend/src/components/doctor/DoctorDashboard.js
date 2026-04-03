import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import NotificationBell from '../common/NotificationBell';

function DoctorDashboard() {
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
        if (parsedUser.role !== 'doctor') {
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
            <aside className="w-72 bg-white border-r border-slate-200 hidden lg:flex flex-col flex-shrink-0">
                <div className="p-8">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl text-rose-600 transition-transform"><span className="material-icons text-4xl">favorite</span></span>
                        <span className="text-2xl font-black tracking-tight text-slate-900 leading-none">Heart<span className="text-rose-600">Sense</span></span>
                    </div>
                </div>

                <nav className="flex-1 px-6 space-y-2 py-4">
                    {[
                        { to: '/doctor', label: 'Clinical Overview' },
                        { to: '/doctor/appointments', label: 'Appointments' },
                        { to: '/doctor/patients', label: 'Patient Registry' },
                        { to: '/doctor/schedule', label: 'Manage Schedule' },
                        { to: '/doctor/prescriptions', label: 'E-Prescriptions' },
                        { to: '/doctor/lab-tests', label: 'Diagnostic Data' },
                        { to: '/doctor/profile', label: 'Specialist Profile' },
                    ].map(item => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${location.pathname === item.to ? 'bg-rose-500 text-white shadow-xl shadow-rose-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 font-bold text-sm'}`}
                        >
                            <span className="text-sm font-semibold">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-6 border-t border-slate-100 mt-auto">
                    <button
                        onClick={handleLogout}
                        className="w-full h-14 bg-rose-600 text-white rounded-2xl transition-all duration-300 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-900 shadow-lg shadow-rose-200"
                    >
                        <span className="material-icons text-base">logout</span> Sign Out Portal
                    </button>

                    <div className="mt-4 p-4 bg-slate-900 rounded-2xl text-white">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-rose-500/20 rounded-lg flex items-center justify-center font-bold text-rose-400">
                                {user.name ? user.name.charAt(0).toUpperCase() : 'D'}
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-sm font-extrabold truncate uppercase">Dr. {user.name.replace(/^Dr\.?\s*/i, '')}</p>
                                <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Specialist</p>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/50">
                <header className="h-20 bg-white/80 backdrop-blur-md px-10 border-b border-slate-200 sticky top-0 z-40 flex justify-between items-center flex-shrink-0 animate-fade-in">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Physician Hub</h1>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1 ml-0.5">Status: Active & Secure</p>
                    </div>
                    <div className="flex items-center gap-6">
                        <button 
                            onClick={handleLogout}
                            className="text-xs font-black text-slate-400 hover:text-rose-500 uppercase tracking-widest transition-colors flex items-center gap-2"
                        >
                            <span className="material-icons text-sm">power_settings_new</span>
                            Sign Out
                        </button>
                        <div className="h-8 w-px bg-slate-200"></div>
                        {user && <NotificationBell userType="doctor" userId={user.id} />}
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-10 animate-fade-in delay-100">
                    <div className="max-w-7xl mx-auto min-h-screen">
                        <div className="glass p-10 rounded-[2.5rem] border border-white shadow-xl">
                            <Outlet />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default DoctorDashboard;
