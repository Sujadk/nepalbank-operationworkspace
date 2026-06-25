import { NextRequest, NextResponse } from 'next/server'
import { listRecords, saveRecord } from '@/lib/storage'
import { generateId } from '@/lib/id'
import { logger } from '@/lib/logger'
import type { Meeting, Task } from '@/lib/types'

// GET /api/meetings — list all meetings
export async function GET() {
  try {
    const meetings = listRecords<Meeting>('meetings')
    return NextResponse.json({ meetings })
  } catch (error) {
    logger.error('GET /api/meetings failed', error)
    return NextResponse.json({ error: 'Failed to fetch meetings' }, { status: 500 })
  }
}

// POST /api/meetings — save a processed meeting + auto-create tasks
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      title:            string
      transcript:       string
      summary?:         string
      actionItems?:     (string | { task: string; assignee?: string; status?: string })[]
      keyPoints?:       string[]
      decisions?:       string[]
      participants?:    string[]
      project?:         string
      date?:            string
      selectedActions?: string[]  // subset of action item strings to convert to tasks
    }

    if (!body.title?.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    const now = new Date().toISOString()
    const meetingId = generateId()

    // ── Auto-create tasks from selected action items ──
    const taskIds: string[] = []

    // Normalise actionItems to { task, assignee } objects
    const structuredItems: { task: string; assignee?: string }[] =
      (body.actionItems ?? []).map(item =>
        typeof item === 'string' ? { task: item } : item
      )

    // actionsToConvert: selectedActions (strings) or all action item strings
    const actionsToConvert: string[] =
      body.selectedActions ??
      structuredItems.map(s => s.task)

    for (const item of actionsToConvert) {
      if (!item.trim()) continue

      // Find matching structured item to extract assignee
      const structured = structuredItems.find(s => s.task.trim() === item.trim())
      const assignee   = structured?.assignee ?? body.participants?.[0] ?? undefined

      const task: Task = {
        id:                   generateId(),
        title:                item.trim(),
        description:          `Auto-generated from meeting: "${body.title}"`,
        priority:             'medium',
        status:               'pending',
        workflow_stage:       'proposed',
        project:              body.project,
        assignee:             assignee,
        source_meeting_id:    meetingId,
        source_meeting_title: body.title.trim(),
        notes:                `Source meeting: "${body.title}"`,
        tags:                 ['from-meeting'],
        relatedFiles:         [],
        created_at:           now,
        updated_at:           now,
      }
      saveRecord('tasks', task.id, task)
      taskIds.push(task.id)
    }

    // ── Save meeting record ──
    const meeting: Meeting = {
      id:               meetingId,
      title:            body.title.trim(),
      date:             body.date,
      participants:     body.participants ?? [],
      transcript:       body.transcript,
      summary:          body.summary,
      actionItems:      (body.actionItems ?? []) as Meeting['actionItems'],
      keyPoints:        body.keyPoints    ?? [],
      decisions:        body.decisions    ?? [],
      project:          body.project,
      generatedTaskIds: taskIds,
      created_at:       now,
    }

    saveRecord('meetings', meeting.id, meeting)
    logger.info('Meeting saved', { id: meeting.id, title: meeting.title, tasksCreated: taskIds.length })

    return NextResponse.json({ meeting, tasksCreated: taskIds.length }, { status: 201 })
  } catch (error) {
    logger.error('POST /api/meetings failed', error)
    return NextResponse.json({ error: 'Failed to save meeting' }, { status: 500 })
  }
}
