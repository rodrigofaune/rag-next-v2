'use client';

import React, { useState, useCallback } from 'react';
import { MessageItem } from './MessageItem';
import { ProcessedEvent } from './ActivityTimeline';
import type { ChatMessage } from '@/types';

interface MessageListProps {
  messages: ChatMessage[];
  isStreaming?: boolean;
  messageEvents?: Map<string, ProcessedEvent[]>;
}

export const MessageList: React.FC<MessageListProps> = ({ 
  messages, 
  isStreaming = false,
  messageEvents 
}) => {
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const handleCopy = useCallback(async (text: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  }, []);

  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 bg-gradient-to-b from-slate-900/50 to-slate-800/50">
      {messages.map((message, index) => (
        <MessageItem
          key={message.id}
          message={message}
          messageEvents={messageEvents}
          isLoading={isStreaming && index === messages.length - 1 && message.type === 'assistant'}
          onCopy={handleCopy}
          copiedMessageId={copiedMessageId}
        />
      ))}
    </div>
  );
};