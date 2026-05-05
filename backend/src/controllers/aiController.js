const { GoogleGenerativeAI } = require('@google/generative-ai');

// Fallback responses when AI is not available
const getFallbackResponse = (message) => {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return "Hello! 👋 Welcome to RideSmart! I'm here to help you with bus bookings, schedules, and any questions you have. What can I assist you with today?";
    }

    if (lowerMessage.includes('how are you') || lowerMessage.includes('how r u')) {
        return "I'm doing great, thank you for asking! 😊 I'm here and ready to help you with your bus booking needs. What would you like to know?";
    }

    if (lowerMessage.includes('book') || lowerMessage.includes('reservation') || lowerMessage.includes('ticket')) {
        return "To book a bus:\n1. Search for your route on the home page\n2. Select your preferred schedule\n3. Choose your seats from the seat map\n4. Complete payment (online or at counter)\n\nIt's quick and easy! 🚌";
    }

    if (lowerMessage.includes('cancel')) {
        return "📋 Cancellation Policy:\n• Full refund if cancelled 1+ hour before departure\n• No cancellation within 1 hour of departure\n\nYou can cancel from 'My Bookings' page.";
    }

    if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
        return "💳 Payment Methods:\n• Online Card Payment (instant booking)\n• Counter Payment (pay at station)\n\nBoth are secure and easy!";
    }

    if (lowerMessage.includes('seat')) {
        return "Yes! You can select your preferred seat from our interactive seat map during booking. Choose window, aisle, or any available seat you like! 🪑";
    }

    if (lowerMessage.includes('contact') || lowerMessage.includes('support') || lowerMessage.includes('help')) {
        return "📞 Contact Us:\n• Phone: +94 762580832\n• Email: support@ridesmart.com\n• Address: Kandy Road, Medawachchiya, Anuradhapura, Sri Lanka\n\nWe're here 24/7 to help!";
    }

    if (lowerMessage.includes('price') || lowerMessage.includes('fare') || lowerMessage.includes('cost')) {
        return "Fares vary by route and bus type (AC/Non-AC). You can see exact prices when you search for your route. Generally, prices are very competitive! 💰";
    }

    if (lowerMessage.includes('schedule') || lowerMessage.includes('time')) {
        return "You can view all available schedules by searching for your route on our home page. We have multiple departures throughout the day! 🕐";
    }

    if (lowerMessage.includes('thank')) {
        return "You're very welcome! 😊 Feel free to ask if you need anything else. Have a wonderful journey with RideSmart! 🚌✨";
    }

    if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
        return "Goodbye! Safe travels! 👋 Feel free to come back anytime you need help. Have a great day! 🌟";
    }

    // Default response
    return "I can help you with:\n• 🎫 Booking buses\n• 📅 Checking schedules\n• 💳 Payment methods\n• ❌ Cancellation policy\n• 🪑 Seat selection\n• 📞 Contact information\n\nWhat would you like to know?";
};

// Initialize Gemini AI (only if API key is available)
let genAI = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here') {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

const chatWithAI = async (req, res, next) => {
    try {
        const { message, conversationHistory = [] } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, error: 'Message is required' });
        }

        // If Gemini API is not configured, use fallback responses
        if (!genAI) {
            return res.json({
                success: true,
                response: getFallbackResponse(message)
            });
        }

        // System prompt to guide the AI
        const systemPrompt = `You are a helpful customer service assistant for RideSmart, a bus booking platform in Sri Lanka. 
        
Your role is to help users with:
- Booking bus tickets
- Checking schedules and routes
- Cancellation policies (full refund if cancelled 1 hour before departure)
- Payment methods (online card payment or counter payment)
- Seat selection
- Contact information (+94 762580832, support@ridesmart.com)
- General inquiries about the service

Be friendly, concise, and helpful. If you don't know something specific, direct users to contact support.
Keep responses short and conversational (2-3 sentences max).`;

        // Get the generative model
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        // Build conversation context
        let prompt = systemPrompt + '\n\n';

        // Add conversation history
        if (conversationHistory.length > 0) {
            conversationHistory.forEach(msg => {
                prompt += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
            });
        }

        // Add current message
        prompt += `User: ${message}\nAssistant:`;

        // Generate response
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const aiResponse = response.text();

        res.json({
            success: true,
            response: aiResponse
        });

    } catch (error) {
        console.error('AI Chat Error:', error);

        // Use fallback response if AI fails
        res.json({
            success: true,
            response: getFallbackResponse(message)
        });
    }
};

module.exports = { chatWithAI };
