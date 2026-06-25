'use client'

import { useState } from 'react'
import { Trash2, Wrench, ChevronDown, ChevronUp, Calendar, BookMarked, Zap } from 'lucide-react'
import clsx from 'clsx'
import type { Workflow } from '@/lib/types'

interface WorkflowCardProps {
  workflow: Workflow
  onDelete: (id: string) => void
}

const COMPLEXITY_BADGE: Record<string, string> = {
  low:    'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100   text-amber-700',
  high:   'bg-red-100     text-red-700',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

export default function WorkflowCard({ workflow, onDelete }: WorkflowCardProps) {
  const [expanded,    setExpanded]    = useState(false)
  const [deleting,    setDeleting]    = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  // Try to read complexity from first step tag or description
  const complexity = (workflow as unknown as { complexity?: string }).complexity

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await fetch(`/api/workflow/${workflow.id}`, { method: 'DELETE' })
      if (res.ok) onDelete(workflow.id)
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
          <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
            <Zap size={16} className="text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-800 text-sm leading-snug">{workflow.name}</h3>
              {workflow.isTemplate && (
                <span className="flex items-center gap-1 text-xs font-medium text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full">
                  <BookMarked size={10} />
                  Template
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Calendar size={11} className="text-slate-400" />
              <span className="text-xs text-slate-400">{formatDate(workflow.created_at)}</span>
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

        {/* Description */}
        {workflow.description && (
          <p className="text-xs text-slate-500 mt-3 leading-relaxed line-clamp-2">
            {workflow.description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-50 flex-wrap">
          {complexity && (
            <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full capitalize', COMPLEXITY_BADGE[complexity] ?? 'bg-slate-100 text-slate-600')}>
              {complexity}
            </span>
          )}
          <div className="flex items-center gap-1 text-xs text-blue-600">
            <Zap size={11} />
            {workflow.steps.length} steps
          </div>
          {workflow.tools.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Wrench size={11} />
              {workflow.tools.slice(0, 3).join(', ')}
              {workflow.tools.length > 3 && ` +${workflow.tools.length - 3}`}
            </div>
          )}
        </div>
      </div>

      {/* Expanded steps */}
      {expanded && workflow.steps.length > 0 && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Steps</p>
          <ol className="space-y-2.5">
            {workflow.steps.map((step) => (
              <li key={step.step} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {step.step}
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-700">{step.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{step.description}</p>
                  {step.tool && (
                    <span className="text-xs text-slate-400 mt-0.5 block">Tool: {step.tool}</span>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Delete confirmation */}
      {showConfirm && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3">
          <div className="bg-red-50 rounded-lg p-3">
            <p className="text-xs font-medium text-red-700 mb-2">Delete this workflow?</p>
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
