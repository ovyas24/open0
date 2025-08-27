import { NextRequest, NextResponse } from 'next/server'
import { addGenerationJob, getAllJobs } from '@/lib/queue'
import { GenerationRequest } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body: GenerationRequest = await request.json()
    
    if (!body.prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    const jobId = await addGenerationJob(body)
    
    return NextResponse.json({ jobId })
  } catch (error) {
    console.error('Queue error:', error)
    return NextResponse.json(
      { error: 'Failed to queue generation job' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const jobs = await getAllJobs()
    return NextResponse.json(jobs)
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}