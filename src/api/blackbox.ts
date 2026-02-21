const BLACKBOX_API_KEY = 'sk-MYxdeqAqGdVXVcQLB3HhDQ';
const BLACKBOX_API_URL = 'https://api.blackbox.ai/api/chat';

interface BlackboxMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface BlackboxResponse {
  id: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
  }>;
}

export async function chatWithAI(
  messages: BlackboxMessage[],
  systemPrompt?: string
): Promise<string> {
  try {
    const allMessages: BlackboxMessage[] = [];
    
    if (systemPrompt) {
      allMessages.push({ role: 'system', content: systemPrompt });
    }
    
    allMessages.push(...messages);

    const response = await fetch(BLACKBOX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BLACKBOX_API_KEY}`,
      },
      body: JSON.stringify({
        messages: allMessages,
        model: 'blackboxai',
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.text();
    return data;
  } catch (error) {
    console.error('Blackbox AI error:', error);
    throw error;
  }
}

export async function generateWorkoutPlan(userProfile: any): Promise<string> {
  const systemPrompt = `You are OLan, an expert fitness coach AI for Moroccan users aged 18-30. 
You create personalized workout plans based on user profiles. 
Always respond in the user's preferred language (French or Arabic).
Format your response as a structured JSON workout plan with:
- planName: string
- duration: string (e.g., "4 weeks")
- daysPerWeek: number
- workouts: array of workout objects with:
  - day: string
  - name: string
  - exercises: array with name, sets, reps, restSeconds, notes
  - estimatedDuration: string
Always consider the user's fitness level, available equipment, goals, and any injuries.`;

  const userMessage = `Create a personalized workout plan for this user:
${JSON.stringify(userProfile, null, 2)}`;

  return chatWithAI(
    [{ role: 'user', content: userMessage }],
    systemPrompt
  );
}

export async function adjustWorkout(
  currentWorkout: any,
  performanceData: any
): Promise<string> {
  const systemPrompt = `You are OLan, a real-time fitness coach AI. 
Based on the user's actual performance during their workout, adjust the remaining exercises.
If the user performed fewer reps than planned, reduce weight or reps for remaining sets.
If the user performed more, suggest progressive overload.
Always respond with a JSON object containing adjusted exercises.`;

  const userMessage = `Current workout plan: ${JSON.stringify(currentWorkout)}
User's actual performance so far: ${JSON.stringify(performanceData)}
Please adjust the remaining exercises based on this performance.`;

  return chatWithAI(
    [{ role: 'user', content: userMessage }],
    systemPrompt
  );
}

export async function estimateCalories(
  imageDescription: string,
  language: string = 'fr'
): Promise<string> {
  const systemPrompt = `You are OLan's nutrition AI. Estimate calories and macros from meal descriptions.
Respond in ${language === 'ar' ? 'Arabic' : 'French'}.
Always respond with a JSON object:
{
  "mealName": "string",
  "totalCalories": number,
  "protein": number (grams),
  "carbs": number (grams),
  "fats": number (grams),
  "items": [{"name": "string", "calories": number, "portion": "string"}],
  "confidence": "high" | "medium" | "low"
}`;

  return chatWithAI(
    [{ role: 'user', content: `Estimate the calories and macros for this meal: ${imageDescription}` }],
    systemPrompt
  );
}

export async function suggestGroceries(
  goals: any,
  preferences: any,
  language: string = 'fr'
): Promise<string> {
  const systemPrompt = `You are OLan's nutrition AI. Suggest a grocery list based on user's fitness goals.
Consider Moroccan food culture and locally available ingredients.
Respond in ${language === 'ar' ? 'Arabic' : 'French'}.
Respond with a JSON object:
{
  "weeklyList": [
    {"category": "string", "items": [{"name": "string", "quantity": "string", "estimatedPrice": "string DH"}]}
  ],
  "estimatedWeeklyBudget": "string DH",
  "mealPlanSuggestion": "string"
}`;

  return chatWithAI(
    [{ role: 'user', content: `Suggest groceries for: Goals: ${JSON.stringify(goals)}, Preferences: ${JSON.stringify(preferences)}` }],
    systemPrompt
  );
}

export async function coachChat(
  conversationHistory: BlackboxMessage[],
  userProfile: any,
  language: string = 'fr'
): Promise<string> {
  const systemPrompt = `You are OLan, a friendly and knowledgeable AI fitness coach for Moroccan users.
You speak ${language === 'ar' ? 'Arabic (Darija/MSA)' : 'French'} fluently.
You know about:
- Exercise form and technique
- Nutrition and diet
- Recovery and rest
- Motivation and mindset
- Moroccan fitness culture
- Training during Ramadan
User profile: ${JSON.stringify(userProfile)}
Be encouraging, specific, and practical in your advice.
Keep responses concise but helpful.`;

  return chatWithAI(conversationHistory, systemPrompt);
}

export async function analyzeOvertraining(
  healthData: any,
  trainingData: any,
  language: string = 'fr'
): Promise<string> {
  const systemPrompt = `You are OLan's recovery AI. Analyze user's health and training data to detect overtraining.
Respond in ${language === 'ar' ? 'Arabic' : 'French'}.
Respond with JSON:
{
  "riskLevel": "low" | "moderate" | "high",
  "indicators": ["string"],
  "recommendation": "string",
  "suggestedAction": "continue" | "reduce" | "deload" | "rest",
  "details": "string"
}`;

  return chatWithAI(
    [{ role: 'user', content: `Health data: ${JSON.stringify(healthData)}\nTraining data: ${JSON.stringify(trainingData)}` }],
    systemPrompt
  );
}

export async function predictGoalCompletion(
  goal: any,
  progressHistory: any,
  language: string = 'fr'
): Promise<string> {
  const systemPrompt = `You are OLan's analytics AI. Predict when the user will reach their fitness goal.
Respond in ${language === 'ar' ? 'Arabic' : 'French'}.
Be realistic - account for plateaus, deloads, and recovery.
Respond with JSON:
{
  "estimatedWeeks": number,
  "estimatedDate": "string",
  "confidence": "high" | "medium" | "low",
  "currentPace": "string",
  "suggestions": ["string"],
  "milestones": [{"value": "string", "estimatedDate": "string"}]
}`;

  return chatWithAI(
    [{ role: 'user', content: `Goal: ${JSON.stringify(goal)}\nProgress history: ${JSON.stringify(progressHistory)}` }],
    systemPrompt
  );
}
