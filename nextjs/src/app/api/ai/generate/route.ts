import { NextRequest, NextResponse } from 'next/server'
import { GenerateRequestSchema } from '@/lib/copywriter/types'
import { generateVariants } from '@/lib/ai/generate'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate request body
    const parseResult = GenerateRequestSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parseResult.error.flatten() },
        { status: 400 }
      )
    }

    const { brief } = parseResult.data

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Generate variants
    const result = await generateVariants(brief)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Generate error:', error)

    if (error instanceof Error) {
      // Handle OpenAI-specific errors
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
      { error: 'Failed to generate copy' },
      { status: 500 }
    )
  }
}
