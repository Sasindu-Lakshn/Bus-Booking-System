import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { format } from 'date-fns';
import { Bus, Clock, Calendar, Filter, ChevronRight, Check, ArrowRight, ShieldCheck, Wifi } from 'lucide-react';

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
        if (!selectedFilters.AC && !selectedFilters['Non-AC']) return true;
        if (selectedFilters.AC && schedule.type === 'AC') return true;
        if (selectedFilters['Non-AC'] && schedule.type === 'Non-AC') return true;
        return false;
    });

    if (loading) {
        return (
            <div className="min-h-[500px] flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
                <p className="mt-4 text-sm text-cyan-400 font-bold animate-pulse">Searching available buses...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Filters */}
                <div className="w-full md:w-64 space-y-6">
                    <div className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl p-6 border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl">
                        <div className="flex items-center gap-2 mb-6 border-b border-slate-200 dark:border-white/10 pb-4">
                            <Filter size={18} className="text-cyan-500 dark:text-cyan-400" />
                            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Filters</h3>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-xs font-extrabold text-cyan-600 dark:text-cyan-300 uppercase tracking-widest">Bus Type</h4>
                            <div className="space-y-2.5">
                                <button
                                    onClick={() => handleFilterChange('AC')}
                                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-bold transition-all text-sm ${selectedFilters.AC
                                            ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 border border-cyan-400/40'
                                            : 'bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                >
                                    <span>Air Conditioned (AC)</span>
                                    {selectedFilters.AC && <Check size={16} className="text-white" />}
                                </button>

                                <button
                                    onClick={() => handleFilterChange('Non-AC')}
                                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl font-bold transition-all text-sm ${selectedFilters['Non-AC']
                                            ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30 border border-cyan-400/40'
                                            : 'bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                >
                                    <span>Non-AC Bus</span>
                                    {selectedFilters['Non-AC'] && <Check size={16} className="text-white" />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results Area */}
                <div className="flex-grow">
                    <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center glass-morphism rounded-3xl p-6 border border-slate-200 dark:border-white/15 shadow-xl gap-4">
                        <div>
                            <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">Search Results</span>
                            <h2 className="text-2xl font-black bg-gradient-to-r from-slate-900 via-cyan-800 to-indigo-700 dark:from-white dark:via-cyan-100 dark:to-cyan-400 bg-clip-text text-transparent">
                                {filteredSchedules.length} {filteredSchedules.length === 1 ? 'Bus' : 'Buses'} Available
                            </h2>
                        </div>
                        <div className="flex items-center gap-2 bg-cyan-500/10 px-4 py-2 rounded-2xl border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 font-bold text-sm">
                            <Calendar size={16} className="text-cyan-500 dark:text-cyan-400" />
                            <span>{format(new Date(date), 'dd MMMM yyyy')}</span>
                        </div>
                    </div>

                    {filteredSchedules.length > 0 ? (
                        <div className="space-y-6">
                            {filteredSchedules.map((schedule) => (
                                <div key={schedule.id} className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl p-7 border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl hover:border-cyan-500/50 transition-all duration-300 group">
                                    <div className="flex flex-col lg:flex-row justify-between gap-6">
                                        <div className="flex-grow">
                                            <div className="flex items-center gap-3 mb-6">
                                                <span className="bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-extrabold px-3 py-1 rounded-full border border-cyan-500/30 uppercase tracking-wider">
                                                    {schedule.type}
                                                </span>
                                                <h3 className="font-extrabold text-xl text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors flex items-center gap-2">
                                                    <Bus size={20} className="text-cyan-500 dark:text-cyan-400" />
                                                    {schedule.bus_number}
                                                </h3>
                                            </div>

                                            <div className="grid grid-cols-3 gap-4 items-center max-w-lg">
                                                <div className="text-left">
                                                    <div className="text-3xl font-black text-slate-900 dark:text-white">{format(new Date(schedule.departure_datetime), 'HH:mm')}</div>
                                                    <div className="text-sm font-bold text-cyan-600 dark:text-cyan-400 mt-1">{schedule.from_name}</div>
                                                </div>

                                                <div className="flex flex-col items-center">
                                                    <div className="text-[11px] font-bold text-slate-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                                                        <Clock size={12} className="text-cyan-500 dark:text-cyan-400" />
                                                        {Math.floor(schedule.duration_minutes / 60)}h {schedule.duration_minutes % 60}m
                                                    </div>
                                                    <div className="w-full h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 rounded-full relative">
                                                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"></div>
                                                    </div>
                                                </div>

                                                <div className="text-right">
                                                    <div className="text-3xl font-black text-slate-900 dark:text-white">
                                                        {format(new Date(new Date(schedule.departure_datetime).getTime() + schedule.duration_minutes * 60000), 'HH:mm')}
                                                    </div>
                                                    <div className="text-sm font-bold text-cyan-600 dark:text-cyan-400 mt-1">{schedule.to_name}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col sm:flex-row lg:flex-col lg:items-end justify-between gap-4 border-t lg:border-t-0 border-slate-200 dark:border-white/10 pt-4 lg:pt-0">
                                            <div className="lg:text-right">
                                                <div className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider">Starting from</div>
                                                <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400">LKR {parseFloat(schedule.fare).toLocaleString()}</div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div className="text-sm">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${schedule.available_seats < 5 ? 'bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-500/30' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'}`}>
                                                        {schedule.available_seats} Seats left
                                                    </span>
                                                </div>
                                                <button
                                                    onClick={() => navigate(`/select-seats/${schedule.id}`)}
                                                    className="bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold text-sm py-3 px-6 rounded-2xl shadow-lg shadow-cyan-500/25 transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2"
                                                >
                                                    <span>Select Seats</span>
                                                    <ArrowRight size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-slate-200 dark:border-white/10 flex gap-6 text-xs text-slate-500 dark:text-gray-400 font-medium">
                                        <div className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400">
                                            <Wifi size={14} />
                                            <span>Free Wi-Fi & AC</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                            <ShieldCheck size={14} />
                                            <span>GPS Live Tracking</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="glass-morphism rounded-3xl p-12 text-center border border-slate-200 dark:border-white/15">
                            <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">No buses found for this date</h3>
                            <p className="text-slate-600 dark:text-gray-400 text-sm">Try choosing another departure date or destination.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchResults;
