import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/heart/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                alert("Login successful!");
                if (data.user.role === 'patient') {
                    window.location.href = '/dashboard';
                } else if (data.user.role === 'admin') {
                    window.location.href = '/admin';
                } else if (data.user.role === 'doctor') {
                    window.location.href = '/doctor';
                } else if (data.user.role === 'lab') {
                    window.location.href = '/lab';
                } else {
                    window.location.href = '/';
                }
            } else {
                alert(data.message || "Login failed");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Something went wrong");
        }
    };

    return (
        <div className="min-h-screen flex flex-col justify-center py-20 px-6 lg:px-8 bg-slate-50 text-slate-900 selection:bg-rose-100 selection:text-rose-900">
            <Link to="/" className="fixed top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-rose-600 font-black text-xs uppercase tracking-widest transition-all group">
                <span className="text-lg group-hover:-translate-x-1 transition-transform">←</span>
                Back to Home
            </Link>

            <div className="sm:mx-auto sm:w-full sm:max-w-md animate-fade-in">
                <div className="text-center mb-12">
                    <div className="h-16 w-16 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-rose-600/30 mx-auto mb-6">
                        <span className="material-icons text-3xl">favorite</span>
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                        Welcome Back
                    </h2>
                    <p className="mt-3 text-sm font-bold text-slate-500 uppercase tracking-widest">
                        Securely access your heart health portal
                    </p>
                </div>

                <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100">
                    <form className="space-y-8" onSubmit={handleSubmit}>
                        <div className="space-y-2">
                            <label htmlFor="email" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                                Email Address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50 placeholder:text-slate-300 placeholder:font-bold"
                                placeholder="name@example.com"
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="block text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="w-full px-5 py-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none transition-all font-bold text-slate-900 bg-slate-50/50 placeholder:text-slate-300 placeholder:font-bold"
                                placeholder="••••••••"
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full h-14 bg-rose-600 text-white text-base font-black rounded-2xl hover:bg-slate-900 hover:shadow-2xl hover:shadow-rose-600/20 transition-all active:scale-95 flex items-center justify-center"
                        >
                            Sign In to Portal
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-50 text-center">
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wide">
                            New to HeartSense?{' '}
                            <Link to="/register" className="text-rose-600 hover:text-slate-900 transition-colors font-black">
                                Create an account
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login;
