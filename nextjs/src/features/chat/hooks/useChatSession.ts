'use client';

import { useState, useCallback, useEffect } from 'react';
import { createRequestHandler } from '@/services/api/handlers';
import type { ChatSession } from '@/types';

interface UseChatSessionReturn {
  session: ChatSession | null;
  createSession: () => Promise<ChatSession>;
  clearSession: () => void;
  isCreating: boolean;
  error: string | null;
}

/**
 * Hook for managing chat session state
 */
export function useChatSession(): UseChatSessionReturn {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createSession = useCallback(async (): Promise<ChatSession> => {
    if (session) {
      return session; // Return existing session
    }

    setIsCreating(true);
    setError(null);

    try {
      const handler = createRequestHandler();
      const userId = generateUserId();
      const sessionId = generateSessionId();

      // Create session with the backend
      const sessionData = await handler.createSession(userId, sessionId, {});

      const newSession: ChatSession = {
        id: sessionId,
        userId,
        appName: 'rag_agent',
        state: sessionData.state || {},
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      // Store session in localStorage for persistence
      localStorage.setItem('chat-session', JSON.stringify(newSession));
      
      setSession(newSession);
      return newSession;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create session';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsCreating(false);
    }
  }, [session]);

  const clearSession = useCallback(() => {
    setSession(null);
    setError(null);
    localStorage.removeItem('chat-session');
    localStorage.removeItem('chat-messages');
  }, []);

  // Try to restore session from localStorage on initialization
  const restoreSession = useCallback(() => {
    try {
      const storedSession = localStorage.getItem('chat-session');
      if (storedSession) {
        const parsedSession = JSON.parse(storedSession) as ChatSession;
        
        // Check if session is still valid (not older than 24 hours)
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours
        if (Date.now() - parsedSession.createdAt < maxAge) {
          setSession(parsedSession);
          return parsedSession;
        } else {
          // Session expired, clear it
          localStorage.removeItem('chat-session');
        }
      }
    } catch (error) {
      console.error('Failed to restore session from localStorage:', error);
      localStorage.removeItem('chat-session');
    }
    return null;
  }, []);

  // Initialize session restoration
  useEffect(() => {
    if (!session) {
      restoreSession();
    }
  }, [session, restoreSession]);

  return {
    session,
    createSession,
    clearSession,
    isCreating,
    error,
  };
}

/**
 * Generate a unique user ID
 */
function generateUserId(): string {
  // Try to get existing user ID from localStorage
  let userId = localStorage.getItem('chat-user-id');
  
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem('chat-user-id', userId);
  }
  
  return userId;
}

/**
 * Generate a unique session ID
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}