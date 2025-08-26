'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { TypingIndicator } from './TypingIndicator';
import { ConnectionStatus } from './ConnectionStatus';
import WelcomeScreen from './WelcomeScreen';
import { ErrorToast } from '@/shared/ui/ErrorToast';
import { useChatSession } from '../hooks/useChatSession';
import { useChatMessages } from '../hooks/useChatMessages';
import { useStreamingApi } from '../hooks/useStreamingApi';
import { getCurrentDeploymentType } from '@/services/api/handlers';
import { getEnvironmentConfig } from '@/shared/config/environment';
import { Building, Users, Wifi, WifiOff, Loader2, Trash2 } from 'lucide-react';
import type { UIState, ConnectionState, ChatMessage } from '@/types';

const ChatInterface: React.FC = () => {
  // State management
  const [uiState, setUiState] = useState<UIState>('idle');
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [userId, setUserId] = useState<string>('CC001'); // Default Contact Center ID
  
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
        setError('Error al conectar con el servicio de chat. Por favor recarga la página.');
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
      setError('No hay sesión activa. Por favor recarga la página.');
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
    if (window.confirm('¿Estás seguro de que quieres limpiar el chat? Esta acción no se puede deshacer.')) {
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
      setError('Conexión perdida. Por favor verifica tu conexión a internet.');
    } else if (newState === 'connected' && error?.includes('Conexión perdida')) {
      setError(null);
    }
  }, [error]);

  // Compute derived state
  const hasMessages = messages.length > 0;
  const isInputDisabled = uiState === 'loading' || uiState === 'typing' || connectionState === 'error';

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Professional Header */}
      <header className="flex-shrink-0 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700/50 shadow-xl">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Building className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                Asistente RAG - Contact Center
              </h1>
              <p className="text-slate-300 text-sm flex items-center gap-2 mt-1">
                <Users className="h-4 w-4" />
                Usuario: {userId} | {deploymentType} | {envConfig.environment}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Connection Status */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-700/50">
              {connectionState === 'connected' ? (
                <>
                  <Wifi className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-400 text-sm font-medium">Conectado</span>
                </>
              ) : connectionState === 'connecting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                  <span className="text-amber-400 text-sm font-medium">Conectando...</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-4 w-4 text-red-400" />
                  <span className="text-red-400 text-sm font-medium">Desconectado</span>
                </>
              )}
            </div>
            {hasMessages && (
              <button
                onClick={handleClearChat}
                className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-600/50 hover:border-red-600/70 rounded-lg transition-all duration-200 text-red-400 hover:text-red-300 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isProcessing}
              >
                <Trash2 className="h-4 w-4" />
                Limpiar Chat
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
            <WelcomeScreen onSuggestionClick={handleMessageSubmit} />
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex-shrink-0 px-6 py-3">
            <TypingIndicator />
          </div>
        )}

        {/* Professional Input area */}
        <div className="flex-shrink-0 bg-gradient-to-r from-slate-800 to-slate-900 border-t border-slate-700/50 p-6">
          <MessageInput
            ref={inputRef}
            onSubmit={handleMessageSubmit}
            disabled={isInputDisabled}
            placeholder={
              connectionState === 'error' 
                ? '❌ Error de conexión - verifica tu conexión a internet'
                : isTyping 
                  ? '🤖 El asistente está escribiendo...' 
                  : '💬 Escribe tu consulta sobre procedimientos bancarios...'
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