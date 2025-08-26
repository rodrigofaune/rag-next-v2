"""
Chat and agent interaction endpoints
"""

from fastapi import APIRouter, HTTPException
from google.adk.runners import InMemoryRunner
from google.genai import types
from ..models import AgentRequest, AgentResponse, ADKRunRequest, ADKRunResponse, FlexibleRequest
from ...rag_agent.core.agent import root_agent
from ...rag_agent.services.session_service import SessionService

router = APIRouter(tags=["Chat"])

# Global components
APP_NAME = "rag_agent"
runner = InMemoryRunner(root_agent, app_name=APP_NAME)
session_service = SessionService()

async def process_agent_message(user_id: str, session_id: str, message: str) -> AgentResponse:
    """
    Process agent message - shared function for different endpoints
    """
    try:
        print(f"Processing message: {message}")
        
        # Ensure ADK session exists in the runner
        try:
            runner.session_service.get_session(
                app_name=APP_NAME, user_id=user_id, session_id=session_id
            )
        except Exception:
            print(f"Creating new ADK session for {user_id}/{session_id}")
            runner.session_service.create_session(
                app_name=APP_NAME, user_id=user_id, session_id=session_id
            )
        
        # Track in local session service
        session_service.get_or_create_session(user_id, session_id)
        
        # Create message content for ADK
        content = types.Content(
            role='user', 
            parts=[types.Part(text=message)]
        )
        
        # Run the agent using ADK InMemoryRunner
        events = runner.run_async(
            user_id=user_id,
            session_id=session_id, 
            new_message=content
        )
        
        # Process the response stream
        result = ""
        async for event in events:
            if event.is_final_response():
                if event.content and event.content.parts:
                    result = event.content.parts[0].text
                break
        
        if not result:
            result = "I'm sorry, I couldn't generate a response. Please try again."
        
        print(f"Agent response: {result}")
        
        # Store conversation in local session service
        session_service.add_message(user_id, session_id, "user", message)
        session_service.add_message(user_id, session_id, "model", result)
        
        return AgentResponse(
            response=result,
            user_id=user_id,
            session_id=session_id
        )
    
    except Exception as e:
        print(f"Error in process_agent_message: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Agent execution failed: {str(e)}")

@router.post("/chat", response_model=AgentResponse)
async def chat(request: AgentRequest):
    """
    Main chat endpoint for interacting with the RAG agent
    """
    user_id = request.user_id or "default_user"
    session_id = request.session_id or "default_session"
    
    return await process_agent_message(user_id, session_id, request.message)

@router.post("/run_sse", response_model=ADKRunResponse)
async def run_sse(request: ADKRunRequest):
    """
    ADK-compatible endpoint for running the agent
    This matches the format used by Google ADK api_server
    """
    try:
        print(f"ADK run_sse request: app={request.app_name}, user={request.user_id}, session={request.session_id}")
        
        # Extract message text from ADK format
        message_text = ""
        if request.new_message.parts:
            for part in request.new_message.parts:
                if "text" in part:
                    message_text += part["text"]
        
        if not message_text:
            raise HTTPException(status_code=400, detail="No text found in message parts")
        
        print(f"Extracted message: {message_text}")
        
        # Process the message using shared function
        response = await process_agent_message(
            request.user_id, 
            request.session_id, 
            message_text
        )
        
        # Create ADK-compatible response
        response_message = {
            "role": "model",
            "parts": [{"text": response.response}]
        }
        
        # Get session context
        session = session_service.get_session(request.user_id, request.session_id)
        session_context = session.context if session else {}
        
        return ADKRunResponse(
            response_messages=[response_message],
            session_state=session_context
        )
        
    except Exception as e:
        print(f"Error in run_sse endpoint: {str(e)}")
        import traceback
        traceback.print_exc()
        
        # Return error in ADK format
        error_response = {
            "role": "model", 
            "parts": [{"text": f"Sorry, I encountered an error processing your request: {str(e)}"}]
        }
        
        return ADKRunResponse(
            response_messages=[error_response],
            session_state={}
        )