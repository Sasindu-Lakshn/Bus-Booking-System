import React, { useState, useEffect, useRef } from 'react';
import api from '../api/api';
import { MapPin, Navigation } from 'lucide-react';

const LocationSearch = ({ label, placeholder, value, onChange }) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    useEffect(() => {
        if (value) {
            setQuery(value.name);
        }
    }, [value]);

    const handleSearch = async (val) => {
        setQuery(val);
        if (val.length < 2) {
            setSuggestions([]);
            return;
        }

        setLoading(true);
        try {
            const res = await api.get(`/locations/search?query=${val}`);
            setSuggestions(res.data.locations);
            setIsOpen(true);
        } catch (error) {
            console.error('Error fetching locations', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (loc) => {
        setQuery(loc.name);
        onChange(loc);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <label className="block text-xs font-bold text-cyan-300 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <MapPin size={14} className="text-cyan-400" />
                {label}
            </label>
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                    placeholder={placeholder}
                    className="w-full bg-slate-900/80 backdrop-blur-xl border border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-white placeholder-gray-400 font-semibold py-3.5 px-4 rounded-2xl shadow-lg transition-all duration-300 outline-none text-sm"
                />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-slate-900/95 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl max-h-60 overflow-auto divide-y divide-white/5 animate-in fade-in duration-200">
                    {loading ? (
                        <div className="p-4 text-center text-sm text-cyan-400 font-medium animate-pulse">Searching locations...</div>
                    ) : suggestions.length > 0 ? (
                        suggestions.map((loc) => (
                            <button
                                key={loc.id}
                                onClick={() => handleSelect(loc)}
                                className="w-full text-left px-4 py-3 hover:bg-cyan-500/20 transition-all flex items-center gap-3 group"
                            >
                                <div className="p-2 rounded-xl bg-white/5 group-hover:bg-cyan-500/30 text-cyan-400 transition-colors">
                                    <Navigation size={14} />
                                </div>
                                <div>
                                    <div className="text-white font-bold text-sm group-hover:text-cyan-300 transition-colors">{loc.name}</div>
                                    <div className="text-xs text-gray-400">{loc.district} District</div>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="p-4 text-center text-sm text-gray-400">No locations found</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default LocationSearch;
