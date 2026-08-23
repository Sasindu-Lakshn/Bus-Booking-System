import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Bus, Lock, Mail, User, Phone, UserCheck, Eye, EyeOff, UserPlus } from 'lucide-react';

const Register = () => {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'passenger'
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            return toast.error('Passwords do not match');
        }

        setLoading(true);
        try {
            const data = await register({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
                requestedRole: formData.role
            });

            toast.success(data.message || 'Signup successful!');
            navigate('/login');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070913] p-4 relative overflow-hidden text-slate-900 dark:text-white font-sans transition-colors duration-300 my-8">
            {/* Ambient Background Glow Orbs */}
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-500/15 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="w-full max-w-md relative z-10">
                <Link to="/" className="inline-flex items-center gap-2 text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors mb-6 text-sm font-bold bg-cyan-500/10 border border-cyan-500/30 px-4 py-2 rounded-xl">
                    <ArrowLeft size={16} />
                    <span>Back to Home</span>
                </Link>

                <div className="bg-white/90 dark:bg-slate-900/85 backdrop-blur-2xl rounded-3xl p-8 border border-slate-200 dark:border-white/20 shadow-xl dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-slate-900/5 dark:ring-white/10 relative overflow-hidden">
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none"></div>

                    <div className="text-center mb-8 relative z-10">
                        <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/30 mb-4">
                            <Bus size={28} />
                        </div>
                        <h2 className="text-3xl font-black bg-gradient-to-r from-slate-900 via-cyan-800 to-indigo-700 dark:from-white dark:via-cyan-100 dark:to-cyan-400 bg-clip-text text-transparent">
                            Create Account
                        </h2>
                        <p className="text-slate-600 dark:text-gray-400 text-xs font-semibold mt-1">Join RideSmart for seamless intercity travel</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
                        <div>
                            <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                                <User size={14} className="text-cyan-500 dark:text-cyan-400" />
                                Full Name
                            </label>
                            <input
                                name="name"
                                type="text"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="John Doe"
                                className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 font-bold py-3.5 px-4 rounded-2xl text-sm outline-none transition-all shadow-md dark:shadow-lg"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                                <Mail size={14} className="text-cyan-500 dark:text-cyan-400" />
                                Email Address
                            </label>
                            <input
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="your@email.com"
                                className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 font-bold py-3.5 px-4 rounded-2xl text-sm outline-none transition-all shadow-md dark:shadow-lg"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                                <Phone size={14} className="text-cyan-500 dark:text-cyan-400" />
                                Phone Number
                            </label>
                            <input
                                name="phone"
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+94 7X XXX XXXX"
                                className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 font-bold py-3.5 px-4 rounded-2xl text-sm outline-none transition-all shadow-md dark:shadow-lg"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                                <UserCheck size={14} className="text-cyan-500 dark:text-cyan-400" />
                                Account Type
                            </label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white font-bold py-3.5 px-4 rounded-2xl text-sm outline-none cursor-pointer"
                            >
                                <option value="passenger" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Passenger - Book & manage my bus tickets</option>
                                <option value="operator" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Operator - Manage buses & schedules (requires approval)</option>
                                <option value="admin" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Admin - System administration (requires approval)</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                                <Lock size={14} className="text-cyan-500 dark:text-cyan-400" />
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 font-bold py-3.5 px-4 rounded-2xl text-sm outline-none transition-all shadow-md dark:shadow-lg pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors p-1"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                                <Lock size={14} className="text-cyan-500 dark:text-cyan-400" />
                                Confirm Password
                            </label>
                            <div className="relative">
                                <input
                                    name="confirmPassword"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    required
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 font-bold py-3.5 px-4 rounded-2xl text-sm outline-none transition-all shadow-md dark:shadow-lg pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors p-1"
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold text-sm py-4 rounded-2xl shadow-lg shadow-cyan-500/30 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider mt-4"
                        >
                            {loading ? (
                                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <UserPlus size={18} />
                                    <span>Create Account</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-xs font-semibold relative z-10">
                        <span className="text-slate-600 dark:text-gray-400">Already have an account? </span>
                        <Link to="/login" className="text-cyan-600 dark:text-cyan-400 font-extrabold hover:text-cyan-700 dark:hover:text-cyan-300 hover:underline ml-1">
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
