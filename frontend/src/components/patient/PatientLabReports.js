import { generatePDF } from '../../utils/pdfGenerator';
import React, { useState, useEffect, useCallback } from 'react';

function PatientLabReports() {
    const [tests, setTests] = useState([]);
    const [labs, setLabs] = useState([]);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    const fetchTests = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:5000/heart/patient/labTests/${user.id}`);
            const data = await response.json();
            setTests(data.reverse());
        } catch (error) { console.error(error); }
    }, [user.id]);

    const fetchLabs = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:5000/heart/getLabs');
            const data = await response.json();
            setLabs(data);
        } catch (error) { console.error(error); }
    }, []);

    useEffect(() => {
        if (user) {
            fetchTests();
            fetchLabs();
        }
    }, [fetchTests, fetchLabs, user]);

    const handleChooseLab = async (testId, lab_id) => {
        if (!lab_id) return;
        try {
            const response = await fetch('http://localhost:5000/heart/patient/chooseLab', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ testId, lab_id, patient_id: user.id })
            });
            if (response.ok) {
                fetchTests();
            } else {
                alert("Failed to choose lab");
            }
        } catch (error) { console.error(error); }
    };

    const handleDownloadPDF = () => {
        const columns = ["Test Name", "Prescribed By", "Status", "Date"];
        const extractRowData = (test) => [
            test.testName,
            test.doctorName.replace(/^Dr\.?\s*/i, 'Dr. '),
            test.status,
            new Date().toLocaleDateString()
        ];
        generatePDF(tests, "My Lab Reports", columns, extractRowData);
    };

    const handleDownloadReport = (task) => {
        const columns = ["Clinical Field", "Data"];
        const data = [
            ["Patient Name", user.name],
            ["Test Category", task.testName],
            ["Physician", `Dr. ${task.doctorName.replace(/^Dr\.?\s*/i, '')}`],
            ["Status", "Finalized Result"],
            ["Findings", task.result],
            ... (task.parameters || []).map(p => [`[DATA] ${p.name}`, `${p.value} ${p.unit}`]),
            ["Report Ref", `HS-PAT-${task._id.slice(-6).toUpperCase()}`],
            ["Date Issued", new Date().toLocaleDateString()]
        ];

        const extractRowData = (row) => row;
        generatePDF(data, `Clinical Report: ${task.testName}`, columns, extractRowData);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-purple-100 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Lab Reports</h2>
                    <p className="text-slate-500 mt-2">Track your lab test requests and results.</p>
                </div>
                <button
                    onClick={handleDownloadPDF}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <span className="material-icons">picture_as_pdf</span>
                    Download PDF
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {tests.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">No lab reports found.</div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Test Name</th>
                                <th className="px-6 py-4">Prescribed By</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Report</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {tests.map((t) => (
                                <tr key={t._id} className="hover:bg-slate-50/50">
                                    <td className="px-6 py-4 font-bold text-slate-900">{t.testName}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600">Dr. {t.doctorName.replace(/^Dr\.?\s*/i, '')}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${t.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {t.status === 'Completed' ? (
                                            <div className="flex flex-col gap-2">
                                                <span className="font-bold text-slate-800">{t.result}</span>
                                                {t.parameters && t.parameters.length > 0 && (
                                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1">
                                                        {t.parameters.map((p, idx) => (
                                                            <div key={idx} className="flex justify-between text-xs">
                                                                <span className="font-bold text-slate-700">{p.name}:</span>
                                                                <span className="text-slate-600 font-medium">{p.value} {p.unit}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-4 mt-2">
                                                    <button
                                                        onClick={() => handleDownloadReport(t)}
                                                        className="text-blue-600 hover:text-blue-800 font-bold text-xs underline flex items-center gap-1"
                                                    >
                                                        <span className="material-icons text-sm">download</span>
                                                        Digital Report
                                                    </button>
                                                    {t.reportFile && (
                                                        <a
                                                            href={`http://localhost:5000${t.reportFile}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-purple-600 hover:text-purple-800 font-bold text-xs underline flex items-center gap-1"
                                                        >
                                                            <span className="material-icons text-sm">picture_as_pdf</span>
                                                            View Attachment
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (t.lab_id && typeof t.lab_id === 'string' && t.lab_id.length > 5 && t.lab_id !== 'undefined' && t.lab_id !== 'null' && t.lab_id !== '[object Object]') ? (
                                            <span className="text-slate-400 font-medium">Sent to Lab</span>
                                        ) : (
                                            <select
                                                className="p-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500 bg-slate-50"
                                                onChange={(e) => handleChooseLab(t._id, e.target.value)}
                                                defaultValue=""
                                            >
                                                <option value="" disabled>Choose Lab</option>
                                                {labs.map(lab => (
                                                    <option key={lab._id} value={lab._id}>{lab.labname}</option>
                                                ))}
                                            </select>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default PatientLabReports;
