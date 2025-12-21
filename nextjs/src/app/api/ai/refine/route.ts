import { NextRequest, NextResponse } from 'next/server'
import { RefineRequestSchema } from '@/lib/copywriter/types'
import { refineCopy } from '@/lib/ai/refine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate request body
    const parseResult = RefineRequestSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parseResult.error.flatten() },
        { status: 400 }
      )
    }

    const { content, refinementType, brief, newAngle, newIntensity } = parseResult.data

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Refine the copy
    const result = await refineCopy(content, refinementType, brief, newAngle, newIntensity)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Refine error:', error)

    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'Invalid OpenAI API key' },
          { status: 401 }
        )
      }

      if (error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        )
      }
    }

    return NextResponse.json(
      { error: 'Failed to refine copy' },
      { status: 500 }
    )
  }
}
