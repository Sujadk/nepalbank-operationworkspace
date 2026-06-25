// ─────────────────────────────────────────────
// Core Types — nepalbank Workspace
// ─────────────────────────────────────────────

export type Priority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'pending' | 'ongoing' | 'done'
export type WorkflowStage = 'proposed' | 'approved' | 'in_progress' | 'review' | 'done'

// ── Task AI Suggestions ───────────────────────
export interface TaskSuggestions {
  steps:       string[]
  tools:       string[]
  blockers:    string[]
  quick_wins:  string[]
  complexity:  'low' | 'medium' | 'high'
}

// ── Next Step (manual checklist item on a task) ──
export interface NextStep {
  id: string   // small unique key for React list reconciliation
  text: string
  done: boolean
}

// ── Task ──────────────────────────────────────
export interface Task {
  id: string
  title: string
  description: string
  client?: string
  project?: string              // which project this belongs to
  assignee?: string             // who is responsible
  priority: Priority
  status: TaskStatus
  workflow_stage?: WorkflowStage // pipeline stage: proposed → approved → in_progress → review → done
  deadline?: string             // ISO date string
  notes?: string
  tags?: string[]
  next_steps?: NextStep[]       // manual checklist: what still needs doing
  source_meeting_id?: string    // originating meeting ID
  source_meeting_title?: string // originating meeting title (denormalized for display)
  ai_suggestions?: TaskSuggestions // AI-generated implementation guide
  relatedFiles?: string[]       // file paths relative to /uploads
  created_at: string            // ISO datetime
  updated_at: string            // ISO datetime
}

export type CreateTaskInput = Omit<Task, 'id' | 'created_at' | 'updated_at'>
export type UpdateTaskInput = Partial<Omit<Task, 'id' | 'created_at'>>

// ── Meeting action item (structured) ──────────
export interface ActionItem {
  task: string
  assignee?: string
  status?: 'unknown' | 'pending' | 'done'
}

// ── Meeting ───────────────────────────────────
export interface Meeting {
  id: string
  title: string
  date?: string            // YYYY-MM-DD
  transcript?: string      // raw transcript (optional for direct captures)
  summary?: string
  actionItems?: (string | ActionItem)[]
  keyPoints?: string[]
  decisions?: string[]
  participants?: string[]
  project?: string         // which project this belongs to
  generatedTaskIds?: string[]
  created_at: string
  updated_at?: string
}

export type CreateMeetingInput = Pick<Meeting, 'title' | 'transcript'>

// ── Workflow ──────────────────────────────────
export interface WorkflowStep {
  step: number
  title: string
  description: string
  tool?: string
  notes?: string
}

export interface Workflow {
  id: string
  name: string
  description: string
  tools: string[]
  steps: WorkflowStep[]
  isTemplate: boolean
  tags?: string[]
  created_at: string
}

export type CreateWorkflowInput = Omit<Workflow, 'id' | 'created_at'>

// ── Debug / Error Entry ───────────────────────
export interface DebugEntry {
  id: string
  issue: string
  context?: string
  rootCause?: string
  solution?: string
  alternativeSolutions?: string[]
  preventionTips?: string[]
  tags?: string[]
  resolved: boolean
  created_at: string
}

export type CreateDebugInput = Pick<DebugEntry, 'issue' | 'context' | 'tags'>

// ── Uploaded File ─────────────────────────────
export interface UploadedFile {
  id: string
  originalName: string
  fileName: string
  filePath: string      // relative path from project root
  size: number          // bytes
  mimeType: string
  tags?: string[]
  relatedTaskId?: string
  uploaded_at: string
}

// ── Log Entry ─────────────────────────────────
export type LogLevel = 'info' | 'warn' | 'error'

export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  data?: unknown
}

// ── Dashboard Stats ───────────────────────────
export interface DashboardStats {
  tasks: {
    total: number
    pending: number
    ongoing: number
    done: number
    urgent: number
  }
  meetings: number
  workflows: number
  debugEntries: number
  projects: number
}
