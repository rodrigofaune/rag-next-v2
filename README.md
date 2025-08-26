# RAG Chat v2.0

**A modernized, production-ready RAG system built with Google Agent Development Kit (ADK) and Next.js**

[![Python 3.12+](https://img.shields.io/badge/python-3.12+-blue.svg)](https://www.python.org/downloads/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)](https://www.typescriptlang.org/)

## 🎯 Overview

RAG Chat v2.0 is a comprehensive Retrieval-Augmented Generation chat system featuring:

- **🏗️ Modern Architecture**: Next.js 15 + React 19 + TypeScript frontend with organized Python backend
- **🧠 Built-in Planner**: ADK agent using intelligent planning for enhanced chat experience  
- **⚡ UV Package Management**: Fast, modern Python dependency management with uv
- **🎯 Streamlined Development**: Comprehensive Makefile with parallel development workflows
- **🚀 Multi-Deployment**: Supports local development, Agent Engine, and Cloud Run deployment
- **🔧 Developer Experience**: Live reloading, type checking, linting, and automated code quality

## 🏛️ Architecture

### Frontend (`/nextjs/`)
```
nextjs/
├── src/
│   ├── app/                     # Next.js App Router
│   ├── components/chat/         # Chat UI components (15+ components)
│   ├── hooks/                   # React hooks (useBackendHealth, useStreaming, etc.)
│   ├── lib/                     # Utilities and services
│   │   ├── handlers/            # Environment-specific API handlers
│   │   └── streaming/           # SSE streaming implementation
│   └── types/                   # TypeScript type definitions
```

**Tech Stack**: Next.js 15, React 19, TypeScript, Tailwind CSS, Radix UI, Server-Sent Events

### Backend (`/app/`)
```
app/
├── agent.py                     # Single ADK agent with Built-in Planner
├── config.py                    # Smart configuration with environment auto-detection
├── tools/                       # RAG agent tools package (8 specialized tools)
│   ├── rag_query.py             # Core RAG functionality
│   ├── create_corpus.py         # Corpus management
│   ├── add_data.py              # Document ingestion
│   └── ...                      # Additional RAG tools
```

**Tech Stack**: Python 3.12+, UV package manager, Google ADK, Vertex AI, Built-in Planner

## 🚀 Quick Start

### Prerequisites
- **Python 3.12+**
- **Node.js 18+** 
- **uv** (Auto-installed by Makefile if missing)
- **Google Cloud SDK** with `gcloud auth application-default login`

### Development Setup

#### Option 1: Using Makefile (Recommended)
```bash
# Install all dependencies
make install

# Start both frontend and backend development servers
make dev

# Run code quality checks
make lint
```

#### Option 2: Manual Setup

**Backend**:
```bash
uv sync
uv run adk api_server app --allow_origins="*"
```

**Frontend**:
```bash
cd nextjs && npm install && npm run dev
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
make dev-backend          # Start ADK API server only (port 8000)
make dev-frontend         # Start Next.js frontend only (port 3000)
make adk-web              # Start ADK web interface (port 8501)

# Code Quality
make lint                 # Run comprehensive linting (codespell, ruff, mypy)

# Deployment
make deploy-adk           # Deploy to Google Agent Engine
```

### Manual Commands

**Python Environment (UV managed)**:
```bash
uv sync                   # Install/sync dependencies
uv add package-name       # Add new dependency
uv run command            # Run command in uv environment
```

**Code Quality**:
```bash
# Backend
uv run ruff check .       # Lint Python code
uv run ruff format .      # Format Python code  
uv run mypy .             # Type checking

# Frontend
cd nextjs && npm run lint              # Lint TypeScript/React
cd nextjs && npm run type-check        # TypeScript checking
cd nextjs && npm run build             # Production build
```

## ⚙️ Configuration

### Environment Variables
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
   - Full debugging and development features enabled

2. **Agent Engine Deployment**: 
   - Automated deployment via `make deploy-adk`
   - Requirements auto-generated with `uv export`
   - Production-optimized agent configuration

3. **Cloud Run Deployment**: 
   - Scalable serverless deployment
   - Container-based with automatic scaling

## 🧠 Agent Architecture

### Built-in Planner Implementation
```python
root_agent = LlmAgent(
    name="RagAgent",
    model="gemini-2.5-flash",
    planner=BuiltInPlanner(
        thinking_config=genai_types.ThinkingConfig(include_thoughts=True)
    ),
    tools=[
        rag_query, list_corpora, create_corpus, add_data, 
        get_corpus_info, delete_corpus, delete_document, bulk_upload_drive
    ],
    instruction="Intelligent Vertex AI RAG Agent with strategic planning capabilities"
)
```

**Key Features**:
- ✅ **Single Agent File**: Consolidated implementation in `app/agent.py`
- ✅ **Intelligent Planning**: Built-in Planner handles query understanding and execution
- ✅ **Strategic RAG Approach**: Document retrieval → synthesis → structured responses
- ✅ **Modular Tools**: 8 specialized RAG tools for comprehensive document management
- ✅ **Auto-Configuration**: Environment detection and Vertex AI auto-setup

## 🔄 API Endpoints

### ADK Agent API
```bash
POST /run_sse                     # ADK-compatible SSE endpoint (primary)
```

### Frontend API Routes
```bash
GET  /api/health                  # Backend health check
POST /api/run_sse                 # Frontend proxy to ADK agent
```

## 🎨 Frontend Features

### Modern React Patterns
- **Custom Hooks**: `useBackendHealth`, `useMessages`, `useSession`, `useStreaming`
- **Component Architecture**: Feature-based organization with chat components
- **Radix UI Integration**: Accessible, unstyled components with proper styling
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
- **Python**: `ruff` (linting + formatting), `mypy` (type checking), `codespell` (spelling)
- **TypeScript**: ESLint (Next.js config), TypeScript compiler, automatic formatting
- **Automation**: UV for Python deps, npm for Node.js deps, Makefile orchestration

### Testing Strategy
```bash
# Backend tests (to be implemented)
uv run pytest tests/ -v --cov=app

# Frontend tests
cd nextjs && npm run test           # Run tests
cd nextjs && npm run test:watch     # Watch mode
```

## 🚢 Deployment Guide

### Local Development
```bash
make dev                          # Both servers with hot reload
```

Access points:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **ADK Web Interface**: http://localhost:8501 (via `make adk-web`)

### Agent Engine Deployment
```bash
make deploy-adk                   # Deploy to Google Agent Engine
```

### Cloud Run Deployment
```bash
# Manual deployment
gcloud run deploy rag-chat-v2 --source . --region us-central1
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
```

**Dependency Conflicts**:
```bash
# Reset Python environment
uv sync --reinstall

# Reset Frontend dependencies
cd nextjs && rm -rf node_modules package-lock.json && npm install
```

**Port Conflicts**:
- Backend: `:8000` 
- Frontend: `:3000`
- ADK Web: `:8501`
- Check: `lsof -i :8000`, `lsof -i :3000`, `lsof -i :8501`

## 📈 Performance Features

### Backend Performance
- **Built-in Planner**: Intelligent query planning eliminates tool overhead
- **Consolidated Agent**: Single agent file reduces complexity
- **UV Package Management**: Faster installs and dependency resolution
- **Vertex AI Integration**: Optimized client configuration

### Frontend Performance  
- **Next.js 15**: Latest optimizations with React 19
- **App Router**: Efficient routing with streaming and suspense
- **Radix UI**: Lightweight, accessible components
- **Tailwind CSS**: Optimized CSS with automatic purging

## 🛠️ Development Tips

1. **Use the Makefile** - Handles most common tasks automatically
2. **Check logs** - Both servers provide detailed logging
3. **Environment Variables** - Configuration auto-detected
4. **CORS Issues** - Frontend URLs pre-configured in backend
5. **Type Errors** - Run `make lint` to catch issues early

## 📞 Getting Help

### Development Resources
- **Local API Docs**: `http://localhost:8000/docs` (FastAPI auto-generated)
- **ADK Web Interface**: `http://localhost:8501`
- **Frontend Dev Server**: `http://localhost:3000`

### Project Structure Navigation
- **Frontend Components**: `/nextjs/src/components/chat/`
- **Agent Logic**: `/app/agent.py`
- **RAG Tools**: `/app/tools/`
- **Configuration**: `/app/config.py`

## 📚 Additional Documentation

- **[CLAUDE.md](./CLAUDE.md)** - Claude Code development instructions
- **[ADK-DOC.md](./ADK-DOC.md)** - Comprehensive ADK framework reference
- **[app/README.md](./app/README.md)** - Backend implementation details
- **[nextjs/README.md](./nextjs/README.md)** - Frontend architecture guide

## 🔮 Future Enhancements

### Near Term (v2.1)
- [ ] Dark mode implementation 
- [ ] Comprehensive test suites
- [ ] Advanced corpus management UI
- [ ] User authentication and session persistence

### Medium Term (v2.5)
- [ ] Docker containerization
- [ ] Kubernetes deployment manifests
- [ ] Performance monitoring with OpenTelemetry
- [ ] Advanced RAG techniques (hybrid search, reranking)

### Long Term (v3.0)
- [ ] Microservices architecture
- [ ] Advanced analytics dashboard
- [ ] Plugin system for custom RAG tools
- [ ] Multi-tenant corpus isolation

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add some amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**RAG Chat v2.0** - Modernized RAG with Google ADK + Next.js 🚀