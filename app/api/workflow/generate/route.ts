import { NextRequest, NextResponse } from 'next/server'
import { generateStructuredWorkflow } from '@/lib/ai'
import { logger } from '@/lib/logger'

// POST /api/workflow/generate
// Sends description to OpenAI and returns a structured workflow plan.
// Does NOT save — user reviews first, then saves via POST /api/workflow.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { description: string }

    if (!body.description?.trim()) {
      return NextResponse.json({ error: 'Workflow description is required' }, { status: 400 })
    }

    if (body.description.trim().length < 10) {
      return NextResponse.json(
        { error: 'Please describe the workflow in more detail (at least 10 characters).' },
        { status: 400 }
      )
    }

    logger.info('Generating workflow plan', { descLength: body.description.length })

    const workflow = await generateStructuredWorkflow(body.description.trim())

    return NextResponse.json({ workflow })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Generation failed'
    logger.error('POST /api/workflow/generate failed', error)

    if (msg.includes('OPENAI_API_KEY')) {
      return NextResponse.json(
        { error: 'API key not configured. Add OPENAI_API_KEY to your .env.local file.' },
        { status: 503 }
      )
    }

    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
