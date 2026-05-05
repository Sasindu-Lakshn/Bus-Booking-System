import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Users, DollarSign, TrendingUp, AlertCircle, ShieldAlert, UserPlus, RefreshCcw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        setLoading(true);
        try {
            const [reportRes, userRes] = await Promise.all([
                api.get('/admin/reports'),
                api.get('/admin/users')
            ]);
            setStats(reportRes.data.reports);
            setUsers(userRes.data.users);
        } catch (error) {
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    const toggleUserStatus = async (id, currentStatus) => {
        const newStatus = currentStatus.toUpperCase() === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        try {
            await api.patch(`/admin/users/${id}/status`, { status: newStatus });
            toast.success(`User ${newStatus.toLowerCase()}`);
            fetchAdminData();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

        try {
            await api.delete(`/admin/users/${id}`);
            toast.success('User deleted successfully');
            fetchAdminData();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.error || 'Failed to delete user');
        }
    };

    if (loading) return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>;

    return (
        <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="glass-morphism p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="bg-primary-500 bg-opacity-10 p-3 rounded-xl"><DollarSign className="text-primary-500" /></div>
                        <div>
                            <p className="text-gray-400 text-sm">Total Revenue</p>
                            <h3 className="text-2xl font-bold">LKR {stats?.summary.total_revenue.toLocaleString()}</h3>
                        </div>
                    </div>
                </div>
                <div className="glass-morphism p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="bg-green-500 bg-opacity-10 p-3 rounded-xl"><TrendingUp className="text-green-500" /></div>
                        <div>
                            <p className="text-gray-400 text-sm">Active Bookings</p>
                            <h3 className="text-2xl font-bold">{stats?.summary.active_bookings}</h3>
                        </div>
                    </div>
                </div>
                <div className="glass-morphism p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="bg-red-500 bg-opacity-10 p-3 rounded-xl"><ShieldAlert className="text-red-500" /></div>
                        <div>
                            <p className="text-gray-400 text-sm">Cancellations</p>
                            <h3 className="text-2xl font-bold">{stats?.summary.total_cancellations}</h3>
                        </div>
                    </div>
                </div>
                <div className="glass-morphism p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className="bg-purple-500 bg-opacity-10 p-3 rounded-xl"><Users className="text-purple-500" /></div>
                        <div>
                            <p className="text-gray-400 text-sm">Total Users</p>
                            <h3 className="text-2xl font-bold">{users.length}</h3>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* User Management Table */}
                <div className="lg:col-span-2 glass-morphism rounded-2xl overflow-hidden">
                    <div className="p-6 border-b border-white border-opacity-5 flex justify-between items-center">
                        <h2 className="text-xl font-bold">User Management</h2>
                        <button onClick={fetchAdminData} className="p-2 hover:bg-dark-lightest rounded-lg transition-colors">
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

                {/* Recent Daily Revenue */}
                <div className="glass-morphism rounded-2xl p-6">
                    <h2 className="text-xl font-bold mb-6">Recent Revenue</h2>
                    <div className="space-y-4">
                        {stats?.daily.map((day, idx) => (
                            <div key={idx} className="flex justify-between items-center p-3 bg-dark-lightest rounded-xl">
                                <div>
                                    <div className="text-sm font-bold text-white">{format(new Date(day.date), 'MMM dd')}</div>
                                    <div className="text-[10px] text-gray-500">{day.count} Booking(s)</div>
                                </div>
                                <div className="text-primary-400 font-bold">LKR {day.revenue.toLocaleString()}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Revenue Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="glass-morphism p-6 rounded-2xl">
                    <h2 className="text-xl font-bold mb-4">Daily Revenue Trend</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.daily || []}>
                                <defs>
                                    <linearGradient id="colorDaily" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis
                                    dataKey="date"
                                    stroke="#9ca3af"
                                    tickFormatter={(val) => format(new Date(val), 'MMM dd')}
                                />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                    labelFormatter={(label) => format(new Date(label), 'MMM dd, yyyy')}
                                />
                                <Legend />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#8b5cf6"
                                    fillOpacity={1}
                                    fill="url(#colorDaily)"
                                    name="Daily Revenue"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-morphism p-6 rounded-2xl">
                    <h2 className="text-xl font-bold mb-4">Monthly Revenue Trend</h2>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.monthly || []}>
                                <defs>
                                    <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                                <XAxis
                                    dataKey="month"
                                    stroke="#9ca3af"
                                />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#10b981"
                                    fillOpacity={1}
                                    fill="url(#colorMonthly)"
                                    name="Monthly Revenue"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
