'use client';

import React, { useState, useCallback } from 'react';
import { validateContactCenterUserId } from '@/services/api/SessionService';
import { User, CheckCircle, AlertCircle, Building } from 'lucide-react';

interface UserIdInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidation: (isValid: boolean, userType: string, code?: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Professional User ID input for Contact Center banking system
 * Validates format and provides visual feedback
 */
export function UserIdInput({
  value,
  onChange,
  onValidation,
  disabled = false,
  className = ''
}: UserIdInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    userType: 'contact_center' | 'admin' | 'guest';
    code?: string;
    error?: string;
  } | null>(null);

  // Handle input changes with real-time validation
  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value.toUpperCase(); // Force uppercase
    onChange(newValue);

    // Validate the new value
    const validation = validateContactCenterUserId(newValue);
    setValidationResult(validation);
    onValidation(validation.valid, validation.userType, validation.code);
  }, [onChange, onValidation]);

  // Get validation icon and color
  const getValidationDisplay = () => {
    if (!value.trim()) {
      return {
        icon: <User className="h-4 w-4 text-slate-400" />,
        color: 'text-slate-400',
        bgColor: 'bg-slate-700/50',
        borderColor: 'border-slate-600/50'
      };
    }

    if (!validationResult) {
      return {
        icon: <User className="h-4 w-4 text-slate-400" />,
        color: 'text-slate-400',
        bgColor: 'bg-slate-700/50',
        borderColor: 'border-slate-600/50'
      };
    }

    if (validationResult.valid) {
      return {
        icon: <CheckCircle className="h-4 w-4 text-emerald-400" />,
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-600/10',
        borderColor: 'border-emerald-500/50'
      };
    }

    return {
      icon: <AlertCircle className="h-4 w-4 text-red-400" />,
      color: 'text-red-400',
      bgColor: 'bg-red-600/10',
      borderColor: 'border-red-500/50'
    };
  };

  const validation = getValidationDisplay();

  // Get user type display
  const getUserTypeDisplay = () => {
    if (!validationResult?.valid) return null;

    switch (validationResult.userType) {
      case 'contact_center':
        return (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <Building className="h-3 w-3" />
            Contact Center
          </div>
        );
      case 'admin':
        return (
          <div className="flex items-center gap-2 text-xs text-blue-400">
            <User className="h-3 w-3" />
            Administrador
          </div>
        );
      case 'guest':
        return (
          <div className="flex items-center gap-2 text-xs text-amber-400">
            <User className="h-3 w-3" />
            Invitado
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Label */}
      <label className="block text-sm font-medium text-slate-300 mb-3">
        ID de Usuario - Contact Center
      </label>

      {/* Input Container */}
      <div className="relative">
        <div className={`
          relative flex items-center
          ${validation.bgColor}
          ${isFocused ? validation.borderColor : 'border-slate-600/50'}
          border rounded-xl transition-all duration-200
          ${isFocused ? 'ring-2 ring-blue-500/20' : ''}
        `}>
          {/* Icon */}
          <div className="absolute left-4 flex items-center">
            {validation.icon}
          </div>

          {/* Input */}
          <input
            type="text"
            value={value}
            onChange={handleInputChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            placeholder="CC001, CC123, ADM001..."
            className={`
              w-full py-4 pl-12 pr-4 
              bg-transparent text-slate-200 placeholder-slate-400
              focus:outline-none
              disabled:opacity-50 disabled:cursor-not-allowed
              font-mono text-sm
            `}
            maxLength={10}
          />

          {/* User Type Display */}
          {validationResult?.valid && (
            <div className="absolute right-4">
              {getUserTypeDisplay()}
            </div>
          )}
        </div>

        {/* Validation Message */}
        {value.trim() && validationResult && (
          <div className="mt-2 flex items-start gap-2">
            {validationResult.valid ? (
              <div className="text-sm text-emerald-400">
                ✅ Usuario válido: {validationResult.code}
              </div>
            ) : (
              <div className="text-sm text-red-400">
                ❌ {validationResult.error}
              </div>
            )}
          </div>
        )}

        {/* Help Text */}
        {!value.trim() && (
          <div className="mt-2 text-xs text-slate-500">
            Formato: <span className="font-mono">CC###</span> para Contact Center, <span className="font-mono">ADM###</span> para Administradores
          </div>
        )}
      </div>

      {/* Examples */}
      {!value.trim() && !isFocused && (
        <div className="mt-4 p-4 bg-slate-800/50 border border-slate-700/30 rounded-lg">
          <div className="text-xs font-medium text-slate-400 mb-2">Ejemplos válidos:</div>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
              <span className="font-mono">CC001</span> - Contact Center
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
              <span className="font-mono">CC123</span> - Contact Center
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span className="font-mono">ADM001</span> - Administrador
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
              <span className="font-mono">guest</span> - Invitado
            </div>
          </div>
        </div>
      )}
    </div>
  );
}