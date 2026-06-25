'use client'

import { useState } from 'react'
import {
  Save, Loader2, AlertCircle, RefreshCw,
  CheckCircle2, AlertTriangle, ShieldAlert, Shield,
  Lightbulb, Wrench, GitBranch, Copy, Check,
} from 'lucide-react'
import clsx from 'clsx'
import type { DebugAnalysis } from '@/lib/ai'

interface DebugResultProps {
  issue:    string
  context:  string
  tags:     string[]
  analysis: DebugAnalysis
  onSaved:  (id: string) => void
  onReset:  () => void
}

const SEVERITY_CONFIG = {
  low:      { label: 'Low',      bg: 'bg-slate-100  text-slate-600',  dot: 'bg-slate-400',   icon: Shield,       bar: 'bg-slate-400'   },
  medium:   { label: 'Medium',   bg: 'bg-amber-100  text-amber-700',  dot: 'bg-amber-500',   icon: AlertTriangle,bar: 'bg-amber-500'   },
  high:     { label: 'High',     bg: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500',  icon: AlertTriangle,bar: 'bg-orange-500'  },
  critical: { label: 'Critical', bg: 'bg-red-100    text-red-700',    dot: 'bg-red-500',     icon: ShieldAlert,  bar: 'bg-red-600'     },
}

export default function DebugResult({ issue, context, tags, analysis, onSaved, onReset }: DebugResultProps) {
  const [saving,    setSaving]    = useState(false)
  const [saveError, setSaveError] = useState('')
  const [copied,    setCopied]    = useState(false)

  const severity = SEVERITY_CONFIG[analysis.severity] ?? SEVERITY_CONFIG.medium
  const SeverityIcon = severity.icon

  async function handleSave() {
    setSaving(true)
    setSaveError('')
    try {
      const res  = await fetch('/api/debug', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          issue,
          context:              context || undefined,
          rootCause:            analysis.rootCause,
          solution:             analysis.solution,
          alternativeSolutions: analysis.alternativeSolutions,
          preventionTips:       analysis.preventionTips,
          tags:                 [...tags, ...analysis.tags],
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Save failed')
      onSaved(data.entry.id)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function copyToClipboard() {
    const text = [
      `ISSUE: ${issue}`,
      '',
      `ROOT CAUSE:\n${analysis.rootCause}`,
      '',
      `SOLUTION:\n${analysis.solution}`,
      '',
      analysis.alternativeSolutions.length > 0
        ? `ALTERNATIVES:\n${analysis.alternativeSolutions.map((s, i) => `${i + 1}. ${s}`).join('\n')}`
        : '',
      '',
      analysis.preventionTips.length > 0
        ? `PREVENTION:\n${analysis.preventionTips.map((t, i) => `${i + 1}. ${t}`).join('\n')}`
        : '',
    ].filter(Boolean).join('\n')

    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-400 mb-1 uppercase tracking-wide font-semibold">Issue</p>
          <h3 className="font-bold text-slate-800 text-sm leading-snug line-clamp-2">{issue}</h3>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={clsx('flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full', severity.bg)}>
              <span className={clsx('w-1.5 h-1.5 rounded-full', severity.dot)} />
              <SeverityIcon size={11} />
              {severity.label} Severity
            </span>
            {analysis.tags.map(tag => (
              <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            onClick={copyToClipboard}
            title="Copy to clipboard"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
          </button>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <RefreshCw size={12} />
            New
          </button>
        </div>
      </div>

      {/* Root Cause */}
      <div className="bg-red-50 border border-red-100 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <GitBranch size={13} className="text-red-500" />
          <span className="text-xs font-semibold text-red-600 uppercase tracking-wide">Root Cause</span>
        </div>
        <p className="text-sm text-red-800 leading-relaxed">{analysis.rootCause}</p>
      </div>

      {/* Solution */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Wrench size={13} className="text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Recommended Fix</span>
        </div>
        <div className="text-sm text-emerald-900 leading-relaxed whitespace-pre-line">{analysis.solution}</div>
      </div>

      {/* Alternative Solutions */}
      {analysis.alternativeSolutions.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <GitBranch size={13} className="text-blue-500" />
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Alternative Approaches</span>
          </div>
          <div className="space-y-2">
            {analysis.alternativeSolutions.map((alt, i) => (
              <div key={i} className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2.5">
                <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="text-xs text-blue-900 leading-relaxed">{alt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Prevention Tips */}
      {analysis.preventionTips.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb size={13} className="text-amber-500" />
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Prevention Tips</span>
          </div>
          <div className="space-y-2">
            {analysis.preventionTips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2.5">
                <CheckCircle2 size={13} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800 leading-relaxed">{tip}</p>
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

      {/* Save */}
      <div className="pt-2 border-t border-slate-100">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm shadow-red-600/20"
        >
          {saving ? (
            <><Loader2 size={16} className="animate-spin" /> Saving…</>
          ) : (
            <><Save size={16} /> Save to Error Log</>
          )}
        </button>
      </div>

    </div>
  )
}
