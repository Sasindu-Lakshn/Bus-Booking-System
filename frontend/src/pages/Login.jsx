import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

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

            // Role-based redirection
            if (data.user.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else if (data.user.role === 'operator') {
                navigate('/operator/dashboard', { replace: true });
            } else {
                // If there's a 'from' location (e.g. from a protected route attempt), go there
                // Otherwise go to passenger home
                navigate(from === '/' ? '/passenger' : from, { replace: true });
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark p-4 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500 opacity-10 blur-[100px] -mr-48 -mt-48 rounded-full"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-500 opacity-10 blur-[100px] -ml-48 -mb-48 rounded-full"></div>

            <div className="w-full max-w-md relative z-10">
                <Link to="/" className="inline-flex items-center text-gray-400 hover:text-white transition-colors mb-8">
                    <span>Back to Home</span>
                </Link>

                <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome Back</h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">Log in to manage your bookings and travel</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6" method="post" action="#">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-400">Email Address</label>
                            <div className="relative">
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    autoComplete="username"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    className="input-field w-full"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-400">Password</label>
                                <Link to="/forgot-password" size="xs" className="text-xs text-primary-500 hover:text-primary-400">Forgot password?</Link>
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
                                    className="input-field w-full pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-cyan-300 transition-colors text-xs font-bold uppercase"
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-3 flex items-center justify-center"
                        >
                            {loading ? (
                                <div className="h-5 w-5 border-2 border-white border-opacity-30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <span>Sign In</span>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 flex items-center gap-4">
                        <hr className="flex-1 border-white border-opacity-5" />
                        <span className="text-xs text-gray-500 uppercase tracking-wider">Or</span>
                        <hr className="flex-1 border-white border-opacity-5" />
                    </div>

                    <div className="mt-8 flex justify-center">
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            theme="filled_blue"
                            shape="pill"
                        />
                    </div>

                    <div className="mt-8 text-center text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Don't have an account? </span>
                        <Link to="/register" className="text-primary-500 font-semibold hover:text-primary-400">Create Account</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
