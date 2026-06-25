'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  PlusCircle, History, CheckCircle2, Loader2,
  CheckSquare, ArrowRight, FolderKanban, X,
} from 'lucide-react'
import Link from 'next/link'
import clsx from 'clsx'
import MeetingForm   from '@/components/meetings/MeetingForm'
import MeetingResult from '@/components/meetings/MeetingResult'
import MeetingCard   from '@/components/meetings/MeetingCard'
import type { Meeting, Task } from '@/lib/types'
import type { MeetingExtraction } from '@/lib/ai'

type Tab = 'capture' | 'history'

// ── Success banner ────────────────────────────
function SuccessBanner({
  tasksCreated,
  onDismiss,
}: {
  tasksCreated: number
  onDismiss:    () => void
}) {
  return (
    <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
        <CheckCircle2 size={20} className="text-emerald-600" />
      </div>
      <div className="flex-1">
        <p className="font-semibold text-emerald-800">Meeting saved!</p>
        <p className="text-sm text-emerald-600 mt-0.5">
          {tasksCreated > 0
            ? `${tasksCreated} task${tasksCreated !== 1 ? 's' : ''} were automatically created from action items.`
            : 'Meeting summary saved to your records.'}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {tasksCreated > 0 && (
          <Link
            href="/tasks"
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <CheckSquare size={13} />
            View Tasks
            <ArrowRight size={12} />
          </Link>
        )}
        <button
          onClick={onDismiss}
          className="text-xs text-emerald-600 hover:text-emerald-800 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors"
        >
          Dismiss
        </button>
      </div>
    </div>
  )
}

