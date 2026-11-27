import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { STATUS_VENTA, money, type EstadoVenta } from '../../data/produccion'

export const card = 'rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]'
export const control = 'h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 outline-none focus:border-deep'
export const textareaCls = `${control} !h-[74px] resize-y py-[9px]`
export const primaryBtn = 'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border-0 bg-deep px-[15px] text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50'
export const secondaryBtn = 'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600'
export const linkBtn = 'inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-extrabold text-deep'
export const TH = 'whitespace-nowrap bg-slate-50 px-3 py-[11px] text-left text-[11px] font-bold uppercase tracking-[0.035em] text-slate-500'
export const TD = 'whitespace-nowrap border-t border-slate-100 px-3 py-[11px] text-slate-600'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`${card} ${className}`}>{children}</section>
}

export function SalesPageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <header className="mb-4 flex items-start justify-between gap-[18px] max-sm:flex-col">
      <div>
        <h1 className="m-0 font-display text-[28px] font-bold leading-tight text-slate-900">{title}</h1>
        <p className="mb-0 mt-[7px] text-[13px] leading-normal text-slate-500">{subtitle}</p>
      </div>
      {action}
    </header>
  )
}

export function Kpi({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <Card className="px-4 py-3.5">
      <small className="text-slate-400">{label}</small>
      <strong className="mt-[5px] block font-display text-xl" style={{ color: color ?? '#0f172a' }}>{value}</strong>
    </Card>
  )
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-[15px]">
      <h2 className="m-0 font-display text-base font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="mb-0 mt-1 text-[11px] text-slate-500">{subtitle}</p>}
    </div>
  )
}

export function Help({ children }: { children: ReactNode }) {
  return <div className="mt-1 text-[10px] text-slate-500">{children}</div>
}

export function ValidationMessage({ children }: { children: ReactNode }) {
  return <div className="mt-1 text-[10px] font-semibold text-red-600">{children}</div>
}

export function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <small className="text-[10px] text-slate-400">{label}</small>
      <strong className="mt-1 block text-[11px] text-slate-700">{value}</strong>
    </div>
  )
}

export function Total({ label, value, big }: { label: string; value: number; big?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-[18px] py-1.5 ${big ? 'text-[17px] font-extrabold text-deep' : 'text-xs font-semibold text-slate-600'}`}>
      <span>{label}</span><span>{money(value)}</span>
    </div>
  )
}

export function SummaryBox({ children }: { children: ReactNode }) {
  return <div className="ml-auto mt-[18px] w-[min(100%,380px)] rounded-[10px] border border-slate-200 bg-slate-50 p-[15px]">{children}</div>
}

export function SaleBadge({ status }: { status: EstadoVenta }) {
  const s = STATUS_VENTA[status]
  return <span className="whitespace-nowrap rounded-full px-[9px] py-[5px] text-[10px] font-extrabold" style={{ background: s.bg, color: s.color }}>{s.label}</span>
}

/** Dirección de la factura pública que abre el QR (la ve cualquiera que lo escanee). */
export const invoiceUrl = (codigo?: string) => (codigo ? `${window.location.origin}/factura/${codigo}` : '')

/** QR real: al escanearlo se abre la factura. Sin código de factura no se muestra. */
export function Qr({ size, value }: { size: number; value: string }) {
  if (!value) return null
  return (
    <div className="border border-slate-200 bg-white p-[5px]" style={{ width: size, height: size }}>
      <QRCodeSVG value={value} size={size - 12} level="M" />
    </div>
  )
}

export function Tabs<T extends string>({ tabs, active, onChange }: { tabs: readonly (readonly [T, string])[]; active: T; onChange: (tab: T) => void }) {
  return (
    <nav className="mb-[18px] flex w-full flex-wrap gap-6 border-b border-slate-200">
      {tabs.map(([id, label]) => (
        <button key={id} onClick={() => onChange(id)} className={`min-h-9 border-0 border-b-2 bg-transparent px-px pb-2.5 text-xs font-bold ${active === id ? 'border-deep text-deep' : 'border-transparent text-slate-500'}`}>{label}</button>
      ))}
    </nav>
  )
}

interface SalesFilterHeaderProps {
  label: string
  value: string
  options: (string | { value: string; label: string })[]
  onChange: (value: string) => void
}

/** Encabezado de columna con un select invisible encima para filtrar. */
export function SalesFilterHeader({ label, value, options, onChange }: SalesFilterHeaderProps) {
  const normalized = options.map(o => (typeof o === 'string' ? { value: o, label: o } : o))
  const active = value !== 'todos'
  return (
    <th className={TH}>
      <label className={`relative -mx-1.5 -my-[5px] inline-flex min-h-[27px] cursor-pointer items-center gap-[5px] rounded-md px-1.5 transition-colors ${active ? 'bg-[#eaf6ee] text-deep' : 'hover:bg-[#eef2f1]'}`}>
        <span>{label}</span><ChevronDown size={12} strokeWidth={2.2} />
        {active && <i className="size-[5px] rounded-full bg-deep" />}
        <select aria-label={`Filtrar por ${label.toLowerCase()}`} value={value} onChange={e => onChange(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0">
          <option value="todos">Todos</option>
          {normalized.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    </th>
  )
}

export function SalesDateFilterHeader({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  const [open, setOpen] = useState(false)
  const [draftFrom, setDraftFrom] = useState(from)
  const [draftTo, setDraftTo] = useState(to)
  useEffect(() => { if (open) { setDraftFrom(from); setDraftTo(to) } }, [open, from, to])
  const active = Boolean(from || to)
  const dateInput = 'h-[35px] w-full rounded-lg border border-[#dce5df] bg-slate-50 px-2 text-[11px] text-slate-700'

  return (
    <th className={`${TH} relative ${open ? 'z-20' : 'z-[1]'}`}>
      <button type="button" onClick={() => setOpen(v => !v)} className={`-mx-1.5 -my-[5px] inline-flex min-h-[27px] items-center gap-[5px] rounded-md border-0 px-1.5 font-[inherit] font-bold uppercase ${active ? 'bg-[#eaf6ee] text-deep' : 'bg-transparent text-inherit hover:bg-[#eef2f1]'}`}>
        Fecha<ChevronDown size={12} strokeWidth={2.2} />{active && <i className="size-[5px] rounded-full bg-deep" />}
      </button>
      {open && (
        <div className="absolute left-2 top-[calc(100%+7px)] z-[25] w-60 rounded-[10px] border border-[#dce5df] bg-white p-3 normal-case tracking-normal shadow-[0_12px_30px_rgba(15,23,42,0.14)]">
          <label className="mb-2.5 grid gap-[5px] text-[10.5px] font-bold text-slate-500">Desde<input type="date" value={draftFrom} onChange={e => setDraftFrom(e.target.value)} className={dateInput} /></label>
          <label className="mb-2.5 grid gap-[5px] text-[10.5px] font-bold text-slate-500">Hasta<input type="date" value={draftTo} onChange={e => setDraftTo(e.target.value)} className={dateInput} /></label>
          <div className="grid grid-cols-2 gap-[7px]">
            <button type="button" onClick={() => { onChange('', ''); setOpen(false) }} className="h-[33px] rounded-[7px] border border-[#dce5df] bg-white text-[10.5px] font-bold text-slate-500">Limpiar</button>
            <button type="button" onClick={() => { onChange(draftFrom, draftTo); setOpen(false) }} className="h-[33px] rounded-[7px] border-0 bg-deep text-[10.5px] font-bold text-white">Aplicar</button>
          </div>
        </div>
      )}
    </th>
  )
}
