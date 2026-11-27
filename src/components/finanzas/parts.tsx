import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { DEFAULT_FROM, DEFAULT_TO } from '../../data/finanzas'

export const card = 'rounded-xl border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.035)]'
export const control = 'h-10 w-full rounded-[9px] border border-slate-200 bg-slate-50 px-[11px] font-sans text-xs text-slate-800 outline-none focus:border-brand-600'
export const primaryBtn = 'inline-flex min-h-10 items-center justify-center gap-[7px] whitespace-nowrap rounded-[9px] border-0 bg-brand-600 px-[15px] text-xs font-bold text-white'
export const secondaryBtn = 'inline-flex min-h-10 items-center justify-center gap-[7px] whitespace-nowrap rounded-[9px] border border-slate-200 bg-white px-[15px] text-xs font-bold text-slate-600'
export const th = 'whitespace-nowrap bg-slate-50 px-3 py-2.5 text-left text-[9.5px] font-bold uppercase tracking-[0.035em] text-slate-500'
export const td = 'px-3 py-3 align-middle text-slate-600'
export const infoBox = 'mt-[15px] flex items-start gap-2 rounded-[9px] border border-sky-200 bg-sky-50 px-[13px] py-[11px] text-[10.5px] leading-normal text-[#3e6677]'

export type FinanceTabId = 'finances' | 'goals'

export function FinanceTop({ active, onChange }: { active: FinanceTabId; onChange: (tab: FinanceTabId) => void }) {
  const tabs: [FinanceTabId, string][] = [['finances', 'Finanzas'], ['goals', 'Metas de producción']]
  return (
    <nav className="mb-5 flex gap-[22px] overflow-x-auto border-b border-slate-200">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`whitespace-nowrap border-0 border-b-2 bg-transparent px-px pb-[11px] text-xs ${active === id ? 'border-brand-700 font-bold text-brand-700' : 'border-transparent font-semibold text-slate-500'}`}
        >
          {label}
        </button>
      ))}
    </nav>
  )
}

export function FinanceHeading({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <header className="mb-5 flex items-start justify-between gap-[22px] max-sm:flex-col">
      <div>
        <h1 className="m-0 font-display text-[28px] font-extrabold leading-[1.15] tracking-[-0.02em] text-slate-900">{title}</h1>
        <p className="mb-0 mt-[7px] max-w-[900px] text-[12.5px] leading-[1.55] text-slate-500">{subtitle}</p>
      </div>
      {action}
    </header>
  )
}

export function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-bold text-slate-600">{label}</label>
      {children}
      {help && <div className="mt-[5px] text-[9.5px] leading-snug text-slate-400">{help}</div>}
    </div>
  )
}

export function Kpi({ label, value, color, small, note }: { label: string; value: string; color?: string; small?: boolean; note?: string }) {
  return (
    <article className={`${card} px-[18px] py-4`}>
      <small className="text-[10.5px] font-semibold text-slate-500">{label}</small>
      <strong className={`mt-1.5 block font-display font-extrabold leading-none ${small ? 'text-lg' : 'text-2xl'}`} style={{ color: color ?? '#0f172a' }}>{value}</strong>
      {note && <span className="mt-1.5 block text-[9.5px] text-slate-400">{note}</span>}
    </article>
  )
}

export function Badge({ label, bg, color }: { label: string; bg: string; color: string }) {
  return <span className="inline-flex whitespace-nowrap rounded-full px-[9px] py-1 text-[9.5px] font-bold" style={{ background: bg, color }}>{label}</span>
}

interface FilterOption { value: string; label: string }

interface SelectFilterHeaderProps {
  label: string
  value: string
  options: FilterOption[]
  open: boolean
  onToggle: () => void
  onClose: () => void
  onChange: (value: string) => void
}

