'use client'

import { useState } from 'react'
import {
  Trash2, ChevronDown, ChevronUp, Calendar,
  CheckCircle2, Circle, AlertTriangle, ShieldAlert, Shield,
  GitBranch, Wrench, Lightbulb,
} from 'lucide-react'
import clsx from 'clsx'
import type { DebugEntry } from '@/lib/types'

interface DebugCardProps {
  entry:     DebugEntry
  onDelete:  (id: string) => void
  onResolve: (id: string, resolved: boolean) => void
}

const SEVERITY_CONFIG: Record<string, { label: string; bg: string; icon: React.ElementType }> = {
  low:      { label: 'Low',      bg: 'bg-slate-100  text-slate-600',  icon: Shield       },
  medium:   { label: 'Medium',   bg: 'bg-amber-100  text-amber-700',  icon: AlertTriangle },
  high:     { label: 'High',     bg: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
  critical: { label: 'Critical', bg: 'bg-red-100    text-red-700',    icon: ShieldAlert   },
}

// Infer severity from tags since DebugEntry doesn't store severity directly
function getSeverityFromTags(tags?: string[]): string {
  if (!tags) return 'medium'
  if (tags.includes('critical')) return 'critical'
  if (tags.includes('high'))     return 'high'
  if (tags.includes('low'))      return 'low'
  return 'medium'
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
  })
}

export default function DebugCard({ entry, onDelete, onResolve }: DebugCardProps) {
  const [expanded,    setExpanded]    = useState(false)
  const [deleting,    setDeleting]    = useState(false)
  const [resolving,   setResolving]   = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const severityKey = getSeverityFromTags(entry.tags)
  const severity    = SEVERITY_CONFIG[severityKey] ?? SEVERITY_CONFIG.medium
  const SevIcon     = severity.icon

  async function handleResolve() {
    setResolving(true)
    try {
      const res = await fetch(`/api/debug/${entry.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ resolved: !entry.resolved }),
      })
      if (res.ok) onResolve(entry.id, !entry.resolved)
    } finally {
      setResolving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await fetch(`/api/debug/${entry.id}`, { method: 'DELETE' })
      if (res.ok) onDelete(entry.id)
    } finally {
      setDeleting(false)
      setShowConfirm(false)
    }
  }

  return (
    <div className={clsx(
      'bg-white rounded-xl border transition-all',
      entry.resolved ? 'border-emerald-200 opacity-75' : 'border-slate-200 hover:shadow-md'
    )}>
      <div className="p-4">

        {/* Header */}
        <div className="flex items-start gap-3">
          <button
            onClick={handleResolve}
            disabled={resolving}
            title={entry.resolved ? 'Mark as unresolved' : 'Mark as resolved'}
            className="mt-0.5 shrink-0 text-slate-300 hover:text-emerald-500 transition-colors disabled:opacity-50"
          >
            {entry.resolved
              ? <CheckCircle2 size={18} className="text-emerald-500" />
              : <Circle size={18} />
            }
          </button>

          <div className="flex-1 min-w-0">
            <p className={clsx(
              'font-semibold text-sm leading-snug',
              entry.resolved ? 'text-slate-400 line-through' : 'text-slate-800'
            )}>
              {entry.issue.length > 100 ? entry.issue.slice(0, 100) + '…' : entry.issue}
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <Calendar size={10} className="text-slate-400" />
              <span className="text-xs text-slate-400">{formatDate(entry.created_at)}</span>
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

        {/* Meta row */}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className={clsx('flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full', severity.bg)}>
            <SevIcon size={10} />
            {severity.label}
          </span>
          {entry.resolved && (
            <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 size={10} />
              Resolved
            </span>
          )}
          {entry.tags && entry.tags.filter(t => !['critical','high','medium','low'].includes(t)).map(tag => (
            <span key={tag} className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Expanded analysis */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3 space-y-4">

          {/* Root Cause */}
          {entry.rootCause && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <GitBranch size={12} className="text-red-500" />
                <span className="text-xs font-semibold text-red-600 uppercase tracking-wide">Root Cause</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed bg-red-50 rounded-lg p-2.5">
                {entry.rootCause}
              </p>
            </div>
          )}

          {/* Solution */}
          {entry.solution && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Wrench size={12} className="text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Solution</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed bg-emerald-50 rounded-lg p-2.5 whitespace-pre-line">
                {entry.solution}
              </p>
            </div>
          )}

          {/* Prevention Tips */}
          {entry.preventionTips && entry.preventionTips.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Lightbulb size={12} className="text-amber-500" />
                <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">Prevention</span>
              </div>
              <ul className="space-y-1.5">
                {entry.preventionTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="text-amber-400 shrink-0 mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Context */}
          {entry.context && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Context</p>
              <pre className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
                {entry.context}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Delete confirmation */}
      {showConfirm && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3">
          <div className="bg-red-50 rounded-lg p-3">
            <p className="text-xs font-medium text-red-700 mb-2">Delete this debug entry?</p>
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
