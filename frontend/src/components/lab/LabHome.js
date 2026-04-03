import React, { useState, useEffect, useCallback } from 'react';
import { AreaChart, Area, XAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function LabHome() {
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [stats, setStats] = useState({ pending: 0, completed: 0, efficiency: '94%' });

    // Mock data for lab throughput
    const data = [
        { name: 'Mon', tests: 45 },
        { name: 'Tue', tests: 52 },
        { name: 'Wed', tests: 48 },
        { name: 'Thu', tests: 61 },
        { name: 'Fri', tests: 55 },
        { name: 'Sat', tests: 40 },
        { name: 'Sun', tests: 38 },
    ];

    const fetchStats = useCallback(async () => {
        try {
            const res = await fetch(`http://localhost:5000/heart/lab/tasks/${user.id}`);
            const tasks = await res.json();
            setStats({
                pending: tasks.filter(t => t.status === 'Pending').length,
                completed: tasks.filter(t => t.status === 'Completed').length,
                efficiency: '96.2%'
            });
        } catch (error) { console.error(error); }
    }, [user.id]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return (
        <div className="space-y-10 animate-fade-in">
            {/* Top Stat Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'LAB REVENUE', value: '$4,250', unit: 'USD', status: '+12%', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'PENDING ANALYSIS', value: stats.pending, unit: 'SAMPLES', status: 'ACTIVE', color: 'text-amber-500', bg: 'bg-amber-50' },
                    { label: 'COMPLETED LOGS', value: stats.completed, unit: 'REPORTS', status: 'VERIFIED', color: 'text-rose-500', bg: 'bg-rose-50' },
                    { label: 'THROUGHPUT', value: stats.efficiency, unit: 'STABLE', status: 'OPTIMAL', color: 'text-rose-500', bg: 'bg-rose-50' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/40 border border-slate-100/50 hover:scale-105 transition-all duration-500">
                        <p className="text-[10px] font-black tracking-[0.2em] text-slate-600 uppercase leading-none mb-5">{stat.label}</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className={`text-4xl font-black tracking-tighter ${stat.color}`}>{stat.value}</h3>
                            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">{stat.unit}</span>
                        </div>
                        <div className={`mt-6 inline-flex items-center gap-2 px-3 py-1.5 ${stat.bg} ${stat.color} rounded-lg text-[9px] font-black uppercase tracking-widest`}>
                            <span className="h-1.5 w-1.5 bg-current rounded-full animate-pulse"></span>
                            {stat.status}
                        </div>
                    </div>
                ))}
            </div>

            {/* Middle Section: Trends & Equipment */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Volume Chart */}
                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                                <span className="h-1.5 w-8 bg-emerald-500 rounded-full"></span>
                                ANALYSIS THROUGHPUT
                            </h2>
                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-2 ml-11 leading-none">Diagnostic Volume Index (7 Days)</p>
                        </div>
                        <div className="flex gap-2">
                            <span className="h-2 w-2 bg-emerald-500 rounded-full"></span>
                            <span className="h-2 w-2 bg-slate-200 rounded-full"></span>
                        </div>
                    </div>

                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorTests" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                                <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 10px 15px -10px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: '800' }} />
                                <Area type="monotone" dataKey="tests" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorTests)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Laboratory Health Node */}
                <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-3xl shadow-slate-900/40 relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-10">
                            <div className="h-12 w-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                                <span className="material-icons text-emerald-400">precision_manufacturing</span>
                            </div>
                            <div>
                                <h3 className="text-sm font-black tracking-tight leading-none uppercase italic">SYNC STATUS</h3>
                                <p className="text-[10px] text-emerald-500 font-bold tracking-[0.2em] mt-2">MACHINE-24 ACTIVE</p>
                            </div>
                        </div>

                        <div className="space-y-12">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 block">Supply Chain Integrity</p>
                                <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full w-[82%] bg-gradient-to-r from-emerald-400 to-rose-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.4)]"></div>
                                </div>
                                <div className="flex justify-between mt-4">
                                    <span className="text-[10px] font-black text-emerald-400">82% CAPACITY</span>
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">REPLENISH IN 4D</span>
                                </div>
                            </div>

                            <p className="text-sm font-bold text-slate-300 leading-relaxed italic opacity-90 border-l-2 border-emerald-500/30 pl-6 py-2">
                                "The biological resonance of current samples indicates a standard deviation well within clinical parameters. Optimal throughput maintained."
                            </p>
                        </div>
                    </div>

                    <div className="mt-12 relative z-10">
                        <button className="w-full h-14 bg-emerald-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:bg-white hover:text-slate-900 transition-all active:scale-95">
                            CALIBRATION LOG
                        </button>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { label: 'Incoming Streams', sub: 'Monitor test requests', icon: 'sensors', to: '/lab/tasks' },
                    { label: 'Completed Nodes', sub: 'Clinical report archive', icon: 'inventory', to: '/lab/completed' },
                    { label: 'Resource Hub', sub: 'Bio-chemical inventory', icon: 'layers', to: '/lab/inventory' }
                ].map((action, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 flex items-center gap-6 shadow-xl shadow-slate-200/20 hover:border-emerald-500 transition-colors group cursor-pointer">
                        <div className="h-14 w-14 bg-slate-50 group-hover:bg-emerald-500 rounded-2xl flex items-center justify-center text-slate-600 group-hover:text-white transition-all duration-300">
                            <span className="material-icons">{action.icon}</span>
                        </div>
                        <div>
                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{action.label}</h4>
                            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">{action.sub}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default LabHome;
