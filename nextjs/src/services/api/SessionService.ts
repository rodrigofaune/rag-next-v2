/**
 * Session Service for Banking RAG Chat
 * 
 * Robust session management with support for different deployment types
 * Adapted from reference project for banking context
 */

import { getCurrentDeploymentType } from './handlers';
import { getEnvironmentConfig } from '@/shared/config/environment';

/**
 * Session creation result with success status and session details
 */
export interface SessionCreationResult {
  success: boolean;
  sessionId?: string;
  userId?: string;
  created?: boolean;
  error?: string;
  deploymentType?: string;
  metadata?: {
    timestamp: number;
    environment: string;
    userType: 'contact_center' | 'admin' | 'guest';
  };
}

/**
 * Session data structure
 */
export interface BankingSession {
  id: string;
  userId: string;
  userType: 'contact_center' | 'admin' | 'guest';
  createdAt: number;
  lastActivity: number;
  metadata?: {
    environment: string;
    deploymentType: string;
    userAgent?: string;
    contactCenterCode?: string;
  };
}

/**
 * Abstract base class for session management services
 */
export abstract class SessionService {
  abstract createSession(userId: string, userType?: string): Promise<SessionCreationResult>;
  abstract getSession(sessionId: string): Promise<BankingSession | null>;
  abstract updateSession(sessionId: string, updates: Partial<BankingSession>): Promise<boolean>;
  abstract deleteSession(sessionId: string): Promise<boolean>;
}

/**
 * Local Backend Session Service Implementation
 * For development and local deployment
 */
export class LocalBackendSessionService extends SessionService {
  private readonly baseUrl: string;
  
  constructor() {
    super();
    const envConfig = getEnvironmentConfig();
    this.baseUrl = envConfig.apiBaseUrl || 'http://localhost:8000';
  }

  async createSession(userId: string, userType: string = 'contact_center'): Promise<SessionCreationResult> {
    const appName = 'rag_agent';
    const sessionEndpoint = `${this.baseUrl}/apps/${appName}/users/${userId}/sessions`;

    try {
      console.log(`🔄 [SESSION] Creating session for user ${userId} (${userType})`);

      const sessionPayload = {
        user_type: userType,
        metadata: {
          timestamp: Date.now(),
          environment: 'development',
          contact_center_code: this.extractContactCenterCode(userId),
          user_agent: navigator.userAgent
        }
      };

      const sessionResponse = await fetch(sessionEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Type': userType,
          'X-Banking-Context': 'contact_center'
        },
        body: JSON.stringify(sessionPayload),
      });

      if (!sessionResponse.ok) {
        const errorText = await sessionResponse.text();
        console.error('❌ [SESSION] Local backend session creation failed:', sessionResponse.status, errorText);
        
        return {
          success: false,
          error: `Error al crear sesión local: ${sessionResponse.status} ${errorText}`,
          deploymentType: 'local_backend',
        };
      }

      const sessionData = await sessionResponse.json();
      const sessionId = sessionData.id || sessionData.session_id;

      if (!sessionId) {
        return {
          success: false,
          error: 'El backend local no devolvió un ID de sesión válido',
          deploymentType: 'local_backend',
        };
      }

      console.log(`✅ [SESSION] Local session created successfully: ${sessionId}`);
      
