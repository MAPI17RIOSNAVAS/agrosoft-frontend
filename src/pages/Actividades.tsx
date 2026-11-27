import { useState } from 'react'
import { CalendarDays, List, Plus } from 'lucide-react'
import { PageHeading, Toast } from '../components/ui'
import { useBreadcrumbExtra } from '../lib/breadcrumb'
import { inCropScope, type CropScope } from '../lib/cropScope'
import ActivitiesTable, { type ActivityFilters } from '../components/actividades/ActivitiesTable'
import ActivityCalendar, { type CalendarRange } from '../components/actividades/ActivityCalendar'
import ActivityFormModal, { type ActivityCropContext, type ActivityCropOption, type ActivityFormValues, type ActivityPerson, type ActivitySupplyOption, type ActivityToolOption } from '../components/actividades/ActivityFormModal'
import ActivityDetail from '../components/actividades/ActivityDetail'
import type { EditActivityValues } from '../components/actividades/EditActivityModal'
import { getMeta, type Actividad } from '../data/actividades'

type ViewMode = 'tabla' | 'calendario'

const PAGE_SIZE = 5

interface ActividadesProps {
  canCreate: boolean
  activities: Actividad[]
  /** Cultivos en los que se puede registrar una actividad (activos o en desarrollo). */
  crops: ActivityCropOption[]
  people: ActivityPerson[]
  supplyOptions: ActivitySupplyOption[]
  toolOptions: ActivityToolOption[]
  /** Guarda la actividad en el backend; lanza el error si falla. */
  onRegister: (values: ActivityFormValues) => Promise<void>
  /** Guarda los cambios de la actividad; al pasarla a «completada» descuenta inventario y genera costos. */
  onEdit: (id: string, values: EditActivityValues) => Promise<Actividad>
  /** Cultivo activo: el formulario de actividad sale con sus datos ya definidos. */
  cropContext?: (ActivityCropContext & CropScope) | null
}

export default function Actividades({ canCreate, activities, crops: cropOptions, people, supplyOptions, toolOptions, onRegister, onEdit, cropContext = null }: ActividadesProps) {
  const [filters, setFilters] = useState<ActivityFilters>({ type: 'todos', crop: 'todos', status: 'todos' })
  const [viewMode, setViewMode] = useState<ViewMode>('tabla')
  const [calendarRange, setCalendarRange] = useState<CalendarRange>('mes')
  const [calendarOffset, setCalendarOffset] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [detail, setDetail] = useState<Actividad | null>(null)
  const [toast, setToast] = useState('')
  const [page, setPage] = useState(1)
  useBreadcrumbExtra(detail ? [{ label: detail.nombre }] : [], () => setDetail(null))

  // Con un cultivo activo solo se ven sus actividades.
  const scoped = activities.filter(a => {
    const meta = getMeta(a)
    return inCropScope({ cultivoId: meta.cultivoId, unit: meta.unidad, lot: meta.lote, crop: meta.cultivo }, cropContext)
  })
  const filtered = scoped.filter(a => {
    const meta = getMeta(a)
    return (
      (filters.type === 'todos' || meta.tipo === filters.type) &&
      (filters.crop === 'todos' || meta.cultivo === filters.crop) &&
      (filters.status === 'todos' || a.estado === filters.status)
    )
  })
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const types = [...new Set(scoped.map(a => getMeta(a).tipo))]
  const crops = [...new Set(scoped.map(a => getMeta(a).cultivo))]

  const registerActivity = async (values: ActivityFormValues) => {
    await onRegister(values)
    setShowForm(false)
    setToast('Actividad registrada correctamente')
    window.setTimeout(() => setToast(''), 3000)
  }

  if (detail) {
    // La actividad abierta se mantiene al día con lo que devuelve el backend
    const current = activities.find(a => a.id === detail.id) ?? detail
    return (
      <ActivityDetail
        activity={current}
        canManage={canCreate}
        people={people}
        onEdit={async values => { setDetail(await onEdit(current.id, values)) }}
      />
    )
  }

  return (
    <div className="mx-auto max-w-[1440px]">
      <Toast message={toast} />

      <PageHeading
        title="Actividades de campo"
        subtitle="Programa, consulta y da seguimiento a las labores realizadas en cada unidad, lote y cultivo"
        action={canCreate && (
          <button onClick={() => setShowForm(true)} className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] border-0 bg-deep px-[18px] text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(21,115,62,0.16)]">
            <Plus size={17} /> Registrar actividad
          </button>
        )}
      />

      <div className="mb-5 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="ml-auto flex items-center rounded-[10px] border border-slate-200 bg-white p-[3px]">
          {(['tabla', 'calendario'] as ViewMode[]).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-[9px] border-0 px-[11px] text-xs font-semibold ${viewMode === mode ? 'bg-brand-50 text-brand-700 shadow-[0_1px_3px_rgba(15,23,42,0.08)]' : 'bg-transparent text-slate-600'}`}
            >
              {mode === 'tabla' ? <List size={14} /> : <CalendarDays size={14} />}
              {mode === 'tabla' ? 'Tabla' : 'Calendario'}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'tabla' ? (
        <ActivitiesTable
          rows={rows}
          total={filtered.length}
          page={page}
          pageCount={pageCount}
          types={types}
          crops={crops}
          filters={filters}
          canCreate={canCreate}
          onFilterChange={(key, value) => { setFilters(f => ({ ...f, [key]: value })); setPage(1) }}
          onPageChange={setPage}
          onSelect={setDetail}
          onCreate={() => setShowForm(true)}
        />
      ) : (
        <ActivityCalendar
          activities={filtered}
          range={calendarRange}
          offset={calendarOffset}
          onRangeChange={setCalendarRange}
          onOffsetChange={setCalendarOffset}
          onSelect={setDetail}
        />
      )}

      {showForm && <ActivityFormModal context={cropContext} crops={cropOptions} people={people} supplyOptions={supplyOptions} toolOptions={toolOptions} onClose={() => setShowForm(false)} onSubmit={registerActivity} />}
    </div>
  )
}
