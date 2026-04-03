import React, { useState, useEffect } from 'react';

function DoctorHealthEntry() {
    const [records, setRecords] = useState([]);
    const [patients, setPatients] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    // Form
    const [selectedPatient, setSelectedPatient] = useState('');
    const [symptoms, setSymptoms] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [notes, setNotes] = useState('');

    useEffect(() => {
        fetchRecords();
        fetchPatients();
    }, [user]);

    const fetchRecords = async () => {
        try {
            const response = await fetch(`http://localhost:5000/heart/doctor/healthRecords/${user.id}`);
            const data = await response.json();
            setRecords(data.reverse());
        } catch (error) {
            console.error(error);
        }
    };

    const fetchPatients = async () => {
        try {
            const response = await fetch(`http://localhost:5000/heart/doctorAppointments/${user.id}`);
            const data = await response.json();
            const uniquePatients = Map.groupBy(data, ({ patient_id }) => patient_id);
            const patientList = Array.from(uniquePatients.values()).map(group => ({
                id: group[0].patient_id,
                name: group[0].patientName
            }));
            setPatients(patientList);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const recordData = {
            doctor_id: user.id,
            patient_id: selectedPatient,
            symptoms,
            diagnosis,
            notes,
            date: new Date().toISOString().split('T')[0]
        };

        try {
            const response = await fetch('http://localhost:5000/heart/doctor/addHealthRecord', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(recordData)
            });
            if (response.ok) {
                alert("Record added!");
                setShowForm(false);
                setSymptoms('');
                setDiagnosis('');
                setNotes('');
                setSelectedPatient('');
                fetchRecords();
            }
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Patient Health Entry</h2>
                    <p className="text-slate-500 mt-2">Record symptoms and diagnosis history.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
                >
                    {showForm ? 'Cancel' : '+ Add Record'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-emerald-100 ring-4 ring-emerald-50/50">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 border-b pb-4">New Health Entry</h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Select Patient</label>
                            <select
                                value={selectedPatient}
                                onChange={(e) => setSelectedPatient(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                required
                            >
                                <option value="">-- Choose Patient --</option>
                                {patients.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Symptoms</label>
                            <textarea
                                value={symptoms}
                                onChange={(e) => setSymptoms(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                                placeholder="e.g. Chest pain, palpitations..."
                                required
                            ></textarea>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Diagnosis</label>
                            <input
                                type="text"
                                value={diagnosis}
                                onChange={(e) => setDiagnosis(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                                placeholder="e.g. Mild Hypertension"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Additional Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                                placeholder="Any other observations..."
                            ></textarea>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100">Cancel</button>
                            <button type="submit" className="px-6 py-3 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200">Save Record</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {records.map((r, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <span className="material-icons text-6xl text-emerald-500">monitor_heart</span>
                        </div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-bold text-slate-900">{r.patientName}</h3>
                                <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-lg text-xs font-bold">{r.date}</span>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Symptoms</p>
                                    <p className="font-medium text-slate-700">{r.symptoms}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Diagnosis</p>
                                    <p className="font-medium text-slate-700">{r.diagnosis}</p>
                                </div>
                                {r.notes && (
                                    <div className="pt-2 border-t border-slate-50 mt-2">
                                        <p className="text-sm text-slate-500 italic">"{r.notes}"</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default DoctorHealthEntry;
