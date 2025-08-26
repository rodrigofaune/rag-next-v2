import type { StreamChunk, StreamProcessingCallbacks, ChatMessage } from '@/types';

/**
 * Advanced SSE event data processing
 * Handles various SSE formats and provides proper parsing
 */
export async function processSseEventData(
  jsonData: string,
  aiMessageId: string,
  callbacks: StreamProcessingCallbacks
): Promise<void> {
  try {
    if (!jsonData.trim()) return;

    // Handle special completion signals
    if (jsonData.trim() === '[DONE]' || jsonData.includes('event: done')) {
      callbacks.onComplete();
      return;
    }

    let messageData: any;
    try {
      messageData = JSON.parse(jsonData);
    } catch (parseError) {
      // Treat as plain text if JSON parsing fails
      if (jsonData.trim()) {
        const chunk: StreamChunk = {
          content: jsonData.trim(),
          isFirstChunk: false,
          isComplete: false,
        };
        callbacks.onChunk(chunk);
      }
      return;
    }

    // Extract content from various response formats
    const content = extractContentFromMessage(messageData);
    
    if (content) {
      const chunk: StreamChunk = {
        content,
        isFirstChunk: false,
        isComplete: false,
        metadata: {
          messageId: aiMessageId,
          originalData: messageData,
          timestamp: Date.now(),
        },
      };
      callbacks.onChunk(chunk);
    }

  } catch (error) {
    console.error('Error processing SSE event data:', error);
    callbacks.onError(error as Error);
  }
}

/**
 * Extract content from various message formats
 */
export function extractContentFromMessage(data: any): string {
  if (!data) return '';

  // Handle different response formats based on priority
  
  // Direct string response
  if (typeof data === 'string') {
    return data;
  }

  // Priority format: response property (most common for our backend)
  if (data.response && typeof data.response === 'string') {
    return data.response;
  }

  // Delta format (streaming updates)
  if (data.delta?.content) {
    return data.delta.content;
  }

  // Message format
  if (data.message) {
    if (typeof data.message === 'string') {
      return data.message;
    }
    if (data.message.content) {
      return data.message.content;
    }
  }

  // Content formats
  if (data.content) {
    if (typeof data.content === 'string') {
      return data.content;
    }
    if (data.content.parts && Array.isArray(data.content.parts)) {
      return data.content.parts
        .filter((part: any) => part.text)
        .map((part: any) => part.text)
        .join('');
    }
  }

  // Text property
  if (data.text && typeof data.text === 'string') {
    return data.text;
  }

  // Complex response_messages format
  if (data.response_messages && Array.isArray(data.response_messages)) {
    const firstMessage = data.response_messages[0];
    if (firstMessage?.parts && Array.isArray(firstMessage.parts)) {
      return firstMessage.parts
        .filter((part: any) => part.text)
        .map((part: any) => part.text)
        .join('');
    }
  }

  // Fallback: try common property names
  const textProps = ['data', 'output', 'result', 'answer', 'reply'];
  for (const prop of textProps) {
    if (data[prop] && typeof data[prop] === 'string') {
      return data[prop];
    }
  }

  return '';
}

/**
 * Create a message accumulator for streaming
 */
export class MessageAccumulator {
  private content = '';
  private isFirstChunk = true;
  private messageId: string;
  private startTime: number;

  constructor(messageId: string) {
    this.messageId = messageId;
    this.startTime = Date.now();
  }

  /**
   * Add content chunk to the accumulated message
   */
  addChunk(chunk: StreamChunk): ChatMessage {
    if (chunk.isFirstChunk) {
      this.content = chunk.content;
      this.isFirstChunk = false;
    } else {
      this.content += chunk.content;
    }

    return {
      id: this.messageId,
      type: 'assistant',
      content: this.content,
      timestamp: this.startTime,
      isStreaming: !chunk.isComplete,
      metadata: {
        ...chunk.metadata,
        accumulatedLength: this.content.length,
        chunkCount: this.getChunkCount(),
      },
    };
  }

  /**
   * Complete the message
   */
  complete(): ChatMessage {
    return {
      id: this.messageId,
      type: 'assistant',
      content: this.content,
      timestamp: this.startTime,
      isStreaming: false,
      metadata: {
        totalLength: this.content.length,
        totalTime: Date.now() - this.startTime,
        isComplete: true,
      },
    };
  }

  /**
   * Get the current accumulated content
   */
  getContent(): string {
    return this.content;
  }

  /**
   * Get approximate chunk count (for debugging)
   */
  private getChunkCount(): number {
    // Rough estimate based on content length changes
    return Math.ceil(this.content.length / 50);
  }
}

/**
 * Parse Server-Sent Events stream data
 */
export function parseSseData(line: string): { event?: string; data?: string; id?: string } | null {
  const trimmedLine = line.trim();
  
  if (!trimmedLine || trimmedLine.startsWith(':')) {
    return null; // Empty line or comment
  }

  if (trimmedLine.startsWith('data: ')) {
    return { data: trimmedLine.slice(6) };
  }

  if (trimmedLine.startsWith('event: ')) {
    return { event: trimmedLine.slice(7) };
  }

  if (trimmedLine.startsWith('id: ')) {
    return { id: trimmedLine.slice(4) };
  }

  // Handle lines without explicit prefix (sometimes plain text)
  if (trimmedLine && !trimmedLine.includes(':')) {
    return { data: trimmedLine };
  }

  return null;
}

/**
 * Create streaming callbacks with error handling and retries
 */
export function createRobustStreamingCallbacks(
  onChunk: (chunk: StreamChunk) => void,
  onComplete: () => void,
  onError: (error: Error) => void,
  options: {
    maxRetries?: number;
    retryDelay?: number;
  } = {}
): StreamProcessingCallbacks {
  const { maxRetries = 3, retryDelay = 1000 } = options;
  let retryCount = 0;

  return {
    onStart: () => {
      retryCount = 0;
    },

    onChunk: (chunk: StreamChunk) => {
      try {
        onChunk(chunk);
      } catch (error) {
        console.error('Error processing chunk:', error);
        // Don't fail the entire stream for single chunk errors
      }
    },

    onComplete: () => {
      try {
        onComplete();
      } catch (error) {
        console.error('Error in completion handler:', error);
      }
    },

    onError: (error: Error) => {
      retryCount++;
      
      if (retryCount <= maxRetries && shouldRetryError(error)) {
        console.warn(`Streaming error, retrying (${retryCount}/${maxRetries}):`, error.message);
        setTimeout(() => {
          // Trigger retry logic in the calling code
          onError(new Error(`RETRY:${error.message}`));
        }, retryDelay * retryCount);
      } else {
        onError(error);
      }
    },
  };
}

/**
 * Determine if an error should trigger a retry
 */
function shouldRetryError(error: Error): boolean {
  const retryableErrors = [
    'NetworkError',
    'fetch',
    'timeout',
    'ECONNRESET',
    'ENOTFOUND',
  ];

  return retryableErrors.some(errorType => 
    error.message.toLowerCase().includes(errorType.toLowerCase())
  );
}