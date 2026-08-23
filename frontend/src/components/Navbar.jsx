import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Bus, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    const getNavLinks = () => {
        const guestLinks = [
            { name: 'Home', path: '/' },
            { name: 'Journeys', path: '/search' },
            { name: 'About', path: '/about' },
            { name: 'Contact', path: '/contact' },
            { name: 'Help', path: '/help' },
        ];

        if (!user) return guestLinks;

        if (user.role === 'admin') {
            return [
                { name: 'Dashboard', path: '/admin/dashboard' },
                { name: 'Users', path: '/admin/users' },
                { name: 'Role Requests', path: '/admin/role-requests' },
                { name: 'Reports', path: '/admin/reports' },
                { name: 'Help', path: '/help' },
            ];
        }

        if (user.role === 'operator') {
            return [
                { name: 'Dashboard', path: '/operator/dashboard' },
                { name: 'Schedules', path: '/operator/schedules' },
                { name: 'Help', path: '/help' },
            ];
        }

        return [
            { name: 'Home', path: '/passenger' },
            { name: 'Search', path: '/search' },
            { name: 'My Bookings', path: '/my-bookings' },
            { name: 'Profile', path: '/passenger/profile' },
            { name: 'Help', path: '/help' },
        ];
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white/80 dark:bg-slate-900/70 backdrop-blur-2xl border-b border-slate-200/80 dark:border-white/10 sticky top-0 z-50 transition-all duration-300 shadow-md dark:shadow-2xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    <div className="flex items-center">
                        <Link to={user ? (user.role === 'passenger' ? '/passenger' : `/${user.role}/dashboard`) : "/"} className="flex items-center gap-3 group">
                            <div className="bg-gradient-to-tr from-cyan-500 to-indigo-500 p-2.5 rounded-2xl group-hover:scale-105 transition-transform duration-300 shadow-lg shadow-cyan-500/30">
                                <Bus className="text-white" size={24} />
                            </div>
                            <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-slate-900 via-cyan-800 to-indigo-700 dark:from-white dark:via-cyan-100 dark:to-cyan-400 bg-clip-text text-transparent">
                                Ride<span className="text-cyan-500 dark:text-cyan-400">Smart</span>
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-6">
                        {getNavLinks().map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="text-slate-700 dark:text-gray-300 hover:text-cyan-600 dark:hover:text-cyan-300 font-semibold transition-colors text-xs uppercase tracking-widest hover:scale-105 transform duration-200"
                            >
                                {link.name}
                            </Link>
                        ))}

                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl text-slate-600 dark:text-gray-300 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-all border-l border-slate-200 dark:border-white/10 pl-6 ml-2 flex items-center justify-center"
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                            aria-label="Toggle Theme"
                        >
                            {theme === 'dark' ? <Sun size={19} className="text-amber-400" /> : <Moon size={19} className="text-indigo-600" />}
                        </button>

                        {user ? (
                            <div className="flex items-center gap-4 ml-4 pl-4 border-l border-slate-200 dark:border-white/10">
                                <div className="text-right">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{user.name.split(' ')[0]}</p>
                                        <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                            user.role === 'admin' ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30' :
                                            user.role === 'operator' ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30' :
                                            'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-xl text-slate-500 dark:text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                                    title="Logout"
                                >
                                    <LogOut size={18} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4 ml-4">
                                <Link to="/login" className="text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white font-bold text-sm">
                                    Login
                                </Link>
                                <Link to="/register" className="btn-primary py-2.5 px-6 text-sm font-bold shadow-lg shadow-cyan-500/30">
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button & Toggle */}
                    <div className="md:hidden flex items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            {theme === 'dark' ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-indigo-600" />}
                        </button>
                        <button onClick={() => setIsOpen(!isOpen)} className="text-slate-700 dark:text-gray-300 p-2">
                            {isOpen ? <X size={26} /> : <Menu size={26} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-t border-slate-200 dark:border-white/10 py-5 px-6 space-y-4 animate-in slide-in-from-top duration-300">
                    {getNavLinks().map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className="block text-slate-800 dark:text-gray-200 hover:text-cyan-600 dark:hover:text-cyan-400 font-bold text-base"
                            onClick={() => setIsOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <hr className="border-slate-200 dark:border-white/10" />
                    {user ? (
                        <button onClick={handleLogout} className="text-rose-600 dark:text-rose-400 font-bold text-base w-full text-left">Logout</button>
                    ) : (
                        <div className="space-y-4 pt-2">
                            <Link to="/login" className="block text-slate-700 dark:text-gray-300 font-bold text-base" onClick={() => setIsOpen(false)}>Login</Link>
                            <Link to="/register" className="btn-primary block text-center py-3 font-bold" onClick={() => setIsOpen(false)}>Sign Up</Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
