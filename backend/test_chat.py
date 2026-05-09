#!/usr/bin/env python3
"""
Test the chat endpoint directly.
"""

import requests
import json
import os
from dotenv import load_dotenv

load_dotenv()

def test_chat_endpoint():
    # Test data
    payload = {
        "message": "Hello, what is crop rotation?",
        "crop": "rice",
        "disease": "blast"
    }
    
    try:
        response = requests.post('http://localhost:5000/chat', json=payload, timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Chat endpoint response:")
            print(json.dumps(data, indent=2))
            return True
        else:
            print(f"❌ HTTP {response.status_code}: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend. Make sure it's running on port 5000")
        return False
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return False

if __name__ == "__main__":
    print("🧪 Testing Chat Endpoint")
    print("=" * 30)
    test_chat_endpoint()