# RAG Chat v2 - Backend

**Google Agent Development Kit (ADK) implementation with Built-in Planner and RAG tools**

This backend provides a consolidated ADK agent with intelligent planning capabilities for comprehensive Retrieval-Augmented Generation operations using Google Cloud Vertex AI.

## 🏗️ Architecture

### Core Components

- **`agent.py`**: Single consolidated ADK agent with Built-in Planner
- **`config.py`**: Smart configuration with environment auto-detection  
- **`tools/`**: Package of 8 specialized RAG tools for document management
- **`pyproject.toml`**: Modern Python project configuration with ADK dependencies

### Agent Implementation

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

## 🛠️ RAG Tools Package

The `tools/` directory contains 8 specialized ADK tools:

### Core RAG Operations
- **`rag_query.py`**: Execute RAG queries against document corpora
- **`list_corpora.py`**: List all available document corpora
- **`get_corpus_info.py`**: Get detailed information about specific corpora

### Corpus Management  
- **`create_corpus.py`**: Create new document corpora
- **`delete_corpus.py`**: Delete existing corpora
- **`add_data.py`**: Add documents to existing corpora
- **`delete_document.py`**: Remove specific documents from corpora

### Bulk Operations
- **`bulk_upload_drive.py`**: Bulk upload documents from Google Drive
- **`utils.py`**: Shared utility functions for all tools

### Tool Function Pattern

All tools follow the ADK pattern with comprehensive error handling:

```python
def tool_function(param: str, tool_context: ToolContext) -> dict:
    """
    Clear description for the LLM about what this tool does.
    
    Args:
        param: Description of the parameter
        tool_context: ADK tool context for state and actions
        
    Returns:
        dict: Structured response with status and result
    """
    try:
        # Tool implementation
        result = perform_operation(param)
        return {"status": "success", "result": result}
    except Exception as e:
        return {"status": "error", "error": str(e)}
```

## ⚙️ Configuration

### Environment Auto-Detection

The `config.py` module provides intelligent environment detection:

```python
def detect_environment():
    """Auto-detect deployment environment"""
    if os.getenv("K_SERVICE"):
        return "cloud_run"
    elif os.getenv("VERTEX_PROJECT_ID"):
        return "vertex_ai"
    else:
        return "local"
```

### Required Environment Variables

```bash
# Google Cloud Configuration (Production)
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1

# Google AI Studio (Development)  
GOOGLE_API_KEY=your-api-key

# Agent Configuration
MODEL=gemini-2.5-flash              # ADK model (default)
AGENT_NAME=rag-agent                # Agent deployment name
```

### Auto-Configuration Features

- **Automatic Vertex AI setup** when Google Cloud credentials are detected
- **Fallback to Google AI Studio** for local development
- **Environment-specific optimizations** for deployment contexts
- **Validation and error handling** for missing configurations

## 🚀 Development

### Prerequisites

- **Python 3.12+**
- **UV package manager** (auto-installed via Makefile)
- **Google Cloud SDK** with authentication configured

### Setup

```bash
# Install dependencies
uv sync

# Run ADK API server
uv run adk api_server app --allow_origins="*"
```

### Development Commands

```bash
# Install/sync dependencies
uv sync

# Add new dependency
uv add package-name

# Run commands in UV environment
uv run <command>

# Code quality checks
uv run ruff check .      # Linting
uv run ruff format .     # Formatting  
uv run mypy .           # Type checking
uv run codespell        # Spell checking
```

## 🔄 API Endpoints

When running with `adk api_server`, the following endpoints are automatically available:

### Primary Endpoint
```bash
POST /run_sse           # Server-Sent Events streaming endpoint
```

### Health Checks
```bash
GET /health            # Basic health check
GET /docs              # FastAPI auto-generated documentation
```

### ADK Standard Endpoints
```bash
POST /run              # Standard ADK run endpoint
GET /sessions          # Session management
POST /sessions         # Create new sessions
```

## 🧠 Built-in Planner Features

### Intelligent Planning
- **Thinking included**: Transparent reasoning process with `include_thoughts=True`
- **Tool selection**: Smart selection from 8 available RAG tools
- **Strategic approach**: Document retrieval → synthesis → structured responses
- **Error handling**: Graceful handling of tool failures and retries

