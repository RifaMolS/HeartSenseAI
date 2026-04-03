import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const response = await fetch(`http://localhost:5000/heart/doctorAppointments/${user.id}`);
                const data = await response.json();

                // Sort by date and time
                const sorted = data.sort((a, b) => {
                    if (a.date === b.date) return a.time.localeCompare(b.time);
                    return a.date.localeCompare(b.date);
                });

                setAppointments(sorted);
            } catch (error) {
                console.error("Error fetching appointments:", error);
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchAppointments();
    }, [user]);

    const handleStatusUpdate = async (id, status) => {
        if (!window.confirm(`Are you sure you want to ${status.toLowerCase()} this appointment?`)) return;

        try {
            const response = await fetch('http://localhost:5000/heart/updateAppointmentStatus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ appointmentId: id, status })
            });

            if (response.ok) {
                // Update local state to reflect change immediately
                setAppointments(prev => prev.map(app =>
                    app._id === id ? { ...app, status } : app
                ));
            } else {
                alert("Failed to update status");
            }
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Appointments</h2>
                    <p className="text-slate-500 mt-2">View and manage your consultation schedule.</p>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10">Loading appointments...</div>
            ) : appointments.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
                    <p className="text-slate-500">No Appointments found.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Patient</th>
                                <th className="px-6 py-4">Date & Time</th>
                                <th className="px-6 py-4">Reason</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {appointments.map((app) => (
                                <tr key={app._id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-sm">
                                                {app.patientName ? app.patientName.charAt(0) : 'P'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{app.patientName}</p>
                                                <p className="text-xs text-slate-400">ID: #{app.patient_id.slice(-4)}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-semibold text-slate-700">{app.date}</div>
                                        <div className="text-xs text-slate-500">{app.time}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-block bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-semibold">
                                            {app.reason || 'Routine Checkup'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide ${app.status === 'Cancelled' || app.status === 'Rejected' ? 'bg-red-50 text-red-600 border border-red-100' :
                                            app.status === 'Completed' ? 'bg-green-50 text-green-600 border border-green-100' :
                                                app.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                                                    'bg-blue-50 text-blue-600 border border-blue-100'
                                            }`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {app.status === 'Pending' && (
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleStatusUpdate(app._id, 'Approved')}
                                                    className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors"
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    onClick={() => handleStatusUpdate(app._id, 'Rejected')}
                                                    className="bg-red-100 text-red-600 px-3 py-1 rounded-lg text-xs font-bold hover:bg-red-200 transition-colors"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        )}
                                        {app.status === 'Approved' && (
                                            <Link to={`/doctor/consultation/${app._id}`} className="text-rose-600 font-bold text-xs hover:underline flex items-center justify-end gap-1">
                                                <span className="material-icons text-sm">monitor_heart</span> Start Consult
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default DoctorAppointments;
