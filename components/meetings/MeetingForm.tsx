'use client'

import { useState } from 'react'
import { Sparkles, Loader2, AlertCircle, FileText } from 'lucide-react'
import type { MeetingExtraction } from '@/lib/ai'

interface MeetingFormProps {
  onResult: (title: string, transcript: string, extraction: MeetingExtraction) => void
}

const SAMPLE_TRANSCRIPT = `John: Okay let's start. We need to discuss the CRM integration issue and the upcoming client demo.

Maria: The webhook is failing because the payload format changed. I'll fix it today.

John: Good. Also, we need to prepare the demo slides for the client by Thursday.

Maria: I'll handle the slides. Should we include the new automation dashboard?

John: Yes, include it. We also decided to move the project deadline to April 25.

Maria: Noted. I'll also send the updated documentation to the client after the fix.

John: Perfect. Let's also schedule a follow-up call next Monday at 2PM.`

export default function MeetingForm({ onResult }: MeetingFormProps) {
  const [title,      setTitle]      = useState('')
  const [transcript, setTranscript] = useState('')
  const [processing, setProcessing] = useState(false)
  const [error,      setError]      = useState('')

  async function handleProcess() {
    if (!title.trim())      { setError('Please enter a meeting title.');      return }
    if (!transcript.trim()) { setError('Please paste your meeting notes or transcript.'); return }

    setProcessing(true)
    setError('')

    try {
      const res  = await fetch('/api/meetings/process', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ title: title.trim(), transcript: transcript.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Processing failed')
      onResult(title.trim(), transcript.trim(), data.extraction)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setProcessing(false)
    }
  }

  function loadSample() {
    setTitle('CRM Integration & Demo Prep Meeting')
    setTranscript(SAMPLE_TRANSCRIPT)
    setError('')
  }

  return (
    <div className="space-y-4">

      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">
          Meeting Title <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={e => { setTitle(e.target.value); setError('') }}
          placeholder="e.g. Weekly Sync — CRM Project"
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
        />
      </div>

      {/* Transcript */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-slate-600">
            Meeting Notes / Transcript <span className="text-red-500">*</span>
          </label>
          <button
            onClick={loadSample}
            className="text-xs text-blue-600 hover:underline flex items-center gap-1"
          >
            <FileText size={11} />
            Load sample
          </button>
        </div>
        <textarea
          value={transcript}
          onChange={e => { setTranscript(e.target.value); setError('') }}
          placeholder={`Paste your meeting transcript, notes, or minutes here...\n\nExamples:\n- Copy from Google Meet transcript\n- Paste typed meeting notes\n- Write key discussion points`}
          rows={12}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300 resize-none font-mono leading-relaxed"
        />
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-slate-400">
            {transcript.length > 0 ? `${transcript.split(/\s+/).filter(Boolean).length} words` : 'Supports any format: raw transcript, bullet points, or paragraphs'}
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 px-3 py-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Process button */}
      <button
        onClick={handleProcess}
        disabled={processing}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl transition-colors shadow-sm shadow-blue-600/20"
      >
        {processing ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Analyzing with AI…
          </>
        ) : (
          <>
            <Sparkles size={16} />
            Process with AI
          </>
        )}
      </button>

      {processing && (
        <p className="text-center text-xs text-slate-400">
          The AI is reading your transcript and extracting structured data…
        </p>
      )}
    </div>
  )
}
