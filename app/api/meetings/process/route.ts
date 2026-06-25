import { NextRequest, NextResponse } from 'next/server'
import { extractMeetingData } from '@/lib/ai'
import { logger } from '@/lib/logger'

// POST /api/meetings/process
// Sends transcript to OpenAI and returns structured extraction.
// Does NOT save anything — that happens separately via POST /api/meetings.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { title: string; transcript: string }

    if (!body.transcript?.trim()) {
      return NextResponse.json({ error: 'Transcript is required' }, { status: 400 })
    }
    if (!body.title?.trim()) {
      return NextResponse.json({ error: 'Meeting title is required' }, { status: 400 })
    }

    logger.info('Processing meeting transcript', { title: body.title })

    const extraction = await extractMeetingData(body.transcript, body.title)

    return NextResponse.json({ extraction })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'AI processing failed'
    logger.error('POST /api/meetings/process failed', error)

    // Surface API key error clearly
    if (msg.includes('OPENAI_API_KEY')) {
      return NextResponse.json(
        { error: 'API key not configured. Add OPENAI_API_KEY to your .env.local file.' },
        { status: 503 }
      )
    }

    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
