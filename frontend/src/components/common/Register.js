import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    gender: 'male',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient',
    // Patient specific
    age: '',
    // Doctor specific
    qualification: '',
    specialization: '',
    experience: '',
    // Lab specific
    labname: '',
    licenseno: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    let finalData = { ...formData };

    // Auto-add 'Dr.' honorific for doctors if missing
    if (formData.role === 'doctor') {
      let cleanName = formData.name.trim();
      if (!cleanName.toLowerCase().startsWith('dr.') && !cleanName.toLowerCase().startsWith('dr ')) {
        finalData.name = `Dr. ${cleanName}`;
      }
    }

    try {
      const response = await fetch('http://localhost:5000/heart/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalData),
      });

      const data = await response.json();
      if (response.ok) {
        alert("Registration successful!");
        navigate('/login');
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen py-20 px-6 lg:px-8 bg-slate-50 text-slate-900 selection:bg-rose-100 selection:text-rose-900">
      <Link to="/" className="fixed top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-rose-600 font-black text-xs uppercase tracking-widest transition-all group">
        <span className="text-lg group-hover:-translate-x-1 transition-transform">←</span>
        Back to Home
      </Link>

      <div className="sm:mx-auto sm:w-full sm:max-w-2xl animate-fade-in">
        <div className="text-center mb-12">
          <div className="h-16 w-16 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-rose-600/30 mx-auto mb-6">
            <span className="material-icons text-3xl">favorite</span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Join HeartSense
          </h2>
          <p className="mt-3 text-sm font-bold text-slate-500 uppercase tracking-widest">
            Start your journey towards better heart health
          </p>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6" onSubmit={handleSubmit}>
            <div className="col-span-full space-y-2">
              <label htmlFor="role" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                Register As
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50 appearance-none"
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="lab">Lab Technician</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="name" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                {formData.role === 'lab' ? 'Lab Lead Name' : 'Full Name'}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50 placeholder:text-slate-300"
                placeholder="John Doe"
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50 placeholder:text-slate-300"
                placeholder="name@example.com"
                onChange={handleChange}
              />
            </div>

            {formData.role === 'patient' && (
              <div className="space-y-2">
                <label htmlFor="age" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Age</label>
                <input id="age" name="age" type="number" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="25" onChange={handleChange} />
              </div>
            )}

            {formData.role === 'doctor' && (
              <>
                <div className="space-y-2">
                  <label htmlFor="qualification" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Qualification</label>
                  <input id="qualification" name="qualification" type="text" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="MBBS, MD" onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="specialization" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Specialization</label>
                  <input id="specialization" name="specialization" type="text" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="Cardiologist" onChange={handleChange} />
                </div>
              </>
            )}

            {formData.role === 'lab' && (
              <div className="space-y-2">
                <label htmlFor="labname" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Lab Name</label>
                <input id="labname" name="labname" type="text" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="City Diagnostic" onChange={handleChange} />
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="phone" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
              <input id="phone" name="phone" type="tel" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="Contact number" onChange={handleChange} />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Gender</label>
              <div className="flex items-center gap-6 h-[60px]">
                {['male', 'female'].map(g => (
                  <label key={g} className="flex items-center cursor-pointer group">
                    <input name="gender" type="radio" value={g} checked={formData.gender === g} onChange={handleChange} className="w-4 h-4 text-rose-500 border-slate-300 focus:ring-rose-500" />
                    <span className="ml-2 text-sm font-bold text-slate-600 uppercase tracking-widest">{g}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="col-span-full space-y-2">
              <label htmlFor="address" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Address</label>
              <textarea id="address" name="address" rows={2} required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="Current residential address" onChange={handleChange} />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <input id="password" name="password" type="password" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="••••••••" onChange={handleChange} />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
              <input id="confirmPassword" name="confirmPassword" type="password" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50" placeholder="••••••••" onChange={handleChange} />
            </div>

            <div className="col-span-full pt-4">
              <button
                type="submit"
                className="w-full h-14 bg-rose-600 text-white text-base font-black rounded-2xl hover:bg-slate-900 hover:shadow-2xl hover:shadow-rose-600/30 transition-all active:scale-95 flex items-center justify-center uppercase tracking-widest"
              >
                Create Professional Account
              </button>
            </div>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-50 text-center">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">
              Already have an account?{' '}
              <Link to="/login" className="text-rose-600 hover:text-rose-700 transition-colors font-black">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Register
