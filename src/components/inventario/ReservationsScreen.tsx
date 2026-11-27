import { useState } from 'react'
import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import {
  WAREHOUSES, formatDate, matchesReservationDate, money,
  type SupplyReservationRow, type ToolReservationRow,
} from '../../data/inventario'
import { FilterEmptyRow, FilterHeader, TableToolbar, type FilterOption } from './FilterHeader'
import { Kpi, ReservationBadge, card, invTd, th } from './parts'
import type { ReservationSummary } from '../../services/actividades'

interface ReservationsScreenProps {
  isApprentice: boolean
  summary: ReservationSummary
  onOpenActivity: () => void
}

const opts = (labels: string[]): FilterOption[] => labels.map((label, i) => ({ value: i === 0 ? 'all' : label, label }))
const DATE_OPTIONS: FilterOption[] = [
  { value: 'all', label: 'Todas las fechas' },
  { value: 'today', label: 'Hoy' },
  { value: 'week', label: 'Esta semana' },
  { value: 'month', label: 'Este mes' },
  { value: 'next7', label: 'Próximos 7 días' },
]
const ALL = { warehouse: 'all', status: 'all', date: 'all' }
type Filters = typeof ALL

function Section({ title, subtitle, search, onSearch, placeholder, children }: {
  title: string; subtitle: string; search: string; onSearch: (v: string) => void; placeholder: string; children: ReactNode
}) {
  return (
    <section className={`${card} mb-[15px] overflow-hidden`}>
      <TableToolbar title={title} subtitle={subtitle} search={search} placeholder={placeholder} onSearch={onSearch} />
      <div className="overflow-x-auto">{children}</div>
    </section>
  )
}

function useReservationFilters() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [filters, setFilters] = useState<Filters>(ALL)
  const matches = (row: { name: string; activity: string; status: string; warehouse: string; date: string }) => {
    const q = search.trim().toLowerCase()
    return (
      (!q || `${row.name} ${row.activity}`.toLowerCase().includes(q)) &&
      (filters.status === 'all' || filters.status === row.status) &&
      (filters.warehouse === 'all' || filters.warehouse === row.warehouse) &&
      matchesReservationDate(row.date, filters.date)
    )
  }
  const header = (key: keyof Filters, label: string, options: FilterOption[]) => (
    <FilterHeader
      label={label} options={options} value={filters[key]} open={open === key}
      onChange={v => setFilters(f => ({ ...f, [key]: v }))}
      onToggle={() => setOpen(o => (o === key ? null : key))}
      onClose={() => setOpen(null)}
    />
  )
  return { search, setSearch, matches, header, clear: () => setFilters(ALL) }
}

