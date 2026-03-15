/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Cpu, Bot, User, Loader2, Radio, Zap, ShieldCheck } from "lucide-react";

// Initialize the Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Using Gemini 3 Flash for speed and efficiency
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: input,
        config: {
          systemInstruction: "Kamu adalah Aethelgard, robot AI canggih yang setia. Jawablah dengan gaya futuristik namun ramah. Gunakan istilah teknologi sesekali (seperti 'sinkronisasi', 'protokol', 'enkripsi') untuk memperkuat persona robotikmu.",
        }
      });

      const modelMessage: Message = {
        role: 'model',
        text: response.text || "Sistem error: Gagal memproses data.",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Aethelgard Core Error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "Koneksi satelit terputus. Sistem error: " + (error instanceof Error ? error.message : "Unknown failure"),
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans text-slate-300 flex flex-col selection:bg-cyan-500/30">
      {/* HUD Header */}
      <header className="bg-[#0f0f1a] border-b border-cyan-900/50 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-[0_0_20px_rgba(0,255,255,0.05)]">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="bg-cyan-500/20 p-2 rounded-lg border border-cyan-500/50">
              <Cpu className="w-6 h-6 text-cyan-400" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-500 rounded-full border-2 border-[#0f0f1a] animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-widest text-white uppercase">Aethelgard AI</h1>
            <div className="flex items-center gap-2 text-[10px] text-cyan-500/70 font-mono uppercase tracking-tighter">
              <Radio className="w-3 h-3" /> Koneksi Satelit Aktif
            </div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-[10px] font-mono text-slate-500">
          <div className="flex flex-col items-end">
            <span>CORE_TEMP: 34°C</span>
            <span>LATENCY: 12ms</span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div className="flex flex-col items-end">
            <span>MODEL: GEMINI_3_FLASH</span>
            <span className="text-cyan-500">STATUS: OPTIMAL</span>
          </div>
        </div>
      </header>

      {/* Terminal Display */}
      <main 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 max-w-4xl mx-auto w-full space-y-8 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-20">
            <motion.div
              animate={{ scale: [1, 1.05, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="relative"
            >
              <div className="absolute inset-0 bg-cyan-500 blur-3xl opacity-10" />
              <Bot className="w-20 h-20 text-cyan-500 relative z-10" />
            </motion.div>
            <div className="max-w-md space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">Sistem Inisialisasi Selesai</h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Selamat datang, Master. Saya Aethelgard. Protokol komunikasi saya telah aktif dan siap melayani perintah Anda.
              </p>
              <div className="flex gap-2 justify-center pt-4">
                <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded text-[10px] font-mono text-slate-500">ENCRYPTION: AES-256</span>
                <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded text-[10px] font-mono text-slate-500">NEURAL_LINK: STABLE</span>
              </div>
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                msg.role === 'user' 
                  ? 'bg-slate-900 border-slate-700 text-slate-400' 
                  : 'bg-cyan-950/30 border-cyan-500/30 text-cyan-400'
              }`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div className={`max-w-[85%] p-5 rounded-2xl relative ${
                msg.role === 'user' 
                  ? 'bg-slate-900/50 border border-slate-800 text-slate-200 rounded-tr-none' 
                  : 'bg-cyan-950/20 border border-cyan-900/50 text-cyan-50 rounded-tl-none shadow-[0_0_15px_rgba(0,255,255,0.02)]'
              }`}>
                <div className="flex items-center gap-2 mb-2 opacity-40 text-[10px] font-mono uppercase tracking-widest">
                  {msg.role === 'user' ? 'Master' : 'Aethelgard'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                {msg.role === 'model' && (
                  <div className="absolute -left-1 top-4 w-0.5 h-8 bg-cyan-500/50" />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4"
          >
            <div className="w-10 h-10 rounded-lg bg-cyan-950/30 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
            </div>
            <div className="bg-cyan-950/10 border border-cyan-900/30 p-5 rounded-2xl rounded-tl-none">
              <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse" />
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse delay-75" />
                <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse delay-150" />
              </div>
              <span className="text-[10px] font-mono text-cyan-500/50 mt-2 block uppercase tracking-tighter">Memproses Data...</span>
            </div>
          </motion.div>
        )}
      </main>

      {/* Command Input */}
      <footer className="bg-[#0f0f1a] border-t border-cyan-900/30 p-4 md:p-8">
        <div className="max-w-4xl mx-auto relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000" />
          <div className="relative flex items-center">
            <div className="absolute left-5 text-cyan-500/50">
              <Zap className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Masukkan perintah untuk Aethelgard..."
              className="w-full bg-[#05050a] border border-cyan-900/50 rounded-xl py-5 pl-12 pr-16 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all text-sm text-cyan-50 placeholder:text-slate-700 font-mono"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="absolute right-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white p-3 rounded-lg transition-all shadow-[0_0_15px_rgba(0,255,255,0.1)] active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-between mt-3 px-1">
            <p className="text-[9px] text-slate-600 font-mono uppercase tracking-widest">
              Terminal v2.5.0 // Secure Neural Link
            </p>
            <p className="text-[9px] text-cyan-900 font-mono uppercase tracking-widest">
              Ketik 'off' untuk hibernasi
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