// ── Main page ──────────────────────────────────
export default function MeetingsPage() {
  const [tab,           setTab]           = useState<Tab>('capture')
  const [meetings,      setMeetings]      = useState<Meeting[]>([])
  const [tasks,         setTasks]         = useState<Task[]>([])
  const [loading,       setLoading]       = useState(true)
  const [projectFilter, setProjectFilter] = useState('all')

  // Capture flow state
  const [extraction, setExtraction] = useState<MeetingExtraction | null>(null)
  const [capTitle,   setCapTitle]   = useState('')
  const [capScript,  setCapScript]  = useState('')

  // Success state
  const [savedCount,  setSavedCount]  = useState<number | null>(null)

  // ── Fetch meetings + tasks ─────────────────────
  const fetchData = useCallback(async () => {
    try {
      const [mRes, tRes] = await Promise.all([
        fetch('/api/meetings'),
        fetch('/api/tasks'),
      ])
      const [mData, tData] = await Promise.all([mRes.json(), tRes.json()])
      setMeetings(mData.meetings ?? [])
      setTasks(tData.tasks ?? [])
    } catch {
      setMeetings([])
      setTasks([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  // ── Derived ──────────────────────────────────
  const uniqueProjects = useMemo(() => (
    Array.from(new Set(meetings.map(m => m.project).filter((p): p is string => Boolean(p)))).sort()
  ), [meetings])

  const filteredMeetings = useMemo(() => (
    projectFilter === 'all' ? meetings : meetings.filter(m => m.project === projectFilter)
  ), [meetings, projectFilter])

  // Map meeting id → linked tasks
  const tasksByMeeting = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const task of tasks) {
      if (task.source_meeting_id) {
        const list = map.get(task.source_meeting_id) ?? []
        list.push(task)
        map.set(task.source_meeting_id, list)
      }
    }
    return map
  }, [tasks])

  // ── Handlers ─────────────────────────────────
  function handleExtracted(title: string, transcript: string, ex: MeetingExtraction) {
    setCapTitle(title)
    setCapScript(transcript)
    setExtraction(ex)
  }

  function handleSaved(_meetingId: string, tasksCreated: number) {
    setSavedCount(tasksCreated)
    setExtraction(null)
    setCapTitle('')
    setCapScript('')
    fetchData()
    setTab('history')
  }

  function handleReset() {
    setExtraction(null)
    setCapTitle('')
    setCapScript('')
  }

  function handleDeleted(id: string) {
    setMeetings(prev => prev.filter(m => m.id !== id))
  }

  return (
    <div className="space-y-5 max-w-6xl">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Meeting Capture</h2>
          <p className="text-sm text-slate-400">
            Paste your transcript → AI extracts action items, key points &amp; decisions
          </p>
        </div>
        <div className="text-xs text-slate-400 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
          {meetings.length} meeting{meetings.length !== 1 ? 's' : ''} saved
        </div>
      </div>

      {/* Success banner */}
      {savedCount !== null && (
        <SuccessBanner
          tasksCreated={savedCount}
          onDismiss={() => setSavedCount(null)}
        />
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {([
          { value: 'capture', label: 'New Capture', icon: PlusCircle },
          { value: 'history', label: `History (${meetings.length})`, icon: History },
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

      {/* ── CAPTURE TAB ─────────────────────────── */}
      {tab === 'capture' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left: input form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                <span className="text-base">🎙️</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">Input Transcript</h3>
                <p className="text-xs text-slate-400">Paste notes, transcript, or minutes</p>
              </div>
            </div>
            <MeetingForm onResult={handleExtracted} />
          </div>

          {/* Right: results or placeholder */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            {extraction ? (
              <MeetingResult
                title={capTitle}
                transcript={capScript}
                extraction={extraction}
                onSaved={handleSaved}
                onReset={handleReset}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full min-h-64 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <span className="text-3xl">🤖</span>
                </div>
                <h3 className="font-semibold text-slate-600">AI Results</h3>
                <p className="text-sm text-slate-400 mt-1 max-w-xs leading-relaxed">
                  After processing, the AI will extract action items, key points, and decisions here.
                </p>
                <div className="mt-5 space-y-2 w-full max-w-xs text-left">
                  {[
                    { icon: '✅', label: 'Action Items → Auto Tasks' },
                    { icon: '💡', label: 'Key Discussion Points'     },
                    { icon: '⚖️',  label: 'Decisions Made'            },
                    { icon: '📝', label: 'Meeting Summary'           },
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

      {/* ── HISTORY TAB ─────────────────────────── */}
      {tab === 'history' && (
        <>
          {/* Project filter row */}
          {uniqueProjects.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <FolderKanban size={14} className="text-slate-400 shrink-0" />
              <button
                onClick={() => setProjectFilter('all')}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  projectFilter === 'all'
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                )}
              >
                All Projects
              </button>
              {uniqueProjects.map(proj => (
                <button
                  key={proj}
                  onClick={() => setProjectFilter(proj)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                    projectFilter === proj
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                  )}
                >
                  {proj}
                </button>
              ))}
              {projectFilter !== 'all' && (
                <button
                  onClick={() => setProjectFilter('all')}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 ml-1"
                >
                  <X size={12} />
                  Clear
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={24} className="animate-spin text-blue-500" />
            </div>
          ) : filteredMeetings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <span className="text-2xl">🎥</span>
              </div>
              <p className="text-slate-500 font-medium">
                {projectFilter !== 'all' ? 'No meetings for this project.' : 'No meetings captured yet.'}
              </p>
              {projectFilter !== 'all' ? (
                <button
                  onClick={() => setProjectFilter('all')}
                  className="mt-3 text-sm text-blue-600 hover:underline"
                >
                  Show all meetings
                </button>
              ) : (
                <button
                  onClick={() => setTab('capture')}
                  className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
                >
                  <PlusCircle size={15} />
                  Capture your first meeting
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMeetings.map(meeting => (
                <MeetingCard
                  key={meeting.id}
                  meeting={meeting}
                  onDelete={handleDeleted}
                  linkedTasks={tasksByMeeting.get(meeting.id) ?? []}
                />
              ))}
            </div>
          )}
        </>
      )}

    </div>
  )
}
