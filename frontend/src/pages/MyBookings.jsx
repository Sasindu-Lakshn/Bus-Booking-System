import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { generateTicketPDF } from '../utils/ticketGenerator';
import { Trash2, Download, XCircle, Bus, Calendar, Clock, MapPin, Ticket } from 'lucide-react';

const MyBookings = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const res = await api.get('/bookings/my');
            setBookings(res.data.bookings);
        } catch (error) {
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (bookingId, departureTime) => {
        const canCancel = new Date(departureTime).getTime() - new Date().getTime() > 3600000;
        if (!canCancel) {
            return toast.error('Cannot cancel within 1 hour of departure');
        }

        if (!window.confirm('Are you sure you want to cancel this booking?')) return;

        try {
            await api.post(`/bookings/${bookingId}/cancel`);
            toast.success('Booking cancelled');
            fetchBookings();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Cancellation failed');
        }
    };

    const handleDelete = async (bookingId) => {
        if (!window.confirm('Are you sure you want to remove this booking from your history?')) return;

        try {
            await api.delete(`/bookings/${bookingId}`);
            toast.success('Booking removed');
            fetchBookings();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Removal failed');
        }
    };

    const handleDownload = async (bookingId) => {
        try {
            const res = await api.get(`/bookings/${bookingId}`);
            generateTicketPDF(res.data.booking);
        } catch (error) {
            toast.error('Failed to generate ticket');
        }
    };

    if (loading) {
        return (
            <div className="min-h-[500px] flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
                <p className="mt-4 text-sm text-cyan-400 font-bold animate-pulse">Loading your bookings...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-slate-900 dark:text-white font-sans">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/30">
                    <Ticket size={24} />
                </div>
                <div>
                    <h1 className="text-3xl font-black bg-gradient-to-r from-slate-900 via-cyan-800 to-indigo-700 dark:from-white dark:via-cyan-100 dark:to-cyan-400 bg-clip-text text-transparent">
                        My Travel Bookings
                    </h1>
                    <p className="text-xs text-slate-600 dark:text-gray-400 font-semibold mt-0.5">View, download, or manage your intercity bus passes</p>
                </div>
            </div>

            {bookings.length > 0 ? (
                <div className="space-y-6">
                    {bookings.map((booking) => {
                        const departureDate = new Date(booking.departure_datetime);
                        const isUpcoming = departureDate.getTime() - new Date().getTime() > 3600000;

                        return (
                            <div key={booking.id} className="bg-white/90 dark:bg-slate-900/85 backdrop-blur-2xl rounded-3xl overflow-hidden border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl hover:border-cyan-500/40 transition-all duration-300 group">
                                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center">
                                    {/* Date & Ref Badge */}
                                    <div className="md:w-36 w-full flex flex-col items-center justify-center p-4 bg-slate-100 dark:bg-[#070b19] rounded-2xl border border-slate-200 dark:border-white/10 shadow-inner">
                                        <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">{format(departureDate, 'MMM yyyy')}</span>
                                        <span className="text-4xl font-black text-slate-900 dark:text-white leading-none my-1.5">{format(departureDate, 'dd')}</span>
                                        <span className="text-[10px] text-cyan-700 dark:text-cyan-300/80 font-mono font-bold mt-1 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">{booking.booking_ref}</span>
                                    </div>

                                    {/* Route & Journey Details */}
                                    <div className="flex-grow space-y-4 w-full">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                                                booking.status === 'PAID' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' :
                                                booking.status === 'CANCELLED' ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' :
                                                'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                                            }`}>
                                                {booking.status}
                                            </span>
                                            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                                                {booking.from_name} <span className="text-cyan-600 dark:text-cyan-400 font-bold">→</span> {booking.to_name}
                                            </h3>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs bg-slate-100/60 dark:bg-white/5 p-4 rounded-2xl border border-slate-200/80 dark:border-white/5">
                                            <div>
                                                <p className="text-cyan-700 dark:text-cyan-300 font-bold uppercase tracking-wider text-[10px] mb-1">Departure Time</p>
                                                <p className="text-slate-900 dark:text-white font-extrabold text-sm">{format(departureDate, 'p')}</p>
                                            </div>
                                            <div>
                                                <p className="text-cyan-700 dark:text-cyan-300 font-bold uppercase tracking-wider text-[10px] mb-1">Reserved Seats</p>
                                                <p className="text-slate-900 dark:text-white font-extrabold text-sm">{booking.seats.join(', ')}</p>
                                            </div>
                                            <div>
                                                <p className="text-cyan-700 dark:text-cyan-300 font-bold uppercase tracking-wider text-[10px] mb-1">Total Paid</p>
                                                <p className="text-cyan-600 dark:text-cyan-400 font-black text-sm">LKR {parseFloat(booking.total_amount).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex md:flex-col gap-3 justify-center w-full md:w-48 border-t md:border-t-0 md:border-l border-slate-200 dark:border-white/10 pt-4 md:pt-0 md:pl-6">
                                        {booking.status === 'PAID' && (
                                            <button
                                                onClick={() => handleDownload(booking.id)}
                                                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white py-3 rounded-2xl transition-all text-xs font-extrabold shadow-lg shadow-cyan-500/25 uppercase tracking-wider cursor-pointer"
                                            >
                                                <Download size={15} />
                                                <span>Download Ticket</span>
                                            </button>
                                        )}

                                        {booking.status !== 'CANCELLED' && (
                                            <button
                                                onClick={() => handleCancel(booking.id, booking.departure_datetime)}
                                                className="w-full flex items-center justify-center gap-2 border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-600 dark:text-rose-300 py-3 rounded-2xl transition-all text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-wider cursor-pointer"
                                                disabled={!isUpcoming}
                                            >
                                                <XCircle size={15} />
                                                <span>Cancel Pass</span>
                                            </button>
                                        )}

                                        {booking.status === 'CANCELLED' && (
                                            <button
                                                onClick={() => handleDelete(booking.id)}
                                                className="w-full flex items-center justify-center gap-2 border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-gray-300 py-3 rounded-2xl transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
                                            >
                                                <Trash2 size={15} />
                                                <span>Remove</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-white/90 dark:bg-slate-900/85 backdrop-blur-2xl rounded-3xl p-16 text-center border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl">
                    <div className="p-4 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 w-fit mx-auto mb-4 border border-cyan-500/20">
                        <Bus size={32} />
                    </div>
                    <h3 className="text-xl font-black mb-2 text-slate-900 dark:text-white">No active bookings yet</h3>
                    <p className="text-slate-600 dark:text-gray-400 text-sm mb-6 max-w-md mx-auto">You haven't booked any bus passes yet. Search for your route and book your first journey!</p>
                    <button 
                        onClick={() => navigate('/')} 
                        className="bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold text-sm py-3.5 px-8 rounded-2xl shadow-lg shadow-cyan-500/30 uppercase tracking-wider cursor-pointer"
                    >
                        Find a Bus Now
                    </button>
                </div>
            )}
        </div>
    );
};

export default MyBookings;
