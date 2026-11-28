import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

const QUICK_PROMPTS = [
  'Namaste! Kaise ho aap?',
  'Puri website me kahan kya button hai?',
  'Product photo ya video kahan se upload karein?',
  'Super Admin button kahan hai aur usme kya hota hai?',
  'Meri store ki sales badhane ke 5 tips batao',
  'Marketing email campaign kaise run karein?',
];

export default function AiAssistant() {
  const { activeStore } = useStore();
  const { authFetch } = useAuth();
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: 'Namaste! I am your VYAPAARX AI Business Assistant powered by Groq. Ask me anything in English, Hindi, or Hinglish—business strategy, pricing, product descriptions, marketing ideas, or any general question!',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendPrompt = async (promptText?: string) => {
    const userMsg = (promptText ?? input).trim();
    if (!userMsg || loading) return;

    const priorHistory = messages.slice(-10);
    if (!promptText) setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await authFetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: activeStore?.id,
          prompt: userMsg,
          history: priorHistory,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'AI assistant request failed');
      }
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || 'Focus on clear product listings and timely fulfillment to grow repeat purchases.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to reach the AI assistant service right now. Please try again shortly.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-900/60 to-indigo-900/40 border border-purple-500/30 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-400" /> Groq AI Powered
          </span>
          <h1 className="text-2xl font-black text-white">AI Business Assistant</h1>
          <p className="text-xs text-slate-300">
            Ask any question in English, Hindi, or Hinglish—live store advice, copywriting, pricing, or general help.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 flex flex-col h-[560px]">
        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={loading}
              onClick={() => sendPrompt(preset)}
              className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-purple-300 transition-colors disabled:opacity-50"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Chat window */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  m.sender === 'ai'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                {m.sender === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div
                className={`max-w-xl p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  m.sender === 'ai'
                    ? 'bg-slate-950 border border-slate-800 text-slate-200'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium shadow-md'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-3 text-xs text-purple-400 animate-pulse">
              <Bot className="w-4 h-4" /> AI is generating your answer...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input form */}
        <form onSubmit={handleSend} className="flex items-center gap-3 pt-4 border-t border-slate-800">
          <input
            type="text"
            placeholder="Ask anything — business strategy, Hindi/Hinglish help, pricing, or general questions..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-2xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            Send <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
