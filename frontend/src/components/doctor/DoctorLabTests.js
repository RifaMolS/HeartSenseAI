import React, { useState, useEffect, useCallback } from 'react';
import { generatePDF } from '../../utils/pdfGenerator';

function DoctorLabTests() {
    const [tests, setTests] = useState([]);
    const [patients, setPatients] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    const [selectedPatient, setSelectedPatient] = useState('');
    const [testName, setTestName] = useState('');
    const [labs, setLabs] = useState([]);
    const [selectedLab, setSelectedLab] = useState('');

    const handleDownloadReport = (task) => {
        const columns = ["Diagnostic Field", "Clinical Data"];
        const data = [
            ["Patient Name", task.patientName],
            ["Test Category", task.testName],
            ["Primary Physician", `Dr. ${user.name}`],
            ["Status", "Analyzed & Validated"],
            ["Key Findings", task.result],
            ... (task.parameters || []).map(p => [`[DATA] ${p.name}`, `${p.value} ${p.unit}`]),
            ["Reference ID", `HS-DOC-${task._id.slice(-6).toUpperCase()}`],
            ["Generated on", new Date().toLocaleDateString()]
        ];

        const extractRowData = (row) => row;
        generatePDF(data, `Clinical Report: ${task.testName}`, columns, extractRowData);
    };

    const fetchLabs = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:5000/heart/getLabs');
            const data = await response.json();
            setLabs(data);
        } catch (error) { console.error(error); }
    }, []);

    const fetchTests = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:5000/heart/doctor/labTests/${user.id}`);
            const data = await response.json();
            setTests(data.reverse());
        } catch (error) { console.error(error); }
    }, [user.id]);

    const fetchPatients = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:5000/heart/doctorAppointments/${user.id}`);
            const data = await response.json();
            const patientMap = data.reduce((acc, current) => {
                if (!acc[current.patient_id]) {
                    acc[current.patient_id] = { id: current.patient_id, name: current.patientName };
                }
                return acc;
            }, {});
            setPatients(Object.values(patientMap));
        } catch (error) { console.error(error); }
    }, [user.id]);

    useEffect(() => {
        fetchTests();
        fetchPatients();
        fetchLabs();
    }, [fetchTests, fetchPatients, fetchLabs]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/heart/doctor/assignLabTest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ doctor_id: user.id, patient_id: selectedPatient, testName, lab_id: selectedLab || undefined })
            });
            if (response.ok) {
                alert("Test assigned!");
                setShowForm(false);
                setTestName('');
                setSelectedPatient('');
                setSelectedLab('');
                fetchTests();
            }
        } catch (error) { console.error(error); }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Lab & Tests</h2>
                    <p className="text-slate-500 mt-2">Assign tests and view results.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-purple-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-100"
                >
                    {showForm ? 'Cancel' : '+ Assign Test'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-purple-100 ring-4 ring-purple-50/50">
                    <h3 className="text-lg font-bold text-slate-900 mb-6 border-b pb-4">Assign New Test</h3>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Select Patient</label>
                            <select
                                value={selectedPatient}
                                onChange={(e) => setSelectedPatient(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
                                required
                            >
                                <option value="">-- Choose Patient --</option>
                                {patients.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Test Name</label>
                            <input
                                type="text"
                                value={testName}
                                onChange={(e) => setTestName(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                                placeholder="e.g. Full Blood Count, ECG..."
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Select Lab (Optional)</label>
                            <select
                                value={selectedLab}
                                onChange={(e) => setSelectedLab(e.target.value)}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none"
                            >
                                <option value="">-- Let Patient Choose / No Preference --</option>
                                {labs.map(lab => (
                                    <option key={lab._id} value={lab._id}>{lab.labname}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100">Cancel</button>
                            <button type="submit" className="px-6 py-3 rounded-xl font-bold bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-200">Assign Test</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                        <tr>
                            <th className="px-6 py-4">Patient</th>
                            <th className="px-6 py-4">Test Name</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Result</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {tests.map((t) => (
                            <tr key={t._id} className="hover:bg-slate-50/50">
                                <td className="px-6 py-4 font-bold text-slate-900">{t.patientName}</td>
                                <td className="px-6 py-4 font-medium text-slate-700">{t.testName}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${t.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {t.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-500">
                                    <div className="flex flex-col gap-2">
                                        <span className="font-bold text-slate-800">{t.result || 'Pending Result'}</span>
                                        {t.status === 'Completed' && t.parameters && t.parameters.length > 0 && (
                                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1">
                                                {t.parameters.map((p, idx) => (
                                                    <div key={idx} className="flex justify-between text-xs">
                                                        <span className="font-bold text-slate-700">{p.name}:</span>
                                                        <span className="text-slate-600">{p.value} {p.unit}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-4 mt-2">
                                            {t.status === 'Completed' && (
                                                <button
                                                    onClick={() => handleDownloadReport(t)}
                                                    className="text-purple-600 hover:text-purple-800 font-bold text-xs underline flex items-center gap-1"
                                                >
                                                    <span className="material-icons text-sm">download</span>
                                                    Generate Digital Report
                                                </button>
                                            )}
                                            {t.reportFile && (
                                                <a
                                                    href={`http://localhost:5000${t.reportFile}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-rose-600 hover:text-rose-800 font-bold text-xs underline flex items-center gap-1"
                                                >
                                                    <span className="material-icons text-sm">picture_as_pdf</span>
                                                    View Attachment
                                                </a>
                                            )}
                                        </div>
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

export default DoctorLabTests;
