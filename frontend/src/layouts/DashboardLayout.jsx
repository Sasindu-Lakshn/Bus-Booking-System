import React, { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Calendar,
    Bus,
    Users,
    MapPin,
    BarChart3,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    ShieldCheck,
    Route
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [isSidebarOpen, setSidebarOpen] = React.useState(true);

    // Redirect users to their correct dashboard if they're on the wrong one
    useEffect(() => {
        if (user) {
            const currentPath = location.pathname;

            // Check if admin is on operator pages
            if (user.role === 'admin' && currentPath.startsWith('/operator')) {
                navigate('/admin/dashboard', { replace: true });
            }
            // Check if operator is on admin pages
            else if (user.role === 'operator' && currentPath.startsWith('/admin')) {
                navigate('/operator/dashboard', { replace: true });
            }
        }
    }, [user, location.pathname, navigate]);

    const routes = user?.role === 'admin' ? [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Schedules', path: '/admin/schedules', icon: Calendar },
        { name: 'Buses', path: '/admin/buses', icon: Bus },
        { name: 'Locations', path: '/admin/locations', icon: MapPin },
        { name: 'Routes', path: '/admin/routes', icon: Route },
        { name: 'Users', path: '/admin/users', icon: Users },
        { name: 'Reports', path: '/admin/reports', icon: BarChart3 },
        { name: 'Role Requests', path: '/admin/role-requests', icon: ShieldCheck },
    ] : [
        { name: 'Dashboard', path: '/operator/dashboard', icon: LayoutDashboard },
        { name: 'My Schedules', path: '/operator/schedules', icon: Calendar },
    ];

    return (
        <div className="min-h-screen bg-[#070b14] flex text-white font-sans">
            {/* Sidebar */}
            <aside className={`
                ${isSidebarOpen ? 'w-64' : 'w-20'} 
                bg-dark-lighter border-r border-white border-opacity-5 transition-all duration-300 flex flex-col fixed h-full z-40
            `}>
                <div className="p-6 flex items-center justify-between">
                    {isSidebarOpen && (
                        <div className="flex items-center gap-2">
                            <div className="bg-primary-500 p-2 rounded-xl shadow-lg shadow-primary-500/30">
                                <Bus className="text-white" size={22} />
                            </div>
                            <span className="text-xl font-bold text-white tracking-tight">RideSmart</span>
                        </div>
                    )}
                    <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-dark-lightest rounded">
                        <ChevronLeft className={`transition-transform duration-300 ${!isSidebarOpen && 'rotate-180'}`} />
                    </button>
                </div>


                <nav className="flex-grow mt-6 px-4 space-y-2">
                    {routes.map((route) => (
                        <Link
                            key={route.path}
                            to={route.path}
                            className={`
                                flex items-center gap-4 px-4 py-3 rounded-xl transition-all
                                ${location.pathname === route.path ? 'bg-primary-500 text-white' : 'text-gray-400 hover:bg-dark-lightest hover:text-white'}
                            `}
                        >
                            <route.icon size={20} />
                            {isSidebarOpen && <span>{route.name}</span>}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-white border-opacity-5">
                    <button
                        onClick={() => {
                            logout();
                            navigate('/');
                        }}
                        className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500 hover:bg-opacity-10 transition-all"
                    >
                        <LogOut size={20} />
                        {isSidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`flex-grow transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'} p-8`}>
                <header className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-white">
                            {user?.role === 'admin' ? 'Administration' : 'Operator Portal'}
                        </h1>
                        <p className="text-gray-400 text-sm">Welcome back, {user?.name}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/')}
                            className="text-sm text-primary-400 hover:underline cursor-pointer"
                        >
                            Back to Site
                        </button>
                        <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center font-bold">
                            {user?.name[0]}
                        </div>
                    </div>
                </header>
                <Outlet />
            </main>
        </div>
    );
};

export default DashboardLayout;
