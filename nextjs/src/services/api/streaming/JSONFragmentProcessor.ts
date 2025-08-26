/**
 * JSON Fragment Processor for Agent Engine Streaming
 * 
 * Handles JSON fragments from Agent Engine and processes thoughts vs content
 * Based on the reference implementation but adapted for banking context
 */

export interface AgentEngineContentPart {
  text?: string;
  thought?: boolean;
  function_call?: {
    name: string;
    args: Record<string, unknown>;
    id: string;
  };
  function_response?: {
    name: string;
    response: Record<string, unknown>;
    id: string;
  };
}

export interface AgentEngineFragment {
  content?: {
    parts?: AgentEngineContentPart[];
  };
  role?: string;
  author?: string;
  usage_metadata?: {
    candidates_token_count?: number;
    prompt_token_count?: number;
    total_token_count?: number;
    thoughts_token_count?: number;
  };
  invocation_id?: string;
  actions?: {
    state_delta?: Record<string, unknown>;
    artifact_delta?: Record<string, unknown>;
    requested_auth_configs?: Record<string, unknown>;
  };
  isFinal?: boolean;
}

export interface ProcessedStreamEvent {
  type: 'text' | 'thought' | 'function_call' | 'function_response' | 'banking_analysis' | 'metadata';
  content: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

/**
 * Processes JSON fragments from Agent Engine streaming response
 * Separates thoughts from actual content and handles banking-specific events
 */
export class JSONFragmentProcessor {
  private buffer: string = '';
  private currentAgent: string = '';
  private sentParts: Set<string> = new Set();
  private accumulatedText: string = '';
  private accumulatedThoughts: string = '';

  constructor(
    private onTextUpdate: (text: string) => void,
    private onThoughtEvent: (event: ProcessedStreamEvent) => void,
    private onFunctionEvent: (event: ProcessedStreamEvent) => void
  ) {}

  /**
   * Process incoming chunk of data from Agent Engine
   */
  processChunk(chunk: string): void {
    console.log(`🔄 [JSON PROCESSOR] Processing chunk: ${chunk.length} bytes`);
    
    this.buffer += chunk;
    this.extractCompletePartsFromBuffer();
  }

