import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import type { ItemType } from '../../data/inventario'

export const card = 'rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]'
export const inputClass = 'h-10 w-full rounded-lg border border-slate-200 bg-white px-[11px] font-sans text-[13px] text-slate-800 outline-none focus:border-deep'
export const selectClass = `${inputClass} cursor-pointer`
export const toolInputClass = 'h-11 w-full rounded-lg border border-slate-200 bg-white px-[11px] font-sans text-[13px] text-slate-800 outline-none focus:border-deep'
export const toolSelectClass = `${toolInputClass} cursor-pointer`
export const textareaClass = 'min-h-[76px] w-full resize-y rounded-lg border border-slate-200 bg-white px-[11px] py-[9px] font-sans text-[13px] text-slate-800 outline-none focus:border-deep'
export const labelClass = 'mb-[5px] block text-xs font-bold text-slate-600'
export const subcopy = 'mt-[3px] text-[10px] text-slate-400'
export const sectionTitle = 'mb-[15px] mt-0 font-display text-base font-bold text-slate-900'
export const primaryBtn = 'inline-flex min-h-[39px] items-center justify-center gap-1.5 rounded-lg border-0 bg-deep px-4 font-sans text-xs font-bold text-white disabled:cursor-not-allowed'
export const secondaryBtn = 'inline-flex min-h-[39px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 font-sans text-xs font-semibold text-slate-600'
export const iconBtn = 'inline-flex size-[29px] items-center justify-center rounded-[7px] border border-slate-200 bg-white p-0 text-slate-600'
export const th = 'px-3 py-[11px] text-left text-[11px] font-bold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap'
export const td = 'whitespace-nowrap px-3 py-[11px] text-[11px] text-slate-600'
export const invTh = 'px-[9px] py-2.5 text-left text-[9.5px] font-bold uppercase leading-tight text-slate-500'
export const invTd = 'px-[9px] py-2.5 text-[10.5px] leading-[1.35] text-slate-600 whitespace-nowrap'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <header className="mb-[18px] flex flex-wrap items-start justify-between gap-[18px]">
      <div>
        <h1 className="m-0 font-display text-[clamp(26px,2.2vw,32px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-slate-900">{title}</h1>
        <p className="mb-0 mt-[7px] text-[13px] leading-normal text-slate-500">{subtitle}</p>
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </header>
  )
}

export function DetailHeader({ title, badges, subtitle, actions }: { title: string; badges: string[]; subtitle: string; actions: ReactNode }) {
  return (
    <header className="mb-[18px] flex flex-wrap items-start justify-between gap-[18px]">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="m-0 font-display text-[clamp(26px,2.2vw,32px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-slate-900">{title}</h1>
          {badges.map(b => (
            <span key={b} className={`rounded-full px-[9px] py-1 text-[10px] font-bold ${b === 'Insumo' || b === 'Herramienta' ? 'bg-slate-100 text-slate-600' : 'bg-[#dcfce7] text-[#166534]'}`}>{b}</span>
          ))}
        </div>
        <p className="mb-0 mt-[7px] text-[13px] leading-normal text-slate-500">{subtitle}</p>
      </div>
      <div className="flex gap-2">{actions}</div>
    </header>
  )
}

export function Kpi({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className={`${card} px-4 py-3.5`}>
      <div className="mb-[5px] text-[10.5px] text-slate-400">{label}</div>
      <strong className="font-display text-xl" style={{ color: color ?? '#0f172a' }}>{value}</strong>
    </div>
  )
}

export function Calc({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] text-slate-400">{label}</div>
      <strong className="text-xs text-slate-800">{value}</strong>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div><label className={labelClass}>{label}</label>{children}</div>
}

export function Help({ children, color = '#94a3b8' }: { children: ReactNode; color?: string }) {
  return <div className="mt-1 text-[10.5px] leading-snug" style={{ color }}>{children}</div>
}

export function Readonly({ value }: { value: string }) {
  return <div className={`${inputClass} flex items-center bg-slate-100 text-slate-500`}>{value}</div>
}

export function ToolField({ label, help, error, children }: { label: string; help?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
      {help && <Help>{help}</Help>}
      {error && (
        <div className="mt-[5px] flex items-start gap-[5px] text-[10px] leading-snug text-red-700">
          <AlertTriangle size={12} className="mt-px shrink-0" />{error}
        </div>
      )}
    </div>
  )
}

export function TypeBadge({ type }: { type: ItemType }) {
  const supply = type === 'insumo'
  return (
    <span className={`rounded-full px-2 py-[3px] text-[10px] font-semibold ${supply ? 'bg-[#e0f2fe] text-[#0369a1]' : 'bg-[#fef3c7] text-[#92400e]'}`}>
      {supply ? 'Insumo' : 'Herramienta'}
    </span>
  )
}

export function InventoryStatusBadge({ status }: { status: string }) {
  const low = status === 'Bajo mínimo'
  const inactive = status === 'Inactivo' || status === 'De baja'
  return (
    <span className={`inline-flex rounded-full px-[9px] py-1 text-[10px] font-bold ${low ? 'bg-red-100 text-red-700' : inactive ? 'bg-slate-100 text-slate-500' : 'bg-[#dcfce7] text-[#166534]'}`}>{status}</span>
  )
}

export function ReservationBadge({ status }: { status: string }) {
  const inUse = status === 'En uso'
  return (
    <span className={`inline-flex rounded-full px-[9px] py-[5px] text-[10.5px] font-extrabold ${inUse ? 'bg-[#dbeafe] text-[#1d4ed8]' : 'bg-[#dcfce7] text-[#166534]'}`}>{status}</span>
  )
}

export function FactList({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-[13px]">
      {items.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-3 border-b border-slate-100 py-2 text-[11px]">
          <span className="text-slate-400">{label}</span>
          <strong className="text-right text-slate-700">{value}</strong>
        </div>
      ))}
    </div>
  )
}

export function SimpleTable({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-auto rounded-[9px] border border-slate-200">
      <table className="w-full min-w-[540px] border-collapse text-[11px]">
        <thead><tr className="bg-slate-50">{headers.map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-slate-100">{row.map((v, c) => <td key={c} className={td}>{v}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function StockAlert({ text, onClick }: { text: string; onClick: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[10px] border border-red-200 bg-red-100 px-[13px] py-[11px] text-[11.5px] text-red-700">
      <span className="flex items-center gap-[7px]"><AlertTriangle size={14} /> {text}</span>
      <button onClick={onClick} className="border-0 bg-transparent text-[11px] font-bold text-red-700 underline">Registrar entrada</button>
    </div>
  )
}
