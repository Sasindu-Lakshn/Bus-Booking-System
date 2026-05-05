import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MyBookings from './pages/MyBookings';
import SearchResults from './pages/SearchResults';
import SeatMap from './pages/SeatMap';
import RoutesPage from './pages/Routes';
import OperatorDashboard from './pages/OperatorDashboard';
import OperatorSchedules from './pages/OperatorSchedules';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminReports from './pages/AdminReports';
import AdminRoleRequests from './pages/AdminRoleRequests';
import AdminBuses from './pages/AdminBuses';
import AdminLocations from './pages/AdminLocations';
import AdminRoutes from './pages/AdminRoutes';
import PassengerDashboard from './pages/PassengerDashboard';
import Profile from './pages/Profile';
import RequestRole from './pages/RequestRole';
import About from './pages/About';
import Contact from './pages/Contact';
import Help from './pages/Help';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <Toaster position="top-right" />
                    <Routes>
                        <Route path="/" element={<MainLayout />}>
                            <Route index element={<Home />} />
                            <Route path="search" element={<SearchResults />} />
                            <Route path="routes" element={<RoutesPage />} />
                            <Route path="select-seats/:id" element={<SeatMap />} />
                            <Route path="about" element={<About />} />
                            <Route path="contact" element={<Contact />} />
                            <Route path="help" element={<Help />} />
                            <Route
                                path="my-bookings"
                                element={
                                    <ProtectedRoute>
                                        <MyBookings />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="passenger"
                                element={
                                    <ProtectedRoute roles={['passenger']}>
                                        <PassengerDashboard />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="passenger/profile"
                                element={
                                    <ProtectedRoute roles={['passenger', 'operator', 'admin']}>
                                        <Profile />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="request-role"
                                element={
                                    <ProtectedRoute roles={['passenger', 'operator']}>
                                        <RequestRole />
                                    </ProtectedRoute>
                                }
                            />
                        </Route>

                        {/* Auth Routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password/:token" element={<ResetPassword />} />

                        {/* Operator Routes */}
                        <Route
                            path="/operator"
                            element={
                                <ProtectedRoute roles={['operator']}>
                                    <DashboardLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="dashboard" element={<OperatorDashboard />} />
                            <Route path="schedules" element={<OperatorSchedules />} />
                        </Route>

                        {/* Admin Routes */}
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute roles={['admin']}>
                                    <DashboardLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="dashboard" element={<AdminDashboard />} />
                            <Route path="users" element={<AdminUsers />} />
                            <Route path="role-requests" element={<AdminRoleRequests />} />
                            <Route path="reports" element={<AdminReports />} />
                            <Route path="schedules" element={<OperatorSchedules />} />
                            <Route path="buses" element={<AdminBuses />} />
                            <Route path="locations" element={<AdminLocations />} />
                            <Route path="routes" element={<AdminRoutes />} />
                        </Route>
                    </Routes>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;

