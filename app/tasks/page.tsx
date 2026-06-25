'use client'

import { useState, useEffect, useCallback, useMemo, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Plus, Search, CheckSquare, Clock, Loader2,
  CheckCircle2, AlertTriangle, SlidersHorizontal, X, ChevronDown,
  Kanban, List,
} from 'lucide-react'
import clsx from 'clsx'
import TaskCard from '@/components/tasks/TaskCard'
import TaskForm from '@/components/tasks/TaskForm'
import type { Task, Priority, TaskStatus, WorkflowStage } from '@/lib/types'

// ── Types ──────────────────────────────────────
type StatusFilter      = TaskStatus    | 'all'
type PriorityFilter    = Priority      | 'all'
type StageFilter       = WorkflowStage | 'all'

// ── Pipeline stages config ─────────────────────
const PIPELINE_STAGES: { value: WorkflowStage; label: string; color: string; bg: string; dot: string }[] = [
  { value: 'proposed',    label: 'Proposed',    color: 'text-slate-600',   bg: 'bg-slate-50   border-slate-200',  dot: 'bg-slate-400'   },
  { value: 'approved',    label: 'Approved',    color: 'text-blue-700',    bg: 'bg-blue-50    border-blue-200',    dot: 'bg-blue-500'    },
  { value: 'in_progress', label: 'In Progress', color: 'text-amber-700',   bg: 'bg-amber-50   border-amber-200',  dot: 'bg-amber-500'   },
  { value: 'review',      label: 'Review',      color: 'text-violet-700',  bg: 'bg-violet-50  border-violet-200', dot: 'bg-violet-500'  },
  { value: 'done',        label: 'Done',        color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200',dot: 'bg-emerald-500' },
]

// ── Constants ─────────────────────────────────
const STATUS_TABS: { value: StatusFilter; label: string; icon: React.ElementType }[] = [
  { value: 'all',     label: 'All Tasks', icon: CheckSquare  },
  { value: 'pending', label: 'Pending',   icon: Clock        },
  { value: 'ongoing', label: 'Ongoing',   icon: Loader2      },
  { value: 'done',    label: 'Done',      icon: CheckCircle2 },
]

const PRIORITY_OPTS: { value: PriorityFilter; label: string }[] = [
  { value: 'all',    label: 'All Priorities' },
  { value: 'urgent', label: 'Urgent'         },
  { value: 'high',   label: 'High'           },
  { value: 'medium', label: 'Medium'         },
  { value: 'low',    label: 'Low'            },
]

const EMPTY_MESSAGES: Record<StatusFilter, string> = {
  all:     'No tasks yet. Create your first one!',
  pending: 'No pending tasks.',
  ongoing: 'No ongoing tasks.',
  done:    'No completed tasks yet.',
}

// ── Component ─────────────────────────────────
function TasksPage() {
  const searchParams = useSearchParams()
  const taskIdFromUrl = searchParams.get('task')
  const shouldOpenCreate = searchParams.get('new') === '1'
  const [tasks,            setTasks]            = useState<Task[]>([])
  const [loading,          setLoading]          = useState(true)
  const [search,           setSearch]           = useState('')
  const [statusFilter,     setStatusFilter]     = useState<StatusFilter>('all')
  const [priorityFilter,   setPriorityFilter]   = useState<PriorityFilter>('all')
  const [stageFilter,      setStageFilter]      = useState<StageFilter>('all')
  const [meetingFilter,    setMeetingFilter]    = useState('all')
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([])
  const [projectFilter,    setProjectFilter]    = useState('all')
  const [modalOpen,        setModalOpen]        = useState(false)
  const [editingTask,      setEditingTask]      = useState<Task | null>(null)
  const [showFilters,      setShowFilters]      = useState(false)
  const [assigneeSearch,   setAssigneeSearch]   = useState('')
  const [viewMode,         setViewMode]         = useState<'grid' | 'pipeline'>('grid')

  const uniqueAssignees = useMemo(() => (
    Array.from(
      new Set(
        tasks
          .map(task => task.assignee?.trim())
          .filter((assignee): assignee is string => Boolean(assignee))
      )
    ).sort((a, b) => a.localeCompare(b))
  ), [tasks])

  const uniqueMeetings = useMemo(() => {
    const seen = new Map<string, string>()
    for (const task of tasks) {
      if (task.source_meeting_id && task.source_meeting_title) {
        seen.set(task.source_meeting_id, task.source_meeting_title)
      }
    }
    return Array.from(seen.entries()).map(([id, title]) => ({ id, title }))
  }, [tasks])

  // ── Data fetching ────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      const res  = await fetch('/api/tasks')
      const data = await res.json()
      setTasks(data.tasks ?? [])
    } catch {
      setTasks([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  useEffect(() => {
    const searchValue = searchParams.get('search') ?? ''
    const statusValue = searchParams.get('status')
    const priorityValue = searchParams.get('priority')
    const projectValue = searchParams.get('project') ?? 'all'
    const assigneeValues = searchParams.getAll('assignee').filter(Boolean)

    setSearch(searchValue)
    setStatusFilter(
      statusValue === 'pending' || statusValue === 'ongoing' || statusValue === 'done'
        ? statusValue
        : 'all'
    )
    setPriorityFilter(
      priorityValue === 'low' || priorityValue === 'medium' || priorityValue === 'high' || priorityValue === 'urgent'
        ? priorityValue
        : 'all'
    )
    setProjectFilter(projectValue)
    setSelectedAssignees(assigneeValues)
    setShowFilters(Boolean(priorityValue || projectValue !== 'all' || assigneeValues.length > 0))

    if (shouldOpenCreate) {
      setEditingTask(null)
      setModalOpen(true)
    }
  }, [searchParams, shouldOpenCreate])

  useEffect(() => {
    if (taskIdFromUrl && tasks.length > 0) {
      const matchedTask = tasks.find(task => task.id === taskIdFromUrl)
      if (matchedTask) {
        setEditingTask(matchedTask)
        setModalOpen(true)
      }
    }
  }, [taskIdFromUrl, tasks])

  // ── Derived state ────────────────────────────
  const filtered = tasks.filter(task => {
    if (statusFilter   !== 'all' && task.status         !== statusFilter)   return false
    if (priorityFilter !== 'all' && task.priority       !== priorityFilter) return false
    if (stageFilter    !== 'all' && task.workflow_stage !== stageFilter)    return false
    if (projectFilter  !== 'all' && task.project        !== projectFilter)  return false
    if (meetingFilter  !== 'all' && task.source_meeting_id !== meetingFilter) return false
    if (selectedAssignees.length > 0) {
      const taskAssignee = task.assignee?.trim()
      const matchesNamedAssignee = taskAssignee ? selectedAssignees.includes(taskAssignee) : false
      const matchesUnassigned = !taskAssignee && selectedAssignees.includes('__unassigned__')
      if (!matchesNamedAssignee && !matchesUnassigned) return false
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      return (
        task.title.toLowerCase().includes(q)       ||
        task.description?.toLowerCase().includes(q) ||
        task.client?.toLowerCase().includes(q) ||
        task.project?.toLowerCase().includes(q) ||
        task.assignee?.toLowerCase().includes(q)
      )
    }
    return true
  })

  const visibleAssignees = uniqueAssignees.filter(assignee =>
    assignee.toLowerCase().includes(assigneeSearch.toLowerCase())
  )

  const counts = {
    all:     tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    ongoing: tasks.filter(t => t.status === 'ongoing').length,
    done:    tasks.filter(t => t.status === 'done').length,
    urgent:  tasks.filter(t => t.priority === 'urgent').length,
  }

  // ── Handlers ─────────────────────────────────
  function openCreate() {
    setEditingTask(null)
    setModalOpen(true)
  }

  function openEdit(task: Task) {
    setEditingTask(task)
    setModalOpen(true)
  }

  function handleSaved(saved: Task) {
    setTasks(prev => {
      const exists = prev.find(t => t.id === saved.id)
      return exists
        ? prev.map(t => (t.id === saved.id ? saved : t))
        : [saved, ...prev]
    })
    setModalOpen(false)
    setEditingTask(null)
  }

  function handleDeleted(id: string) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  function clearFilters() {
    setSearch('')
    setStatusFilter('all')
    setPriorityFilter('all')
    setStageFilter('all')
    setMeetingFilter('all')
    setProjectFilter('all')
    setSelectedAssignees([])
    setAssigneeSearch('')
  }

  function toggleAssignee(value: string) {
    setSelectedAssignees(prev =>
      prev.includes(value)
        ? prev.filter(entry => entry !== value)
        : [...prev, value]
    )
  }

  const hasActiveFilters = Boolean(
    search ||
    statusFilter   !== 'all' ||
    priorityFilter !== 'all' ||
    stageFilter    !== 'all' ||
    meetingFilter  !== 'all' ||
    projectFilter  !== 'all' ||
    selectedAssignees.length > 0
  )
  const hasAdvancedFilters = (
    priorityFilter !== 'all' ||
    stageFilter    !== 'all' ||
    meetingFilter  !== 'all' ||
    projectFilter  !== 'all' ||
    selectedAssignees.length > 0
  )

  // ── Render ────────────────────────────────────
  return (
    <div className="space-y-5 max-w-6xl">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Task Manager</h2>
          <p className="text-sm text-slate-400">
            {counts.all} task{counts.all !== 1 ? 's' : ''} total
            {counts.urgent > 0 && (
              <span className="ml-2 text-red-500 font-medium">
                · {counts.urgent} urgent
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Grid / Pipeline toggle */}
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={clsx(
                'p-1.5 rounded-md transition-colors',
                viewMode === 'grid' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'
              )}
              title="Grid view"
            >
              <List size={15} />
            </button>
            <button
              onClick={() => setViewMode('pipeline')}
              className={clsx(
                'p-1.5 rounded-md transition-colors',
                viewMode === 'pipeline' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400 hover:text-slate-600'
              )}
              title="Pipeline view"
            >
              <Kanban size={15} />
            </button>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm shadow-blue-600/25"
          >
            <Plus size={16} />
            New Task
          </button>
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
        {STATUS_TABS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setStatusFilter(value)}
            className={clsx(
              'flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all',
              statusFilter === value
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            )}
          >
            <Icon size={14} className={value === 'ongoing' && statusFilter === value ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">{label}</span>
            <span className={clsx(
              'text-xs px-1.5 py-0.5 rounded-full font-semibold',
              statusFilter === value ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-500'
            )}>
              {counts[value]}
            </span>
          </button>
        ))}
      </div>

      {/* Search + filter bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks by title, description, or client…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(v => !v)}
          className={clsx(
            'flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors',
            showFilters || hasAdvancedFilters
              ? 'bg-blue-50 border-blue-200 text-blue-700'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          )}
        >
          <SlidersHorizontal size={15} />
          <span className="hidden sm:inline">Filters</span>
          {hasAdvancedFilters && (
            <span className="w-2 h-2 rounded-full bg-blue-600" />
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-500 hover:bg-slate-50 transition-colors"
          >
            <X size={14} />
            <span className="hidden sm:inline">Clear</span>
          </button>
        )}
      </div>

      {/* Advanced filters */}
      {showFilters && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">Task filters</p>
              <p className="text-xs text-slate-400 mt-1">Filter by assignee, priority, and project without leaving the page.</p>
            </div>
            <button
              onClick={clearFilters}
              className="text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors"
            >
              Reset all
            </button>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Priority</span>
            <div className="flex items-center gap-2 flex-wrap">
              {PRIORITY_OPTS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setPriorityFilter(opt.value)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                    priorityFilter === opt.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-500">Pipeline Stage</span>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setStageFilter('all')}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  stageFilter === 'all'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                )}
              >
                All Stages
              </button>
              {PIPELINE_STAGES.map(s => (
                <button
                  key={s.value}
                  onClick={() => setStageFilter(s.value)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                    stageFilter === s.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {uniqueMeetings.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500">Source Meeting</span>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setMeetingFilter('all')}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                    meetingFilter === 'all'
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                  )}
                >
                  All Meetings
                </button>
                {uniqueMeetings.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setMeetingFilter(m.id)}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all max-w-48 truncate',
                      meetingFilter === m.id
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                    )}
                    title={m.title}
                  >
                    {m.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-500">Filter by Assignee</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={assigneeSearch}
                onChange={event => setAssigneeSearch(event.target.value)}
                placeholder="Search assignees..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-300"
              />
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setSelectedAssignees([])}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  selectedAssignees.length === 0
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                )}
              >
                All
              </button>
              <button
                onClick={() => toggleAssignee('__unassigned__')}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  selectedAssignees.includes('__unassigned__')
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                )}
              >
                Unassigned
              </button>
              {visibleAssignees.map(assignee => (
                <button
                  key={assignee}
                  onClick={() => toggleAssignee(assignee)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                    selectedAssignees.includes(assignee)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                  )}
                >
                  {assignee}
                </button>
              ))}
            </div>

            {visibleAssignees.length === 0 && (
              <p className="text-xs text-slate-400">No assignees match that search.</p>
            )}
          </div>

          {projectFilter !== 'all' && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500">Project</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-semibold">
                {projectFilter}
                <button
                  onClick={() => setProjectFilter('all')}
                  className="text-blue-500 hover:text-blue-700"
                  title="Clear project filter"
                >
                  <X size={12} />
                </button>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Results count when filtering */}
      {hasActiveFilters && (
        <p className="text-xs text-slate-500">
          Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {counts.all} tasks
        </p>
      )}

      {/* Tasks — grid or pipeline view */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-blue-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
            {hasActiveFilters
              ? <Search size={24} className="text-slate-400" />
              : <CheckSquare size={24} className="text-slate-400" />
            }
          </div>
          <p className="text-slate-500 font-medium">
            {hasActiveFilters ? 'No tasks match your filters.' : EMPTY_MESSAGES[statusFilter]}
          </p>
          {!hasActiveFilters && statusFilter === 'all' && (
            <button
              onClick={openCreate}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Plus size={15} />
              Create your first task
            </button>
          )}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-3 text-sm text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === 'pipeline' ? (
        /* ── Pipeline (Kanban) View ── */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STAGES.map(stage => {
            const stageTasks = filtered.filter(t => (t.workflow_stage ?? 'proposed') === stage.value)
            return (
              <div key={stage.value} className={clsx('flex-shrink-0 w-72 rounded-2xl border p-3 space-y-3', stage.bg)}>
                {/* Column header */}
                <div className="flex items-center gap-2 px-1">
                  <span className={clsx('w-2 h-2 rounded-full shrink-0', stage.dot)} />
                  <span className={clsx('text-xs font-bold uppercase tracking-wide', stage.color)}>
                    {stage.label}
                  </span>
                  <span className="ml-auto text-xs font-semibold text-slate-500 bg-white px-1.5 py-0.5 rounded-full">
                    {stageTasks.length}
                  </span>
                </div>
                {/* Cards */}
                {stageTasks.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400">No tasks</div>
                ) : (
                  stageTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={openEdit}
                      onDelete={handleDeleted}
                    />
                  ))
                )}
              </div>
            )
          })}
        </div>
      ) : (
        /* ── Grid View ── */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={openEdit}
              onDelete={handleDeleted}
            />
          ))}
        </div>
      )}

      {/* Urgent banner */}
      {counts.urgent > 0 && priorityFilter !== 'urgent' && (
        <div
          className="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl cursor-pointer hover:bg-red-100 transition-colors"
          onClick={() => { setPriorityFilter('urgent'); setStatusFilter('all') }}
        >
          <AlertTriangle size={16} className="text-red-600 shrink-0" />
          <p className="text-sm text-red-700 font-medium">
            You have <span className="font-bold">{counts.urgent} urgent</span> task{counts.urgent !== 1 ? 's' : ''} that need attention.
          </p>
          <span className="ml-auto text-xs text-red-500 underline">View</span>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <TaskForm
          task={editingTask}
          onClose={() => { setModalOpen(false); setEditingTask(null) }}
          onSave={handleSaved}
        />
      )}

    </div>
  )
}

export default function TasksPageWrapper() {
  return <Suspense fallback={null}><TasksPage /></Suspense>
}
