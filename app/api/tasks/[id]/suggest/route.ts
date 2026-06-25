import { NextRequest, NextResponse } from 'next/server'
import { getRecord, saveRecord } from '@/lib/storage'
import { generateTaskSuggestions } from '@/lib/ai'
import { logger } from '@/lib/logger'
import type { Task } from '@/lib/types'

type Ctx = { params: { id: string } }

// POST /api/tasks/[id]/suggest — generate AI implementation suggestions for a task
export async function POST(_req: NextRequest, { params }: Ctx) {
  try {
    const task = getRecord<Task>('tasks', params.id)
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    const suggestions = await generateTaskSuggestions(
      task.title,
      task.description,
      task.project
    )

    const updated: Task = {
      ...task,
      ai_suggestions: suggestions,
      updated_at: new Date().toISOString(),
    }

    saveRecord('tasks', updated.id, updated)
    logger.info('Task suggestions generated', { id: task.id, title: task.title })

    return NextResponse.json({ task: updated, suggestions })
  } catch (error) {
    logger.error('POST /api/tasks/[id]/suggest failed', error)
    return NextResponse.json({ error: 'Failed to generate suggestions' }, { status: 500 })
  }
}
