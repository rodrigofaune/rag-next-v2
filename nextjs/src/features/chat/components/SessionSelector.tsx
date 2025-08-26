'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { ChevronDown, ChevronUp, Clock, User, Trash2, Plus } from 'lucide-react';
import { BankingSession } from '@/services/api/SessionService';

interface SessionSelectorProps {
  currentSession: BankingSession | null;
  sessions: BankingSession[];
  onSessionSelect: (session: BankingSession) => void;
  onNewSession: () => void;
  onDeleteSession: (sessionId: string) => void;
  disabled?: boolean;
  loading?: boolean;
}

/**
 * Professional session selector for banking context
 * Allows switching between active sessions and creating new ones
 */
export function SessionSelector({
  currentSession,
  sessions,
  onSessionSelect,
  onNewSession,
  onDeleteSession,
  disabled = false,
  loading = false
}: SessionSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredSession, setHoveredSession] = useState<string | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.session-selector')) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen]);

  // Format time display
  const formatTime = useCallback((timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins}m`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;
    
    return date.toLocaleDateString('es-ES', { 
      month: 'short', 
      day: 'numeric'
    });
  }, []);

  // Get user type display
  const getUserTypeDisplay = useCallback((userType: string) => {
    switch (userType) {
      case 'contact_center':
        return { label: 'CC', color: 'bg-emerald-500/20 text-emerald-400' };
      case 'admin':
        return { label: 'ADM', color: 'bg-blue-500/20 text-blue-400' };
      case 'guest':
        return { label: 'GUEST', color: 'bg-amber-500/20 text-amber-400' };
      default:
        return { label: 'USER', color: 'bg-slate-500/20 text-slate-400' };
    }
  }, []);

  const handleSessionClick = useCallback((session: BankingSession) => {
    onSessionSelect(session);
    setIsOpen(false);
  }, [onSessionSelect]);

  const handleNewSession = useCallback(() => {
    onNewSession();
    setIsOpen(false);
  }, [onNewSession]);

  const handleDeleteSession = useCallback((sessionId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (window.confirm('¿Estás seguro de que quieres eliminar esta sesión?')) {
      onDeleteSession(sessionId);
    }
  }, [onDeleteSession]);

  return (
    <div className="session-selector relative w-full max-w-sm">
      {/* Current Session Display / Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled || loading}
        className={`
          w-full flex items-center justify-between gap-3 p-4 
          bg-gradient-to-r from-slate-800 to-slate-900 
          border border-slate-700/50 rounded-xl 
          hover:border-slate-600/70 transition-all duration-200
          disabled:opacity-50 disabled:cursor-not-allowed
          ${isOpen ? 'ring-2 ring-blue-500/20 border-blue-500/50' : ''}
        `}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {currentSession ? (
            <>
              {/* User Type Badge */}
              <div className={`px-2 py-1 rounded text-xs font-medium ${getUserTypeDisplay(currentSession.userType).color}`}>
                {getUserTypeDisplay(currentSession.userType).label}
              </div>
              
              {/* Session Info */}
              <div className="flex-1 min-w-0 text-left">
                <div className="text-sm font-medium text-slate-200 truncate">
                  {currentSession.userId}
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  {formatTime(currentSession.lastActivity)}
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 text-slate-400">
              <User className="h-4 w-4" />
              <span className="text-sm">Seleccionar sesión</span>
            </div>
          )}
        </div>

        {/* Dropdown Arrow */}
        <div className="flex items-center gap-2">
          {loading && (
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          )}
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 animate-banking-slide-up">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 rounded-xl shadow-2xl backdrop-blur-sm">
            {/* New Session Button */}
            <button
              onClick={handleNewSession}
              className="w-full flex items-center gap-3 p-4 hover:bg-slate-700/50 transition-colors border-b border-slate-700/30"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center">
                <Plus className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-emerald-400">
                  Nueva Sesión
                </div>
                <div className="text-xs text-slate-500">
                  Crear una consulta nueva
                </div>
              </div>
            </button>

            {/* Session List */}
            <div className="max-h-64 overflow-y-auto scrollbar-banking">
              {sessions.length === 0 ? (
                <div className="p-4 text-center text-slate-500 text-sm">
                  No hay sesiones disponibles
                </div>
              ) : (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className="relative group"
                    onMouseEnter={() => setHoveredSession(session.id)}
                    onMouseLeave={() => setHoveredSession(null)}
                  >
                    <button
                      onClick={() => handleSessionClick(session)}
                      className={`
                        w-full flex items-center gap-3 p-4 text-left 
                        hover:bg-slate-700/50 transition-colors
                        ${currentSession?.id === session.id ? 'bg-blue-600/20 border-l-4 border-blue-500' : ''}
                      `}
                    >
                      {/* User Type Badge */}
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getUserTypeDisplay(session.userType).color}`}>
                        {getUserTypeDisplay(session.userType).label}
                      </div>

                      {/* Session Info */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-200 truncate">
                          {session.userId}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-2">
                          <Clock className="h-3 w-3" />
                          {formatTime(session.lastActivity)}
                          {session.metadata?.contactCenterCode && (
                            <>
                              <span className="text-slate-600">•</span>
                              <span>{session.metadata.contactCenterCode}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Delete Button */}
                      {hoveredSession === session.id && session.id !== currentSession?.id && (
                        <button
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          className="p-2 hover:bg-red-600/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
                          title="Eliminar sesión"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-slate-700/30 text-xs text-slate-500 text-center">
              {sessions.length} sesión{sessions.length !== 1 ? 'es' : ''} disponible{sessions.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}