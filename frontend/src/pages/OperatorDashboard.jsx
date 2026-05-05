import React, { useState, useEffect } from 'react';
import api from '../api/api';
import { toast } from 'react-hot-toast';

const OperatorDashboard = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSchedules();
    }, []);

    const fetchSchedules = async () => {
        try {
            const res = await api.get('/operator/schedules');
            setSchedules(res.data.schedules);
        } catch (error) {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-morphism p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div>
                            <p className="text-gray-400 text-sm">Active Schedules</p>
                            <h3 className="text-2xl font-bold">{schedules.filter(s => s.status === 'scheduled' || s.status === 'ongoing').length}</h3>
                        </div>
                    </div>
                </div>
                <div className="glass-morphism p-6 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div>
                            <p className="text-gray-400 text-sm">Total Bookings Today</p>
                            <h3 className="text-2xl font-bold">{schedules.reduce((acc, curr) => acc + curr.booked_count, 0)}</h3>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OperatorDashboard;
