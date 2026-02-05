
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import MessageBubble from './components/MessageBubble';
import InputArea from './components/InputArea';
import { MathTutorService } from './services/geminiService';
import { ChatMessage, GeminiPart } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const tutorServiceRef = useRef<MathTutorService | null>(null);

  // Initialize service
  useEffect(() => {
    tutorServiceRef.current = new MathTutorService();
    
    // Initial greeting
    setMessages([
      {
        role: 'model',
        text: "Hello! I'm your Socratic Math Tutor. 🎓\n\nI'm here to help you work through complex calculus and algebra problems step-by-step. Feel free to upload a photo of a problem you're working on, and we'll tackle the first step together!",
        isThinking: false
      }
    ]);
  }, []);

  // Scroll to bottom whenever messages change
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSendMessage = async (text: string, image?: string) => {
    if (!tutorServiceRef.current) return;

    const userMessage: ChatMessage = { 
      role: 'user', 
      text: text || (image ? "I've uploaded a problem. Can you help me?" : ""), 
      image 
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Mock thinking state message
    const thinkingMessage: ChatMessage = {
      role: 'model',
      text: '',
      isThinking: true
    };
    setMessages(prev => [...prev, thinkingMessage]);

    try {
      // Map history to Gemini format
      const history: { role: 'user' | 'model'; parts: GeminiPart[] }[] = messages
        .filter(m => m.text) // Filter out pure thinking indicators
        .map(m => ({
          role: m.role,
          parts: m.image 
            ? [{ inlineData: { mimeType: "image/jpeg", data: m.image.split(',')[1] } }, { text: m.text }] 
            : [{ text: m.text }]
        }));

      const responseText = await tutorServiceRef.current.sendMessage(history, text, image);
      
      setMessages(prev => {
        const withoutThinking = prev.slice(0, -1);
        return [...withoutThinking, { role: 'model', text: responseText, isThinking: false }];
      });
    } catch (error) {
      setMessages(prev => {
        const withoutThinking = prev.slice(0, -1);
        return [...withoutThinking, { 
          role: 'model', 
          text: "I hit a small bump in the road. Could you try asking that again? I'm ready when you are.", 
          isThinking: false 
        }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      <Header />
      
      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {messages.length === 0 ? (
             <div className="flex-1 flex items-center justify-center text-slate-400">
               <div className="text-center">
                 <div className="bg-slate-100 p-6 rounded-full inline-block mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                 </div>
                 <p className="text-lg serif-font italic">Ready to learn together...</p>
               </div>
             </div>
          ) : (
            <div className="flex-1">
              {messages.map((msg, index) => (
                <MessageBubble key={index} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </main>

      <InputArea onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
};

export default App;
