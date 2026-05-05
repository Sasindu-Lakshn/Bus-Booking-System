import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { Users, DollarSign, TrendingUp, ShieldAlert } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';

const AdminReports = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/reports');
            setStats(res.data.reports);
        } catch (error) {
            toast.error('Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>;

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-white">Analytics & Reports</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            </div>

            {/* Income Report */}
            <div className="glass-morphism rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-6">Daily Revenue Report</h2>
                <div className="space-y-4">
                    {stats?.daily.map((day, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-dark-lightest rounded-xl">
                            <div>
                                <div className="text-sm font-bold text-white">{format(new Date(day.date), 'MMM dd, yyyy')}</div>
                                <div className="text-[10px] text-gray-500">{day.count} Booking(s)</div>
                            </div>
                            <div className="text-primary-400 font-bold">LKR {day.revenue.toLocaleString()}</div>
                        </div>
                    ))}
                    {stats?.daily.length === 0 && (
                        <div className="text-center text-gray-500 py-4">No revenue data available</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminReports;
