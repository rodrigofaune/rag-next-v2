# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 🎯 Project Overview

**RAG Chat v2.0** is a modernized, production-ready RAG system built with **Google Agent Development Kit (ADK)** featuring:

- **🏗️ Modern Architecture**: Next.js 15 + React 19 + TypeScript frontend with organized Python backend
- **🧠 Built-in Planner**: ADK agent using intelligent planning for enhanced chat experience
- **⚡ UV Package Management**: Fast, modern Python dependency management with uv
- **🎯 Streamlined Development**: Comprehensive Makefile with parallel development workflows
- **🚀 Multi-Deployment**: Supports local development, Agent Engine, and Cloud Run deployment
- **🔧 Developer Experience**: Live reloading, type checking, linting, and automated code quality

## 🏛️ Architecture Overview

### Frontend (`/nextjs/`)
```
nextjs/
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── layout.tsx           # Root layout component
│   │   ├── page.tsx             # Homepage
│   │   └── globals.css          # Global styles
│   ├── features/chat/           # Chat feature module
│   │   ├── components/          # Chat UI components (7 components)
│   │   └── hooks/               # Chat-specific React hooks (3 hooks)
│   ├── shared/                  # Shared utilities and components
│   │   ├── ui/                  # Reusable Radix UI components
│   │   ├── config/              # Environment detection & config
│   │   └── utils/               # Utility functions
│   ├── services/api/            # API communication layer
│   │   ├── handlers/            # Environment-specific API handlers
│   │   └── streaming/           # SSE streaming implementation
│   └── types/                   # TypeScript type definitions
```

**Tech Stack**: Next.js 15, React 19, TypeScript, Tailwind CSS, Radix UI, App Router

### Backend (`/app/`)
```
app/
├── api/                         # FastAPI application layer
│   ├── routes/                  # Organized API routes
│   │   ├── chat.py              # Chat endpoints
│   │   ├── sessions.py          # Session management
│   │   └── health.py            # Health checks
│   ├── models.py                # Pydantic models
│   └── app.py                   # FastAPI app factory
├── rag_agent/                   # RAG agent package (consolidated)
│   └── agent.py                 # Single agent implementation with Built-in Planner
├── config.py                    # Configuration management with auto-detection
├── server_v2.py                 # Modern server entry point
└── agent_engine_app.py          # Agent Engine deployment script
```

**Tech Stack**: Python 3.12+, UV package manager, FastAPI, Google ADK, Vertex AI, Built-in Planner

## 🚀 Quick Start

### Prerequisites
- **Python 3.12+**
- **Node.js 18+** 
- **uv** (Python package manager) - Auto-installed by Makefile if missing
- **Google Cloud SDK** with `gcloud auth application-default login`
- **Environment Variables**: Configure as needed for your deployment

### Development Setup

#### Option 1: Using Makefile (Recommended)
```bash
# Install all dependencies
make install

# Start both frontend and backend development servers
make dev

# Run code quality checks
make lint

# Run tests
make test
```

#### Option 2: Manual Setup

**Backend with UV**:
```bash
# UV will automatically manage virtual environment
uv sync
uv run adk api_server app --allow_origins="*"
```

**Frontend**:
```bash
cd nextjs
npm install
npm run dev
```

### Production Build
```bash
# Build both frontend and backend
make build

# Deploy to Agent Engine
make deploy-adk
```

## 🔧 Development Commands

### Makefile Commands
```bash
# Setup and Installation
make install              # Install all dependencies (uv + npm)

# Development
make dev                  # Start both dev servers in parallel
make dev-backend          # Start ADK API server only
make dev-frontend         # Start Next.js frontend only
make adk-web              # Start ADK web interface on port 8501

# Code Quality
make lint                 # Run comprehensive linting (codespell, ruff, mypy)

# Deployment
make deploy-adk           # Deploy to Google Agent Engine with auto requirements
```

### Environment Commands
```bash
# Python Environment (UV managed)
uv sync                   # Install/sync dependencies
uv add package-name       # Add new dependency
uv remove package-name    # Remove dependency
uv run command            # Run command in uv environment

# Code Quality (Backend)
uv run codespell          # Check spelling
uv run ruff check .       # Lint Python code
uv run ruff format .      # Format Python code  
uv run mypy .             # Type checking

# Code Quality (Frontend)
cd nextjs
npm run lint              # Lint TypeScript/React code
npm run type-check        # TypeScript type checking
npm run format            # Format code
npm run build             # Build production bundle
```

## ⚙️ Configuration

