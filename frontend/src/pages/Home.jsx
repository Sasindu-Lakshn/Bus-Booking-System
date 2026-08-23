import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ColomboGalle from '../assets/images/Bus01.jpg';
import VavuniyaColombo from '../assets/images/Bus02.jpg';
import KandyColombo from '../assets/images/Bus03.jpg';
import HeroSection from '../assets/images/HeroBus.jpg';

import LocationSearch from '../components/LocationSearch';
import AIChatbot from '../components/AIChatbot';
import { format } from 'date-fns';
import { Calendar, Search, ShieldCheck, Zap, Headphones, ArrowRight, Bus } from 'lucide-react';

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [from, setFrom] = useState(null);
    const [to, setTo] = useState(null);
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [busType, setBusType] = useState('all');

    // Image fallback handler
    const handleImageError = (e) => {
        e.target.src = 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=600';
        e.target.onerror = null;
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (!from || !to) return;

        const params = new URLSearchParams({
            from: from.id,
            to: to.id,
            date,
            type: busType !== 'all' ? busType : ''
        });
        navigate(`/search?${params.toString()}`);
    };

    const popularRoutes = [
        { from: 'Colombo', to: 'Galle', price: '700', image: ColomboGalle },
        { from: 'Vavuniya', to: 'Colombo', price: '1,350', image: VavuniyaColombo },
        { from: 'Kandy', to: 'Colombo', price: '800', image: KandyColombo }
    ];

    return (
        <div className="flex flex-col text-slate-900 dark:text-white transition-colors duration-300">
            {/* Hero Section */}
            <section className="relative min-h-[720px] flex items-center justify-center overflow-hidden py-16">
                <div className="absolute inset-0 z-0">
                    <img
                        src={HeroSection}
                        alt="Bus Hero"
                        onError={handleImageError}
                        className="w-full h-full object-cover transform scale-105 filter brightness-75"
                    />
                    {/* Deep Gradient Overlays for High Contrast */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#070913]/90 via-[#070913]/75 to-slate-50 dark:to-[#070913]"></div>
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/20 blur-[120px] pointer-events-none rounded-full"></div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-6 backdrop-blur-md shadow-lg shadow-cyan-500/10">
                            <Bus size={14} className="text-cyan-400" />
                            <span>Premium Intercity Bus Travel in Sri Lanka</span>
                        </div>
                        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-6 tracking-tight leading-tight">
                            Book Your Intercity <br className="hidden sm:block" />
                            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-lg">
                                Bus Tickets
                            </span> Easily
                        </h1>
                        <p className="text-base sm:text-lg text-gray-200 max-w-2xl mx-auto font-medium">
                            Safe & Convenient Travel Anywhere in Sri Lanka. Experience the comfort of luxury bus travel at affordable rates.
                        </p>
                    </div>

                    {/* Pop-Out Glassmorphism Search Box */}
                    <div className="bg-white/90 dark:bg-slate-900/85 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 max-w-5xl mx-auto border border-slate-200 dark:border-white/20 shadow-xl dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-slate-900/5 dark:ring-white/10 relative overflow-visible z-20">
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none overflow-hidden"></div>
                        
                        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end relative z-10">
                            <LocationSearch
                                label="From"
                                placeholder="Departure City"
                                value={from}
                                onChange={setFrom}
                            />
                            <LocationSearch
                                label="To"
                                placeholder="Destination City"
                                value={to}
                                onChange={setTo}
                            />

                            <div className="flex flex-col">
                                <label className="block text-xs font-bold text-cyan-600 dark:text-cyan-300 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                    <Calendar size={14} className="text-cyan-500 dark:text-cyan-400" />
                                    Departure Date
                                </label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    min={format(new Date(), 'yyyy-MM-dd')}
                                    className="w-full bg-slate-100 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white font-semibold py-3.5 px-4 rounded-2xl shadow-md dark:shadow-lg transition-all duration-300 outline-none text-sm cursor-pointer"
                                />
                            </div>

                            <button 
                                type="submit" 
                                className="w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-base py-3.5 px-6 rounded-2xl shadow-[0_0_25px_rgba(6,182,212,0.4)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] transform hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                            >
                                <Search size={18} />
                                <span>Search Buses</span>
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 relative border-t border-slate-200 dark:border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="glass-morphism p-8 rounded-3xl border border-slate-200 dark:border-white/10 hover:border-cyan-500/50 transition-all duration-300 group hover:-translate-y-1">
                            <div className="p-3.5 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 w-fit mb-5 group-hover:bg-cyan-500/20 transition-colors">
                                <ShieldCheck size={28} />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">Secure Booking</h3>
                            <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">Your payments and data are safe with our encrypted booking system.</p>
                        </div>
                        
                        <div className="glass-morphism p-8 rounded-3xl border border-slate-200 dark:border-white/10 hover:border-indigo-500/50 transition-all duration-300 group hover:-translate-y-1">
                            <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 w-fit mb-5 group-hover:bg-indigo-500/20 transition-colors">
                                <Zap size={28} />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">Instant Ticketing</h3>
                            <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">Get your ticket with a QR code immediately after successful payment.</p>
                        </div>

                        <div className="glass-morphism p-8 rounded-3xl border border-slate-200 dark:border-white/10 hover:border-purple-500/50 transition-all duration-300 group hover:-translate-y-1">
                            <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 w-fit mb-5 group-hover:bg-purple-500/20 transition-colors">
                                <Headphones size={28} />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">24/7 Customer Support</h3>
                            <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">Our dedicated support team is available round the clock to assist you.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular Routes */}
            <section className="py-20 relative border-t border-slate-200 dark:border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                        <div>
                            <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">Destinations</span>
                            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">Popular Routes</h2>
                            <p className="text-slate-600 dark:text-gray-400 text-sm mt-1">Top destinations travelers are booking right now.</p>
                        </div>
                        <button
                            onClick={() => navigate('/routes')}
                            className="text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 flex items-center gap-2 mt-4 md:mt-0 bg-cyan-500/10 hover:bg-cyan-500/20 px-4 py-2.5 rounded-xl border border-cyan-500/30 transition-all"
                        >
                            <span>View all routes</span>
                            <ArrowRight size={16} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {popularRoutes.map((route, index) => (
                            <div key={index} className="group relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl dark:shadow-2xl cursor-pointer hover:border-cyan-500/50 transition-all duration-500">
                                <img
                                    src={route.image}
                                    alt={route.from}
                                    onError={handleImageError}
                                    className="w-full h-72 object-cover transform group-hover:scale-110 transition-transform duration-700 filter brightness-90"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
                                <div className="absolute bottom-0 left-0 p-6 w-full">
                                    <div className="text-xs text-cyan-400 font-bold uppercase tracking-wider mb-1">Fare starts at</div>
                                    <div className="flex justify-between items-end">
                                        <h3 className="text-xl font-extrabold text-white tracking-tight">{route.from} <span className="text-cyan-400">→</span> {route.to}</h3>
                                        <div className="text-xl font-black text-cyan-300">LKR {route.price}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <AIChatbot />
        </div>
    );
};

export default Home;
