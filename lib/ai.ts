/**
 * ai.ts - Google Gemini API integration
 *
 * Used for:
 *  - Meeting transcript parsing
 *  - Workflow suggestions
 *  - Debug analysis
 *  - Task implementation suggestions
 *  - Project roadmap suggestions
 */

import { GoogleGenerativeAI } from '@google/generative-ai'

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash'

function getClient() {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('Missing GEMINI_API_KEY in .env.local')
  return new GoogleGenerativeAI(key)
}

async function createJsonResponse<T>(
  system: string,
  prompt: string
): Promise<T> {
  const genAI = getClient()

  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    systemInstruction:
      system +
      '\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown, no code fences, no explanation — just the raw JSON object.',
  })

  const result = await model.generateContent(prompt)
  const response = await result.response
  let text = response.text() ?? ''

  // Strip markdown code fences if Gemini wraps output anyway
  text = text
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim()

  // Extract the outermost JSON object
  const firstBrace = text.indexOf('{')
  const lastBrace  = text.lastIndexOf('}')
  if (firstBrace !== -1 && lastBrace !== -1) {
    text = text.substring(firstBrace, lastBrace + 1)
  }

  try {
    return JSON.parse(text) as T
  } catch {
    console.error('RAW GEMINI OUTPUT:', text)
    throw new Error('Gemini returned invalid JSON. Please try again.')
  }
}

// ── Meeting Extraction ──────────────────────────────────────────────────────

export interface MeetingExtraction {
  summary: string
  actionItems: string[]
  keyPoints: string[]
  decisions: string[]
}

export async function extractMeetingData(
  transcript: string,
  title: string
): Promise<MeetingExtraction> {
  return createJsonResponse<MeetingExtraction>(
    'You are an expert meeting analyst. Extract structured information from meeting notes or transcripts.',
    `Meeting Title: ${title}

--- TRANSCRIPT / NOTES ---
${transcript}
--- END ---

Return a JSON object with this exact shape:
{
  "summary":     "2-3 sentence overview of what was discussed",
  "actionItems": ["Specific task to be done (by whom if mentioned)", "..."],
  "keyPoints":   ["Main topic or discussion point", "..."],
  "decisions":   ["Explicit decision or agreement made", "..."]
}

Rules:
- Action items must be concrete and actionable
- If a category has no items, return an empty array []
- Keep each item concise (under 150 characters)`
  )
}

// ── Workflow Generation ─────────────────────────────────────────────────────

export type WorkflowComplexity = 'low' | 'medium' | 'high'

export interface WorkflowStep {
  step: number
  title: string
  description: string
  tool?: string
  notes?: string
}

export interface WorkflowGeneration {
  name: string
  overview: string
  tools: string[]
  steps: WorkflowStep[]
  logic: string
  complexity: WorkflowComplexity
  tips: string[]
}

export async function generateStructuredWorkflow(
  description: string
): Promise<WorkflowGeneration> {
  return createJsonResponse<WorkflowGeneration>(
    'You are a senior automation engineer specializing in Make.com, n8n, Zapier, GoHighLevel (GHL), and custom API/webhook integrations. Provide detailed, implementable automation plans.',
    `Design a complete automation workflow for this requirement:

"${description}"

Return a JSON object with this exact shape:
{
  "name":     "Short descriptive workflow name (max 60 chars)",
  "overview": "2-3 sentence description of what this workflow does and the business value",
  "tools":    ["Tool1", "Tool2"],
  "steps": [
    {
      "step":        1,
      "title":       "Step title (max 60 chars)",
      "description": "Detailed description of what happens in this step",
      "tool":        "Specific tool used",
      "notes":       "Optional config tips or gotchas"
    }
  ],
  "logic":      "Trigger -> Condition -> Action flow in plain English",
  "complexity": "low",
  "tips":       ["Actionable best practice", "Optimization tip"]
}

Rules:
- complexity must be exactly "low", "medium", or "high"
- Tools: Make.com, n8n, Zapier, GoHighLevel, Webhook, REST API, Google Sheets, Gmail, Slack, Notion, Airtable
- Steps must be concrete and implementable by a developer
- Consider the business context of nepalbank, a modern digital bank: retail & business banking, lending, payments, onboarding, collections, compliance`
  )
}