      return {
        success: true,
        sessionId,
        userId,
        created: true,
        deploymentType: 'local_backend',
        metadata: {
          timestamp: Date.now(),
          environment: 'development',
          userType: userType as any
        }
      };

    } catch (sessionError) {
      console.error('❌ [SESSION] Local backend session creation error:', sessionError);
      
      return {
        success: false,
        error: `Error de conexión local: ${sessionError instanceof Error ? sessionError.message : String(sessionError)}`,
        deploymentType: 'local_backend',
      };
    }
  }

  async getSession(sessionId: string): Promise<BankingSession | null> {
    // Implementation for getting session details
    try {
      const response = await fetch(`${this.baseUrl}/sessions/${sessionId}`, {
        headers: {
          'X-Banking-Context': 'contact_center'
        }
      });

      if (!response.ok) {
        return null;
      }

      const sessionData = await response.json();
      return this.formatSessionData(sessionData);
    } catch (error) {
      console.error('❌ [SESSION] Error getting session:', error);
      return null;
    }
  }

  async updateSession(sessionId: string, updates: Partial<BankingSession>): Promise<boolean> {
    // Implementation for updating session
    try {
      const response = await fetch(`${this.baseUrl}/sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Banking-Context': 'contact_center'
        },
        body: JSON.stringify(updates)
      });

      return response.ok;
    } catch (error) {
      console.error('❌ [SESSION] Error updating session:', error);
      return false;
    }
  }

  async deleteSession(sessionId: string): Promise<boolean> {
    // Implementation for deleting session
    try {
      const response = await fetch(`${this.baseUrl}/sessions/${sessionId}`, {
        method: 'DELETE',
        headers: {
          'X-Banking-Context': 'contact_center'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('❌ [SESSION] Error deleting session:', error);
      return false;
    }
  }

  private extractContactCenterCode(userId: string): string | undefined {
    // Extract contact center code from user ID (e.g., CC001, CC002, etc.)
    const match = userId.match(/^(CC\d+)/i);
    return match ? match[1].toUpperCase() : undefined;
  }

  private formatSessionData(rawData: any): BankingSession {
    return {
      id: rawData.id || rawData.session_id,
      userId: rawData.user_id || rawData.userId,
      userType: rawData.user_type || rawData.userType || 'contact_center',
      createdAt: rawData.created_at || rawData.createdAt || Date.now(),
      lastActivity: rawData.last_activity || rawData.lastActivity || Date.now(),
      metadata: {
        environment: rawData.environment || 'development',
        deploymentType: 'local_backend',
        userAgent: rawData.user_agent,
        contactCenterCode: rawData.contact_center_code
      }
    };
  }
}

/**
 * Agent Engine Session Service Implementation
 * For production deployment to Google Agent Engine
 */
export class AgentEngineSessionService extends SessionService {
  private readonly endpointUrl: string;

  constructor(endpointUrl: string) {
    super();
    this.endpointUrl = endpointUrl;
  }

  async createSession(userId: string, userType: string = 'contact_center'): Promise<SessionCreationResult> {
    try {
      console.log(`🔄 [SESSION] Creating Agent Engine session for user ${userId}`);

      const createSessionPayload = {
        class_method: 'create_banking_session',
        input: {
          user_id: userId,
          user_type: userType,
          banking_context: {
            contact_center_code: this.extractContactCenterCode(userId),
            session_type: 'rag_consultation',
            environment: 'production'
          }
        },
      };

      const authHeaders = await this.getAuthHeaders();
      const createSessionResponse = await fetch(this.endpointUrl, {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json',
          'X-Banking-Context': 'contact_center'
        },
        body: JSON.stringify(createSessionPayload),
      });

      if (createSessionResponse.ok) {
        const sessionData = await createSessionResponse.json();
        const actualSessionId = sessionData.output?.id || sessionData.output?.session_id;
        
        if (actualSessionId) {
          console.log(`✅ [SESSION] Agent Engine session created: ${actualSessionId}`);
          
          return {
            success: true,
            sessionId: actualSessionId,
            userId,
            created: true,
            deploymentType: 'agent_engine',
            metadata: {
              timestamp: Date.now(),
              environment: 'production',
              userType: userType as any
            }
          };
        }
      }

      console.warn('⚠️ [SESSION] Agent Engine session creation failed');
      return {
        success: false,
        sessionId: '',
        created: false,
        error: 'Falló la creación de sesión en Agent Engine',
        deploymentType: 'agent_engine',
      };

    } catch (sessionError) {
      console.error('❌ [SESSION] Agent Engine session creation error:', sessionError);
      
      return {
        success: false,
        sessionId: '',
        created: false,
        error: `Error de Agent Engine: ${sessionError instanceof Error ? sessionError.message : String(sessionError)}`,
        deploymentType: 'agent_engine',
      };
    }
  }

  async getSession(sessionId: string): Promise<BankingSession | null> {
    // Agent Engine session retrieval implementation
    try {
      const payload = {
        class_method: 'get_session',
        input: { session_id: sessionId }
      };

      const authHeaders = await this.getAuthHeaders();
      const response = await fetch(this.endpointUrl, {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        return this.formatAgentEngineSession(data.output);
      }

      return null;
    } catch (error) {
      console.error('❌ [SESSION] Error getting Agent Engine session:', error);
      return null;
    }
  }

  async updateSession(sessionId: string, updates: Partial<BankingSession>): Promise<boolean> {
    // Agent Engine session update implementation
    return false; // Not typically supported in Agent Engine
  }

  async deleteSession(sessionId: string): Promise<boolean> {
    // Agent Engine session deletion implementation
    return false; // Not typically supported in Agent Engine
  }

  private async getAuthHeaders(): Promise<Record<string, string>> {
    // This would be implemented based on your Agent Engine auth setup
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add authentication headers if available
    try {
      const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64;
      if (serviceAccountKey) {
        // Implement Google Cloud authentication
        // This is a simplified version - real implementation would use Google Auth library
        headers['Authorization'] = `Bearer ${await this.getAccessToken()}`;
      }
    } catch (error) {
      console.error('❌ [SESSION] Authentication error:', error);
    }

    return headers;
  }

  private async getAccessToken(): Promise<string> {
    // Simplified - real implementation would use Google Auth library
    return 'mock-access-token';
  }

  private extractContactCenterCode(userId: string): string | undefined {
    const match = userId.match(/^(CC\d+)/i);
    return match ? match[1].toUpperCase() : undefined;
  }

  private formatAgentEngineSession(rawData: any): BankingSession {
    return {
      id: rawData.id || rawData.session_id,
      userId: rawData.user_id || rawData.userId,
      userType: rawData.user_type || 'contact_center',
      createdAt: rawData.created_at || Date.now(),
      lastActivity: rawData.last_activity || Date.now(),
      metadata: {
        environment: 'production',
        deploymentType: 'agent_engine',
        contactCenterCode: rawData.contact_center_code
      }
    };
  }
}

/**
 * Factory function to get the appropriate session service based on deployment configuration
 */
export function getSessionService(): SessionService {
  const deploymentType = getCurrentDeploymentType();
  const envConfig = getEnvironmentConfig();

  console.log(`🏗️ [SESSION] Creating session service for deployment: ${deploymentType}`);

  switch (deploymentType) {
    case 'agent-engine':
      const agentEngineUrl = envConfig.agentEngineUrl;
      if (!agentEngineUrl) {
        console.error('❌ [SESSION] Agent Engine URL not configured, falling back to local');
        return new LocalBackendSessionService();
      }
      return new AgentEngineSessionService(agentEngineUrl);

    case 'local':
    case 'development':
    default:
      return new LocalBackendSessionService();
  }
}

/**
 * Convenience function to create a session using the appropriate service
 */
export async function createSessionWithService(
  userId: string,
  userType: string = 'contact_center'
): Promise<SessionCreationResult> {
  const service = getSessionService();
  const result = await service.createSession(userId, userType);
  
  // Log session creation for banking audit trail
  console.log(`📋 [BANKING AUDIT] Session creation attempt:`, {
    userId,
    userType,
    success: result.success,
    deploymentType: result.deploymentType,
    timestamp: new Date().toISOString()
  });

  return result;
}

/**
 * Validate Contact Center user ID format
 */
export function validateContactCenterUserId(userId: string): {
  valid: boolean;
  userType: 'contact_center' | 'admin' | 'guest';
  code?: string;
  error?: string;
} {
  // Contact Center IDs should follow pattern: CC### (e.g., CC001, CC123)
  const ccMatch = userId.match(/^CC\d{3,}$/i);
  if (ccMatch) {
    return {
      valid: true,
      userType: 'contact_center',
      code: userId.toUpperCase()
    };
  }

  // Admin IDs should follow pattern: ADM### (e.g., ADM001)
  const adminMatch = userId.match(/^ADM\d{3,}$/i);
  if (adminMatch) {
    return {
      valid: true,
      userType: 'admin',
      code: userId.toUpperCase()
    };
  }

  // Guest IDs for testing
  if (userId.toLowerCase().startsWith('guest')) {
    return {
      valid: true,
      userType: 'guest',
      code: userId.toLowerCase()
    };
  }

  return {
    valid: false,
    userType: 'guest',
    error: 'ID debe seguir formato CC### para Contact Center o ADM### para administradores'
  };
}