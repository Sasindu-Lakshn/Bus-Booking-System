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
    Route,
    ExternalLink,
    Sun,
    Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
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
        <div className="min-h-screen bg-slate-50 dark:bg-[#070913] text-slate-900 dark:text-gray-100 flex font-sans relative overflow-x-hidden transition-colors duration-300">
            {/* Ambient Background Glow Orbs */}
            <div className="fixed top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse"></div>
            <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse delay-1000"></div>

            {/* Sidebar */}
            <aside className={`
                ${isSidebarOpen ? 'w-64' : 'w-20'} 
                bg-white/80 dark:bg-slate-900/60 backdrop-blur-2xl border-r border-slate-200/80 dark:border-white/10 transition-all duration-300 flex flex-col fixed h-full z-40 shadow-xl dark:shadow-2xl
            `}>
                <div className="p-6 flex items-center justify-between border-b border-slate-200/80 dark:border-white/5">
                    {isSidebarOpen && (
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-tr from-cyan-500 to-indigo-500 p-2.5 rounded-2xl shadow-lg shadow-cyan-500/30">
                                <Bus className="text-white" size={22} />
                            </div>
                            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-cyan-800 to-indigo-700 dark:from-white dark:via-cyan-200 dark:to-cyan-400 bg-clip-text text-transparent">
                                RideSmart
                            </span>
                        </div>
                    )}
                    <button 
                        onClick={() => setSidebarOpen(!isSidebarOpen)} 
                        className="p-2 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-all"
                    >
                        <ChevronLeft className={`transition-transform duration-300 ${!isSidebarOpen && 'rotate-180'}`} size={20} />
                    </button>
                </div>

                <nav className="flex-grow mt-6 px-3 space-y-1.5 overflow-y-auto">
                    {routes.map((route) => {
                        const isActive = location.pathname === route.path;
                        return (
                            <Link
                                key={route.path}
                                to={route.path}
                                className={`
                                    flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all duration-200 group text-sm font-medium
                                    ${isActive 
                                        ? 'bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 text-white font-semibold shadow-lg shadow-cyan-500/25 border border-cyan-400/30' 
                                        : 'text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white border border-transparent'
                                    }
                                `}
                            >
                                <route.icon size={20} className={`${isActive ? 'text-white' : 'text-slate-500 dark:text-gray-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400'} transition-colors`} />
                                {isSidebarOpen && <span>{route.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-200/80 dark:border-white/5 bg-slate-100/50 dark:bg-black/20">
                    <button
                        onClick={() => {
                            logout();
                            navigate('/');
                        }}
                        className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-rose-600 dark:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 border border-transparent transition-all text-sm font-semibold"
                    >
                        <LogOut size={20} />
                        {isSidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`flex-grow transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'} p-8 min-h-screen`}>
                <header className="mb-8 flex justify-between items-center glass-morphism rounded-3xl p-6 border border-slate-200/80 dark:border-white/10">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-slate-700 to-cyan-700 dark:from-white dark:via-gray-200 dark:to-cyan-400 bg-clip-text text-transparent">
                                {user?.role === 'admin' ? 'Administration Console' : 'Operator Control Center'}
                            </h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 capitalize">
                                {user?.role}
                            </span>
                        </div>
                        <p className="text-slate-600 dark:text-gray-400 text-xs">Welcome back, <span className="text-slate-900 dark:text-gray-200 font-semibold">{user?.name}</span></p>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl text-slate-600 dark:text-gray-300 hover:text-cyan-600 dark:hover:text-cyan-400 bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 transition-all flex items-center justify-center"
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                            aria-label="Toggle Theme"
                        >
                            {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-600" />}
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 py-2.5 px-4 rounded-xl transition-all"
                        >
                            <span>Back to Site</span>
                            <ExternalLink size={14} />
                        </button>
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-cyan-500/20 border border-white/20">
                            {user?.name?.[0] || 'U'}
                        </div>
                    </div>
                </header>

                <div className="relative">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
