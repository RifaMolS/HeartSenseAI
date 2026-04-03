import React, { useState, useEffect } from 'react';

function ManageDoctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const response = await fetch('http://localhost:5000/heart/admin/getAllDoctors');
            const data = await response.json();
            setDoctors(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching doctors:", error);
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            const response = await fetch('http://localhost:5000/heart/admin/updateDoctorStatus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            });
            if (response.ok) {
                alert(`Doctor status updated to ${newStatus}`);
                fetchDoctors();
            }
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Doctors...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Manage Doctors</h2>
                <div className="bg-rose-100 px-4 py-2 rounded-lg text-rose-700 font-bold text-sm">
                    {doctors.length} Registered Doctors
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs font-black uppercase tracking-widest border-b border-slate-100">
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Specialization</th>
                            <th className="px-6 py-4">Phone</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {doctors.map((doctor) => (
                            <tr key={doctor._id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4 font-bold text-slate-800">{doctor.name}</td>
                                <td className="px-6 py-4 text-slate-600 font-medium">{doctor.specialization}</td>
                                <td className="px-6 py-4 text-slate-500">{doctor.phone}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${doctor.status === 'Approved' ? 'bg-emerald-100 text-emerald-600' :
                                        doctor.status === 'Rejected' ? 'bg-rose-100 text-rose-600' :
                                            'bg-amber-100 text-amber-600'
                                        }`}>
                                        {doctor.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        {doctor.status !== 'Approved' && (
                                            <button
                                                onClick={() => handleStatusUpdate(doctor._id, 'Approved')}
                                                className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-[10px] font-bold hover:bg-emerald-600 shadow-sm"
                                            >
                                                Approve
                                            </button>
                                        )}
                                        {doctor.status !== 'Rejected' && (
                                            <button
                                                onClick={() => handleStatusUpdate(doctor._id, 'Rejected')}
                                                className="bg-rose-500 text-white px-3 py-1 rounded-lg text-[10px] font-bold hover:bg-rose-600 shadow-sm"
                                            >
                                                Reject
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ManageDoctors;
