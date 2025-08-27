import { NextRequest, NextResponse } from 'next/server'
import { getJobStatus } from '@/lib/queue'

export async function GET(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const { jobId } = params
    const job = await getJobStatus(jobId)
    
    return NextResponse.json(job)
  } catch (error) {
    console.error('Error fetching job:', error)
    
    if (error instanceof Error && error.message === 'Job not found') {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch job status' },
      { status: 500 }
    )
  }
}