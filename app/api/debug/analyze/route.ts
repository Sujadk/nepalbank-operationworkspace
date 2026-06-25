import { NextRequest, NextResponse } from 'next/server'
import { analyzeDebugIssue } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { issue, context } = body as { issue?: string; context?: string }

    if (!issue?.trim()) {
      return NextResponse.json({ error: 'Issue description is required.' }, { status: 400 })
    }

    const analysis = await analyzeDebugIssue(issue.trim(), context?.trim())
    return NextResponse.json({ analysis })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Analysis failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
