import OpenAI from 'openai'

// OpenAI client for server-side use only
// NEVER import this file in client-side code

if (typeof window !== 'undefined') {
  throw new Error('AI client cannot be used on the client side')
}

const apiKey = process.env.OPENAI_API_KEY

export function getOpenAIClient() {
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured')
  }

  return new OpenAI({
    apiKey,
  })
}

export const DEFAULT_MODEL = 'gpt-4o'
export const DEFAULT_TEMPERATURE = 0.7
export const MAX_TOKENS = 2000
