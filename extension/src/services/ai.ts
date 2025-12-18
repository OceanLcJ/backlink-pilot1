/**
 * AI Service - Client-side Implementation
 * Directly calls AI providers from the Chrome extension
 * No backend server required! (￣▽￣)ゞ
 */

interface CommentGenerationParams {
  pageUrl: string
  pageTitle: string
  context: string
  mode: 'content' | 'promotional'
  language: string
  aiProvider: 'gemini' | 'deepseek' | 'openrouter'
  apiKey: string
}

/**
 * Detect language from text using simple heuristics
 */
export function detectLanguage(text: string): string {
  // Simple language detection based on character sets
  const hasChineseChars = /[\u4e00-\u9fa5]/.test(text)
  const hasJapaneseChars = /[\u3040-\u309f\u30a0-\u30ff]/.test(text)
  const hasKoreanChars = /[\uac00-\ud7af]/.test(text)

  if (hasChineseChars) return 'zh'
  if (hasJapaneseChars) return 'ja'
  if (hasKoreanChars) return 'ko'

  // Default to English
  return 'en'
}

/**
 * Build prompt for AI comment generation
 */
function buildPrompt(params: CommentGenerationParams): string {
  const { pageTitle, context, mode, language } = params

  const modeInstructions = {
    content: `
You are a helpful commenter who wants to contribute to the discussion.
Generate a natural, thoughtful comment that:
- Discusses the content of the article
- Adds value to the conversation
- Shows genuine interest
- Does NOT promote any product or brand
- Sounds like a real person, not marketing copy
`,
    promotional: `
You are a professional marketer who wants to subtly promote a product/brand.
Generate a natural comment that:
- Discusses the content of the article
- Subtly mentions a relevant product or brand
- Provides value while promoting
- Does NOT sound like obvious advertising
- Maintains a helpful and genuine tone
`
  }

  const languageNames: Record<string, string> = {
    en: 'English',
    zh: 'Chinese',
    ja: 'Japanese',
    ko: 'Korean',
    es: 'Spanish',
    fr: 'French'
  }

  return `${modeInstructions[mode]}

Article Title: "${pageTitle}"
Context: ${context}

Generate a comment in ${languageNames[language] || 'English'}.
Keep it concise (2-4 sentences) and natural.
Do not include any meta-commentary or explanations - just output the comment text directly.`
}

/**
 * Call Gemini API
 */
async function callGemini(prompt: string, apiKey: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Gemini API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) {
    throw new Error('No response from Gemini API')
  }

  return text.trim()
}

/**
 * Call DeepSeek API
 */
async function callDeepSeek(prompt: string, apiKey: string): Promise<string> {
  const url = 'https://api.deepseek.com/v1/chat/completions'

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{
        role: 'user',
        content: prompt
      }],
      temperature: 0.7,
      max_tokens: 500
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`DeepSeek API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  const text = data.choices?.[0]?.message?.content

  if (!text) {
    throw new Error('No response from DeepSeek API')
  }

  return text.trim()
}

/**
 * Call OpenRouter API
 */
async function callOpenRouter(prompt: string, apiKey: string): Promise<string> {
  const url = 'https://openrouter.ai/api/v1/chat/completions'

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://github.com/your-repo/backlink-pilot',
      'X-Title': 'BacklinkPilot'
    },
    body: JSON.stringify({
      model: 'anthropic/claude-3-haiku',
      messages: [{
        role: 'user',
        content: prompt
      }],
      temperature: 0.7,
      max_tokens: 500
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${error}`)
  }

  const data = await response.json()
  const text = data.choices?.[0]?.message?.content

  if (!text) {
    throw new Error('No response from OpenRouter API')
  }

  return text.trim()
}

/**
 * Generate comment using selected AI provider
 * Pure client-side implementation - no backend needed!
 */
export async function generateComment(params: CommentGenerationParams): Promise<string> {
  const prompt = buildPrompt(params)
  const { aiProvider, apiKey } = params

  console.log('[BacklinkPilot] Calling AI provider:', aiProvider)

  try {
    switch (aiProvider) {
      case 'gemini':
        return await callGemini(prompt, apiKey)

      case 'deepseek':
        return await callDeepSeek(prompt, apiKey)

      case 'openrouter':
        return await callOpenRouter(prompt, apiKey)

      default:
        throw new Error(`Unsupported AI provider: ${aiProvider}`)
    }
  } catch (error) {
    console.error(`[BacklinkPilot] AI generation error (${aiProvider}):`, error)
    throw error
  }
}
