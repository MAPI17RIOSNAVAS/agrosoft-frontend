import type { ReactNode } from 'react'
import { primaryButtonClass, secondaryButtonClass } from '../ui'
import type { UnidadProductiva } from '../../data/territorio'

export const cardClass = 'rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.05)]'

export function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={`${cardClass} px-[18px] py-[15px]`}>
      <div className="font-display text-[22px] font-extrabold text-brand-900">{value}</div>
      <div className="mt-0.5 text-[11px] text-slate-400">{label}</div>
    </div>
  )
}

export function StatusPill({ active, label }: { active: boolean; label?: string }) {
  return (
    <span className={`rounded-full px-[9px] py-[3px] text-[10px] font-bold ${active ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-slate-100 text-slate-500'}`}>
      {label ?? (active ? 'Activo' : 'Inactivo')}
    </span>
  )
}

export function TypePill({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-2 py-[3px] text-[10px] font-semibold text-slate-600">{children}</span>
}

export function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[9.5px] font-bold uppercase text-slate-400">{label}</div>
      <div className="mt-0.5 text-[11px] font-semibold text-slate-600">{value}</div>
    </div>
  )
}

export function MapLegend({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-3 flex gap-3.5">
      {items.map(([color, label]) => (
        <span key={label} className="flex items-center gap-[5px] text-[10.5px] text-slate-500">
          <i className="size-[9px] rounded-[3px]" style={{ background: color }} />
          {label}
        </span>
      ))}
    </div>
  )
}

export function ReadonlyMeasures({ areaM2 }: { areaM2: number }) {
  return (
    <div className="mt-3.5 grid grid-cols-2 gap-2.5">
      <Info label="Área en m²" value={Math.round(areaM2).toLocaleString('es-CO')} />
      <Info label="Área en ha" value={(areaM2 / 10000).toLocaleString('es-CO', { maximumFractionDigits: 4 })} />
    </div>
  )
}

export function Help({ children }: { children: ReactNode }) {
  return <div className="mt-[5px] text-[10.5px] leading-[1.4] text-slate-400">{children}</div>
}

export function FormPageShell({ unit, current, children }: { unit: UnidadProductiva; current: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-[18px]">
        <h1 className="m-0 font-display text-[25px] font-extrabold tracking-[-0.02em] text-brand-900">{current}</h1>
        <p className="mb-0 mt-1 text-[11.5px] text-slate-400">Unidad productiva: {unit.nombre}</p>
      </div>
      {children}
    </div>
  )
}

export function FormActions({ onCancel, label }: { onCancel: () => void; label: string }) {
  return (
    <div className="mt-[18px] flex justify-end gap-2.5">
      <button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancelar</button>
      <button type="submit" className={primaryButtonClass}>{label}</button>
    </div>
  )
}

export const sectionTitleClass = 'm-0 font-display text-base font-bold text-brand-700'
export const sectionSubtitleClass = 'mb-0 mt-1 text-[11.5px] text-slate-400'
export const thClass = 'whitespace-nowrap px-3 py-[11px] text-left text-[10.5px] font-bold uppercase tracking-[0.04em] text-slate-500'
export const tdClass = 'px-3 py-[11px] text-[11.5px] text-slate-600'
export const iconButtonClass = 'inline-flex size-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white p-0 text-slate-600'
export const smallOutlineClass = 'inline-flex min-h-[30px] items-center justify-center gap-1 rounded-[7px] border border-slate-200 bg-white px-[9px] text-[10.5px] font-semibold text-slate-600 disabled:opacity-45'
export const twoColumnFormClass = 'grid grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] items-start gap-[18px] max-lg:grid-cols-1'
