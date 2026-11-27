import { ChevronDown } from 'lucide-react'

interface FilterableTableHeaderProps {
  label: string
  value: string
  allLabel: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

/** Encabezado de columna con un select invisible encima para filtrar. */
export default function FilterableTableHeader({ label, value, allLabel, options, onChange }: FilterableTableHeaderProps) {
  const isFiltered = value !== 'todos'
  return (
    <th className="whitespace-nowrap border-b border-slate-200 bg-slate-50 px-2.5 py-[11px] text-left text-[9.5px] font-bold uppercase tracking-[0.045em] text-slate-400">
      <label
        className={`relative -ml-1.5 inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 uppercase transition-colors focus-within:ring-2 focus-within:ring-deep/20 ${isFiltered ? 'bg-[#eaf6ee] text-deep' : 'hover:bg-[#eef2f1]'}`}
      >
        <span>{label}</span>
        <ChevronDown size={12} strokeWidth={2.2} aria-hidden="true" />
        {isFiltered && <span className="size-1.5 rounded-full bg-deep" aria-hidden="true" />}
        <select
          aria-label={`Filtrar por ${label.toLowerCase()}`}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          value={value}
          onChange={e => onChange(e.target.value)}
        >
          <option value="todos">{allLabel}</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    </th>
  )
}
