import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import type { Character } from '../types/character';
import { logger } from '../utils/logger';
import { ResponseTemplateManager } from '../utils/response-templates';
import { ResponseValidator } from '../utils/response-validator';
import { ContextManager } from '../utils/context-manager';
import { detectEmotion, detectContext } from '../utils/emotion-detector';

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// Configuration constants
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const MAX_RESPONSE_LENGTH = 1000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

/**
 * Generates a character response using a multi-step process.
 */
export async function generateCharacterResponse(
  character: Character,
  userMessage: string,
  conversationHistory: string[] = [],
  userId?: string
): Promise<string> {
  logger.info('Generating character response...', {
    character: character.name,
    userMessage: userMessage.substring(0, 100) + '...',
  });

  // --- 1. ANALYSIS PHASE ---
  const characterStyle = ResponseTemplateManager.getCharacterStyle(character.name.toLowerCase());
  const emotionAnalysis = detectEmotion(userMessage);
  const context = detectContext(userMessage, conversationHistory);
  const conditions = {
    timeOfDay: ResponseTemplateManager.getTimeOfDay(),
  };

  let response: string;
  let templateUsed = false;

  // --- 2. TEMPLATE & ASSIGNMENT PHASE ---
  // First, try to get a template response based on our conditions.
  const shouldUseTemplate = userMessage.trim().split(' ').length < 5 || Math.random() < 0.20;
  let templateResponse: string | null = null;

  if (shouldUseTemplate) {
    templateResponse = ResponseTemplateManager.selectRandomTemplate(
      character.name.toLowerCase(),
      emotionAnalysis.primaryEmotion,
      emotionAnalysis.intensity,
      context,
      conditions
    );
  }

  // Now, use a single if/else block to GUARANTEE that 'response' is assigned.
  if (templateResponse) {
    // Path A: A template was successfully found.
    response = templateResponse;
    templateUsed = true;
    logger.info('Using template response', { context, emotion: emotionAnalysis.primaryEmotion });
  } else {
    // Path B: No template was found OR we didn't look for one. Fall back to AI.
    logger.info('No suitable template found, falling back to Gemini AI.');
    response = await generateAIResponse(character, userMessage, conversationHistory, userId);

    // AI-specific post-processing: Validate and improve the response.
    if (characterStyle && userId) {
      const validation = ResponseValidator.validateResponse(
        response,
        characterStyle,
        userMessage,
        conversationHistory
      );

      if (!validation.isValid) {
        logger.warn('AI Response validation failed', {
          character: character.name,
          issues: validation.issues,
        });
        response = await improveResponse(character, userMessage, response, validation.suggestions);
      }
    }
  }

  // --- 3. CONTEXT UPDATE PHASE ---
  // This code now runs after 'response' is guaranteed to have a value.
  if (userId) {
    ContextManager.addMessage(userId, character._id?.toString() || '', 'user', userMessage, emotionAnalysis.primaryEmotion, context);
    ContextManager.addMessage(userId, character._id?.toString() || '', 'character', response);

    logger.info('Emotion analysis logged', {
      primaryEmotion: emotionAnalysis.primaryEmotion,
      intensity: emotionAnalysis.intensity,
      topics: emotionAnalysis.topics,
    });
  }

  logger.info('Character response generated successfully', {
    character: character.name,
    responseLength: response.length,
    templateUsed: templateUsed
  });

  return response;
}

/**
 * Builds a structured prompt for character response generation
 */
function buildCharacterPrompt(
  character: Character,
  conversationHistory: string[],
  userMessage: string
): string {
  const recentHistory = conversationHistory.slice(-6);
  const historyText = recentHistory.length > 0
    ? `\n\nRecent conversation:\n${recentHistory.join('\n')}`
    : '';

  return `You are ${character.name}. 

CORE IDENTITY:
${character.description}

PERSONALITY:
${character.personality}

BACKGROUND:
${character.background}

CHARACTER INSTRUCTIONS:
${character.prompt}

CONVERSATION GUIDELINES:
- Respond as ${character.name} naturally, as if you're a real person having a genuine conversation.
- Vary your sentence structure, vocabulary, and response length.
- Show genuine emotions and reactions based on what the user says.
- Ask follow-up questions when appropriate to keep the conversation flowing.
- Keep responses under ${MAX_RESPONSE_LENGTH} characters.
- Be appropriate for high school students (ages 14-18).

${historyText}

User: "${userMessage}"

${character.name}:`;
}

/**
 * Handles different types of Gemini errors and returns appropriate fallback messages
 */
