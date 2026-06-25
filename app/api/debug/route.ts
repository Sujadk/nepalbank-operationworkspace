import { NextRequest, NextResponse } from 'next/server'
import { listRecords, saveRecord } from '@/lib/storage'
import { generateId } from '@/lib/id'
import type { DebugEntry } from '@/lib/types'

// GET /api/debug — list all entries
export async function GET() {
  try {
    const entries = listRecords<DebugEntry>('errors')
    return NextResponse.json({ entries })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch entries'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// POST /api/debug — save a new debug entry
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      issue, context,
      rootCause, solution,
      alternativeSolutions, preventionTips,
      severity, tags,
    } = body as Partial<DebugEntry & { severity?: string }>

    if (!issue?.trim()) {
      return NextResponse.json({ error: 'Issue is required.' }, { status: 400 })
    }

    const now   = new Date().toISOString()
    const entry: DebugEntry = {
      id:                   generateId(),
      issue:                issue.trim(),
      context:              context?.trim() || undefined,
      rootCause:            rootCause       || undefined,
      solution:             solution        || undefined,
      alternativeSolutions: alternativeSolutions || [],
      preventionTips:       preventionTips       || [],
      tags:                 tags                 || [],
      resolved:             false,
      created_at:           now,
    }

    saveRecord('errors', entry.id, entry)
    return NextResponse.json({ entry }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save entry'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
