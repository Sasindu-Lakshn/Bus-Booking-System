import React, { useState, useEffect, useRef } from 'react';
import api from '../api/api';
import { MapPin, Navigation, Compass } from 'lucide-react';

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
        <div className="relative z-30" ref={wrapperRef}>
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
                    className="w-full bg-[#0b1329] backdrop-blur-xl border border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/30 text-white placeholder-gray-400 font-bold py-3.5 px-4 rounded-2xl shadow-xl transition-all duration-300 outline-none text-sm"
                />
            </div>

            {/* High-contrast floating glass dropdown */}
            {isOpen && (
                <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-[#090f23]/95 backdrop-blur-2xl border border-cyan-500/40 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] max-h-64 overflow-auto p-1.5 animate-in fade-in zoom-in-95 duration-150">
                    {loading ? (
                        <div className="p-4 text-center text-xs font-bold text-cyan-400 animate-pulse flex items-center justify-center gap-2">
                            <Compass size={16} className="animate-spin text-cyan-400" />
                            <span>Searching destinations...</span>
                        </div>
                    ) : suggestions.length > 0 ? (
                        suggestions.map((loc) => (
                            <button
                                key={loc.id}
                                onClick={() => handleSelect(loc)}
                                className="w-full text-left px-3.5 py-3 rounded-xl hover:bg-gradient-to-r hover:from-cyan-500/20 hover:to-indigo-500/20 hover:border hover:border-cyan-500/30 transition-all flex items-center justify-between group my-0.5 border border-transparent"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-xl bg-cyan-500/10 group-hover:bg-cyan-500/30 text-cyan-400 transition-colors">
                                        <Navigation size={14} />
                                    </div>
                                    <div className="text-white font-extrabold text-sm group-hover:text-cyan-300 transition-colors">
                                        {loc.name}
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20 group-hover:border-cyan-400/40">
                                    {loc.district} District
                                </span>
                            </button>
                        ))
                    ) : (
                        <div className="p-4 text-center text-xs font-semibold text-gray-400">No destinations found</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default LocationSearch;
