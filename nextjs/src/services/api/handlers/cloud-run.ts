import { BaseRequestHandler } from './base';
import { createEndpointConfig, getEndpointUrl } from '@/shared/config/endpoints';
import type { ApiRequestData, StreamProcessingCallbacks } from '@/types';

/**
 * Handler for Cloud Run deployment
 * Similar to local backend but with Cloud Run specific considerations
 */
export class CloudRunHandler extends BaseRequestHandler {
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
        headers: {
          'Content-Type': 'application/json',
          // Cloud Run may require additional headers
          ...this.getCloudRunHeaders(),
        },
      }, 60000); // Longer timeout for Cloud Run cold starts

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      this.handleError(error, 'CloudRun.createSession');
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
        headers: {
          'Content-Type': 'application/json',
          ...this.getCloudRunHeaders(),
        },
      }, 120000); // Extended timeout for Cloud Run processing

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // Cloud Run typically uses the same streaming protocol as local
      await this.processCloudRunStream(response, callbacks);
    } catch (error) {
      callbacks.onError(error as Error);
      this.handleError(error, 'CloudRun.sendMessage');
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const url = getEndpointUrl(this.config.endpoints.health, this.config);
      const response = await this.makeRequest(url, {
        method: 'GET',
        headers: this.getCloudRunHeaders(),
      }, 10000);
      return response.ok;
    } catch (error) {
      console.error('Cloud Run health check failed:', error);
      return false;
    }
  }

  /**
   * Get Cloud Run specific headers
   */
  private getCloudRunHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};

    // Add authentication headers if available
    if (process.env.CLOUD_RUN_API_KEY) {
      headers['Authorization'] = `Bearer ${process.env.CLOUD_RUN_API_KEY}`;
    }

    // Add trace context for better debugging
    if (process.env.CLOUD_TRACE_CONTEXT) {
      headers['X-Cloud-Trace-Context'] = process.env.CLOUD_TRACE_CONTEXT;
    }

    return headers;
  }

  /**
   * Process streaming response from Cloud Run
   * Similar to local backend but with additional error handling for Cloud Run specifics
   */
  private async processCloudRunStream(
    response: Response,
    callbacks: StreamProcessingCallbacks
  ): Promise<void> {
    const contentType = response.headers.get('content-type') || '';
    
    // Handle non-streaming JSON response
    if (contentType.includes('application/json')) {
      try {
        const jsonData = await response.json();
        const content = this.parseMessageContent(jsonData);
        
        if (content) {
          callbacks.onChunk({
            content,
            isFirstChunk: true,
            isComplete: true,
            metadata: { originalData: jsonData },
          });
        }
        
        callbacks.onComplete();
        return;
      } catch (error) {
        callbacks.onError(error as Error);
        return;
      }
    }

    // Handle streaming response
    if (!response.body) {
      callbacks.onError(new Error('No response body available for streaming'));
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let isFirstChunk = true;
    let lastActivity = Date.now();

    try {
      while (true) {
        // Set up a timeout for Cloud Run streams that might hang
        const timeoutPromise = new Promise<{ done: true; value: undefined }>((_, reject) => {
          setTimeout(() => {
            reject(new Error('Stream timeout - no data received'));
          }, 30000);
        });

        const readPromise = reader.read();
        const result = await Promise.race([readPromise, timeoutPromise]);

        if (result.done) {
          callbacks.onComplete();
          break;
        }

        lastActivity = Date.now();
        const chunk = decoder.decode(result.value, { stream: true });
        buffer += chunk;

        // Process complete lines
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim();
            
            if (data === '[DONE]') {
              callbacks.onComplete();
              return;
            }

            const content = this.parseCloudRunData(data);
            if (content) {
              callbacks.onChunk({
                content,
                isFirstChunk,
                isComplete: false,
              });
              isFirstChunk = false;
            }
          } else if (line.trim() && !line.startsWith('event:') && !line.startsWith('id:')) {
            // Handle non-SSE content
            callbacks.onChunk({
              content: line.trim(),
              isFirstChunk,
              isComplete: false,
            });
            isFirstChunk = false;
          }
        }
      }
    } catch (error) {
      // Enhanced error handling for Cloud Run specific issues
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('timeout')) {
        callbacks.onError(new Error('Cloud Run stream timeout - the service may be cold starting'));
      } else if (errorMessage.includes('NetworkError')) {
        callbacks.onError(new Error('Network error - Cloud Run service may be unreachable'));
      } else {
        callbacks.onError(error instanceof Error ? error : new Error(String(error)));
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Parse data from Cloud Run stream
   */
  private parseCloudRunData(data: string): string {
    if (!data.trim()) return '';

    try {
      const messageData = JSON.parse(data);
      return this.parseMessageContent(messageData);
    } catch (parseError) {
      // Treat as plain text if JSON parsing fails
      return data.trim();
    }
  }
}