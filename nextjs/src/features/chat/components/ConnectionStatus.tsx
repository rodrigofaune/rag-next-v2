import React from 'react';
import { Wifi, WifiOff, RefreshCw, AlertCircle } from 'lucide-react';
import type { ConnectionState } from '@/types';

interface ConnectionStatusProps {
  state: ConnectionState;
  onStateChange?: (state: ConnectionState) => void;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ 
  state, 
  onStateChange 
}) => {
  const getStatusIcon = () => {
    switch (state) {
      case 'connected':
        return <Wifi className="w-4 h-4" />;
      case 'connecting':
        return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'disconnected':
        return <WifiOff className="w-4 h-4" />;
      case 'error':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <WifiOff className="w-4 h-4" />;
    }
  };

  const getStatusText = () => {
    switch (state) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'disconnected':
        return 'Disconnected';
      case 'error':
        return 'Connection Error';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = () => {
    switch (state) {
      case 'connected':
        return 'text-accent-green';
      case 'connecting':
        return 'text-accent-yellow';
      case 'disconnected':
        return 'text-text-secondary';
      case 'error':
        return 'text-accent-red';
      default:
        return 'text-text-secondary';
    }
  };

  return (
    <div className={`connection-status connection-status--${state}`}>
      <div className="flex items-center space-x-2">
        <div className={`${getStatusColor()}`}>
          {getStatusIcon()}
        </div>
        <span className={`text-sm ${getStatusColor()}`}>
          {getStatusText()}
        </span>
        <div className={`status-dot ${getStatusColor().replace('text-', 'bg-')}`} />
      </div>
    </div>
  );
};