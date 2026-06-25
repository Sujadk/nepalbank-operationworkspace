'use client'

import { useState } from 'react'
import { Wand2, Loader2, AlertCircle, Lightbulb } from 'lucide-react'

interface WorkflowInputProps {
  onResult: (description: string, workflow: import('@/lib/ai').WorkflowGeneration) => void
}

const SAMPLE_PROMPTS = [
  'When a new lead fills out a form on our website, add them to GoHighLevel CRM, send a welcome email, and notify the sales team on Slack.',
  'Every morning at 8AM, generate a daily summary of all pending tasks and send it to my email.',
  'When a client books an appointment via Calendly, create a task in the system, add them to a Google Sheet, and send a confirmation SMS.',
  'Sync new customer data from our website contact form to a Google Sheet and trigger a follow-up email sequence in GHL.',
  'When a support ticket is marked as resolved in our system, send a satisfaction survey to the client and log the response.',
]

export default function WorkflowInput({ onResult }: WorkflowInputProps) {
  const [description, setDescription] = useState('')
  const [generating,  setGenerating]  = useState(false)
  const [error,       setError]       = useState('')

  async function handleGenerate() {
    if (!description.trim()) { setError('Please describe the workflow you want to build.'); return }
    setGenerating(true)
    setError('')

    try {
      const res  = await fetch('/api/workflow/generate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ description: description.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Generation failed')
      onResult(description.trim(), data.workflow)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setGenerating(false)
    }
  }

  function useSample(prompt: string) {
    setDescription(prompt)
    setError('')
  }

  return (
    <div className="space-y-5">

      {/* Main input */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          Describe Your Workflow <span className="text-red-500">*</span>
        </label>
        <textarea
          value={description}
          onChange={e => { setDescription(e.target.value); setError('') }}
          placeholder={`Describe what you want to automate in plain language...\n\nExamples:\n• "When a lead fills a form, add to CRM and send welcome email"\n• "Every Monday, send a task summary report to my Slack"\n• "Auto-sync contact form data to Google Sheets"`}
          rows={8}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300 resize-none leading-relaxed"
        />
        <p className="text-xs text-slate-400 mt-1">
          {description.length > 0
            ? `${description.split(/\s+/).filter(Boolean).length} words — the more detail, the better the plan`
            : 'Be specific about triggers, actions, and tools you prefer'}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 px-3 py-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={generating}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm shadow-blue-600/20"
      >
        {generating ? (
          <><Loader2 size={16} className="animate-spin" /> Building workflow plan…</>
        ) : (
          <><Wand2 size={16} /> Generate Workflow Plan</>
        )}
      </button>

      {generating && (
        <p className="text-center text-xs text-slate-400">
          The AI is designing your step-by-step automation plan…
        </p>
      )}

      {/* Sample prompts */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb size={13} className="text-amber-500" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Try a sample prompt
          </span>
        </div>
        <div className="space-y-2">
          {SAMPLE_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              onClick={() => useSample(prompt)}
              className="w-full text-left text-xs text-slate-600 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 hover:border-blue-200 px-3 py-2.5 rounded-lg transition-colors leading-relaxed"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

    </div>
  )
}
