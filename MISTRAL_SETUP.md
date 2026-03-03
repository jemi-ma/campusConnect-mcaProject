# Mistral API Chatbot Setup Guide

## Overview
The chatbot has been integrated into the Student Dashboard using Mistral API. It provides intelligent, context-aware responses to help students with tasks, skills, portfolio, and more.

## Setup Instructions

### 1. Get Mistral API Key
1. Go to [Mistral AI Platform](https://console.mistral.ai/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy the API key

### 2. Configure Backend
1. Open `backend/.env` file
2. Add your Mistral API key:
   ```
   MISTRAL_API_KEY=your_mistral_api_key_here
   ```
3. Save the file
4. Restart your backend server

### 3. Features

#### Backend (`backend/src/services/chatbotService.js`)
- ✅ Integrated Mistral API for intelligent responses
- ✅ Fallback to simple keyword matching if API key is not set
- ✅ User context awareness (name, skills, role)
- ✅ Custom system prompt for CampusConnect platform

#### Frontend (`frontend/src/components/ChatbotWidget.jsx`)
- ✅ Floating chatbot button in bottom-right corner
- ✅ Beautiful chat interface with animations
- ✅ Message history
- ✅ Typing indicators
- ✅ Smooth open/close animations
- ✅ Integrated into Student Dashboard

### 4. Usage

#### For Students:
1. Navigate to Student Dashboard
2. Click the floating chat button (bottom-right)
3. Start chatting with the AI assistant
4. Ask about:
   - Tasks and recommendations
   - Skill development
   - Portfolio building
   - Platform features
   - Career guidance

#### API Endpoint:
- **POST** `/api/ai/chat`
- **Body**: `{ "message": "your question" }`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ "response": "AI response text" }`

### 5. Models Available

The code uses `mistral-small` by default. You can change it in `backend/src/services/chatbotService.js`:

- `mistral-tiny` - Fastest, most cost-effective
- `mistral-small` - Balanced (default)
- `mistral-medium` - Best quality, slower

### 6. Fallback Mode

If `MISTRAL_API_KEY` is not set, the chatbot will use simple keyword matching:
- Still functional
- Limited responses
- No AI intelligence

### 7. Customization

#### Change System Prompt:
Edit `backend/src/services/chatbotService.js` → `generateMistralResponse()` function

#### Change Chatbot Appearance:
Edit `frontend/src/components/ChatbotWidget.jsx`

#### Change Model:
Edit `backend/src/services/chatbotService.js` → change `model: 'mistral-small'`

## Troubleshooting

### Chatbot not responding?
1. Check if `MISTRAL_API_KEY` is set in `.env`
2. Verify API key is valid
3. Check backend logs for errors
4. Ensure backend server is running

### API Errors?
- Check Mistral API status
- Verify API key permissions
- Check rate limits
- Review backend console for detailed errors

## Notes

- The chatbot uses user context (name, skills) for personalized responses
- Messages are not stored (stateless)
- API calls are made per message
- Consider implementing rate limiting for production


