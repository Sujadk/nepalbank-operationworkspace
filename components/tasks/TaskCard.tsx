'use client'

import { useState } from 'react'
import { Pencil, Trash2, Clock, CheckCircle2, Loader2, AlertTriangle, Calendar, User, Video, ArrowRight } from 'lucide-react'
import clsx from 'clsx'
import Link from 'next/link'
import type { Task, WorkflowStage } from '@/lib/types'

interface TaskCardProps {
  task:     Task
  onEdit:   (task: Task) => void
  onDelete: (id: string) => void
}

const PRIORITY_STYLES = {
  low:    { badge: 'bg-slate-100 text-slate-600',  dot: 'bg-slate-400'  },
  medium: { badge: 'bg-blue-100  text-blue-700',   dot: 'bg-blue-500'   },
  high:   { badge: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-500'  },
  urgent: { badge: 'bg-red-100   text-red-700',    dot: 'bg-red-500'    },
}

const STATUS_CONFIG = {
  pending: { icon: Clock,         color: 'text-slate-400', label: 'Pending', ring: 'ring-slate-200' },
  ongoing: { icon: Loader2,       color: 'text-blue-500',  label: 'Ongoing', ring: 'ring-blue-200'  },
  done:    { icon: CheckCircle2,  color: 'text-emerald-500', label: 'Done',  ring: 'ring-emerald-200' },
}

const STAGE_STYLES: Record<WorkflowStage, { label: string; badge: string }> = {
  proposed:    { label: 'Proposed',    badge: 'bg-slate-100 text-slate-500'   },
  approved:    { label: 'Approved',    badge: 'bg-blue-100  text-blue-700'    },
  in_progress: { label: 'In Progress', badge: 'bg-amber-100 text-amber-700'   },
  review:      { label: 'Review',      badge: 'bg-violet-100 text-violet-700' },
  done:        { label: 'Done',        badge: 'bg-emerald-100 text-emerald-700' },
}

function isOverdue(deadline?: string): boolean {
  if (!deadline) return false
  return new Date(deadline) < new Date()
}

function formatDate(iso?: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const [deleting, setDeleting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const priority   = PRIORITY_STYLES[task.priority]
  const status     = STATUS_CONFIG[task.status]
  const StatusIcon = status.icon
  const overdue    = isOverdue(task.deadline) && task.status !== 'done'
  const stage      = task.workflow_stage ? STAGE_STYLES[task.workflow_stage] : null

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' })
      if (res.ok) onDelete(task.id)
    } finally {
      setDeleting(false)
      setShowConfirm(false)
    }
  }

  return (
    <div
      onClick={() => onEdit(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onEdit(task)
        }
      }}
      className={clsx(
        'bg-white rounded-xl border transition-all hover:shadow-md hover:-translate-y-0.5 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        task.status === 'done'
          ? 'border-slate-100 opacity-75'
          : overdue
          ? 'border-red-200'
          : 'border-slate-200'
      )}
    >
      <div className="p-4">

        {/* Top row: priority badge + stage badge + overdue + actions */}
        <div className="flex items-start gap-2 mb-3">
          <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full capitalize', priority.badge)}>
            {task.priority}
          </span>
          {stage && (
            <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', stage.badge)}>
              {stage.label}
            </span>
          )}
          {overdue && (
            <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
              <AlertTriangle size={10} />
              Overdue
            </span>
          )}
          <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(event) => {
                event.stopPropagation()
                onEdit(task)
              }}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              title="Edit task"
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={(event) => {
                event.stopPropagation()
                setShowConfirm(true)
              }}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Delete task"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3
          className={clsx(
            'font-semibold text-sm leading-snug hover:text-blue-600 transition-colors',
            task.status === 'done' ? 'line-through text-slate-400' : 'text-slate-800'
          )}
        >
          {task.title}
        </h3>

        {/* Description preview */}
        {task.description && (
          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Meeting source badge */}
        {task.source_meeting_id && (
          <Link
            href="/meetings"
            onClick={e => e.stopPropagation()}
            className="inline-flex items-center gap-1 mt-2 text-xs text-violet-600 bg-violet-50 hover:bg-violet-100 px-2 py-0.5 rounded-full transition-colors"
          >
            <Video size={10} />
            <span className="truncate max-w-40">
              {task.source_meeting_title ?? 'Meeting'}
            </span>
            <ArrowRight size={9} />
          </Link>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-50">
          {/* Status */}
          <div className={clsx('flex items-center gap-1.5 text-xs font-medium', status.color)}>
            <StatusIcon
              size={12}
              className={task.status === 'ongoing' ? 'animate-spin' : ''}
            />
            {status.label}
          </div>

          {/* Client */}
          {task.client && (
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <User size={11} />
              <span className="truncate max-w-24">{task.client}</span>
            </div>
          )}

          {/* Deadline */}
          {task.deadline && (
            <div className={clsx('flex items-center gap-1 text-xs ml-auto', overdue ? 'text-red-500 font-medium' : 'text-slate-400')}>
              <Calendar size={11} />
              {formatDate(task.deadline)}
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      {showConfirm && (
        <div className="px-4 pb-4 pt-0">
          <div className="bg-red-50 rounded-lg p-3">
            <p className="text-xs font-medium text-red-700 mb-2">Delete this task?</p>
            <div className="flex gap-2">
              <button
                onClick={(event) => {
                  event.stopPropagation()
                  setShowConfirm(false)
                }}
                className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation()
                  void handleDelete()
                }}
                disabled={deleting}
                className="flex-1 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
