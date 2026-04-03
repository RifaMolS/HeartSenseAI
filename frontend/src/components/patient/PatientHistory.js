import { generatePDF } from '../../utils/pdfGenerator';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function PatientHistory() {
    const [appointments, setAppointments] = useState([]);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const response = await fetch(`http://localhost:5000/heart/patientAppointments/${user.id}`);
                const data = await response.json();
                setAppointments(data);
            } catch (error) {
                console.error("Error fetching appointments:", error);
            }
        };
        if (user) fetchAppointments();
    }, [user]);

    const formatDoctorName = (name) => {
        const cleanName = name.replace(/^(Dr|Doctor|Mr|Mrs|Ms)\.?\s*/i, '');
        return `Dr. ${cleanName}`;
    };

    const handleDownloadPDF = () => {
        const columns = ["Doctor Name", "Date", "Time", "Reason", "Status"];
        const extractRowData = (app) => [
            formatDoctorName(app.doctorName),
            app.date,
            app.time,
            app.reason && app.reason.trim() ? app.reason.trim() : 'Not Specified',
            app.status
        ];
        generatePDF(appointments, "My Appointment History", columns, extractRowData);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">My Appointments</h2>
                <button
                    onClick={handleDownloadPDF}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                >
                    <span className="material-icons text-sm">picture_as_pdf</span>
                    Download History
                </button>
            </div>
            {appointments.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                    <span className="material-icons text-4xl mb-2">history</span>
                    <p>No appointment records found.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {appointments.map((app) => (
                        <div key={app._id} className="border border-gray-200 p-4 rounded-xl hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{formatDoctorName(app.doctorName)}</h3>
                                    <div className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                                        <span className="material-icons text-base">event</span> {app.date}
                                        <span className="material-icons text-base ml-2">schedule</span> {app.time}
                                    </div>
                                    <p className="text-sm text-gray-500 mt-2 bg-gray-50 p-2 rounded inline-block">
                                        <span className="font-semibold">Reason:</span> {app.reason && app.reason.trim() ? app.reason.trim() : <span className="italic text-gray-400">Not Specified</span>}
                                    </p>

                                    {/* Action Buttons */}
                                    {app.status === 'Approved' && (
                                        <div className="mt-3 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                                            <span className="font-bold block">Status: Approved</span>
                                            Please wait for the doctor to update your health records and prescriptions. You will be notified.
                                        </div>
                                    )}
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${app.status === 'Cancelled' || app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                    app.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                        app.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                                            'bg-blue-100 text-blue-700'
                                    }`}>
                                    {app.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default PatientHistory;