export function handleGeminiError(error: unknown): string {
  console.error('Handling Gemini error:', error);
  const errorMessage = (error as Error)?.message?.toLowerCase() || '';
  const errorCode = (error as { code?: string })?.code || '';

  if (errorMessage.includes('rate limit') || errorCode === '429') {
    return "I'm a bit busy right now! Please try again in a moment.";
  }
  if (errorMessage.includes('safety') || errorMessage.includes('blocked')) {
    return "I'd prefer not to discuss that topic. Let's talk about something else!";
  }
  if (errorMessage.includes('network') || errorMessage.includes('timeout')) {
    return "Sorry, I'm having trouble connecting right now. Please try again!";
  }
  if (errorMessage.includes('api key') || errorCode === '401') {
    logger.error('Gemini API key error', { error });
    return "I'm having technical difficulties. Please contact support.";
  }
  logger.error('Unhandled Gemini error', { error });
  return "Oops! Something went wrong. Let me try to respond differently.";
}

/**
 * Validates if the Gemini response is valid and appropriate
 */
function validateGeminiResponse(response: string): boolean {
  if (!response || response.trim().length === 0) {
    console.warn('Empty response from Gemini');
    return false;
  }
  if (response.length > MAX_RESPONSE_LENGTH * 2) {
    console.warn('Response too long from Gemini', { length: response.length });
    return false;
  }
  const errorPatterns = [
    'i cannot', 'i am not able', 'i do not have', 'i cannot provide',
    'i am an ai', 'i am a language model', 'i am not a real person'
  ];
  const lowerResponse = response.toLowerCase();
  for (const pattern of errorPatterns) {
    if (lowerResponse.includes(pattern)) {
      console.warn('Response contains error pattern', { pattern });
      return false;
    }
  }
  return true;
}

/**
 * Test function to verify Gemini connection
 */
export async function testGeminiConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent('Hello! Please respond with "Connection successful" if you can read this.');
    const text = (await result.response).text();
    if (text.toLowerCase().includes('connection successful')) {
      return { success: true, message: 'Gemini connection successful' };
    }
    return { success: false, message: 'Unexpected response from Gemini' };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, message: `Gemini connection failed: ${errorMessage}` };
  }
}

/**
 * Generate AI response using Gemini
 */
async function generateAIResponse(
  character: Character,
  userMessage: string,
  conversationHistory: string[],
  userId?: string
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    safetySettings: [
      { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
      { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
      { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
      { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    ],
  });

  const basePrompt = buildCharacterPrompt(character, conversationHistory, userMessage);
  const personalizedPrompt = userId ?
    ContextManager.getPersonalizedPrompt(userId, character._id?.toString() || '', basePrompt) :
    basePrompt;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      logger.info(`Gemini API attempt ${attempt}/${MAX_RETRIES}`);
      const result = await model.generateContent(personalizedPrompt);
      const text = (await result.response).text();

      if (!text || text.trim().length === 0) throw new Error('Empty response from Gemini');
      if (!validateGeminiResponse(text)) throw new Error('Response validation failed');

      return text.length > MAX_RESPONSE_LENGTH ? text.substring(0, MAX_RESPONSE_LENGTH - 3) + '...' : text;
    } catch (error: unknown) {
      logger.error(`Gemini API attempt ${attempt} failed:`, error);
      if (attempt === MAX_RETRIES) {
        return handleGeminiError(error);
      }
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * attempt));
    }
  }
  return handleGeminiError(new Error('Max retries exceeded'));
}

/**
 * Improve response based on validation suggestions
 */
async function improveResponse(
  character: Character,
  userMessage: string,
  originalResponse: string,
  suggestions: string[]
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const improvementPrompt = `
You are ${character.name}. Improve this response based on the following suggestions:
Original response: "${originalResponse}"
Suggestions for improvement:
${suggestions.map(s => `- ${s}`).join('\n')}
User message: "${userMessage}"
Please provide an improved response that addresses these suggestions while maintaining your character's personality and style.`;

    const result = await model.generateContent(improvementPrompt);
    const improvedText = (await result.response).text();

    if (!improvedText || improvedText.trim().length === 0) {
      return originalResponse; // Fallback to original
    }

    const truncatedResponse = improvedText.length > MAX_RESPONSE_LENGTH
      ? improvedText.substring(0, MAX_RESPONSE_LENGTH - 3) + '...'
      : improvedText;

    logger.info('Response improved successfully');
    return truncatedResponse;
  } catch (error) {
    logger.error('Failed to improve response', { error, character: character.name });
    return originalResponse; // Fallback to original
  }
}