### Environment Variables (.env)
```bash
# Google Cloud Configuration
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1

# Agent Configuration  
MODEL=gemini-2.5-flash              # ADK model (default)
AGENT_NAME=rag-agent                # Agent deployment name

# Development
NODE_ENV=development
PYTHON_ENV=development

# Optional: Agent Engine deployment
AGENT_ENGINE_PROJECT=your-ae-project
```

### Deployment Types

The system automatically detects and adapts to deployment environments:

1. **Local Development**: 
   - ADK API server on `localhost:8000` with auto-reload
   - Next.js dev server on `localhost:3000` with hot reload
   - ADK web interface available on `localhost:8501`
   - Full debugging and development features enabled

2. **Agent Engine Deployment**: 
   - Automated deployment via `make deploy-adk`
   - Requirements auto-generated with `uv export`
   - Production-optimized agent configuration
   - Integrated with Google's agent platform

3. **Cloud Run Deployment**: 
   - Scalable serverless deployment
   - Container-based with automatic scaling
   - Environment-specific optimizations

Configuration is managed in `app/config.py` with intelligent environment detection, automatic Vertex AI setup, and validation.

## 🧠 Agent Architecture

### Built-in Planner Architecture (Current Implementation)
```python
# Consolidated agent with Built-in Planner
root_agent = LlmAgent(
    name=config.internal_agent_name,
    model=config.model,
    planner=BuiltInPlanner(
        thinking_config=genai_types.ThinkingConfig(include_thoughts=True)
    ),
    instruction="Intelligent RAG assistant with strategic approach..."
)
```

**Key Features**:
- ✅ **Single Agent File**: Consolidated implementation in `app/rag_agent/agent.py`
- ✅ **Intelligent Planning**: Built-in Planner handles query understanding and execution
- ✅ **Strategic RAG Approach**: Document retrieval → synthesis → structured responses
- ✅ **Auto-Configuration**: Environment detection and Vertex AI auto-setup
- ✅ **Deployment Flexibility**: Works across local, Agent Engine, and Cloud Run

## 📁 File Structure Guide

### Key Files and Their Purposes

#### Frontend
- `nextjs/src/features/chat/components/ChatInterface.tsx` - Main chat component
- `nextjs/src/services/api/handlers/` - Environment-specific API handlers
- `nextjs/src/shared/config/environment.ts` - Environment detection logic
- `nextjs/src/types/index.ts` - TypeScript type definitions

#### Backend  
- `app/server_v2.py` - Modern FastAPI server with uvicorn auto-reload
- `app/api/app.py` - FastAPI application factory with CORS and routes
- `app/rag_agent/agent.py` - Single consolidated ADK agent with Built-in Planner
- `app/config.py` - Smart configuration with environment auto-detection
- `app/agent_engine_app.py` - Agent Engine deployment automation

#### Development
- `Makefile` - Streamlined workflow with UV integration
- `pyproject.toml` - Modern Python project with ADK configuration
- `uv.lock` - Locked dependencies for reproducible builds

## 🔄 API Endpoints

### Chat API
```bash
POST /chat                        # Simple chat endpoint
POST /run_sse                     # ADK-compatible SSE endpoint
```

### Session Management
```bash  
GET  /apps/rag_agent/users/{user_id}/sessions/{session_id}  # Get session
POST /apps/rag_agent/users/{user_id}/sessions/{session_id}  # Post to session
DELETE /apps/rag_agent/users/{user_id}/sessions/{session_id} # Delete session
GET  /sessions                    # List all sessions
```

### System Endpoints
```bash
GET  /health                      # Health check
GET  /                            # Basic status
```

### Debug Endpoints (Development)
```bash
POST /debug/request               # Debug request data
POST /debug/raw                   # Debug raw request
```

## 🎨 Frontend Features

### Modern React Patterns
- **Custom Hooks**: `useChatMessages`, `useChatSession`, `useStreamingApi`
- **Component Architecture**: Feature-based organization (7 chat components)
- **Radix UI Integration**: Accessible, unstyled components with proper styling
- **Type Safety**: Comprehensive TypeScript with strict configuration
- **Streaming**: Advanced SSE implementation with proper error handling
- **Testing Ready**: Jest + Testing Library setup for component testing

### Environment Awareness
The frontend automatically detects and adapts to different deployment environments:
- **Local**: Full development features and debugging
- **Agent Engine**: Optimized for Google's agent platform
- **Cloud Run**: Serverless deployment optimizations

### Responsive Design
- **Mobile-First**: Designed for mobile and desktop
- **Tailwind CSS**: Modern utility-first styling
- **Dark Mode Ready**: Prepared for dark mode implementation

## 🧪 Testing and Quality

