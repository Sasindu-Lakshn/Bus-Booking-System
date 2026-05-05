import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AIChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hello! I am your RideSmart assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', text: input };
        setMessages([...messages, userMsg]);
        const currentInput = input;
        setInput('');

        try {
            // Call the AI API
            const response = await fetch('http://localhost:5000/api/v1/ai/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: currentInput,
                    conversationHistory: messages
                })
            });

            const data = await response.json();

            if (data.success) {
                setMessages(prev => [...prev, { role: 'bot', text: data.response }]);
            } else {
                throw new Error('AI response failed');
            }
        } catch (error) {
            console.error('AI Chat Error:', error);
            // Fallback response if API fails
            setMessages(prev => [...prev, {
                role: 'bot',
                text: "I'm having trouble connecting right now. For immediate assistance, please contact our support at +94 762580832. 😊"
            }]);
        }
    };

    return (
        <div className="fixed bottom-8 right-8 z-50">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 20 }}
                        className="glass-morphism w-80 md:w-96 rounded-3xl overflow-hidden shadow-2xl border border-white border-opacity-10 mb-6 flex flex-col h-[500px]"
                    >
                        {/* Header */}
                        <div className="bg-primary-500 p-6 flex justify-between items-center bg-opacity-90">
                            <div className="flex items-center gap-3">
                                <div className="bg-white bg-opacity-20 p-2 rounded-xl">
                                    <Bot size={24} className="text-white" />
                                </div>
                                <div>
                                    <h4 className="text-white font-bold leading-none">RideSmart AI</h4>
                                    <span className="text-[10px] text-primary-100 uppercase tracking-widest font-bold">Online Assistant</span>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-white hover:bg-white hover:bg-opacity-10 p-2 rounded-full transition-all">
                                <Minimize2 size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div
                            ref={scrollRef}
                            className="flex-grow overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-primary-500 scrollbar-track-transparent"
                        >
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${msg.role === 'user' ? 'bg-primary-500' : 'bg-dark-lightest border border-white border-opacity-10'}`}>
                                            {msg.role === 'user' ? <User size={16} /> : <Bot size={16} className="text-primary-500" />}
                                        </div>
                                        <div className={`p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                                            ? 'bg-primary-500 text-white rounded-tr-none'
                                            : 'bg-white bg-opacity-5 text-gray-200 border border-white border-opacity-5 rounded-tl-none'
                                            }`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSend} className="p-4 border-t border-white border-opacity-5 bg-dark-lighter">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Type your message..."
                                    className="w-full bg-dark border border-white border-opacity-10 rounded-2xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-primary-500 transition-colors"
                                />
                                <button
                                    type="submit"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary-500 p-2 rounded-xl hover:bg-primary-400 transition-all"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    flex items-center gap-3 p-4 rounded-3xl shadow-2xl transition-all duration-300
                    ${isOpen ? 'bg-dark-lightest border border-white border-opacity-10 rotate-90 opacity-0 pointer-events-none' : 'bg-primary-500 text-white hover:scale-105 hover:bg-primary-400'}
                `}
            >
                <div className="bg-white bg-opacity-20 p-1.5 rounded-xl">
                    <MessageSquare size={24} />
                </div>
            </button>
        </div>
    );
};

export default AIChatbot;
