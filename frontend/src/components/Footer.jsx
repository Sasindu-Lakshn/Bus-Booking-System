import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bus, Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Footer = () => {
    const [email, setEmail] = useState('');
    const [isSubscribing, setIsSubscribing] = useState(false);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email address');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        setIsSubscribing(true);

        // Simulate API call (you can replace this with actual API call later)
        setTimeout(() => {
            toast.success('Successfully subscribed to our newsletter!');
            setEmail('');
            setIsSubscribing(false);
        }, 1000);
    };

    return (
        <footer className="bg-slate-100 dark:bg-dark border-t border-slate-200 dark:border-white/10 pt-16 pb-8 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    {/* Brand Section */}
                    <div className="space-y-6">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="bg-primary-500 p-2.5 rounded-xl shadow-lg shadow-primary-500/30">
                                <Bus className="text-white" size={26} />
                            </div>
                            <span className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                                Ride<span className="text-primary-500">Smart</span>
                            </span>
                        </Link>
                        <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed">
                            Sri Lanka's leading intercity bus booking platform. Providing safe, reliable, and comfortable journeys since 2026.
                        </p>
                        <div className="flex gap-4">
                            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-200/60 dark:bg-white/5 rounded-lg hover:bg-primary-500 hover:text-white transition-all text-slate-600 dark:text-gray-400">
                                <Facebook size={18} />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-200/60 dark:bg-white/5 rounded-lg hover:bg-primary-500 hover:text-white transition-all text-slate-600 dark:text-gray-400">
                                <Twitter size={18} />
                            </a>
                            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-200/60 dark:bg-white/5 rounded-lg hover:bg-primary-500 hover:text-white transition-all text-slate-600 dark:text-gray-400">
                                <Instagram size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-slate-900 dark:text-white font-bold mb-6 uppercase text-sm tracking-widest">Quick Links</h4>
                        <ul className="space-y-4">
                            <li><Link to="/" className="text-slate-600 dark:text-gray-400 hover:text-primary-500 transition-colors text-sm">Home</Link></li>
                            <li><Link to="/search" className="text-slate-600 dark:text-gray-400 hover:text-primary-500 transition-colors text-sm">Search Buses</Link></li>
                            <li><Link to="/about" className="text-slate-600 dark:text-gray-400 hover:text-primary-500 transition-colors text-sm">About Us</Link></li>
                            <li><Link to="/contact" className="text-slate-600 dark:text-gray-400 hover:text-primary-500 transition-colors text-sm">Contact</Link></li>
                            <li><Link to="/help" className="text-slate-600 dark:text-gray-400 hover:text-primary-500 transition-colors text-sm">Help & FAQ</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-slate-900 dark:text-white font-bold mb-6 uppercase text-sm tracking-widest">Contact Info</h4>
                        <ul className="space-y-4">
                            <li className="flex items-center gap-3 text-slate-600 dark:text-gray-400 text-sm">
                                <Phone size={16} className="text-primary-500" />
                                <span>+94 762580832</span>
                            </li>
                            <li className="flex items-center gap-3 text-slate-600 dark:text-gray-400 text-sm">
                                <Mail size={16} className="text-primary-500" />
                                <span>support@ridesmart.com</span>
                            </li>
                            <li className="flex items-center gap-3 text-slate-600 dark:text-gray-400 text-sm leading-relaxed">
                                <MapPin size={16} className="text-primary-500 flex-shrink-0" />
                                <span>Kandy Road, Medawachchiya, Anuradhapura, Sri Lanka</span>
                            </li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="text-slate-900 dark:text-white font-bold mb-6 uppercase text-sm tracking-widest">Sign up for deals</h4>
                        <form onSubmit={handleSubscribe} className="flex flex-col gap-3">
                            <input
                                type="email"
                                placeholder="Your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isSubscribing}
                                className="bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-500 transition-colors disabled:opacity-50"
                            />
                            <button
                                type="submit"
                                disabled={isSubscribing}
                                className="btn-primary w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubscribing ? 'Subscribing...' : 'Subscribe'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-200 dark:border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 dark:text-gray-500">
                    <p>© 2026 RideSmart Bus Company. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link to="/help" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</Link>
                        <Link to="/help" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
