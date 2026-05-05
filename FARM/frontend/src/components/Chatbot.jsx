import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Mic, MicOff, Send, Bot, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const HF_API_KEY = import.meta.env.VITE_HF_API_KEY || '';

// Query HuggingFace text generation (free, no API key needed for small models)
async function queryHF(message) {
  try {
    const res = await fetch(
      'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.1',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(HF_API_KEY ? { Authorization: `Bearer ${HF_API_KEY}` } : {}),
        },
        body: JSON.stringify({
          inputs: `<s>[INST] You are AgriBot, an AI assistant for farmers in India. Answer farming questions simply and helpfully. User: ${message} [/INST]`,
          parameters: { max_new_tokens: 200, temperature: 0.7, return_full_text: false },
        }),
      }
    );

    if (!res.ok) throw new Error('HF error');
    const data = await res.json();

    if (Array.isArray(data) && data[0]?.generated_text) {
      return data[0].generated_text.trim();
    }
    return "I couldn't get a response right now. Please try again.";
  } catch (e) {
    // Fallback responses for common farming questions when HF fails
    const lower = message.toLowerCase();
    if (lower.includes('price') || lower.includes('rate')) return '💰 Current market prices vary. Check local mandi rates or contact your nearest agriculture office for up-to-date pricing.';
    if (lower.includes('disease') || lower.includes('pest')) return '🌿 For plant disease, remove affected leaves, ensure good air circulation, and consult your local agriculture officer for pesticide recommendations.';
    if (lower.includes('water') || lower.includes('irrigation')) return '💧 Water your crops early morning or evening. Drip irrigation saves 40-60% more water than flood irrigation.';
    if (lower.includes('fertilizer') || lower.includes('manure')) return '🌱 Use balanced NPK fertilizers. Organic compost improves soil health long-term. Test your soil first.';
    if (lower.includes('weather') || lower.includes('rain')) return '☁️ Check IMD weather forecasts at mausam.imd.gov.in for accurate local weather predictions.';
    return "🤔 I'm having trouble connecting right now. As a general rule, consult your local Krishi Vigyan Kendra (KVK) for expert agricultural advice specific to your region.";
  }
}

const WELCOME = { role: 'bot', text: "🌱 Namaste! I'm **AgriBot**, your AI farming assistant. Ask me anything about crops, prices, weather, diseases, or farming advice!", time: new Date() };

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Setup speech recognition
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-IN';
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInput(text);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) {
      alert('Voice input not supported in this browser. Try Chrome.');
      return;
    }
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  };

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    const clean = text.replace(/\*\*/g, '').replace(/[#*_]/g, '');
    const utt = new SpeechSynthesisUtterance(clean);
    utt.lang = 'en-IN';
    utt.rate = 0.9;
    window.speechSynthesis.speak(utt);
  };

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg, time: new Date() }]);
    setLoading(true);

    const reply = await queryHF(msg);
    setMessages(prev => [...prev, { role: 'bot', text: reply, time: new Date() }]);
    speak(reply);
    setLoading(false);
  };

  const formatText = (text) =>
    text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>');

  const quickQuestions = [
    '💧 How often should I water tomatoes?',
    '🌾 Best fertilizer for wheat?',
    '🐛 How to control pests naturally?',
    '💰 When should I sell my crops?',
  ];

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full bg-green-600 hover:bg-green-700 shadow-2xl flex items-center justify-center"
      >
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
          <MessageCircle className="text-white w-7 h-7" />
        </motion.div>
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">AI</span>
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-28 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
            style={{ height: '520px' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-500 px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="text-white w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-white font-poppins">AgriBot AI</p>
                  <p className="text-green-100 text-xs">Powered by HuggingFace • Voice enabled</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-green-100' : 'bg-emerald-600'}`}>
                    {msg.role === 'user' ? <User size={14} className="text-green-600" /> : <Bot size={14} className="text-white" />}
                  </div>
                  <div className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm font-inter leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-green-600 text-white rounded-tr-sm'
                      : 'bg-white text-gray-800 rounded-tl-sm shadow-sm border border-gray-100'
                  }`}>
                    <span dangerouslySetInnerHTML={{ __html: formatText(msg.text) }} />
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
                    <Bot size={14} className="text-white" />
                  </div>
                  <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 flex items-center gap-1.5">
                    {[0,1,2].map(j => (
                      <motion.div key={j} animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: j * 0.15 }}
                        className="w-2 h-2 bg-green-600 rounded-full" />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Questions */}
            {messages.length === 1 && (
              <div className="px-4 py-2 flex gap-2 overflow-x-auto shrink-0 bg-gray-50 border-t border-gray-100">
                {quickQuestions.map((q, i) => (
                  <button key={i} onClick={() => sendMessage(q)}
                    className="shrink-0 text-xs bg-white border border-green-200 text-green-700 px-3 py-1.5 rounded-full hover:bg-green-50 transition-colors font-inter whitespace-nowrap">
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-4 py-3 bg-white border-t border-gray-100 flex items-center gap-2 shrink-0">
              <button
                onClick={toggleVoice}
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${listening ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-green-100 hover:text-green-600'}`}
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
              <input
                className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-100 font-inter"
                placeholder={listening ? "Listening…" : "Ask about farming…"}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-full bg-green-600 hover:bg-green-700 disabled:opacity-40 flex items-center justify-center shrink-0 transition-colors"
              >
                <Send size={16} className="text-white" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
