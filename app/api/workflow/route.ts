import { NextRequest, NextResponse } from 'next/server'
import { listRecords, saveRecord } from '@/lib/storage'
import { generateId } from '@/lib/id'
import { logger } from '@/lib/logger'
import type { Workflow } from '@/lib/types'

// GET /api/workflow — list all saved workflows
export async function GET() {
  try {
    const workflows = listRecords<Workflow>('workflows')
    return NextResponse.json({ workflows })
  } catch (error) {
    logger.error('GET /api/workflow failed', error)
    return NextResponse.json({ error: 'Failed to fetch workflows' }, { status: 500 })
  }
}

// POST /api/workflow — save a workflow (generated or manual)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      name:        string
      description: string
      tools?:      string[]
      steps?:      Workflow['steps']
      isTemplate?: boolean
      tags?:       string[]
    }

    if (!body.name?.trim()) {
      return NextResponse.json({ error: 'Workflow name is required' }, { status: 400 })
    }

    const now      = new Date().toISOString()
    const workflow: Workflow = {
      id:          generateId(),
      name:        body.name.trim(),
      description: body.description ?? '',
      tools:       body.tools       ?? [],
      steps:       body.steps       ?? [],
      isTemplate:  body.isTemplate  ?? false,
      tags:        body.tags        ?? [],
      created_at:  now,
    }

    saveRecord('workflows', workflow.id, workflow)
    logger.info('Workflow saved', { id: workflow.id, name: workflow.name })

    return NextResponse.json({ workflow }, { status: 201 })
  } catch (error) {
    logger.error('POST /api/workflow failed', error)
    return NextResponse.json({ error: 'Failed to save workflow' }, { status: 500 })
  }
}
