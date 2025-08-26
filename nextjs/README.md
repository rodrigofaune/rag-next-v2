# RAG Chat v2 - Frontend

**Modern Next.js 15 + React 19 + TypeScript frontend with advanced streaming and environment detection**

This frontend provides a sophisticated chat interface with environment-aware API communication, comprehensive streaming support, and a feature-based component architecture for the RAG Chat v2 system.

## 🏗️ Architecture Overview

### Tech Stack
- **Next.js 15**: Latest App Router with React 19 support
- **React 19**: Modern React with concurrent features  
- **TypeScript**: Strict type safety throughout
- **Tailwind CSS**: Utility-first styling with optimizations
- **Radix UI**: Accessible, unstyled components
- **Server-Sent Events**: Real-time streaming communication

### Project Structure

```
nextjs/src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Main chat interface
│   ├── globals.css               # Global styles and Tailwind
│   └── api/                      # API routes
│       ├── health/route.ts       # Backend health check
│       └── run_sse/route.ts      # SSE proxy to backend
├── components/                   # Component library
│   ├── chat/                     # Chat-specific components (15+)
│   │   ├── ChatContainer.tsx     # Main chat interface container
│   │   ├── ChatInput.tsx         # Message input with validation
│   │   ├── MessageList.tsx       # Scrollable message display
│   │   ├── MessageItem.tsx       # Individual message rendering
│   │   ├── MarkdownRenderer.tsx  # Safe markdown rendering
│   │   ├── BackendHealthChecker.tsx # Connection monitoring
│   │   ├── SessionHistory.tsx    # Session management
│   │   └── ...                   # Additional chat components
│   ├── ui/                       # Reusable Radix UI components
│   │   ├── badge.tsx             # Status indicators
│   │   ├── button.tsx            # Interactive buttons
│   │   ├── card.tsx              # Content containers
│   │   ├── dialog.tsx            # Modal dialogs
│   │   ├── input.tsx             # Form inputs
│   │   └── ...                   # Additional UI components
│   └── theme-provider.tsx        # Dark mode support (ready)
├── hooks/                        # Custom React hooks
│   ├── useBackendHealth.ts       # Monitor backend connectivity
│   ├── useMessages.ts            # Message state management
│   ├── useSession.ts             # Session management
│   └── useStreaming.ts           # SSE streaming logic
├── lib/                          # Utilities and services
│   ├── config.ts                 # Environment detection logic
│   ├── client-config.ts          # Client-side configuration
│   ├── handlers/                 # Environment-specific API handlers
│   │   ├── common.ts             # Shared handler utilities
│   │   ├── error-utils.ts        # Error handling utilities
│   │   ├── run-sse-local-backend-handler.ts    # Local development
│   │   ├── run-sse-agent-engine-handler.ts     # Agent Engine
│   │   └── streaming-utils.ts    # Streaming utilities
│   ├── streaming/                # Advanced streaming implementation
│   │   ├── connection-manager.ts # SSE connection management
│   │   ├── sse-parser.ts         # Server-Sent Events parsing
│   │   ├── stream-processor.ts   # Stream data processing
│   │   ├── stream-utils.ts       # Streaming utilities
│   │   └── types.ts              # Streaming type definitions
│   ├── actions/                  # Server actions
│   └── services/                 # Service layer
└── types/                        # TypeScript type definitions
    └── index.ts                  # Global type definitions
```

## 🌍 Environment Detection

### Automatic Configuration

The frontend automatically detects and adapts to different deployment environments:

```typescript
// lib/config.ts
export function detectDeploymentType(): 'local' | 'agent_engine' | 'cloud_run' {
  // Agent Engine detection
  if (process.env.REASONING_ENGINE_ID || process.env.AGENT_ENGINE_ENDPOINT) {
    return 'agent_engine';
  }
  
  // Cloud Run detection  
  if (process.env.CLOUD_RUN_SERVICE_URL || process.env.K_SERVICE) {
    return 'cloud_run';
  }
  
  // Default to local development
  return 'local';
}
```

### Environment Configuration

#### Local Development
```bash
# .env.local
BACKEND_URL=http://127.0.0.1:8000
NODE_ENV=development
```

#### Agent Engine Deployment
```bash
# .env.local
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
REASONING_ENGINE_ID=your-reasoning-engine-id
NODE_ENV=production
```

#### Cloud Run Deployment
```bash
# .env.local
CLOUD_RUN_SERVICE_URL=https://your-service-url.a.run.app
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
NODE_ENV=production
```

## 🎯 Key Features

### Advanced Streaming
- **Server-Sent Events**: Real-time communication with backend
- **Connection Management**: Automatic reconnection and error handling
- **Stream Processing**: Intelligent parsing of SSE data streams
- **Backpressure Handling**: Efficient stream consumption

### Component Architecture
- **Feature-based Organization**: Chat components grouped logically
- **Radix UI Integration**: Accessible, customizable components
- **TypeScript Throughout**: Strict type safety and IntelliSense
- **Responsive Design**: Mobile-first approach with Tailwind CSS

### State Management
- **React 19 Features**: Concurrent rendering and state updates
- **Custom Hooks**: Encapsulated state logic for reusability
- **Session Persistence**: Maintain chat history across refreshes
- **Error Boundaries**: Graceful error handling and recovery

## 🔧 Development

### Prerequisites
- **Node.js 18+**
- **npm** or **yarn** or **pnpm**

### Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or via Makefile (from project root)
make dev-frontend
```

### Development Commands
```bash
# Development
npm run dev              # Start dev server (port 3000)
npm run build            # Production build
npm run start            # Start production server

# Code Quality
npm run lint             # ESLint checking
npm run type-check       # TypeScript checking
npm run format           # Code formatting

