import { BaseRequestHandler } from './base';
import { createEndpointConfig } from '@/shared/config/endpoints';
import type { ApiRequestData, StreamProcessingCallbacks, StreamChunk } from '@/types';

/**
 * Handler for Agent Engine deployment
 */
export class AgentEngineHandler extends BaseRequestHandler {
  private config = createEndpointConfig();

  async createSession(
    userId: string,
    sessionId: string,
    initialState: Record<string, any> = {}
  ): Promise<any> {
    try {
      // Agent Engine uses a different session creation pattern
      const url = `${this.config.baseUrl}/sessions`;
      
      const sessionData = {
        user_id: userId,
        session_id: sessionId,
        app_name: 'rag_agent',
        state: initialState,
      };

      const response = await this.makeRequest(url, {
        method: 'POST',
        body: JSON.stringify(sessionData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      this.handleError(error, 'AgentEngine.createSession');
    }
  }

  async sendMessage(
    requestData: ApiRequestData,
    callbacks: StreamProcessingCallbacks
  ): Promise<void> {
    try {
      // Agent Engine uses a different endpoint structure
      const url = `${this.config.baseUrl}/run`;
      
      callbacks.onStart();

      const response = await this.makeRequest(url, {
        method: 'POST',
        body: JSON.stringify({
          ...requestData,
          stream: true, // Agent Engine uses 'stream' instead of 'streaming'
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      await this.processAgentEngineStream(response, callbacks);
    } catch (error) {
      callbacks.onError(error as Error);
      this.handleError(error, 'AgentEngine.sendMessage');
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const url = `${this.config.baseUrl}/health`;
      const response = await this.makeRequest(url, { method: 'GET' }, 5000);
      return response.ok;
    } catch (error) {
      console.error('Agent Engine health check failed:', error);
      return false;
    }
  }

  /**
   * Process streaming response from Agent Engine
   * Agent Engine typically uses Server-Sent Events format
   */
  private async processAgentEngineStream(
    response: Response,
    callbacks: StreamProcessingCallbacks
  ): Promise<void> {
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

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        // Process complete lines
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const processedChunk = this.processAgentEngineLine(line, isFirstChunk);
          if (processedChunk) {
            callbacks.onChunk(processedChunk);
            isFirstChunk = false;
          }

          // Check for completion signal
          if (line.includes('[DONE]') || line.includes('event: done')) {
            callbacks.onComplete();
            return;
          }
        }
      }
    } catch (error) {
      callbacks.onError(error as Error);
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Process individual line from Agent Engine stream
   */
  private processAgentEngineLine(line: string, isFirstChunk: boolean): StreamChunk | null {
    // Handle SSE format
    if (line.startsWith('data: ')) {
      const data = line.slice(6).trim();
      
      if (data === '[DONE]' || !data) {
        return null;
      }

      try {
        const messageData = JSON.parse(data);
        const content = this.parseAgentEngineMessage(messageData);
        
        if (content) {
          return {
            content,
            isFirstChunk,
            isComplete: false,
            metadata: { originalData: messageData },
          };
        }
      } catch (parseError) {
        // Treat as plain text if JSON parsing fails
        if (data.trim()) {
          return {
            content: data,
            isFirstChunk,
            isComplete: false,
          };
        }
      }
    }

    // Handle event lines
    if (line.startsWith('event: ')) {
      const eventType = line.slice(7).trim();
      if (eventType === 'message' || eventType === 'data') {
        // This line defines the event type, actual data comes next
        return null;
      }
    }

    // Handle other content lines
    if (line.trim() && !line.startsWith(':')) {
      return {
        content: line.trim(),
        isFirstChunk,
        isComplete: false,
      };
    }

    return null;
  }

  /**
   * Parse message content from Agent Engine specific format
   */
  private parseAgentEngineMessage(data: any): string {
    // Agent Engine might use different response formats
    if (data?.delta?.content) {
      return data.delta.content;
    }

    if (data?.content) {
      return typeof data.content === 'string' ? data.content : '';
    }

    if (data?.message?.content) {
      return data.message.content;
    }

    if (data?.response) {
      return data.response;
    }

    if (data?.text) {
      return data.text;
    }

    // Fall back to base parser
    return this.parseMessageContent(data);
  }
}