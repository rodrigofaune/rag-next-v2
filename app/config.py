"""
Enhanced Configuration for Intelligent RAG Agent.

This file provides comprehensive configuration for the RAG Agent with BuiltInPlanner,
including Vertex AI settings, model configuration, and RAG-specific parameters.
"""

import os
from dataclasses import dataclass
from pathlib import Path

import google.auth
import vertexai
from dotenv import load_dotenv


# =============================================================================
# Environment Variable Loading
# =============================================================================

def load_environment_variables() -> None:
    """Load environment variables from .env file if it exists."""
    try:
        env_file = Path(__file__).parent.parent / ".env"  # Go up to project root
        if env_file.exists():
            load_dotenv(env_file)
            print(f"✅ Loaded environment variables from {env_file}")
        else:
            print(f"ℹ️  No .env file found at {env_file}")
            # Try to load from current directory as fallback
            if Path(".env").exists():
                load_dotenv()
                print("✅ Loaded environment variables from current directory")
    except ImportError:
        print("ℹ️  python-dotenv not installed, skipping .env file loading")


# =============================================================================
# Configuration Classes
# =============================================================================

@dataclass
class RagAgentConfiguration:
    """Enhanced configuration for the RAG Agent with intelligent planning capabilities."""

    # Agent Settings
    agent_name: str = "RagAgent"
    model: str = os.environ.get("MODEL", "gemini-2.5-flash")
    
    # Google Cloud Settings
    project_id: str | None = None
    location: str = "us-central1"
    staging_bucket: str | None = None

    # RAG-specific Settings
    default_chunk_size: int = 512
    default_chunk_overlap: int = 100
    default_top_k: int = 3
    default_distance_threshold: float = 0.5
    default_embedding_model: str = "publishers/google/models/text-embedding-005"
    default_embedding_requests_per_min: int = 1000

    def __post_init__(self) -> None:
        """Load environment variables and validate configuration."""
        
        # Load environment variables first
        load_environment_variables()

        # Configure Google Cloud settings
        self._configure_google_cloud()
        
        # Override RAG settings from environment if provided
        self._configure_rag_settings()

        print(f"✅ RAG Agent configuration initialized successfully")

    def _configure_google_cloud(self) -> None:
        """Configure Google Cloud project and location settings."""
        
        # Set project ID
        self.project_id = os.environ.get("GOOGLE_CLOUD_PROJECT")
        if not self.project_id:
            # Try fallback to gcloud default
            try:
                _, self.project_id = google.auth.default()
            except Exception:
                pass

        if not self.project_id:
            print("⚠️  Warning: GOOGLE_CLOUD_PROJECT not set. Some features may not work.")
            print("   Set it in your .env file or run: gcloud config set project YOUR_PROJECT_ID")

        # Set location
        self.location = os.environ.get("GOOGLE_CLOUD_LOCATION", self.location)
        
        # Set staging bucket (optional)
        self.staging_bucket = os.environ.get("GOOGLE_CLOUD_STAGING_BUCKET")

    def _configure_rag_settings(self) -> None:
        """Configure RAG-specific settings from environment variables."""
        
        # Override defaults with environment variables if provided
        self.default_chunk_size = int(os.environ.get("RAG_CHUNK_SIZE", self.default_chunk_size))
        self.default_chunk_overlap = int(os.environ.get("RAG_CHUNK_OVERLAP", self.default_chunk_overlap))
        self.default_top_k = int(os.environ.get("RAG_TOP_K", self.default_top_k))
        self.default_distance_threshold = float(os.environ.get("RAG_DISTANCE_THRESHOLD", self.default_distance_threshold))
        self.default_embedding_model = os.environ.get("RAG_EMBEDDING_MODEL", self.default_embedding_model)
        self.default_embedding_requests_per_min = int(os.environ.get("RAG_EMBEDDING_RPM", self.default_embedding_requests_per_min))

    @property
    def internal_agent_name(self) -> str:
        """Convert agent name to a valid Python identifier."""
        # Convert to valid identifier (replace spaces/hyphens with underscores)
        name = self.agent_name.replace("-", "_").replace(" ", "_")
        
        # Ensure it starts with a letter or underscore
        if not name[0].isalpha() and name[0] != "_":
            name = f"agent_{name}"
            
        return name


# =============================================================================
# Vertex AI Initialization
# =============================================================================

def initialize_vertex_ai(config: RagAgentConfiguration) -> None:
    """Initialize Vertex AI with the provided configuration."""
    
    if not config.project_id:
        print("⚠️  Skipping Vertex AI initialization - no project ID configured")
        return

    try:
        print(f"\n🔧 Initializing Vertex AI for RAG operations...")
        print(f"  Project: {config.project_id}")
        print(f"  Location: {config.location}")
        print(f"  Model: {config.model}")
        
        # Initialize Vertex AI
        if config.staging_bucket:
            vertexai.init(
                project=config.project_id,
                location=config.location,
                staging_bucket=config.staging_bucket,
            )
            print(f"  Staging Bucket: {config.staging_bucket}")
        else:
            vertexai.init(project=config.project_id, location=config.location)
            print(f"  Staging Bucket: Not configured")

        print(f"✅ Vertex AI initialized successfully!")

    except Exception as e:
        print(f"❌ Failed to initialize Vertex AI: {e}")
        print("\n🔧 Setup checklist:")
        print("  1. Set GOOGLE_CLOUD_PROJECT in .env file")
        print("  2. Run: gcloud auth application-default login")
        print("  3. Run: gcloud config set project YOUR_PROJECT_ID")
        print("  4. Enable required APIs in Google Cloud Console")


# =============================================================================
# Configuration Instance
# =============================================================================

# Create and initialize the main configuration
config = RagAgentConfiguration()

# Initialize Vertex AI
initialize_vertex_ai(config)

# Backward compatibility exports
PROJECT_ID = config.project_id
LOCATION = config.location
DEFAULT_CHUNK_SIZE = config.default_chunk_size
DEFAULT_CHUNK_OVERLAP = config.default_chunk_overlap
DEFAULT_TOP_K = config.default_top_k
DEFAULT_DISTANCE_THRESHOLD = config.default_distance_threshold
DEFAULT_EMBEDDING_MODEL = config.default_embedding_model
DEFAULT_EMBEDDING_REQUESTS_PER_MIN = config.default_embedding_requests_per_min

# Print configuration summary
print("\n📋 RAG Agent Configuration Summary:")
print(f"  Agent Name: {config.agent_name}")
print(f"  Internal Name: {config.internal_agent_name}")
print(f"  Model: {config.model}")
print(f"  Project: {config.project_id}")
print(f"  Location: {config.location}")
print(f"  Default Chunk Size: {config.default_chunk_size}")
print(f"  Default Top-K: {config.default_top_k}")
print("=" * 60)