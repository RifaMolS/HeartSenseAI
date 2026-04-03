import React from 'react';

function AdminHome() {
    return (
        <div className="p-2 space-y-10 tracking-tight animate-fade-in">
            {/* Dashboard Header Section from Reference */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Dashboard <span className="text-rose-500">.</span></h2>
                    </div>
                    <p className="text-sm text-slate-400 font-bold mt-2 max-w-xl leading-relaxed">
                        <span className="text-rose-500 mr-2 text-[10px]">●</span>
                        Comprehensive Cardiac Intelligence & System Oversight
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button className="h-10 px-6 bg-white text-slate-900 text-xs font-black rounded-xl border-2 border-slate-100 shadow-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-3 active:scale-95 group">
                        <span className="material-icons text-slate-400 group-hover:text-rose-500 transition-colors text-lg">download</span>
                        Export Manifest
                    </button>
                </div>
            </div>

            {/* High Impact Stats - Enriched for HeartSense */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Licensed Practitioners', value: '24', icon: 'medical_services', color: 'text-rose-500', bg: 'bg-gradient-to-br from-rose-50 to-white' },
                    { label: 'Patient Network', value: '1,284', icon: 'groups', color: 'text-rose-500', bg: 'bg-gradient-to-br from-rose-50 to-white' },
                    { label: 'Clinical Facilities', value: '12', icon: 'biotech', color: 'text-teal-500', bg: 'bg-gradient-to-br from-teal-50 to-white' },
                    { label: 'System Reports', value: '156', icon: 'analytics', color: 'text-amber-500', bg: 'bg-gradient-to-br from-amber-50 to-white' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-200/80 shadow-2xl shadow-slate-200/10 hover:shadow-rose-500/10 transition-all duration-500 group relative overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                            <div className={`${stat.bg} ${stat.color} h - 12 w - 12 rounded - 2xl flex items - center justify - center shadow - inner group - hover: scale - 110 transition - transform duration - 500 border border - white / 50`}>
                                <span className="material-icons text-2xl">{stat.icon}</span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">Live Node</span>
                            </div>
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tighter group-hover:text-rose-600 transition-colors">{stat.value}</h3>
                            <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest leading-tight">{stat.label}</p>
                        </div>
                        {/* Interactive glow effect */}
                        <div className={`absolute - right - 8 - bottom - 8 h - 32 w - 32 ${stat.bg} rounded - full opacity - 0 group - hover: opacity - 30 blur - 3xl transition - opacity duration - 700`}></div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Operations Management - Broad Card Layout */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[2.5rem] border border-slate-200/80 shadow-2xl shadow-slate-200/10 overflow-hidden">
                        <div className="px-10 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/20">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight">Credential Verification</h3>
                                <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest leading-none">License validation queue</p>
                            </div>
                            <button className="h-10 px-5 bg-slate-900 text-white text-[10px] font-black rounded-xl hover:bg-slate-800 transition-all shadow-lg active:scale-95 uppercase tracking-widest">
                                View Full Queue
                            </button>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {[
                                { name: 'Dr. Sarah Wilson', type: 'Cardiologist', date: '2h ago', status: 'Identity Check', priority: 'High' },
                                { name: 'City Central Labs', type: 'Laboratory', date: '5h ago', status: 'License Auth', priority: 'Medium' },
                                { name: 'Dr. James Miller', type: 'Radiologist', date: '1d ago', status: 'Vetting Phase', priority: 'Low' }
                            ].map((item, idx) => (
                                <div key={idx} className="px-10 py-6 flex items-center justify-between hover:bg-slate-50/80 transition-all group cursor-pointer">
                                    <div className="flex items-center gap-5">
                                        <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center text-slate-900 font-black text-lg border border-slate-100 shadow-sm group-hover:scale-105 group-hover:rotate-3 transition-all duration-300">
                                            {item.name.charAt(4)}
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-900 text-base tracking-tight">{item.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] text-rose-500 font-black uppercase tracking-widest">{item.type}</span>
                                                <span className="h-1 w-1 bg-slate-200 rounded-full"></span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.date}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Status</p>
                                            <p className="text-[11px] font-black text-slate-900 tracking-tight uppercase">{item.status}</p>
                                        </div>
                                        <span className={`px - 4 py - 1.5 text - [9px] font - black rounded - lg uppercase tracking - widest border transition - all ${item.priority === 'High' ? 'bg-rose-50 text-rose-500 border-rose-100' :
                                                item.priority === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                    'bg-slate-50 text-slate-500 border-slate-100'
                                            } `}>
                                            {item.priority}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* AI Node Status - Premium Center */}
                <div className="space-y-6">
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-3xl shadow-slate-900/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-rose-500/10 to-rose-600/10"></div>

                        <div className="relative z-10 space-y-8">
                            <div className="flex items-center justify-between">
                                <div className="h-12 w-12 bg-rose-500/20 rounded-2xl flex items-center justify-center text-white">
                                    <span className="material-icons text-xl">psychology</span>
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">AI Status</p>
                                    <p className="text-[10px] font-black text-emerald-400 mt-0.5 uppercase tracking-widest flex items-center justify-end gap-1.5">
                                        <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                                        Active
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                                        <span className="text-slate-400">Precision</span>
                                        <span className="text-rose-400">98.2 %</span>
                                    </div>
                                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-rose-500 w-[98%] rounded-full shadow-[0_0_15px_rgba(14,165,233,0.3)]"></div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                                        <span className="text-slate-400">Latency</span>
                                        <span className="text-emerald-400">Optimal</span>
                                    </div>
                                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 w-[42%] rounded-full shadow-[0_0_15px_rgba(16,185,129,0.3)]"></div>
                                    </div>
                                </div>
                            </div>

                            <button className="w-full h-12 bg-white text-slate-900 text-[10px] font-black rounded-xl hover:bg-rose-500 hover:text-white transition-all uppercase tracking-widest active:scale-95">
                                Optimize Clusters
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom High-Impact CTA Card - Inspired by HomeHub */}
            <div className="bg-rose-500 p-1 rounded-[2.5rem] shadow-2xl shadow-rose-500/10 group overflow-hidden relative">
                <div className="bg-gradient-to-r from-rose-600/90 to-rose-600/90 absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>

                <div className="bg-white/5 backdrop-blur-3xl rounded-[2.45rem] p-10 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 border border-white/20">
                    <div className="text-center md:text-left">
                        <h3 className="text-2xl lg:text-3xl font-black text-white tracking-tighter leading-tight">
                            Elevate System Intelligence <br />
                            <span className="text-rose-100 opacity-80 decoration-rose-200/30 underline underline-offset-4">Manage neural protocols seamlessly.</span>
                        </h3>
                        <p className="text-rose-100/60 font-bold mt-6 text-lg max-w-2xl leading-relaxed">
                            Oversee the entire neural network and specialist interactions through our next-gen cardiac monitoring infrastructure.
                        </p>
                    </div>
                    <button className="h-14 px-8 bg-white text-rose-600 text-sm font-black rounded-2xl hover:bg-rose-50 hover:shadow-2xl hover:shadow-white/20 transition-all active:scale-95 shadow-xl shrink-0 uppercase tracking-widest">
                        Configure
                    </button>
                </div>

                {/* Decorative background elements from Reference Dashboard */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-1000"></div>
            </div>
        </div>
    );
}

export default AdminHome;
