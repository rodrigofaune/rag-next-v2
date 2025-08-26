import React from 'react';
import { Message } from './Message';
import type { ChatMessage } from '@/types';

interface MessageListProps {
  messages: ChatMessage[];
  isStreaming?: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isStreaming = false }) => {
  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6 space-y-6">
      {messages.map((message, index) => (
        <Message
          key={message.id}
          message={message}
          isLast={index === messages.length - 1}
          isStreaming={isStreaming && index === messages.length - 1 && message.type === 'assistant'}
        />
      ))}
    </div>
  );
};