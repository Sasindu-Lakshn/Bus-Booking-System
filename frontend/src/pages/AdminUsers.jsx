import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { RefreshCcw } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/users');
            setUsers(res.data.users);
        } catch (error) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const toggleUserStatus = async (id, currentStatus) => {
        const newStatus = currentStatus.toUpperCase() === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        try {
            await api.patch(`/admin/users/${id}/status`, { status: newStatus });
            toast.success(`User ${newStatus.toLowerCase()}`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

        try {
            await api.delete(`/admin/users/${id}`);
            toast.success('User deleted successfully');
            fetchUsers();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.error || 'Failed to delete user');
        }
    };

    if (loading) return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>;

    return (
        <div className="glass-morphism rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white border-opacity-5 flex justify-between items-center">
                <h2 className="text-xl font-bold">User Management</h2>
                <button onClick={fetchUsers} className="p-2 hover:bg-dark-lightest rounded-lg transition-colors">
                    <RefreshCcw size={18} />
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="text-xs uppercase text-gray-400 border-b border-white border-opacity-5">
                        <tr>
                            <th className="px-6 py-4">User</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white divide-opacity-5 text-sm">
                        {users.map((u) => (
                            <tr key={u.id} className="hover:bg-white hover:bg-opacity-[0.02] transition-colors">
                                <td className="px-6 py-4">
                                    <div className="font-bold">{u.name}</div>
                                    <div className="text-xs text-gray-500">{u.email}</div>
                                </td>
                                <td className="px-6 py-4 capitalize">{u.role}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${u.status.toUpperCase() === 'ACTIVE' ? 'bg-green-500 bg-opacity-10 text-green-400' : 'bg-red-500 bg-opacity-10 text-red-400'}`}>
                                        {u.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => toggleUserStatus(u.id, u.status)}
                                            className={`text-xs font-bold underline ${u.status.toUpperCase() === 'ACTIVE' ? 'text-yellow-400 hover:text-yellow-300' : 'text-green-400 hover:text-green-300'}`}
                                        >
                                            {u.status.toUpperCase() === 'ACTIVE' ? 'Suspend' : 'Activate'}
                                        </button>
                                        <button
                                            onClick={() => deleteUser(u.id)}
                                            className="text-xs font-bold underline text-red-500 hover:text-red-400"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