const triggerCls = (active: boolean) =>
  `-mx-1.5 -my-[5px] inline-flex min-h-7 items-center gap-[5px] rounded-md border-0 px-1.5 font-[inherit] font-bold uppercase tracking-[inherit] ${active ? 'bg-[#eaf6ee] text-deep' : 'bg-transparent text-inherit hover:bg-[#eef2f1]'}`

export function SelectFilterHeader({ label, value, options, open, onToggle, onClose, onChange }: SelectFilterHeaderProps) {
  const isFiltered = value !== options[0]?.value
  return (
    <th className={`${th} relative ${open ? 'z-30' : 'z-[1]'}`}>
      <button type="button" onClick={onToggle} className={triggerCls(isFiltered)}>
        {label}<ChevronDown size={12} strokeWidth={2.2} />{isFiltered && <i className="size-[5px] rounded-full bg-deep" />}
      </button>
      {open && (
        <>
          <button type="button" aria-label="Cerrar filtro" onClick={onClose} className="fixed inset-0 z-20 cursor-default border-0 bg-transparent p-0" />
          <div className="absolute left-2 top-[calc(100%+7px)] z-[31] grid w-[210px] rounded-[10px] border border-[#dce5df] bg-white p-1.5 normal-case tracking-normal shadow-[0_12px_30px_rgba(15,23,42,0.14)]">
            {options.map(o => (
              <button
                type="button"
                key={o.value}
                onClick={() => { onChange(o.value); onClose() }}
                className={`min-h-[34px] rounded-[7px] border-0 px-2.5 text-left text-[11px] ${value === o.value ? 'bg-[#eaf6ee] font-bold text-deep' : 'bg-transparent font-semibold text-slate-600 hover:bg-[#f3f7f4] hover:text-deep'}`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </th>
  )
}

interface DateFilterHeaderProps {
  from: string
  to: string
  open: boolean
  onToggle: () => void
  onClose: () => void
  onApply: (from: string, to: string) => void
}

export function DateFilterHeader({ from, to, open, onToggle, onClose, onApply }: DateFilterHeaderProps) {
  const [draftFrom, setDraftFrom] = useState(from)
  const [draftTo, setDraftTo] = useState(to)
  useEffect(() => { if (open) { setDraftFrom(from); setDraftTo(to) } }, [open, from, to])
  const isFiltered = from !== DEFAULT_FROM || to !== DEFAULT_TO
  const dateInput = 'h-9 w-full rounded-lg border border-[#dce5df] bg-slate-50 px-[9px] text-[11px] text-slate-700'
  return (
    <th className={`${th} relative ${open ? 'z-30' : 'z-[1]'}`}>
      <button type="button" onClick={onToggle} className={triggerCls(isFiltered)}>
        Fecha y hora<ChevronDown size={12} strokeWidth={2.2} />{isFiltered && <i className="size-[5px] rounded-full bg-deep" />}
      </button>
      {open && (
        <>
          <button type="button" aria-label="Cerrar filtro" onClick={onClose} className="fixed inset-0 z-20 cursor-default border-0 bg-transparent p-0" />
          <div className="absolute left-2 top-[calc(100%+7px)] z-[31] w-[250px] rounded-[10px] border border-[#dce5df] bg-white p-3 normal-case tracking-normal shadow-[0_12px_30px_rgba(15,23,42,0.14)]">
            <label className="mb-2.5 grid gap-[5px] text-[10.5px] font-bold text-slate-500">Desde<input type="date" value={draftFrom} onChange={e => setDraftFrom(e.target.value)} className={dateInput} /></label>
            <label className="mb-2.5 grid gap-[5px] text-[10.5px] font-bold text-slate-500">Hasta<input type="date" value={draftTo} onChange={e => setDraftTo(e.target.value)} className={dateInput} /></label>
            <button type="button" onClick={() => { onApply(draftFrom, draftTo); onClose() }} className="h-[34px] w-full rounded-lg border-0 bg-deep text-[11px] font-bold text-white">Aplicar</button>
          </div>
        </>
      )}
    </th>
  )
}
