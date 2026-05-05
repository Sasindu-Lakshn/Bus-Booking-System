import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { generateTicketPDF } from '../utils/ticketGenerator';
import { Trash2 } from 'lucide-react';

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

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">My Bookings</h1>

            {bookings.length > 0 ? (
                <div className="space-y-6">
                    {bookings.map((booking) => {
                        const departureDate = new Date(booking.departure_datetime);
                        const isUpcoming = departureDate.getTime() - new Date().getTime() > 3600000;
                        const canCancel = booking.status !== 'CANCELLED' && isUpcoming;

                        return (
                            <div key={booking.id} className="glass-morphism rounded-3xl overflow-hidden group hover:border-primary-500/30 transition-all">
                                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8">
                                    {/* Date & Ref */}
                                    <div className="md:w-32 flex flex-col items-center justify-center p-4 bg-dark-lightest rounded-2xl border border-white/5">
                                        <span className="text-sm font-bold text-primary-400 uppercase tracking-tighter">{format(departureDate, 'MMM')}</span>
                                        <span className="text-3xl font-bold text-white leading-none my-1">{format(departureDate, 'dd')}</span>
                                        <span className="text-[10px] text-gray-500 font-mono mt-1">{booking.booking_ref}</span>
                                    </div>

                                    {/* Route & Info */}
                                    <div className="flex-grow space-y-4">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-widest ${booking.status === 'PAID' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                                booking.status === 'CANCELLED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                    'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                                                }`}>
                                                {booking.status}
                                            </span>
                                            <h3 className="text-xl font-bold text-white tracking-tight">{booking.from_name} <span className="text-primary-500 mx-1">→</span> {booking.to_name}</h3>
                                        </div>

                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                                            <div className="space-y-1">
                                                <p className="text-gray-500 font-bold uppercase tracking-wider">Departure</p>
                                                <p className="text-white font-medium">{format(departureDate, 'p')}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-gray-500 font-bold uppercase tracking-wider">Seats</p>
                                                <p className="text-white font-medium">{booking.seats.join(', ')}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-gray-500 font-bold uppercase tracking-wider">Total Fare</p>
                                                <p className="text-primary-400 font-bold text-sm">LKR {booking.total_amount}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex md:flex-col gap-3 justify-center min-w-[160px]">
                                        {booking.status === 'PAID' && (
                                            <button
                                                onClick={() => handleDownload(booking.id)}
                                                className="flex-1 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-500 text-white py-2.5 rounded-xl transition-all text-xs font-bold shadow-lg shadow-primary-600/20"
                                            >
                                                <span className="uppercase tracking-widest">Download Ticket</span>
                                            </button>
                                        )}

                                        {booking.status !== 'CANCELLED' && (
                                            <button
                                                onClick={() => handleCancel(booking.id, booking.departure_datetime)}
                                                className="flex-1 flex items-center justify-center gap-2 border border-red-500/20 hover:bg-red-500 hover:text-white text-red-400 py-2.5 rounded-xl transition-all text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed group/btn"
                                                disabled={!isUpcoming}
                                            >
                                                <span className="uppercase tracking-widest group-hover/btn:scale-110 transition-transform">Cancel Journey</span>
                                            </button>
                                        )}

                                        {booking.status === 'CANCELLED' && (
                                            <button
                                                onClick={() => handleDelete(booking.id)}
                                                className="flex-1 flex items-center justify-center gap-2 border border-gray-600 hover:bg-gray-700 hover:text-white text-gray-400 py-2.5 rounded-xl transition-all text-xs font-bold"
                                            >
                                                <Trash2 size={14} />
                                                <span className="uppercase tracking-widest">Remove</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="glass-morphism rounded-3xl p-20 text-center">
                    <h3 className="text-xl font-bold mb-2 text-white">No bookings yet</h3>
                    <p className="text-gray-400 mb-8">You haven't made any bus bookings yet. Ready to start your journey?</p>
                    <button onClick={() => navigate('/')} className="btn-primary">Find a Bus</button>
                </div>
            )}
        </div>
    );
};

export default MyBookings;
