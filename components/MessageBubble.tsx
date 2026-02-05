
import React from 'react';
import { ChatMessage } from '../types';

interface MessageBubbleProps {
  message: ChatMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start animate-fade-in'}`}>
      <div className={`max-w-[85%] sm:max-w-[70%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        {!isUser && (
          <span className="text-xs font-semibold text-slate-400 mb-1 ml-1 uppercase tracking-tighter">
            AI Tutor
          </span>
        )}
        <div 
          className={`px-5 py-4 rounded-2xl shadow-sm relative ${
            isUser 
              ? 'bg-indigo-600 text-white rounded-tr-none' 
              : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
          }`}
        >
          {message.image && (
            <div className="mb-3 rounded-lg overflow-hidden border border-white/20">
              <img src={message.image} alt="Uploaded problem" className="max-w-full h-auto" />
            </div>
          )}
          <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert' : 'prose-slate'} serif-font leading-relaxed whitespace-pre-wrap`}>
            {message.text}
          </div>
          
          {message.isThinking && (
            <div className="flex items-center space-x-2 mt-2">
              <span className="flex space-x-1">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Thinking deeply...</span>
            </div>
          )}
        </div>
        {isUser && (
          <span className="text-xs font-semibold text-slate-400 mt-1 mr-1 uppercase tracking-tighter">
            You
          </span>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