  /**
   * Extract complete part objects from buffer using JSON.parse()
   */
  private extractCompletePartsFromBuffer(): void {
    // Find the start of the parts array if we haven't found it yet
    const partsMatch = this.buffer.match(/"parts"\s*:\s*\[/);
    if (!partsMatch) {
      return;
    }

    const partsArrayStart = partsMatch.index! + partsMatch[0].length;
    const partsContent = this.buffer.substring(partsArrayStart);
    let searchPos = 0;

    while (searchPos < partsContent.length) {
      const objStart = partsContent.indexOf("{", searchPos);
      if (objStart === -1) break;

      // Try to parse increasingly larger substrings until we get valid JSON
      for (let endPos = objStart + 1; endPos <= partsContent.length; endPos++) {
        const potentialJson = partsContent.substring(objStart, endPos);
        
        if (!potentialJson.endsWith("}")) continue;

        try {
          const part = JSON.parse(potentialJson);

          if (part.text && typeof part.text === "string") {
            const partHash = this.hashPart(part);

            if (!this.sentParts.has(partHash)) {
              console.log(
                `✅ [JSON PROCESSOR] Found new part (thought: ${part.thought}): ${part.text.substring(0, 100)}...`
              );
              this.processPart(part);
              this.sentParts.add(partHash);
            }
          }

          searchPos = objStart + potentialJson.length;
          break;
        } catch {
          continue;
        }
      }

      if (searchPos <= objStart) {
        searchPos = objStart + 1;
      }
    }
  }

  /**
   * Process an individual part - distinguish between thoughts and content
   */
  private processPart(part: AgentEngineContentPart): void {
    const event: ProcessedStreamEvent = {
      type: 'text',
      content: part.text || '',
      timestamp: new Date(),
      metadata: { thought: part.thought }
    };

    if (part.thought) {
      // This is a thought - add to timeline but not to main content
      event.type = 'thought';
      this.accumulatedThoughts += part.text || '';
      
      // Create banking-specific thought event
      const thoughtEvent: ProcessedStreamEvent = {
        type: 'thought',
        content: this.formatBankingThought(part.text || ''),
        timestamp: new Date(),
        metadata: { 
          thought: true,
          banking_context: this.detectBankingContext(part.text || '')
        }
      };

      this.onThoughtEvent(thoughtEvent);
    } else {
      // This is actual content - add to accumulated text and update UI
      event.type = 'text';
      this.accumulatedText += part.text || '';
      this.onTextUpdate(this.accumulatedText);
    }

    // Handle function calls
    if (part.function_call) {
      const functionEvent: ProcessedStreamEvent = {
        type: 'function_call',
        content: `Ejecutando función bancaria: ${part.function_call.name}`,
        timestamp: new Date(),
        metadata: {
          function_name: part.function_call.name,
          function_args: part.function_call.args,
          function_id: part.function_call.id
        }
      };
      this.onFunctionEvent(functionEvent);
    }

    // Handle function responses
    if (part.function_response) {
      const responseEvent: ProcessedStreamEvent = {
        type: 'function_response',
        content: `Respuesta de función ${part.function_response.name}`,
        timestamp: new Date(),
        metadata: {
          function_name: part.function_response.name,
          function_response: part.function_response.response,
          function_id: part.function_response.id
        }
      };
      this.onFunctionEvent(responseEvent);
    }
  }

  /**
   * Format thoughts for banking context
   */
  private formatBankingThought(thought: string): string {
    // Add banking context to thoughts
    if (thought.toLowerCase().includes('analiz')) {
      return `🏦 Analizando consulta bancaria: ${thought}`;
    }
    if (thought.toLowerCase().includes('buscar') || thought.toLowerCase().includes('search')) {
      return `🔍 Buscando en base de conocimientos: ${thought}`;
    }
    if (thought.toLowerCase().includes('política') || thought.toLowerCase().includes('policy')) {
      return `📋 Revisando políticas: ${thought}`;
    }
    if (thought.toLowerCase().includes('regulación') || thought.toLowerCase().includes('regulation')) {
      return `📜 Consultando regulaciones: ${thought}`;
    }
    
    return `🤔 ${thought}`;
  }

  /**
   * Detect banking context from thought content
   */
  private detectBankingContext(thought: string): string {
    const lowerThought = thought.toLowerCase();
    
    if (lowerThought.includes('crédit') || lowerThought.includes('préstam') || lowerThought.includes('loan')) {
      return 'credit_analysis';
    }
    if (lowerThought.includes('tarjeta') || lowerThought.includes('card')) {
      return 'card_services';
    }
    if (lowerThought.includes('cuenta') || lowerThought.includes('account')) {
      return 'account_management';
    }
    if (lowerThought.includes('regulación') || lowerThought.includes('compliance')) {
      return 'regulatory_compliance';
    }
    if (lowerThought.includes('política') || lowerThought.includes('policy')) {
      return 'policy_consultation';
    }
    
    return 'general_banking';
  }

  /**
   * Create a hash of a part to detect duplicates
   */
  private hashPart(part: AgentEngineContentPart): string {
    const textHash = part.text?.substring(0, 100) || "";
    return `${textHash}-${part.thought}-${!!part.function_call}-${textHash.length}`;
  }

  /**
   * Process a complete JSON fragment (called when we have the full response)
   */
  processCompleteFragment(fragment: AgentEngineFragment): void {
    console.log(`✅ [JSON PROCESSOR] Processing complete fragment for agent: ${fragment.author}`);
    
    this.currentAgent = fragment.author || "banking_rag_agent";

    if (fragment.content?.parts && Array.isArray(fragment.content.parts)) {
      for (const [index, part] of fragment.content.parts.entries()) {
        if (part.text && typeof part.text === "string") {
          const partHash = this.hashPart(part);

          if (!this.sentParts.has(partHash)) {
            console.log(
              `✅ [JSON PROCESSOR] Processing complete fragment part ${index + 1} (thought: ${part.thought})`
            );
            this.processPart(part);
            this.sentParts.add(partHash);
          }
        }
      }
    }

    // Handle metadata
    if (fragment.usage_metadata) {
      const metadataEvent: ProcessedStreamEvent = {
        type: 'metadata',
        content: 'Procesamiento completado',
        timestamp: new Date(),
        metadata: {
          usage_metadata: fragment.usage_metadata,
          invocation_id: fragment.invocation_id,
          is_final: fragment.isFinal
        }
      };
      
      console.log("📊 [JSON PROCESSOR] Token usage:", fragment.usage_metadata);
    }
  }

  /**
   * Finalize the stream processing
   */
  finalize(): void {
    console.log("🏁 [JSON PROCESSOR] Finalizing banking stream");

    // Try to parse any remaining buffer content
    if (this.buffer.trim()) {
      try {
        const fragment: AgentEngineFragment = JSON.parse(this.buffer);
        this.processCompleteFragment(fragment);
      } catch (error) {
        console.error(
          "❌ [JSON PROCESSOR] Failed to parse remaining buffer on finalize:",
          error
        );
      }
    }

    // Final summary for banking context
    console.log("📋 [JSON PROCESSOR] Final summary:");
    console.log(`  - Total text: ${this.accumulatedText.length} chars`);
    console.log(`  - Total thoughts: ${this.accumulatedThoughts.length} chars`);
    console.log(`  - Agent: ${this.currentAgent}`);
  }

  /**
   * Get accumulated content
   */
  getAccumulatedText(): string {
    return this.accumulatedText;
  }

  /**
   * Get accumulated thoughts
   */
  getAccumulatedThoughts(): string {
    return this.accumulatedThoughts;
  }

  /**
   * Reset processor state
   */
  reset(): void {
    this.buffer = '';
    this.sentParts.clear();
    this.accumulatedText = '';
    this.accumulatedThoughts = '';
    this.currentAgent = '';
  }
}