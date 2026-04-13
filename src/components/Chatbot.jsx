import { useState, useEffect } from "react";
import { MessageSquare, X, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import axios from "axios";

export default function Chatbot() {
    const location = useLocation(); // 🔥 Forces re-render on route change
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: "bot", text: "Hi! How can I help you with your courses today?" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [context, setContext] = useState(""); // ✅ AI CONTEXT

    // Listen for context updates from CourseDetail or other pages
    useEffect(() => {
        const handleContextUpdate = (e) => setContext(e.detail);
        const handleOpenChat = () => setIsOpen(true);

        window.addEventListener('update-ai-context', handleContextUpdate);
        window.addEventListener('open-ai-chat', handleOpenChat);

        return () => {
            window.removeEventListener('update-ai-context', handleContextUpdate);
            window.removeEventListener('open-ai-chat', handleOpenChat);
        };
    }, []);

    // ✅ IMPORTANT: Token check MUST come AFTER all hooks (Rules of Hooks)
    const token = localStorage.getItem("token");
    if (!token) return null;

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
        setInput("");
        setLoading(true);

        try {
            const res = await axios.post("http://localhost:5000/api/ai/chat",
                { question: userMessage, context },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            setMessages((prev) => [...prev, { role: "bot", text: res.data.answer }]);
        } catch (error) {
            console.error(error);
            const errMsg = error.response?.data?.message || "Sorry, I couldn't reach the server right now.";
            setMessages((prev) => [...prev, { role: "bot", text: `Error: ${errMsg}` }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Floating Chat Button */}
            {!isOpen && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 bg-brand-600 hover:bg-brand-500 text-white p-4 rounded-full shadow-xl hover:shadow-brand-500/50 transition-all z-50 flex items-center justify-center"
                >
                    <MessageSquare size={24} />
                </motion.button>
            )}

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="fixed bottom-6 right-6 w-80 md:w-96 bg-white border border-gray-100 shadow-2xl rounded-2xl overflow-hidden z-50 flex flex-col"
                        style={{ height: '500px', maxHeight: '80vh' }}
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-brand-600 to-purple-600 text-white p-4 flex items-center justify-between shadow-sm z-10">
                            <div className="flex items-center gap-2 font-semibold tracking-wide">
                                <MessageSquare size={20} />
                                AI Assistant
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-gray-50/50 relative">
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'bg-brand-600 text-white rounded-br-none shadow-md shadow-brand-600/20'
                                        : 'bg-white border border-gray-100 text-gray-800 shadow-sm rounded-bl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className="bg-white border border-gray-100 text-gray-400 shadow-sm rounded-bl-none px-4 py-3 rounded-2xl text-sm italic flex gap-1 items-center">
                                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Area */}
                        <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-100 flex gap-2 items-center">
                            <input
                                type="text"
                                placeholder="Ask me anything..."
                                className="flex-1 bg-gray-50/50 border border-gray-200 rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                            />
                            <button
                                type="submit"
                                disabled={loading || !input.trim()}
                                className="bg-brand-600 hover:bg-brand-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-white h-[42px] w-[42px] rounded-full flex items-center justify-center transition-all flex-shrink-0 shadow-md shadow-brand-500/20 disabled:shadow-none"
                            >
                                <Send size={16} className={input.trim() && !loading ? "ml-0.5" : ""} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
