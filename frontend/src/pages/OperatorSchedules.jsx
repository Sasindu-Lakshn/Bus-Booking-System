import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Users, ChevronRight, Plus, Trash2, X, Clock, Calendar, MapPin, Bus, DollarSign } from 'lucide-react';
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

    if (loading) return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>;

    return (
        <div className="space-y-6">
            <div className="glass-morphism rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white border-opacity-5 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Schedule Management</h2>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm"
                        >
                            <Plus size={18} />
                            Add Schedule
                        </button>
                        <button onClick={fetchSchedules} className="p-2 hover:bg-dark-lightest rounded-lg transition-colors text-sm border border-white border-opacity-10">
                            Refresh
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="text-xs uppercase text-gray-400 border-b border-white border-opacity-5">
                            <tr>
                                <th className="px-6 py-4">Bus</th>
                                <th className="px-6 py-4">Route</th>
                                <th className="px-6 py-4">Departure</th>
                                <th className="px-6 py-4">Occupancy</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white divide-opacity-5">
                            {schedules.map((s) => (
                                <tr key={s.id} className="hover:bg-white hover:bg-opacity-[0.02] transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold">{s.bus_number}</div>
                                        <div className="text-xs text-gray-500">{s.type}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm">{s.from_name} → {s.to_name}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-semibold">{format(new Date(s.departure_datetime), 'HH:mm')}</div>
                                        <div className="text-xs text-gray-500">{format(new Date(s.departure_datetime), 'MMM dd')}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="w-24 bg-dark-lightest h-2 rounded-full overflow-hidden">
                                            <div
                                                className="bg-primary-500 h-full"
                                                style={{ width: `${(s.booked_count / 40) * 100}%` }}
                                            ></div>
                                        </div>
                                        <div className="text-[10px] mt-1 text-gray-400">{s.booked_count} Seats Booked</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <select
                                            value={s.status}
                                            onChange={(e) => handleStatusUpdate(s.id, e.target.value)}
                                            className="bg-dark-lightest border border-white border-opacity-10 rounded text-xs px-2 py-1 outline-none"
                                        >
                                            <option value="scheduled">Scheduled</option>
                                            <option value="ongoing">Ongoing</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleViewPassengers(s)}
                                                className="text-primary-400 hover:text-primary-300 p-1 rounded-lg hover:bg-primary-500 hover:bg-opacity-10 transition-colors"
                                                title="View Passengers"
                                            >
                                                <Users size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteSchedule(s.id)}
                                                className="text-red-400 hover:text-red-300 p-1 rounded-lg hover:bg-red-500 hover:bg-opacity-10 transition-colors"
                                                title="Delete Schedule"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Schedule Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80 backdrop-blur-sm">
                    <div className="glass-morphism w-full max-w-md rounded-3xl p-8 relative overflow-hidden">
                        {/* Background blobs */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500 opacity-10 blur-3xl -mr-16 -mt-16 rounded-full"></div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-2xl font-bold">Add New Schedule</h3>
                                <button onClick={() => setIsCreateModalOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleCreateSchedule} className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Select Bus</label>
                                    <div className="relative">
                                        <select
                                            required
                                            value={formData.bus_id}
                                            onChange={(e) => setFormData({ ...formData, bus_id: e.target.value })}
                                            className="input-field w-full py-3"
                                        >
                                            <option value="">Choose a bus...</option>
                                            {buses.map(bus => (
                                                <option key={bus.id} value={bus.id}>{bus.bus_number} ({bus.name || 'Unnamed'})</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Select Route</label>
                                    <div className="relative">
                                        <select
                                            required
                                            value={formData.route_id}
                                            onChange={(e) => setFormData({ ...formData, route_id: e.target.value })}
                                            className="input-field w-full py-3"
                                        >
                                            <option value="">Choose a route...</option>
                                            {routes.map(r => (
                                                <option key={r.id} value={r.id}>{r.from_name} → {r.to_name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Departure</label>
                                        <div className="relative">
                                            <input
                                                type="datetime-local"
                                                required
                                                value={formData.departure_datetime}
                                                onChange={(e) => setFormData({ ...formData, departure_datetime: e.target.value })}
                                                className="input-field w-full py-3 text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Arrival</label>
                                        <div className="relative">
                                            <input
                                                type="datetime-local"
                                                value={formData.arrival_datetime}
                                                onChange={(e) => setFormData({ ...formData, arrival_datetime: e.target.value })}
                                                className="input-field w-full py-3 text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Fare (LKR)</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            required
                                            placeholder="1500.00"
                                            value={formData.fare}
                                            onChange={(e) => setFormData({ ...formData, fare: e.target.value })}
                                            className="input-field w-full py-3"
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="btn-primary w-full py-4 mt-4 font-bold tracking-widest uppercase text-sm">
                                    Create Schedule
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Passenger List Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80 backdrop-blur-sm">
                    <div className="glass-morphism w-full max-w-4xl rounded-3xl p-8 max-h-[80vh] overflow-hidden flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-2xl font-bold">Passenger Manifest</h3>
                                <p className="text-sm text-gray-400">{selectedSchedule?.from_name} to {selectedSchedule?.to_name} • {format(new Date(selectedSchedule?.departure_datetime), 'HH:mm')}</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-dark-lightest rounded-full">
                                <ChevronRight size={24} className="rotate-90" />
                            </button>
                        </div>

                        <div className="flex-grow overflow-auto">
                            <table className="w-full text-left">
                                <thead className="text-xs uppercase text-gray-400 border-b border-white border-opacity-5">
                                    <tr>
                                        <th className="px-4 py-3">Ref</th>
                                        <th className="px-4 py-3">Passenger</th>
                                        <th className="px-4 py-3">Seats</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white divide-opacity-5">
                                    {passengers.map((p, idx) => (
                                        <tr key={idx}>
                                            <td className="px-4 py-3 text-sm font-mono">{p.booking_ref}</td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm font-bold">{p.passenger_name}</div>
                                                <div className="text-xs text-gray-500">{p.passenger_phone}</div>
                                            </td>
                                            <td className="px-4 py-3 text-sm">{p.seats}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${p.status === 'PAID' ? 'bg-green-500 bg-opacity-10 text-green-400' : 'bg-yellow-500 bg-opacity-10 text-yellow-400'}`}>
                                                    {p.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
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
