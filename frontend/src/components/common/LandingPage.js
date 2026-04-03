import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden selection:bg-rose-100 selection:text-rose-900">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 h-24 flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-2 group">
                        <span className="text-3xl text-rose-600 group-hover:scale-110 transition-transform"><span className="material-icons">favorite</span></span>
                        <span className="text-2xl font-black tracking-tight text-slate-900">Heart<span className="text-rose-600">Sense</span></span>
                    </Link>

                    <div className="hidden md:flex items-center gap-10 text-sm font-bold text-slate-600 uppercase tracking-widest">
                        <a href="#home" className="hover:text-rose-600 transition-colors">Home</a>
                        <a href="#about" className="hover:text-rose-600 transition-colors">About Us</a>
                        <a href="#services" className="hover:text-rose-600 transition-colors">Services</a>
                        <a href="#contact" className="hover:text-rose-600 transition-colors">Contact</a>
                    </div>

                    <div className="flex items-center gap-6">
                        <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-rose-600 transition-colors uppercase tracking-widest">Sign In</Link>
                        <Link to="/register" className="h-12 px-8 bg-slate-900 text-white text-[11px] font-black uppercase tracking-widest rounded-lg hover:bg-rose-600 hover:shadow-lg hover:shadow-rose-600/30 transition-all active:scale-95 flex items-center">
                            Portal Access
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header id="home" className="pt-32 pb-20 relative bg-white">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[85vh]">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-6xl md:text-7xl lg:text-[5.5rem] font-black text-slate-900 tracking-tighter leading-[1.05] mb-8">
                            Get <span className="text-rose-600">pumped up</span><br />about Heart
                        </h1>
                        <p className="text-lg text-slate-500 font-medium mb-12 max-w-lg leading-relaxed">
                            We provide the highest level of medical care in cardiology, incorporating the latest technology and top-tier specialists to ensure your cardiovascular health is in perfect rhythm.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link to="/register" className="h-16 px-10 bg-rose-600 text-white text-xs font-black uppercase tracking-widest rounded-xl shadow-xl shadow-rose-600/30 hover:bg-slate-900 transition-colors flex items-center justify-center gap-3">
                                Discover More <span className="material-icons text-sm">arrow_forward</span>
                            </Link>
                            <a href="#about" className="h-16 px-10 bg-white text-slate-900 border-2 border-slate-100 text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center">
                                Our Services
                            </a>
                        </div>
                    </motion.div>
                    
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1 }}
                        className="relative flex justify-center lg:justify-end"
                    >
                        {/* Decorative background circle */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-rose-50 rounded-full -z-10 blur-3xl opacity-50"></div>
                        
                        <div className="relative rounded-[3rem] overflow-hidden border-[12px] border-white shadow-2xl shadow-slate-200/50 relative z-10 w-full max-w-lg h-[600px]">
                            <Swiper
                                modules={[Autoplay, EffectFade]}
                                spaceBetween={0}
                                slidesPerView={1}
                                autoplay={{ delay: 3500, disableOnInteraction: false }}
                                effect="fade"
                                className="w-full h-full"
                            >
                                <SwiperSlide>
                                    <img src="/images/doctor_hero.png" alt="Cardiologist 1" className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000" />
                                </SwiperSlide>
                                <SwiperSlide>
                                    <img src="/images/doctor_hero_2.png" alt="Cardiologist 2" className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000" />
                                </SwiperSlide>
                                <SwiperSlide>
                                    <img src="/images/patient_care.png" alt="Patient Consultation" className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000" />
                                </SwiperSlide>
                            </Swiper>
                        </div>

                        {/* Floating Patient Satisfaction Card */}
                        <div className="absolute bottom-10 -left-10 bg-white p-6 rounded-3xl shadow-xl border border-slate-100 animate-bounce-slow z-30">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500">
                                    <span className="material-icons">verified</span>
                                </div>
                                <div>
                                    <p className="text-xl font-black text-slate-900">4.9/5</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient Rating</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </header>

            {/* Red Appointment Band */}
            <section className="bg-rose-600 py-16 relative z-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col xl:flex-row items-center justify-between gap-10">
                        <div className="text-center xl:text-left">
                            <h3 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-2">Book Your Appointment Today!</h3>
                            <p className="text-rose-200 font-medium">Skip the waiting room. Schedule your premium consultation directly.</p>
                        </div>
                        <div className="flex flex-col sm:flex-row w-full xl:w-auto gap-4">
                            <input type="text" placeholder="Your Name" className="w-full sm:w-56 lg:w-64 h-16 px-6 rounded-xl bg-white/10 border border-rose-400 text-white placeholder-rose-200 text-sm font-bold outline-none focus:bg-white focus:text-slate-900 transition-colors" />
                            <input type="email" placeholder="Your Email" className="w-full sm:w-56 lg:w-64 h-16 px-6 rounded-xl bg-white/10 border border-rose-400 text-white placeholder-rose-200 text-sm font-bold outline-none focus:bg-white focus:text-slate-900 transition-colors" />
                            <Link to="/register" className="h-16 px-10 bg-white text-rose-600 text-[11px] font-black uppercase tracking-widest rounded-xl shadow-xl hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center whitespace-nowrap active:scale-95">
                                Book Now
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Choose Us & Patient Image Split */}
            <section id="about" className="py-32 bg-slate-50 overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-rose-500 mb-4 block">Our Excellence</span>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-8">
                            Few Reason Why You <br />Should Choose Us
                        </h2>
                        <p className="text-slate-500 font-medium mb-12 leading-relaxed text-lg">
                            Our board-certified cardiologists utilize the most advanced diagnostic tools available. By incorporating the latest clinical technology for over 30 years, patients can expect faster diagnosis, which allows practitioners to start intervention therapies much sooner for better long-term outcomes.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                            <div className="group">
                                <div className="h-16 w-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:border-rose-500 transition-colors">
                                    <span className="material-icons text-rose-500 text-2xl">science</span>
                                </div>
                                <h4 className="text-xl font-black text-slate-900 mb-2">Advanced Labs</h4>
                                <p className="text-sm text-slate-500 font-medium leading-relaxed">State-of-the-art diagnostic facilities analyzing complex bio-metrics.</p>
                            </div>
                            <div className="group">
                                <div className="h-16 w-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:border-rose-500 transition-colors">
                                    <span className="material-icons text-rose-500 text-2xl">medical_information</span>
                                </div>
                                <h4 className="text-xl font-black text-slate-900 mb-2">Expert Team</h4>
                                <p className="text-sm text-slate-500 font-medium leading-relaxed">Top-tier cardiologists with decades of surgical experience.</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-12 mt-16 pt-12 border-t border-slate-200">
                            <div>
                                <p className="text-5xl font-black text-rose-600 tracking-tighter mb-2">98<span className="text-3xl">%</span></p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest max-w-[100px]">Clinical Accuracy</p>
                            </div>
                            <div>
                                <p className="text-5xl font-black text-slate-900 tracking-tighter mb-2">15<span className="text-3xl text-rose-600">k+</span></p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest max-w-[100px]">Successful Outcomes</p>
                            </div>
                            <div>
                                <p className="text-5xl font-black text-slate-900 tracking-tighter mb-2">40<span className="text-3xl text-rose-600">+</span></p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest max-w-[100px]">Expert Specialists</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[120%] bg-white rounded-full -z-10 rotate-12 skew-x-12 shadow-sm border border-slate-100"></div>
                        <div className="rounded-[3rem] overflow-hidden shadow-2xl border-[8px] border-slate-50 ring-1 ring-slate-200 bg-white min-h-[500px]">
                            <img src="/images/patient_care.png" alt="Patient Care" className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000" />
                        </div>

                        {/* Floating Experience Badge */}
                        <div className="absolute -right-6 bottom-32 bg-slate-900 p-8 rounded-3xl shadow-2xl z-30">
                            <p className="text-5xl font-black text-white text-center mb-1">30<span className="text-rose-500">+</span></p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mt-3">Years of<br />Excellence</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Services Solutions Grid */}
            <section id="services" className="py-32 bg-white text-center">
                <div className="max-w-7xl mx-auto px-6">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 block">What We Offer</span>
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-20 max-w-2xl mx-auto">
                        Heart Care Based Solutions For Your Health
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { title: 'Heart Surgery', icon: 'favorite', desc: 'Minimally invasive operational techniques for rapid recovery.' },
                            { title: 'Valve Diseases', icon: 'monitor_heart', desc: 'Expert diagnosis and treatment for all arterial valve conditions.' },
                            { title: 'AI Diagnostics', icon: 'biotech', desc: 'Predictive neural networks determining precise cardiovascular anomalies.' },
                            { title: 'Heart Transplant', icon: 'medical_services', desc: 'World-class transplantation services and post-op care.' }
                        ].map((svc, idx) => (
                            <div key={idx} className="bg-slate-50 p-10 rounded-[2.5rem] border border-transparent hover:border-slate-200 hover:bg-white hover:shadow-2xl transition-all duration-300 group text-left">
                                <div className="h-20 w-20 bg-white shadow-sm border border-slate-100 rounded-2xl flex items-center justify-center text-slate-300 mb-8 group-hover:bg-rose-600 group-hover:border-rose-600 group-hover:text-white transition-all duration-500 group-hover:-translate-y-2">
                                    <span className="material-icons text-4xl">{svc.icon}</span>
                                </div>
                                <h4 className="text-xl font-black text-slate-900 mb-4 tracking-tight group-hover:text-rose-600 transition-colors">{svc.title}</h4>
                                <p className="text-sm text-slate-500 font-medium leading-relaxed">{svc.desc}</p>
                                
                                <div className="mt-8 flex items-center text-[10px] font-black uppercase tracking-widest text-slate-300 group-hover:text-slate-900 transition-colors cursor-pointer group/btn">
                                    Learn More 
                                    <span className="material-icons text-sm ml-2 group-hover/btn:ml-4 transition-all">arrow_forward</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact / CTA */}
            <section id="contact" className="py-24 bg-slate-900 relative overflow-hidden">
                {/* Decorative background circle */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-rose-600 rounded-full blur-[150px] opacity-40 translate-x-1/2 -translate-y-1/2"></div>
                
                <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
                    <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-8">Ready to revolutionize your cardiac care?</h2>
                    <p className="text-lg text-slate-400 font-medium mb-12">Join thousands of patients receiving predictive, professional heart care.</p>
                    <Link to="/register" className="h-16 px-12 bg-rose-600 text-white text-xs font-black uppercase tracking-widest rounded-xl shadow-xl shadow-rose-600/20 hover:bg-white hover:text-slate-900 transition-all inline-flex items-center justify-center w-full sm:w-auto hover:scale-105 active:scale-95">
                        Start Your Journey Now
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-950 py-20 px-6">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-slate-800 pb-16">
                    <div className="md:col-span-2">
                        <Link to="/" className="flex items-center gap-2 mb-6">
                            <span className="text-3xl text-rose-600"><span className="material-icons">favorite</span></span>
                            <span className="text-2xl font-black tracking-tight text-white">Heart<span className="text-rose-600">Sense</span></span>
                        </Link>
                        <p className="text-sm font-medium text-slate-500 leading-relaxed max-w-sm">
                            Advanced cardiovascular technology combined with world-renowned specialists to deliver the highest standard of heart care.
                        </p>
                    </div>
                    
                    <div>
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-300 mb-6">Quick Links</h4>
                        <ul className="space-y-4 text-sm font-bold text-slate-500">
                            <li><a href="#about" className="hover:text-rose-500 transition-colors">About Us</a></li>
                            <li><a href="#services" className="hover:text-rose-500 transition-colors">Our Services</a></li>
                            <li><Link to="/login" className="hover:text-rose-500 transition-colors">Patient Portal</Link></li>
                        </ul>
                    </div>
                    
                    <div>
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-300 mb-6">Contact</h4>
                        <ul className="space-y-4 text-sm font-bold text-slate-500">
                            <li>Emergency: 911</li>
                            <li>Support: +1 (800) HEART-US</li>
                            <li>New York, NY 10001</li>
                        </ul>
                    </div>
                </div>
                
                <div className="max-w-7xl mx-auto text-center mt-12 pb-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">
                        © 2026 HeartSense Medical Solutions. All Rights Reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
