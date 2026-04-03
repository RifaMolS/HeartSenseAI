import React, { useEffect, useState } from 'react';

function AppointmentBook() {
    const [doctors, setDoctors] = useState([]);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [groupedSlots, setGroupedSlots] = useState({});
    const [formData, setFormData] = useState({
        doctor_id: '',
        date: '',
        time: '',
        reason: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await fetch('http://localhost:5000/heart/getDoctors');
                const data = await response.json();
                setDoctors(data);
            } catch (error) {
                console.error("Error fetching doctors:", error);
            }
        };
        fetchDoctors();
    }, []);

    const fetchSlots = async (doctorId) => {
        try {
            const response = await fetch(`http://localhost:5000/heart/doctor/getSlots/${doctorId}`);
            const data = await response.json();

            // Group slots by date
            const grouped = data.reduce((acc, slot) => {
                const date = slot.date;
                if (!acc[date]) acc[date] = [];
                acc[date].push(slot);
                return acc;
            }, {});

            setAvailableSlots(data);
            setGroupedSlots(grouped);
        } catch (error) {
            console.error("Error fetching slots:", error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (e.target.name === 'doctor_id') {
            setAvailableSlots([]);
            setGroupedSlots({});
            setFormData(prev => ({ ...prev, doctor_id: e.target.value, date: '', time: '' }));
            if (e.target.value) {
                fetchSlots(e.target.value);
            }
        }
    };

    const handleSlotSelect = (slot) => {
        setFormData({ ...formData, date: slot.date, time: slot.time });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            setMessage({ type: 'error', text: 'You must be logged in to book an appointment.' });
            setLoading(false);
            return;
        }

        const user = JSON.parse(storedUser);
        const appointmentData = {
            ...formData,
            patient_id: user.id
        };

        try {
            const response = await fetch('http://localhost:5000/heart/bookAppointment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(appointmentData)
            });
            const data = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: data.message });
                setFormData({ doctor_id: '', date: '', time: '', reason: '' });
                setAvailableSlots([]);
                setGroupedSlots({});
            } else {
                setMessage({ type: 'error', text: data.message || 'Something went wrong' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error. Please try again later.' });
        } finally {
            setLoading(false);
        }
    };

    const formatDoctorName = (name) => {
        const cleanName = name.replace(/^(Dr|Doctor|Mr|Mrs|Ms)\.?\s*/i, '');
        return `Dr. ${cleanName}`;
    };

    return (
        <div className="max-w-3xl mx-auto mt-10 mb-20">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-blue-600 px-8 py-6">
                    <h2 className="text-2xl font-bold text-white">Book an Appointment</h2>
                    <p className="text-blue-100 mt-1">Select a doctor and prefered time slot.</p>
                </div>

                <form onSubmit={handleSubmit} className="px-8 py-10 space-y-8">
                    {message.text && (
                        <div className={`p-4 rounded-lg flex items-center ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 block">Select Specialist</label>
                        <div className="relative">
                            <select
                                name="doctor_id"
                                value={formData.doctor_id}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none bg-gray-50"
                            >
                                <option value="">Choose a doctor...</option>
                                {doctors.map((doctor) => (
                                    <option key={doctor._id} value={doctor.login_id}>
                                        {formatDoctorName(doctor.name)} - {doctor.specialization}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Available Slots Section Grouped by Date */}
                    {formData.doctor_id && (
                        <div className="space-y-4 animate-fade-in">
                            <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Available Slots</h3>

                            {Object.keys(groupedSlots).length > 0 ? (
                                <div className="space-y-6">
                                    {Object.entries(groupedSlots).map(([date, slots]) => (
                                        <div key={date}>
                                            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">{date}</h4>
                                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                                                {slots.map((slot, index) => (
                                                    <div
                                                        key={index}
                                                        onClick={() => handleSlotSelect(slot)}
                                                        className={`cursor-pointer px-2 py-2 rounded-lg text-center text-sm font-medium transition-all duration-200 border-2 ${formData.date === slot.date && formData.time === slot.time
                                                            ? 'bg-blue-600 text-white border-blue-600 shadow-lg scale-105'
                                                            : 'bg-white text-gray-700 border-gray-200 hover:border-blue-400 hover:text-blue-600'
                                                            }`}
                                                    >
                                                        {slot.time}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-gray-500 italic p-6 bg-gray-50 rounded-xl text-center border-2 border-dashed border-gray-200">
                                    No available slots found for this doctor.
                                </div>
                            )}
                        </div>
                    )}

                    {/* Selection Summary */}
                    {formData.date && (
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
                            <span className="material-icons text-blue-600">event_available</span>
                            <div>
                                <h4 className="font-bold text-blue-900">Selected Appointment</h4>
                                <p className="text-blue-700 text-sm">
                                    {formData.date} at <span className="font-bold">{formData.time}</span>
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 block">
                            Reason for Appointment <span className="text-rose-400 font-normal text-xs">(Recommended — helps the doctor prepare)</span>
                        </label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                            rows="3"
                            placeholder="e.g. Chest pain, Shortness of breath, Routine checkup, Follow-up visit..."
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-gray-50 resize-none"
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !formData.date}
                        className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transform transition-all ${loading || !formData.date
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                            : 'bg-gradient-to-r from-blue-600 to-rose-600 hover:scale-[1.01] hover:shadow-xl'
                            }`}
                    >
                        {loading ? 'Processing...' : 'Confirm Appointment'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AppointmentBook;
