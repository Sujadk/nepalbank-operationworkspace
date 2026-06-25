import { NextRequest, NextResponse } from 'next/server'
import { getRecord, saveRecord, deleteRecord } from '@/lib/storage'
import type { DebugEntry } from '@/lib/types'

interface Params { params: { id: string } }

// GET /api/debug/[id]
export async function GET(_req: NextRequest, { params }: Params) {
  const entry = getRecord<DebugEntry>('errors', params.id)
  if (!entry) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ entry })
}

// PATCH /api/debug/[id] — toggle resolved or update fields
export async function PATCH(req: NextRequest, { params }: Params) {
  const existing = getRecord<DebugEntry>('errors', params.id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = await req.json()
    const updated: DebugEntry = { ...existing, ...body }
    saveRecord('errors', params.id, updated)
    return NextResponse.json({ entry: updated })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Update failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// DELETE /api/debug/[id]
export async function DELETE(_req: NextRequest, { params }: Params) {
  const existing = getRecord<DebugEntry>('errors', params.id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  deleteRecord('errors', params.id)
  return NextResponse.json({ success: true })
}
