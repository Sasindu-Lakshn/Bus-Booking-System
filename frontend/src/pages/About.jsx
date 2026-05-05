import React from 'react';
import { Bus, Users, Target, Award } from 'lucide-react';

const About = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 py-16">
            <div className="text-center mb-16">
                <h1 className="text-5xl font-bold mb-6">About <span className="text-primary-500">RideSmart</span></h1>
                <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                    Sri Lanka's most innovative intercity bus booking platform, connecting travelers with premium bus services since 2026.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
                <div className="glass-morphism p-10 rounded-3xl">
                    <Target className="text-primary-500 mb-6" size={48} />
                    <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
                    <p className="text-gray-400 leading-relaxed">
                        To revolutionize the intercity travel experience in Sri Lanka by making bus ticket booking
                        seamless, transparent, and accessible to everyone through cutting-edge technology.
                    </p>
                </div>

                <div className="glass-morphism p-10 rounded-3xl">
                    <Award className="text-primary-500 mb-6" size={48} />
                    <h2 className="text-3xl font-bold mb-4">Our Vision</h2>
                    <p className="text-gray-400 leading-relaxed">
                        To become the leading digital platform for intercity bus travel across South Asia, setting
                        new standards for comfort, reliability, and customer satisfaction.
                    </p>
                </div>
            </div>

            <div className="glass-morphism p-12 rounded-3xl mb-20">
                <div className="flex items-center gap-4 mb-8">
                    <div className="bg-primary-500 p-3 rounded-xl">
                        <Bus size={32} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-bold">Our Story</h2>
                </div>
                <div className="text-gray-400 leading-relaxed space-y-4">
                    <p>
                        RideSmart was born from a simple observation: booking intercity bus tickets in Sri Lanka was unnecessarily complicated.
                        Long queues, unclear pricing, and limited seat selection made what should be a simple process frustrating for millions of travelers.
                    </p>
                    <p>
                        In 2026, our team of passionate engineers and travel enthusiasts came together to build a better solution. We partnered with
                        leading bus operators across Sri Lanka to digitize the booking process, bringing transparency, convenience, and choice to travelers.
                    </p>
                    <p>
                        Today, RideSmart serves thousands of happy customers every month, connecting major cities across the island with just a few clicks.
                        Our platform offers real-time seat selection, instant confirmations, and 24/7 customer support — all designed to make your journey better.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div className="glass-morphism p-8 rounded-2xl">
                    <h3 className="text-4xl font-bold text-primary-500 mb-2">50+</h3>
                    <p className="text-gray-400">Routes Covered</p>
                </div>
                <div className="glass-morphism p-8 rounded-2xl">
                    <h3 className="text-4xl font-bold text-primary-500 mb-2">100+</h3>
                    <p className="text-gray-400">Daily Departures</p>
                </div>
                <div className="glass-morphism p-8 rounded-2xl">
                    <h3 className="text-4xl font-bold text-primary-500 mb-2">10K+</h3>
                    <p className="text-gray-400">Happy Travelers</p>
                </div>
                <div className="glass-morphism p-8 rounded-2xl">
                    <h3 className="text-4xl font-bold text-primary-500 mb-2">24/7</h3>
                    <p className="text-gray-400">Customer Support</p>
                </div>
            </div>
        </div>
    );
};

export default About;
