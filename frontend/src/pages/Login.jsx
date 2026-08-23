import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { ArrowLeft, Bus, Lock, Mail, Eye, EyeOff, LogIn } from 'lucide-react';

const Login = () => {
    const { login, googleLogin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const from = location.state?.from?.pathname || '/';

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const decoded = jwtDecode(credentialResponse.credential);
            const data = await googleLogin({
                googleId: decoded.sub,
                email: decoded.email,
                name: decoded.name,
                picture: decoded.picture
            });
            toast.success('Login successful!');

            if (data.user.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else if (data.user.role === 'operator') {
                navigate('/operator/dashboard', { replace: true });
            } else {
                navigate(from === '/' ? '/passenger' : from, { replace: true });
            }
        } catch (error) {
            toast.error('Google login failed');
        }
    };

    const handleGoogleError = () => {
        toast.error('Google login failed');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await login(email, password);
            toast.success('Login successful!');

            if (data.user.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else if (data.user.role === 'operator') {
                navigate('/operator/dashboard', { replace: true });
            } else {
                navigate(from === '/' ? '/passenger' : from, { replace: true });
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070913] p-4 relative overflow-hidden text-slate-900 dark:text-white font-sans transition-colors duration-300">
            {/* Ambient Background Glow Orbs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/15 rounded-full blur-[120px] pointer-events-none"></div>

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
                            Welcome Back
                        </h2>
                        <p className="text-slate-600 dark:text-gray-400 text-xs font-semibold mt-1">Log in to manage your tickets and journeys</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 relative z-10" method="post" action="#">
                        <div>
                            <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest mb-1.5 block flex items-center gap-1.5">
                                <Mail size={14} className="text-cyan-500 dark:text-cyan-400" />
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                id="email"
                                autoComplete="username"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your@email.com"
                                className="w-full bg-slate-100 dark:bg-[#0b1329] backdrop-blur-xl border border-slate-300 dark:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-400 font-bold py-3.5 px-4 rounded-2xl text-sm outline-none transition-all shadow-md dark:shadow-lg"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label className="text-xs font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest flex items-center gap-1.5">
                                    <Lock size={14} className="text-cyan-500 dark:text-cyan-400" />
                                    Password
                                </label>
                                <Link to="/forgot-password" className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors">
                                    Forgot password?
                                </Link>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    id="password"
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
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

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold text-sm py-4 rounded-2xl shadow-lg shadow-cyan-500/30 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider mt-2"
                        >
                            {loading ? (
                                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <LogIn size={18} />
                                    <span>Sign In</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center gap-4 relative z-10">
                        <hr className="flex-1 border-slate-200 dark:border-white/10" />
                        <span className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300 uppercase tracking-widest">Or Continue With</span>
                        <hr className="flex-1 border-slate-200 dark:border-white/10" />
                    </div>

                    <div className="mt-6 flex justify-center relative z-10">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            theme="filled_blue"
                            shape="pill"
                        />
                    </div>

                    <div className="mt-6 text-center text-xs font-semibold relative z-10">
                        <span className="text-slate-600 dark:text-gray-400">Don't have an account? </span>
                        <Link to="/register" className="text-cyan-600 dark:text-cyan-400 font-extrabold hover:text-cyan-700 dark:hover:text-cyan-300 hover:underline ml-1">
                            Create Account
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
