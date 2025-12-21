import type { VoiceScore, Output } from '@/lib/copywriter/types'

// Score management for voice scoring
// In v1, this is handled locally - structure is DB-ready

export interface ScoreResult {
  outputId: string
  score: VoiceScore
  scoredAt: string
}

export function createScoreResult(outputId: string, score: VoiceScore): ScoreResult {
  return {
    outputId,
    score,
    scoredAt: new Date().toISOString(),
  }
}

export function applyScoreToOutput(output: Output, score: VoiceScore): Output {
  return {
    ...output,
    voiceScore: score,
  }
}

// Analytics helpers for future DB implementation
export function calculateAverageScore(outputs: Output[]): number | null {
  const scoredOutputs = outputs.filter((o) => o.voiceScore?.score)
  if (scoredOutputs.length === 0) return null

  const total = scoredOutputs.reduce((sum, o) => sum + (o.voiceScore?.score || 0), 0)
  return total / scoredOutputs.length
}

export function getCommonReasons(outputs: Output[]): Record<string, number> {
  const reasonCounts: Record<string, number> = {}

  outputs.forEach((output) => {
    output.voiceScore?.reasons?.forEach((reason) => {
      reasonCounts[reason] = (reasonCounts[reason] || 0) + 1
    })
  })

  return reasonCounts
}
