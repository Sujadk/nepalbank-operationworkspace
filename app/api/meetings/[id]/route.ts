import { NextRequest, NextResponse } from 'next/server'
import { getRecord, deleteRecord } from '@/lib/storage'
import { logger } from '@/lib/logger'
import type { Meeting } from '@/lib/types'

type Ctx = { params: { id: string } }

// GET /api/meetings/[id]
export async function GET(_req: NextRequest, { params }: Ctx) {
  const meeting = getRecord<Meeting>('meetings', params.id)
  if (!meeting) {
    return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
  }
  return NextResponse.json({ meeting })
}

// DELETE /api/meetings/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const existing = getRecord<Meeting>('meetings', params.id)
  if (!existing) {
    return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
  }
  deleteRecord('meetings', params.id)
  logger.info('Meeting deleted', { id: params.id, title: existing.title })
  return NextResponse.json({ success: true })
}
