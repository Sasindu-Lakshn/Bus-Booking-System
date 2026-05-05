import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/api';

import { format } from 'date-fns';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const date = searchParams.get('date') || format(new Date(), 'yyyy-MM-dd');
    const type = searchParams.get('type');

    useEffect(() => {
        fetchSchedules();
    }, [searchParams]);

    const fetchSchedules = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/schedules/search?${searchParams.toString()}`);
            setSchedules(res.data.schedules);
            setError(null);
        } catch (err) {
            setError('Failed to fetch schedules. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const [selectedFilters, setSelectedFilters] = useState({
        AC: false,
        'Non-AC': false
    });

    const handleFilterChange = (type) => {
        setSelectedFilters(prev => ({
            ...prev,
            [type]: !prev[type]
        }));
    };

    const filteredSchedules = schedules.filter(schedule => {
        // If no filters selected, show all
        if (!selectedFilters.AC && !selectedFilters['Non-AC']) return true;

        // Show if matches selected filter
        if (selectedFilters.AC && schedule.type === 'AC') return true;
        if (selectedFilters['Non-AC'] && schedule.type === 'Non-AC') return true;

        return false;
    });

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Filters */}
                <div className="w-full md:w-64 space-y-6">
                    <div className="glass-morphism rounded-2xl p-6">
                        <div className="flex items-center gap-2 mb-6">
                            <h3 className="font-bold text-lg">Filters</h3>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Bus Type</h4>
                            <div className="space-y-2">
                                <button
                                    onClick={() => handleFilterChange('AC')}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${selectedFilters.AC
                                            ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                            : 'bg-dark-lightest text-gray-400 hover:bg-dark-lighter'
                                        }`}
                                >
                                    <span className="font-medium">AC</span>
                                    {selectedFilters.AC && <span className="text-xl">✓</span>}
                                </button>

                                <button
                                    onClick={() => handleFilterChange('Non-AC')}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${selectedFilters['Non-AC']
                                            ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                            : 'bg-dark-lightest text-gray-400 hover:bg-dark-lighter'
                                        }`}
                                >
                                    <span className="font-medium">Non-AC</span>
                                    {selectedFilters['Non-AC'] && <span className="text-xl">✓</span>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results Area */}
                <div className="flex-grow">
                    <div className="mb-6 flex justify-between items-center">
                        <h2 className="text-2xl font-bold">
                            {filteredSchedules.length} Buses found
                        </h2>
                        <div className="text-gray-400">
                            {format(new Date(date), 'dd MMMM yyyy')}
                        </div>
                    </div>

                    {filteredSchedules.length > 0 ? (
                        <div className="space-y-4">
                            {filteredSchedules.map((schedule) => (
                                <div key={schedule.id} className="glass-morphism rounded-2xl p-6 hover:border-primary-500 transition-all group">
                                    <div className="flex flex-col md:flex-row justify-between gap-6">
                                        <div className="flex-grow">
                                            <div className="flex items-center gap-2 mb-4">
                                                <span className="bg-primary-500 bg-opacity-10 text-primary-400 text-xs font-bold px-2 py-1 rounded">
                                                    {schedule.type}
                                                </span>
                                                <h3 className="font-bold text-xl">{schedule.bus_number}</h3>
                                            </div>

                                            <div className="grid grid-cols-3 gap-4 items-center max-w-md">
                                                <div className="text-center md:text-left">
                                                    <div className="text-2xl font-bold">{format(new Date(schedule.departure_datetime), 'HH:mm')}</div>
                                                    <div className="text-sm text-gray-400">{schedule.from_name}</div>
                                                </div>
                                                <div className="flex flex-col items-center">
                                                    <div className="text-xs text-gray-500 mb-1">{Math.floor(schedule.duration_minutes / 60)}h {schedule.duration_minutes % 60}m</div>
                                                    <div className="w-full h-px bg-gray-700 relative">
                                                    </div>
                                                </div>
                                                <div className="text-center md:text-right">
                                                    <div className="text-2xl font-bold">{format(new Date(new Date(schedule.departure_datetime).getTime() + schedule.duration_minutes * 60000), 'HH:mm')}</div>
                                                    <div className="text-sm text-gray-400">{schedule.to_name}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col md:items-end justify-between gap-4">
                                            <div className="text-right">
                                                <div className="text-sm text-gray-400">Starting from</div>
                                                <div className="text-3xl font-bold text-primary-500">LKR {schedule.fare}</div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-sm text-right">
                                                    <div className={`${schedule.available_seats < 5 ? 'text-red-400' : 'text-green-400'}`}>
                                                        {schedule.available_seats} Seats left
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => navigate(`/select-seats/${schedule.id}`)}
                                                    className="btn-primary"
                                                >
                                                    Select Seats
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-white border-opacity-5 flex gap-6 text-sm text-gray-400">
                                        <div className="flex items-center gap-1">
                                            {schedule.type}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            Live Tracking
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="glass-morphism rounded-2xl p-12 text-center">
                            <h3 className="text-xl font-bold mb-2">No buses found</h3>
                            <p className="text-gray-400">Try changing your search criteria or date.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchResults;
