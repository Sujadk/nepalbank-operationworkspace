'use client'

import { useState } from 'react'
import {
  CheckSquare, Lightbulb, Gavel, AlignLeft,
  CheckCircle2, Square, Save, Loader2, AlertCircle,
  RefreshCw,
} from 'lucide-react'
import type { MeetingExtraction } from '@/lib/ai'

interface MeetingResultProps {
  title:      string
  transcript: string
  extraction: MeetingExtraction
  onSaved:    (meetingId: string, tasksCreated: number) => void
  onReset:    () => void
}

export default function MeetingResult({
  title,
  transcript,
  extraction,
  onSaved,
  onReset,
}: MeetingResultProps) {
  // Track which action items the user wants to convert to tasks
  const [selected, setSelected] = useState<Set<number>>(
    new Set(extraction.actionItems.map((_, i) => i))
  )
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')

  function toggleItem(index: number) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(index) ? next.delete(index) : next.add(index)
      return next
    })
  }

  function toggleAll() {
    if (selected.size === extraction.actionItems.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(extraction.actionItems.map((_, i) => i)))
    }
  }

  async function handleSave() {
    setSaving(true)
    setError('')

    try {
      const selectedActions = extraction.actionItems.filter((_, i) => selected.has(i))

      const res  = await fetch('/api/meetings', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          title,
          transcript,
          summary:          extraction.summary,
          actionItems:      extraction.actionItems,
          keyPoints:        extraction.keyPoints,
          decisions:        extraction.decisions,
          selectedActions,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save')
      onSaved(data.meeting.id, data.tasksCreated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-800 text-base">AI Extraction Results</h3>
          <p className="text-xs text-slate-400 mt-0.5">{title}</p>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <RefreshCw size={12} />
          New meeting
        </button>
      </div>

      {/* Summary */}
      <div className="bg-blue-50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <AlignLeft size={14} className="text-blue-600" />
          <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Summary</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{extraction.summary}</p>
      </div>

      {/* Action Items */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <CheckSquare size={14} className="text-emerald-600" />
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
              Action Items
            </span>
            <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {extraction.actionItems.length}
            </span>
          </div>
          {extraction.actionItems.length > 0 && (
            <button
              onClick={toggleAll}
              className="text-xs text-blue-600 hover:underline"
            >
              {selected.size === extraction.actionItems.length ? 'Deselect all' : 'Select all'}
            </button>
          )}
        </div>

        {extraction.actionItems.length === 0 ? (
          <p className="text-sm text-slate-400 italic">No action items found.</p>
        ) : (
          <div className="space-y-2">
            {extraction.actionItems.map((item, i) => (
              <button
                key={i}
                onClick={() => toggleItem(i)}
                className="w-full flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors text-left"
              >
                {selected.has(i)
                  ? <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                  : <Square       size={16} className="text-slate-300    shrink-0 mt-0.5" />
                }
                <span className={`text-sm leading-snug ${selected.has(i) ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                  {item}
                </span>
              </button>
            ))}
          </div>
        )}

        {extraction.actionItems.length > 0 && (
          <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
            {selected.size} of {extraction.actionItems.length} items will be created as tasks
          </p>
        )}
      </div>

      {/* Key Points */}
      {extraction.keyPoints.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb size={14} className="text-amber-500" />
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Key Points</span>
            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {extraction.keyPoints.length}
            </span>
          </div>
          <ul className="space-y-2">
            {extraction.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Decisions */}
      {extraction.decisions.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Gavel size={14} className="text-violet-600" />
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Decisions Made</span>
            <span className="bg-violet-100 text-violet-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {extraction.decisions.length}
            </span>
          </div>
          <ul className="space-y-2">
            {extraction.decisions.map((decision, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <Gavel size={13} className="text-violet-400 shrink-0 mt-0.5" />
                {decision}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          <AlertCircle size={15} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm shadow-emerald-600/20"
      >
        {saving ? (
          <><Loader2 size={16} className="animate-spin" /> Saving…</>
        ) : (
          <><Save size={16} /> Save Meeting &amp; Create {selected.size} Task{selected.size !== 1 ? 's' : ''}</>
        )}
      </button>

    </div>
  )
}
