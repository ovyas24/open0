import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { extractComponentName } from '@/lib/utils'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    
    const components = await prisma.component.findMany({
      where: { projectId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        generations: {
          orderBy: { createdAt: 'desc' },
          take: 3
        }
      }
    })
    
    return NextResponse.json(components)
  } catch (error) {
    console.error('Error fetching components:', error)
    return NextResponse.json(
      { error: 'Failed to fetch components' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    const { prompt, code, model, name, description, framework = 'react' } = body
    
    if (!prompt || !code) {
      return NextResponse.json(
        { error: 'Prompt and code are required' },
        { status: 400 }
      )
    }
    
    // Auto-generate component name if not provided
    const componentName = name || extractComponentName(code)
    
    const component = await prisma.component.create({
      data: {
        name: componentName,
        description,
        prompt,
        code,
        framework,
        projectId: id,
        generations: {
          create: {
            prompt,
            code,
            model: model || 'unknown',
            status: 'completed'
          }
        }
      },
      include: {
        generations: true
      }
    })
    
    return NextResponse.json(component)
  } catch (error) {
    console.error('Error creating component:', error)
    return NextResponse.json(
      { error: 'Failed to create component' },
      { status: 500 }
    )
  }
}