'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Bug, Library, Loader2, CheckCircle2,
  ArrowRight, ShieldAlert, Shield,
  Zap, Filter, GitBranch,
} from 'lucide-react'
import clsx from 'clsx'
import DebugForm   from '@/components/debug/DebugForm'
import DebugResult from '@/components/debug/DebugResult'
import DebugCard   from '@/components/debug/DebugCard'
import type { DebugEntry } from '@/lib/types'
import type { DebugAnalysis } from '@/lib/ai'

type Tab    = 'analyze' | 'log'
type Filter = 'all' | 'unresolved' | 'resolved'

export default function DebugPage() {
  const [tab,     setTab]     = useState<Tab>('analyze')
  const [entries, setEntries] = useState<DebugEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState<Filter>('all')

  // Analyze flow
  const [analysis,    setAnalysis]    = useState<DebugAnalysis | null>(null)
  const [issueText,   setIssueText]   = useState('')
  const [contextText, setContextText] = useState('')
  const [issueTags,   setIssueTags]   = useState<string[]>([])

  // Success
  const [savedId, setSavedId] = useState<string | null>(null)

  // ── Fetch log ──────────────────────────────────
  const fetchEntries = useCallback(async () => {
    try {
      const res  = await fetch('/api/debug')
      const data = await res.json()
      setEntries(data.entries ?? [])
    } catch {
      setEntries([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  // ── Handlers ──────────────────────────────────
  function handleResult(issue: string, context: string, tags: string[], result: DebugAnalysis) {
    setIssueText(issue)
    setContextText(context)
    setIssueTags(tags)
    setAnalysis(result)
  }

  function handleSaved(id: string) {
    setSavedId(id)
    setAnalysis(null)
    setIssueText('')
    setContextText('')
    setIssueTags([])
    fetchEntries()
    setTab('log')
  }

  function handleReset() {
    setAnalysis(null)
    setIssueText('')
    setContextText('')
    setIssueTags([])
    setSavedId(null)
  }

  function handleDelete(id: string) {
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  function handleResolve(id: string, resolved: boolean) {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, resolved } : e))
  }

  // ── Filtered entries ───────────────────────────
  const filtered = entries.filter(e => {
    if (filter === 'unresolved') return !e.resolved
    if (filter === 'resolved')   return e.resolved
    return true
  })

  const unresolvedCount = entries.filter(e => !e.resolved).length

  return (
    <div className="space-y-5 max-w-6xl">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Debug Console</h2>
          <p className="text-sm text-slate-400">
            Describe an error → AI diagnoses root cause and suggests fixes
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unresolvedCount > 0 && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-100 px-3 py-1.5 rounded-lg">
              <ShieldAlert size={12} />
              {unresolvedCount} unresolved
            </span>
          )}
          <div className="text-xs text-slate-400 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
            {entries.length} entr{entries.length !== 1 ? 'ies' : 'y'} logged
          </div>
        </div>
      </div>

      {/* Success banner */}
      {savedId && (
        <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} className="text-emerald-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-emerald-800">Debug entry saved to Error Log!</p>
            <p className="text-sm text-emerald-600 mt-0.5">
              Mark it as resolved once the fix is applied.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setSavedId(null); setTab('log') }}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
            >
              View Log <ArrowRight size={12} />
            </button>
            <button
              onClick={() => setSavedId(null)}
              className="text-xs text-emerald-600 hover:text-emerald-800 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {([
          { value: 'analyze', label: 'Analyze Issue',            icon: Bug     },
          { value: 'log',     label: `Error Log (${entries.length})`, icon: Library },
        ] as const).map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              tab === value
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* ── ANALYZE TAB ─────────────────────────── */}
      {tab === 'analyze' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left: form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                <Bug size={16} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">Submit Your Issue</h3>
                <p className="text-xs text-slate-400">Plain language — include context for better diagnosis</p>
              </div>
            </div>
            <DebugForm onResult={handleResult} />
          </div>

          {/* Right: result or placeholder */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-y-auto max-h-[80vh]">
            {analysis ? (
              <DebugResult
                issue={issueText}
                context={contextText}
                tags={issueTags}
                analysis={analysis}
                onSaved={handleSaved}
                onReset={handleReset}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-72 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <Bug size={28} className="text-slate-400" />
                </div>
                <h3 className="font-semibold text-slate-600">AI Diagnosis</h3>
                <p className="text-sm text-slate-400 mt-1 max-w-xs leading-relaxed">
                  Describe your error and the AI will pinpoint the root cause with a step-by-step fix.
                </p>
                <div className="mt-5 space-y-2 w-full max-w-xs text-left">
                  {[
                    { icon: GitBranch, label: 'Root cause analysis',            color: 'text-red-400'     },
                    { icon: Zap,       label: 'Step-by-step solution',           color: 'text-emerald-400' },
                    { icon: ArrowRight,label: 'Alternative approaches',          color: 'text-blue-400'    },
                    { icon: Shield,    label: 'Prevention tips & best practices',color: 'text-amber-400'   },
                  ].map(({ icon: Icon, label, color }) => (
                    <div key={label} className="flex items-center gap-2 text-xs text-slate-400 bg-slate-50 px-3 py-2 rounded-lg">
                      <Icon size={13} className={color} />
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ERROR LOG TAB ─────────────────────────── */}
      {tab === 'log' && (
        <>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={24} className="animate-spin text-red-500" />
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <Bug size={24} className="text-slate-400" />
              </div>
              <p className="text-slate-500 font-medium">No debug entries yet.</p>
              <button
                onClick={() => setTab('analyze')}
                className="mt-4 flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 transition-colors"
              >
                <Bug size={15} />
                Analyze your first issue
              </button>
            </div>
          ) : (
            <div className="space-y-4">

              {/* Filter bar */}
              <div className="flex items-center gap-2 flex-wrap">
                <Filter size={13} className="text-slate-400" />
                {([
                  { value: 'all',        label: `All (${entries.length})`                         },
                  { value: 'unresolved', label: `Unresolved (${entries.filter(e => !e.resolved).length})` },
                  { value: 'resolved',   label: `Resolved (${entries.filter(e => e.resolved).length})`   },
                ] as const).map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setFilter(value)}
                    className={clsx(
                      'text-xs px-3 py-1.5 rounded-lg font-medium transition-colors',
                      filter === value
                        ? 'bg-red-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Cards */}
              {filtered.length === 0 ? (
                <div className="text-center py-12 text-sm text-slate-400">
                  No entries match this filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {filtered.map(entry => (
                    <DebugCard
                      key={entry.id}
                      entry={entry}
                      onDelete={handleDelete}
                      onResolve={handleResolve}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

    </div>
  )
}
