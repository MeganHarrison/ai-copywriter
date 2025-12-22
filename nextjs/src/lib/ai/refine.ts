import { getOpenAIClient, DEFAULT_MODEL, DEFAULT_TEMPERATURE, MAX_TOKENS } from './client'
import { buildSystemPrompt, buildRefinementPrompt } from './prompts'
import type { Brief, RefinementType, Angle, Intensity, RefineResponse } from '@/lib/copywriter/types'

export async function refineCopy(
  content: string,
  refinementType: RefinementType,
  brief: Brief,
  newAngle?: Angle,
  newIntensity?: Intensity
): Promise<RefineResponse> {
  const openai = getOpenAIClient()
  const systemPrompt = buildSystemPrompt(brief)
  const userPrompt = buildRefinementPrompt(content, refinementType, brief, newAngle, newIntensity)

  const model = brief.advanced?.modelOverride || DEFAULT_MODEL
  const temperature = brief.advanced?.temperatureOverride ?? DEFAULT_TEMPERATURE

  const startTime = Date.now()

  const completion = await openai.chat.completions.create({
    model,
    temperature,
    max_tokens: MAX_TOKENS,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  })

  const latency = Date.now() - startTime
  const refinedContent = completion.choices[0]?.message?.content || ''
  const tokens = completion.usage?.total_tokens || 0

  return {
    content: refinedContent.trim(),
    metadata: {
      model,
      tokens,
      latency,
      temperature,
    },
  }
}
