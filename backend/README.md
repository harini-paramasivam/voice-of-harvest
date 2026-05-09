# AI Crop Disease Prediction Backend

This backend provides AI-powered chatbot functionality for agricultural advice using Google Gemini API.

## Setup Instructions

### 1. Install Dependencies

For Node.js backend:
```bash
cd backend
npm install
```

For Python/Flask backend (alternative):
```bash
cd backend
pip install -r requirements.txt
```

### 2. Environment Configuration

Create a `.env` file in the backend directory:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

Get your Gemini API key from: https://makersuite.google.com/app/apikey

### 3. Run the Backend

For Node.js:
```bash
npm start
```

For Flask (if using Python):
```bash
python app.py
```

## API Endpoints

### POST /chat
AI chatbot endpoint for agricultural questions.

**Request Body:**
```json
{
  "message": "How to treat tomato blight?",
  "crop": "tomato",
  "disease": "blight",
  "confidence": "85%",
  "medicine": "Copper fungicide",
  "treatment": "Spray every 7-10 days"
}
```

**Response:**
```json
{
  "reply": "For treating tomato blight, apply copper-based fungicide every 7-10 days, ensure good air circulation, avoid overhead watering, and remove affected leaves immediately..."
}
```

### GET /health
Health check endpoint.

## Features

- ✅ Google Gemini AI integration
- ✅ Dynamic agricultural advice generation
- ✅ Context-aware responses based on crop disease predictions
- ✅ Comprehensive farming knowledge base
- ✅ Error handling and rate limiting
- ✅ CORS enabled for frontend integration

## Troubleshooting

1. **API Key Issues**: Ensure your Gemini API key is valid and has proper permissions
2. **Rate Limiting**: Free tier has usage limits; upgrade for higher limits
3. **CORS Errors**: Make sure frontend is calling the correct endpoint
4. **Static Responses**: If getting static responses, check that Gemini API is properly configured