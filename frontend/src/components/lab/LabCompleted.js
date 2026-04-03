import React, { useEffect, useState, useCallback } from 'react';
import { generatePDF } from '../../utils/pdfGenerator';

function LabCompleted() {
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [reports, setReports] = useState([]);

    const fetchReports = useCallback(async () => {
        try {
            const res = await fetch(`http://localhost:5000/heart/lab/tasks/${user.id}`);
            const data = await res.json();
            const completed = data.filter(t => t.status === 'Completed').reverse();
            setReports(completed);
        } catch (error) { console.error(error); }
    }, [user.id]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const handleDownloadReport = (task) => {
        const columns = ["Field/Parameter", "Clinical Finding"];
        const data = [
            ["Patient Name", task.patientName],
            ["Patient Age", `${task.patientAge} Years`],
            ["Test Category", task.testName],
            ["Assigned By", `Dr. ${task.doctorName}`],
            ["Duty Staff / Analyst", user.name],
            ["Analytical Synthesis", task.result],
            ... (task.parameters || []).map(p => [`[DATA] ${p.name}`, `${p.value} ${p.unit}`]),
            ["Status", "Finalized & Validated"],
            ["Timestamp", task.reportDate || new Date().toLocaleDateString()],
            ["Reference ID", `CERT-${task._id.slice(-6).toUpperCase()}`]
        ];

        const extractRowData = (row) => row;
        generatePDF(data, `Clinical Report: ${task.testName}`, columns, extractRowData);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                        <span className="h-12 w-2 bg-emerald-500 rounded-full"></span>
                        BIO-REPORT ARCHIVE
                    </h2>
                    <p className="text-[10px] font-black text-slate-600 mt-2 uppercase tracking-[0.2em] ml-6 leading-none italic">Verified Diagnostic History & Document Repository</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-slate-50 px-6 py-3 rounded-2xl border border-slate-200 text-center">
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest leading-none">Total Artifacts</p>
                        <p className="text-xl font-black text-slate-900 mt-2">{reports.length}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/20 border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">
                                <th className="px-10 py-6">Reference</th>
                                <th className="px-10 py-6">Patient Entity</th>
                                <th className="px-10 py-6">Biological Profile</th>
                                <th className="px-10 py-6">Validation Date</th>
                                <th className="px-10 py-6 text-right">Artifacts</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                            {reports.map((report, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/30 transition-colors group">
                                    <td className="px-10 py-8 font-black text-slate-600 text-[10px] tracking-widest uppercase">#{report._id.slice(-6)}</td>
                                    <td className="px-10 py-8">
                                        <p className="text-slate-900 font-black text-sm uppercase">{report.patientName}</p>
                                        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-1 italic">Prescribed by Dr. {report.doctorName}</p>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-[10px] font-black uppercase tracking-widest border border-rose-200">
                                            <span className="material-icons text-xs">biotech</span>
                                            {report.testName}
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 text-slate-700 font-black text-[10px] uppercase tracking-widest">{report.reportDate || 'N/A'}</td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex justify-end gap-3">
                                            <button 
                                                onClick={() => handleDownloadReport(report)}
                                                className="h-10 px-6 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-xl shadow-slate-200"
                                            >
                                                <span className="material-icons text-xs">download</span>
                                                Generate PDF
                                            </button>
                                            {report.reportFile && (
                                                <a 
                                                    href={`http://localhost:5000${report.reportFile}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="h-10 w-10 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center hover:bg-rose-50 hover:text-rose-600 transition-all border border-slate-200"
                                                >
                                                    <span className="material-icons text-sm">attachment</span>
                                                </a>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {reports.length === 0 && (
                        <div className="py-20 text-center">
                            <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                                <span className="material-icons text-4xl">folder_off</span>
                            </div>
                            <p className="text-slate-600 font-black uppercase tracking-widest text-xs">No reports archived in current node</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default LabCompleted;
