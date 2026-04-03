import React, { useState, useEffect } from 'react';

function DoctorPrescriptions() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`http://localhost:5000/heart/doctor/prescriptions/${user.id}`);
                const data = await response.json();
                setPrescriptions(data.reverse()); // Show newest first
            } catch (error) {
                console.error("Error fetching prescriptions:", error);
            }
        };
        fetchData();
    }, [user]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Prescriptions</h2>
                    <p className="text-slate-500 mt-2">View history of issued digital prescriptions.</p>
                </div>
            </div>

            <div className="grid gap-4">
                {prescriptions.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">No prescriptions issued yet.</div>
                ) : (
                    prescriptions.map((p) => (
                        <div key={p._id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-all">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-lg font-black text-slate-900">{p.patientName}</h3>
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">{p.date}</p>
                                </div>
                                <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-4 py-1.5 rounded-lg text-[10px] uppercase tracking-widest font-black">Issued</span>
                            </div>
                            <div className="space-y-3 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Medication Protocol</h4>
                                {p.medicines.map((m, i) => (
                                    <div key={i} className="flex items-center gap-4 text-sm text-slate-700 bg-white p-4 rounded-xl shadow-sm border border-slate-50">
                                        <div className="h-8 w-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-500">
                                            <span className="material-icons text-sm">medication</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-black text-slate-900 uppercase tracking-tight">{m.name}</p>
                                            <div className="flex gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">
                                                <span>{m.dosage}</span>
                                                <span>•</span>
                                                <span>{m.frequency}</span>
                                                <span>•</span>
                                                <span>{m.duration}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {p.instructions && (
                                <div className="mt-6 p-5 bg-amber-50 rounded-2xl text-xs font-bold text-amber-800 flex items-start gap-4 border border-amber-100">
                                    <span className="material-icons text-amber-500">info</span>
                                    <p className="leading-relaxed">{p.instructions}</p>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default DoctorPrescriptions;
