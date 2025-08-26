'use client';

import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader 
} from '@/shared/ui/card';
import { ScrollArea } from '@/shared/ui/scroll-area';
import {
  Loader2,
  Activity,
  Info,
  Search,
  Brain,
  Pen,
  ChevronDown,
  ChevronUp,
  Code,
  FileText,
  CreditCard,
  Building,
  Shield,
  DollarSign,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export interface ProcessedEvent {
  title: string;
  data: unknown;
  type?: 'thinking' | 'research' | 'analysis' | 'function_call' | 'function_response' | 'banking_query' | 'policy_check' | 'regulation_search';
}

interface ActivityTimelineProps {
  processedEvents: ProcessedEvent[];
  isLoading: boolean;
}

export function ActivityTimeline({
  processedEvents,
  isLoading,
}: ActivityTimelineProps): React.JSX.Element {
  const [isTimelineCollapsed, setIsTimelineCollapsed] = useState<boolean>(false);

  const formatEventData = (data: unknown): string => {
    // Handle structured data types for banking context
    if (typeof data === "object" && data !== null && "type" in data) {
      const typedData = data as {
        type: string;
        content?: unknown;
        name?: string;
        args?: unknown;
        response?: unknown;
      };
      
      switch (typedData.type) {
        case "functionCall":
          return `🔧 Ejecutando función: ${typedData.name}\nParámetros: ${JSON.stringify(typedData.args, null, 2)}`;
        case "functionResponse":
          return `✅ Respuesta de función ${typedData.name}:\n${JSON.stringify(
            typedData.response,
            null,
            2
          )}`;
        case "text":
          return String(typedData.content || "");
        case "sources":
          const sources = typedData.content as Record<
            string,
            { title: string; url: string }
          >;
          if (Object.keys(sources).length === 0) {
            return "No se encontraron documentos en la base de conocimientos.";
          }
          return Object.values(sources)
            .map(
              (source) =>
                `📋 [${source.title || "Documento sin título"}](${source.url})`
            )
            .join(", ");
        case "thinking":
          return String(typedData.content || "");
        case "banking_analysis":
          return `🏦 Analizando políticas bancarias: ${String(typedData.content || "")}`;
        case "regulation_check":
          return `📜 Verificando regulaciones: ${String(typedData.content || "")}`;
        default:
          return JSON.stringify(data, null, 2);
      }
    }

    // Handle string data
    if (typeof data === "string") {
      // Try to parse as JSON first
      try {
        const parsed = JSON.parse(data);
        return JSON.stringify(parsed, null, 2);
      } catch {
        // If not JSON, return as string (could be markdown)
        return data;
      }
    } else if (Array.isArray(data)) {
      return data.join(", ");
    } else if (typeof data === "object" && data !== null) {
      return JSON.stringify(data, null, 2);
    }
    return String(data);
  };

  const isJsonData = (data: unknown): boolean => {
    // Handle structured data types
    if (typeof data === "object" && data !== null && "type" in data) {
      const typedData = data as { type: string };
      // Thinking and sources should use markdown rendering
      if (typedData.type === "thinking" || typedData.type === "sources" || typedData.type === "banking_analysis") {
        return false; // Let ReactMarkdown handle this
      }
      // Only function calls and responses should use JSON rendering
      return (
        typedData.type === "functionCall" ||
        typedData.type === "functionResponse"
      );
    }

    // Check if string is JSON
    if (typeof data === "string") {
      try {
        JSON.parse(data);
        return true;
      } catch {
        return false;
      }
    }
    return typeof data === "object" && data !== null;
  };

  const getEventIcon = (title: string, eventType?: string) => {
    // Banking-specific icons based on event type or title
    if (eventType === 'banking_query' || title.includes("Consulta bancaria")) 
      return <Building className="h-4 w-4" />;
    if (eventType === 'policy_check' || title.includes("Política") || title.includes("Procedimiento"))
      return <Shield className="h-4 w-4" />;
    if (eventType === 'regulation_search' || title.includes("Regulación") || title.includes("Norma"))
      return <FileText className="h-4 w-4" />;
    if (title.includes("Crédito") || title.includes("Préstamo") || title.includes("Financiamiento"))
      return <DollarSign className="h-4 w-4" />;
    if (title.includes("Tarjeta") || title.includes("Cuenta"))
      return <CreditCard className="h-4 w-4" />;
    
    // General AI activity icons
    if (title.includes("Function Call") || title.includes("Ejecutando"))
      return <Code className="h-4 w-4" />;
    if (title.includes("Function Response") || title.includes("Respuesta"))
      return <FileText className="h-4 w-4" />;
    if (title.includes("Sources") || title.includes("Documentos") || title.includes("Buscar"))
      return <Search className="h-4 w-4" />;
    if (title.includes("Planning") || title.includes("Planificación") || title.includes("Estrategia"))
      return <Brain className="h-4 w-4" />;
    if (title.includes("Processing") || title.includes("Procesando") || title.includes("Analysis") || title.includes("Analizando"))
      return <Activity className="h-4 w-4" />;
    if (title.includes("Writing") || title.includes("Escribiendo") || title.includes("Report"))
      return <Pen className="h-4 w-4" />;
    if (title.includes("Thinking") || title.includes("Pensando") || title.startsWith("🤔"))
      return <Brain className="h-4 w-4" />;
    
    return <Info className="h-4 w-4" />;
  };

  const getEventColor = (title: string, eventType?: string): string => {
    // Banking-specific colors
    if (eventType === 'banking_query' || title.includes("Consulta bancaria"))
      return "text-blue-400";
    if (eventType === 'policy_check' || title.includes("Política") || title.includes("Procedimiento"))
      return "text-emerald-400";
    if (eventType === 'regulation_search' || title.includes("Regulación") || title.includes("Norma"))
      return "text-amber-400";
    if (title.includes("Crédito") || title.includes("Préstamo") || title.includes("Financiamiento"))
      return "text-green-400";
    if (title.includes("Tarjeta") || title.includes("Cuenta"))
      return "text-indigo-400";

    // General activity colors
    if (title.includes("Function Call") || title.includes("Ejecutando"))
      return "text-blue-400";
    if (title.includes("Function Response") || title.includes("Respuesta"))
      return "text-green-400";
    if (title.includes("Sources") || title.includes("Documentos") || title.includes("Buscar"))
      return "text-purple-400";
    if (title.includes("Planning") || title.includes("Planificación") || title.includes("Estrategia"))
      return "text-yellow-400";
    if (title.includes("Processing") || title.includes("Procesando") || title.includes("Analysis") || title.includes("Analizando"))
      return "text-orange-400";
    if (title.includes("Writing") || title.includes("Escribiendo") || title.includes("Report"))
      return "text-pink-400";
    if (title.includes("Thinking") || title.includes("Pensando") || title.startsWith("🤔"))
      return "text-cyan-400";
    
    return "text-neutral-400";
  };

  return (
    <div className="w-full mb-4">
      <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700/50 shadow-xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardDescription className="text-slate-200 font-medium text-base">
                  🧠 Proceso de Análisis Bancario
                </CardDescription>
                <CardDescription className="text-slate-400 text-sm">
                  El asistente está procesando tu consulta
                </CardDescription>
              </div>
            </div>
            <button
              onClick={() => setIsTimelineCollapsed(!isTimelineCollapsed)}
              className="p-2 hover:bg-slate-700/50 rounded-lg transition-all duration-200 hover:scale-105"
            >
              {isTimelineCollapsed ? (
                <ChevronDown className="h-5 w-5 text-slate-400" />
              ) : (
                <ChevronUp className="h-5 w-5 text-slate-400" />
              )}
            </button>
          </div>
        </CardHeader>
        {!isTimelineCollapsed && (
          <CardContent className="pt-0">
            <ScrollArea className="h-64">
              <div className="space-y-3 pr-4">
                {processedEvents.map((event, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/30 hover:bg-slate-800/80 transition-all duration-200 backdrop-blur-sm"
                  >
                    <div className={`mt-0.5 ${getEventColor(event.title, event.type)} p-1.5 rounded-lg bg-slate-700/50`}>
                      {getEventIcon(event.title, event.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-sm font-medium mb-2 ${getEventColor(
                          event.title,
                          event.type
                        )}`}
                      >
                        {event.title}
                      </div>
                      <div className="text-xs text-slate-300 leading-relaxed">
                        {isJsonData(event.data) ? (
                          <pre className="whitespace-pre-wrap font-mono text-xs bg-slate-900/50 p-2 rounded border border-slate-700/50 overflow-x-auto">
                            {formatEventData(event.data)}
                          </pre>
                        ) : (
                          <div className="prose prose-invert prose-xs max-w-none">
                            <ReactMarkdown
                              components={{
                                p: ({ children }) => (
                                  <p className="mb-1 text-slate-300 leading-relaxed">{children}</p>
                                ),
                                code: ({ children }) => (
                                  <code className="bg-slate-700/50 text-blue-300 px-1 py-0.5 rounded text-xs">
                                    {children}
                                  </code>
                                ),
                                strong: ({ children }) => (
                                  <strong className="text-slate-200 font-medium">{children}</strong>
                                ),
                              }}
                            >
                              {formatEventData(event.data)}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/20 animate-pulse">
                    <div className="p-1.5 rounded-lg bg-blue-500/20">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-slate-300 font-medium">
                        🏦 Procesando consulta bancaria...
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Buscando en la base de conocimientos del banco
                      </div>
                    </div>
                  </div>
                )}
                {processedEvents.length === 0 && !isLoading && (
                  <div className="text-center py-8 text-slate-400 text-sm">
                    <Brain className="h-12 w-12 mx-auto mb-3 text-slate-500" />
                    <p className="font-medium mb-1">El análisis aparecerá aquí</p>
                    <p className="text-xs">
                      Podrás ver cómo el asistente procesa tu consulta bancaria
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        )}
      </Card>
    </div>
  );
}