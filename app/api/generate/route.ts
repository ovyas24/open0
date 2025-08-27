import { NextRequest, NextResponse } from 'next/server'
import { LLMRouter } from '@/lib/llmRouter'
import { GenerationRequest } from '@/types'

const llmRouter = new LLMRouter()

export async function POST(request: NextRequest) {
  try {
    const body: GenerationRequest = await request.json()
    
    if (!body.prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    const result = await llmRouter.generateCode(body)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('Generation error:', error)
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    const statusCode = errorMessage.includes('No available models') ? 503 : 500
    
    return NextResponse.json(
      { error: errorMessage },
      { status: statusCode }
    )
  }
}