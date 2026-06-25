'use client'

import { useState } from 'react'
import { Bug, Loader2, AlertCircle, Lightbulb, X } from 'lucide-react'
import type { DebugAnalysis } from '@/lib/ai'

interface DebugFormProps {
  onResult: (issue: string, context: string, tags: string[], analysis: DebugAnalysis) => void
}

const SAMPLE_ISSUES = [
  'Make.com webhook is not receiving data from the contact form on our website.',
  "GoHighLevel automation triggers aren't firing after a contact is added to a pipeline stage.",
  'n8n HTTP Request node returns 401 Unauthorized when calling the GoHighLevel API.',
  'Google Sheets node in Make.com duplicates rows instead of updating existing ones.',
  "Next.js API route returns 500 error in production but works fine locally.",
]

export default function DebugForm({ onResult }: DebugFormProps) {
  const [issue,      setIssue]      = useState('')
  const [context,    setContext]    = useState('')
  const [tagInput,   setTagInput]   = useState('')
  const [tags,       setTags]       = useState<string[]>([])
  const [analyzing,  setAnalyzing]  = useState(false)
  const [error,      setError]      = useState('')

  function addTag(value: string) {
    const t = value.trim().toLowerCase().replace(/\s+/g, '-')
    if (t && !tags.includes(t)) setTags(prev => [...prev, t])
    setTagInput('')
  }

  function removeTag(t: string) {
    setTags(prev => prev.filter(x => x !== t))
  }

  async function handleAnalyze() {
    if (!issue.trim()) { setError('Please describe the issue.'); return }
    setAnalyzing(true)
    setError('')

    try {
      const res  = await fetch('/api/debug/analyze', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ issue: issue.trim(), context: context.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Analysis failed')
      onResult(issue.trim(), context.trim(), tags, data.analysis)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setAnalyzing(false)
    }
  }

  function useSample(prompt: string) {
    setIssue(prompt)
    setError('')
  }

  return (
    <div className="space-y-5">

      {/* Issue */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          Describe the Issue <span className="text-red-500">*</span>
        </label>
        <textarea
          value={issue}
          onChange={e => { setIssue(e.target.value); setError('') }}
          placeholder={`Describe the bug or error in plain language...\n\nExamples:\n• "Webhook stopped receiving data after I changed the URL"\n• "Authentication keeps failing with 401 errors"\n• "Data is duplicating in Google Sheets"` }
          rows={6}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder:text-slate-300 resize-none leading-relaxed"
        />
      </div>

      {/* Context / Stack Trace */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          Context / Stack Trace{' '}
          <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          value={context}
          onChange={e => setContext(e.target.value)}
          placeholder="Paste error messages, stack traces, environment details, or steps to reproduce..."
          rows={5}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder:text-slate-300 resize-none leading-relaxed"
        />
        <p className="text-xs text-slate-400 mt-1">
          The more context you provide, the more precise the diagnosis
        </p>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tags</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {tags.map(t => (
            <span
              key={t}
              className="flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full"
            >
              {t}
              <button onClick={() => removeTag(t)} className="hover:text-red-900">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
        <input
          type="text"
          value={tagInput}
          onChange={e => setTagInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput) }
          }}
          placeholder="Type a tag and press Enter (e.g. make-com, webhook)"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder:text-slate-300"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 px-3 py-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Analyze button */}
      <button
        onClick={handleAnalyze}
        disabled={analyzing}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm shadow-red-600/20"
      >
        {analyzing ? (
          <><Loader2 size={16} className="animate-spin" /> Analyzing issue…</>
        ) : (
          <><Bug size={16} /> Analyze Issue</>
        )}
      </button>

      {analyzing && (
        <p className="text-center text-xs text-slate-400">
          The AI is diagnosing the root cause and preparing a fix…
        </p>
      )}

      {/* Samples */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb size={13} className="text-amber-500" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Try a sample issue
          </span>
        </div>
        <div className="space-y-2">
          {SAMPLE_ISSUES.map((prompt, i) => (
            <button
              key={i}
              onClick={() => useSample(prompt)}
              className="w-full text-left text-xs text-slate-600 bg-slate-50 hover:bg-red-50 hover:text-red-700 border border-slate-200 hover:border-red-200 px-3 py-2.5 rounded-lg transition-colors leading-relaxed"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

    </div>
  )
}
