import React from 'react';
import { Bot } from 'lucide-react';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-start gap-4 animate-fade-in">
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Typing content */}
      <div className="flex-1 max-w-xs">
        <div className="bg-background-secondary rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-medium text-text-primary">Assistant</span>
            <div className="flex items-center gap-1">
              <div className="w-1 h-1 bg-accent-green rounded-full animate-pulse"></div>
              <span className="text-xs text-accent-green">Thinking</span>
            </div>
          </div>
          
          {/* Animated thinking dots */}
          <div className="typing-indicator">
            <div className="flex items-center gap-1">
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
            </div>
            <span className="text-sm text-text-secondary ml-3">AI is processing your request...</span>
          </div>
        </div>
      </div>
    </div>
  );
};