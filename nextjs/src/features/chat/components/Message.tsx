'use client';

import React, { useState } from 'react';
import { Copy, Check, User, Bot } from 'lucide-react';
import { formatMessageTime } from '@/shared/utils/time';
import type { ChatMessage } from '@/types';

interface MessageProps {
  message: ChatMessage;
  isLast?: boolean;
  isStreaming?: boolean;
}

export const Message: React.FC<MessageProps> = ({ message, isLast, isStreaming }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  const isUser = message.type === 'user';
  const isAssistant = message.type === 'assistant';

  return (
    <div
      className={`flex gap-4 ${
        isUser ? 'justify-end' : 'justify-start'
      } animate-fade-in`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
        </div>
      )}

      {/* Message content */}
      <div
        className={`group max-w-[70%] ${
          isUser
            ? 'chat-message chat-message--user'
            : 'chat-message chat-message--assistant'
        }`}
      >
        {/* Message header */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium">
            {isUser ? 'You' : 'Assistant'}
          </span>
          <span className="text-xs text-text-secondary">
            {formatMessageTime(message.timestamp)}
          </span>
          {isStreaming && (
            <div className="flex items-center gap-1">
              <div className="w-1 h-1 bg-accent-green rounded-full animate-pulse"></div>
              <span className="text-xs text-accent-green">Streaming</span>
            </div>
          )}
        </div>

        {/* Message text */}
        <div className="prose prose-sm max-w-none">
          <div className="whitespace-pre-wrap break-words">
            {message.content}
            {isStreaming && (
              <span className="inline-block w-2 h-4 bg-primary-400 ml-1 animate-pulse" />
            )}
          </div>
        </div>

        {/* Message actions */}
        {isAssistant && !isStreaming && (
          <div className="mt-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-text-secondary hover:text-text-primary transition-colors p-1 rounded hover:bg-background-tertiary"
              title="Copy message"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Debug metadata (development only) */}
        {process.env.NODE_ENV === 'development' && message.metadata && (
          <details className="mt-2 text-xs text-text-secondary">
            <summary className="cursor-pointer opacity-50 hover:opacity-100">
              Debug info
            </summary>
            <pre className="mt-1 bg-background-tertiary p-2 rounded text-xs overflow-x-auto">
              {JSON.stringify(message.metadata, null, 2)}
            </pre>
          </details>
        )}
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-background-tertiary flex items-center justify-center">
            <User className="w-4 h-4 text-text-primary" />
          </div>
        </div>
      )}
    </div>
  );
};