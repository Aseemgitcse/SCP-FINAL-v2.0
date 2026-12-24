import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '../lib/api';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface BottomAiAssistantProps {
  currentPage: string;
}

const QUICK_PROMPTS = [
  'Find verified silk saree or craft shops',
  'Show active festive offers & coupons',
  'How does FSSAI/GSTIN verification work?',
];

const INITIAL_GREETING: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Namaste! Ask me about verified neighborhood shops, fair-price listings, active coupon codes, or how vendors get verified.',
};

export const BottomAiAssistant: React.FC<BottomAiAssistantProps> = ({ currentPage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, error, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const historyForApi = nextMessages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      const data = await api.askAssistant(historyForApi, currentPage);
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.reply,
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach LocalRoots AI assistant right now.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_GREETING]);
    setError(null);
    setInput('');
  };

  const showQuickPrompts = messages.length <= 1 && !loading;

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open LocalRoots AI Assistant"
          className="fixed bottom-16 md:bottom-5 right-4 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#EC4899] hover:from-[#4338CA] hover:via-[#6D28D9] hover:to-[#DB2777] text-white text-sm font-semibold shadow-lg shadow-indigo-950/25 border border-white/20 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>LocalRoots AI</span>
        </button>
      )}

      {isOpen && (
        <section
          aria-label="LocalRoots AI Assistant"
          className="fixed bottom-16 md:bottom-5 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[376px] max-h-[480px] flex flex-col grad-box rounded-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1E1B4B] via-[#4338CA] to-[#7C3AED] text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <MessageSquareText className="w-4 h-4 text-[#FCD34D]" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold leading-tight truncate">LocalRoots AI</h2>
                <p className="text-[11px] text-indigo-100 leading-tight truncate">
                  Neighborhood &amp; Fair-Price Guide
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Start new conversation"
                aria-label="Reset conversation"
                className="p-1.5 rounded-lg text-indigo-100 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
                className="p-1.5 rounded-lg text-indigo-100 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="h-[2px] w-full bg-gradient-to-r from-[#0F766E] via-[#EC4899] to-[#F59E0B] shrink-0" />

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-[#F8FAFC] min-h-[220px]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-sm'
                        : 'bg-white border border-[#E2E8F0] text-[#0F172A] shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {showQuickPrompts && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 px-0.5">
                  Try asking
                </p>
                <div className="flex flex-col gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left text-xs font-medium px-3 py-2 rounded-lg bg-white hover:bg-indigo-50/70 text-[#312E81] border border-indigo-200/80 hover:border-indigo-300 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium bg-white border border-[#E2E8F0] text-slate-600 shadow-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7C3AED]" />
                  <span>Checking live directory...</span>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs bg-red-50 border border-red-200 text-red-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-[#E2E8F0] flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about shops, offers, or verification..."
              disabled={loading}
              className="flex-1 min-w-0 text-sm px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-gradient-to-r from-[#E05A2B] to-[#F59E0B] hover:from-[#C2410C] hover:to-[#D97706] disabled:opacity-50 text-white shadow-xs transition-all cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
};
