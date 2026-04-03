import React, { useState, useEffect } from 'react';

function PatientPrescriptions() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        const fetchPrescriptions = async () => {
            try {
                const response = await fetch(`http://localhost:5000/heart/patient/prescriptions/${user.id}`);
                const data = await response.json();
                setPrescriptions(data.reverse());
            } catch (error) { console.error(error); }
        };
        if (user) fetchPrescriptions();
    }, [user]);

    const formatDoctorName = (name) => {
        const cleanName = name.replace(/^(Dr|Doctor|Mr|Mrs|Ms)\.?\s*/i, '');
        return `Dr. ${cleanName}`;
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-blue-100">
                <h2 className="text-2xl font-bold text-slate-800">My Prescriptions</h2>
                <p className="text-slate-500 mt-2">View digital prescriptions issued by your doctors.</p>
            </div>

            <div className="grid gap-6">
                {prescriptions.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">No prescriptions found.</div>
                ) : (
                    prescriptions.map((p) => (
                        <div key={p._id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all">
                            <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-xl">
                                        <span className="material-icons">receipt_long</span>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-lg">{formatDoctorName(p.doctorName)}</h3>
                                        <p className="text-sm text-slate-500">{p.date}</p>
                                    </div>
                                </div>
                                <button className="text-blue-600 hover:text-blue-700 font-bold text-sm flex items-center gap-1">
                                    <span className="material-icons text-sm">download</span> PDF
                                </button>
                            </div>

                            <div className="space-y-3">
                                {p.medicines.map((m, i) => (
                                    <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl text-sm">
                                        <div>
                                            <span className="font-bold text-slate-800 block">{m.name}</span>
                                            <span className="text-slate-500 text-xs">Dosage: {m.dosage}</span>
                                        </div>
                                        <div className="text-right md:text-left flex items-center gap-3">
                                            <span className="bg-white px-2 py-1 rounded border border-slate-200 text-slate-600 text-xs">{m.frequency}</span>
                                            <span className="text-slate-500 text-xs">For {m.duration}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {p.instructions && (
                                <div className="mt-4 text-sm text-slate-600 bg-blue-50/50 p-4 rounded-xl border border-blue-50">
                                    <span className="font-bold text-blue-700 block mb-1">Doctor's Instructions:</span>
                                    {p.instructions}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default PatientPrescriptions;
