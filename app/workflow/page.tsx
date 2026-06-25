'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Wand2, Library, Loader2, CheckCircle2,
  ArrowRight, BookMarked, Zap,
} from 'lucide-react'
import clsx from 'clsx'
import WorkflowInput  from '@/components/workflow/WorkflowInput'
import WorkflowResult from '@/components/workflow/WorkflowResult'
import WorkflowCard   from '@/components/workflow/WorkflowCard'
import type { Workflow } from '@/lib/types'
import type { WorkflowGeneration } from '@/lib/ai'

type Tab = 'build' | 'library'

export default function WorkflowPage() {
  const [tab,       setTab]       = useState<Tab>('build')
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [loading,   setLoading]   = useState(true)

  // Build flow state
  const [generated,   setGenerated]   = useState<WorkflowGeneration | null>(null)
  const [description, setDescription] = useState('')

  // Success state
  const [savedId, setSavedId] = useState<string | null>(null)

  // ── Fetch library ───────────────────────────
  const fetchWorkflows = useCallback(async () => {
    try {
      const res  = await fetch('/api/workflow')
      const data = await res.json()
      setWorkflows(data.workflows ?? [])
    } catch {
      setWorkflows([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchWorkflows() }, [fetchWorkflows])

  // ── Handlers ─────────────────────────────────
  function handleGenerated(desc: string, wf: WorkflowGeneration) {
    setDescription(desc)
    setGenerated(wf)
  }

  function handleSaved(id: string) {
    setSavedId(id)
    setGenerated(null)
    setDescription('')
    fetchWorkflows()
    setTab('library')
  }

  function handleReset() {
    setGenerated(null)
    setDescription('')
    setSavedId(null)
  }

  function handleDeleted(id: string) {
    setWorkflows(prev => prev.filter(w => w.id !== id))
  }

  const templates = workflows.filter(w => w.isTemplate)
  const saved     = workflows.filter(w => !w.isTemplate)

  return (
    <div className="space-y-5 max-w-6xl">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Workflow Assistant</h2>
          <p className="text-sm text-slate-400">
            Describe any automation → get a step-by-step implementation plan
          </p>
        </div>
        <div className="text-xs text-slate-400 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
          {workflows.length} saved workflow{workflows.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Success banner */}
      {savedId && (
        <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} className="text-emerald-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-emerald-800">Workflow saved to library!</p>
            <p className="text-sm text-emerald-600 mt-0.5">
              You can view, reuse, and reference it in the Library tab.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setSavedId(null); setTab('library') }}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
            >
              View Library <ArrowRight size={12} />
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
          { value: 'build',   label: 'Build Workflow',              icon: Wand2    },
          { value: 'library', label: `Library (${workflows.length})`, icon: Library  },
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

      {/* ── BUILD TAB ────────────────────────────── */}
      {tab === 'build' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left: input */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <Wand2 size={16} className="text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">Describe Your Automation</h3>
                <p className="text-xs text-slate-400">Plain language — no technical knowledge needed</p>
              </div>
            </div>
            <WorkflowInput onResult={handleGenerated} />
          </div>

          {/* Right: result or placeholder */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-y-auto max-h-[80vh]">
            {generated ? (
              <WorkflowResult
                description={description}
                workflow={generated}
                onSaved={handleSaved}
                onReset={handleReset}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-72 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <Zap size={28} className="text-slate-400" />
                </div>
                <h3 className="font-semibold text-slate-600">Your Workflow Plan</h3>
                <p className="text-sm text-slate-400 mt-1 max-w-xs leading-relaxed">
                  Describe your automation and the AI will generate a complete, step-by-step implementation plan.
                </p>
                <div className="mt-5 space-y-2 w-full max-w-xs text-left">
                  {[
                    { icon: '🔧', label: 'Recommended tools (Make, n8n, GHL…)' },
                    { icon: '📋', label: 'Step-by-step implementation guide'     },
                    { icon: '🔀', label: 'Logic flow (trigger → action)'         },
                    { icon: '💡', label: 'Best practices & optimization tips'    },
                  ].map(({ icon, label }) => (
                    <div key={label} className="flex items-center gap-2 text-xs text-slate-400 bg-slate-50 px-3 py-2 rounded-lg">
                      <span>{icon}</span>
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── LIBRARY TAB ──────────────────────────── */}
      {tab === 'library' && (
        <>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={24} className="animate-spin text-blue-500" />
            </div>
          ) : workflows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <Library size={24} className="text-slate-400" />
              </div>
              <p className="text-slate-500 font-medium">No workflows saved yet.</p>
              <button
                onClick={() => setTab('build')}
                className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                <Wand2 size={15} />
                Build your first workflow
              </button>
            </div>
          ) : (
            <div className="space-y-6">

              {/* Templates section */}
              {templates.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <BookMarked size={14} className="text-violet-600" />
                    <h3 className="font-semibold text-slate-700 text-sm">Templates</h3>
                    <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                      {templates.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {templates.map(wf => (
                      <WorkflowCard key={wf.id} workflow={wf} onDelete={handleDeleted} />
                    ))}
                  </div>
                </div>
              )}

              {/* Saved workflows */}
              {saved.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Zap size={14} className="text-blue-500" />
                    <h3 className="font-semibold text-slate-700 text-sm">Saved Workflows</h3>
                    <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                      {saved.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {saved.map(wf => (
                      <WorkflowCard key={wf.id} workflow={wf} onDelete={handleDeleted} />
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </>
      )}

    </div>
  )
}
