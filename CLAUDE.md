# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 🎯 Project Overview

**RAG Chat v2.0** is a modernized, production-ready RAG system built with **Google Agent Development Kit (ADK)** featuring:

- **🏗️ Modern Architecture**: Next.js 15 + React 19 + TypeScript frontend with organized Python backend
- **🧠 Built-in Planner**: ADK agent using intelligent planning instead of tool-heavy approach  
- **🌐 Multi-Deployment**: Supports local, Agent Engine, and Cloud Run deployment strategies
- **📦 Professional Workflows**: Modern dependency management with uv, comprehensive Makefile, automated quality checks

## 🏛️ Architecture Overview

### Frontend (`/nextjs/`)
```
nextjs/
├── src/
│   ├── features/chat/           # Chat feature module
│   │   ├── components/          # Chat UI components
│   │   └── hooks/               # Chat-specific React hooks
│   ├── shared/                  # Shared utilities and components
│   │   ├── ui/                  # Reusable UI components
│   │   ├── config/              # Configuration
│   │   └── utils/               # Utilities
│   ├── services/api/            # API communication layer
│   │   ├── handlers/            # Environment-specific handlers
│   │   └── streaming/           # SSE streaming logic
│   └── types/                   # TypeScript type definitions
```

**Tech Stack**: Next.js 15, React 19, TypeScript, Tailwind CSS, App Router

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
├── rag_agent/                   # RAG agent package
│   ├── core/                    # Core agent implementation
│   ├── services/                # Business logic services
│   └── tools/                   # Organized tool modules
│       ├── corpus/              # Corpus management tools
│       └── documents/           # Document management tools
├── config.py                    # Configuration management
└── server_v2.py                 # Modern server entry point
```

**Tech Stack**: Python 3.12+, FastAPI, Google ADK, Vertex AI, Pydantic

## 🚀 Quick Start

### Prerequisites
- **Python 3.12+**
- **Node.js 18+** 
- **Google Cloud SDK** with `gcloud auth application-default login`
- **Environment Variables**: Copy `.env.example` to `.env` and configure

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

**Backend**:
```bash
cd app
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
python server_v2.py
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
make install              # Install all dependencies
make install-backend      # Install Python dependencies  
make install-frontend     # Install Node.js dependencies

# Development
make dev                  # Start both dev servers in parallel
make dev-backend          # Start Python backend only
make dev-frontend         # Start Next.js frontend only

# Code Quality
make lint                 # Run linting for both projects
make format               # Format code for both projects
make test                 # Run tests for both projects
make check                # Run all quality checks

# Build and Deployment
make build                # Build both projects for production
make deploy-adk           # Deploy to Google Agent Engine
make clean                # Clean build artifacts
make reset                # Reset to clean state

# Utilities
make status               # Show project health status
make export-requirements  # Export Python requirements
```

### Environment Commands
```bash
# Python Environment
source app/.venv/bin/activate  # Activate venv
deactivate                     # Deactivate venv

# Code Quality (Backend)
cd app
ruff check .              # Lint Python code
ruff format .             # Format Python code  
mypy .                    # Type checking
pytest                    # Run tests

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
# Required for all deployments
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1

# Optional configuration  
MODEL=gemini-2.5-flash              # ADK model
AGENT_NAME=rag-agent                # Agent deployment name
USE_MODERN_AGENT=true               # Use Built-in Planner (recommended)

# Development
NODE_ENV=development
PYTHON_ENV=development

# Agent Engine deployment
AGENT_ENGINE_PROJECT=your-ae-project
```

### Deployment Types

The system automatically detects the deployment environment:

1. **Local Development** (`localhost:8000`): Full development features
2. **Agent Engine**: Production deployment to Google's agent platform
3. **Cloud Run**: Scalable serverless deployment

Configuration is managed in `app/config.py` with automatic validation and environment detection.

## 🧠 Agent Architecture

### Modern Built-in Planner Approach
```python
# New: Built-in Planner (Recommended)
root_agent = LlmAgent(
    model="gemini-2.5-flash",
    planner=BuiltInPlanner(
        thinking_config=ThinkingConfig(include_thoughts=True)
    )
)
```

**Advantages**:
- ✅ Intelligent query planning and execution
- ✅ Better context understanding  
- ✅ Cleaner, more maintainable code
- ✅ Improved performance and reliability

### Legacy Tool-based Approach (Deprecated)
The system still supports the legacy tool-heavy approach via `USE_MODERN_AGENT=false`, but this is deprecated and will be removed in future versions.

## 📁 File Structure Guide

### Key Files and Their Purposes

#### Frontend
- `nextjs/src/features/chat/components/ChatInterface.tsx` - Main chat component
- `nextjs/src/services/api/handlers/` - Environment-specific API handlers
- `nextjs/src/shared/config/environment.ts` - Environment detection logic
- `nextjs/src/types/index.ts` - TypeScript type definitions

#### Backend  
- `app/server_v2.py` - Modern server entry point
- `app/api/app.py` - FastAPI application factory
- `app/rag_agent/core/agent.py` - Consolidated ADK agent
- `app/rag_agent/services/session_service.py` - Session management
- `app/config.py` - Configuration management

#### Development
- `Makefile` - Professional development workflow
- `app/pyproject.toml` - Modern Python project configuration
- `app/requirements.txt` - Production dependencies
- `app/requirements-dev.txt` - Development dependencies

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
- **Component Architecture**: Feature-based organization with shared components
- **Type Safety**: Comprehensive TypeScript with strict configuration
- **Streaming**: Advanced SSE implementation with proper error handling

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
- **Python**: `ruff` (linting + formatting), `mypy` (type checking), `pytest` (testing)
- **TypeScript**: ESLint, Prettier, TypeScript compiler
- **Pre-commit**: Automated code quality checks

### Testing Strategy
```bash
# Backend tests
cd app && pytest tests/ -v --cov=rag_agent

# Frontend tests (when implemented)  
cd nextjs && npm run test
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

**Module Import Errors**:
```bash
# Backend
cd app && source .venv/bin/activate

# Frontend  
cd nextjs && npm install
```

**Port Conflicts**:
- Backend runs on `:8000`
- Frontend runs on `:3000`
- Check `lsof -i :8000` and `lsof -i :3000`

### Development Tips

1. **Use the Makefile** - It handles most common tasks automatically
2. **Check logs** - Both servers provide detailed logging
3. **Environment Variables** - Ensure `.env` is configured correctly
4. **CORS Issues** - Frontend URLs are pre-configured in backend
5. **Type Errors** - Run `make lint` to catch issues early

## 📈 Performance Optimization

### Backend
- **Built-in Planner**: More efficient than tool-heavy approach
- **Session Caching**: InMemoryRunner with session persistence
- **Connection Pooling**: Vertex AI client connection optimization

### Frontend  
- **Code Splitting**: Next.js automatic optimization
- **SSR/SSG**: Server-side rendering where beneficial
- **Streaming**: Efficient real-time chat experience

## 🔮 Future Enhancements

- [ ] Dark mode implementation
- [ ] Advanced RAG corpus management UI
- [ ] Comprehensive test suite  
- [ ] Docker containerization
- [ ] Kubernetes deployment manifests
- [ ] Performance monitoring and analytics

---

## 📞 Getting Help

- **Issues**: Check console logs and network requests
- **Documentation**: This file covers most scenarios
- **API Docs**: Visit `http://localhost:8000/docs` when running locally
- **Architecture Questions**: Review the organized code structure in `/src/features/` and `/app/api/`