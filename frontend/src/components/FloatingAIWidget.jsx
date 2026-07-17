import React, { useState, useEffect, useRef } from 'react';
import { sendChatMessage } from '../services/aiService';
import { MessageSquare, X, Send, Loader2, Bot, Sparkles } from 'lucide-react';

const QUICK_PROMPTS = [
  'What is Paracetamol used for?',
  'Side effects of Ibuprofen?',
  'Is Amoxicillin an antibiotic?',
];

const FloatingAIWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'AI', content: '👋 Hi! I\'m your **PharmaCare AI** assistant. Ask me anything about medicines, dosages, or your health!' },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        inputRef.current?.focus();
      }, 100);
    }
  }, [messages, isOpen]);

  const handleSend = async (text) => {
    const msg = (text || inputText).trim();
    if (!msg) return;
    setInputText('');
    setMessages(prev => [...prev, { sender: 'USER', content: msg }]);
    setLoading(true);
    try {
      const res = await sendChatMessage(msg, conversationId);
      setConversationId(res.data.id);
      const lastMsg = res.data.messages[res.data.messages.length - 1];
      setMessages(prev => [...prev, { sender: 'AI', content: lastMsg.content }]);
    } catch {
      setMessages(prev => [...prev, { sender: 'AI', content: 'Sorry, I ran into an issue. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="AI Pharmacy Assistant"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 hover:scale-110"
        style={{
          background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
          boxShadow: isOpen
            ? '0 8px 32px rgba(14,165,233,0.5)'
            : '0 4px 20px rgba(14,165,233,0.4), 0 0 0 4px rgba(14,165,233,0.1)',
        }}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        {/* Pulse ring */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full animate-ping bg-brand-400 opacity-20" />
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[560px] rounded-3xl flex flex-col overflow-hidden"
          style={{
            boxShadow: '0 24px 64px rgba(0,0,0,0.18), 0 8px 24px rgba(14,165,233,0.12)',
            animation: 'slideUp 0.25s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          {/* Header */}
          <div
            className="px-5 py-4 flex items-center justify-between text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #0c4a6e 100%)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-brand-500/30 flex items-center justify-center">
                <Bot className="w-5 h-5 text-brand-300" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white leading-none">AI Pharmacy Assistant</h4>
                <span className="text-xs text-heal-400 flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-heal-400 animate-pulse inline-block" />
                  Online
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-3"
            style={{ background: '#f8fafc', minHeight: 0 }}
          >
            {/* Quick prompts (show only at start) */}
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {QUICK_PROMPTS.map(p => (
                  <button
                    key={p}
                    onClick={() => handleSend(p)}
                    className="text-xs px-3 py-1.5 bg-white border border-brand-200 text-brand-700 font-medium rounded-full hover:bg-brand-50 hover:border-brand-300 transition-all"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, idx) => {
              const isAi = msg.sender === 'AI';
              return (
                <div key={idx} className={`flex ${isAi ? 'justify-start' : 'justify-end'}`}>
                  {isAi && (
                    <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center mr-2 flex-shrink-0 mt-auto">
                      <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      isAi
                        ? 'bg-white border border-slate-100 text-slate-800 rounded-tl-sm shadow-sm'
                        : 'text-white rounded-tr-sm'
                    }`}
                    style={!isAi ? { background: 'linear-gradient(135deg, #0ea5e9, #0284c7)' } : {}}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center mr-2 flex-shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-brand-600 animate-pulse" />
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="w-2 h-2 rounded-full bg-brand-400"
                        style={{ animation: `bounce 0.8s ease-in-out ${i * 0.15}s infinite alternate` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-slate-100 flex-shrink-0">
            <div className="flex gap-2 items-end bg-slate-50 rounded-2xl border border-slate-200 p-1.5 pl-3 focus-within:border-brand-400 focus-within:bg-white transition-all">
              <textarea
                ref={inputRef}
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                disabled={loading}
                className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 resize-none focus:outline-none py-1.5 leading-relaxed max-h-20"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || !inputText.trim()}
                className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-brand-200 text-white transition-all"
              >
                {loading
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Send className="w-4 h-4" />
                }
              </button>
            </div>
            <p className="text-center text-[10px] text-slate-400 mt-2">Powered by PharmaCare AI · Not medical advice</p>
          </div>
        </div>
      )}
    </>
  );
};

export default FloatingAIWidget;
