import { Queue, Worker, Job } from 'bullmq'
import Redis from 'ioredis'
import { LLMRouter } from './llmRouter'
import { GenerationRequest, GenerationResult } from '@/types'
import { prisma } from './prisma'

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
})

export const codeGenerationQueue = new Queue('code-generation', { connection })

const llmRouter = new LLMRouter()

// Worker to process code generation jobs
const worker = new Worker('code-generation', async (job: Job) => {
  console.log(`Processing job ${job.id}:`, job.data)
  
  try {
    // Update job status in database
    await prisma.queue.upsert({
      where: { jobId: job.id! },
      update: { status: 'running', updatedAt: new Date() },
      create: {
        jobId: job.id!,
        status: 'running',
        prompt: job.data.prompt,
        updatedAt: new Date()
      }
    })

    // Generate code using LLM router
    const result = await llmRouter.generateCode(job.data as GenerationRequest)
    
    // Update database with result
    await prisma.queue.update({
      where: { jobId: job.id! },
      data: {
        status: 'completed',
        result: JSON.stringify(result),
        updatedAt: new Date()
      }
    })
    
    return result
  } catch (error) {
    console.error(`Job ${job.id} failed:`, error)
    
    // Update database with error
    await prisma.queue.update({
      where: { jobId: job.id! },
      data: {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        updatedAt: new Date()
      }
    })
    
    throw error
  }
}, { connection })

worker.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed successfully`)
})

worker.on('failed', (job, err) => {
  console.error(`Job ${job?.id} failed:`, err)
})

export async function addGenerationJob(request: GenerationRequest): Promise<string> {
  const job = await codeGenerationQueue.add('generate-code', request, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 20,
    removeOnFail: 10,
  })

  // Create database record
  await prisma.queue.create({
    data: {
      jobId: job.id!,
      status: 'pending',
      prompt: request.prompt
    }
  })

  return job.id!
}

export async function getJobStatus(jobId: string) {
  const dbRecord = await prisma.queue.findUnique({
    where: { jobId }
  })

  if (!dbRecord) {
    throw new Error('Job not found')
  }

  return {
    id: jobId,
    status: dbRecord.status,
    prompt: dbRecord.prompt,
    result: dbRecord.result ? JSON.parse(dbRecord.result) : null,
    error: dbRecord.error,
    createdAt: dbRecord.createdAt,
    updatedAt: dbRecord.updatedAt
  }
}

export async function getAllJobs(limit = 50) {
  const jobs = await prisma.queue.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit
  })

  return jobs.map(job => ({
    id: job.jobId,
    status: job.status,
    prompt: job.prompt,
    result: job.result ? JSON.parse(job.result) : null,
    error: job.error,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt
  }))
}