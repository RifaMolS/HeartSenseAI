import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

function PatientHome() {
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    // Mock data for health trend
    const data = [
        { name: 'Mon', bpm: 72, bp: 120 },
        { name: 'Tue', bpm: 75, bp: 122 },
        { name: 'Wed', bpm: 68, bp: 118 },
        { name: 'Thu', bpm: 82, bp: 125 },
        { name: 'Fri', bpm: 70, bp: 121 },
        { name: 'Sat', bpm: 74, bp: 119 },
        { name: 'Sun', bpm: 71, bp: 120 },
    ];

    return (
        <div className="space-y-12 animate-fade-in">
            {/* Top Row: Core Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'HEART RATE', value: '72', unit: 'BPM', status: 'Optimal', color: 'text-rose-500', bg: 'bg-rose-50' },
                    { label: 'BLOOD PRESSURE', value: '120/80', unit: 'mmHg', status: 'Stable', color: 'text-rose-500', bg: 'bg-rose-50' },
                    { label: 'SPO2 LEVEL', value: '98', unit: '%', status: 'Healthy', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'AI RISK SCORE', value: 'Low', unit: 'Risk', status: 'Verified', color: 'text-rose-500', bg: 'bg-rose-50' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[2rem] shadow-2xl shadow-slate-200/50 border border-slate-100 group hover:scale-105 transition-transform duration-500">
                        <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase leading-none mb-4">{stat.label}</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className={`text-3xl font-black tracking-tight ${stat.color}`}>{stat.value}</h3>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{stat.unit}</span>
                        </div>
                        <div className={`mt-6 inline-flex items-center gap-2 px-3 py-1.5 ${stat.bg} ${stat.color} rounded-lg text-[9px] font-black uppercase tracking-widest`}>
                            <span className="h-1.5 w-1.5 bg-current rounded-full animate-pulse shadow-[0_0_8px_currentColor]"></span>
                            {stat.status}
                        </div>
                    </div>
                ))}
            </div>

            {/* Middle Section: Trends & AI Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Health Trends Chart */}
                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-100 flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                                <span className="h-1.5 w-8 bg-rose-500 rounded-full"></span>
                                HEALTH TRENDS
                            </h2>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 ml-11 leading-none">Cardiovascular Synchrony Log (7 Days)</p>
                        </div>
                        <button className="h-10 px-6 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-rose-500 transition-all shadow-xl active:scale-95">
                            Export Log
                        </button>
                    </div>

                    <div className="h-[300px] w-full mt-auto">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '20px',
                                        border: 'none',
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                        fontSize: '12px',
                                        fontWeight: '800',
                                        padding: '12px 16px'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="bpm"
                                    stroke="#0ea5e9"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorBpm)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* AI Risk Analysis Side Panel */}
                <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-3xl shadow-slate-900/40 relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-[100px] pointer-events-none"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
                                <span className="material-icons text-xl">insights</span>
                            </div>
                            <div>
                                <h3 className="text-sm font-black tracking-tight leading-none uppercase italic">AI SCANNER v4.1</h3>
                                <p className="text-[10px] text-rose-400 font-bold tracking-[0.2em] mt-1">REAL-TIME MONITORING</p>
                            </div>
                        </div>

                        <div className="space-y-10">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 block">Cardiac Vitality Index</p>
                                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full w-[94%] bg-gradient-to-r from-rose-400 to-rose-500 rounded-full shadow-[0_0_12px_rgba(14,165,233,0.6)]"></div>
                                </div>
                                <div className="flex justify-between mt-3">
                                    <span className="text-[10px] font-black text-rose-400">94% OPTIMAL</span>
                                    <span className="text-[10px] font-black text-slate-500 uppercase">SYNCHRONIZED</span>
                                </div>
                            </div>

                            <p className="text-sm font-bold text-slate-300 leading-relaxed italic opacity-80">
                                "The neural synthesis indicates a stable cardiovascular resonance. Continue maintaining current physical nodes for optimal diagnostic consistency."
                            </p>
                        </div>
                    </div>

                    <div className="mt-12 relative z-10">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block ml-1">Assigned Specialist</p>
                        <div className="bg-white/5 border border-white/10 p-5 rounded-3xl flex items-center gap-4 hover:bg-white/10 transition-all cursor-pointer">
                            <div className="h-12 w-12 bg-rose-500 rounded-2xl flex items-center justify-center font-black text-white shadow-xl shadow-rose-500/20">
                                {user?.name?.charAt(0) || 'D'}
                            </div>
                            <div>
                                <p className="text-xs font-black tracking-tight uppercase">Dr. Daniel H.</p>
                                <p className="text-[10px] text-rose-400 font-bold uppercase tracking-tighter">Chief Cardiologist</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions & Scheduled Nodes */}
            <div className="flex flex-col md:flex-row gap-8">
                <Link to="/dashboard/prediction" className="group flex-1 bg-gradient-to-br from-white to-slate-50/50 p-1 flex items-center rounded-[2rem] shadow-xl shadow-slate-200/40 hover:scale-105 transition-transform duration-500 border border-slate-100">
                    <div className="bg-white p-8 rounded-[1.8rem] w-full h-full border border-slate-50 flex items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className="h-16 w-16 bg-rose-50 group-hover:bg-rose-500 rounded-2xl flex items-center justify-center text-rose-500 group-hover:text-white transition-all duration-500 border border-rose-100 group-hover:border-transparent shadow-inner">
                                <span className="material-icons text-3xl">biotech</span>
                            </div>
                            <div>
                                <h4 className="text-lg font-black text-slate-900 tracking-tight leading-none uppercase">Risk Analysis</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Deploy AI Neural Scan</p>
                            </div>
                        </div>
                        <span className="material-icons text-rose-200 group-hover:text-rose-500 transition-colors group-hover:translate-x-1 duration-500">arrow_forward_ios</span>
                    </div>
                </Link>

                <Link to="/dashboard/book-appointment" className="group flex-1 bg-gradient-to-br from-white to-slate-50/50 p-1 flex items-center rounded-[2rem] shadow-xl shadow-slate-200/40 hover:scale-105 transition-transform duration-500 border border-slate-100">
                    <div className="bg-white p-8 rounded-[1.8rem] w-full h-full border border-slate-50 flex items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className="h-16 w-16 bg-rose-50 group-hover:bg-rose-500 rounded-2xl flex items-center justify-center text-rose-500 group-hover:text-white transition-all duration-500 border border-rose-100 group-hover:border-transparent shadow-inner">
                                <span className="material-icons text-3xl">event_available</span>
                            </div>
                            <div>
                                <h4 className="text-lg font-black text-slate-900 tracking-tight leading-none uppercase">Book Session</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Sync with Specialist</p>
                            </div>
                        </div>
                        <span className="material-icons text-rose-200 group-hover:text-rose-500 transition-colors group-hover:translate-x-1 duration-500">arrow_forward_ios</span>
                    </div>
                </Link>
            </div>
        </div>
    );
}

export default PatientHome;
