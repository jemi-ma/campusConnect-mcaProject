# Backend Environment Setup

## Important: Add API Key to Your .env File

The Mistral API key has been configured in `env.example`, but you need to add it to your actual `.env` file.

### Steps:

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create or edit `.env` file:**
   ```bash
   # If .env doesn't exist, copy from env.example
   cp env.example .env
   
   # Or create new .env file
   ```

3. **Add the Mistral API key:**
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   MISTRAL_API_KEY=o6LvLyc3kLg7y4mqdmaA4LId98k3GFyx
   ```

4. **Restart your backend server:**
   ```bash
   npm run dev
   ```

## Chatbot Configuration

The chatbot is now configured to:
- ✅ **ONLY respond about CampusConnect platform**
- ✅ Redirect off-topic questions politely
- ✅ Focus on: tasks, skills, portfolio, points, badges, leaderboard
- ✅ Use lower temperature (0.3) for more focused responses
- ✅ Limit responses to 300 tokens for concise answers

## Testing

1. Start your backend server
2. Go to Student Dashboard
3. Click the floating chat button
4. Try asking:
   - "What tasks are available?"
   - "How do I earn points?"
   - "Tell me about my portfolio"
   - "What is CampusConnect?" (should work)
   - "What's the weather?" (should redirect to CampusConnect topics)

The chatbot will now strictly focus on CampusConnect platform features only!


