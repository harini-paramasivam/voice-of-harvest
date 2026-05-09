#!/usr/bin/env python3
"""
Test script for Gemini API integration.
Run this to verify your API key and connection.
"""

import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

try:
    import google.generativeai as genai
    print("✅ google-generativeai library available")
except ImportError:
    print("❌ google-generativeai not installed. Run: pip install google-generativeai")
    sys.exit(1)

def test_gemini_api():
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        print("❌ GEMINI_API_KEY not found in environment variables")
        print("Please set your Gemini API key in the .env file")
        return False
    
    print(f"🔑 API Key found (length: {len(api_key)})")
    
    try:
        genai.configure(api_key=api_key)
        
        print("📋 Listing available models...")
        models = genai.list_models()
        available_models = [model.name for model in models if 'generateContent' in model.supported_generation_methods]
        print(f"Available models: {available_models}")
        
        if not available_models:
            print("❌ No models available for generateContent")
            return False
        
        # Use gemini-2.5-flash as default
        model_name = 'gemini-2.5-flash'
        print(f"🧪 Using model: {model_name}")
        
        model = genai.GenerativeModel(model_name)
        
        print("📤 Testing API connection...")
        response = model.generate_content("Hello, can you respond with just 'API test successful'?")
        
        if response and response.text:
            print("✅ API Response:", response.text.strip())
            return True
        else:
            print("❌ Empty response from API")
            return False
            
    except Exception as e:
        print(f"❌ API Error: {str(e)}")
        if "API_KEY" in str(e) or "403" in str(e):
            print("This usually means the API key is invalid or expired.")
            print("Get a new key from: https://makersuite.google.com/app/apikey")
        return False

if __name__ == "__main__":
    print("🧪 Testing Gemini API Integration")
    print("=" * 40)
    
    success = test_gemini_api()
    
    if success:
        print("\n🎉 Gemini API is working correctly!")
    else:
        print("\n💥 Gemini API test failed. Please check your setup.")
        sys.exit(1)