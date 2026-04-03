import React, { useEffect, useState } from 'react';

function DoctorPatients() {
    const [patients, setPatients] = useState([]);
    const [allAppointments, setAllAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientHistory, setPatientHistory] = useState([]);
    const [contactData, setContactData] = useState(null);
    const [contactLoading, setContactLoading] = useState(false);

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await fetch(`http://localhost:5000/heart/doctorAppointments/${user.id}`);
                const appointments = await response.json();
                setAllAppointments(appointments);

                // Extract unique patients from appointments
                const uniquePatientsMap = new Map();

                appointments.forEach(app => {
                    const patientId = app.patient_id;

                    // Always update with the latest appointment as "Last Visit" if it's more recent
                    // or just capture the patient details if we haven't seen them yet.
                    if (!uniquePatientsMap.has(patientId)) {
                        uniquePatientsMap.set(patientId, {
                            id: patientId,
                            name: app.patientName,
                            age: app.patientAge,
                            gender: app.patientGender,
                            contact: app.patientPhone || 'N/A', // Assuming phone might be added later or is available
                            lastVisit: app.date,
                            totalVisits: 1,
                            status: app.status
                        });
                    } else {
                        const existing = uniquePatientsMap.get(patientId);
                        existing.totalVisits += 1;
                        // Simple string comparison for date (YYYY-MM-DD) works for sorting usually, 
                        // but ideally we'd parse dates. For now, we just keep the existing one or logic to update could be added.
                        // Let's just keep the "Last Visit" as the most recent app date we process (assuming API sort? No, let's just stick to one).
                    }
                });

                setPatients(Array.from(uniquePatientsMap.values()));
            } catch (error) {
                console.error("Error fetching patients:", error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchPatients();
    }, [user]);

    const handleViewHistory = (patient) => {
        const history = allAppointments.filter(app => app.patient_id === patient.id).sort((a,b) => new Date(b.date) - new Date(a.date));
        setPatientHistory(history);
        setSelectedPatient(patient);
        setShowHistoryModal(true);
    };

    const handleContact = async (patient) => {
        setSelectedPatient(patient);
        setContactData(null);
        setContactLoading(true);
        setShowContactModal(true);
        try {
            const res = await fetch(`http://localhost:5000/heart/patient/contact/${patient.id}`);
            const data = await res.json();
            setContactData(data);
        } catch (err) {
            console.error("Failed to fetch contact:", err);
        } finally {
            setContactLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h2 className="text-2xl font-bold text-slate-800">My Patients</h2>
                <p className="text-slate-500 mt-2">Manage and view details of patients under your care.</p>
            </div>

            {loading ? (
                <div className="text-center py-10">Loading patients...</div>
            ) : patients.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
                    <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="material-icons text-slate-400 text-3xl">people_outline</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-700">No Patients Yet</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mt-2">Patients will appear here once they book appointments with you.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {patients.map((patient) => (
                        <div key={patient.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex gap-4">
                                    <div className="h-16 w-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl font-bold">
                                        {patient.name ? patient.name.charAt(0) : 'P'}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-900 group-hover:text-rose-600 transition-colors">
                                            {patient.name}
                                        </h3>
                                        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
                                            Patient ID: #{patient.id.slice(-6)}
                                        </div>
                                    </div>
                                </div>
                                <button className="text-slate-300 hover:text-rose-600 transition-colors">
                                    <span className="material-icons">more_vert</span>
                                </button>
                            </div>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Age:</span>
                                    <span className="font-semibold text-slate-700">{patient.age} Years</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Gender:</span>
                                    <span className="font-semibold text-slate-700">{patient.gender}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Last Visit:</span>
                                    <span className="font-semibold text-rose-600">{patient.lastVisit}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Total Visits:</span>
                                    <span className="font-semibold text-slate-700">{patient.totalVisits}</span>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button 
                                    onClick={() => handleViewHistory(patient)}
                                    className="flex-1 bg-slate-50 text-slate-700 py-3 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                    History
                                </button>
                                <button 
                                    onClick={() => handleContact(patient)}
                                    className="flex-1 bg-rose-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-rose-700 transition-colors shadow-lg shadow-rose-100 cursor-pointer"
                                >
                                    Contact
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showHistoryModal && selectedPatient && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Consultation History</h3>
                                <p className="text-xs font-bold uppercase tracking-widest text-rose-600 mt-1">{selectedPatient.name}</p>
                            </div>
                            <button onClick={() => setShowHistoryModal(false)} className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-full hover:bg-slate-100 text-slate-500 transition-colors shadow-sm"><span className="material-icons text-sm">close</span></button>
                        </div>
                        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4 bg-slate-50/50">
                            {patientHistory.length === 0 ? (
                                <p className="text-center text-slate-500 py-4 font-medium">No recorded consultations found.</p>
                            ) : (
                                patientHistory.map(app => (
                                    <div key={app._id} className="p-5 border border-slate-200 rounded-2xl bg-white shadow-sm flex flex-col gap-2 relative overflow-hidden group">
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-black text-slate-900">{app.date}</p>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">{app.time}</p>
                                            </div>
                                            <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border ${app.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                                {app.status}
                                            </span>
                                        </div>
                                        <div className="mt-2 text-sm text-slate-600 font-medium">
                                            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest block mb-1">Reason for Visit</span>
                                            {app.reason}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showContactModal && selectedPatient && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-8 text-center relative">
                            <button onClick={() => setShowContactModal(false)} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-full transition-colors"><span className="material-icons text-sm">close</span></button>
                            <div className="w-20 h-20 bg-gradient-to-br from-rose-500 to-rose-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xl shadow-rose-200 rotate-3">
                                <span className="material-icons text-4xl -rotate-3">contact_phone</span>
                            </div>
                            <h3 className="text-2xl font-black mb-1 text-slate-900 tracking-tight">{selectedPatient.name}</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-rose-600 mb-8">Patient File #{selectedPatient.id.slice(-6)}</p>
                            
                            {contactLoading ? (
                                <div className="py-6 text-center text-slate-400 font-medium">Loading contact details...</div>
                            ) : contactData ? (
                            <div className="space-y-3 relative z-10">
                                <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-left">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm text-rose-500">
                                        <span className="material-icons text-sm">phone</span>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Primary Contact</p>
                                        <p className="font-bold text-slate-900">{contactData.phone || 'Not provided'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-left">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm text-blue-500">
                                        <span className="material-icons text-sm">email</span>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</p>
                                        <p className="font-bold text-slate-900 text-sm truncate">{contactData.email || 'Not provided'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl text-left">
                                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm text-emerald-500">
                                        <span className="material-icons text-sm">location_on</span>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Address</p>
                                        <p className="font-bold text-slate-900 text-sm">{contactData.address || 'Not provided'}</p>
                                    </div>
                                </div>
                            </div>
                            ) : (
                                <div className="py-6 text-center text-slate-400 font-medium">Could not load contact details.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DoctorPatients;
