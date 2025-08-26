"""
Health check and system status endpoints
"""

from fastapi import APIRouter
from ..models import HealthResponse

router = APIRouter(tags=["Health"])

@router.get("/", response_model=HealthResponse)
async def root():
    """Health check endpoint"""
    return HealthResponse(
        status="ok",
        message="RAG Agent API is running"
    )

@router.get("/health", response_model=HealthResponse)
async def health():
    """Detailed health check endpoint"""
    return HealthResponse(
        status="healthy",
        agent="rag_agent_ready"
    )

@router.options("/{full_path:path}")
async def options_handler(full_path: str):
    """Handle OPTIONS requests for CORS preflight"""
    return {"message": "OK"}