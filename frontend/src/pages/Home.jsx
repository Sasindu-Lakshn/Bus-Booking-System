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

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [from, setFrom] = useState(null);
    const [to, setTo] = useState(null);
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [busType, setBusType] = useState('all');

    // Image fallback handler
    const handleImageError = (e) => {
        e.target.src = 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&q=80&w=600'; // Reliable fallback bus image
        e.target.onerror = null; // Prevent infinite loop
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
        { from: 'Colombo', to: 'Galle', price: 'Rs.700', image: ColomboGalle },
        { from: 'Vavuniya', to: 'Colombo', price: 'Rs.1350', image: VavuniyaColombo },
        { from: 'Kandy', to: 'Colombo', price: 'Rs.800', image: KandyColombo }
    ];

    return (
        <div className="flex flex-col">
            {/* Hero Section */}
            <section className="relative h-[650px] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src={HeroSection}
                        alt="Bus Hero"
                        onError={handleImageError}
                        className="w-full h-full object-cover transform scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-dark"></div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
                    <div className="text-center mb-12">
                        <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 drop-shadow-lg">
                            Book Your Intercity <span className="text-primary-400">Bus Tickets</span> Easily
                        </h1>
                        <p className="text-xl text-gray-200 max-w-2xl mx-auto">
                            Safe & Convenient Travel Anywhere in Sri Lanka. Experience the comfort of premium bus travel at affordable rates.
                        </p>
                    </div>

                    <div className="glass-morphism rounded-2xl p-6 md:p-8 max-w-5xl mx-auto shadow-2xl">
                        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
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
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">Departure Date</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        min={format(new Date(), 'yyyy-MM-dd')}
                                        className="input-field w-full"
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn-primary flex items-center justify-center gap-2 h-[42px] w-full">
                                <span>Search Buses</span>
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-gray-100 dark:bg-dark">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        <div className="glass-morphism p-8 rounded-2xl hover:border-primary-500 transition-all duration-300">
                            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Secure Booking</h3>
                            <p className="text-gray-600 dark:text-gray-400">Your payments and data are safe with our encrypted booking system.</p>
                        </div>
                        <div className="glass-morphism p-8 rounded-2xl hover:border-primary-500 transition-all duration-300">
                            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Instant Ticketing</h3>
                            <p className="text-gray-600 dark:text-gray-400">Get your ticket with a QR code immediately after successful payment.</p>
                        </div>
                        <div className="glass-morphism p-8 rounded-2xl hover:border-primary-500 transition-all duration-300">
                            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">24/7 Support</h3>
                            <p className="text-gray-600 dark:text-gray-400">Our dedicated support team is available round the clock to assist you.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Popular Routes */}
            <section className="py-20 bg-white dark:bg-dark-lighter">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Popular Routes</h2>
                            <p className="text-gray-600 dark:text-gray-400">Top destinations travelers are booking right now.</p>
                        </div>
                        <button
                            onClick={() => navigate('/routes')}
                            className="text-primary-500 hover:text-primary-400 font-semibold flex items-center gap-1 mt-4 md:mt-0"
                        >
                            View all routes
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {popularRoutes.map((route, index) => (
                            <div key={index} className="group relative overflow-hidden rounded-2xl cursor-pointer">
                                <img
                                    src={route.image}
                                    alt={route.from}
                                    onError={handleImageError}
                                    className="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-80"></div>
                                <div className="absolute bottom-0 left-0 p-6 w-full">
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <div className="text-sm text-primary-400 font-semibold mb-1">Fare starts at</div>
                                            <h3 className="text-xl font-bold text-white uppercase">{route.from} → {route.to}</h3>
                                        </div>
                                        <div className="text-2xl font-bold text-white">LKR {route.price}</div>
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
