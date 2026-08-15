import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Bot, User, AlertCircle, X, HelpCircle } from "lucide-react";
import { ChatMessage, Language } from "../types";
import { translations } from "../utils/translations";

interface AIChatbotProps {
  lang: Language;
}

export default function AIChatbot({ lang }: AIChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      sender: "assistant",
      text: lang === "bn" 
        ? "আসসালামু আলাইকুম! আমি সেবা এআই সহকারী। আপনার বাসার এসি ঠান্ডা না হওয়া, পানির পাইপ লিক করা, বা সিসিটিভি সেটআপের যেকোনো সমস্যা আমাকে জানান। আমি সমাধান এবং আনুমানিক খরচ জানিয়ে দেবো।" 
        : "Assalamu Alaikum! I am Sheba AI, your appliance troubleshooting assistant. Let me know about your AC issues, pipe leaks, or electrical faults. I'll provide quick steps and cost estimates!",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const t = translations[lang];

  const quickPrompts = lang === "bn" ? [
    { label: "এসি ঠান্ডা হচ্ছে না কেন?", text: "আমার ঘরের এসি চলছে কিন্তু ঠান্ডা বাতাস বের হচ্ছে না। কী সমস্যা হতে পারে এবং মেরামত করতে কত খরচ হবে?" },
    { label: "কল লিক করছে, কী করবো?", text: "বেসিনের পানির কল দিয়ে অনবরত পানি পড়ছে। কোনো প্রাথমিক ঘরোয়া সমাধান আছে? কত বাজেট লাগবে?" },
    { label: "সার্ভিসনিডের বিলিং রেট কত?", text: "সার্ভিসনিড প্ল্যাটফর্মে ইলেকট্রিশিয়ান এবং ক্লিনারদের আনুমানিক বিল কেমন হয়?" },
    { label: "সিসিটিভি ক্যামেরা সেটআপ", text: "৪টি সিসিটিভি ক্যামেরা খুলনায় সেটআপ করার খরচ কেমন এবং সিসিটিভি টেকনিশিয়ান কীভাবে পাবো?" }
  ] : [
    { label: "AC Not Cooling?", text: "My home AC is running but not cooling. What are the common issues and the repair cost in Bangladesh?" },
    { label: "Water Tap Leaking", text: "My washbasin tap is continuously leaking water. Any quick DIY fix before a Plumber arrives?" },
    { label: "Service Billing Rates", text: "What is the average base price for booking an Electrician or Cleaner on ServiceNeed?" },
    { label: "CCTV Camera Setup", text: "How much does it cost to set up 4 CCTV security cameras in Dhaka?" }
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: "u_" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setWarning(null);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-6) // Send recent message history context
        })
      });

      const data = await response.json();
      
      if (data.warning) {
        setWarning(data.warning);
      }

      setMessages(prev => [...prev, {
        id: "a_" + Date.now(),
        sender: "assistant",
        text: data.reply,
        timestamp: Date.now()
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: "a_" + Date.now(),
        sender: "assistant",
        text: lang === "bn" 
          ? "দুঃখিত, সার্ভারের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।" 
          : "Sorry, could not connect to the assistant server. Please check again later.",
        timestamp: Date.now()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden flex flex-col h-[520px]" id="sheba_ai_chat">
      {/* Bot Header */}
      <div className="bg-teal-600 px-6 py-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="bg-white/10 p-2 rounded-lg">
            <Bot className="w-5 h-5 text-teal-100" />
          </div>
          <div>
            <h3 className="font-bold tracking-tight text-sm md:text-base flex items-center gap-1">
              {t.aiAssistantTitle}
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            </h3>
            <p className="text-xs text-teal-100 font-mono">Powered by Gemini 3.5 Flash</p>
          </div>
        </div>
        <div className="bg-emerald-500/30 text-emerald-100 px-2 py-1 rounded text-2xs font-mono flex items-center gap-1 animate-pulse">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Live Assistance
        </div>
      </div>

      {/* Offline mode warn banner */}
      {warning && (
        <div className="bg-amber-50 border-b border-amber-100 text-amber-800 text-2xs px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>{warning}</span>
          </div>
          <button onClick={() => setWarning(null)} className="text-amber-600 hover:text-amber-800">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : ""}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white ${msg.sender === "user" ? "bg-teal-600" : "bg-gray-700"}`}>
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Content Card */}
            <div>
              <div className={`p-3 md:p-4 rounded-2xl text-xs md:text-sm shadow-sm ${
                msg.sender === "user"
                  ? "bg-teal-600 text-white rounded-tr-none"
                  : "bg-white text-gray-800 border border-gray-100 rounded-tl-none leading-relaxed whitespace-pre-line"
              }`}>
                {msg.text}
              </div>
              <span className={`text-[10px] text-gray-400 block mt-1 px-1 ${msg.sender === "user" ? "text-right" : ""}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-700 text-white animate-bounce">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce"></span>
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2 bg-white border-t border-gray-100 flex gap-2 overflow-x-auto scrollbar-none shrink-0">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp.text)}
            className="shrink-0 bg-teal-50 hover:bg-teal-100/80 text-teal-700 px-3 py-1.5 rounded-full text-2xs font-medium transition-colors border border-teal-100 flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {qp.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
        className="p-3 bg-white border-t border-gray-100 flex gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.aiAssistantPlaceholder}
          disabled={loading}
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:border-teal-500 focus:bg-white transition-colors"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-100 disabled:text-gray-400 text-white px-4 rounded-xl transition-colors flex items-center justify-center shrink-0 shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
