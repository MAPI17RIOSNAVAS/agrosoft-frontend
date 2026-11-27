import type { ReactNode } from 'react'

interface SectionCardProps {
  title: string
  subtitle?: string
  children: ReactNode
}

/** Tarjeta blanca con título verde, usada para cada gráfico del dashboard. */
export default function SectionCard({ title, subtitle, children }: SectionCardProps) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white px-5 py-[18px] shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <h3 className="mb-3.5 font-display text-sm font-bold text-brand-700">{title}</h3>
      {subtitle && <div className="-mt-2 mb-2.5 text-[11px] text-gray-500">{subtitle}</div>}
      {children}
    </section>
  )
}
