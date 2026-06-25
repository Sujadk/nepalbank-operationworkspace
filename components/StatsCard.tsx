import clsx from 'clsx'
import type { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  color?: 'blue' | 'amber' | 'emerald' | 'red' | 'violet' | 'slate'
  description?: string
}

const COLOR_MAP = {
  blue:    { bg: 'bg-blue-50',   icon: 'bg-blue-600',   text: 'text-blue-600' },
  amber:   { bg: 'bg-amber-50',  icon: 'bg-amber-500',  text: 'text-amber-600' },
  emerald: { bg: 'bg-emerald-50',icon: 'bg-emerald-600',text: 'text-emerald-600' },
  red:     { bg: 'bg-red-50',    icon: 'bg-red-600',    text: 'text-red-600' },
  violet:  { bg: 'bg-violet-50', icon: 'bg-violet-600', text: 'text-violet-600' },
  slate:   { bg: 'bg-slate-50',  icon: 'bg-slate-600',  text: 'text-slate-600' },
}

export default function StatsCard({
  label,
  value,
  icon: Icon,
  color = 'blue',
  description,
}: StatsCardProps) {
  const c = COLOR_MAP[color]

  return (
    <div className={clsx('rounded-xl p-5 border border-slate-200 bg-white')}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
          <p className={clsx('text-3xl font-bold mt-1', c.text)}>{value}</p>
          {description && (
            <p className="text-xs text-slate-400 mt-1">{description}</p>
          )}
        </div>
        <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center', c.icon)}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  )
}
