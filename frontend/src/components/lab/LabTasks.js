import React, { useEffect, useState, useCallback } from 'react';
import { generatePDF } from '../../utils/pdfGenerator';

function LabTasks() {
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState({ pending: 0, completed: 0 });
    const [showModal, setShowModal] = useState(false);
    const [currentTask, setCurrentTask] = useState(null);
    const [result, setResult] = useState('');
    const [reportFile, setReportFile] = useState(null);
    const [parameters, setParameters] = useState([{ name: '', value: '', unit: '' }]);

    const fetchTasks = useCallback(async () => {
        try {
            const res = await fetch(`http://localhost:5000/heart/lab/tasks/${user.id}`);
            const data = await res.json();
            setTasks(data);
            setStats({
                pending: data.filter(t => t.status === 'Pending').length,
                completed: data.filter(t => t.status === 'Completed').length
            });
        } catch (error) { console.error(error); }
    }, [user.id]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleProcess = (task) => {
        setCurrentTask(task._id);
        setResult('');
        setReportFile(null);
        
        // Auto-populate the form fields based on the requested tests
        const testNames = task.testName.split(',').map(t => t.trim()).filter(Boolean);
        if (testNames.length > 0) {
            setParameters(testNames.map(t => ({ name: t, value: '', unit: '' })));
        } else {
            setParameters([{ name: '', value: '', unit: '' }]);
        }
        
        setShowModal(true);
    };

    const addParameter = () => setParameters([...parameters, { name: '', value: '', unit: '' }]);
    const updateParameter = (index, field, value) => {
        const newParams = [...parameters];
        newParams[index][field] = value;
        setParameters(newParams);
    };

    const handleDownloadReport = (task) => {
        const columns = ["Field/Parameter", "Clinical Finding"];
        const data = [
            ["Patient Name", task.patientName],
            ["Patient Age", `${task.patientAge} Years`],
            ["Test Category", task.testName],
            ["Assigned By", `Dr. ${task.doctorName}`],
            ["Duty Staff / Analyst", user.name],
            ["Summary", task.result],
            ... (task.parameters || []).map(p => [`[DATA] ${p.name}`, `${p.value} ${p.unit}`]),
            ["Status", "Clinically Validated"],
            ["Generation ID", `HS-${task._id.slice(-6).toUpperCase()}`]
        ];

        const extractRowData = (row) => row;
        generatePDF(data, `Clinical Analysis: ${task.testName}`, columns, extractRowData);
    };

    const submitResult = async () => {
        try {
            const formData = new FormData();
            formData.append('testId', currentTask);
            formData.append('result', result);
            formData.append('parameters', JSON.stringify(parameters.filter(p => p.name)));
            if (reportFile) {
                formData.append('report', reportFile);
            }

            await fetch('http://localhost:5000/heart/lab/completeTask', {
                method: 'POST',
                body: formData
            });
            setShowModal(false);
            fetchTasks();
        } catch (error) { console.error(error); }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Samples to Process', value: stats.pending, icon: 'science', color: 'border-rose-500 text-rose-600' },
                    { label: 'Completed Tests', value: stats.completed, icon: 'task_alt', color: 'border-emerald-500 text-emerald-600' },
                    { label: 'Inventory Level', value: '88%', icon: 'inventory_2', color: 'border-slate-500 text-slate-600' }
                ].map((card, idx) => (
                    <div key={idx} className={`bg-white p-8 rounded-[2rem] border-2 ${card.color} shadow-sm flex flex-col items-center justify-center text-center space-y-4 hover:scale-105 transition-transform cursor-pointer`}>
                        <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center">
                            <span className="material-icons text-4xl">{card.icon}</span>
                        </div>
                        <div>
                            <p className="text-3xl font-black tracking-tighter text-slate-900">{card.value}</p>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-700">{card.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Test Queue */}
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/20 border border-slate-200 overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">ANALYSIS QUEUE</h3>
                        <p className="text-[10px] font-black text-slate-600 mt-1 uppercase tracking-widest leading-none">Real-time sample processing stream</p>
                    </div>
                    <button onClick={fetchTasks} className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 transition-all shadow-lg active:scale-95">
                        Refresh Queue
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-600 text-[9px] font-black uppercase tracking-[0.2em]">
                                <th className="px-10 py-6 text-slate-600">Sample ID</th>
                                <th className="px-10 py-6 text-slate-600">Patient Entity</th>
                                <th className="px-10 py-6 text-slate-600">Test Bio-Metric</th>
                                <th className="px-10 py-6 text-slate-600">Assigned By</th>
                                <th className="px-10 py-6 text-slate-600">Node Status</th>
                                <th className="px-10 py-6 text-right text-slate-600">Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                            {tasks.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-16 text-slate-600 font-bold uppercase tracking-widest text-xs">No active nodes in queue</td>
                                </tr>
                            ) : (
                                tasks.map((task, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-10 py-8 font-black text-slate-600 text-[10px] tracking-widest uppercase">#{task._id.slice(-6)}</td>
                                        <td className="px-10 py-8">
                                            <p className="text-slate-900 font-black text-sm">{task.patientName}</p>
                                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-tighter mt-1">{task.patientAge} Years • Bio-Entity</p>
                                        </td>
                                        <td className="px-10 py-8 text-slate-900 font-bold text-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-600 border border-rose-200">
                                                    <span className="material-icons text-sm">biotech</span>
                                                </div>
                                                {task.testName}
                                            </div>
                                        </td>
                                        <td className="px-10 py-8 text-slate-700 text-xs font-bold uppercase">Dr. {task.doctorName}</td>
                                        <td className="px-10 py-8">
                                            <span className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${task.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td className="px-10 py-8 text-right">
                                            {task.status === 'Pending' ? (
                                                <button
                                                    onClick={() => handleProcess(task)}
                                                    className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest h-10 px-6 rounded-xl hover:bg-rose-500 transition-all shadow-inner"
                                                >
                                                    Process Node
                                                </button>
                                            ) : (
                                                <div className="flex justify-end items-center gap-4">
                                                    <button
                                                        onClick={() => handleDownloadReport(task)}
                                                        className="text-slate-900 hover:text-rose-500 transition-colors flex items-center gap-1 font-black text-[9px] uppercase tracking-tighter"
                                                    >
                                                        <span className="material-icons text-sm">download</span>
                                                        Generate Report
                                                    </button>
                                                    <span className="material-icons text-emerald-500">check_circle</span>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Equipment Hub */}
            <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white flex flex-col md:flex-row items-center justify-between gap-10 shadow-3xl shadow-slate-900/20">
                <div className="flex items-center gap-8">
                    <div className="h-20 w-20 bg-emerald-500/20 rounded-[1.5rem] flex items-center justify-center border border-emerald-500/30 text-emerald-400">
                        <span className="material-icons text-4xl">precision_manufacturing</span>
                    </div>
                    <div>
                        <h4 className="text-xl font-black tracking-tight leading-none uppercase">Equipment Status: Synchronized</h4>
                        <p className="text-emerald-400/60 text-[10px] font-black uppercase tracking-[0.2em] mt-3">Calibration Cycle Valid for 14 Days</p>
                    </div>
                </div>
                <button className="bg-white/10 text-emerald-400 border border-emerald-500/20 h-14 px-8 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest active:scale-95 shadow-xl">
                    Calibration Log
                </button>
            </div>

            {/* RESULT ENTRY MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-6">
                    <div className="bg-white p-10 rounded-[3rem] w-full max-w-lg animate-fade-in shadow-3xl border border-slate-100">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Upload Bio-Report</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Submit Findings & Attachments</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-all">
                                <span className="material-icons text-lg">close</span>
                            </button>
                        </div>

                        <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-1">Analytical Parameters</label>
                                <div className="space-y-3">
                                    {parameters.map((p, idx) => (
                                        <div key={idx} className="grid grid-cols-3 gap-3">
                                            <input
                                                type="text"
                                                placeholder="Param (e.g. Glucose)"
                                                value={p.name}
                                                onChange={(e) => updateParameter(idx, 'name', e.target.value)}
                                                className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-900 focus:border-rose-500 outline-none"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Value"
                                                value={p.value}
                                                onChange={(e) => updateParameter(idx, 'value', e.target.value)}
                                                className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-900 focus:border-rose-500 outline-none"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Unit"
                                                value={p.unit}
                                                onChange={(e) => updateParameter(idx, 'unit', e.target.value)}
                                                className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] font-bold text-slate-900 focus:border-rose-500 outline-none"
                                            />
                                        </div>
                                    ))}
                                    <button
                                        onClick={addParameter}
                                        className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:border-rose-500 hover:text-rose-500 transition-all"
                                    >
                                        + Add New Measurement
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3 block ml-1">Clinical Findings & Summary</label>
                                <textarea
                                    value={result}
                                    onChange={(e) => setResult(e.target.value)}
                                    className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-[11px] font-bold text-slate-900 placeholder:text-slate-400 focus:border-rose-500 outline-none"
                                    placeholder="Enter synthesis here..."
                                    rows="3"
                                ></textarea>
                            </div>

                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-1">Laboratory Attachment</label>
                                <label className="flex flex-col items-center justify-center w-full h-24 px-4 transition bg-white border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer hover:border-rose-500 hover:bg-rose-50 group">
                                    <div className="flex flex-col items-center">
                                        <span className="material-icons text-slate-300 group-hover:text-rose-500">cloud_upload</span>
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                            {reportFile ? reportFile.name : 'Upload Bio-Data Scan'}
                                        </span>
                                    </div>
                                    <input type="file" className="hidden" onChange={(e) => setReportFile(e.target.files[0])} accept=".pdf,image/*" />
                                </label>
                            </div>
                        </div>

                        <button onClick={submitResult} className="w-full h-14 bg-slate-900 text-white text-[10px] font-black rounded-2xl hover:bg-emerald-500 transition-all shadow-xl mt-10 uppercase tracking-[0.2em] active:scale-95">
                            Synchronize & Finalize Node
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default LabTasks;
