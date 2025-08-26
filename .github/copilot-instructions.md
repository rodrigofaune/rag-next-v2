# AI Coding Instructions for RAG Chat v2

## Architecture Overview

This is a **modernized, production-ready RAG (Retrieval Augmented Generation) chat system** built with Google Agent Development Kit (ADK) + Next.js 15. The backend uses ADK's BuiltInPlanner for intelligent RAG operations with 8 specialized tools, while the frontend provides a modern chat interface with comprehensive environment-aware API communication.

### Key Components

- **Backend**: Single consolidated ADK agent (`app/agent.py`) with Built-in Planner and RAG tools package
- **Frontend**: Next.js 15 + React 19 + TypeScript with advanced streaming and component architecture
- **Package Management**: UV for fast Python dependency management, npm for Node.js
- **Development**: Comprehensive Makefile with parallel workflows and live reloading
- **Deployment**: Local development, Google Agent Engine, and Cloud Run with auto-detection

## Critical Development Patterns

### 1. ADK Agent Architecture

The core agent is in `app/agent.py` using BuiltInPlanner:

```python
root_agent = LlmAgent(
    name="RagAgent",
    model="gemini-2.5-flash",
    planner=BuiltInPlanner(thinking_config=genai_types.ThinkingConfig(include_thoughts=True)),
    tools=[rag_query, list_corpora, create_corpus, ...]
)
```

- **Always use ADK patterns** - don't create FastAPI routes manually
- **Tools are in `app/tools/`** - each file exports one ADK tool function
- **Configuration in `app/config.py`** with environment auto-detection

### 2. Multi-Environment Frontend Architecture

Environment detection happens in `nextjs/src/lib/config.ts` and `nextjs/src/lib/client-config.ts`:

```typescript
function detectDeploymentType(): "local" | "agent_engine" | "cloud_run";
```

- **API handlers in `nextjs/src/lib/handlers/`** - environment-specific logic with advanced error handling
- **Streaming utilities in `nextjs/src/lib/streaming/`** - SSE connection management and parsing
- **Config precedence**: Local → Agent Engine → Cloud Run
- **Component architecture**: Feature-based organization in `nextjs/src/components/chat/`
- **Always test environment detection** when changing API calls

### 3. UV-First Python Workflow

Use UV for all Python operations:

```bash
uv sync                    # Install/sync dependencies
uv add package-name        # Add dependency
uv run adk api_server app  # Run ADK server
```

- **Never use pip directly** - UV manages the virtual environment
- **Dependencies in `pyproject.toml`** with `google-adk` as core
- **Deployment uses `uv export`** for requirements generation

## Essential Commands

### Development (use Makefile)

```bash
make install     # Setup both Python and Node dependencies
make dev         # Start both backend (port 8000) and frontend (port 3000)
make lint        # Run codespell, ruff, mypy for Python + ESLint for TS
make deploy-adk  # Deploy to Google Agent Engine
```

### Manual Backend

```bash
uv run adk api_server app --allow_origins="*"  # Start ADK server
uv run adk web --port 8501                     # Start ADK web interface
```

### Frontend

```bash
cd nextjs && npm run dev    # Next.js dev server
cd nextjs && npm run build  # Production build
```

## Code Organization Principles

### Backend (`app/`)

- **`agent.py`**: Single consolidated ADK agent with BuiltInPlanner
- **`tools/`**: Each file = one ADK tool (e.g., `rag_query.py`, `create_corpus.py`)
- **`config.py`**: Environment detection + Vertex AI auto-setup
- **No FastAPI routes** - ADK handles all API endpoints automatically

### Frontend (`nextjs/src/`)

- **`app/`**: Next.js App Router with API routes and layouts
- **`lib/config.ts` + `lib/client-config.ts`**: Environment detection and API endpoint configuration
- **`lib/handlers/`**: Environment-specific API communication logic with error handling
- **`lib/streaming/`**: Advanced SSE streaming implementation (connection manager, parsers, processors)
- **`components/chat/`**: 15+ Chat UI components with TypeScript + Radix UI
- **`components/ui/`**: Reusable Radix UI components (badges, buttons, cards, dialogs, inputs, etc.)
- **`hooks/`**: React hooks for backend health, messages, sessions, and streaming

## Integration Points & Data Flow

### ADK ↔ Frontend Communication

1. **ADK exposes standardized endpoints** (`/run_sse` primary, plus health checks)
2. **Frontend detects environment** and routes API calls accordingly via handlers
3. **Advanced streaming via SSE** using custom streaming utilities with connection management
4. **Session management** through ADK's user/session paradigm with state persistence
5. **Error handling** with comprehensive retry logic and connection recovery

### RAG Tool Chain

1. **User query** → ADK BuiltInPlanner analyzes intent with thinking included
2. **Planner decides** which of the 8 specialized tools to use (rag_query, create_corpus, add_data, etc.)
3. **Tools execute** Vertex AI RAG operations with error handling
4. **Response synthesis** through ADK's planning system with structured output
5. **8 Available Tools**: rag_query, list_corpora, create_corpus, add_data, get_corpus_info, delete_corpus, delete_document, bulk_upload_drive

## Critical Gotchas

### Environment Setup

- **Always run `gcloud auth application-default login`** before development
- **US-Central1 required** - Brazil regions don't support RAG yet
- **CORS is pre-configured** in ADK server startup with `--allow_origins="*"`

### Deployment Specifics

- **Agent Engine deployment** auto-generates `requirements.txt` via `uv export`
- **Local development** uses hot reload for both backend and frontend
- **Environment variables** are detected automatically, not required for local dev

### Common Mistakes to Avoid

- **Don't create FastAPI routes** - ADK provides endpoints automatically
- **Don't use pip** - UV manages the entire Python environment
- **Don't hardcode API URLs** - use environment detection in `config.ts`
- **Always check tools output** when debugging RAG operations

## File-Specific Patterns

When editing:

- **`app/tools/*.py`**: Follow ADK tool function signature patterns with comprehensive error handling
- **`nextjs/src/lib/config.ts` + `client-config.ts`**: Update environment detection logic carefully
- **`nextjs/src/lib/handlers/`**: Modify environment-specific API handlers with proper error handling
- **`nextjs/src/lib/streaming/`**: Update SSE streaming logic and connection management
- **`nextjs/src/components/chat/`**: Maintain component architecture patterns with TypeScript
- **`app/agent.py`**: Modify agent instruction or add/remove tools from the 8 available tools
- **`Makefile`**: Add new development workflows with proper parallel execution

## Testing Strategy

- **Backend**: Use `uv run pytest` (setup in progress)
- **Frontend**: Jest + Testing Library configured in `nextjs/`
- **Integration**: Use `make dev` + manual testing with both servers running
