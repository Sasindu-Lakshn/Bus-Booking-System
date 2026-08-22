import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Users, ChevronRight, Plus, Trash2, X, Clock, Calendar, MapPin, Bus, DollarSign, RotateCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const OperatorSchedules = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSchedule, setSelectedSchedule] = useState(null);
    const [passengers, setPassengers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Form state
    const [buses, setBuses] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [formData, setFormData] = useState({
        bus_id: '',
        route_id: '',
        departure_datetime: '',
        arrival_datetime: '',
        fare: ''
    });

    useEffect(() => {
        fetchSchedules();
        fetchBusesAndRoutes();
    }, []);

    const fetchBusesAndRoutes = async () => {
        try {
            const [busesRes, routesRes] = await Promise.all([
                api.get('/buses'),
                api.get('/routes')
            ]);
            setBuses(busesRes.data.buses);
            setRoutes(routesRes.data.routes);
        } catch (error) {
            console.error('Failed to fetch buses/routes', error);
        }
    };

    const fetchSchedules = async () => {
        try {
            const res = await api.get('/operator/schedules');
            setSchedules(res.data.schedules);
        } catch (error) {
            toast.error('Failed to load schedules');
        } finally {
            setLoading(false);
        }
    };

    const handleViewPassengers = async (schedule) => {
        setSelectedSchedule(schedule);
        try {
            const res = await api.get(`/operator/schedules/${schedule.id}/passengers`);
            setPassengers(res.data.passengers);
            setIsModalOpen(true);
        } catch (error) {
            toast.error('Failed to load passenger list');
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await api.patch(`/operator/schedules/${id}/status`, { status });
            toast.success('Status updated');
            fetchSchedules();
        } catch (error) {
            toast.error('Update failed');
        }
    };

    const handleCreateSchedule = async (e) => {
        e.preventDefault();
        try {
            await api.post('/operator/schedules', formData);
            toast.success('Schedule created successfully');
            setIsCreateModalOpen(false);
            setFormData({
                bus_id: '',
                route_id: '',
                departure_datetime: '',
                arrival_datetime: '',
                fare: ''
            });
            fetchSchedules();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to create schedule');
        }
    };

    const handleDeleteSchedule = async (id) => {
        if (!window.confirm('Are you sure you want to delete this schedule?')) return;
        try {
            await api.delete(`/operator/schedules/${id}`);
            toast.success('Schedule deleted');
            fetchSchedules();
        } catch (error) {
            if (error.response?.data?.requiresForce) {
                if (window.confirm('This schedule has active bookings. Deleting it will cancel all associated bookings. Are you sure you want to proceed?')) {
                    try {
                        await api.delete(`/operator/schedules/${id}?force=true`);
                        toast.success('Schedule deleted and bookings cancelled');
                        fetchSchedules();
                    } catch (forceError) {
                        toast.error(forceError.response?.data?.error || 'Failed to force delete schedule');
                    }
                }
            } else {
                toast.error(error.response?.data?.error || 'Failed to delete schedule');
            }
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
                <p className="mt-4 text-sm text-gray-400 font-medium">Loading schedules...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="glass-morphism rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/20">
                    <div>
                        <h2 className="text-xl font-extrabold bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent">
                            Schedule Management
                        </h2>
                        <p className="text-xs text-gray-400 mt-0.5">Manage and monitor all active bus journeys</p>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="btn-primary flex items-center gap-2 py-2.5 px-5 text-sm"
                        >
                            <Plus size={18} />
                            <span>Add Schedule</span>
                        </button>
                        <button 
                            onClick={fetchSchedules} 
                            className="btn-glass flex items-center gap-2 py-2.5 px-4 rounded-xl text-sm hover:text-cyan-400"
                        >
                            <RotateCw size={16} />
                            <span>Refresh</span>
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="text-xs uppercase tracking-wider text-cyan-300/80 bg-white/5 border-b border-white/10 font-bold">
                            <tr>
                                <th className="px-6 py-4">Bus</th>
                                <th className="px-6 py-4">Route</th>
                                <th className="px-6 py-4">Departure</th>
                                <th className="px-6 py-4">Occupancy</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-sm">
                            {schedules.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-12 text-gray-400">
                                        No schedules found. Click "Add Schedule" to create one.
                                    </td>
                                </tr>
                            ) : (
                                schedules.map((s) => (
                                    <tr key={s.id} className="hover:bg-white/[0.04] transition-all duration-200 group">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center gap-2">
                                                <Bus size={16} className="text-cyan-400" />
                                                {s.bus_number}
                                            </div>
                                            <div className="text-xs text-gray-400 mt-0.5">
                                                <span className="px-2 py-0.5 rounded-full bg-white/5 text-gray-300 text-[10px] border border-white/10">
                                                    {s.type}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-semibold text-gray-200">
                                                {s.from_name} <span className="text-cyan-400 font-bold">→</span> {s.to_name}
                                            </div>
                                            <div className="text-xs text-cyan-400/80 font-mono mt-0.5">LKR {parseFloat(s.fare).toLocaleString()}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-white">
                                                {format(new Date(s.departure_datetime), 'HH:mm')}
                                            </div>
                                            <div className="text-xs text-gray-400">
                                                {format(new Date(s.departure_datetime), 'MMM dd, yyyy')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="w-28 bg-slate-800/80 h-2.5 rounded-full overflow-hidden border border-white/10 p-0.5">
                                                <div
                                                    className="bg-gradient-to-r from-cyan-400 to-indigo-500 h-full rounded-full transition-all duration-500"
                                                    style={{ width: `${Math.min(100, ((s.booked_count || 0) / 40) * 100)}%` }}
                                                ></div>
                                            </div>
                                            <div className="text-[11px] mt-1 text-gray-400 font-medium">
                                                <span className="text-cyan-400 font-bold">{s.booked_count || 0}</span> Seats Booked
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={s.status}
                                                onChange={(e) => handleStatusUpdate(s.id, e.target.value)}
                                                className="glass-input text-xs rounded-xl px-3 py-1.5 font-medium cursor-pointer uppercase tracking-wider"
                                            >
                                                <option value="scheduled" className="bg-slate-900 text-white">Scheduled</option>
                                                <option value="ongoing" className="bg-slate-900 text-white">Ongoing</option>
                                                <option value="completed" className="bg-slate-900 text-white">Completed</option>
                                                <option value="cancelled" className="bg-slate-900 text-white">Cancelled</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleViewPassengers(s)}
                                                    className="p-2 rounded-xl text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/30 transition-all hover:scale-105"
                                                    title="View Passengers"
                                                >
                                                    <Users size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteSchedule(s.id)}
                                                    className="p-2 rounded-xl text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-all hover:scale-105"
                                                    title="Delete Schedule"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Schedule Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="glass-morphism w-full max-w-md rounded-3xl p-8 relative overflow-hidden border border-white/20 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        {/* Background glowing shapes */}
                        <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/20 blur-3xl -mr-20 -mt-20 rounded-full"></div>
                        <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/20 blur-3xl -ml-20 -mb-20 rounded-full"></div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                                <h3 className="text-xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent">Add New Schedule</h3>
                                <button 
                                    onClick={() => setIsCreateModalOpen(false)} 
                                    className="p-1.5 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleCreateSchedule} className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-1.5 block">Select Bus</label>
                                    <select
                                        required
                                        value={formData.bus_id}
                                        onChange={(e) => setFormData({ ...formData, bus_id: e.target.value })}
                                        className="glass-input w-full py-3 px-4 rounded-xl text-sm"
                                    >
                                        <option value="" className="bg-slate-900 text-white">Choose a bus...</option>
                                        {buses.map(bus => (
                                            <option key={bus.id} value={bus.id} className="bg-slate-900 text-white">{bus.bus_number} ({bus.type})</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-1.5 block">Select Route</label>
                                    <select
                                        required
                                        value={formData.route_id}
                                        onChange={(e) => setFormData({ ...formData, route_id: e.target.value })}
                                        className="glass-input w-full py-3 px-4 rounded-xl text-sm"
                                    >
                                        <option value="" className="bg-slate-900 text-white">Choose a route...</option>
                                        {routes.map(r => (
                                            <option key={r.id} value={r.id} className="bg-slate-900 text-white">{r.from_name} → {r.to_name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-1.5 block">Departure</label>
                                        <input
                                            type="datetime-local"
                                            required
                                            value={formData.departure_datetime}
                                            onChange={(e) => setFormData({ ...formData, departure_datetime: e.target.value })}
                                            className="glass-input w-full py-3 px-3 rounded-xl text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-1.5 block">Arrival</label>
                                        <input
                                            type="datetime-local"
                                            value={formData.arrival_datetime}
                                            onChange={(e) => setFormData({ ...formData, arrival_datetime: e.target.value })}
                                            className="glass-input w-full py-3 px-3 rounded-xl text-xs"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-1.5 block">Fare (LKR)</label>
                                    <input
                                        type="number"
                                        required
                                        placeholder="1500.00"
                                        value={formData.fare}
                                        onChange={(e) => setFormData({ ...formData, fare: e.target.value })}
                                        className="glass-input w-full py-3 px-4 rounded-xl text-sm"
                                    />
                                </div>

                                <button type="submit" className="btn-primary w-full py-3.5 mt-4 font-bold tracking-wider uppercase text-sm">
                                    Create Schedule
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Passenger List Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="glass-morphism w-full max-w-3xl rounded-3xl p-8 border border-white/20 shadow-2xl max-h-[80vh] flex flex-col">
                        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                            <div>
                                <h3 className="text-xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent">Passenger Manifest</h3>
                                <p className="text-xs text-gray-400 mt-1">
                                    {selectedSchedule?.from_name} to {selectedSchedule?.to_name} • {selectedSchedule?.departure_datetime ? format(new Date(selectedSchedule.departure_datetime), 'HH:mm dd MMM') : ''}
                                </p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-grow overflow-auto">
                            <table className="w-full text-left">
                                <thead className="text-xs uppercase tracking-wider text-cyan-300/80 bg-white/5 border-b border-white/10 font-bold">
                                    <tr>
                                        <th className="px-4 py-3">Ref</th>
                                        <th className="px-4 py-3">Passenger</th>
                                        <th className="px-4 py-3">Seats</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-sm">
                                    {passengers.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-8 text-gray-400">
                                                No bookings for this schedule yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        passengers.map((p, idx) => (
                                            <tr key={idx} className="hover:bg-white/5 transition-colors">
                                                <td className="px-4 py-3 text-sm font-mono text-cyan-400 font-bold">{p.booking_ref}</td>
                                                <td className="px-4 py-3">
                                                    <div className="text-sm font-bold text-white">{p.passenger_name}</div>
                                                    <div className="text-xs text-gray-400">{p.passenger_phone}</div>
                                                </td>
                                                <td className="px-4 py-3 text-sm font-semibold">{p.seats}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${p.status === 'PAID' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                                                        {p.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OperatorSchedules;
