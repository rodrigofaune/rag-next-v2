"""
Session management endpoints
"""

from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from ..models import FlexibleRequest, AgentResponse, ADKResponse, SessionListResponse, SessionResponse
from ...rag_agent.services.session_service import SessionService

router = APIRouter(prefix="/apps/rag_agent", tags=["Sessions"])

# Global session service instance
session_service = SessionService()

@router.get("/sessions", response_model=SessionListResponse)
async def list_sessions():
    """List all active sessions"""
    sessions = session_service.list_sessions()
    session_keys = [f"{s.user_id}_{s.session_id}" for s in sessions]
    
    return SessionListResponse(
        sessions=session_keys,
        total=len(sessions)
    )

@router.get("/users/{user_id}/sessions/{session_id}", response_model=SessionResponse)
async def get_session(user_id: str, session_id: str):
    """Get session history for a specific user and session"""
    session = session_service.get_session(user_id, session_id)
    
    if not session:
        return SessionResponse(
            user_id=user_id,
            session_id=session_id,
            messages=[]
        )
    
    # Convert messages to dict format
    messages = [
        {
            "user": msg.content if msg.role == "user" else "",
            "agent": msg.content if msg.role == "model" else "",
            "timestamp": msg.timestamp.isoformat()
        }
        for msg in session.messages
    ]
    
    return SessionResponse(
        user_id=user_id,
        session_id=session_id,
        messages=messages
    )

@router.delete("/users/{user_id}/sessions/{session_id}")
async def delete_session(user_id: str, session_id: str):
    """Delete a specific session"""
    deleted = session_service.delete_session(user_id, session_id)
    
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return {"message": f"Session {session_id} for user {user_id} deleted"}

@router.post("/users/{user_id}/sessions/{session_id}")
async def post_to_session(user_id: str, session_id: str, request: FlexibleRequest):
    """
    Post a message to a specific session
    Handles both ADK state requests and regular chat messages
    """
    try:
        # Handle ADK state-only requests (initialization)
        if request.is_adk_state_request():
            print(f"ADK state request for session {user_id}_{session_id}")
            
            # Initialize session with state
            session = session_service.get_or_create_session(
                user_id=user_id,
                session_id=session_id,
                initial_context=request.state or {}
            )
            
            return ADKResponse(
                state=request.state or {},
                response="Session initialized successfully"
            )
        
        # Handle regular message requests
        message = request.get_message()
        
        if not message:
            raise HTTPException(
                status_code=400, 
                detail="No message found in request. Please provide 'message', 'text', 'query', or 'content' field."
            )
        
        # This endpoint delegates to the chat functionality
        # Import here to avoid circular imports
        from .chat import process_agent_message
        
        return await process_agent_message(user_id, session_id, message)
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in post_to_session: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")