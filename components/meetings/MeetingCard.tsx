'use client'

import { useState } from 'react'
import { Trash2, CheckSquare, Lightbulb, Gavel, Calendar, ChevronDown, ChevronUp, Link2, Clock, Loader2, CheckCircle2, User } from 'lucide-react'
import Link from 'next/link'
import type { Meeting, Task } from '@/lib/types'

interface MeetingCardProps {
  meeting:      Meeting
  onDelete:     (id: string) => void
  linkedTasks?: Task[]
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PH', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const TASK_STATUS_ICON: Record<string, React.ReactNode> = {
  pending: <Clock size={11} className="text-slate-400" />,
  ongoing: <Loader2 size={11} className="text-blue-500 animate-spin" />,
  done:    <CheckCircle2 size={11} className="text-emerald-500" />,
}

const STAGE_DOT: Record<string, string> = {
  proposed:    'bg-slate-400',
  approved:    'bg-blue-500',
  in_progress: 'bg-amber-500',
  review:      'bg-violet-500',
  done:        'bg-emerald-500',
}

export default function MeetingCard({ meeting, onDelete, linkedTasks = [] }: MeetingCardProps) {
  const [expanded,    setExpanded]    = useState(false)
  const [deleting,    setDeleting]    = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await fetch(`/api/meetings/${meeting.id}`, { method: 'DELETE' })
      if (res.ok) onDelete(meeting.id)
    } finally {
      setDeleting(false)
      setShowConfirm(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 hover:shadow-md transition-all">
      <div className="p-4">

        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
            <span className="text-lg">🎥</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-800 text-sm leading-snug truncate">
              {meeting.title}
            </h3>
            <div className="flex items-center gap-1 mt-0.5 text-xs text-slate-400">
              <Calendar size={11} />
              {formatDate(meeting.created_at)}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setExpanded(v => !v)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <button
              onClick={() => setShowConfirm(true)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Summary */}
        {meeting.summary && (
          <p className="text-xs text-slate-500 mt-3 leading-relaxed line-clamp-2">
            {meeting.summary}
          </p>
        )}

        {/* Stats row */}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-50 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-emerald-600">
            <CheckSquare size={12} />
            <span>{meeting.actionItems?.length ?? 0} actions</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-amber-600">
            <Lightbulb size={12} />
            <span>{meeting.keyPoints?.length ?? 0} points</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-violet-600">
            <Gavel size={12} />
            <span>{meeting.decisions?.length ?? 0} decisions</span>
          </div>
          {(meeting.generatedTaskIds?.length ?? 0) > 0 && (
            <div className="ml-auto text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
              {meeting.generatedTaskIds!.length} tasks
            </div>
          )}
          {linkedTasks.length > 0 && (meeting.generatedTaskIds?.length ?? 0) === 0 && (
            <div className="ml-auto text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
              {linkedTasks.length} linked tasks
            </div>
          )}
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3 space-y-3">

          {/* Linked tasks from this meeting */}
          {linkedTasks.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Link2 size={11} />
                Generated Tasks ({linkedTasks.length})
              </p>
              <ul className="space-y-1.5">
                {linkedTasks.map(task => (
                  <li key={task.id}>
                    <Link
                      href={`/tasks?task=${task.id}`}
                      className="flex items-center gap-2 text-xs text-slate-600 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition-colors group"
                    >
                      {TASK_STATUS_ICON[task.status]}
                      {task.workflow_stage && (
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${STAGE_DOT[task.workflow_stage] ?? 'bg-slate-400'}`} />
                      )}
                      <span className="flex-1 truncate">{task.title}</span>
                      {task.assignee && (
                        <span className="flex items-center gap-0.5 text-slate-400 group-hover:text-blue-500 shrink-0">
                          <User size={9} />
                          <span className="truncate max-w-20">{task.assignee.split(' ')[0]}</span>
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(meeting.actionItems?.length ?? 0) > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Action Items</p>
              <ul className="space-y-1.5">
                {meeting.actionItems!.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <CheckSquare size={12} className="text-emerald-500 shrink-0 mt-0.5" />
                    {typeof item === 'string' ? item : item.task}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(meeting.keyPoints?.length ?? 0) > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Key Points</p>
              <ul className="space-y-1.5">
                {meeting.keyPoints!.map((point, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <Lightbulb size={12} className="text-amber-500 shrink-0 mt-0.5" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(meeting.decisions?.length ?? 0) > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Decisions</p>
              <ul className="space-y-1.5">
                {meeting.decisions!.map((d, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <Gavel size={12} className="text-violet-500 shrink-0 mt-0.5" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Delete confirmation */}
      {showConfirm && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3">
          <div className="bg-red-50 rounded-lg p-3">
            <p className="text-xs font-medium text-red-700 mb-2">Delete this meeting record?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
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
