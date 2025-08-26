// Core application types
export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  metadata?: Record<string, any>;
}

export interface ChatSession {
  id: string;
  userId: string;
  appName: string;
  state: Record<string, any>;
  createdAt: number;
  updatedAt: number;
}

export interface ApiRequestData {
  app_name: string;
  user_id: string;
  session_id: string;
  new_message: {
    role: 'user' | 'assistant' | 'system';
    parts: Array<{ text: string }>;
  };
  streaming: boolean;
}

export interface ApiResponse {
  response?: string;
  response_messages?: Array<{
    role: string;
    parts: Array<{ text: string }>;
  }>;
  message?: string;
  content?: string | { parts: Array<{ text: string }> };
  text?: string;
  data?: any;
}

// Environment and deployment types
export type DeploymentType = 'local' | 'agent_engine' | 'cloud_run';

export type EnvironmentType = 'development' | 'production' | 'preview';

export interface EndpointConfig {
  baseUrl: string;
  endpoints: {
    createSession: (userId: string, sessionId: string) => string;
    sendMessage: (userId: string, sessionId: string) => string;
    health: string;
  };
  deploymentType: DeploymentType;
  environment: EnvironmentType;
}

// UI State types
export type UIState = 'idle' | 'loading' | 'typing' | 'error';

export type ConnectionState = 'connected' | 'connecting' | 'disconnected' | 'error';

export interface AppState {
  ui: UIState;
  connection: ConnectionState;
  session: ChatSession | null;
  messages: ChatMessage[];
  isProcessing: boolean;
}

// Event types
export type EventType =
  | 'session-created'
  | 'session-error'
  | 'message-sent'
  | 'message-received'
  | 'message-error'
  | 'typing-start'
  | 'typing-stop'
  | 'connection-change'
  | 'connection-error'
  | 'clear-chat';

export interface EventDetail<T = any> {
  type: EventType;
  data: T;
  timestamp: number;
}

// Configuration types
export interface AppConfig {
  api: {
    baseUrl: string;
    timeout: number;
    retryAttempts: number;
    retryDelay: number;
  };
  ui: {
    enableLogs: boolean;
    maxMessageHistory: number;
    typingIndicatorDelay: number;
  };
  deployment: {
    type: DeploymentType;
    environment: EnvironmentType;
  };
}

// Streaming types
export interface StreamChunk {
  content: string;
  isFirstChunk: boolean;
  isComplete: boolean;
  metadata?: Record<string, any>;
}

export interface StreamProcessingCallbacks {
  onStart: () => void;
  onChunk: (chunk: StreamChunk) => void;
  onComplete: () => void;
  onError: (error: Error) => void;
}

// Error types
export type ErrorType = 'network' | 'api' | 'session' | 'unknown';

export interface AppError {
  type: ErrorType;
  message: string;
  code?: string;
  details?: Record<string, any>;
  timestamp: number;
}