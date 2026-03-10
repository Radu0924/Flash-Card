const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

/**
 * Generate flashcards from a block of text using Gemini 2.5 Flash.
 * Returns an array of { front: string, back: string } objects.
 */
export async function generateFlashcards(text, count = 8) {
  if (!GEMINI_API_KEY) throw new Error('Missing VITE_GEMINI_API_KEY in .env')

  const prompt = `You are a flashcard generator. Given the following text, generate exactly ${count} high-quality flashcards.

Rules:
- Each card must have "front" (a clear question or key term) and "back" (a concise answer or definition)
- Keep fronts under 15 words
- Keep backs informative but brief (under 50 words)
- Cover the most important concepts, definitions, and facts
- Return ONLY a valid JSON array — no markdown, no backticks, no explanation, nothing else

Required format: [{"front": "...", "back": "..."}, ...]

Text to process:
${text}`

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
      }),
    }
  )

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Gemini API error: ${response.status}`)
  }

  const data = await response.json()
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

  return parseCardsJSON(raw)
}

/**
 * Robustly parse JSON from an LLM response.
 * Handles common hallucinations: markdown fences, leading text, trailing text.
 */
function parseCardsJSON(raw) {
  // Step 1: strip markdown code fences (common Gemini hallucination)
  let cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()

  // Step 2: try direct parse
  try {
    const parsed = JSON.parse(cleaned)
    if (Array.isArray(parsed)) return parsed
  } catch (_) { /* fall through */ }

  // Step 3: extract the first [...] block (handles leading/trailing prose)
  const match = cleaned.match(/\[[\s\S]*\]/)
  if (match) {
    try {
      const parsed = JSON.parse(match[0])
      if (Array.isArray(parsed)) return parsed
    } catch (_) { /* fall through */ }
  }

  throw new Error('Could not parse flashcards from AI response. Try again.')
}
