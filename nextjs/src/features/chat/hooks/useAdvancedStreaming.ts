'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { 
  JSONFragmentProcessor, 
  ProcessedStreamEvent 
} from '@/services/api/streaming/JSONFragmentProcessor';
import { ProcessedEvent } from '../components/ActivityTimeline';
import { getCurrentDeploymentType } from '@/services/api/handlers';
import type { ChatMessage } from '@/types';

export interface UseAdvancedStreamingReturn {
  // State
  isLoading: boolean;
  currentAgent: string;
  messageEvents: Map<string, ProcessedEvent[]>;

  // Operations
  startStream: (
    apiPayload: { message: string; userId: string; sessionId: string },
    onMessageUpdate: (message: ChatMessage) => void,
    onEventUpdate: (messageId: string, event: ProcessedEvent) => void
  ) => Promise<void>;

  // Control
  cancelStream: () => void;
  clearEvents: () => void;
}

/**
 * Advanced streaming hook that handles thoughts, events, and Agent Engine fragments
 * Specifically designed for banking context with activity timeline support
 */
export function useAdvancedStreaming(): UseAdvancedStreamingReturn {
  // React state management
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentAgent, setCurrentAgent] = useState<string>('banking_rag_agent');
  const [messageEvents, setMessageEvents] = useState<Map<string, ProcessedEvent[]>>(new Map());

  // Refs to track streaming state
  const accumulatedTextRef = useRef<string>('');
  const currentAgentRef = useRef<string>('');
  const currentMessageIdRef = useRef<string>('');
  const processorRef = useRef<JSONFragmentProcessor | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Add event to timeline for a specific message
  const addEventToTimeline = useCallback((messageId: string, event: ProcessedEvent) => {
    setMessageEvents(prev => {
      const newEvents = new Map(prev);
      const existingEvents = newEvents.get(messageId) || [];
      newEvents.set(messageId, [...existingEvents, event]);
      return newEvents;
    });
  }, []);

  // Convert ProcessedStreamEvent to ProcessedEvent for timeline
  const convertToTimelineEvent = useCallback((streamEvent: ProcessedStreamEvent): ProcessedEvent => {
    return {
      title: getTitleForEvent(streamEvent),
      data: streamEvent.content,
      type: streamEvent.type as any
    };
  }, []);

  // Get appropriate title for different event types
  const getTitleForEvent = useCallback((event: ProcessedStreamEvent): string => {
    switch (event.type) {
      case 'thought':
        if (event.metadata?.banking_context) {
          switch (event.metadata.banking_context) {
            case 'credit_analysis': return '💳 Analizando Créditos';
            case 'card_services': return '🏦 Servicios de Tarjetas';
            case 'account_management': return '📊 Gestión de Cuentas';
            case 'regulatory_compliance': return '📜 Revisión Regulatoria';
            case 'policy_consultation': return '📋 Consulta de Políticas';
            default: return '🤔 Pensando...';
          }
        }
        return '🧠 Procesando Consulta';
      
      case 'function_call':
        return `⚙️ ${event.metadata?.function_name || 'Ejecutando Función'}`;
      
      case 'function_response':
        return `✅ ${event.metadata?.function_name || 'Respuesta de Función'}`;
      
      case 'text':
        return '📝 Generando Respuesta';
      
      default:
        return '📊 Procesando';
    }
  }, []);

  // Start streaming operation
  const startStream = useCallback(async (
    apiPayload: { message: string; userId: string; sessionId: string },
    onMessageUpdate: (message: ChatMessage) => void,
    onEventUpdate: (messageId: string, event: ProcessedEvent) => void
  ): Promise<void> => {
    if (isLoading) {
      throw new Error('Ya hay una consulta en proceso');
    }

    setIsLoading(true);
    accumulatedTextRef.current = '';
    
    // Generate AI message ID for event correlation
    const aiMessageId = uuidv4();
    currentMessageIdRef.current = aiMessageId;

    // Create abort controller for cancellation
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // Initialize JSON fragment processor
    processorRef.current = new JSONFragmentProcessor(
      // onTextUpdate - for actual content
      (text: string) => {
        accumulatedTextRef.current = text;
        
        const message: ChatMessage = {
          id: aiMessageId,
          type: 'assistant',
          content: text,
          timestamp: Date.now(),
          isStreaming: true,
        };
        
        onMessageUpdate(message);
      },

      // onThoughtEvent - for thoughts and analysis
      (event: ProcessedStreamEvent) => {
        const timelineEvent = convertToTimelineEvent(event);
        addEventToTimeline(aiMessageId, timelineEvent);
        onEventUpdate(aiMessageId, timelineEvent);

        console.log(`🧠 [THOUGHT] ${event.content}`);
      },

      // onFunctionEvent - for function calls and responses
      (event: ProcessedStreamEvent) => {
        const timelineEvent = convertToTimelineEvent(event);
        addEventToTimeline(aiMessageId, timelineEvent);
        onEventUpdate(aiMessageId, timelineEvent);

        console.log(`⚙️ [FUNCTION] ${event.content}`);
      }
    );

    try {
      // Determine endpoint based on deployment type
      const deploymentType = getCurrentDeploymentType();
      const endpoint = deploymentType === 'agent-engine' ? '/api/run_sse' : '/api/run_sse';

      // Prepare request data
      const requestData = {
        app_name: 'rag_agent',
        user_id: apiPayload.userId,
        session_id: apiPayload.sessionId,
        new_message: {
          role: 'user' as const,
          parts: [{ text: apiPayload.message }],
        },
        streaming: true,
      };

      console.log(`🚀 [STREAM] Starting banking consultation for user ${apiPayload.userId}`);

      // Start streaming request
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Banking-Context': 'contact_center',
          'X-User-Type': 'contact_center'
        },
        body: JSON.stringify(requestData),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      if (!response.body) {
        throw new Error('No response body available for streaming');
      }

      // Process streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            console.log('✅ [STREAM] Banking consultation completed');
            break;
          }

          if (value) {
            const chunk = decoder.decode(value, { stream: true });
            
            // Process chunk based on deployment type
            if (deploymentType === 'agent-engine') {
              // Use JSONFragmentProcessor for Agent Engine
              processorRef.current?.processChunk(chunk);
            } else {
              // For local backend, process as SSE
              await processSSEChunk(chunk, aiMessageId, onMessageUpdate, onEventUpdate);
            }
          }
        }
      } finally {
        reader.releaseLock();
      }

      // Finalize processor
      processorRef.current?.finalize();

      // Mark message as completed
      const finalMessage: ChatMessage = {
        id: aiMessageId,
        type: 'assistant',
        content: accumulatedTextRef.current,
        timestamp: Date.now(),
        isStreaming: false,
      };
      onMessageUpdate(finalMessage);

    } catch (error) {
      if (abortController.signal.aborted) {
        console.log('🛑 [STREAM] Streaming cancelled by user');
      } else {
        console.error('❌ [STREAM] Streaming error:', error);
        throw error;
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
      processorRef.current?.reset();
    }
  }, [isLoading, addEventToTimeline, convertToTimelineEvent]);

  // Process SSE chunks for local backend
  const processSSEChunk = async (
    chunk: string,
    messageId: string,
    onMessageUpdate: (message: ChatMessage) => void,
    onEventUpdate: (messageId: string, event: ProcessedEvent) => void
  ) => {
    const lines = chunk.split('\n');
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          
          if (data.type === 'content') {
            // Accumulate text content
            accumulatedTextRef.current += data.content || '';
            
            const message: ChatMessage = {
              id: messageId,
              type: 'assistant',
              content: accumulatedTextRef.current,
              timestamp: Date.now(),
              isStreaming: true,
            };
            
            onMessageUpdate(message);
          } else if (data.type === 'thinking' || data.type === 'analysis') {
            // Add thinking event to timeline
            const event: ProcessedEvent = {
              title: '🧠 Analizando Consulta Bancaria',
              data: data.content || 'Procesando...',
              type: 'thinking'
            };
            
            addEventToTimeline(messageId, event);
            onEventUpdate(messageId, event);
          }
        } catch (error) {
          console.warn('⚠️ [SSE] Failed to parse chunk:', line);
        }
      }
    }
  };

  // Cancel current stream
  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    setIsLoading(false);
    processorRef.current?.reset();
    
    console.log('🛑 [STREAM] Banking consultation cancelled');
  }, []);

  // Clear all events
  const clearEvents = useCallback(() => {
    setMessageEvents(new Map());
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cancelStream();
    };
  }, [cancelStream]);

  return {
    // State
    isLoading,
    currentAgent,
    messageEvents,

    // Operations
    startStream,

    // Control
    cancelStream,
    clearEvents,
  };
}