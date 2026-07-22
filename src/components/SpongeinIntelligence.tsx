import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, MessageSquare, Send, X, Bot, AlertCircle, RefreshCw, Cpu, Database, CheckSquare, ShieldCheck } from 'lucide-react';
import { StakeholderRole } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  evidence?: string;
  confidence?: string;
  sourceDate?: string;
}

interface SpongeinIntelligenceProps {
  currentRole: StakeholderRole;
  currentContext: any;
  onApplyAction?: (actionText: string) => void;
}

export default function SpongeinIntelligence({ currentRole, currentContext, onApplyAction }: SpongeinIntelligenceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello! I am **Spongein Intelligence**, your command centre AI copilot. I am synced with the **June 2026** DBE National Database. 

How can I assist you in optimising educational outcomes today?`,
      evidence: "Spongein EMIS+ Telemetry System",
      confidence: "High",
      sourceDate: "2026-06-25"
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const quickPrompts = [
    { label: "Summarise national pass rates", text: "Please summarise the national matric pass-rate trends and major provincial projections." },
    { label: "Identify schools at greatest risk", text: "Identify high-risk schools in Gauteng requiring immediate academic or structural intervention." },
    { label: "Analyze attendance declines", text: "Explain why learner attendance is dropping in June and provide an intervention plan." }
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          contextState: {
            role: currentRole,
            context: currentContext,
            timestamp: new Date().toISOString()
          }
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with intelligence service.");
      }

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response,
        evidence: data.evidence,
        confidence: data.confidence,
        sourceDate: data.sourceDate
      }]);
    } catch (error: any) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `**Service Alert**: Unable to connect to live Gemini intelligence server.\n\n*Error Detail: ${error.message}*\n\nPlease make sure a valid \`GEMINI_API_KEY\` is configured in the Secrets panel.`,
        confidence: "Low",
        evidence: "Local fallback logger"
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        id="btn-floating-ai"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-4 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-full font-semibold shadow-2xl shadow-red-900/40 transition-all duration-300 hover:scale-105 border border-red-400/20"
      >
        <Sparkles className="h-5 w-5 animate-pulse" />
        <span className="text-sm tracking-wide font-sans text-white"><span className="font-extrabold">Sponge</span><span className="text-red-200">in</span> Intelligence</span>
      </button>

      {/* Main Panel */}
      {isOpen && (
        <div 
          id="panel-ai-assistant"
          className="fixed bottom-24 right-6 z-50 w-full max-w-md h-[550px] bg-[#151414] border border-[#2A2727] rounded-2xl shadow-2xl shadow-black flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#1F1E1E] border-b border-[#2A2727] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-red-950/50 rounded-lg border border-red-500/30">
                <Cpu className="h-5 w-5 text-[#E92B2A]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#FAFAFA] tracking-wide"><span className="text-[#E92B2A]">Sponge</span>in Intelligence</h3>
                <p className="text-[10px] text-[#AAA6A6] flex items-center gap-1">
                  <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  Active DBE Model • v3.5-Flash
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 text-[#AAA6A6] hover:text-[#FAFAFA] rounded-md hover:bg-[#2A2727]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Chat Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans bg-[#0B0A0A]/40 scrollbar-thin">
            {messages.map((msg, index) => (
              <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                {/* Message Bubble */}
                <div 
                  className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-red-600 text-white rounded-tr-none' 
                      : 'bg-[#201E1E] text-[#FAFAFA] border border-[#2A2727] rounded-tl-none'
                  }`}
                >
                  <div className="whitespace-pre-line prose prose-invert prose-xs">
                    {msg.content}
                  </div>

                  {/* AI Metadata & Actions */}
                  {msg.role === 'assistant' && msg.evidence && (
                    <div className="mt-3 pt-2.5 border-t border-[#2A2727] text-[10px] text-[#AAA6A6] space-y-1 bg-[#151414]/50 -mx-3.5 -mb-3.5 p-3 rounded-b-xl">
                      <div className="flex items-center gap-1.5 text-[#CF8316]">
                        <Database className="h-3 w-3" />
                        <span className="font-semibold">Evidence:</span> {msg.evidence}
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3 text-emerald-400" />
                          <span>Confidence:</span> 
                          <span className={`font-bold ${
                            msg.confidence === 'High' ? 'text-emerald-400' : 'text-amber-500'
                          }`}>{msg.confidence}</span>
                        </div>
                        {msg.sourceDate && (
                          <span>Ref: {msg.sourceDate}</span>
                        )}
                      </div>
                      {onApplyAction && (
                        <button
                          onClick={() => onApplyAction(msg.content)}
                          className="mt-2 w-full py-1 bg-red-600/10 hover:bg-red-600/20 text-[#E92B2A] border border-red-500/20 rounded font-bold transition-all text-[9px] uppercase tracking-wider"
                        >
                          Send to Action Queue
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-[#AAA6A6] bg-[#201E1E] p-3 border border-[#2A2727] rounded-xl max-w-[70%] rounded-tl-none">
                <Bot className="h-4 w-4 text-[#E92B2A] animate-bounce" />
                <div className="flex gap-1 items-center">
                  <span>Synthesizing report</span>
                  <span className="animate-pulse">...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Panel */}
          {messages.length === 1 && (
            <div className="px-4 py-2.5 bg-[#1F1E1E] border-t border-b border-[#2A2727] space-y-1.5">
              <span className="text-[9px] text-[#706C6C] uppercase font-bold tracking-wider">Suggested Diagnostic Analysers</span>
              <div className="flex flex-col gap-1">
                {quickPrompts.map((qp, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(qp.text)}
                    className="text-left text-[11px] text-[#AAA6A6] hover:text-[#E92B2A] hover:bg-[#2A2727] px-2 py-1.5 rounded transition-all truncate border border-transparent hover:border-red-500/20"
                  >
                    ✦ {qp.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(prompt);
            }}
            className="p-3 bg-[#1F1E1E] border-t border-[#2A2727] flex gap-2"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask anything about EMIS+ database..."
              className="flex-1 bg-[#0B0A0A] border border-[#2A2727] rounded-xl px-3 py-2 text-xs text-[#FAFAFA] placeholder-[#706C6C] focus:outline-none focus:border-[#2196F3] font-sans"
            />
            <button
              type="submit"
              disabled={!prompt.trim() || isLoading}
              className="p-2.5 bg-[#E92B2A] hover:bg-[#FF3B3A] text-white rounded-xl transition-all disabled:opacity-50 disabled:hover:bg-[#E92B2A]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
