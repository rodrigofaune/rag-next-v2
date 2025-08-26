"""
Configuration settings for the RAG Agent.

These settings are used by the various RAG tools.
Vertex AI initialization is performed in the package's __init__.py
"""

import os
from enum import Enum
from dotenv import load_dotenv

# Load environment variables (this is redundant if __init__.py is imported first,
# but included for safety when importing config directly)
load_dotenv()

class DeploymentType(Enum):
    DEVELOPMENT = "development"
    PRODUCTION = "production"

class Config:
    """Configuration class for RAG Agent"""
    
    def __init__(self):
        # Vertex AI settings
        self.project_id = os.environ.get("GOOGLE_CLOUD_PROJECT")
        self.location = os.environ.get("GOOGLE_CLOUD_LOCATION", "us-central1")
        
        # Agent settings
        self.internal_agent_name = os.environ.get("AGENT_NAME", "rag_agent")
        self.model = os.environ.get("MODEL", "gemini-2.5-flash")
        
        # Deployment configuration
        deployment_env = os.environ.get("PYTHON_ENV", "development")
        self.deployment_type = DeploymentType.DEVELOPMENT if deployment_env == "development" else DeploymentType.PRODUCTION
        
        # RAG settings
        self.chunk_size = int(os.environ.get("CHUNK_SIZE", "512"))
        self.chunk_overlap = int(os.environ.get("CHUNK_OVERLAP", "100"))
        self.top_k = int(os.environ.get("TOP_K", "3"))
        self.distance_threshold = float(os.environ.get("DISTANCE_THRESHOLD", "0.5"))
        self.embedding_model = os.environ.get("EMBEDDING_MODEL", "publishers/google/models/text-embedding-005")
        self.embedding_requests_per_min = int(os.environ.get("EMBEDDING_REQUESTS_PER_MIN", "1000"))
    
    def get_vertex_ai_config(self):
        """Get Vertex AI configuration dictionary"""
        config_dict = {}
        
        if self.project_id:
            config_dict["project"] = self.project_id
        if self.location:
            config_dict["location"] = self.location
            
        return config_dict
    
    def validate(self):
        """Validate required configuration"""
        if not self.project_id:
            raise ValueError("GOOGLE_CLOUD_PROJECT environment variable is required")
        if not self.location:
            raise ValueError("GOOGLE_CLOUD_LOCATION environment variable is required")
        
        return True

# Create global config instance
config = Config()

# Legacy constants for backward compatibility
PROJECT_ID = config.project_id
LOCATION = config.location
DEFAULT_CHUNK_SIZE = config.chunk_size
DEFAULT_CHUNK_OVERLAP = config.chunk_overlap
DEFAULT_TOP_K = config.top_k
DEFAULT_DISTANCE_THRESHOLD = config.distance_threshold
DEFAULT_EMBEDDING_MODEL = config.embedding_model
DEFAULT_EMBEDDING_REQUESTS_PER_MIN = config.embedding_requests_per_min