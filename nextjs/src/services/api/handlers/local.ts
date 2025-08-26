import { BaseRequestHandler } from './base';
import { createEndpointConfig, getEndpointUrl } from '@/shared/config/endpoints';
import type { ApiRequestData, StreamProcessingCallbacks, StreamChunk } from '@/types';

/**
 * Handler for local backend deployment
 */
export class LocalBackendHandler extends BaseRequestHandler {
  private config = createEndpointConfig();

  async createSession(
    userId: string,
    sessionId: string,
    initialState: Record<string, any> = {}
  ): Promise<any> {
    try {
      const url = getEndpointUrl(
        this.config.endpoints.createSession(userId, sessionId),
        this.config
      );

      const response = await this.makeRequest(url, {
        method: 'POST',
        body: JSON.stringify({ state: initialState }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      this.handleError(error, 'LocalBackend.createSession');
    }
  }

  async sendMessage(
    requestData: ApiRequestData,
    callbacks: StreamProcessingCallbacks
  ): Promise<void> {
    try {
      const url = getEndpointUrl(
        this.config.endpoints.sendMessage(requestData.user_id, requestData.session_id),
        this.config
      );

      callbacks.onStart();

      const response = await this.makeRequest(url, {
        method: 'POST',
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      await this.processStreamResponse(response, callbacks);
    } catch (error) {
      callbacks.onError(error as Error);
      this.handleError(error, 'LocalBackend.sendMessage');
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const url = getEndpointUrl(this.config.endpoints.health, this.config);
      const response = await this.makeRequest(url, { method: 'GET' }, 5000);
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  /**
   * Process streaming response from local backend
   */
  private async processStreamResponse(
    response: Response,
    callbacks: StreamProcessingCallbacks
  ): Promise<void> {
    const contentType = response.headers.get('content-type') || '';
    const isSSE = contentType.includes('text/event-stream') || contentType.includes('text/plain');

    // Handle JSON response (non-streaming)
    if (!isSSE && contentType.includes('application/json')) {
      try {
        const jsonData = await response.json();
        const content = this.parseMessageContent(jsonData);
        
        if (content) {
          const chunk: StreamChunk = {
            content,
            isFirstChunk: true,
            isComplete: true,
            metadata: { originalData: jsonData },
          };
          callbacks.onChunk(chunk);
        }
        
        callbacks.onComplete();
        return;
      } catch (error) {
        callbacks.onError(error as Error);
        return;
      }
    }

    // Handle streaming response (SSE)
    if (!response.body) {
      callbacks.onError(new Error('No response body available for streaming'));
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let isFirstChunk = true;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          callbacks.onComplete();
          break;
        }

        // Decode chunk and add to buffer
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        // Process complete SSE messages
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6); // Remove 'data: ' prefix

            if (data.trim() === '[DONE]') {
              callbacks.onComplete();
              return;
            }

            try {
              const messageData = JSON.parse(data);
              const content = this.parseMessageContent(messageData);
              
              if (content) {
                const streamChunk: StreamChunk = {
                  content,
                  isFirstChunk,
                  isComplete: false,
                  metadata: { originalData: messageData },
                };
                callbacks.onChunk(streamChunk);
                isFirstChunk = false;
              }
            } catch (parseError) {
              // Try to treat as plain text
              if (data.trim()) {
                const streamChunk: StreamChunk = {
                  content: data.trim(),
                  isFirstChunk,
                  isComplete: false,
                };
                callbacks.onChunk(streamChunk);
                isFirstChunk = false;
              }
            }
          } else if (line.trim() && !line.startsWith('event:') && !line.startsWith('id:')) {
            // Handle non-SSE lines with content
            const streamChunk: StreamChunk = {
              content: line.trim(),
              isFirstChunk,
              isComplete: false,
            };
            callbacks.onChunk(streamChunk);
            isFirstChunk = false;
          }
        }
      }
    } catch (error) {
      callbacks.onError(error as Error);
    } finally {
      reader.releaseLock();
    }
  }
}