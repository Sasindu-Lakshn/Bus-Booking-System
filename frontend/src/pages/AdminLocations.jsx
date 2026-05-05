import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { MapPin, Plus, Edit2, Trash2, X, Save, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminLocations = () => {
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLocation, setEditingLocation] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        district: ''
    });

    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchLocations = async () => {
        try {
            const res = await api.get('/locations');
            setLocations(res.data.locations);
        } catch (error) {
            toast.error('Failed to fetch locations');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingLocation) {
                await api.put(`/locations/${editingLocation.id}`, formData);
                toast.success('Location updated');
            } else {
                await api.post('/locations', formData);
                toast.success('Location added');
            }
            setIsModalOpen(false);
            setEditingLocation(null);
            setFormData({ name: '', district: '' });
            fetchLocations();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this location?')) return;
        try {
            await api.delete(`/locations/${id}`);
            toast.success('Location deleted');
            fetchLocations();
        } catch (error) {
            toast.error('Failed to delete location');
        }
    };

    const filteredLocations = locations.filter(l =>
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.district.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">Location Management</h1>
                    <p className="text-gray-400">Manage cities and transit hubs</p>
                </div>
                <button
                    onClick={() => { setEditingLocation(null); setFormData({ name: '', district: '' }); setIsModalOpen(true); }}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    <span>Add Location</span>
                </button>
            </div>

            <div className="glass-morphism p-4 rounded-2xl flex items-center gap-3">
                <Search size={20} className="text-gray-500" />
                <input
                    type="text"
                    placeholder="Search locations or districts..."
                    className="bg-transparent border-none outline-none text-white w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredLocations.map((loc) => (
                    <div key={loc.id} className="glass-morphism p-6 rounded-3xl group relative transition-all hover:bg-white hover:bg-opacity-5">
                        <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => { setEditingLocation(loc); setFormData({ name: loc.name, district: loc.district }); setIsModalOpen(true); }} className="p-1.5 hover:text-primary-400 transition-colors">
                                <Edit2 size={14} />
                            </button>
                            <button onClick={() => handleDelete(loc.id)} className="p-1.5 hover:text-red-400 transition-colors">
                                <Trash2 size={14} />
                            </button>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="bg-primary-500 bg-opacity-10 p-3 rounded-xl">
                                <MapPin className="text-primary-500" size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-white">{loc.name}</h3>
                                <p className="text-xs text-gray-500 uppercase tracking-widest">{loc.district}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80 backdrop-blur-sm">
                    <div className="glass-morphism w-full max-w-sm rounded-3xl p-8 border border-white border-opacity-10">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold">{editingLocation ? 'Edit Location' : 'Add Location'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X size={24} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">City Name</label>
                                <input
                                    type="text"
                                    required
                                    className="input-field w-full"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">District</label>
                                <input
                                    type="text"
                                    required
                                    className="input-field w-full"
                                    value={formData.district}
                                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-gray-400 hover:text-white">Cancel</button>
                                <button type="submit" className="btn-primary px-6 py-2 flex items-center gap-2">
                                    <Save size={18} />
                                    <span>{editingLocation ? 'Update' : 'Save'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminLocations;
