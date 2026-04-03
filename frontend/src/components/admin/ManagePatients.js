import React, { useState, useEffect } from 'react';

function ManagePatients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const response = await fetch('http://localhost:5000/heart/admin/getAllPatients');
            const data = await response.json();
            setPatients(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching patients:", error);
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Patients...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Manage Patients</h2>
                <div className="bg-blue-100 px-4 py-2 rounded-lg text-blue-700 font-bold text-sm">
                    {patients.length} Registered Patients
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs font-black uppercase tracking-widest border-b border-slate-100">
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Age / Gender</th>
                            <th className="px-6 py-4">Phone</th>
                            <th className="px-6 py-4">Address</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {patients.map((patient) => (
                            <tr key={patient._id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-bold text-slate-800">{patient.name}</td>
                                <td className="px-6 py-4 text-slate-600 font-medium">
                                    {patient.age}Y • <span className="uppercase text-[10px] font-black">{patient.gender}</span>
                                </td>
                                <td className="px-6 py-4 text-slate-500">{patient.phone}</td>
                                <td className="px-6 py-4 text-slate-500 text-sm italic">{patient.address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ManagePatients;
