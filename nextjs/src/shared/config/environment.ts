import type { DeploymentType, EnvironmentType } from '@/types';

/**
 * Detect the current environment type
 */
export function detectEnvironment(): EnvironmentType {
  // Check if we're in a development environment
  if (process.env.NODE_ENV === 'development') {
    return 'development';
  }
  
  // Check if this is a Vercel preview deployment
  if (process.env.VERCEL_ENV === 'preview') {
    return 'preview';
  }
  
  // Default to production
  return 'production';
}

/**
 * Detect the current deployment type based on environment variables and context
 */
export function detectDeploymentType(): DeploymentType {
  // Explicit deployment type from environment
  const explicitType = process.env.DEPLOYMENT_TYPE as DeploymentType;
  if (explicitType && ['local', 'agent_engine', 'cloud_run'].includes(explicitType)) {
    return explicitType;
  }

  // Auto-detection based on environment context
  
  // Check for Agent Engine deployment
  if (process.env.AGENT_ENGINE_URL || process.env.GOOGLE_CLOUD_PROJECT) {
    return 'agent_engine';
  }

  // Check for Cloud Run deployment
  if (process.env.CLOUD_RUN_URL || process.env.K_SERVICE) {
    return 'cloud_run';
  }

  // Development environment or local deployment
  if (process.env.NODE_ENV === 'development' || !process.env.VERCEL_URL) {
    return 'local';
  }

  // Default fallback
  return 'local';
}

/**
 * Get the backend URL based on deployment type
 */
export function getBackendUrl(deploymentType: DeploymentType): string {
  switch (deploymentType) {
    case 'agent_engine':
      return process.env.AGENT_ENGINE_URL || process.env.BACKEND_URL || 'http://localhost:8000';
    
    case 'cloud_run':
      return process.env.CLOUD_RUN_URL || process.env.BACKEND_URL || 'http://localhost:8000';
    
    case 'local':
    default:
      return process.env.BACKEND_URL || 'http://localhost:8000';
  }
}

/**
 * Check if we should use Agent Engine for requests
 */
export function shouldUseAgentEngine(): boolean {
  const deploymentType = detectDeploymentType();
  return deploymentType === 'agent_engine' && !!process.env.AGENT_ENGINE_URL;
}

/**
 * Check if we're running in a server environment
 */
export function isServerEnvironment(): boolean {
  return typeof window === 'undefined';
}

/**
 * Get environment-specific configuration
 */
export function getEnvironmentConfig() {
  const environment = detectEnvironment();
  const deploymentType = detectDeploymentType();
  const backendUrl = getBackendUrl(deploymentType);

  return {
    environment,
    deploymentType,
    backendUrl,
    isProduction: environment === 'production',
    isDevelopment: environment === 'development',
    isPreview: environment === 'preview',
    enableLogs: environment === 'development',
    enableDebug: environment === 'development',
    apiTimeout: environment === 'production' ? 30000 : 10000,
    retryAttempts: environment === 'production' ? 3 : 1,
  };
}