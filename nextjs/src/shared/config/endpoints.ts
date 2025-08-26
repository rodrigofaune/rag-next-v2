import type { EndpointConfig } from '@/types';
import { detectDeploymentType, detectEnvironment, getBackendUrl } from './environment';

/**
 * Create endpoint configuration based on current deployment
 */
export function createEndpointConfig(): EndpointConfig {
  const environment = detectEnvironment();
  const deploymentType = detectDeploymentType();
  const baseUrl = getBackendUrl(deploymentType);

  return {
    baseUrl,
    deploymentType,
    environment,
    endpoints: {
      createSession: (userId: string, sessionId: string) => 
        `/apps/rag_agent/users/${userId}/sessions/${sessionId}`,
      sendMessage: (userId: string, sessionId: string) => 
        `/apps/rag_agent/users/${userId}/sessions/${sessionId}`,
      health: '/health',
    },
  };
}

/**
 * Get the full URL for an endpoint
 */
export function getEndpointUrl(endpoint: string, config?: EndpointConfig): string {
  const endpointConfig = config || createEndpointConfig();
  const baseUrl = endpointConfig.baseUrl.replace(/\/$/, ''); // Remove trailing slash
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  
  return `${baseUrl}${path}`;
}

/**
 * Default API configuration
 */
export const DEFAULT_API_CONFIG = {
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
  headers: {
    'Content-Type': 'application/json',
  },
} as const;

/**
 * Environment-specific API configuration
 */
export function getApiConfig() {
  const environment = detectEnvironment();
  
  return {
    ...DEFAULT_API_CONFIG,
    timeout: environment === 'development' ? 10000 : 30000,
    retryAttempts: environment === 'development' ? 1 : 3,
    enableLogs: environment === 'development',
  };
}