# Testing
npm run test             # Run tests
npm run test:watch       # Watch mode
```

## 🔌 API Integration

### Environment-Specific Handlers

The frontend uses specialized handlers for different deployment environments:

```typescript
// lib/handlers/run-sse-local-backend-handler.ts
export async function handleRunSSELocal(message: string) {
  // Direct connection to local ADK server
}

// lib/handlers/run-sse-agent-engine-handler.ts  
export async function handleRunSSEAgentEngine(message: string) {
  // Google Agent Engine integration
}
```

### Streaming Communication

```typescript
// hooks/useStreaming.ts
export function useStreaming() {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const sendMessage = useCallback(async (content: string) => {
    // Environment-aware message sending
  }, []);
  
  return { isConnected, messages, sendMessage };
}
```

## 🎨 UI Components

### Chat Components

#### ChatContainer
Main interface container with layout management:
```typescript
// components/chat/ChatContainer.tsx
export function ChatContainer() {
  return (
    <div className="flex h-screen flex-col">
      <ChatHeader />
      <MessageArea />
      <ChatInput />
    </div>
  );
}
```

#### MessageItem  
Individual message rendering with markdown support:
```typescript
// components/chat/MessageItem.tsx
interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

export function MessageItem({ message, isStreaming }: MessageItemProps) {
  return (
    <div className={cn("flex gap-3 p-4", className)}>
      <MarkdownRenderer content={message.content} />
    </div>
  );
}
```

### Radix UI Components

Pre-configured, accessible components:
- **Button**: Multiple variants with proper focus states
- **Input**: Form inputs with validation support  
- **Dialog**: Modal dialogs with proper focus management
- **Card**: Content containers with consistent styling
- **Badge**: Status indicators and tags

## 🌐 Responsive Design

### Tailwind CSS Configuration
```javascript
// tailwind.config.ts
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        // Custom color system
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
```

### Mobile-First Approach
- **Responsive breakpoints**: Mobile → tablet → desktop
- **Touch-friendly interactions**: Proper touch targets
- **Adaptive layouts**: Components adapt to screen size
- **Performance optimizations**: Efficient CSS bundling

## 🔄 State Management

### Custom Hooks

#### useBackendHealth
Monitor backend connectivity:
```typescript
export function useBackendHealth() {
  const [isHealthy, setIsHealthy] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date | null>(null);
  
  // Periodic health checks
  useEffect(() => {
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);
  
  return { isHealthy, lastCheck };
}
```

#### useMessages
Message state management:
```typescript
export function useMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const addMessage = useCallback((message: Message) => {
    setMessages(prev => [...prev, message]);
  }, []);
  
  return { messages, isLoading, addMessage };
}
```

## 🔒 Type Safety

### Type Definitions
```typescript
// types/index.ts
export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  metadata?: MessageMetadata;
}

export interface StreamingEvent {
  type: 'message' | 'error' | 'complete';
  data: any;
  timestamp: number;
}

export interface BackendConfig {
  baseUrl: string;
  deployment: 'local' | 'agent_engine' | 'cloud_run';
  healthCheckInterval: number;
}
```

### Strict TypeScript Configuration
```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

## 🧪 Testing

### Jest Configuration
```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
```

### Testing Strategy
- **Unit Tests**: Component and hook testing
- **Integration Tests**: API handler testing
- **E2E Tests**: Complete user workflows
- **Visual Regression**: Component appearance consistency

## 🚀 Deployment

### Production Build
```bash
# Build for production
npm run build

# Start production server
npm run start
```

### Environment Variables
Set appropriate variables for your deployment environment. The frontend will automatically detect and configure itself.

### Optimization Features
- **Next.js 15**: Automatic optimizations and bundle splitting
- **React 19**: Concurrent rendering for better performance
- **Tailwind CSS**: Automatic purging of unused styles
- **TypeScript**: Build-time optimizations and error catching

## 🔍 Debugging

### Development Tools
```bash
# Run with debugging
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint
```

### Debug Configuration
```typescript
// lib/config.ts
export const DEBUG = {
  ENDPOINTS: process.env.DEBUG_ENDPOINTS === 'true',
  STREAMING: process.env.DEBUG_STREAMING === 'true',
  AGENT_ENGINE: process.env.DEBUG_AGENT_ENGINE === 'true',
};
```

## 🚨 Troubleshooting

### Common Issues

**Build Errors**:
```bash
# Clear Next.js cache
rm -rf .next
npm run build
```

**Type Errors**:
```bash
# Run type checking
npm run type-check
```

**Environment Detection Issues**:
```bash
# Check environment variables
console.log(process.env.NODE_ENV);
```

**Streaming Connection Problems**:
- Verify backend is running on correct port
- Check CORS configuration in backend
- Ensure SSE endpoint is accessible

## 🔮 Future Enhancements

### Near Term
- [ ] **Dark Mode**: Complete theme system implementation
- [ ] **PWA Features**: Service worker and offline support
- [ ] **Component Testing**: Comprehensive test coverage
- [ ] **Accessibility**: WCAG compliance improvements

### Medium Term  
- [ ] **Real-time Collaboration**: Multiple users in same session
- [ ] **Advanced Streaming**: File upload and multimedia support
- [ ] **Micro-interactions**: Enhanced user experience details
- [ ] **Performance Monitoring**: Client-side analytics

---

## 🔗 Related Documentation

- **[Main Project README](../README.md)** - Overall project documentation
- **[Backend README](../app/README.md)** - ADK agent implementation
- **[CLAUDE.md](../CLAUDE.md)** - Development guidelines
- **[Next.js Documentation](https://nextjs.org/docs)** - Framework reference
- **[Radix UI Documentation](https://www.radix-ui.com/)** - Component library

---

**RAG Chat v2 Frontend** - Modern React architecture for intelligent conversations 🚀