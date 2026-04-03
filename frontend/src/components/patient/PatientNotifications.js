import React, { useState, useEffect } from 'react';

function PatientNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        if (user) {
            fetchNotifications();
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const response = await fetch(`http://localhost:5000/heart/patient/notifications/${user.id}`);
            const data = await response.json();
            setNotifications(data);
        } catch (error) {
            console.error("Error fetching notifications:", error);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <span className="material-icons text-blue-500">notifications</span>
                Notifications
            </h2>

            <div className="space-y-4">
                {notifications.map((note) => {
                    const msg = (note.message || '').toLowerCase();
                    const isStep = msg.includes('step') || msg.includes('ai analysis');
                    const isMilestone = msg.includes('approved') || msg.includes('started') || msg.includes('rejected');
                    const isUrgent = note.type === 'warning' || msg.includes('risk');

                    return (
                        <div key={note._id} className={`p-4 rounded-xl border-l-4 shadow-sm transition-all hover:translate-x-1 ${
                            note.type === 'success' ? 'bg-emerald-50 border-emerald-500' : 
                            isUrgent ? 'bg-rose-50 border-rose-500' : 
                            isMilestone ? 'bg-purple-50 border-purple-500' :
                            isStep ? 'bg-indigo-50 border-indigo-500' :
                            'bg-blue-50 border-blue-500'
                        }`}>
                            <div className="flex justify-between items-start">
                                <div className="flex gap-3">
                                    <span className={`material-icons text-xl ${
                                        note.type === 'success' ? 'text-emerald-500' : 
                                        isUrgent ? 'text-rose-500' : 
                                        isMilestone ? 'text-purple-500' :
                                        isStep ? 'text-indigo-500' :
                                        'text-blue-500'
                                    }`}>
                                        {note.type === 'success' ? 'check_circle' : 
                                         isUrgent ? 'warning' : 
                                         isMilestone ? 'bolt' :
                                         isStep ? 'clinical_notes' : 'info'}
                                    </span>
                                    <div>
                                        <p className="text-slate-800 font-medium leading-relaxed">{note.message}</p>
                                        <p className="text-[10px] text-slate-400 mt-2 font-black uppercase tracking-widest">
                                            {new Date(note.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {notifications.length === 0 && (
                    <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                        <span className="material-icons text-4xl text-slate-300 mb-3">notifications_off</span>
                        <p className="text-slate-400 font-bold">No active clinical notifications.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default PatientNotifications;
