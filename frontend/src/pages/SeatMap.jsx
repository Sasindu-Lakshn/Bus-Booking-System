import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Bus, User, Phone, CheckCircle, ArrowLeft, CreditCard, AlertCircle, Compass, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const SeatMap = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [passengerInfo, setPassengerInfo] = useState({ name: user?.name || '', phone: user?.phone || '' });
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    useEffect(() => {
        fetchSeatMap();
    }, [id]);

    // Restore pending seats if returning from login
    useEffect(() => {
        const saved = sessionStorage.getItem('pendingSeats');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (String(parsed.scheduleId) === String(id)) {
                    if (parsed.selectedSeats) setSelectedSeats(parsed.selectedSeats);
                    if (parsed.passengerInfo) setPassengerInfo(parsed.passengerInfo);
                    if (parsed.paymentMethod) setPaymentMethod(parsed.paymentMethod);
                    toast.success('Your seat selection has been restored!');
                }
            } catch (e) {
                console.error('Failed to parse pending seats', e);
            }
            sessionStorage.removeItem('pendingSeats');
        }
    }, [id]);

    const fetchSeatMap = async () => {
        try {
            const res = await api.get(`/schedules/${id}/seats`);
            setData(res.data);
        } catch (error) {
            toast.error('Failed to load seat map');
        } finally {
            setLoading(false);
        }
    };

    const toggleSeat = (seatNumber) => {
        if (data.booked_seats.find(s => s.number === seatNumber)) return;

        if (selectedSeats.includes(seatNumber)) {
            setSelectedSeats(selectedSeats.filter(s => s !== seatNumber));
        } else {
            if (selectedSeats.length >= 5) {
                toast.error('Maximum 5 seats per booking');
                return;
            }
            setSelectedSeats([...selectedSeats, seatNumber]);
        }
    };

    const [paymentMethod, setPaymentMethod] = useState('ONLINE'); // ONLINE or COUNTER

    const handleBooking = async (e) => {
        e.preventDefault();
        if (selectedSeats.length === 0) return toast.error('Please select at least one seat');

        // If user is not logged in, redirect to login page seamlessly
        if (!user) {
            toast.error('Please log in or sign up to complete your booking');
            sessionStorage.setItem('pendingSeats', JSON.stringify({
                scheduleId: id,
                selectedSeats,
                passengerInfo,
                paymentMethod
            }));
            navigate('/login', { state: { from: location } });
            return;
        }

        setIsCheckingOut(true);
        try {
            const bookingRes = await api.post('/bookings', {
                scheduleId: id,
                seatNumbers: selectedSeats,
                passengerName: passengerInfo.name,
                passengerPhone: passengerInfo.phone,
                totalAmount: selectedSeats.length * data.schedule.fare
            });

            // Handle Payment Simulation
            if (paymentMethod === 'ONLINE') {
                await api.post('/bookings/pay', {
                    bookingId: bookingRes.data.booking.id,
                    method: 'CARD'
                });
                toast.success('Booking & Payment successful!');
            } else {
                toast.success('Seat reserved! Please pay at counter.');
            }

            navigate('/my-bookings');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Booking failed');
        } finally {
            setIsCheckingOut(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[500px] flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
                <p className="mt-4 text-sm text-cyan-400 font-bold animate-pulse">Loading bus seat map...</p>
            </div>
        );
    }

    const { schedule, booked_seats } = data;
    const layout = schedule?.bus?.seat_layout || { rows: 10, cols: 4 };

    // Helper to render the seat grid
    const renderSeats = () => {
        if (!layout || !layout.rows || !layout.cols) {
            return <div className="text-slate-500 dark:text-gray-500 italic">Seat layout not available</div>;
        }
        const rows = [];
        for (let i = 1; i <= layout.rows; i++) {
            const rowSeats = [];
            for (let j = 1; j <= layout.cols; j++) {
                const seatNum = `${i}${String.fromCharCode(64 + j)}`;
                const isBooked = booked_seats.find(s => s.number === seatNum);
                const isSelected = selectedSeats.includes(seatNum);

                rowSeats.push(
                    <button
                        key={seatNum}
                        disabled={isBooked}
                        onClick={() => toggleSeat(seatNum)}
                        className={`
                            w-11 h-11 rounded-xl border text-xs font-black transition-all flex items-center justify-center cursor-pointer
                            ${isBooked 
                                ? 'bg-slate-200 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-600 cursor-not-allowed' :
                            isSelected 
                                ? 'bg-gradient-to-tr from-cyan-500 to-indigo-600 border-cyan-300 text-white transform scale-110 shadow-lg shadow-cyan-500/50 ring-2 ring-cyan-400/50' :
                                'bg-white dark:bg-slate-900/90 border-slate-300 dark:border-white/20 text-slate-800 dark:text-gray-200 hover:border-cyan-500 hover:text-cyan-600 dark:hover:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-500/10 hover:scale-105 shadow-sm dark:shadow-md'
                            }
                        `}
                    >
                        {seatNum}
                    </button>
                );

                // Add aisle
                if (j === Math.floor(layout.cols / 2)) {
                    rowSeats.push(<div key={`aisle-${i}`} className="w-8"></div>);
                }
            }
            rows.push(<div key={`row-${i}`} className="flex justify-center gap-2.5 mb-2.5">{rowSeats}</div>);
        }
        return rows;
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <button 
                onClick={() => navigate(-1)} 
                className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 font-bold mb-8 transition-colors bg-cyan-500/10 border border-cyan-500/30 px-4 py-2 rounded-xl w-fit text-sm"
            >
                <ArrowLeft size={16} />
                <span>Back to Search Results</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Seat Map Area */}
                <div className="lg:col-span-2">
                    <div className="bg-white/90 dark:bg-slate-900/85 backdrop-blur-2xl rounded-3xl p-8 border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-slate-200 dark:border-white/10 pb-6">
                            <div>
                                <h2 className="text-2xl font-black bg-gradient-to-r from-slate-900 via-cyan-800 to-indigo-700 dark:from-white dark:via-cyan-100 dark:to-cyan-400 bg-clip-text text-transparent">
                                    Select Your Seats
                                </h2>
                                <p className="text-slate-600 dark:text-gray-400 text-xs mt-1 font-semibold flex items-center gap-2">
                                    <Bus size={14} className="text-cyan-500 dark:text-cyan-400" />
                                    <span>{schedule.bus.bus_number}</span> • <span className="text-cyan-600 dark:text-cyan-300">{schedule.bus.type}</span>
                                </p>
                            </div>
                            <div className="flex gap-4 text-xs font-bold">
                                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/20"></div><span className="text-slate-700 dark:text-gray-300">Available</span></div>
                                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"></div><span className="text-slate-400 dark:text-gray-500">Booked</span></div>
                                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-600 border border-cyan-300 shadow-md"></div><span className="text-cyan-600 dark:text-cyan-300">Selected</span></div>
                            </div>
                        </div>

                        <div className="relative bg-slate-100 dark:bg-[#070b19] border border-slate-200 dark:border-white/10 rounded-3xl p-8 overflow-auto">
                            <div className="flex flex-col items-center mb-6">
                                <div className="w-20 h-2 bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full mb-1"></div>
                                <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-extrabold uppercase tracking-widest">Driver / Entrance</div>
                            </div>

                            <div className="flex flex-col items-center">
                                {renderSeats()}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Booking Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white/90 dark:bg-slate-900/85 backdrop-blur-2xl rounded-3xl p-6 border border-slate-200 dark:border-white/15 shadow-xl dark:shadow-2xl">
                        <h3 className="text-lg font-extrabold mb-6 flex items-center gap-2 text-slate-900 dark:text-white border-b border-slate-200 dark:border-white/10 pb-4">
                            <CheckCircle size={20} className="text-cyan-500 dark:text-cyan-400" />
                            <span>Booking Summary</span>
                        </h3>

                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-600 dark:text-gray-400 font-medium">Selected Seats:</span>
                                <span className="text-cyan-600 dark:text-cyan-300 font-black">{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-600 dark:text-gray-400 font-medium">Unit Fare:</span>
                                <span className="text-slate-900 dark:text-white font-bold">LKR {parseFloat(schedule.fare).toLocaleString()}</span>
                            </div>
                            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex justify-between items-end">
                                <span className="text-slate-600 dark:text-gray-400 font-bold text-sm">Total Amount:</span>
                                <span className="text-2xl font-black text-cyan-600 dark:text-cyan-400">LKR {(selectedSeats.length * schedule.fare).toLocaleString()}</span>
                            </div>
                        </div>

                        <form onSubmit={handleBooking} className="space-y-4">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-wider mb-1.5 block">Passenger Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Full Name"
                                        className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white font-bold py-3.5 px-4 rounded-2xl text-sm outline-none"
                                        value={passengerInfo.name}
                                        onChange={(e) => setPassengerInfo({ ...passengerInfo, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-wider mb-1.5 block">Phone Number</label>
                                    <input
                                        type="tel"
                                        required
                                        placeholder="+94 7X XXX XXXX"
                                        className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white font-bold py-3.5 px-4 rounded-2xl text-sm outline-none"
                                        value={passengerInfo.phone}
                                        onChange={(e) => setPassengerInfo({ ...passengerInfo, phone: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-3 pt-2">
                                    <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-wider mb-1.5 block">Payment Option</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('ONLINE')}
                                            className={`p-4 rounded-2xl border text-left transition-all ${paymentMethod === 'ONLINE' ? 'bg-cyan-500/15 border-cyan-400 ring-2 ring-cyan-500/40' : 'border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10'}`}
                                        >
                                            <CreditCard size={20} className={paymentMethod === 'ONLINE' ? 'text-cyan-500 dark:text-cyan-400 mb-2' : 'text-slate-400 dark:text-gray-500 mb-2'} />
                                            <span className={`block text-xs font-extrabold ${paymentMethod === 'ONLINE' ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-gray-400'}`}>Online Card</span>
                                            <span className="text-[10px] text-slate-500 dark:text-gray-400">Instant Pass</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('COUNTER')}
                                            className={`p-4 rounded-2xl border text-left transition-all ${paymentMethod === 'COUNTER' ? 'bg-cyan-500/15 border-cyan-400 ring-2 ring-cyan-500/40' : 'border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10'}`}
                                        >
                                            <Bus size={20} className={paymentMethod === 'COUNTER' ? 'text-cyan-500 dark:text-cyan-400 mb-2' : 'text-slate-400 dark:text-gray-500 mb-2'} />
                                            <span className={`block text-xs font-extrabold ${paymentMethod === 'COUNTER' ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-gray-400'}`}>At Counter</span>
                                            <span className="text-[10px] text-slate-500 dark:text-gray-400">Pay at Station</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isCheckingOut || selectedSeats.length === 0}
                                className="w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold py-4 rounded-2xl shadow-lg shadow-cyan-500/30 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 mt-6 uppercase tracking-wider text-sm disabled:opacity-50"
                            >
                                {isCheckingOut ? (
                                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        {paymentMethod === 'ONLINE' ? <CreditCard size={18} /> : <CheckCircle size={18} />}
                                        <span>{paymentMethod === 'ONLINE' ? 'Confirm & Pay Securely' : 'Reserve Seats Now'}</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    <div className="glass-morphism rounded-3xl p-6 bg-cyan-500/5 border border-slate-200 dark:border-cyan-500/20">
                        <div className="flex gap-4">
                            <div className="bg-cyan-500/10 p-2.5 rounded-xl h-fit text-cyan-600 dark:text-cyan-400">
                                <AlertCircle size={20} />
                            </div>
                            <div>
                                <h4 className="font-extrabold text-sm mb-1 text-slate-900 dark:text-white">Cancellation Guarantee</h4>
                                <p className="text-xs text-slate-600 dark:text-gray-400 leading-relaxed">
                                    Full refund available if cancelled up to 1 hour before departure.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SeatMap;
