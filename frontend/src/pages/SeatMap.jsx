import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { Bus, User, Phone, CheckCircle, ArrowLeft, CreditCard, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const SeatMap = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [passengerInfo, setPassengerInfo] = useState({ name: '', phone: '' });
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    useEffect(() => {
        fetchSeatMap();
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

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;

    const { schedule, booked_seats } = data;
    const layout = schedule?.bus?.seat_layout || { rows: 10, cols: 4 };

    // Helper to render the seat grid
    const renderSeats = () => {
        if (!layout || !layout.rows || !layout.cols) {
            return <div className="text-gray-500 italic">Seat layout not available</div>;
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
                            w-10 h-10 rounded-md border text-xs font-bold transition-all
                            ${isBooked ? 'bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed' :
                                isSelected ? 'bg-primary-500 border-primary-400 text-white transform scale-110 shadow-lg shadow-primary-500/20' :
                                    'bg-dark-lightest border-white border-opacity-10 text-gray-300 hover:border-primary-500 hover:text-primary-500'}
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
            rows.push(<div key={`row-${i}`} className="flex justify-center gap-2 mb-2">{rowSeats}</div>);
        }
        return rows;
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors">
                <ArrowLeft size={18} />
                <span>Back to Search</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Seat Map Area */}
                <div className="lg:col-span-2">
                    <div className="glass-morphism rounded-3xl p-8">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-1">Select Your Seats</h2>
                                <p className="text-gray-400 text-sm">{schedule.bus.bus_number} • {schedule.bus.type}</p>
                            </div>
                            <div className="flex gap-4 text-xs">
                                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-dark-lightest border border-white border-opacity-10"></div><span>Available</span></div>
                                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-gray-800 border border-gray-700"></div><span>Booked</span></div>
                                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-primary-500 border border-primary-400"></div><span>Selected</span></div>
                            </div>
                        </div>

                        <div className="relative bg-dark-lighter border border-white border-opacity-5 rounded-3xl p-10 overflow-auto">
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
                                <div className="w-16 h-2 bg-gray-700 rounded-full mb-1"></div>
                                <div className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Front / Entrance</div>
                            </div>

                            <div className="mt-8 flex flex-col items-center">
                                {renderSeats()}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Booking Sidebar */}
                <div className="space-y-6">
                    <div className="glass-morphism rounded-3xl p-6">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <CheckCircle size={20} className="text-primary-500" />
                            Booking Summary
                        </h3>

                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Selected Seats:</span>
                                <span className="text-white font-bold">{selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Unit Price:</span>
                                <span className="text-white">LKR {schedule.fare}</span>
                            </div>
                            <div className="pt-4 border-t border-white border-opacity-10 flex justify-between items-end">
                                <span className="text-gray-400">Total Amount:</span>
                                <span className="text-2xl font-bold text-primary-500">LKR {selectedSeats.length * schedule.fare}</span>
                            </div>
                        </div>

                        <form onSubmit={handleBooking} className="space-y-4">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Passenger Name</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            required
                                            placeholder="Full Name"
                                            className="input-field w-full text-sm h-12"
                                            value={passengerInfo.name}
                                            onChange={(e) => setPassengerInfo({ ...passengerInfo, name: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Phone Number</label>
                                    <div className="relative">
                                        <input
                                            type="tel"
                                            required
                                            placeholder="+94 7X XXX XXXX"
                                            className="input-field w-full text-sm h-12"
                                            value={passengerInfo.phone}
                                            onChange={(e) => setPassengerInfo({ ...passengerInfo, phone: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3 pt-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Payment Method</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('ONLINE')}
                                            className={`p-4 rounded-2xl border text-left transition-all ${paymentMethod === 'ONLINE' ? 'bg-primary-500/10 border-primary-500 ring-1 ring-primary-500/50' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}
                                        >
                                            <CreditCard size={20} className={paymentMethod === 'ONLINE' ? 'text-primary-500 mb-2' : 'text-gray-500 mb-2'} />
                                            <span className={`block text-xs font-bold ${paymentMethod === 'ONLINE' ? 'text-white' : 'text-gray-400'}`}>Online Card</span>
                                            <span className="text-[10px] text-gray-500">Instant Booking</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('COUNTER')}
                                            className={`p-4 rounded-2xl border text-left transition-all ${paymentMethod === 'COUNTER' ? 'bg-primary-500/10 border-primary-500 ring-1 ring-primary-500/50' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}
                                        >
                                            <Bus size={20} className={paymentMethod === 'COUNTER' ? 'text-primary-500 mb-2' : 'text-gray-500 mb-2'} />
                                            <span className={`block text-xs font-bold ${paymentMethod === 'COUNTER' ? 'text-white' : 'text-gray-400'}`}>At Counter</span>
                                            <span className="text-[10px] text-gray-500">Pay at Station</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isCheckingOut || selectedSeats.length === 0}
                                className="btn-primary w-full py-4 mt-6 flex items-center justify-center gap-2 shadow-lg shadow-primary-500/20"
                            >
                                {isCheckingOut ? (
                                    <div className="h-5 w-5 border-2 border-white border-opacity-30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        {paymentMethod === 'ONLINE' ? <CreditCard size={20} /> : <CheckCircle size={20} />}
                                        <span>{paymentMethod === 'ONLINE' ? 'Confirm & Pay Securely' : 'Reserve Seats Now'}</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    <div className="glass-morphism rounded-3xl p-6 bg-primary-500 bg-opacity-5 border-primary-500 border-opacity-20">
                        <div className="flex gap-4">
                            <div className="bg-primary-500 bg-opacity-10 p-2 rounded-lg h-fit">
                                <AlertCircle size={20} className="text-primary-500" />
                            </div>
                            <div>
                                <h4 className="font-bold text-sm mb-1">Cancellation Policy</h4>
                                <p className="text-xs text-gray-400 leading-relaxed">
                                    Full refund available if cancelled at least 1 hour before departure.
                                    Within 1 hour, cancellation is not allowed.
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