### Code Quality Tools
- **Python**: `ruff` (linting + formatting), `mypy` (type checking), `codespell` (spelling)
- **TypeScript**: ESLint (Next.js config), TypeScript compiler, automatic formatting
- **Automation**: UV for Python deps, npm for Node.js deps, Makefile orchestration

### Testing Strategy
```bash
# Backend tests (to be implemented)
uv run pytest tests/ -v --cov=rag_agent

# Frontend tests
cd nextjs && npm run test           # Run tests
cd nextjs && npm run test:watch     # Watch mode
```

## 🚢 Deployment Guide

### Local Development
```bash
make dev                          # Both servers with hot reload
```

### Agent Engine Deployment
```bash
make deploy-adk                   # Deploy to Google Agent Engine
```

### Cloud Run Deployment
```bash
# Build and deploy (manual process)
make build
gcloud run deploy --source .
```

## 🔍 Troubleshooting

### Common Issues

**Authentication Errors**: 
```bash
gcloud auth application-default login
gcloud config set project YOUR_PROJECT_ID
```

**UV Installation Issues**:
```bash
# UV auto-installs via Makefile, but manual installation:
curl -LsSf https://astral.sh/uv/install.sh | sh
source $HOME/.local/bin/env
```

**Dependency Conflicts**:
```bash
# Reset Python environment
uv sync --reinstall

# Reset Frontend dependencies
cd nextjs && rm -rf node_modules package-lock.json && npm install
```

**Port Conflicts**:
- ADK API Server: `:8000`
- Next.js Frontend: `:3000`  
- ADK Web Interface: `:8501`
- Check ports: `lsof -i :8000`, `lsof -i :3000`, `lsof -i :8501`

### Development Tips

1. **Use the Makefile** - It handles most common tasks automatically
2. **Check logs** - Both servers provide detailed logging
3. **Environment Variables** - Ensure `.env` is configured correctly
4. **CORS Issues** - Frontend URLs are pre-configured in backend
5. **Type Errors** - Run `make lint` to catch issues early

## 📈 Performance Optimization

### Backend Performance
- **Built-in Planner**: Intelligent query planning eliminates tool overhead
- **Consolidated Agent**: Single agent file reduces complexity
- **UV Package Management**: Faster installs and dependency resolution
- **FastAPI + Uvicorn**: High-performance async server with auto-reload
- **Vertex AI Integration**: Optimized client configuration and connection handling

### Frontend Performance  
- **Next.js 15**: Latest optimizations with React 19
- **App Router**: Efficient routing with streaming and suspense
- **Radix UI**: Lightweight, accessible components
- **Tailwind CSS**: Optimized CSS with automatic purging
- **TypeScript**: Build-time optimizations and type safety

## 🔮 Future Enhancements

### Near Term (v2.1)
- [ ] Dark mode implementation (theme system ready)
- [ ] Comprehensive test suites (Jest setup complete)
- [ ] Advanced corpus management UI
- [ ] User authentication and session persistence
- [ ] Real-time collaboration features

### Medium Term (v2.5)
- [ ] Docker containerization with multi-stage builds
- [ ] Kubernetes deployment manifests
- [ ] Performance monitoring with OpenTelemetry
- [ ] Advanced RAG techniques (hybrid search, reranking)
- [ ] Multi-modal document support (images, PDFs)

### Long Term (v3.0)
- [ ] Microservices architecture
- [ ] Advanced analytics dashboard
- [ ] Plugin system for custom RAG tools
- [ ] Multi-tenant corpus isolation
- [ ] Edge deployment optimization

---

## 📞 Getting Help

### Development Resources
- **Local API Docs**: `http://localhost:8000/docs` (FastAPI auto-generated)
- **ADK Web Interface**: `http://localhost:8501` (when running `make adk-web`)
- **Frontend Dev Server**: `http://localhost:3000`

### Debugging Checklist
1. **Check logs**: Both ADK API server and Next.js provide detailed logging
2. **Verify environment**: Run `make status` to check project health
3. **Network issues**: Check browser dev tools for API request/response
4. **Dependencies**: Ensure `uv sync` and `npm install` completed successfully

### Project Structure Navigation
- **Frontend Features**: `/nextjs/src/features/chat/` - All chat-related components and hooks
- **API Routes**: `/app/api/routes/` - Organized FastAPI endpoints
- **Agent Logic**: `/app/rag_agent/agent.py` - Single consolidated agent
- **Configuration**: `/app/config.py` - Smart environment detection

### Community & Support
- **Code Organization**: Follow the feature-based architecture in `/src/features/`
- **API Integration**: Reference environment-specific handlers in `/services/api/handlers/`
- **Best Practices**: Use the Makefile commands for consistent workflows