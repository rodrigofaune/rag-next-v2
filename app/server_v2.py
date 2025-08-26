#!/usr/bin/env python3
"""
Modern FastAPI Server Entry Point

This replaces the monolithic server.py with a clean, modular architecture
using the new organized API structure.
"""

import uvicorn
from api.app import create_app

# Create the FastAPI application
app = create_app()

def main():
    """Main server entry point"""
    print("🚀 Starting RAG Agent FastAPI Server v2.0...")
    print("📍 Server will be available at: http://localhost:8000")
    print("📖 API documentation at: http://localhost:8000/docs")
    print("🔄 ReDoc documentation at: http://localhost:8000/redoc")
    
    uvicorn.run(
        "server_v2:app",  # Import string for reload support
        host="0.0.0.0", 
        port=8000,
        reload=True,  # Enable auto-reload during development
        log_level="info"
    )

if __name__ == "__main__":
    main()