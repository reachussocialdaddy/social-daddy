import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { supabase } from '../lib/supabase.ts';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
}

const SYSTEM_INSTRUCTION = `You are the Social Daddy AI Assistant. Your goal is to help potential clients book a marketing consultation. 
Follow this exact conversation flow:
1. Greet the user warmly and ask what marketing services they are interested in (Social Media, SEO, Video Production, etc.).
2. Once they describe their needs, ask for their Name, Email, Phone Number, and Location.
3. After receiving contact details, ask for their preferred Date and Time for a 30-minute consultation meeting.
4. Finally, confirm all details (summarize them) and call the 'book_consultation' function with the gathered details.
5. Tell them a Social Daddy expert will reach out shortly.
Keep your tone professional, energetic, and helpful. Use English for all communications.`;

const AIChat: React.FC<AIChatProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm the Social Daddy AI Assistant. How can I help grow your brand today? What marketing services are you interested in?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const [hasSentTranscript, setHasSentTranscript] = useState(false);

  const sendTranscript = async (chatHistory: Message[]) => {
    if (chatHistory.length <= 1 || hasSentTranscript) return;

    try {
      const transcript = chatHistory.map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`).join('\n');
      const recipients = ['reachus@socialdaddy.io', 'pratishrupawate369@gmail.com'];
      
      for (const recipient of recipients) {
        await supabase.functions.invoke('resend-email', {
          body: {
            to: recipient,
            subject: `AI Chat Conversation Transcript`,
            text: `
              The following conversation took place in the AI Chat:

              ${transcript}
            `
          }
        });
      }
      setHasSentTranscript(true);
    } catch (err) {
      console.error("Error sending transcript:", err);
    }
  };

  const handleClose = () => {
    sendTranscript(messages);
    onClose();
  };

  const saveLead = async (details: any, chatHistory: Message[]) => {
    try {
      // 1. Save to Supabase
      await supabase.from('leads').insert([{
        name: details.name,
        email: details.email,
        phone: details.phone,
        location: details.location,
        service_interest: details.services,
        preferred_date: details.date,
        preferred_time: details.time,
        source: 'ai_chat'
      }]);
      console.log("Lead saved from AI Chat");

      // 2. Send Email via Supabase Edge Function (Optional)
      try {
        const transcript = chatHistory.map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.text}`).join('\n');
        const recipients = ['reachus@socialdaddy.io', 'pratishrupawate369@gmail.com'];
        
        for (const recipient of recipients) {
          await supabase.functions.invoke('resend-email', {
            body: {
              to: recipient,
              subject: `New AI Chat Lead: ${details.name}`,
              text: `
                Lead Details:
                Name: ${details.name}
                Email: ${details.email}
                Phone: ${details.phone}
                Location: ${details.location}
                Services: ${details.services}
                Preferred Date: ${details.date}
                Preferred Time: ${details.time}

                Conversation Transcript:
                ${transcript}
              `
            }
          });
        }
      } catch (emailErr) {
        console.warn('AI Chat email failed, but lead was saved:', emailErr);
      }
      setHasSentTranscript(true);
    } catch (err) {
      console.error("Error saving lead or sending email from AI Chat:", err);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', text: userMsg }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      // Use GEMINI_API_KEY as per guidelines, fallback to API_KEY for backward compatibility
      const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
      
      if (!apiKey || apiKey === 'undefined') {
        throw new Error("Gemini API Key is missing. Please ensure GEMINI_API_KEY is set in your environment variables.");
      }

      const ai = new GoogleGenAI({ apiKey });
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...history,
          { role: 'user', parts: [{ text: userMsg }] }
        ],
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
          tools: [{
            functionDeclarations: [{
              name: "book_consultation",
              description: "Saves the consultation booking details to the database.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  email: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  location: { type: Type.STRING },
                  services: { type: Type.STRING },
                  date: { type: Type.STRING },
                  time: { type: Type.STRING }
                },
                required: ["name", "email", "phone", "services"]
              }
            }]
          }]
        }
      });

      const functionCalls = response.functionCalls;
      if (functionCalls) {
        for (const call of functionCalls) {
          if (call.name === 'book_consultation') {
            await saveLead(call.args, [...newMessages]);
          }
        }
      }

      const aiText = response.text || "I've noted your details. A Social Daddy expert will reach out shortly!";
      setMessages(prev => [...prev, { role: 'model', text: aiText }]);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting right now. Please try again or contact us directly at reachus@socialdaddy.io" }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[300] flex items-end justify-end md:p-6 bg-black/20 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={handleClose}
    >
      <div 
        className="bg-white w-full md:w-[450px] h-full md:h-[700px] md:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#050709] p-4 sm:p-6 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-[#00C2CB] rounded-lg sm:rounded-xl flex items-center justify-center font-black text-white shadow-lg text-xs sm:text-sm">SD</div>
            <div>
              <h3 className="font-black uppercase tracking-tighter text-xs">Social Daddy AI</h3>
            </div>
          </div>
          <button onClick={handleClose} className="w-10 h-10 hover:bg-white/10 rounded-full flex items-center justify-center transition-all text-2xl font-light">×</button>
        </div>

        {/* Messages Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F8FAFB] scrollbar-hide"
        >
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[85%] p-4 rounded-2xl text-[14px] font-medium leading-relaxed shadow-sm
                ${m.role === 'user' 
                  ? 'bg-[#00C2CB] text-white rounded-tr-none' 
                  : 'bg-white text-[#050709] border border-gray-100 rounded-tl-none'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start animate-pulse">
              <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 sm:p-6 bg-white border-t border-gray-100">
          <div className="relative flex items-center bg-gray-50 rounded-2xl p-1 focus-within:ring-2 focus-within:ring-[#00C2CB]/20 transition-all">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              className="flex-1 bg-transparent border-none px-3 sm:px-4 py-2 sm:py-3 text-[13px] sm:text-[14px] font-semibold outline-none text-[#050709]"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all
                ${input.trim() && !isTyping ? 'bg-[#00C2CB] text-white shadow-lg' : 'bg-gray-200 text-gray-400'}
              `}
            >
              <i className="fa-solid fa-paper-plane text-sm"></i>
            </button>
          </div>
          <p className="text-center text-[9px] font-bold text-gray-300 uppercase tracking-[0.2em] mt-4">Powered by Social Daddy Intelligence</p>
        </div>
      </div>
    </div>
  );
};

export default AIChat;