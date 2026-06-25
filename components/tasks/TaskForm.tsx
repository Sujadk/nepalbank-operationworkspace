'use client'

import { useState } from 'react'
import { X, Loader2, AlertCircle, Sparkles, ChevronDown, ChevronUp, Wrench, AlertTriangle, Zap, ListChecks, Plus, Trash2, CheckSquare, Square } from 'lucide-react'
import clsx from 'clsx'
import type { Task, Priority, TaskStatus, TaskSuggestions, NextStep } from '@/lib/types'

interface TaskFormProps {
  task?: Task | null        // null = create mode, Task = edit mode
  onClose: () => void
  onSave:  (task: Task) => void
}

const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'low',    label: 'Low',    color: 'text-slate-600 bg-slate-100' },
  { value: 'medium', label: 'Medium', color: 'text-blue-700  bg-blue-100' },
  { value: 'high',   label: 'High',   color: 'text-amber-700 bg-amber-100' },
  { value: 'urgent', label: 'Urgent', color: 'text-red-700   bg-red-100' },
]

const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'done',    label: 'Done'    },
]

export default function TaskForm({ task, onClose, onSave }: TaskFormProps) {
  const isEditing = !!task

  const [form, setForm] = useState({
    title:       task?.title       ?? '',
    description: task?.description ?? '',
    client:      task?.client      ?? '',
    priority:    (task?.priority   ?? 'medium') as Priority,
    status:      (task?.status     ?? 'pending') as TaskStatus,
    deadline:    task?.deadline ? task.deadline.split('T')[0] : '',
    notes:       task?.notes       ?? '',
  })

  const [saving,        setSaving]        = useState(false)
  const [error,         setError]         = useState('')
  const [suggestions,   setSuggestions]   = useState<TaskSuggestions | null>(task?.ai_suggestions ?? null)
  const [loadingSug,    setLoadingSug]    = useState(false)
  const [sugError,      setSugError]      = useState('')
  const [showSug,       setShowSug]       = useState(Boolean(task?.ai_suggestions))
  const [nextSteps,     setNextSteps]     = useState<NextStep[]>(task?.next_steps ?? [])
  const [stepInput,     setStepInput]     = useState('')

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
    setError('')
  }

  function addStep() {
    const text = stepInput.trim()
    if (!text) return
    setNextSteps(prev => [...prev, { id: Date.now().toString(), text, done: false }])
    setStepInput('')
  }

  function toggleStep(id: string) {
    setNextSteps(prev => prev.map(s => s.id === id ? { ...s, done: !s.done } : s))
  }

  function removeStep(id: string) {
    setNextSteps(prev => prev.filter(s => s.id !== id))
  }

  async function handleGenerateSuggestions() {
    if (!task?.id) return
    setLoadingSug(true)
    setSugError('')
    try {
      const res = await fetch(`/api/tasks/${task.id}/suggest`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to generate suggestions')
      setSuggestions(data.suggestions)
      setShowSug(true)
    } catch (err) {
      setSugError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoadingSug(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) { setError('Title is required'); return }

    setSaving(true)
    setError('')

    try {
      const url    = isEditing ? `/api/tasks/${task.id}` : '/api/tasks'
      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          title:      form.title.trim(),
          deadline:   form.deadline ? new Date(form.deadline).toISOString() : undefined,
          next_steps: nextSteps,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to save task')

      onSave(data.task)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Modal card */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-semibold text-slate-800 text-base">
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEditing ? `Editing: ${task.title}` : 'Fill in the details below'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-50 text-red-700 text-sm">
              <AlertCircle size={15} className="shrink-0" />
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Fix CRM integration webhook"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="What needs to be done?"
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300 resize-none"
            />
          </div>

          {/* Client + Deadline row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Client / Project</label>
              <input
                type="text"
                value={form.client}
                onChange={e => set('client', e.target.value)}
                placeholder="e.g. CRM Project"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={e => set('deadline', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-600"
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Priority</label>
            <div className="flex gap-2">
              {PRIORITIES.map(p => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => set('priority', p.value)}
                  className={clsx(
                    'flex-1 py-2 rounded-lg text-xs font-semibold border-2 transition-all',
                    form.priority === p.value
                      ? `${p.color} border-current`
                      : 'text-slate-400 bg-slate-50 border-transparent hover:border-slate-200'
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
            <div className="flex gap-2">
              {STATUSES.map(s => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => set('status', s.value)}
                  className={clsx(
                    'flex-1 py-2 rounded-lg text-xs font-semibold border-2 transition-all',
                    form.status === s.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'text-slate-400 bg-slate-50 border-transparent hover:border-slate-200'
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Additional notes, blockers, references..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300 resize-none"
            />
          </div>

          {/* Next Steps checklist */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
              <ListChecks size={14} className="text-slate-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-700 flex-1">Next Steps</span>
              {nextSteps.length > 0 && (
                <span className="text-xs text-slate-400">
                  {nextSteps.filter(s => s.done).length}/{nextSteps.length} done
                </span>
              )}
            </div>

            <div className="px-4 pt-3 pb-2 space-y-1.5">
              {nextSteps.length === 0 && (
                <p className="text-xs text-slate-400 py-1">No steps yet — add one below</p>
              )}

              {/* Progress bar */}
              {nextSteps.length > 0 && (
                <div className="w-full h-1.5 bg-slate-100 rounded-full mb-2">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${(nextSteps.filter(s => s.done).length / nextSteps.length) * 100}%` }}
                  />
                </div>
              )}

              {nextSteps.map(step => (
                <div key={step.id} className="flex items-start gap-2 group">
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-500 transition-colors"
                  >
                    {step.done
                      ? <CheckSquare size={15} className="text-emerald-500" />
                      : <Square size={15} />
                    }
                  </button>
                  <span className={clsx(
                    'flex-1 text-xs leading-relaxed',
                    step.done ? 'line-through text-slate-400' : 'text-slate-700'
                  )}>
                    {step.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeStep(step.id)}
                    className="shrink-0 text-slate-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}

              {/* Add step input */}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={stepInput}
                  onChange={e => setStepInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addStep())}
                  placeholder="Add a next step…"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
                />
                <button
                  type="button"
                  onClick={addStep}
                  disabled={!stepInput.trim()}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 transition-colors"
                >
                  <Plus size={12} /> Add
                </button>
              </div>
            </div>
          </div>

          {/* AI Suggestions — edit mode only */}
          {isEditing && (
            <div className="rounded-xl border border-violet-200 bg-violet-50/50 overflow-hidden">
              {/* Header */}
              <div className="flex items-center gap-2 px-4 py-3">
                <Sparkles size={14} className="text-violet-500 shrink-0" />
                <span className="text-xs font-semibold text-violet-700 flex-1">AI Implementation Guide</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateSuggestions}
                    disabled={loadingSug}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-60 transition-colors"
                  >
                    {loadingSug
                      ? <><Loader2 size={11} className="animate-spin" /> Generating…</>
                      : <><Sparkles size={11} /> {suggestions ? 'Regenerate' : 'Generate'}</>
                    }
                  </button>
                  {suggestions && (
                    <button
                      type="button"
                      onClick={() => setShowSug(v => !v)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-violet-500 hover:bg-violet-100 transition-colors"
                    >
                      {showSug ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  )}
                </div>
              </div>

              {/* Error */}
              {sugError && (
                <div className="px-4 pb-3 text-xs text-red-600">{sugError}</div>
              )}

              {/* Suggestions content */}
              {suggestions && showSug && (
                <div className="px-4 pb-4 space-y-3 border-t border-violet-100 pt-3">

                  {/* Complexity badge */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Complexity:</span>
                    <span className={clsx(
                      'text-xs font-semibold px-2 py-0.5 rounded-full capitalize',
                      suggestions.complexity === 'low'    && 'bg-emerald-100 text-emerald-700',
                      suggestions.complexity === 'medium' && 'bg-amber-100 text-amber-700',
                      suggestions.complexity === 'high'   && 'bg-red-100 text-red-700',
                    )}>
                      {suggestions.complexity}
                    </span>
                  </div>

                  {/* Steps */}
                  {suggestions.steps.length > 0 && (
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                        <ListChecks size={12} className="text-violet-500" /> Implementation Steps
                      </p>
                      <ol className="space-y-1">
                        {suggestions.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                            <span className="w-4 h-4 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center shrink-0 text-[10px]">{i + 1}</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Quick Wins */}
                  {suggestions.quick_wins.length > 0 && (
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                        <Zap size={12} className="text-amber-500" /> Quick Wins
                      </p>
                      <ul className="space-y-1">
                        {suggestions.quick_wins.map((win, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                            <span className="text-amber-500 shrink-0">→</span>
                            {win}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tools */}
                  {suggestions.tools.length > 0 && (
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                        <Wrench size={12} className="text-blue-500" /> Recommended Tools
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestions.tools.map((tool, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Blockers */}
                  {suggestions.blockers.length > 0 && (
                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                        <AlertTriangle size={12} className="text-red-500" /> Potential Blockers
                      </p>
                      <ul className="space-y-1">
                        {suggestions.blockers.map((b, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                            <span className="text-red-400 shrink-0">!</span>
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </form>

        {/* Footer */}
        <div className="flex items-center gap-3 px-6 py-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Task'}
          </button>
        </div>

      </div>
    </div>
  )
}