### Planning Process
1. **Query Analysis**: Understand user intent and requirements
2. **Tool Selection**: Choose appropriate tools from the RAG toolkit
3. **Execution Planning**: Determine optimal execution order
4. **Result Synthesis**: Combine tool outputs into coherent responses

## 🔍 Debugging and Monitoring

### Logging
The backend provides comprehensive logging for:
- Agent execution steps
- Tool invocations and results
- Error conditions and recovery
- Performance metrics

### ADK Web Interface
```bash
# Start ADK web interface for debugging
uv run adk web --port 8501
```

Access at `http://localhost:8501` for:
- Interactive agent testing
- Tool execution visualization  
- Session state inspection
- Performance monitoring

## 🚢 Deployment

### Local Development
```bash
# Start development server
uv run adk api_server app --allow_origins="*"
```

### Agent Engine Deployment
```bash
# Deploy to Google Agent Engine (from project root)
make deploy-adk
```

This automatically:
- Exports dependencies using `uv export`
- Generates `requirements.txt`
- Deploys to Agent Engine with proper configuration

### Cloud Run Deployment
```bash
# Manual Cloud Run deployment
gcloud run deploy rag-agent \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

## 🧪 Testing

### Unit Tests (In Development)
```bash
# Run tests when available
uv run pytest tests/ -v --cov=app
```

### Integration Testing
```bash
# Test with ADK web interface
uv run adk web --port 8501

# Test API endpoints
curl -X POST http://localhost:8000/run_sse \
  -H "Content-Type: application/json" \
  -d '{"message": "List available corpora"}'
```

## 🔧 Tool Development

### Adding New Tools

1. Create new tool file in `tools/`:
```python
# tools/new_tool.py
from google.adk.tools import ToolContext

def new_tool(param: str, tool_context: ToolContext) -> dict:
    """Description for the LLM."""
    # Implementation
    return {"status": "success", "result": "..."}
```

2. Import and add to agent:
```python
# agent.py
from .tools.new_tool import new_tool

tools = [rag_query, list_corpora, ..., new_tool]
```

### Tool Best Practices

- **Clear docstrings**: LLM uses these to understand tool purpose
- **Type hints**: Essential for proper ADK integration
- **Error handling**: Always return structured error responses
- **Tool context usage**: Leverage state and actions appropriately
- **No default parameters**: ADK requires explicit parameter specification

## 📈 Performance Optimization

### Backend Optimizations
- **Consolidated agent**: Single agent file reduces complexity
- **Built-in Planner**: Eliminates tool selection overhead
- **UV package management**: Faster dependency resolution
- **Vertex AI integration**: Optimized client configuration

### Monitoring Recommendations
- **Tool execution time**: Track performance of individual tools
- **Agent response time**: Monitor end-to-end response latency  
- **Error rates**: Track tool failures and recovery success
- **Memory usage**: Monitor state and session storage usage

## 🔗 Integration

### Frontend Integration
The backend is designed to work seamlessly with the Next.js frontend:

- **CORS configured**: Allows frontend connections
- **SSE streaming**: Real-time communication support
- **Environment detection**: Automatic configuration based on deployment
- **Error handling**: Structured error responses for frontend consumption

### External Integrations
- **Google Cloud Vertex AI**: Native RAG operations
- **Google Drive**: Bulk document upload capabilities
- **Document formats**: Support for various document types
- **Session persistence**: State management across interactions

## 🚨 Troubleshooting

### Common Issues

**Authentication Errors**:
```bash
# Ensure proper authentication
gcloud auth application-default login
gcloud config set project YOUR_PROJECT_ID
```

**Tool Import Errors**:
```bash
# Verify tool imports in agent.py
python -c "from app.tools import rag_query; print('OK')"
```

**Configuration Issues**:
```bash
# Check environment detection
uv run python -c "from app.config import detect_environment; print(detect_environment())"
```

**Port Conflicts**:
```bash
# Kill existing processes
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
```

### Debug Mode
```bash
# Run with debug logging
uv run adk api_server app --allow_origins="*" --log-level debug
```

---

For more information, see the [main project README](../README.md) and [CLAUDE.md](../CLAUDE.md) for development guidelines.