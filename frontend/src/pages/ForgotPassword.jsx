import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const ForgotPassword = () => {
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await forgotPassword(email);
            setSubmitted(true);
            toast.success('Reset email sent! Please check your inbox.');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to send reset email');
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
                <Link to="/login" className="inline-flex items-center text-gray-400 hover:text-white transition-colors mb-8">
                    <span>Back to Login</span>
                </Link>

                <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Forgot Password</h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            {submitted
                                ? "We've sent a link to reset your password to your email."
                                : "Enter your email and we'll send you a link to reset your password."}
                        </p>
                    </div>

                    {!submitted ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-400">Email Address</label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="your@email.com"
                                        className="input-field w-full"
                                    />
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
                                    <span>Send Reset Link</span>
                                )}
                            </button>
                        </form>
                    ) : (
                        <div className="text-center">
                            <button
                                onClick={() => setSubmitted(false)}
                                className="text-primary-500 font-semibold hover:text-primary-400 transition-colors"
                            >
                                Didn't receive the email? Try again
                            </button>
                        </div>
                    )}

                    <div className="mt-8 text-center text-sm border-t border-white border-opacity-5 pt-8">
                        <span className="text-gray-600 dark:text-gray-400">Remember your password? </span>
                        <Link to="/login" className="text-primary-500 font-semibold hover:text-primary-400">Back to Login</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
