import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Bus, Plus, Edit2, Trash2, X, Check, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminBuses = () => {
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBus, setEditingBus] = useState(null);
    const [formData, setFormData] = useState({
        bus_number: '',
        name: '',
        type: 'LUXURY',
        total_seats: 40,
        seat_layout: { rows: 10, cols: 4 },
        status: 'active'
    });

    useEffect(() => {
        fetchBuses();
    }, []);

    const fetchBuses = async () => {
        try {
            const res = await api.get('/buses');
            setBuses(res.data.buses);
        } catch (error) {
            toast.error('Failed to fetch buses');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingBus) {
                await api.put(`/buses/${editingBus.id}`, formData);
                toast.success('Bus updated successfully');
            } else {
                await api.post('/buses', formData);
                toast.success('Bus added successfully');
            }
            setIsModalOpen(false);
            setEditingBus(null);
            resetForm();
            fetchBuses();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this bus?')) return;
        try {
            await api.delete(`/buses/${id}`);
            toast.success('Bus deleted');
            fetchBuses();
        } catch (error) {
            toast.error('Failed to delete bus');
        }
    };

    const resetForm = () => {
        setFormData({
            bus_number: '',
            name: '',
            type: 'LUXURY',
            total_seats: 40,
            seat_layout: { rows: 10, cols: 4 },
            status: 'active'
        });
    };

    const openEditModal = (bus) => {
        setEditingBus(bus);
        setFormData({
            bus_number: bus.bus_number,
            name: bus.name || '',
            type: bus.type,
            total_seats: bus.seat_count,
            seat_layout: typeof bus.seat_layout_json === 'string' ? JSON.parse(bus.seat_layout_json) : bus.seat_layout_json,
            status: bus.status || 'active'
        });
        setIsModalOpen(true);
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white">Bus Management</h1>
                    <p className="text-gray-400">Manage your fleet and seat configurations</p>
                </div>
                <button
                    onClick={() => { resetForm(); setEditingBus(null); setIsModalOpen(true); }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    <span>Add New Bus</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {buses.map((bus) => (
                    <div key={bus.id} className="glass-morphism p-6 rounded-3xl group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                            <button onClick={() => openEditModal(bus)} className="p-2 bg-dark-lightest hover:bg-white hover:text-dark rounded-xl transition-all">
                                <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDelete(bus.id)} className="p-2 bg-red-500 bg-opacity-20 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all">
                                <Trash2 size={16} />
                            </button>
                        </div>

                        <div className="flex items-start gap-4 mb-6">
                            <div className="bg-primary-500 bg-opacity-10 p-4 rounded-2xl">
                                <Bus className="text-primary-500" size={32} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">{bus.bus_number}</h3>
                                <p className="text-gray-400 text-sm">{bus.name || 'Unnamed Bus'}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Type</span>
                                <span className="text-white font-semibold">{bus.type}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Total Seats</span>
                                <span className="text-white font-semibold">{bus.seat_count}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Status</span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${bus.status === 'active' ? 'bg-green-500 bg-opacity-10 text-green-400' : 'bg-red-500 bg-opacity-10 text-red-400'}`}>
                                    {bus.status}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80 backdrop-blur-sm">
                    <div className="glass-morphism w-full max-w-md rounded-3xl p-8 border border-white border-opacity-10 animate-scale-in">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold">{editingBus ? 'Edit Bus' : 'Add New Bus'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X size={24} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Bus Number</label>
                                <input
                                    type="text"
                                    required
                                    className="input-field w-full"
                                    value={formData.bus_number}
                                    onChange={(e) => setFormData({ ...formData, bus_number: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Bus Name</label>
                                <input
                                    type="text"
                                    className="input-field w-full"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Type</label>
                                    <select
                                        className="input-field w-full"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        <option value="LUXURY">LUXURY</option>
                                        <option value="SUPER_LUXURY">SUPER LUXURY</option>
                                        <option value="SEMI_LUXURY">SEMI LUXURY</option>
                                        <option value="NORMAL">NORMAL</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Seats</label>
                                    <input
                                        type="number"
                                        className="input-field w-full"
                                        value={formData.total_seats}
                                        onChange={(e) => setFormData({ ...formData, total_seats: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 rounded-2xl text-sm font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
                                <button type="submit" className="btn-primary px-8 py-3 flex items-center gap-2">
                                    <Save size={18} />
                                    <span>{editingBus ? 'Update' : 'Save Bus'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminBuses;
