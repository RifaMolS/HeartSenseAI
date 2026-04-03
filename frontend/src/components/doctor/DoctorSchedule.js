import React, { useState, useEffect } from 'react';

function DoctorSchedule() {
    const [availability, setAvailability] = useState([]);
    const [newSlot, setNewSlot] = useState({ date: '', startTime: '', endTime: '' });
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

    // Get today's date in YYYY-MM-DD format for min attribute
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        fetchAvailability();
    }, []);

    const fetchAvailability = async () => {
        try {
            const response = await fetch(`http://127.0.0.1:5000/heart/doctor/getAvailability/${user.id}`);
            const data = await response.json();
            setAvailability(data);
        } catch (error) {
            console.error("Error fetching availability:", error);
        }
    };

    const handleAddSlot = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:5000/heart/doctor/setAvailability', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    loginId: user.id,
                    date: newSlot.date,
                    startTime: newSlot.startTime,
                    endTime: newSlot.endTime
                })
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                setNewSlot({ date: '', startTime: '', endTime: '' });
                fetchAvailability();
            } else {
                alert("Failed to add slot");
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSlot = async (slotId) => {
        if (!window.confirm("Are you sure? If this slot is booked, the appointment will be cancelled and the patient notified.")) return;

        try {
            const response = await fetch('http://127.0.0.1:5000/heart/doctor/deleteAvailability', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    loginId: user.id,
                    slotId: slotId
                })
            });
            if (response.ok) {
                alert("Slot removed");
                fetchAvailability();
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Manage Schedule</h2>

            {/* Add Slot Form */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold mb-4">Add Available Shift</h3>
                <form onSubmit={handleAddSlot} className="flex gap-4 items-end flex-wrap">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                        <input
                            type="date"
                            min={today}
                            value={newSlot.date}
                            onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                            required
                            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                        <input
                            type="time"
                            value={newSlot.startTime}
                            onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                            required
                            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
                        <input
                            type="time"
                            value={newSlot.endTime}
                            onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                            required
                            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-500"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-rose-600 text-white rounded-lg font-medium hover:bg-rose-700 disabled:bg-slate-300"
                    >
                        {loading ? 'Adding...' : 'Add Availability'}
                    </button>
                </form>
                <p className="text-xs text-slate-500 mt-2">* This will automatically generate 30-minute slots between Start and End time.</p>
            </div>
            {/* List of Slots (table remains same below) logic handled by next view if needed, or implicit since we replace top block */}

            {/* List of Slots */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Time</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {availability.map((slot) => (
                            <tr key={slot._id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-medium">{slot.date}</td>
                                <td className="px-6 py-4">{slot.time}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${slot.isBooked ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                        {slot.isBooked ? 'Booked' : 'Available'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => handleDeleteSlot(slot._id)}
                                        className="text-rose-500 hover:text-rose-700 font-medium text-sm"
                                    >
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {availability.length === 0 && (
                            <tr>
                                <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                                    No slots available. Add one above.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DoctorSchedule;
