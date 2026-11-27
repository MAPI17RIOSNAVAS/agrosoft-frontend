import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center text-slate-400">
      <div className="mb-3.5 flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">{icon}</div>
      <strong className="mb-1 font-display text-base text-slate-800">{title}</strong>
      {description && <span className="mb-4 text-xs">{description}</span>}
      {action}
    </div>
  )
}
