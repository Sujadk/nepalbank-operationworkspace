import { NextRequest, NextResponse } from 'next/server'
import { getRecord, deleteRecord } from '@/lib/storage'
import { logger } from '@/lib/logger'
import type { Workflow } from '@/lib/types'

type Ctx = { params: { id: string } }

// GET /api/workflow/[id]
export async function GET(_req: NextRequest, { params }: Ctx) {
  const workflow = getRecord<Workflow>('workflows', params.id)
  if (!workflow) {
    return NextResponse.json({ error: 'Workflow not found' }, { status: 404 })
  }
  return NextResponse.json({ workflow })
}

// DELETE /api/workflow/[id]
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const existing = getRecord<Workflow>('workflows', params.id)
  if (!existing) {
    return NextResponse.json({ error: 'Workflow not found' }, { status: 404 })
  }
  deleteRecord('workflows', params.id)
  logger.info('Workflow deleted', { id: params.id, name: existing.name })
  return NextResponse.json({ success: true })
}