export default function ReservationsScreen({ isApprentice, summary, onOpenActivity }: ReservationsScreenProps) {
  const supply = useReservationFilters()
  const tool = useReservationFilters()
  const visibleSupplies: SupplyReservationRow[] = summary.supplyRows.filter(supply.matches)
  const visibleTools: ToolReservationRow[] = summary.toolRows.filter(tool.matches)

  const warehouseOptions = opts(['Todos', ...WAREHOUSES])
  const statusOptions = opts(['Todos', 'Reservado', 'En uso'])

  const activityCell = (name: string, detail: string) => (
    <div>
      <button onClick={onOpenActivity} className="block border-0 bg-transparent p-0 text-left font-sans text-[10.5px] font-semibold text-deep">{name}</button>
      <div className="mt-[3px] text-[10px] text-slate-400">{detail.split(' · ').slice(-1)[0]}</div>
    </div>
  )
  const action = (
    <button onClick={onOpenActivity} className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-deep">
      Ver actividad <span aria-hidden="true">›</span>
    </button>
  )
  const num = `${invTd} text-right font-semibold`

  return (
    <div className="pb-24">
      <div className="mb-[15px] flex items-start gap-[9px] rounded-[10px] border border-sky-200 bg-sky-100 p-[13px] text-xs text-sky-800">
        <Info size={17} className="mt-px shrink-0" />
        <span>Esta lista es de solo consulta. Para cambiar una reserva o las herramientas asignadas, entra a la actividad con «Ver actividad».</span>
      </div>

      {!isApprentice && (
        <div className="mb-[15px] grid grid-cols-4 gap-[11px] max-lg:grid-cols-2 max-sm:grid-cols-1">
          <Kpi label="Insumos reservados" value={String(summary.supplyRows.length)} />
          <Kpi label="Valor reservado" value={money(summary.reservedValue)} />
          <Kpi label="Herramientas ocupadas" value={`${summary.toolTypes} tipos · ${summary.toolUnits} und`} />
          <Kpi label="En uso" value={`${summary.inUse} ${summary.inUse === 1 ? 'actividad' : 'actividades'}`} color="#15733e" />
        </div>
      )}

      <Section title="INSUMOS RESERVADOS" subtitle="Bajan del disponible, no del stock total. Al ejecutar la actividad se descuenta lo usado y se libera lo que sobre." search={supply.search} onSearch={supply.setSearch} placeholder="Buscar insumo o actividad">
        <table className="w-full min-w-[1100px] border-collapse">
          <thead>
            <tr className="bg-slate-50">
              <th className={th}>Insumo</th><th className={th}>Reservado</th><th className={th}>Stock total</th><th className={th}>Disponible</th>
              {supply.header('warehouse', 'Almacén', warehouseOptions)}
              <th className={th}>Actividad</th>
              {supply.header('date', 'Fecha', DATE_OPTIONS)}
              {supply.header('status', 'Estado', statusOptions)}
              <th className={th} />
            </tr>
          </thead>
          <tbody>
            {visibleSupplies.map(row => (
              <tr key={`${row.name}-${row.activity}-${row.date}`} className="border-t border-slate-100">
                <td className={invTd}><strong className="text-slate-900">{row.name}</strong></td>
                <td className={num}>{row.reserved}</td>
                <td className={num}>{row.stock}</td>
                <td className={`${num} ${row.availableValue === 0 ? 'font-extrabold text-red-600' : ''}`}>{row.available}</td>
                <td className={invTd}>{row.warehouse}</td>
                <td className={invTd}>{activityCell(row.activity, row.detail)}</td>
                <td className={invTd}>{formatDate(row.date)}</td>
                <td className={invTd}><ReservationBadge status={row.status} /></td>
                <td className={invTd}>{action}</td>
              </tr>
            ))}
            {visibleSupplies.length === 0 && <FilterEmptyRow colSpan={9} onClear={supply.clear} />}
          </tbody>
        </table>
      </Section>

      <Section title="HERRAMIENTAS OCUPADAS" subtitle="Las herramientas no se gastan: quedan ocupadas durante la actividad y luego vuelven a estar libres. Sus horas de uso generan la depreciación." search={tool.search} onSearch={tool.setSearch} placeholder="Buscar herramienta o actividad">
        <table className="w-full min-w-[1000px] border-collapse">
          <thead>
            <tr className="bg-slate-50">
              <th className={th}>Herramienta</th><th className={th}>Unidades</th>
              {tool.header('warehouse', 'Almacén', warehouseOptions)}
              <th className={th}>Horas estimadas</th><th className={th}>Actividad</th>
              {tool.header('date', 'Fecha', DATE_OPTIONS)}
              {tool.header('status', 'Estado', statusOptions)}
              <th className={th} />
            </tr>
          </thead>
          <tbody>
            {visibleTools.map(row => {
              const free = row.total - row.occupied
              return (
                <tr key={`${row.name}-${row.activity}-${row.date}`} className="border-t border-slate-100">
                  <td className={invTd}><strong className="text-slate-900">{row.name}</strong></td>
                  <td className={`${invTd} min-w-[185px]`}>{row.occupied} de {row.total} ocupadas · <strong className="text-brand-700">{free} {free === 1 ? 'libre' : 'libres'}</strong></td>
                  <td className={invTd}>{row.warehouse}</td>
                  <td className={num}>{row.hours}</td>
                  <td className={invTd}>{activityCell(row.activity, row.detail)}</td>
                  <td className={invTd}>{formatDate(row.date)}</td>
                  <td className={invTd}><ReservationBadge status={row.status} /></td>
                  <td className={invTd}>{action}</td>
                </tr>
              )
            })}
            {visibleTools.length === 0 && <FilterEmptyRow colSpan={8} onClear={tool.clear} />}
          </tbody>
        </table>
      </Section>
    </div>
  )
}
