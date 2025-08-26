"""
Pydantic models for API requests and responses
"""

from pydantic import BaseModel
from typing import Dict, Any, Optional, List

# Request Models
class AgentRequest(BaseModel):
    """Standard agent request format"""
    message: str
    user_id: Optional[str] = None
    session_id: Optional[str] = None
    
    class Config:
        extra = "allow"

class FlexibleRequest(BaseModel):
    """Flexible request format supporting multiple field names"""
    message: Optional[str] = None
    text: Optional[str] = None
    query: Optional[str] = None
    content: Optional[str] = None
    user_id: Optional[str] = None
    session_id: Optional[str] = None
    state: Optional[Dict[str, Any]] = None
    
    class Config:
        extra = "allow"
    
    def get_message(self) -> str:
        """Extract message from any of the possible fields"""
        return self.message or self.text or self.query or self.content or ""
    
    def is_adk_state_request(self) -> bool:
        """Check if this is an ADK state-only request"""
        return (self.state is not None and 
                not any([self.message, self.text, self.query, self.content]))

class ADKMessage(BaseModel):
    """ADK message format"""
    role: str
    parts: List[Dict[str, str]]

class ADKRunRequest(BaseModel):
    """ADK run_sse request format"""
    app_name: str
    user_id: str
    session_id: str
    new_message: ADKMessage
    streaming: bool = False
    
    class Config:
        extra = "allow"

# Response Models
class AgentResponse(BaseModel):
    """Standard agent response format"""
    response: str
    user_id: Optional[str] = None
    session_id: Optional[str] = None

class ADKResponse(BaseModel):
    """ADK-compatible response format"""
    state: Dict[str, Any] = {}
    response: Optional[str] = None
    
    class Config:
        extra = "allow"

class ADKRunResponse(BaseModel):
    """ADK run_sse response format"""
    response_messages: List[Dict[str, Any]]
    session_state: Dict[str, Any] = {}
    
    class Config:
        extra = "allow"

class SessionListResponse(BaseModel):
    """Session list response"""
    sessions: List[str]
    total: int

class SessionResponse(BaseModel):
    """Single session response"""
    user_id: str
    session_id: str
    messages: List[Dict[str, Any]] = []

class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    message: Optional[str] = None
    agent: Optional[str] = None