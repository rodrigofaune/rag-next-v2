import { BaseRequestHandler } from './base';
import { LocalBackendHandler } from './local';
import { AgentEngineHandler } from './agent-engine';
import { CloudRunHandler } from './cloud-run';
import { detectDeploymentType, shouldUseAgentEngine } from '@/shared/config/environment';
import type { DeploymentType } from '@/types';

/**
 * Factory function to create the appropriate request handler based on deployment type
 */
export function createRequestHandler(): BaseRequestHandler {
  const deploymentType = detectDeploymentType();

  switch (deploymentType) {
    case 'agent_engine':
      if (shouldUseAgentEngine()) {
        return new AgentEngineHandler();
      }
      // Fallback to local if Agent Engine is not properly configured
      return new LocalBackendHandler();

    case 'cloud_run':
      return new CloudRunHandler();

    case 'local':
    default:
      return new LocalBackendHandler();
  }
}

/**
 * Create a specific handler for a given deployment type
 */
export function createHandlerForDeployment(deploymentType: DeploymentType): BaseRequestHandler {
  switch (deploymentType) {
    case 'agent_engine':
      return new AgentEngineHandler();
    case 'cloud_run':
      return new CloudRunHandler();
    case 'local':
    default:
      return new LocalBackendHandler();
  }
}

/**
 * Get the current deployment type
 */
export function getCurrentDeploymentType(): DeploymentType {
  return detectDeploymentType();
}

// Export all handler types
export { BaseRequestHandler } from './base';
export { LocalBackendHandler } from './local';
export { AgentEngineHandler } from './agent-engine';
export { CloudRunHandler } from './cloud-run';