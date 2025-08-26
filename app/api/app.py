"""
FastAPI Application Factory

Creates and configures the FastAPI application with proper middleware,
routes, and error handling.
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import traceback

from .routes import health_router, chat_router, sessions_router

def create_app() -> FastAPI:
    """Create and configure FastAPI application"""
    
    app = FastAPI(
        title="RAG Agent API",
        description="Modern API for interacting with the Vertex AI RAG Agent",
        version="2.0.0",
        docs_url="/docs",
        redoc_url="/redoc"
    )
    
    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:3000",  # Next.js dev server
            "http://127.0.0.1:3000",
            "http://localhost:3001",  # Alternative port
            "http://127.0.0.1:3001",
            "http://localhost:5173",  # Vite dev server (legacy)
            "http://127.0.0.1:5173",
        ],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )
    
    # Include routers
    app.include_router(health_router)
    app.include_router(chat_router)
    app.include_router(sessions_router)
    
    # Debug endpoints for development
    @app.post("/debug/request", tags=["Debug"])
    async def debug_request(request_data: dict):
        """Debug endpoint to see exactly what data is being sent"""
        print(f"DEBUG - Received request data: {request_data}")
        print(f"DEBUG - Request data type: {type(request_data)}")
        print(f"DEBUG - Request keys: {list(request_data.keys()) if isinstance(request_data, dict) else 'Not a dict'}")
        
        return {
            "received_data": request_data,
            "data_type": str(type(request_data)),
            "keys": list(request_data.keys()) if isinstance(request_data, dict) else None,
            "message": "Debug data received successfully"
        }
    
    @app.post("/debug/raw", tags=["Debug"])
    async def debug_raw_request(request: Request):
        """Debug endpoint to see raw request data"""
        try:
            body = await request.body()
            content_type = request.headers.get("content-type", "unknown")
            
            print(f"DEBUG RAW - Content-Type: {content_type}")
            print(f"DEBUG RAW - Body: {body}")
            
            # Try to parse as JSON
            try:
                import json
                parsed_json = json.loads(body.decode('utf-8'))
                print(f"DEBUG RAW - Parsed JSON: {parsed_json}")
            except:
                parsed_json = None
                print("DEBUG RAW - Could not parse as JSON")
            
            return {
                "content_type": content_type,
                "body_raw": body.decode('utf-8') if body else None,
                "body_parsed": parsed_json,
                "headers": dict(request.headers)
            }
        except Exception as e:
            print(f"DEBUG RAW - Error: {str(e)}")
            return {"error": str(e)}
    
    # Global exception handler
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        """Global exception handler for unhandled exceptions"""
        print(f"Global exception handler caught: {str(exc)}")
        traceback.print_exc()
        
        return JSONResponse(
            status_code=500,
            content={
                "error": "Internal server error",
                "detail": str(exc),
                "path": str(request.url)
            }
        )
    
    return app