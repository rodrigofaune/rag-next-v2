import type { ApiRequestData, ApiResponse, StreamProcessingCallbacks } from '@/types';

/**
 * Base handler interface for different deployment strategies
 */
export abstract class BaseRequestHandler {
  abstract createSession(
    userId: string,
    sessionId: string,
    initialState?: Record<string, any>
  ): Promise<any>;

  abstract sendMessage(
    requestData: ApiRequestData,
    callbacks: StreamProcessingCallbacks
  ): Promise<void>;

  abstract checkHealth(): Promise<boolean>;

  /**
   * Common error handling for all handlers
   */
  protected handleError(error: any, context: string): never {
    console.error(`[${context}] Error:`, error);
    
    if (error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    
    if (error.message?.includes('fetch')) {
      throw new Error('Network error - please check your connection');
    }
    
    if (error.message?.includes('HTTP')) {
      throw new Error(`API error: ${error.message}`);
    }
    
    throw new Error(error.message || 'An unexpected error occurred');
  }

  /**
   * Create a fetch request with timeout
   */
  protected async makeRequest(
    url: string, 
    options: RequestInit = {},
    timeout: number = 30000
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Parse different API response formats
   */
  protected parseMessageContent(data: any): string {
    // Handle different response formats
    if (typeof data === 'string') {
      return data;
    }

    if (data?.response) {
      return data.response;
    }

    if (data?.message) {
      return data.message;
    }

    if (data?.text) {
      return data.text;
    }

    if (typeof data?.content === 'string') {
      return data.content;
    }

    if (data?.response_messages?.length > 0) {
      const firstMessage = data.response_messages[0];
      if (firstMessage.parts?.length > 0) {
        return firstMessage.parts
          .filter((part: any) => part.text)
          .map((part: any) => part.text)
          .join('');
      }
    }

    if (data?.content?.parts?.length > 0) {
      return data.content.parts
        .filter((part: any) => part.text)
        .map((part: any) => part.text)
        .join('');
    }

    // Try common property names
    const textProps = ['data', 'output', 'result', 'answer', 'reply'];
    for (const prop of textProps) {
      if (data?.[prop] && typeof data[prop] === 'string') {
        return data[prop];
      }
    }

    return '';
  }
}