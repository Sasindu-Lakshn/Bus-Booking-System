import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Bus, ChevronDown, Sun, Moon } from 'lucide-react';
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
                { name: 'Manifest', path: '/operator/manifest' },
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
        <nav className="bg-white dark:bg-dark border-b border-gray-200 dark:border-white dark:border-opacity-5 sticky top-0 z-50 backdrop-blur-md bg-opacity-80 dark:bg-opacity-80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20">
                    <div className="flex items-center">
                        <Link to={user ? (user.role === 'passenger' ? '/passenger' : `/${user.role}/dashboard`) : "/"} className="flex items-center gap-2 group">
                            <div className="bg-primary-500 p-2.5 rounded-xl group-hover:bg-primary-400 transition-colors shadow-lg shadow-primary-500/30">
                                <Bus className="text-white" size={26} />
                            </div>
                            <span className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                                Ride<span className="text-primary-500">Smart</span>
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-6">
                        {getNavLinks().map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="text-gray-700 dark:text-gray-300 hover:text-primary-500 font-medium transition-colors text-sm uppercase tracking-wider"
                            >
                                {link.name}
                            </Link>
                        ))}

                        <button
                            onClick={toggleTheme}
                            className="p-2 text-gray-600 dark:text-gray-400 hover:text-primary-500 transition-colors border-l border-gray-200 dark:border-white dark:border-opacity-10 pl-6 ml-2"
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        {user ? (
                            <div className="flex items-center gap-4 ml-4">
                                <div className="flex items-center gap-3 pl-4 border-l border-gray-300 dark:border-white dark:border-opacity-10">
                                    <div className="text-right">
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{user.name.split(' ')[0]}</p>
                                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${user.role === 'admin' ? 'bg-red-500 bg-opacity-20 text-red-400 border border-red-500' :
                                                user.role === 'operator' ? 'bg-blue-500 bg-opacity-20 text-blue-400 border border-blue-500' :
                                                    'bg-green-500 bg-opacity-20 text-green-400 border border-green-500'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-500 transition-colors"
                                        title="Logout"
                                    >
                                        <LogOut size={20} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link to="/login" className="text-gray-700 dark:text-gray-300 hover:text-primary-500 dark:hover:text-white font-medium">Login</Link>
                                <Link to="/register" className="btn-primary py-2 px-6">Sign Up</Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-300">
                            {isOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-dark-lighter border-t border-white border-opacity-5 py-4 px-4 space-y-4 animate-in slide-in-from-top duration-300">
                    {getNavLinks().map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className="block text-gray-300 hover:text-primary-500 font-medium text-lg"
                            onClick={() => setIsOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <hr className="border-white border-opacity-5" />
                    {user ? (
                        <>
                            <Link to="/my-bookings" className="block text-gray-300 font-medium" onClick={() => setIsOpen(false)}>My Bookings</Link>
                            <button onClick={handleLogout} className="text-red-400 font-medium w-full text-left">Logout</button>
                        </>
                    ) : (
                        <div className="space-y-4">
                            <Link to="/login" className="block text-gray-300 font-medium" onClick={() => setIsOpen(false)}>Login</Link>
                            <Link to="/register" className="btn-primary block text-center" onClick={() => setIsOpen(false)}>Sign Up</Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;
