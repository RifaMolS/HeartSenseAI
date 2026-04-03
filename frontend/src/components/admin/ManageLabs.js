import React, { useState, useEffect } from 'react';

function ManageLabs() {
    const [labs, setLabs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLabs();
    }, []);

    const fetchLabs = async () => {
        try {
            const response = await fetch('http://localhost:5000/heart/admin/getAllLabs');
            const data = await response.json();
            setLabs(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching labs:", error);
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            const response = await fetch('http://localhost:5000/heart/admin/updateLabStatus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            });
            if (response.ok) {
                alert(`Lab status updated to ${newStatus}`);
                fetchLabs();
            }
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading Labs...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Manage Labs</h2>
                <div className="bg-emerald-100 px-4 py-2 rounded-lg text-emerald-700 font-bold text-sm">
                    {labs.length} Registered Labs
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs font-black uppercase tracking-widest border-b border-slate-100">
                            <th className="px-6 py-4">Lab Name</th>
                            <th className="px-6 py-4">License No</th>
                            <th className="px-6 py-4">Phone</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {labs.map((lab) => (
                            <tr key={lab._id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4 font-bold text-slate-800">{lab.labname}</td>
                                <td className="px-6 py-4 text-slate-600 font-medium">{lab.licenseno}</td>
                                <td className="px-6 py-4 text-slate-500">{lab.phone}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${lab.status === 'Approved' ? 'bg-emerald-100 text-emerald-600' :
                                        lab.status === 'Rejected' ? 'bg-rose-100 text-rose-600' :
                                            'bg-amber-100 text-amber-600'
                                        }`}>
                                        {lab.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        {lab.status !== 'Approved' && (
                                            <button
                                                onClick={() => handleStatusUpdate(lab._id, 'Approved')}
                                                className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-[10px] font-bold hover:bg-emerald-600 shadow-sm"
                                            >
                                                Approve
                                            </button>
                                        )}
                                        {lab.status !== 'Rejected' && (
                                            <button
                                                onClick={() => handleStatusUpdate(lab._id, 'Rejected')}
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

export default ManageLabs;
