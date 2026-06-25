import { NextRequest, NextResponse } from 'next/server'
import { generateProjectSuggestions } from '@/lib/ai'
import { logger } from '@/lib/logger'

// POST /api/projects/suggest — generate AI roadmap suggestions for a project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      projectName:        string
      projectDescription: string
    }

    if (!body.projectName?.trim()) {
      return NextResponse.json({ error: 'projectName is required' }, { status: 400 })
    }

    const suggestions = await generateProjectSuggestions(
      body.projectName,
      body.projectDescription ?? ''
    )

    logger.info('Project suggestions generated', { project: body.projectName })

    return NextResponse.json({ suggestions })
  } catch (error: any) {
  console.error('FULL ERROR:', error)

  return NextResponse.json(
    {
      error: error.message || 'Failed to generate suggestions',
    },
    { status: 500 }
  )
}
}
