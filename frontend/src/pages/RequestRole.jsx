import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { toast } from 'react-hot-toast';
import { Shield, Briefcase, Clock, CheckCircle, XCircle } from 'lucide-react';

const RequestRole = () => {
    const [myRequests, setMyRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ requestedRole: 'operator', note: '' });

    useEffect(() => {
        fetchMyRequests();
    }, []);

    const fetchMyRequests = async () => {
        try {
            const res = await api.get('/role-requests/my');
            setMyRequests(res.data.requests);
        } catch (error) {
            toast.error('Failed to load your requests');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.post('/role-requests', formData);
            toast.success('Request submitted successfully');
            setFormData({ requestedRole: 'operator', note: '' });
            fetchMyRequests();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to submit request');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'PENDING': return <Clock className="text-yellow-500" size={18} />;
            case 'APPROVED': return <CheckCircle className="text-green-500" size={18} />;
            case 'REJECTED': return <XCircle className="text-red-500" size={18} />;
            default: return null;
        }
    };

    if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold">Request Staff Role</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Request Form */}
                <div className="glass-morphism p-8 rounded-2xl">
                    <h2 className="text-xl font-bold mb-6">Submit New Request</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Role Interested In</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, requestedRole: 'operator' })}
                                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${formData.requestedRole === 'operator' ? 'border-primary-500 bg-primary-500 bg-opacity-10' : 'border-white border-opacity-10 hover:border-white hover:border-opacity-20'}`}
                                >
                                    <Briefcase size={24} className={formData.requestedRole === 'operator' ? 'text-primary-500' : 'text-gray-400'} />
                                    <span className="font-bold">Operator</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, requestedRole: 'admin' })}
                                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${formData.requestedRole === 'admin' ? 'border-primary-500 bg-primary-500 bg-opacity-10' : 'border-white border-opacity-10 hover:border-white hover:border-opacity-20'}`}
                                >
                                    <Shield size={24} className={formData.requestedRole === 'admin' ? 'text-primary-500' : 'text-gray-400'} />
                                    <span className="font-bold">Admin</span>
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Why do you want this role? (Optional)</label>
                            <textarea
                                value={formData.note}
                                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                className="w-full bg-white bg-opacity-5 border border-white border-opacity-10 rounded-xl p-4 focus:outline-none focus:border-primary-500 min-h-[120px]"
                                placeholder="Explain your experience or reason..."
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary-500/20 transition-all"
                        >
                            {submitting ? 'Submitting...' : 'Submit Request'}
                        </button>
                    </form>
                </div>

                {/* Previous Requests */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold">Your Request History</h2>
                    {myRequests.length === 0 ? (
                        <div className="glass-morphism p-8 rounded-2xl text-center text-gray-500">
                            No previous requests found.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {myRequests.map((req) => (
                                <div key={req.id} className="glass-morphism p-6 rounded-2xl flex justify-between items-center">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-bold uppercase text-sm">Request for {req.requested_role}</span>
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            Submitted on {new Date(req.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(req.status)}
                                            <span className={`text-xs font-bold ${req.status === 'PENDING' ? 'text-yellow-500' : req.status === 'APPROVED' ? 'text-green-500' : 'text-red-500'}`}>
                                                {req.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RequestRole;
