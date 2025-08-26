'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ActivityTimeline, ProcessedEvent } from './ActivityTimeline';
import { Copy, CopyCheck, Loader2, Bot, User, Building } from 'lucide-react';
import { formatMessageTime } from '@/shared/utils/time';
import type { ChatMessage } from '@/types';

interface MessageItemProps {
  message: ChatMessage;
  messageEvents?: Map<string, ProcessedEvent[]>;
  isLoading?: boolean;
  onCopy?: (text: string, messageId: string) => void;
  copiedMessageId?: string | null;
}

/**
 * Professional message component that handles both user and AI messages
 * with modern banking theme, activity timeline, and proper styling
 */
export function MessageItem({
  message,
  messageEvents,
  isLoading = false,
  onCopy,
  copiedMessageId,
}: MessageItemProps) {
  const handleCopy = (text: string, messageId: string) => {
    if (onCopy) {
      onCopy(text, messageId);
    }
  };

  // Markdown component overrides for professional styling
  const mdComponents = {
    p: ({ children, ...props }: any) => (
      <p className="mb-3 leading-relaxed text-slate-200 last:mb-0" {...props}>
        {children}
      </p>
    ),
    h1: ({ children, ...props }: any) => (
      <h1 className="text-2xl font-bold mb-4 text-white leading-tight" {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }: any) => (
      <h2 className="text-xl font-semibold mb-3 text-white leading-tight" {...props}>
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: any) => (
      <h3 className="text-lg font-medium mb-2 text-white leading-tight" {...props}>
        {children}
      </h3>
    ),
    code: ({ children, ...props }: any) => (
      <code className="bg-slate-700/50 text-blue-300 px-2 py-1 rounded text-sm font-mono" {...props}>
        {children}
      </code>
    ),
    pre: ({ children, ...props }: any) => (
      <pre className="bg-slate-800/50 border border-slate-700/50 p-4 rounded-lg overflow-x-auto mb-3" {...props}>
        {children}
      </pre>
    ),
    strong: ({ children, ...props }: any) => (
      <strong className="font-semibold text-white" {...props}>
        {children}
      </strong>
    ),
    ul: ({ children, ...props }: any) => (
      <ul className="list-disc list-inside mb-3 text-slate-200 space-y-1" {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: any) => (
      <ol className="list-decimal list-inside mb-3 text-slate-200 space-y-1" {...props}>
        {children}
      </ol>
    ),
    blockquote: ({ children, ...props }: any) => (
      <blockquote className="border-l-4 border-blue-400 pl-4 mb-3 text-slate-300 italic" {...props}>
        {children}
      </blockquote>
    ),
    a: ({ children, href, ...props }: any) => (
      <a 
        href={href} 
        className="text-blue-400 hover:text-blue-300 underline transition-colors" 
        target="_blank" 
        rel="noopener noreferrer"
        {...props}
      >
        {children}
      </a>
    ),
  };

  // User message rendering
  if (message.type === 'user') {
    return (
      <div className="flex items-start justify-end gap-4 max-w-[85%] ml-auto mb-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-5 rounded-2xl rounded-tr-md shadow-xl border border-blue-500/20 backdrop-blur-sm">
          <ReactMarkdown
            components={{
              ...mdComponents,
              // Override styles for user messages (white text)
              p: ({ children, ...props }) => (
                <p className="mb-2 leading-relaxed text-white last:mb-0" {...props}>
                  {children}
                </p>
              ),
              h1: ({ children, ...props }) => (
                <h1 className="text-xl font-bold mb-3 text-white leading-tight" {...props}>
                  {children}
                </h1>
              ),
              h2: ({ children, ...props }) => (
                <h2 className="text-lg font-semibold mb-2 text-white leading-tight" {...props}>
                  {children}
                </h2>
              ),
              h3: ({ children, ...props }) => (
                <h3 className="text-base font-medium mb-2 text-white leading-tight" {...props}>
                  {children}
                </h3>
              ),
              code: ({ children, ...props }) => (
                <code className="bg-blue-800/50 text-blue-100 px-2 py-1 rounded text-sm font-mono" {...props}>
                  {children}
                </code>
              ),
              strong: ({ children, ...props }) => (
                <strong className="font-semibold text-white" {...props}>
                  {children}
                </strong>
              ),
            }}
            remarkPlugins={[remarkGfm]}
          >
            {message.content}
          </ReactMarkdown>
          
          {/* User message metadata */}
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-blue-500/20">
            <span className="text-xs text-blue-100 opacity-80">
              {formatMessageTime(message.timestamp)}
            </span>
            <span className="text-xs text-blue-200 font-medium">
              Contact Center
            </span>
          </div>
        </div>
        
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-lg border-2 border-blue-500/30">
          <User className="h-5 w-5 text-white" />
        </div>
      </div>
    );
  }

  // AI message rendering
  const hasTimelineEvents =
    messageEvents &&
    messageEvents.has(message.id) &&
    messageEvents.get(message.id)!.length > 0;

  // AI message loading with timeline events - show thinking indicator
  if (isLoading && hasTimelineEvents) {
    return (
      <div className="flex items-start gap-4 max-w-[95%] mb-6">
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg border-2 border-emerald-400/30">
          <Building className="h-5 w-5 text-white" />
        </div>

        <div className="flex-1 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 rounded-2xl rounded-tl-md p-6 shadow-2xl backdrop-blur-sm">
          {/* Activity Timeline during thinking */}
          {hasTimelineEvents && (
            <ActivityTimeline
              processedEvents={messageEvents.get(message.id) || []}
              isLoading={isLoading}
            />
          )}

          {/* Show content if it exists while loading */}
          {message.content && (
            <div className="prose prose-invert max-w-none mb-4">
              <ReactMarkdown
                components={mdComponents}
                remarkPlugins={[remarkGfm]}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Loading indicator */}
          <div className="flex items-center gap-3 bg-slate-800/60 border border-slate-700/50 rounded-xl px-4 py-3">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
            <div>
              <span className="text-sm text-emerald-400 font-medium">
                {message.content
                  ? '🚀 Continuando el análisis...'
                  : '🧠 Analizando tu consulta bancaria...'}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Buscando en la base de conocimientos del banco
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AI message with no content and not loading - show timeline if available
  if (!message.content) {
    if (hasTimelineEvents) {
      return (
        <div className="flex items-start gap-4 max-w-[95%] mb-6">
          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg border-2 border-emerald-400/30">
            <Building className="h-5 w-5 text-white" />
          </div>

          <div className="flex-1 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 rounded-2xl rounded-tl-md p-6 shadow-2xl backdrop-blur-sm">
            <ActivityTimeline
              processedEvents={messageEvents.get(message.id) || []}
              isLoading={isLoading}
            />

            <div className="flex items-center gap-3 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 mt-4">
              <span className="text-sm text-slate-400">🤔 Procesando...</span>
            </div>
          </div>
        </div>
      );
    }

    // Otherwise show no content indicator
    return (
      <div className="flex items-start gap-4 max-w-[95%] mb-6">
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg border-2 border-emerald-400/30">
          <Building className="h-5 w-5 text-white" />
        </div>
        <div className="flex items-center gap-3 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3">
          <span className="text-sm text-slate-400">Sin contenido</span>
        </div>
      </div>
    );
  }

  // Regular AI message display with content
  return (
    <div className="flex items-start gap-4 max-w-[95%] mb-6">
      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg border-2 border-emerald-400/30">
        <Building className="h-5 w-5 text-white" />
      </div>

      <div className="flex-1 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 rounded-2xl rounded-tl-md p-6 shadow-2xl relative group backdrop-blur-sm">
        {/* Activity Timeline */}
        {messageEvents && messageEvents.has(message.id) && (
          <ActivityTimeline
            processedEvents={messageEvents.get(message.id) || []}
            isLoading={isLoading}
          />
        )}

        {/* Message content */}
        <div className="prose prose-invert max-w-none">
          <ReactMarkdown
            components={mdComponents}
            remarkPlugins={[remarkGfm]}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Copy button */}
        {onCopy && (
          <button
            onClick={() => handleCopy(message.content, message.id)}
            className="absolute top-4 right-4 p-2.5 hover:bg-slate-700/50 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-105"
            title="Copiar mensaje"
          >
            {copiedMessageId === message.id ? (
              <CopyCheck className="h-4 w-4 text-emerald-400" />
            ) : (
              <Copy className="h-4 w-4 text-slate-400 hover:text-slate-300" />
            )}
          </button>
        )}

        {/* Professional footer */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-700/50">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-emerald-400" />
            <span className="text-xs text-slate-400 font-medium">
              Asistente RAG Bancario
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>{formatMessageTime(message.timestamp)}</span>
            {message.isStreaming && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-emerald-400">Transmitiendo</span>
              </div>
            )}
          </div>
        </div>

        {/* Debug metadata (development only) */}
        {process.env.NODE_ENV === 'development' && message.metadata && (
          <details className="mt-4 text-xs text-slate-400">
            <summary className="cursor-pointer opacity-50 hover:opacity-100 transition-opacity">
              🔧 Información de debug
            </summary>
            <pre className="mt-2 bg-slate-900/50 border border-slate-700/50 p-3 rounded-lg text-xs overflow-x-auto">
              {JSON.stringify(message.metadata, null, 2)}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}