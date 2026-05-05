import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { MapPin, Clock } from 'lucide-react';
import { format } from 'date-fns';

const Routes = () => {
    const navigate = useNavigate();
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRoutes();
    }, []);

    const fetchRoutes = async () => {
        try {
            const res = await api.get('/routes');
            setRoutes(res.data.routes);
        } catch (error) {
            console.error('Failed to fetch routes', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRouteClick = (fromId, toId) => {
        const date = format(new Date(), 'yyyy-MM-dd');
        navigate(`/search?from=${fromId}&to=${toId}&date=${date}`);
    };

    // Image fallback handler
    const handleImageError = (e) => {
        e.target.src = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=600';
        e.target.onerror = null;
    };

    if (loading) return (
        <div className="min-h-[60vh] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
    );

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Explore Our Routes</h1>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Discover all the destinations we connect. Choose your journey and travel with comfort and safety.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {routes.map((route) => (
                    <div
                        key={route.id}
                        onClick={() => handleRouteClick(route.from_location_id, route.to_location_id)}
                        className="glass-morphism rounded-2xl overflow-hidden cursor-pointer hover:border-primary-500 transition-all duration-300 group"
                    >
                        <div className="h-48 overflow-hidden relative">
                            <img
                                src={`https://source.unsplash.com/600x400/?sri lanka,${route.to_name}`} // Dynamic image based on destination
                                alt={`${route.from_name} to ${route.to_name}`}
                                onError={handleImageError}
                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent opacity-60"></div>
                            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                                <div className="text-white font-bold text-lg bg-black/30 backdrop-blur-sm px-3 py-1 rounded-lg">
                                    {route.distance_km} km
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">From</div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{route.from_name}</h3>
                                </div>
                                <div className="text-gray-500">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                    </svg>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">To</div>
                                    <h3 className="text-xl font-bold text-primary-400">{route.to_name}</h3>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-white dark:border-opacity-10">
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                    <Clock size={16} />
                                    <span>{Math.floor(route.duration_minutes / 60)}h {route.duration_minutes % 60}m</span>
                                </div>
                                <span className="text-sm font-semibold text-primary-500 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                    Book Now <MapPin size={14} />
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {routes.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No routes available at the moment.</p>
                </div>
            )}
        </div>
    );
};

export default Routes;
