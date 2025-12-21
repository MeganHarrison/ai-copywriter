import { getOpenAIClient, DEFAULT_MODEL, DEFAULT_TEMPERATURE, MAX_TOKENS } from './client'
import { buildSystemPrompt, buildGenerationPrompt } from './prompts'
import type { Brief, Output, VariantLabel, GenerateResponse } from '@/lib/copywriter/types'

const VARIANT_LABELS: VariantLabel[] = ['on_brand', 'aggressive', 'story_driven', 'concise']

export async function generateVariants(brief: Brief): Promise<GenerateResponse> {
  const openai = getOpenAIClient()
  const systemPrompt = buildSystemPrompt(brief)

  const model = brief.advanced?.modelOverride || DEFAULT_MODEL
  const temperature = brief.advanced?.temperatureOverride ?? DEFAULT_TEMPERATURE

  const startTime = Date.now()
  let totalTokens = 0

  const outputs: Output[] = await Promise.all(
    VARIANT_LABELS.map(async (variantLabel) => {
      const userPrompt = buildGenerationPrompt(brief, variantLabel)
      const variantStartTime = Date.now()

      const completion = await openai.chat.completions.create({
        model,
        temperature,
        max_tokens: MAX_TOKENS,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      })

      const variantLatency = Date.now() - variantStartTime
      const content = completion.choices[0]?.message?.content || ''
      const tokens = completion.usage?.total_tokens || 0

      totalTokens += tokens

      return {
        id: crypto.randomUUID(),
        variantLabel,
        content: content.trim(),
        metadata: {
          model,
          tokens,
          latency: variantLatency,
          temperature,
        },
        createdAt: new Date().toISOString(),
      }
    })
  )

  const totalLatency = Date.now() - startTime

  return {
    outputs,
    metadata: {
      totalTokens,
      totalLatency,
      model,
    },
  }
}
