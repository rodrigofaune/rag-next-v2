'use client';

import { useState, useCallback, useEffect } from 'react';
import type { ChatMessage } from '@/types';

interface UseChatMessagesReturn {
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  updateLastMessage: (content: string) => void;
  completeLastMessage: () => void;
  clearMessages: () => void;
  removeMessage: (messageId: string) => void;
  getMessageById: (messageId: string) => ChatMessage | undefined;
}

const STORAGE_KEY = 'chat-messages';
const MAX_STORED_MESSAGES = 100; // Limit stored messages to prevent localStorage bloat

/**
 * Hook for managing chat messages state
 */
export function useChatMessages(): UseChatMessagesReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Load messages from localStorage on initialization
  useEffect(() => {
    try {
      const storedMessages = localStorage.getItem(STORAGE_KEY);
      if (storedMessages) {
        const parsedMessages = JSON.parse(storedMessages) as ChatMessage[];
        // Validate message format
        const validMessages = parsedMessages.filter(isValidMessage);
        setMessages(validMessages);
      }
    } catch (error) {
      console.error('Failed to load messages from localStorage:', error);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // Save messages to localStorage whenever messages change
  useEffect(() => {
    try {
      // Only store the last MAX_STORED_MESSAGES to prevent localStorage bloat
      const messagesToStore = messages.slice(-MAX_STORED_MESSAGES);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messagesToStore));
    } catch (error) {
      console.error('Failed to save messages to localStorage:', error);
      // If localStorage is full, try to clear old messages and retry
      try {
        const recentMessages = messages.slice(-50); // Keep only last 50 messages
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recentMessages));
      } catch (retryError) {
        console.error('Failed to save even reduced messages:', retryError);
      }
    }
  }, [messages]);

  // Add a new message
  const addMessage = useCallback((message: ChatMessage) => {
    setMessages(prevMessages => [...prevMessages, message]);
  }, []);

  // Update the content of the last message (for streaming)
  const updateLastMessage = useCallback((content: string) => {
    setMessages(prevMessages => {
      if (prevMessages.length === 0) return prevMessages;

      const lastMessage = prevMessages[prevMessages.length - 1];
      
      // Only update if the last message is an assistant message and is streaming
      if (lastMessage && lastMessage.type === 'assistant' && lastMessage.isStreaming) {
        const updatedMessage: ChatMessage = {
          ...lastMessage,
          content,
          timestamp: lastMessage.timestamp, // Keep original timestamp
        };

        return [...prevMessages.slice(0, -1), updatedMessage];
      }

      return prevMessages;
    });
  }, []);

  // Mark the last message as complete (end streaming)
  const completeLastMessage = useCallback(() => {
    setMessages(prevMessages => {
      if (prevMessages.length === 0) return prevMessages;

      const lastMessage = prevMessages[prevMessages.length - 1];
      
      if (lastMessage && lastMessage.type === 'assistant' && lastMessage.isStreaming) {
        const completedMessage: ChatMessage = {
          ...lastMessage,
          isStreaming: false,
          metadata: {
            ...lastMessage.metadata,
            completedAt: Date.now(),
          },
        };

        return [...prevMessages.slice(0, -1), completedMessage];
      }

      return prevMessages;
    });
  }, []);

  // Clear all messages
  const clearMessages = useCallback(() => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Remove a specific message by ID
  const removeMessage = useCallback((messageId: string) => {
    setMessages(prevMessages => 
      prevMessages.filter(message => message.id !== messageId)
    );
  }, []);

  // Get a specific message by ID
  const getMessageById = useCallback((messageId: string): ChatMessage | undefined => {
    return messages.find(message => message.id === messageId);
  }, [messages]);

  return {
    messages,
    addMessage,
    updateLastMessage,
    completeLastMessage,
    clearMessages,
    removeMessage,
    getMessageById,
  };
}

/**
 * Validate that a message object has the required structure
 */
function isValidMessage(message: any): message is ChatMessage {
  return (
    message &&
    typeof message.id === 'string' &&
    typeof message.type === 'string' &&
    ['user', 'assistant', 'system'].includes(message.type) &&
    typeof message.content === 'string' &&
    typeof message.timestamp === 'number'
  );
}