import React, { useEffect, useState } from 'react';

function DoctorHome() {
    const [appointments, setAppointments] = useState([]);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const response = await fetch(`http://localhost:5000/heart/doctorAppointments/${user.id}`);
                const data = await response.json();

                // Sort by date and time (simplistic sort)
                const sorted = data.sort((a, b) => {
                    if (a.date === b.date) return a.time.localeCompare(b.time);
                    return a.date.localeCompare(b.date);
                });

                setAppointments(sorted);
            } catch (error) {
                console.error("Error fetching appointments:", error);
            }
        };
        if (user) fetchAppointments();
    }, [user]);

    return (
        <div className="space-y-10 animate-in slide-in-from-bottom-5 duration-700">
            {/* Greeting Card */}
            <div className="bg-gradient-to-r from-blue-600 to-rose-700 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl shadow-rose-100">
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="space-y-4 text-center md:text-left">
                        <h2 className="text-3xl font-bold">Today's Schedule</h2>
                        <p className="text-blue-100 max-w-md">You have {appointments.length} appointments scheduled. Check the queue below.</p>

                    </div>

                </div>
                {/* Abstract Background Design */}
                <div className="absolute top-[-30%] right-[-10%] h-80 w-80 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-[-20%] left-[20%] h-40 w-40 bg-rose-400/20 rounded-full blur-2xl"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Appointment List */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-slate-900">Patient Queue</h3>
                    </div>

                    <div className="space-y-4">
                        {appointments.length === 0 ? (
                            <div className="p-8 text-center text-slate-500 bg-white rounded-2xl">
                                No appointments found.
                            </div>
                        ) : (
                            appointments.map((app, idx) => (
                                <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className={`h-14 w-14 rounded-2xl flex items-center justify-center font-bold text-xl bg-rose-50 text-rose-600`}>
                                            {app.patientName ? app.patientName.charAt(0) : 'P'}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 text-lg group-hover:text-rose-600 transition-colors">{app.patientName}</p>
                                            <div className="flex gap-3 text-sm text-slate-500 mt-1">
                                                <span className="flex items-center gap-1"><span className="material-icons text-xs">event</span> {app.date}</span>
                                                <span className="flex items-center gap-1"><span className="material-icons text-xs">healing</span> {app.reason || 'Checkup'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right flex flex-col items-end gap-2">
                                        <span className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-600">{app.time}</span>
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${app.status === 'Cancelled' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                                            {app.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}

                    </div>
                </div>

                {/* Patient Stats Sidebar (Static for now, can be dynamic later) */}
                <div className="space-y-8">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                        <h3 className="text-lg font-bold text-slate-900 border-b pb-4">Activity Insights</h3>
                        <div className="space-y-6">
                            {[
                                { label: 'Successful Diagnoses', val: 84, color: 'bg-emerald-500' },
                                { label: 'Patient Satisfaction', val: 96, color: 'bg-rose-500' },
                                { label: 'AI Review Progress', val: 32, color: 'bg-amber-400' }
                            ].map((item, idx) => (
                                <div key={idx}>
                                    <div className="flex justify-between text-sm mb-2 font-bold text-slate-700">
                                        <span>{item.label}</span>
                                        <span className="text-rose-600">{item.val}%</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.val}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DoctorHome;
