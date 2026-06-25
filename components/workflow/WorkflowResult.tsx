'use client'

import { useState } from 'react'
import {
  Save, Loader2, AlertCircle, RefreshCw,
  CheckCircle2, Wrench, Zap, ChevronDown, ChevronUp,
  Lightbulb, GitBranch, BookMarked,
} from 'lucide-react'
import clsx from 'clsx'
import type { WorkflowGeneration } from '@/lib/ai'

interface WorkflowResultProps {
  description: string
  workflow:    WorkflowGeneration
  onSaved:     (id: string) => void
  onReset:     () => void
}

// ── Tool color mapping ─────────────────────────
const TOOL_COLORS: Record<string, string> = {
  'Make.com':     'bg-purple-100 text-purple-700',
  'n8n':          'bg-orange-100 text-orange-700',
  'Zapier':       'bg-orange-100 text-orange-700',
  'GoHighLevel':  'bg-blue-100   text-blue-700',
  'GHL':          'bg-blue-100   text-blue-700',
  'Webhook':      'bg-slate-100  text-slate-700',
  'REST API':     'bg-slate-100  text-slate-700',
  'Google Sheets':'bg-emerald-100 text-emerald-700',
  'Google Drive': 'bg-blue-100   text-blue-700',
  'Gmail':        'bg-red-100    text-red-700',
  'Slack':        'bg-violet-100 text-violet-700',
  'Notion':       'bg-slate-100  text-slate-700',
  'Airtable':     'bg-teal-100   text-teal-700',
}

function getToolColor(tool: string): string {
  return TOOL_COLORS[tool] ?? 'bg-slate-100 text-slate-600'
}

const COMPLEXITY_STYLES = {
  low:    { label: 'Low Complexity',    bg: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  medium: { label: 'Medium Complexity', bg: 'bg-amber-100   text-amber-700',   dot: 'bg-amber-500'   },
  high:   { label: 'High Complexity',   bg: 'bg-red-100     text-red-700',     dot: 'bg-red-500'     },
}

// ── Step card ──────────────────────────────────
function StepCard({ step, index }: { step: WorkflowGeneration['steps'][0]; index: number }) {
  const [expanded, setExpanded] = useState(index < 3)

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-slate-50 transition-colors"
      >
        {/* Step number */}
        <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
          {step.step}
        </div>

        {/* Title + tool */}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-800 text-sm truncate">{step.title}</p>
          {step.tool && (
            <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 inline-block', getToolColor(step.tool))}>
              {step.tool}
            </span>
          )}
        </div>

        {expanded ? <ChevronUp size={15} className="text-slate-400 shrink-0" /> : <ChevronDown size={15} className="text-slate-400 shrink-0" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-0 space-y-2 border-t border-slate-100">
          <p className="text-sm text-slate-600 leading-relaxed pt-3">{step.description}</p>
          {step.notes && (
            <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              <Lightbulb size={13} className="text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 leading-relaxed">{step.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────
export default function WorkflowResult({ description, workflow, onSaved, onReset }: WorkflowResultProps) {
  const [saving,    setSaving]    = useState(false)
  const [saveError, setSaveError] = useState('')
  const [asTemplate, setAsTemplate] = useState(false)

  const complexity = COMPLEXITY_STYLES[workflow.complexity] ?? COMPLEXITY_STYLES.medium

  async function handleSave() {
    setSaving(true)
    setSaveError('')
    try {
      const res  = await fetch('/api/workflow', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          name:        workflow.name,
          description: description,
          tools:       workflow.tools,
          steps:       workflow.steps,
          isTemplate:  asTemplate,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Save failed')
      onSaved(data.workflow.id)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-800 text-base leading-snug">{workflow.name}</h3>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className={clsx('flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full', complexity.bg)}>
              <span className={clsx('w-1.5 h-1.5 rounded-full', complexity.dot)} />
              {complexity.label}
            </span>
            <span className="text-xs text-slate-400">{workflow.steps.length} steps</span>
          </div>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors shrink-0"
        >
          <RefreshCw size={12} />
          New
        </button>
      </div>

      {/* Overview */}
      <div className="bg-gradient-to-br from-blue-50 to-violet-50 border border-blue-100 rounded-xl p-4">
        <p className="text-sm text-slate-700 leading-relaxed">{workflow.overview}</p>
      </div>

      {/* Tools */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <Wrench size={13} className="text-slate-500" />
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Tools Required</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {workflow.tools.map(tool => (
            <span key={tool} className={clsx('text-xs font-semibold px-3 py-1.5 rounded-full', getToolColor(tool))}>
              {tool}
            </span>
          ))}
        </div>
      </div>

      {/* Logic flow */}
      <div className="bg-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <GitBranch size={13} className="text-slate-400" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Logic Flow</span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed font-mono">{workflow.logic}</p>
      </div>

      {/* Steps */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Zap size={13} className="text-blue-500" />
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
            Step-by-Step Implementation
          </span>
        </div>
        <div className="space-y-2">
          {workflow.steps.map((step, i) => (
            <StepCard key={i} step={step} index={i} />
          ))}
        </div>
      </div>

      {/* Tips */}
      {workflow.tips.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 size={13} className="text-emerald-500" />
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Best Practices</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {workflow.tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2.5">
                <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-800 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Save error */}
      {saveError && (
        <div className="flex items-center gap-2 px-3 py-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          <AlertCircle size={15} className="shrink-0" />
          {saveError}
        </div>
      )}

      {/* Save options */}
      <div className="pt-2 border-t border-slate-100 space-y-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={asTemplate}
            onChange={e => setAsTemplate(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-slate-600 flex items-center gap-1.5">
            <BookMarked size={14} className="text-slate-400" />
            Save as reusable template
          </span>
        </label>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm shadow-emerald-600/20"
        >
          {saving ? (
            <><Loader2 size={16} className="animate-spin" /> Saving…</>
          ) : (
            <><Save size={16} /> Save to Library</>
          )}
        </button>
      </div>

    </div>
  )
}
