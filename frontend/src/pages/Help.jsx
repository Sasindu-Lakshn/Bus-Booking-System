import React, { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';

const Help = () => {
    const [openFAQ, setOpenFAQ] = useState(null);
    const [activeGuide, setActiveGuide] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const faqs = [
        {
            question: 'How do I book a bus ticket?',
            answer: 'Simply enter your departure and destination cities, select your travel date, choose your bus and seat, and complete the payment. You\'ll receive your ticket instantly via email.'
        },
        {
            question: 'Can I cancel my booking?',
            answer: 'Yes, you can cancel your booking up to 1 hour before the scheduled departure time from the "My Bookings" section. Refunds will be processed within 5-7 business days.'
        },
        {
            question: 'How do I select my seat?',
            answer: 'After choosing your bus, you\'ll see an interactive seat map showing available and occupied seats. Click on any available seat to select it.'
        },
        {
            question: 'What payment methods do you accept?',
            answer: 'We accept all major credit/debit cards, online banking, and mobile wallets. All transactions are encrypted and secure.'
        },
        {
            question: 'Do I need to print my ticket?',
            answer: 'No, you can show your e-ticket on your phone. Each ticket includes a QR code that the operator will scan before boarding.'
        },
        {
            question: 'What if I miss my bus?',
            answer: 'Unfortunately, tickets are valid only for the scheduled departure. If you miss your bus, you\'ll need to book a new ticket for the next available departure.'
        },
        {
            question: 'How early should I arrive at the bus stand?',
            answer: 'We recommend arriving at least 15-20 minutes before your scheduled departure time to complete the boarding process smoothly.'
        },
        {
            question: 'Can I modify my booking?',
            answer: 'Direct modifications are not available. However, you can cancel your current booking (if within the allowed time) and make a new reservation.'
        }
    ];

    const filteredFAQs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-16">
            <div className="text-center mb-16">
                <h1 className="text-5xl font-bold mb-6">How Can We <span className="text-primary-500">Help?</span></h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
                    Find answers to common questions or learn how to use RideSmart.
                </p>
                <div className="max-w-2xl mx-auto relative">
                    <input
                        type="text"
                        placeholder="Search for help..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field w-full"
                    />
                </div>
            </div>

            {/* Quick Guide */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                <div
                    onClick={() => setActiveGuide('booking')}
                    className="glass-morphism p-8 rounded-3xl text-center hover:border-primary-500 transition-all cursor-pointer"
                >
                    <h3 className="text-xl font-bold mb-3">Booking Guide</h3>
                    <p className="text-gray-400 text-sm">Step-by-step instructions on how to book your tickets</p>
                </div>

                <div
                    onClick={() => setActiveGuide('payment')}
                    className="glass-morphism p-8 rounded-3xl text-center hover:border-primary-500 transition-all cursor-pointer"
                >
                    <h3 className="text-xl font-bold mb-3">Payment Help</h3>
                    <p className="text-gray-400 text-sm">Learn about payment methods and refund policies</p>
                </div>

                <div
                    onClick={() => setActiveGuide('manage')}
                    className="glass-morphism p-8 rounded-3xl text-center hover:border-primary-500 transition-all cursor-pointer"
                >
                    <h3 className="text-xl font-bold mb-3">Manage Bookings</h3>
                    <p className="text-gray-400 text-sm">View, download, or cancel your existing bookings</p>
                </div>
            </div>

            {/* Guide Modal */}
            {activeGuide && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80 backdrop-blur-sm" onClick={() => setActiveGuide(null)}>
                    <div className="glass-morphism rounded-3xl p-8 max-w-2xl w-full relative" onClick={e => e.stopPropagation()}>
                        <button
                            onClick={() => setActiveGuide(null)}
                            className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
                        >
                            <X size={24} />
                        </button>

                        {activeGuide === 'booking' && (
                            <>
                                <h3 className="text-2xl font-bold mb-6">How to Book a Ticket</h3>
                                <div className="space-y-4">
                                    <div className="flex gap-4">
                                        <div className="bg-primary-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">1</div>
                                        <div>
                                            <h4 className="font-bold mb-1">Search Buses</h4>
                                            <p className="text-gray-400 text-sm">Enter your departure city, destination, and travel date on the home page.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="bg-primary-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">2</div>
                                        <div>
                                            <h4 className="font-bold mb-1">Select a Bus</h4>
                                            <p className="text-gray-400 text-sm">Browse available buses, check amenities (AC/Non-AC), and choose the one that fits your schedule.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="bg-primary-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">3</div>
                                        <div>
                                            <h4 className="font-bold mb-1">Choose Seats</h4>
                                            <p className="text-gray-400 text-sm">Click on available seats in the interactive seat map to reserve them.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="bg-primary-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">4</div>
                                        <div>
                                            <h4 className="font-bold mb-1">Payment</h4>
                                            <p className="text-gray-400 text-sm">Complete the payment using a card or other secure methods. You will receive your e-ticket instantly.</p>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeGuide === 'payment' && (
                            <>
                                <h3 className="text-2xl font-bold mb-6">Payment & Refunds</h3>
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="font-bold mb-2 text-primary-400">Accepted Payment Methods</h4>
                                        <ul className="list-disc list-inside text-gray-400 space-y-1">
                                            <li>Credit/Debit Cards (Visa, Mastercard)</li>
                                            <li>Online Bank Transfer</li>
                                            <li>Digital Wallets</li>
                                        </ul>
                                    </div>
                                    <div>
                                        <h4 className="font-bold mb-2 text-primary-400">Refund Policy</h4>
                                        <p className="text-gray-400 text-sm leading-relaxed">
                                            Cancellations made 24 hours before departure are eligible for a 90% refund.
                                            Cancellations within 1-24 hours get a 50% refund.
                                            No refunds for cancellations within 1 hour of departure.
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-bold mb-2 text-primary-400">Secure Questions</h4>
                                        <p className="text-gray-400 text-sm">
                                            All payments are processed through a secure gateway. We do not store your card details.
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeGuide === 'manage' && (
                            <>
                                <h3 className="text-2xl font-bold mb-6">Manage Your Bookings</h3>
                                <div className="space-y-6">
                                    <div className="glass-morphism p-4 rounded-xl bg-white bg-opacity-5">
                                        <h4 className="font-bold mb-2">View Tickets</h4>
                                        <p className="text-gray-400 text-sm">
                                            Navigate to the "My Bookings" page to see all your upcoming and past trips. You can download your ticket PDF here.
                                        </p>
                                    </div>
                                    <div className="glass-morphism p-4 rounded-xl bg-white bg-opacity-5">
                                        <h4 className="font-bold mb-2">Cancel Booking</h4>
                                        <p className="text-gray-400 text-sm">
                                            To cancel, find the specific trip in "My Bookings" and click the "Cancel" button. Refund amount will be shown before confirmation.
                                        </p>
                                    </div>
                                    <div className="glass-morphism p-4 rounded-xl bg-white bg-opacity-5">
                                        <h4 className="font-bold mb-2">Support</h4>
                                        <p className="text-gray-400 text-sm">
                                            If you face any issues with your booking, please contact our support team with your Booking Reference ID.
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* FAQs */}
            <div className="mb-12">
                <div className="flex items-center gap-3 mb-8">
                    <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
                </div>

                <div className="space-y-4">
                    {filteredFAQs.length > 0 ? (
                        filteredFAQs.map((faq, index) => (
                            <div key={index} className="glass-morphism rounded-2xl overflow-hidden">
                                <button
                                    onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                                    className="w-full p-6 flex justify-between items-center hover:bg-white hover:bg-opacity-5 transition-colors"
                                >
                                    <span className="text-left font-semibold">{faq.question}</span>
                                    <ChevronDown
                                        className={`text-primary-500 transition-transform ${openFAQ === index ? 'rotate-180' : ''}`}
                                        size={24}
                                    />
                                </button>
                                {openFAQ === index && (
                                    <div className="px-6 pb-6">
                                        <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-gray-400">
                            No matching help topics found.
                        </div>
                    )}

                </div>
            </div>

            {/* Contact Support */}
            <div className="glass-morphism p-12 rounded-3xl text-center">
                <h3 className="text-2xl font-bold mb-4">Still Need Help?</h3>
                <p className="text-gray-400 mb-6">Our support team is available 24/7 to assist you.</p>
                <div className="flex gap-4 justify-center">
                    <a href="/contact" className="btn-primary py-3 px-8">Contact Support</a>
                    <a href="tel:+94112345678" className="bg-dark-lightest hover:bg-dark-lighter border border-white border-opacity-10 text-white font-semibold py-3 px-8 rounded-xl transition-colors">
                        Call Us
                    </a>
                </div>
            </div>
        </div>
    );
};

export default Help;
