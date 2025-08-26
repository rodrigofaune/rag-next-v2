#!/usr/bin/env python3
"""
Agent Engine deployment wrapper for the RAG Agent.
This script prepares and deploys the agent to Google Cloud Agent Engine.
"""

import subprocess
import sys
import os
from pathlib import Path

from config import config


def export_requirements():
    """Export requirements for Agent Engine deployment."""
    print("📦 Exporting requirements for Agent Engine...")
    
    try:
        # Export requirements without hashes (Agent Engine requirement)
        result = subprocess.run(
            ["uv", "export", "--no-hashes"],
            capture_output=True,
            text=True,
            check=True
        )
        
        # Write to .requirements.txt (Agent Engine expects this format)
        requirements_file = Path(".requirements.txt")
        requirements_file.write_text(result.stdout)
        
        print(f"✅ Requirements exported to {requirements_file}")
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to export requirements: {e}")
        print("Falling back to pip freeze...")
        
        try:
            # Fallback to pip freeze
            result = subprocess.run(
                ["pip", "freeze"],
                capture_output=True,
                text=True,
                check=True
            )
            
            requirements_file = Path(".requirements.txt")
            requirements_file.write_text(result.stdout)
            
            print(f"✅ Requirements exported via pip freeze to {requirements_file}")
            return True
            
        except subprocess.CalledProcessError as e2:
            print(f"❌ Failed to export requirements via pip freeze: {e2}")
            return False
    
    except FileNotFoundError:
        print("❌ uv not found. Please install uv or use pip freeze manually.")
        return False


def validate_deployment():
    """Validate that the deployment configuration is correct."""
    print("🔍 Validating deployment configuration...")
    
    # Check required files exist
    required_files = [
        "rag_agent/__init__.py",
        "rag_agent/agent.py", 
        "config.py",
    ]
    
    missing_files = []
    for file_path in required_files:
        if not Path(file_path).exists():
            missing_files.append(file_path)
    
    if missing_files:
        print(f"❌ Missing required files: {missing_files}")
        return False
    
    # Validate configuration
    try:
        print(f"📊 Agent Configuration: {config}")
        
        if not config.project_id:
            print("❌ Missing project_id in configuration")
            return False
            
        if not config.location:
            print("❌ Missing location in configuration")
            return False
        
        print("✅ Configuration validation passed")
        return True
        
    except Exception as e:
        print(f"❌ Configuration validation failed: {e}")
        return False


def deploy_to_agent_engine():
    """Deploy the agent to Agent Engine."""
    print("🚀 Deploying to Agent Engine...")
    
    # Set environment variables for deployment
    deployment_env = {
        **os.environ,
        "GOOGLE_CLOUD_PROJECT": config.project_id,
        "GOOGLE_CLOUD_LOCATION": config.location,
        "MODEL": config.model,
        "AGENT_NAME": config.deployment_name,
        "USE_MODERN_AGENT": "true",  # Force modern agent for Agent Engine
    }
    
    try:
        # Deploy using gcloud (this would be the actual deployment command)
        # For now, we'll just validate and show what would be deployed
        
        print(f"📦 Would deploy agent '{config.deployment_name}' with configuration:")
        print(f"   - Project: {config.project_id}")
        print(f"   - Location: {config.location}")
        print(f"   - Model: {config.model}")
        print(f"   - Internal name: {config.internal_agent_name}")
        
        # In a real deployment, you would run something like:
        # gcloud ai agents create --config=agent_config.yaml
        
        print("✅ Deployment configuration ready")
        print("📝 To complete deployment, run the appropriate gcloud command")
        
        return True
        
    except Exception as e:
        print(f"❌ Deployment failed: {e}")
        return False


def main():
    """Main deployment script."""
    print("🌟 RAG Agent Deployment to Agent Engine")
    print("=" * 50)
    
    # Step 1: Export requirements
    if not export_requirements():
        print("❌ Requirements export failed. Deployment aborted.")
        sys.exit(1)
    
    # Step 2: Validate deployment configuration
    if not validate_deployment():
        print("❌ Deployment validation failed. Deployment aborted.")
        sys.exit(1)
    
    # Step 3: Deploy to Agent Engine
    if not deploy_to_agent_engine():
        print("❌ Deployment to Agent Engine failed.")
        sys.exit(1)
    
    print("=" * 50)
    print("🎉 Deployment process completed successfully!")
    
    # Display next steps
    print("\n📋 Next Steps:")
    print("1. Review the generated .requirements.txt file")
    print("2. Test the agent locally first: python -m rag_agent")
    print("3. Deploy using: gcloud ai agents create [options]")
    print("4. Monitor deployment status in Google Cloud Console")


if __name__ == "__main__":
    main()