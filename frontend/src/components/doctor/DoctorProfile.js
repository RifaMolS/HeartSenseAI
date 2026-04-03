import React, { useState, useEffect } from 'react';

function DoctorProfile() {
    const [profile, setProfile] = useState({});
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await fetch(`http://127.0.0.1:5000/heart/doctor/profile/${user.id}`);
            const data = await response.json();
            setProfile(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching profile:", error);
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        try {
            const response = await fetch('http://127.0.0.1:5000/heart/doctor/updateProfile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    loginId: user.id,
                    name: profile.name,
                    phone: profile.phone,
                    address: profile.address,
                    qualification: profile.qualification,
                    specialization: profile.specialization,
                    experience: profile.experience,
                    gender: profile.gender
                })
            });

            if (response.ok) {
                alert("Profile updated successfully");
                setIsEditing(false);
            } else {
                alert("Failed to update profile");
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="p-8">Loading profile...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">My Profile</h2>
                {!isEditing ? (
                    <button
                        onClick={() => setIsEditing(true)}
                        className="px-6 py-2 bg-rose-600 text-white rounded-lg font-medium hover:bg-rose-700 flex items-center gap-2"
                    >
                        <span className="material-icons text-sm">edit</span>
                        Edit Profile
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsEditing(false)}
                            className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 flex items-center gap-2"
                        >
                            <span className="material-icons text-sm">save</span>
                            Save Changes
                        </button>
                    </div>
                )}
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
                {/* Header Banner */}
                <div className="h-32 bg-gradient-to-r from-rose-500 to-purple-600"></div>

                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-12 mb-8">
                        <div className="flex items-end gap-6">
                            <div className="h-24 w-24 bg-white rounded-2xl p-1 shadow-lg">
                                <div className="h-full w-full bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-bold text-3xl uppercase">
                                    {profile.name ? profile.name.replace(/^Dr\.?\s*/i, '').charAt(0) : 'D'}
                                </div>
                            </div>
                            <div className="pb-1">
                                <h1 className="text-2xl font-bold text-slate-900">Dr. {profile.name ? profile.name.replace(/^Dr\.?\s*/i, '') : ''}</h1>
                                <p className="text-rose-600 font-medium">{profile.specialization}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                        <div className="space-y-4">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Personal Information</h3>

                            <div className="grid grid-cols-3 gap-4 items-center">
                                <label className="text-sm font-semibold text-slate-600">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    disabled={!isEditing}
                                    value={profile.name || ''}
                                    onChange={handleChange}
                                    className={`col-span-2 px-3 py-2 rounded-lg border ${isEditing ? 'border-rose-300 bg-white' : 'border-transparent bg-transparent'}`}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4 items-center">
                                <label className="text-sm font-semibold text-slate-600">Phone</label>
                                <input
                                    type="text"
                                    name="phone"
                                    disabled={!isEditing}
                                    value={profile.phone || ''}
                                    onChange={handleChange}
                                    className={`col-span-2 px-3 py-2 rounded-lg border ${isEditing ? 'border-rose-300 bg-white' : 'border-transparent bg-transparent'}`}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4 items-center">
                                <label className="text-sm font-semibold text-slate-600">Gender</label>
                                <div className="col-span-2">
                                    {isEditing ? (
                                        <select
                                            name="gender"
                                            value={profile.gender || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 rounded-lg border border-rose-300 bg-white"
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    ) : (
                                        <span className="px-3 py-2 block">{profile.gender}</span>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4 items-center">
                                <label className="text-sm font-semibold text-slate-600">Address</label>
                                <textarea
                                    name="address"
                                    rows="2"
                                    disabled={!isEditing}
                                    value={profile.address || ''}
                                    onChange={handleChange}
                                    className={`col-span-2 px-3 py-2 rounded-lg border ${isEditing ? 'border-rose-300 bg-white' : 'border-transparent bg-transparent resize-none'}`}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Professional Details</h3>

                            <div className="grid grid-cols-3 gap-4 items-center">
                                <label className="text-sm font-semibold text-slate-600">Specialization</label>
                                <input
                                    type="text"
                                    name="specialization"
                                    disabled={!isEditing}
                                    value={profile.specialization || ''}
                                    onChange={handleChange}
                                    className={`col-span-2 px-3 py-2 rounded-lg border ${isEditing ? 'border-rose-300 bg-white' : 'border-transparent bg-transparent'}`}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4 items-center">
                                <label className="text-sm font-semibold text-slate-600">Qualifications</label>
                                <input
                                    type="text"
                                    name="qualification"
                                    disabled={!isEditing}
                                    value={profile.qualification || ''}
                                    onChange={handleChange}
                                    className={`col-span-2 px-3 py-2 rounded-lg border ${isEditing ? 'border-rose-300 bg-white' : 'border-transparent bg-transparent'}`}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4 items-center">
                                <label className="text-sm font-semibold text-slate-600">Experience</label>
                                <input
                                    type="text"
                                    name="experience"
                                    disabled={!isEditing}
                                    value={profile.experience || ''}
                                    onChange={handleChange}
                                    className={`col-span-2 px-3 py-2 rounded-lg border ${isEditing ? 'border-rose-300 bg-white' : 'border-transparent bg-transparent'}`}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DoctorProfile;
