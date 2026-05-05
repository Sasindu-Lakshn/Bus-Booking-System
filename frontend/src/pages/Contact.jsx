import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const Contact = () => {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        toast.success('Message sent successfully! Our team will get back to you soon.');
        setFormData({ name: '', email: '', subject: '', message: '' });
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-16">
            <div className="text-center mb-16">
                <h1 className="text-5xl font-bold mb-6">Get In <span className="text-primary-500">Touch</span></h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                    Have questions? We're here to help. Reach out to our support team anytime.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Contact Form */}
                <div className="glass-morphism p-10 rounded-3xl">
                    <h2 className="text-2xl font-bold mb-8">Send Us a Message</h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium mb-2">Your Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="input-field w-full"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Email Address</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="input-field w-full"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Subject</label>
                            <input
                                type="text"
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                className="input-field w-full"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">Message</label>
                            <textarea
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                rows="5"
                                className="input-field w-full resize-none"
                                required
                            ></textarea>
                        </div>
                        <button type="submit" className="btn-primary w-full py-3">Send Message</button>
                    </form>
                </div>

                {/* Contact Information */}
                <div className="space-y-6">
                    <div className="glass-morphism p-8 rounded-3xl">
                        <div className="flex items-start gap-4">
                            <div className="bg-primary-500 bg-opacity-10 p-3 rounded-xl">
                                <MapPin className="text-primary-500" size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Our Office</h3>
                                <p className="text-gray-400">
                                    Kandy Road, Medawachchiya, Anuradhapura, Sri Lanka
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="glass-morphism p-8 rounded-3xl">
                        <div className="flex items-start gap-4">
                            <div className="bg-primary-500 bg-opacity-10 p-3 rounded-xl">
                                <Phone className="text-primary-500" size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Phone</h3>
                                <p className="text-gray-400">+94 762580832</p>
                                <p className="text-gray-400">+94 77 123 4567</p>
                            </div>
                        </div>
                    </div>

                    <div className="glass-morphism p-8 rounded-3xl">
                        <div className="flex items-start gap-4">
                            <div className="bg-primary-500 bg-opacity-10 p-3 rounded-xl">
                                <Mail className="text-primary-500" size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Email</h3>
                                <p className="text-gray-400">support@ridesmart.com</p>
                                <p className="text-gray-400">info@ridesmart.com</p>
                            </div>
                        </div>
                    </div>

                    <div className="glass-morphism p-8 rounded-3xl">
                        <div className="flex items-start gap-4">
                            <div className="bg-primary-500 bg-opacity-10 p-3 rounded-xl">
                                <Clock className="text-primary-500" size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">Business Hours</h3>
                                <p className="text-gray-400">Monday - Friday: 8:00 AM - 8:00 PM</p>
                                <p className="text-gray-400">Saturday - Sunday: 9:00 AM - 6:00 PM</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
