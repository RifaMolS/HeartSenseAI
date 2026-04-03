import React from 'react';

function SystemReports() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">System Reports</h2>
                <div className="flex gap-2">
                    <button className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg">
                        <span className="material-icons text-sm">download</span> Export PDF
                    </button>
                    <button className="bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-rose-700 transition-all shadow-lg">
                        <span className="material-icons text-sm">print</span> Print
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Accuracy Report */}
                <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="h-24 w-24 bg-emerald-50 rounded-full flex items-center justify-center border-8 border-emerald-500 shadow-xl shadow-emerald-100">
                        <span className="text-2xl font-black text-emerald-600">98%</span>
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-slate-800 italic uppercase tracking-tighter">AI Prediction accuracy</h4>
                        <p className="text-xs font-bold text-slate-400 mt-1 uppercase">Based on last 500 scans</p>
                    </div>
                </div>

                {/* System Load Report */}
                <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="h-24 w-24 bg-blue-50 rounded-full flex items-center justify-center border-8 border-blue-500 shadow-xl shadow-blue-100">
                        <span className="text-2xl font-black text-blue-600">42%</span>
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-slate-800 italic uppercase tracking-tighter">Network load status</h4>
                        <p className="text-xs font-bold text-slate-400 mt-1 uppercase">Optimal server performance</p>
                    </div>
                </div>
            </div>

            <div className="bg-slate-900 rounded-[2rem] p-10 text-white relative overflow-hidden">
                <h3 className="text-xl font-bold relative z-10 mb-6 italic uppercase tracking-widest">Monthly Growth Analysis</h3>
                <div className="grid grid-cols-6 gap-6 items-end h-56 relative z-10">
                    {[30, 45, 60, 40, 80, 100].map((h, i) => (
                        <div key={i} className="h-full flex flex-col justify-end items-center gap-3 w-full">
                            <div
                                className="w-full bg-gradient-to-t from-rose-600 to-rose-400 rounded-t-2xl shadow-lg transition-all duration-1000"
                                style={{ height: `${h}%` }}
                            ></div>
                            <span className="text-[10px] font-black opacity-50 uppercase tracking-widest shrink-0">Month {i + 1}</span>
                        </div>
                    ))}
                </div>
                {/* Decorative */}
                <div className="absolute top-[-20%] right-[-10%] h-80 w-80 bg-white/5 rounded-full blur-3xl"></div>
            </div>
        </div>
    );
}

export default SystemReports;
