import { NextRequest, NextResponse } from 'next/server'
import { listRecords, saveRecord } from '@/lib/storage'
import { generateId } from '@/lib/id'
import { logger } from '@/lib/logger'
import type { Task, CreateTaskInput, WorkflowStage } from '@/lib/types'

// GET /api/tasks — list all tasks
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status   = searchParams.get('status')
    const priority = searchParams.get('priority')
    const search   = searchParams.get('search')?.toLowerCase()

    let tasks = listRecords<Task>('tasks')

    if (status   && status   !== 'all') tasks = tasks.filter(t => t.status   === status)
    if (priority && priority !== 'all') tasks = tasks.filter(t => t.priority === priority)
    if (search) {
      tasks = tasks.filter(
        t =>
          t.title.toLowerCase().includes(search) ||
          t.description?.toLowerCase().includes(search) ||
          t.client?.toLowerCase().includes(search)
      )
    }

    return NextResponse.json({ tasks })
  } catch (error) {
    logger.error('GET /api/tasks failed', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

// POST /api/tasks — create a new task
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateTaskInput

    if (!body.title?.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    const now  = new Date().toISOString()
    const task: Task = {
      id:                   generateId(),
      title:                body.title.trim(),
      description:          body.description         ?? '',
      client:               body.client,
      project:              body.project,
      assignee:             body.assignee,
      priority:             body.priority             ?? 'medium',
      status:               body.status               ?? 'pending',
      workflow_stage:       (body as CreateTaskInput & { workflow_stage?: WorkflowStage }).workflow_stage ?? 'proposed',
      deadline:             body.deadline,
      notes:                body.notes,
      tags:                 body.tags,
      source_meeting_id:    (body as CreateTaskInput & { source_meeting_id?: string }).source_meeting_id,
      source_meeting_title: (body as CreateTaskInput & { source_meeting_title?: string }).source_meeting_title,
      relatedFiles:         [],
      created_at:           now,
      updated_at:           now,
    }

    saveRecord('tasks', task.id, task)
    logger.info('Task created', { id: task.id, title: task.title })

    return NextResponse.json({ task }, { status: 201 })
  } catch (error) {
    logger.error('POST /api/tasks failed', error)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}
