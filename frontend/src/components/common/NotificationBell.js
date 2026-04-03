import React, { useState, useEffect, useRef } from 'react';

const NotificationBell = ({ userType, userId }) => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        // Fetch notifications
        const fetchNotes = async () => {
            try {
                // Determine base path, fallback to patient if not defined
                const role = userType || 'patient';
                const response = await fetch(`http://localhost:5000/heart/${role}/notifications/${userId}`);
                const data = await response.json();
                setNotifications(data || []);
            } catch (error) { console.error('Error fetching notifications:', error); }
        };
        
        if (userId) {
            fetchNotes(); // Fast initial fetch
            const interval = setInterval(fetchNotes, 15000); // Poll every 15s to keep it real-time
            return () => clearInterval(interval);
        }
    }, [userId, userType]);

    // Outside click handler
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const unreadCount = notifications.length; // Simply count the latest notifications

    return (
        <div className="relative" ref={dropdownRef}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="bg-slate-50 h-10 w-10 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-rose-500 cursor-pointer transition-all shadow-sm border border-slate-100 relative group"
            >
                <span className="material-icons text-xl">notifications</span>
                {unreadCount > 0 && (
                    <div className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 bg-rose-500 rounded-full border border-white text-[8px] font-black text-white flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </div>
                )}
            </div>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in slide-in-from-top-2">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Alert Center</h3>
                        {unreadCount > 0 && (
                            <span className="text-[9px] font-black tracking-widest uppercase bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full">
                                {unreadCount} New
                            </span>
                        )}
                    </div>
                    
                    <div className="max-h-96 overflow-y-auto custom-scrollbar">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center">
                                <span className="material-icons text-3xl text-slate-200 mb-2">notifications_none</span>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">All caught up</p>
                            </div>
                        ) : (
                            <div className="flex flex-col">
                                {notifications.map((note) => {
                                    const msg = (note.message || '').toLowerCase();
                                    const isStep = msg.includes('step') || msg.includes('ai analysis');
                                    const isMilestone = msg.includes('approved') || msg.includes('started') || msg.includes('rejected');
                                    const isUrgent = note.type === 'warning' || msg.includes('risk');

                                    return (
                                        <div key={note._id} className="p-4 border-b border-slate-50 hover:bg-slate-50 group cursor-pointer transition-colors relative">
                                            {/* Colored left border indicator */}
                                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                                                note.type === 'success' ? 'bg-emerald-400' : 
                                                isUrgent ? 'bg-rose-400' : 
                                                isMilestone ? 'bg-purple-400' :
                                                isStep ? 'bg-indigo-400' :
                                                'bg-blue-400'
                                            }`}></div>
                                            
                                            <p className="text-[9px] text-slate-700 font-bold leading-relaxed group-hover:text-slate-900 pr-2">
                                                {note.message}
                                            </p>
                                            <p className="text-[8px] font-black tracking-widest uppercase text-slate-400 mt-2">
                                                {new Date(note.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
