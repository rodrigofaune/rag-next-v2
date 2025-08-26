'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { TypingIndicator } from './TypingIndicator';
import { ConnectionStatus } from './ConnectionStatus';
import { WelcomeMessage } from './WelcomeMessage';
import { ErrorToast } from '@/shared/ui/ErrorToast';
import { useChatSession } from '../hooks/useChatSession';
import { useChatMessages } from '../hooks/useChatMessages';
import { useStreamingApi } from '../hooks/useStreamingApi';
import { getCurrentDeploymentType } from '@/services/api/handlers';
import { getEnvironmentConfig } from '@/shared/config/environment';
import type { UIState, ConnectionState, ChatMessage } from '@/types';

const ChatInterface: React.FC = () => {
  // State management
  const [uiState, setUiState] = useState<UIState>('idle');
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  
  // Refs for performance optimization
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Custom hooks for chat functionality
  const { session, createSession, clearSession } = useChatSession();
  const { messages, addMessage, updateLastMessage, completeLastMessage, clearMessages } = useChatMessages();
  const { sendMessage, isProcessing } = useStreamingApi();

  // Environment info for debugging
  const envConfig = getEnvironmentConfig();
  const deploymentType = getCurrentDeploymentType();

  // Initialize session on mount
  useEffect(() => {
    const initializeSession = async () => {
      try {
        setConnectionState('connecting');
        await createSession();
        setConnectionState('connected');
        
        if (envConfig.enableLogs) {
          console.log('Session initialized:', { deploymentType, environment: envConfig.environment });
        }
      } catch (error) {
        console.error('Failed to initialize session:', error);
        setConnectionState('error');
        setError('Failed to connect to the chat service. Please refresh the page.');
      }
    };

    initializeSession();
  }, [createSession, envConfig.enableLogs, deploymentType, envConfig.environment]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when UI state becomes idle
  useEffect(() => {
    if (uiState === 'idle' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [uiState]);

  // Handle message submission
  const handleMessageSubmit = useCallback(async (messageText: string) => {
    if (!messageText.trim() || isProcessing || uiState === 'loading') {
      return;
    }

    if (!session) {
      setError('No active session. Please refresh the page.');
      return;
    }

    try {
      setUiState('loading');
      setError(null);

      // Add user message to chat
      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        type: 'user',
        content: messageText.trim(),
        timestamp: Date.now(),
      };
      addMessage(userMessage);

      // Prepare API request
      const requestData = {
        app_name: 'rag_agent',
        user_id: session.userId,
        session_id: session.id,
        new_message: {
          role: 'user' as const,
          parts: [{ text: messageText.trim() }],
        },
        streaming: true,
      };

      const assistantMessageId = `assistant-${Date.now()}`;

      // Send message with streaming callbacks
      await sendMessage(requestData, {
        onStart: () => {
          setIsTyping(true);
          setUiState('typing');
          
          if (envConfig.enableLogs) {
            console.log('Streaming started for message:', assistantMessageId);
          }
        },

        onChunk: (chunk) => {
          if (chunk.isFirstChunk) {
            // Create new assistant message
            const assistantMessage: ChatMessage = {
              id: assistantMessageId,
              type: 'assistant',
              content: chunk.content,
              timestamp: Date.now(),
              isStreaming: true,
            };
            addMessage(assistantMessage);
          } else {
            // Update existing message with accumulated content
            updateLastMessage(chunk.content);
          }
        },

        onComplete: () => {
          setIsTyping(false);
          setUiState('idle');
          completeLastMessage();
          
          if (envConfig.enableLogs) {
            console.log('Streaming completed for message:', assistantMessageId);
          }
        },

        onError: (error) => {
          setIsTyping(false);
          setUiState('error');
          setError(error.message || 'An error occurred while sending the message.');
          
          console.error('Streaming error:', error);
        },
      });

    } catch (error) {
      setIsTyping(false);
      setUiState('error');
      setError(error instanceof Error ? error.message : 'An unexpected error occurred.');
      console.error('Message send error:', error);
    }
  }, [
    isProcessing, 
    uiState, 
    session, 
    addMessage, 
    sendMessage, 
    updateLastMessage, 
    completeLastMessage, 
    envConfig.enableLogs
  ]);

  // Handle clear chat
  const handleClearChat = useCallback(() => {
    if (window.confirm('Are you sure you want to clear the chat? This action cannot be undone.')) {
      clearMessages();
      clearSession();
      setError(null);
      setUiState('idle');
    }
  }, [clearMessages, clearSession]);

  // Handle connection state changes
  const handleConnectionChange = useCallback((newState: ConnectionState) => {
    setConnectionState(newState);
    
    if (newState === 'error') {
      setError('Connection lost. Please check your internet connection.');
    } else if (newState === 'connected' && error?.includes('Connection lost')) {
      setError(null);
    }
  }, [error]);

  // Compute derived state
  const hasMessages = messages.length > 0;
  const isInputDisabled = uiState === 'loading' || uiState === 'typing' || connectionState === 'error';

  return (
    <div className="h-full flex flex-col bg-background-primary">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-text-primary">RAG Chat v2</h1>
            <p className="text-sm text-text-secondary mt-1">
              Deployment: {deploymentType} | Environment: {envConfig.environment}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <ConnectionStatus 
              state={connectionState} 
              onStateChange={handleConnectionChange}
            />
            {hasMessages && (
              <button
                onClick={handleClearChat}
                className="btn-secondary text-sm"
                disabled={isProcessing}
              >
                Clear Chat
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Messages area */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-hidden">
          {hasMessages ? (
            <MessageList messages={messages} isStreaming={isTyping} />
          ) : (
            <WelcomeMessage onSuggestionClick={handleMessageSubmit} />
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex-shrink-0 px-4 py-2">
            <TypingIndicator />
          </div>
        )}

        {/* Input area */}
        <div className="flex-shrink-0 border-t border-gray-700 p-4">
          <MessageInput
            ref={inputRef}
            onSubmit={handleMessageSubmit}
            disabled={isInputDisabled}
            placeholder={
              connectionState === 'error' 
                ? 'Connection error - please check your connection'
                : isTyping 
                  ? 'AI is typing...' 
                  : 'Type your message here...'
            }
          />
        </div>
      </div>

      {/* Error toast */}
      {error && (
        <ErrorToast
          message={error}
          onClose={() => setError(null)}
        />
      )}

      {/* Development info */}
      {envConfig.enableDebug && (
        <div className="fixed bottom-2 left-2 bg-black bg-opacity-70 text-xs text-white p-2 rounded">
          <div>State: {uiState}</div>
          <div>Connection: {connectionState}</div>
          <div>Messages: {messages.length}</div>
          <div>Processing: {isProcessing ? 'Yes' : 'No'}</div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;