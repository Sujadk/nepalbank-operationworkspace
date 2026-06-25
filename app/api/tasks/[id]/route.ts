import { NextRequest, NextResponse } from 'next/server'
import { getRecord, saveRecord, deleteRecord } from '@/lib/storage'
import { logger } from '@/lib/logger'
import type { Task, UpdateTaskInput } from '@/lib/types'

type Ctx = { params: { id: string } }

// GET /api/tasks/[id] — get single task
export async function GET(_req: NextRequest, { params }: Ctx) {
  const task = getRecord<Task>('tasks', params.id)
  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 })
  }
  return NextResponse.json({ task })
}

// PUT /api/tasks/[id] — update task
export async function PUT(request: NextRequest, { params }: Ctx) {
  try {
    const existing = getRecord<Task>('tasks', params.id)
    if (!existing) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    const body = (await request.json()) as UpdateTaskInput

    const updated: Task = {
      ...existing,
      ...body,
      id:         existing.id,
      created_at: existing.created_at,
      updated_at: new Date().toISOString(),
    }

    saveRecord('tasks', updated.id, updated)
    logger.info('Task updated', { id: updated.id, title: updated.title })

    return NextResponse.json({ task: updated })
  } catch (error) {
    logger.error('PUT /api/tasks/[id] failed', error)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}

// DELETE /api/tasks/[id] — delete task
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const existing = getRecord<Task>('tasks', params.id)
  if (!existing) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 })
  }

  deleteRecord('tasks', params.id)
  logger.info('Task deleted', { id: params.id, title: existing.title })

  return NextResponse.json({ success: true })
}
