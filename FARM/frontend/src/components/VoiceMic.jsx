import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { aiAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const VoiceMic = ({ onResponse }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Initialize Speech Recognition
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'ta-IN'; // Default to Tamil
  }

  const startListening = () => {
    if (!recognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }
    setTranscript('');
    setIsListening(true);
    recognition.start();
  };

  const stopListening = () => {
    setIsListening(false);
    recognition.stop();
  };

  if (recognition) {
    recognition.onresult = async (event) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      setIsListening(false);
      handleVoiceQuery(text);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsListening(false);
    };
  }

  const handleVoiceQuery = async (queryText) => {
    setIsProcessing(true);
    try {
      const { data } = await aiAPI.voiceQuery({ text: queryText, lang: 'ta' });
      if (onResponse) onResponse(data);
      
      // Play audio if available
      if (data.audio_url) {
        const audio = new Audio(`http://127.0.0.1:5000${data.audio_url}`);
        audio.play();
      }
    } catch (error) {
      console.error("Voice Query Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isListening && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 shadow-2xl flex flex-col items-center max-w-sm w-full mx-4"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                 <motion.div 
                   animate={{ scale: [1, 1.2, 1] }} 
                   transition={{ repeat: Infinity, duration: 1.5 }}
                   className="w-16 h-16 bg-green-200 rounded-full flex items-center justify-center"
                 >
                    <Mic className="text-green-600 w-8 h-8" />
                 </motion.div>
              </div>
              <h3 className="text-2xl font-bold font-poppins text-gray-800 mb-2">Listening...</h3>
              <p className="text-gray-500 font-inter text-center">Speak now, we are listening to your request.</p>
              <button onClick={stopListening} className="mt-8 px-8 py-3 bg-red-50 text-red-600 font-medium rounded-xl hover:bg-red-100 transition-colors">
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-8 right-8 z-50">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isListening ? stopListening : startListening}
          disabled={isProcessing}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg ${
            isListening ? 'bg-red-500' : 'bg-green-600 hover:bg-green-700'
          } ${isProcessing ? 'opacity-50' : ''}`}
        >
          {isListening ? (
            <MicOff className="text-white w-8 h-8" />
          ) : isProcessing ? (
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
             <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
             >
                <Mic className="text-white w-8 h-8" />
             </motion.div>
          )}
        </motion.button>
      </div>
    </>
  );
};

export default VoiceMic;
