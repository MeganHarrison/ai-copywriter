import { NextRequest, NextResponse } from 'next/server'
import { ScoreRequestSchema } from '@/lib/copywriter/types'
import { createScoreResult } from '@/lib/ai/score'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate request body
    const parseResult = ScoreRequestSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parseResult.error.flatten() },
        { status: 400 }
      )
    }

    const { outputId, score } = parseResult.data

    // Create score result (in v1 this is just a passthrough for local storage)
    // In future versions, this would persist to database
    const result = createScoreResult(outputId, score)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Score error:', error)

    return NextResponse.json(
      { error: 'Failed to save score' },
      { status: 500 }
    )
  }
}
