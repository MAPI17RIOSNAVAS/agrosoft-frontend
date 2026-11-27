import { ClipboardList, Eye, Plus } from 'lucide-react'
import { EmptyState, Pagination } from '../ui'
import { ESTADO_ACTIVIDAD, currency, formatActivityDate, getMeta, type Actividad } from '../../data/actividades'
import FilterableTableHeader from './FilterableTableHeader'
import StatusBadge from './StatusBadge'

export interface ActivityFilters {
  type: string
  crop: string
  status: string
}

interface ActivitiesTableProps {
  rows: Actividad[]
  total: number
  page: number
  pageCount: number
  types: string[]
  crops: string[]
  filters: ActivityFilters
  canCreate: boolean
  onFilterChange: (key: keyof ActivityFilters, value: string) => void
  onPageChange: (page: number) => void
  onSelect: (activity: Actividad) => void
  onCreate: () => void
}

const TH = 'whitespace-nowrap border-b border-slate-200 bg-slate-50 px-2.5 py-[11px] text-left text-[9.5px] font-bold uppercase tracking-[0.045em] text-slate-400'
const TD = 'h-[62px] border-b border-slate-100 p-2.5 align-middle text-slate-600 group-last:border-b-0'
const TRUNCATE = 'overflow-hidden text-ellipsis whitespace-nowrap'

export default function ActivitiesTable({
  rows, total, page, pageCount, types, crops, filters, canCreate, onFilterChange, onPageChange, onSelect, onCreate,
}: ActivitiesTableProps) {
  return (
    <div className="relative rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed border-collapse text-xs">
          <colgroup>
            <col style={{ width: '12%' }} /><col style={{ width: '17%' }} /><col style={{ width: '16%' }} />
            <col style={{ width: '15%' }} /><col style={{ width: '10%' }} /><col style={{ width: '13%' }} />
            <col style={{ width: '9%' }} /><col style={{ width: '16%' }} />
          </colgroup>
          <thead>
            <tr>
              <th className={TH}>Fecha</th>
              <th className={TH}>Actividad</th>
              <FilterableTableHeader label="Tipo" value={filters.type} allLabel="Todos los tipos" options={types.map(t => ({ value: t, label: t }))} onChange={v => onFilterChange('type', v)} />
              <th className={TH}>Ubicación</th>
              <FilterableTableHeader label="Cultivo" value={filters.crop} allLabel="Todos los cultivos" options={crops.map(c => ({ value: c, label: c }))} onChange={v => onFilterChange('crop', v)} />
              <th className={TH}>Responsables</th>
              <FilterableTableHeader label="Estado" value={filters.status} allLabel="Todos los estados" options={Object.entries(ESTADO_ACTIVIDAD).map(([value, m]) => ({ value, label: m.label }))} onChange={v => onFilterChange('status', v)} />
              <th className={TH}>Costo Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(act => {
              const meta = getMeta(act)
              return (
                <tr key={act.id} onClick={() => onSelect(act)} className="group cursor-pointer transition-colors hover:bg-[#f8fcf9]">
                  <td className={TD}><span className="whitespace-nowrap">{formatActivityDate(act.fecha)}</span></td>
                  <td className={TD}><div className={`${TRUNCATE} font-bold text-slate-800`}>{act.nombre}</div></td>
                  <td className={TD}><div className={TRUNCATE}><strong>{meta.tipo}</strong><br /><span>{meta.subtipo}</span></div></td>
                  <td className={TD}><div className={TRUNCATE}>{meta.unidad} · {meta.lote}</div></td>
                  <td className={TD}><div className={TRUNCATE}>{meta.cultivo}</div></td>
                  <td className={TD}><div className={TRUNCATE}>{act.responsable}</div></td>
                  <td className={TD}><StatusBadge estado={act.estado} /></td>
                  <td className={TD}>
                    <div className="flex items-center justify-end gap-[7px]">
                      <strong className="whitespace-nowrap text-slate-900">{currency(meta.costo)}</strong>
                      <button
                        type="button"
                        title="Ver detalle"
                        aria-label={`Ver detalle de ${act.nombre}`}
                        onClick={e => { e.stopPropagation(); onSelect(act) }}
                        className="inline-flex size-8 items-center justify-center rounded-lg border border-transparent bg-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50"
                      >
                        <Eye size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {total === 0 ? (
        <EmptyState
          icon={<ClipboardList size={28} />}
          title="No se encontraron actividades"
          description="Prueba ajustando los filtros o registra una nueva actividad."
          action={canCreate && (
            <button onClick={onCreate} className="inline-flex min-h-[38px] items-center gap-[7px] rounded-[9px] border-0 bg-deep px-3.5 text-xs font-bold text-white">
              <Plus size={15} /> Crear actividad
            </button>
          )}
        />
      ) : (
        <Pagination shown={rows.length} total={total} noun="actividades" page={page} pageCount={pageCount} onChange={onPageChange} />
      )}
    </div>
  )
}
