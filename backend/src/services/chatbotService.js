// Using built-in fetch (Node 18+)

const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';

// Get API key dynamically to ensure dotenv has loaded
function getMistralApiKey() {
  return process.env.MISTRAL_API_KEY;
}

export async function initializeChatbot() {
  const apiKey = getMistralApiKey();
  if (apiKey) {
    console.log('✅ Chatbot service initialized with Mistral API');
    console.log(`   API Key: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`);
  } else {
    console.log('⚠️  Chatbot service initialized (fallback mode - no Mistral API key)');
    console.log('   Set MISTRAL_API_KEY in .env file to enable AI responses');
  }
}

export async function processChatMessage(userId, message, userContext = {}) {
  try {
    console.log(`\n📨 Chat from user ${userId}: "${message}"`);
    
    const apiKey = getMistralApiKey();
    
    // If Mistral API key is available, use it
    if (apiKey && apiKey.trim() !== '') {
      console.log('🤖 Using Mistral API...');
      const response = await generateMistralResponse(message, userContext, apiKey);
      console.log(`✅ Response: "${response.substring(0, 100)}..."`);
      return response;
    } else {
      console.log('⚠️  No API key found, using fallback responses');
      // Fallback to simple responses
      const response = await generateChatResponse(message);
      return response;
    }
  } catch (err) {
    console.error('❌ Error processing chat message:', err.message);
    console.error('   Stack:', err.stack);
    // Fallback to simple response on error
    const fallbackResponse = await generateChatResponse(message);
    console.log(`   Fallback response: "${fallbackResponse}"`);
    return fallbackResponse;
  }
}

async function generateMistralResponse(message, userContext = {}, apiKey) {
  try {
    const systemPrompt = `You are CampusConnect AI Assistant, an exclusive chatbot for the CampusConnect platform ONLY.

CRITICAL RULES:
- ONLY answer questions about CampusConnect platform features, tasks, skills, portfolio, points, badges, leaderboard, and platform-related topics
- DO NOT answer questions about general topics, other platforms, unrelated subjects, or anything outside CampusConnect
- If asked about something unrelated to CampusConnect, politely redirect: "I'm here to help with CampusConnect only. I can help you with tasks, skills, portfolio, points, badges, or platform features."
- Keep responses concise (2-3 sentences max)
- Be friendly but professional

CampusConnect Platform Features:
- Tasks: Faculty post tasks, students apply and complete them
- Skills: Students have skills, tasks require specific skills
- Portfolio: Shows verified completed tasks with points earned
- Points & Badges: Rewards for completing verified tasks
- Leaderboard: Rankings based on points and contributions
- Applications: Students apply to tasks, faculty review and select
- Feedback: Faculty provides ratings and feedback on student work

${userContext.name ? `Student name: ${userContext.name}.` : ''}
${userContext.skills?.length > 0 ? `Student skills: ${userContext.skills.join(', ')}.` : ''}

Remember: ONLY discuss CampusConnect platform. Redirect any off-topic questions politely.`;

    console.log('📤 Sending request to Mistral API...');
    const requestBody = {
      model: 'mistral-small',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: message
        }
      ],
      temperature: 0.3,
      max_tokens: 300
    };

    const response = await fetch(MISTRAL_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    console.log(`📥 Mistral API response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Mistral API error response:', errorText);
      throw new Error(`Mistral API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('✅ Mistral API response received');
    
    const aiResponse = data.choices?.[0]?.message?.content;
    if (!aiResponse) {
      console.error('❌ No response content in Mistral API response:', JSON.stringify(data));
      throw new Error('No response content from Mistral API');
    }
    
    return aiResponse;
  } catch (err) {
    console.error('❌ Error calling Mistral API:', err.message);
    if (err.message.includes('fetch')) {
      console.error('   Network error - check internet connection');
    }
    throw err;
  }
}

async function generateChatResponse(message) {
  const lowerMessage = message.toLowerCase();

  const responses = {
    'hello|hi|hey': 'Hello! I\'m the CampusConnect assistant. How can I help you today?',
    'help': 'I can help you with: finding tasks, understanding your profile, getting recommendations, and more. What would you like to know?',
    'tasks|find tasks': 'You can browse available tasks on the Tasks page. Use the "Recommended for Me" filter to see tasks matching your skills!',
    'points|rewards|badges': 'Complete verified tasks to earn points and badges. Check your portfolio to see your progress.',
    'portfolio': 'Your portfolio shows all verified tasks you\'ve completed with points earned and skills used.',
    'leaderboard': 'The leaderboard shows the top contributors. Complete more tasks to climb the rankings!',
  };

  for (const [keyword, response] of Object.entries(responses)) {
    if (keyword.split('|').some(k => lowerMessage.includes(k))) {
      return response;
    }
  }

  return 'I\'m not sure about that. Try asking about tasks, points, portfolio, or leaderboard!';
}

export async function getChatHistory(userId) {
  try {
    return [];
  } catch (err) {
    console.error('Error fetching chat history:', err);
    throw err;
  }
}
