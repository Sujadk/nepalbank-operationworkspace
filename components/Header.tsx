'use client'

import { usePathname } from 'next/navigation'
import { Bell, Search } from 'lucide-react'

const PAGE_TITLES: Record<string, { title: string; description: string }> = {
  '/':          { title: 'Dashboard',          description: 'Overview of your work and tasks' },
  '/projects':  { title: 'Projects',            description: 'Active projects — tasks, meetings, and owners' },
  '/tasks':     { title: 'Task Manager',        description: 'Create, track, and manage tasks' },
  '/meetings':  { title: 'Meeting Capture',     description: 'Paste transcripts and extract action items' },
  '/workflow':  { title: 'Workflow Assistant',  description: 'Design and document automation workflows' },
  '/debug':     { title: 'Debug Console',       description: 'Submit issues and get AI-powered solutions' },
  '/files':     { title: 'File Manager',        description: 'Upload, tag, and manage project files' },
}

export default function Header() {
  const pathname = usePathname()

  // Match exact or longest prefix
  const match =
    PAGE_TITLES[pathname] ??
    Object.entries(PAGE_TITLES)
      .filter(([key]) => key !== '/' && pathname.startsWith(key))
      .sort((a, b) => b[0].length - a[0].length)[0]?.[1] ??
    { title: 'nepalbank', description: '' }

  const today = new Date().toLocaleDateString('en-PH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-6 gap-4">
      {/* Page title */}
      <div className="flex-1">
        <h1 className="text-base font-semibold text-slate-800">{match.title}</h1>
        <p className="text-xs text-slate-500 hidden sm:block">{match.description}</p>
      </div>

      {/* Date */}
      <p className="text-xs text-slate-400 hidden md:block">{today}</p>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Search"
        >
          <Search size={16} />
        </button>
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors relative"
          aria-label="Notifications"
        >
          <Bell size={16} />
        </button>
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold ml-1">
          NB
        </div>
      </div>
    </header>
  )
}
