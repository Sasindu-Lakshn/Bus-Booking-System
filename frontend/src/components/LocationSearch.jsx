import React, { useState, useEffect, useRef } from 'react';
import api from '../api/api';


const LocationSearch = ({ label, placeholder, value, onChange, icon: Icon }) => {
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
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-1">{label}</label>
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                    onFocus={() => query.length >= 2 && setIsOpen(true)}
                    placeholder={placeholder}
                    className="input-field w-full"
                />
            </div>

            {isOpen && (
                <div className="absolute z-10 w-full mt-1 glass-morphism rounded-lg shadow-xl max-h-60 overflow-auto">
                    {loading ? (
                        <div className="p-4 text-center text-sm text-gray-400">Loading...</div>
                    ) : suggestions.length > 0 ? (
                        suggestions.map((loc) => (
                            <button
                                key={loc.id}
                                onClick={() => handleSelect(loc)}
                                className="w-full text-left px-4 py-3 hover:bg-primary-500 hover:bg-opacity-20 transition-colors flex items-center gap-3"
                            >
                                <div>
                                    <div className="text-white font-medium">{loc.name}</div>
                                    <div className="text-xs text-gray-400">{loc.district}</div>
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
