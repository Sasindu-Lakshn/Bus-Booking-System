import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Phone, Shield, Save, Camera } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/api';

const Profile = () => {
    const { user, setUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        picture: user?.picture || ''
    });

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                picture: user.picture || ''
            }));
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.put('/auth/profile', formData);
            setUser({ ...user, ...formData });
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row gap-8">
                {/* Left Sidebar - Profile Card */}
                <div className="md:w-1/3">
                    <div className="glass-morphism p-8 rounded-3xl text-center border border-white/5 shadow-2xl">
                        <div className="relative inline-block mb-6 group">
                            {formData.picture ? (
                                <img
                                    src={formData.picture}
                                    alt={formData.name}
                                    className="w-32 h-32 rounded-3xl object-cover border-4 border-primary-500/50 shadow-xl"
                                />
                            ) : (
                                <div className="w-32 h-32 rounded-3xl bg-primary-600 flex items-center justify-center text-4xl font-bold text-white shadow-xl">
                                    {formData.name[0]}
                                </div>
                            )}
                            <button className="absolute -bottom-2 -right-2 bg-dark-lighter p-2 rounded-xl border border-white/10 text-primary-400 hover:text-white transition-all shadow-lg">
                                <Camera size={20} />
                            </button>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-1">{formData.name}</h2>
                        <div className="flex items-center justify-center gap-2 text-primary-400 text-xs font-bold uppercase tracking-widest bg-primary-500/10 py-1 px-3 rounded-full w-fit mx-auto">
                            <Shield size={12} />
                            {user?.role}
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
                            <div className="flex items-center gap-3 text-sm text-gray-400">
                                <Mail size={16} className="text-primary-500" />
                                <span>{formData.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-400 font-mono">
                                <Phone size={16} className="text-primary-500" />
                                <span>{formData.phone || 'No phone added'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Area - Edit Form */}
                <div className="flex-grow">
                    <div className="glass-morphism p-8 md:p-10 rounded-3xl border border-white/5 shadow-2xl">
                        <h3 className="text-2xl font-bold text-white mb-8">Personal Information</h3>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            required
                                            className="input-field w-full h-14"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            disabled
                                            className="input-field w-full h-14 opacity-50 cursor-not-allowed"
                                            value={formData.email}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                                    <div className="relative">
                                        <input
                                            type="tel"
                                            placeholder="+94 XX XXX XXXX"
                                            className="input-field w-full h-14 font-mono"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Profile Picture URL</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="https://..."
                                            className="input-field w-full h-14"
                                            value={formData.picture}
                                            onChange={(e) => setFormData({ ...formData, picture: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-primary w-full md:w-fit px-12 h-14 flex items-center justify-center gap-3 text-lg shadow-xl shadow-primary-600/20"
                                >
                                    {loading ? (
                                        <div className="h-6 w-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <>
                                            <Save size={20} />
                                            <span>Save Changes</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="mt-8 glass-morphism p-6 rounded-3xl border border-red-500/10 bg-red-500/5">
                        <div className="flex gap-4">
                            <div className="bg-red-500/10 p-3 rounded-2xl h-fit">
                                <Shield className="text-red-500" size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-white text-lg">Account Security</h4>
                                <p className="text-sm text-gray-400 mb-4">Want to change your password or delete your account? Please contact support for security verification.</p>
                                <button onClick={() => navigate('/contact')} className="text-sm font-bold text-red-400 hover:text-red-300 transition-colors">Contact Support</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