// ── Task Suggestions ────────────────────────────────────────────────────────

export interface TaskSuggestionResult {
  steps:      string[]
  tools:      string[]
  blockers:   string[]
  quick_wins: string[]
  complexity: 'low' | 'medium' | 'high'
}

export async function generateTaskSuggestions(
  title: string,
  description: string,
  project?: string
): Promise<TaskSuggestionResult> {
  return createJsonResponse<TaskSuggestionResult>(
    'You are a senior automation engineer specializing in Make.com, n8n, Zapier, GoHighLevel, REST APIs, and AI-driven business workflows.',
    `Generate an implementation guide for this task:

Title: ${title}
${description ? `Description: ${description}` : ''}
${project ? `Project: ${project}` : ''}

Return a JSON object with this exact shape:
{
  "steps":      ["Step 1: ...", "Step 2: ..."],
  "tools":      ["Tool/platform name", "..."],
  "blockers":   ["Potential blocker or dependency", "..."],
  "quick_wins": ["Easy first action to get started", "..."],
  "complexity": "medium"
}

Rules:
- steps: 3–6 concrete, numbered action steps
- tools: specific tools (n8n, Make.com, OpenAI, Supabase, GHL, etc.)
- blockers: real dependencies, approvals, or technical risks
- quick_wins: 1–2 things that can be done immediately to show progress
- complexity must be exactly "low", "medium", or "high"`
  )
}

// ── Project Suggestions ─────────────────────────────────────────────────────

export interface ProjectSuggestionResult {
  phases:     { name: string; description: string; tasks: string[] }[]
  tools:      string[]
  risks:      string[]
  next_steps: string[]
  complexity: 'low' | 'medium' | 'high'
}

export async function generateProjectSuggestions(
  projectName: string,
  projectDescription: string
): Promise<ProjectSuggestionResult> {
  return createJsonResponse<ProjectSuggestionResult>(
    'You are a senior automation engineer and project strategist. Provide practical, phase-based implementation roadmaps for automation and AI projects.',
    `Generate a project implementation roadmap for:

Project: ${projectName}
Description: ${projectDescription}

Return a JSON object with this exact shape:
{
  "phases": [
    { "name": "Phase 1: ...", "description": "What gets done in this phase", "tasks": ["Specific task", "..."] }
  ],
  "tools":      ["Specific tool or platform", "..."],
  "risks":      ["Key risk or dependency", "..."],
  "next_steps": ["First concrete action to take now", "..."],
  "complexity": "high"
}

Rules:
- phases: 2–4 phases with clear names and 2–4 tasks each
- tools: specific tools for the project context
- risks: real project risks, integration challenges, or approval dependencies
- next_steps: 2–3 immediate actions the team can take this week
- complexity must be exactly "low", "medium", or "high"`
  )
}

// ── Debug Analysis ──────────────────────────────────────────────────────────

export type DebugSeverity = 'low' | 'medium' | 'high' | 'critical'

export interface DebugAnalysis {
  rootCause: string
  solution: string
  alternativeSolutions: string[]
  preventionTips: string[]
  severity: DebugSeverity
  tags: string[]
}

export async function analyzeDebugIssue(
  issue: string,
  context?: string
): Promise<DebugAnalysis> {
  return createJsonResponse<DebugAnalysis>(
    'You are a senior automation and software engineer specializing in Make.com, n8n, Zapier, GoHighLevel, REST APIs, webhooks, and Next.js/Node.js apps. Diagnose bugs precisely and provide actionable fixes.',
    `Analyze this issue and return a complete diagnostic report:

ISSUE:
${issue}
${context ? `\nCONTEXT / STACK TRACE:\n${context}` : ''}

Return a JSON object with this exact shape:
{
  "rootCause":            "Clear, specific explanation of why this is happening",
  "solution":             "Step-by-step fix with numbered steps",
  "alternativeSolutions": ["Alternative fix 1", "Alternative fix 2"],
  "preventionTips":       ["How to prevent this in the future", "Best practice"],
  "severity":             "low",
  "tags":                 ["relevant-tag", "tool-name"]
}

Rules:
- severity must be exactly "low", "medium", "high", or "critical"
- solution must be actionable steps, not generic advice
- alternativeSolutions: 2-3 approaches when possible
- tags: 2-5 lowercase kebab-case tags`
  )
}
