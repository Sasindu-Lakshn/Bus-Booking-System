import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Clock, ArrowRight, UserPlus, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import LocationSearch from '../components/LocationSearch';
import { format, isAfter } from 'date-fns';
import { toast } from 'react-hot-toast';

const PassengerDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search State
    const [from, setFrom] = useState(null);
    const [to, setTo] = useState(null);
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const res = await api.get('/bookings/my');
            setBookings(res.data.bookings);
        } catch (error) {
            console.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (!from || !to) return toast.error('Please select both from and to locations');

        const params = new URLSearchParams({
            from: from.id,
            to: to.id,
            date
        });
        navigate(`/search?${params.toString()}`);
    };

    const upcomingBookings = bookings.filter(b => b.status === 'PAID' && isAfter(new Date(b.departure_datetime), new Date()));
    const recentBookings = bookings.filter(b => b.status !== 'CANCELLED').slice(0, 3);

    return (
        <div className="space-y-10 pb-20">
            {/* Hero Header */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-600 to-primary-900 p-8 md:p-12 shadow-2xl">
                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
                                Ayubowan, {user?.name.split(' ')[0]}!
                            </h1>
                            <p className="text-primary-100 text-lg opacity-80">Where are we heading today?</p>
                        </div>
                        <Link to="/request-role" className="hidden md:flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all backdrop-blur-md">
                            <UserPlus size={18} />
                            <span>Become an Operator</span>
                        </Link>
                    </div>

                    {/* Search Card Overlay */}
                    <div className="glass-morphism bg-white/10 border-white/20 p-6 md:p-8 rounded-2xl shadow-xl mt-4 max-w-4xl">
                        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            <div className="text-left">
                                <LocationSearch label="From" placeholder="Departure City" value={from} onChange={setFrom} darkMode={true} />
                            </div>
                            <div className="text-left">
                                <LocationSearch label="To" placeholder="Destination City" value={to} onChange={setTo} darkMode={true} />
                            </div>
                            <div className="flex flex-col text-left">
                                <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2 opacity-70">Date</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    min={format(new Date(), 'yyyy-MM-dd')}
                                    className="bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white transition-all h-[42px]"
                                />
                            </div>
                            <button type="submit" className="bg-white text-primary-600 hover:bg-primary-50 px-6 py-2.5 rounded-xl font-bold transition-all h-[42px] flex items-center justify-center gap-2">
                                <Search size={18} />
                                <span>Search</span>
                            </button>
                        </form>
                    </div>
                </div>
                {/* Decorative background circle */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Upcoming Bookings */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-white">Upcoming Journeys</h2>
                            <Link to="/my-bookings" className="text-sm text-primary-400 hover:underline">See all</Link>
                        </div>

                        {upcomingBookings.length > 0 ? (
                            <div className="grid gap-4">
                                {upcomingBookings.map(booking => (
                                    <div key={booking.id} className="glass-morphism p-6 rounded-2xl hover:bg-white/5 transition-all group">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="bg-primary-500/10 p-3 rounded-xl">
                                                    <Calendar className="text-primary-500" size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-white">{booking.from_name} → {booking.to_name}</h3>
                                                    <p className="text-xs text-gray-500">{format(new Date(booking.departure_datetime), 'PPP')} • {format(new Date(booking.departure_datetime), 'p')}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm font-bold text-white mb-1">Seats: {booking.seats.join(', ')}</div>
                                                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-green-500/10 text-green-400 border border-green-500/20"> Paid </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="glass-morphism p-12 rounded-3xl text-center border-dashed border-2 border-white/5">
                                <p className="text-gray-500 mb-4 italic">No upcoming trips planned yet.</p>
                                <button onClick={() => navigate('/search')} className="text-primary-400 font-bold hover:underline">Browse routes</button>
                            </div>
                        )}
                    </div>

                    {/* Recent Trips */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-white">Recent Activity</h2>
                        <div className="glass-morphism overflow-hidden rounded-2xl border border-white/5">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 text-gray-400 text-xs uppercase tracking-wider font-bold">
                                    <tr>
                                        <th className="px-6 py-4">Journey</th>
                                        <th className="px-6 py-4">Ref</th>
                                        <th className="px-6 py-4 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {recentBookings.length > 0 ? recentBookings.map(booking => (
                                        <tr key={booking.id} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-white">{booking.from_name} to {booking.to_name}</div>
                                                <div className="text-[10px] text-gray-500">{format(new Date(booking.departure_datetime), 'MMM dd, yyyy')}</div>
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs opacity-60">{booking.booking_ref}</td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${booking.status === 'PAID' ? 'text-green-400 bg-green-500/10' : 'text-yellow-400 bg-yellow-500/10'}`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="3" className="px-6 py-10 text-center text-gray-500 italic">Your travel history will appear here.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Passenger Profile Summary */}
                    <div className="glass-morphism p-6 rounded-3xl border border-white/5 text-center">
                        <div className="relative inline-block mb-4">
                            {user?.picture ? (
                                <img src={user.picture} alt={user.name} className="w-20 h-20 rounded-2xl object-cover border-2 border-primary-500" />
                            ) : (
                                <div className="w-20 h-20 rounded-2xl bg-primary-500 flex items-center justify-center text-2xl font-bold text-white">
                                    {user?.name[0]}
                                </div>
                            )}
                            <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-dark"></div>
                        </div>
                        <h3 className="font-bold text-lg text-white">{user?.name}</h3>
                        <p className="text-xs text-gray-500 mb-6">{user?.email}</p>
                        <Link to="/passenger/profile" className="btn-primary w-full py-3 text-sm">Update Profile</Link>
                    </div>

                    {/* Quick Stats/Tips */}
                    <div className="glass-morphism p-6 rounded-3xl border border-white/5 space-y-4">
                        <h3 className="font-bold text-sm uppercase tracking-widest text-gray-500 mb-2">Member Perks</h3>
                        <div className="flex gap-4 p-3 rounded-2xl hover:bg-white/5 transition-colors">
                            <div className="bg-blue-500/10 p-2 rounded-lg h-fit"><Clock className="text-blue-400" size={18} /></div>
                            <div>
                                <h4 className="font-bold text-xs text-white">Quick Refund</h4>
                                <p className="text-[10px] text-gray-500 line-clamp-1">Cancel 1 hour before departure.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 p-3 rounded-2xl hover:bg-white/5 transition-colors">
                            <div className="bg-purple-500/10 p-2 rounded-lg h-fit"><MapPin className="text-purple-400" size={18} /></div>
                            <div>
                                <h4 className="font-bold text-xs text-white">Island-wide</h4>
                                <p className="text-[10px] text-gray-500 line-clamp-1">200+ routes available daily.</p>
                            </div>
                        </div>
                    </div>

                    {/* Support & Help */}
                    <div className="bg-gradient-to-br from-primary-500 to-indigo-600 rounded-3xl p-6 shadow-xl shadow-primary-500/10">
                        <h3 className="text-white font-bold text-lg mb-2">Feeling Lost?</h3>
                        <p className="text-primary-100 text-xs mb-6 opacity-80">Our AI assistant and support team are ready to help with your bookings 24/7.</p>
                        <Link to="/help" className="bg-white text-primary-600 px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-primary-50 transition-colors inline-block text-center w-full">
                            Help Center
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PassengerDashboard;
