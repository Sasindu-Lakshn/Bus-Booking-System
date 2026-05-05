import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Route as RouteIcon, Plus, Edit2, Trash2, X, Save, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminRoutes = () => {
    const [routes, setRoutes] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoute, setEditingRoute] = useState(null);
    const [formData, setFormData] = useState({
        route_number: '',
        from_location_id: '',
        to_location_id: '',
        distance_km: '',
        duration_minutes: ''
    });

    useEffect(() => {
        fetchRoutes();
        fetchLocations();
    }, []);

    const fetchRoutes = async () => {
        try {
            const res = await api.get('/routes');
            setRoutes(res.data.routes);
        } catch (error) {
            toast.error('Failed to fetch routes');
        } finally {
            setLoading(false);
        }
    };

    const fetchLocations = async () => {
        try {
            const res = await api.get('/locations');
            setLocations(res.data.locations);
        } catch (error) {
            console.error('Failed to fetch locations', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingRoute) {
                await api.put(`/routes/${editingRoute.id}`, formData);
                toast.success('Route updated successfully');
            } else {
                await api.post('/routes', formData);
                toast.success('Route created successfully');
            }
            setIsModalOpen(false);
            setEditingRoute(null);
            resetForm();
            fetchRoutes();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this route?')) return;
        try {
            await api.delete(`/routes/${id}`);
            toast.success('Route deleted');
            fetchRoutes();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete route');
        }
    };

    const resetForm = () => {
        setFormData({
            route_number: '',
            from_location_id: '',
            to_location_id: '',
            distance_km: '',
            duration_minutes: ''
        });
    };

    const openEditModal = (route) => {
        setEditingRoute(route);
        setFormData({
            route_number: route.route_number || '',
            from_location_id: route.from_location_id,
            to_location_id: route.to_location_id,
            distance_km: route.distance_km || '',
            duration_minutes: route.duration_minutes || ''
        });
        setIsModalOpen(true);
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white">Route Management</h1>
                    <p className="text-gray-400">Manage bus routes and connections</p>
                </div>
                <button
                    onClick={() => { resetForm(); setEditingRoute(null); setIsModalOpen(true); }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    <span>Add New Route</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {routes.map((route) => (
                    <div key={route.id} className="glass-morphism p-6 rounded-3xl group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                            <button onClick={() => openEditModal(route)} className="p-2 bg-dark-lightest hover:bg-white hover:text-dark rounded-xl transition-all">
                                <Edit2 size={16} />
                            </button>
                            <button onClick={() => handleDelete(route.id)} className="p-2 bg-red-500 bg-opacity-20 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all">
                                <Trash2 size={16} />
                            </button>
                        </div>

                        <div className="flex items-start gap-4 mb-6">
                            <div className="bg-primary-500 bg-opacity-10 p-4 rounded-2xl flex flex-col items-center justify-center min-w-[80px]">
                                <RouteIcon className="text-primary-500 mb-1" size={24} />
                                {route.route_number && (
                                    <span className="text-xs font-bold text-primary-500 bg-primary-500 bg-opacity-10 px-2 py-1 rounded-md">
                                        {route.route_number}
                                    </span>
                                )}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 text-white font-bold text-lg">
                                    <span>{route.from_name}</span>
                                    <ArrowRight size={18} className="text-primary-500" />
                                    <span>{route.to_name}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Distance</span>
                                <span className="text-white font-semibold">{route.distance_km ? `${route.distance_km} km` : 'N/A'}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Duration</span>
                                <span className="text-white font-semibold">{route.duration_minutes ? `${route.duration_minutes} min` : 'N/A'}</span>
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
                            <h2 className="text-2xl font-bold">{editingRoute ? 'Edit Route' : 'Add New Route'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X size={24} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Route Number</label>
                                <input
                                    type="text"
                                    className="input-field w-full"
                                    value={formData.route_number}
                                    onChange={(e) => setFormData({ ...formData, route_number: e.target.value })}
                                    placeholder="e.g. R-001"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">From Location</label>
                                <select
                                    required
                                    className="input-field w-full"
                                    value={formData.from_location_id}
                                    onChange={(e) => setFormData({ ...formData, from_location_id: e.target.value })}
                                >
                                    <option value="">Select location...</option>
                                    {locations.map(loc => (
                                        <option key={loc.id} value={loc.id}>{loc.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">To Location</label>
                                <select
                                    required
                                    className="input-field w-full"
                                    value={formData.to_location_id}
                                    onChange={(e) => setFormData({ ...formData, to_location_id: e.target.value })}
                                >
                                    <option value="">Select location...</option>
                                    {locations.map(loc => (
                                        <option key={loc.id} value={loc.id}>{loc.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Distance (km)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="input-field w-full"
                                        value={formData.distance_km}
                                        onChange={(e) => setFormData({ ...formData, distance_km: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Duration (min)</label>
                                    <input
                                        type="number"
                                        className="input-field w-full"
                                        value={formData.duration_minutes}
                                        onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 rounded-2xl text-sm font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
                                <button type="submit" className="btn-primary px-8 py-3 flex items-center gap-2">
                                    <Save size={18} />
                                    <span>{editingRoute ? 'Update' : 'Save Route'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminRoutes;
