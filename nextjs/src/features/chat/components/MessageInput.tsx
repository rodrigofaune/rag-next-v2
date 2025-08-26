'use client';

import React, { useState, useCallback, KeyboardEvent, forwardRef } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface MessageInputProps {
  onSubmit: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
}

export const MessageInput = forwardRef<HTMLTextAreaElement, MessageInputProps>(
  ({ onSubmit, disabled = false, placeholder = 'Type your message...', maxLength = 2000 }, ref) => {
    const [message, setMessage] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);

    const handleSubmit = useCallback(() => {
      const trimmedMessage = message.trim();
      if (trimmedMessage && !disabled) {
        onSubmit(trimmedMessage);
        setMessage('');
        setIsExpanded(false);
      }
    }, [message, onSubmit, disabled]);

    const handleKeyPress = useCallback((event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSubmit();
      }
    }, [handleSubmit]);

    const handleInputChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = event.target.value;
      if (value.length <= maxLength) {
        setMessage(value);
      }
    }, [maxLength]);

    const handleFocus = useCallback(() => {
      setIsExpanded(true);
    }, []);

    const handleBlur = useCallback(() => {
      if (!message.trim()) {
        setIsExpanded(false);
      }
    }, [message]);

    const isSubmitDisabled = !message.trim() || disabled;
    const characterCount = message.length;
    const isNearLimit = characterCount > maxLength * 0.8;

    return (
      <div className="space-y-2">
        {/* Character counter (when near limit) */}
        {isNearLimit && (
          <div className="text-xs text-text-secondary text-right">
            {characterCount}/{maxLength}
          </div>
        )}

        <div className="flex items-end gap-3">
          {/* Message input */}
          <div className="flex-1 relative">
            <textarea
              ref={ref}
              value={message}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder={placeholder}
              disabled={disabled}
              className={`chat-input transition-all duration-200 ${
                isExpanded ? 'min-h-[80px]' : 'min-h-[44px]'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              style={{
                resize: 'none',
                height: isExpanded ? 'auto' : '44px',
                minHeight: isExpanded ? '80px' : '44px',
                maxHeight: '200px',
              }}
              rows={isExpanded ? 3 : 1}
            />

            {/* Placeholder suggestions */}
            {!message && !disabled && (
              <div className="absolute bottom-2 right-12 text-xs text-text-secondary opacity-75">
                Press Enter to send, Shift+Enter for new line
              </div>
            )}
          </div>

          {/* Send button */}
          <button
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className={`btn-primary flex items-center justify-center w-11 h-11 rounded-lg transition-all duration-200 ${
              isSubmitDisabled
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-primary-700 hover:scale-105 active:scale-95'
            }`}
            title={disabled ? 'Please wait...' : 'Send message (Enter)'}
          >
            {disabled ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Quick suggestions (when input is focused and empty) */}
        {isExpanded && !message && !disabled && (
          <div className="flex flex-wrap gap-2 mt-3">
            <QuickSuggestion
              text="What information do you have available?"
              onClick={(text) => {
                setMessage(text);
                setIsExpanded(true);
              }}
            />
            <QuickSuggestion
              text="Can you help me find documents about..."
              onClick={(text) => {
                setMessage(text);
                setIsExpanded(true);
              }}
            />
            <QuickSuggestion
              text="Show me the available corpora"
              onClick={(text) => {
                setMessage(text);
                setIsExpanded(true);
              }}
            />
          </div>
        )}
      </div>
    );
  }
);

MessageInput.displayName = 'MessageInput';

// Quick suggestion component
interface QuickSuggestionProps {
  text: string;
  onClick: (text: string) => void;
}

const QuickSuggestion: React.FC<QuickSuggestionProps> = ({ text, onClick }) => (
  <button
    onClick={() => onClick(text)}
    className="text-xs bg-background-tertiary hover:bg-gray-600 text-text-primary px-3 py-1.5 rounded-full transition-colors duration-200 hover:scale-105"
  >
    {text}
  </button>
);