import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { toast } from 'react-hot-toast';
import { Check, X, Clock, User } from 'lucide-react';

const AdminRoleRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await api.get('/role-requests/admin?status=PENDING');
            setRequests(res.data.requests);
        } catch (error) {
            toast.error('Failed to load role requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            await api.patch(`/role-requests/admin/${id}/${action}`);
            toast.success(`Request ${action}ed successfully`);
            fetchRequests();
        } catch (error) {
            toast.error(`Failed to ${action} request`);
        }
    };

    if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Role Requests</h1>

            <div className="glass-morphism rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-white bg-opacity-5 text-xs uppercase text-gray-400">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Requested Role</th>
                            <th className="px-6 py-4">Note</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white divide-opacity-5 text-sm">
                        {requests.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No pending requests</td>
                            </tr>
                        ) : (
                            requests.map((req) => (
                                <tr key={req.id} className="hover:bg-white hover:bg-opacity-[0.02] transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary-500 bg-opacity-20 flex items-center justify-center">
                                                <User size={16} className="text-primary-400" />
                                            </div>
                                            <div>
                                                <div className="font-bold">{req.user_name}</div>
                                                <div className="text-xs text-gray-500">{req.user_email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 bg-blue-500 bg-opacity-10 text-blue-400 rounded text-xs font-bold uppercase">
                                            {req.requested_role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400 italic">
                                        {req.note || 'No note provided'}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        {new Date(req.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleAction(req.id, 'approve')}
                                                className="p-2 bg-green-500 bg-opacity-10 text-green-500 rounded-lg hover:bg-opacity-20 transition-all"
                                                title="Approve"
                                            >
                                                <Check size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleAction(req.id, 'reject')}
                                                className="p-2 bg-red-500 bg-opacity-10 text-red-500 rounded-lg hover:bg-opacity-20 transition-all"
                                                title="Reject"
                                            >
                                                <X size={18} />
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
    );
};

export default AdminRoleRequests;
