"""
Modern Vertex AI RAG Agent Package

A modernized implementation using Google Agent Development Kit (ADK) with Built-in Planner
for intelligent document retrieval and management.
"""

import os
import sys
from pathlib import Path

# Add the parent directory to sys.path for config import
parent_dir = Path(__file__).parent.parent
sys.path.insert(0, str(parent_dir))

# Import and initialize configuration
try:
    from config import config
    
    # Initialize Vertex AI with validated configuration
    import vertexai
    vertexai.init(**config.get_vertex_ai_config())
    
    print(f"✅ Vertex AI initialized successfully")
    print(f"📊 Project: {config.project_id}, Location: {config.location}")
    
except Exception as e:
    print(f"❌ Failed to initialize Vertex AI: {str(e)}")
    print("Please check your configuration and Google Cloud credentials.")
    # Don't fail completely - allow import to continue for development
    config = None

# Import the agent after initialization
try:
    from . import agent
    print(f"✅ RAG Agent loaded successfully")
except ImportError as e:
    print(f"❌ Failed to load RAG Agent: {str(e)}")
    raise

# Package metadata
__version__ = "2.0.0"
__author__ = "RAG Chat Team"
__description__ = "Modern Vertex AI RAG Agent with ADK Built-in Planner"

# Public API
__all__ = [
    "agent",
    "config",
]