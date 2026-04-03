import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { generateClinicalReport } from '../../utils/pdfGenerator';

function DoctorConsultation() {
    const { appointmentId } = useParams();
    const navigate = useNavigate();
    const [user] = useState(JSON.parse(localStorage.getItem('user')));
    const [appointment, setAppointment] = useState(null);
    // const [activeTab, setActiveTab] = useState('health'); // health, prediction, prescription, lab
    const [activeTab, setActiveTab] = useState('health'); // health → lab → prediction → prescription

    // Form States
    const [symptoms, setSymptoms] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [notes, setNotes] = useState('');

    // Prediction State
    // const [predictData, setPredictData] = useState({
    //     age: '', sex: '1', cp: '0', trestbps: '', chol: '', fbs: '0',
    //     restecg: '0', thalach: '', exang: '0', oldpeak: '', slope: '0', ca: '0', thal: '0'
    // });
    const [predictionResult, setPredictionResult] = useState(null);

    // Prescription State
    const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
    const [instructions, setInstructions] = useState('');

    // Lab Test State
    const [labCompleted, setLabCompleted] = useState(false);
    const [testName, setTestName] = useState('');
    const [labs, setLabs] = useState([]);
    const [selectedLab, setSelectedLab] = useState('');
    
    // UI Lock States
    const [healthAssigned, setHealthAssigned] = useState(false);
    const [labAssigned, setLabAssigned] = useState(false);

    useEffect(() => {
        // Fetch appointment details to get patient info
        // Since we don't have a direct "getAppointment" by ID endpoint that returns populated data easily without listing all,
        // we'll fetch all doctor appointments and find this one. Not efficient but works for now.
        const startConsultation = async () => {
            try {
                await fetch('http://localhost:5000/heart/doctor/startConsult', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ appointmentId })
                });
                console.log("Patient notified: Consultation started");
            } catch (err) { console.error("Start consult notification failed:", err); }
        };

        const fetchDetails = async () => {
            try {
                const response = await fetch(`http://localhost:5000/heart/doctorAppointments/${user.id}`);
                const data = await response.json();
                const app = data.find(a => a._id === appointmentId);
                if (app) {
                    setAppointment(app);
                    // Trigger consultation started notification
                    startConsultation();
                }
            } catch (error) { console.error(error); }
        };
        fetchDetails();

        const fetchLabs = async () => {
            try {
                const res = await fetch('http://localhost:5000/heart/getLabs');
                const data = await res.json();
                setLabs(data);
            } catch (error) { console.error("Error fetching labs:", error); }
        };
        fetchLabs();
    }, [user.id, appointmentId]);

    const handleHealthSubmit = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5000/heart/doctor/addHealthRecord', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctor_id: user.id,
                    patient_id: appointment.patient_id,
                    appointment_id: appointmentId,
                    symptoms, diagnosis, notes,
                    date: new Date().toISOString().split('T')[0]
                })
            });
            alert("Health Record Saved & Patient Notified!");
            setHealthAssigned(true);
            setActiveTab('lab');
        } catch (error) { console.error(error); }
    };

    const handlePrediction = async () => {
        try {
            const res = await fetch(`http://localhost:5000/heart/ai/predict/${appointmentId}`);
            const data = await res.json();
            if (res.ok) {
                setPredictionResult(data);
            } else {
                alert(data.message || "Lab results not uploaded or still pending.");
            }
        } catch (err) {
            alert("Error connecting to AI service.");
        }
    };

    const handleExportReport = () => {
        if (!predictionResult || !appointment) return;
        const reportData = {
            patient: {
                name: appointment.patientName || 'Unknown',
                age: appointment.patientAge || 'N/A',
                gender: appointment.patientGender || 'Unknown',
                id: appointment.patient_id.slice(-6).toUpperCase()
            },
            doctor: {
                name: user.name || 'Unknown'
            },
            prediction: predictionResult,
            symptoms: symptoms
        };
        generateClinicalReport(reportData);
    };

    const handlePrescriptionSubmit = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5000/heart/doctor/addPrescription', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctor_id: user.id,
                    patient_id: appointment.patient_id,
                    appointment_id: appointmentId,
                    medicines, instructions,
                    date: new Date().toISOString().split('T')[0]
                })
            });

            // Mark Appointment as Completed
            await fetch('http://localhost:5000/heart/updateAppointmentStatus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ appointmentId, status: 'Completed' })
            });

            alert("Prescription Issued & Consultation Completed!");
            navigate('/doctor/appointments');
        } catch (error) { console.error(error); }
    };

    const handleLabSubmit = async (e) => {
        e.preventDefault();
        try {
            await fetch('http://localhost:5000/heart/doctor/assignLabTest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    doctor_id: user.id,
                    patient_id: appointment.patient_id,
                    testName,
                    appointment_id: appointmentId,
                    lab_id: selectedLab || undefined
                })
            });
            alert("Lab Test Assigned. Awaiting reports.");
            setLabAssigned(true);
            setActiveTab('prediction');
        } catch (error) { console.error(error); }
    };

    // New useEffect to fetch existing consultation state
    const syncConsultationState = async () => {
        try {
            // Fetch Health Records and Lab Tests
            const [healthRes, labRes] = await Promise.all([
                fetch(`http://localhost:5000/heart/doctor/healthRecords/${user.id}`),
                fetch(`http://localhost:5000/heart/doctor/labTests/${user.id}`)
            ]);
            
            const healthData = await healthRes.json();
            const labData = await labRes.json();

            // Find record tied to this appointment
            const currentRecord = healthData.find(r => r.appointment_id === appointmentId);
            const currentLab = labData.find(l => l.appointment_id === appointmentId);

            if (currentRecord) {
                setSymptoms(currentRecord.symptoms);
                setDiagnosis(currentRecord.diagnosis);
                setNotes(currentRecord.notes || '');
                setHealthAssigned(true);
                // Fast-forward to lab if health record is already done
                setActiveTab(prev => prev === 'health' ? 'lab' : prev);
            }

            if (currentLab) {
                setTestName(currentLab.testName);
                setSelectedLab(currentLab.lab_id);
                setLabAssigned(true);
                if (currentLab.status === 'Completed') {
                    setLabCompleted(true);
                    setActiveTab(prev => (prev === 'health' || prev === 'lab') ? 'prediction' : prev);
                } else {
                    // Lab test assigned but pending
                    setActiveTab(prev => (prev === 'health' || prev === 'lab') ? 'prediction' : prev);
                }
            }
        } catch (err) { console.error("Error syncing consultation state:", err); }
    };

    useEffect(() => {
        if (!user.id || !appointmentId) return;
        syncConsultationState();
    }, [user.id, appointmentId]);

    const handleMedChange = (index, field, value) => {
        const newMeds = [...medicines];
        newMeds[index][field] = value;
        setMedicines(newMeds);
    };

    const addMedRow = () => setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);

    if (!appointment) return <div className="p-10 text-center">Loading consultation details...</div>;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-rose-100 flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Clinical Consultation Hub</h2>
                    <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-2">
                            <span className="h-8 w-8 rounded-full bg-rose-500 text-white flex items-center justify-center font-bold text-sm">
                                {appointment.patientName.charAt(0)}
                            </span>
                            <div>
                                <p className="font-bold text-slate-900">{appointment.patientName}</p>
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{appointment.patientAge} Yrs / {appointment.patientGender}</p>
                            </div>
                        </div>
                        <div className="h-8 w-px bg-slate-200"></div>
                        <span className="bg-slate-50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-600 border border-slate-100 italic">
                            Reason: {appointment.reason}
                        </span>
                    </div>
                </div>
                <button onClick={() => navigate('/doctor/appointments')} className="h-10 px-6 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-rose-500 transition-all shadow-lg active:scale-95">
                    Terminal Exit
                </button>
            </div>

            {/* Workflow Tabs */}
            <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 overflow-x-auto">
                {['health', 'lab', 'prediction', 'prescription'].map((tab, idx) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-3 px-6 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${activeTab === tab ? 'bg-white text-rose-600 shadow-xl shadow-rose-100' : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        {idx + 1}. {tab === 'health' ? 'Vitals Entry' :
                            tab === 'lab' ? 'Bio-Diagnostics' :
                                tab === 'prediction' ? 'AI Risk Node' :
                                    'E-Prescription'}
                    </button>
                ))}
            </div>

            {/* TAB CONTENT */}
            <div className="bg-white rounded-[2rem] p-10 shadow-2xl shadow-slate-200/50 border border-slate-100 min-h-[500px]">

                {/* 1. HEALTH ENTRY */}
                {activeTab === 'health' && (
                    <form onSubmit={handleHealthSubmit} className="space-y-8 max-w-4xl mx-auto animate-fade-in">
                        <div className="flex justify-between items-end border-b pb-6">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">Patient Vitals & History</h3>
                                <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-1">Clinical Phase 01: Baseline Collection</p>
                            </div>
                            <span className="material-icons text-slate-200 text-4xl">inventory</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Presenting Symptoms</label>
                                <textarea
                                    value={symptoms}
                                    onChange={(e) => setSymptoms(e.target.value)}
                                    className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:border-rose-500 outline-none min-h-[120px]"
                                    placeholder="Enter current patient symptoms..."
                                    required
                                ></textarea>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Preliminary Diagnosis</label>
                                <textarea
                                    value={diagnosis}
                                    onChange={(e) => setDiagnosis(e.target.value)}
                                    className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:border-rose-500 outline-none min-h-[120px]"
                                    placeholder="Enter initial findings..."
                                    required
                                ></textarea>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Clinical Observation Notes</label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:border-rose-500 outline-none"
                                placeholder="Additional observations..."
                                rows="3"
                            ></textarea>
                        </div>
                        <button 
                            type="submit" 
                            disabled={healthAssigned}
                            className={`w-full h-14 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 ${healthAssigned ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-rose-600 hover:bg-slate-900 shadow-rose-200'}`}
                        >
                            {healthAssigned ? 'Record Saved & Locked' : 'Validate & Proceed to Diagnostics'}
                        </button>
                    </form>
                )}

                {/* 2. LAB TESTS */}
                {activeTab === 'lab' && (
                    <form onSubmit={handleLabSubmit} className="space-y-8 max-w-4xl mx-auto animate-fade-in">
                        <div className="flex justify-between items-end border-b pb-6">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">Diagnostic Assignment</h3>
                                <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-1">Clinical Phase 02: Bio-Metric Collection</p>
                            </div>
                            <span className="material-icons text-slate-200 text-4xl">biotech</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Requested Bio-Markers</label>
                                <input
                                    type="text"
                                    value={testName}
                                    onChange={(e) => setTestName(e.target.value)}
                                    className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:border-rose-500 outline-none"
                                    placeholder="e.g. ECG, Troponin, Lipid Profile"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Laboratory Unit Selection</label>
                                <select
                                    value={selectedLab}
                                    onChange={(e) => setSelectedLab(e.target.value)}
                                    className="w-full p-5 bg-white border border-rose-200 rounded-2xl font-bold text-slate-900 focus:border-rose-500 outline-none hover:border-rose-300 transition-all appearance-none cursor-pointer placeholder-rose-200"
                                >
                                    <option value="">Let Patient Choose (Patient Preference)</option>
                                    {labs.map((lab, index) => (
                                        <option key={index} value={lab._id}>
                                            {lab.labname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <button 
                            type="submit" 
                            disabled={labAssigned}
                            className={`w-full h-14 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl ${labAssigned ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-slate-900 hover:bg-rose-600 active:scale-95'}`}
                        >
                            {labAssigned ? 'Task Assigned & Locked' : 'Synchronize Bio-Test Task'}
                        </button>
                    </form>
                )}

                {/* 3. AI PREDICTION */}
                {activeTab === 'prediction' && (
                    <div className="max-w-5xl mx-auto animate-fade-in">
                        <div className="flex justify-between items-end border-b pb-6 mb-10">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase">AI Risk Architecture</h3>
                                <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-1">Clinical Phase 03: Neural Network Assessment</p>
                            </div>
                            <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-black text-xs">AI</div>
                        </div>

                        {!predictionResult ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                                <div className="space-y-6">
                                    <div className="p-8 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                                        <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4">Awaiting Signal</h4>
                                        <p className="text-xs text-slate-500 leading-relaxed font-bold">
                                            The neural engine requires <span className="text-rose-600">verified laboratory data</span> to generate an explainable risk prediction. 
                                            Once diagnostics are synchronized, the "Run AI Analysis" node will be enabled.
                                        </p>
                                    </div>
                                    <button
                                        onClick={handlePrediction}
                                        disabled={!labCompleted}
                                        className={`w-full h-16 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 ${labCompleted
                                            ? 'bg-rose-600 text-white hover:bg-slate-900 shadow-2xl shadow-rose-200'
                                            : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-200'
                                            }`}
                                    >
                                        <span className="material-icons">psychology</span>
                                        Process Risk Analysis
                                    </button>
                                    {!labCompleted && (
                                        <div className="flex items-center gap-2 justify-center px-4 py-2 bg-amber-50 rounded-full border border-amber-100 italic">
                                            <span className="h-2 w-2 bg-amber-500 rounded-full animate-pulse"></span>
                                            <p className="text-[9px] text-amber-600 font-black uppercase tracking-widest">Awaiting Bio-Metric Synchronization</p>
                                        </div>
                                    )}
                                </div>
                                <div className="hidden md:flex flex-col items-center justify-center p-12 bg-slate-900 rounded-[3rem] text-white space-y-4">
                                    <span className="material-icons text-6xl text-rose-500 animate-pulse">analytics</span>
                                    <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] opacity-60 italic">Explainable AI Interface Ready</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8 animate-in zoom-in duration-500">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {/* Score Card */}
                                    <div className="lg:col-span-1 bg-slate-900 rounded-[2.5rem] p-10 text-white flex flex-col items-center justify-center space-y-6 shadow-2xl">
                                        <div className="relative">
                                            <svg className="w-40 h-40">
                                                <circle className="text-slate-800" strokeWidth="10" stroke="currentColor" fill="transparent" r="70" cx="80" cy="80" />
                                                <circle className="text-rose-500 transition-all duration-1000" strokeWidth="10" strokeDasharray={440} strokeDashoffset={440 - (440 * predictionResult.risk_score) / 100} strokeLinecap="round" stroke="currentColor" fill="transparent" r="70" cx="80" cy="80" />
                                            </svg>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                <p className="text-4xl font-black tracking-tighter">{predictionResult.risk_score}%</p>
                                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Probability</p>
                                            </div>
                                        </div>
                                        <div className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border ${predictionResult.prediction === 'Heart Disease Risk' ? 'bg-rose-500 text-white border-rose-400' : 'bg-emerald-500 text-white border-emerald-400'}`}>
                                            {predictionResult.risk_level}
                                        </div>
                                    </div>

                                    {/* Insights Card */}
                                    <div className="lg:col-span-2 space-y-6">
                                        <div className="bg-white border-2 border-slate-100 rounded-[2.5rem] p-8 shadow-sm">
                                            <h4 className="text-[10px] font-black text-rose-600 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                                <span className="material-icons text-sm">medical_information</span>
                                                Clinical Risk Factors
                                            </h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {predictionResult.medical_reasons.map((reason, i) => (
                                                    <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-rose-100 transition-all">
                                                        <span className="material-icons text-rose-500 text-sm mt-0.5">warning</span>
                                                        <p className="text-xs font-bold text-slate-700 leading-relaxed uppercase tracking-tight">{reason}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="bg-slate-50 rounded-[2.5rem] p-8">
                                            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                                <span className="material-icons text-sm">psychology</span>
                                                AI Decision drivers (Explainable AI)
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {predictionResult.model_drivers.map((driver, i) => (
                                                    <span key={i} className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-[9px] font-black text-slate-600 uppercase tracking-widest shadow-sm">
                                                        {driver}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-center gap-4 pt-6">
                                    <button onClick={handleExportReport} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 h-14 px-8 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-50 transition-all shadow-sm active:scale-95">
                                        <span className="material-icons text-sm text-slate-500">picture_as_pdf</span>
                                        Export Clinical Report
                                    </button>
                                    <button onClick={() => setActiveTab('prescription')} className="flex items-center gap-3 bg-slate-900 text-white h-14 px-10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-rose-600 transition-all shadow-xl active:scale-95">
                                        Proceed to E-Prescription <span className="material-icons">arrow_forward</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}


                {/* 4. PRESCRIPTION */}
                {activeTab === 'prescription' && (
                    !predictionResult ? (
                        <div className="text-center py-10">
                            <span className="material-icons text-5xl text-amber-300 mb-4">lock</span>
                            <h3 className="text-xl font-bold text-slate-800">Prescription Locked</h3>
                            <p className="text-slate-500 mt-2 mb-6">
                                You must complete the <strong>AI Risk Analysis</strong> (Step 3) before issuing a prescription.
                            </p>
                            <button
                                onClick={() => setActiveTab('prediction')}
                                className="bg-rose-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-rose-700"
                            >
                                Go to AI Prediction
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handlePrescriptionSubmit} className="space-y-6 max-w-4xl mx-auto">
                            <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Step 4: Issue Prescription</h3>
                            <div className="space-y-2">
                                {medicines.map((med, index) => (
                                    <div key={index} className="grid grid-cols-12 gap-2 items-end">
                                        <div className="col-span-4"><input type="text" placeholder="Medicine" value={med.name} onChange={(e) => handleMedChange(index, 'name', e.target.value)} className="w-full p-2 border rounded-lg" required /></div>
                                        <div className="col-span-3"><input type="text" placeholder="Dosage" value={med.dosage} onChange={(e) => handleMedChange(index, 'dosage', e.target.value)} className="w-full p-2 border rounded-lg" required /></div>
                                        <div className="col-span-2"><input type="text" placeholder="Freq" value={med.frequency} onChange={(e) => handleMedChange(index, 'frequency', e.target.value)} className="w-full p-2 border rounded-lg" required /></div>
                                        <div className="col-span-3"><input type="text" placeholder="Duration" value={med.duration} onChange={(e) => handleMedChange(index, 'duration', e.target.value)} className="w-full p-2 border rounded-lg" required /></div>
                                    </div>
                                ))}
                                <button type="button" onClick={addMedRow} className="text-rose-600 text-sm font-bold">+ Add Medicine</button>
                            </div>
                            <textarea value={instructions} onChange={e => setInstructions(e.target.value)} className="w-full p-3 border rounded-xl" placeholder="Instructions..."></textarea>
                            <div className="text-right">
                                <button type="submit" className="bg-rose-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-rose-700 shadow-lg shadow-rose-200">
                                    Issue & Finish
                                </button>
                            </div>
                        </form>
                    )
                )}
            </div>
        </div>
    );
}

export default DoctorConsultation;
