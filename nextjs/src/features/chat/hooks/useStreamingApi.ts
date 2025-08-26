'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { createRequestHandler } from '@/services/api/handlers';
import { createRobustStreamingCallbacks } from '@/services/api/streaming';
import type { ApiRequestData, StreamProcessingCallbacks } from '@/types';

interface UseStreamingApiReturn {
  sendMessage: (
    requestData: ApiRequestData, 
    callbacks: StreamProcessingCallbacks
  ) => Promise<void>;
  isProcessing: boolean;
  cancel: () => void;
  error: Error | null;
  retryCount: number;
}

/**
 * Hook for streaming API communication
 */
export function useStreamingApi(): UseStreamingApiReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  
  // Keep track of current request handler for cancellation
  const currentHandlerRef = useRef<AbortController | null>(null);
  const requestHandlerRef = useRef(createRequestHandler());

  const sendMessage = useCallback(async (
    requestData: ApiRequestData,
    callbacks: StreamProcessingCallbacks
  ): Promise<void> => {
    if (isProcessing) {
      throw new Error('Another message is currently being processed');
    }

    setIsProcessing(true);
    setError(null);
    setRetryCount(0);

    // Create an abort controller for this request
    const abortController = new AbortController();
    currentHandlerRef.current = abortController;

    try {
      // Create robust callbacks with retry logic
      const robustCallbacks = createRobustStreamingCallbacks(
        callbacks.onChunk,
        () => {
          callbacks.onComplete();
          setIsProcessing(false);
          currentHandlerRef.current = null;
        },
        (error: Error) => {
          // Handle retry logic
          if (error.message.startsWith('RETRY:')) {
            const originalError = new Error(error.message.substring(6));
            setRetryCount(prev => prev + 1);
            setError(originalError);
            
            // Don't stop processing on retry
            return;
          }

          // Final error
          callbacks.onError(error);
          setError(error);
          setIsProcessing(false);
          currentHandlerRef.current = null;
        },
        {
          maxRetries: 3,
          retryDelay: 1000,
        }
      );

      // Call the start callback
      callbacks.onStart();
      robustCallbacks.onStart();

      // Send the message using the appropriate handler
      await requestHandlerRef.current.sendMessage(requestData, robustCallbacks);

    } catch (error) {
      const apiError = error instanceof Error ? error : new Error('Unknown error occurred');
      setError(apiError);
      setIsProcessing(false);
      currentHandlerRef.current = null;
      callbacks.onError(apiError);
      throw apiError;
    }
  }, [isProcessing]);

  const cancel = useCallback(() => {
    if (currentHandlerRef.current) {
      currentHandlerRef.current.abort();
      currentHandlerRef.current = null;
    }
    setIsProcessing(false);
    setError(null);
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      cancel();
    };
  }, [cancel]);

  return {
    sendMessage,
    isProcessing,
    cancel,
    error,
    retryCount,
  };
}