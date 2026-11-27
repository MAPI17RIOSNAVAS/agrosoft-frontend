import type { LucideIcon } from 'lucide-react'

interface KpiCardProps {
  Icon: LucideIcon
  label: string
  value: string | number
  onClick?: () => void
  /** `monochrome` = tarjeta gris del dashboard admin; `plain` = sin recuadro en el icono. */
  variant?: 'monochrome' | 'plain'
  underlineLabel?: boolean
}

export default function KpiCard({ Icon, label, value, onClick, variant = 'monochrome', underlineLabel = false }: KpiCardProps) {
  const plain = variant === 'plain'
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      onClick={onClick}
      className={`flex items-center gap-3.5 rounded-xl border border-gray-200 bg-white px-5 py-[18px] text-left shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-shadow ${onClick ? 'cursor-pointer hover:shadow-[0_4px_16px_rgba(0,0,0,0.1)]' : ''}`}
    >
      <div className={`flex size-11 shrink-0 items-center justify-center rounded-[10px] ${plain ? 'bg-transparent' : 'border border-gray-200 bg-slate-50'}`}>
        <Icon size={20} color="#111827" strokeWidth={1.8} />
      </div>
      <div>
        <div className="font-display text-[30px] font-extrabold leading-none text-gray-900">{value}</div>
        <div className={`mt-1.5 text-sm font-semibold text-gray-600 ${underlineLabel ? 'underline underline-offset-[3px]' : ''}`}>{label}</div>
      </div>
    </Tag>
  )
}
