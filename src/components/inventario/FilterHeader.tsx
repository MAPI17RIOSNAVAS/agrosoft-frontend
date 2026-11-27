import { Search } from 'lucide-react'
import { invTh } from './parts'

export interface FilterOption {
  value: string
  label: string
}

interface FilterHeaderProps {
  label: string
  options: FilterOption[]
  value: string
  open: boolean
  onChange: (value: string) => void
  onToggle: () => void
  onClose: () => void
}

/** Encabezado de columna con menú desplegable de un solo valor. */
export function FilterHeader({ label, options, value, open, onChange, onToggle, onClose }: FilterHeaderProps) {
  const selected = options.find(o => o.value === value)
  const filtered = value !== options[0]?.value
  return (
    <th className={`${invTh} relative`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-md border-0 px-1.5 py-1 text-[9.5px] font-bold uppercase ${filtered ? 'bg-[#eaf6ee] text-deep' : 'bg-transparent text-slate-500 hover:bg-[#eef2f1]'}`}
      >
        <span>{filtered && selected ? `${label}: ${selected.label}` : label}</span>
        <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <>
          <button type="button" onClick={onClose} aria-label="Cerrar filtro" className="fixed inset-0 z-10 cursor-default border-0 bg-transparent" />
          <div onClick={e => e.stopPropagation()} className="absolute left-2 top-full z-20 mt-1 min-w-[170px] rounded-[9px] border border-slate-200 bg-white p-1 shadow-[0_8px_24px_rgba(15,23,42,0.14)]">
            {options.map(o => (
              <button
                type="button"
                key={o.value}
                onClick={() => { onChange(o.value); onClose() }}
                className={`block w-full rounded-md border-0 px-2.5 py-[7px] text-left text-[11px] font-medium normal-case ${o.value === value ? 'bg-[#eaf6ee] font-bold text-deep' : 'bg-transparent text-slate-600 hover:bg-slate-50'}`}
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

interface TableToolbarProps {
  title: string
  subtitle: string
  search: string
  placeholder: string
  onSearch: (value: string) => void
}

export function TableToolbar({ title, subtitle, search, placeholder, onSearch }: TableToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-[15px] py-3.5">
      <div>
        <h2 className="m-0 font-display text-sm font-bold text-slate-900">{title}</h2>
        <p className="mb-0 mt-[3px] max-w-[640px] text-[11px] leading-normal text-slate-400">{subtitle}</p>
      </div>
      <div className="relative">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-[260px] rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 text-xs outline-none focus:border-deep max-sm:w-full"
        />
      </div>
    </div>
  )
}

export function FilterEmptyRow({ colSpan, onClear }: { colSpan: number; onClear: () => void }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-9 text-center text-xs text-slate-400">
        No hay resultados con estos filtros.{' '}
        <button type="button" onClick={onClear} className="border-0 bg-transparent p-0 font-bold text-deep underline">Limpiar filtros</button>
      </td>
    </tr>
  )
}
