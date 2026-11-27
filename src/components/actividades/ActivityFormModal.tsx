import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { FormField, Modal, compactInputClass, compactTextareaClass, secondaryButtonClass } from '../ui'
import { TIPOS_ACTIVIDAD, currency, type ActividadEstado } from '../../data/actividades'

export interface ActivityFormValues {
  name: string
  type: string
  subtype: string
  status: ActividadEstado
  /** Cultivo de la actividad: el activo o el elegido en el formulario. */
  cropId: string
  dateTime: string
  plants: number
  description: string
  responsibles: { personId: string; hours: number; hourlyPrice: number }[]
  /** Insumos que se reservan (cantidad en la unidad de uso). */
  supplies: { itemId: string; quantity: number }[]
  /** Herramientas que quedan ocupadas, con las horas estimadas de uso. */
  tools: { itemId: string; hours: number }[]
}

/** Cultivo activo: sus datos llegan fijos al formulario. */
export interface ActivityCropContext {
  id: string
  unidad: string
  lote: string
  sublote?: string
  cultivo: string
}

/** Cultivo que se puede elegir al registrar una actividad cuando no hay uno activo. */
export interface ActivityCropOption {
  id: string
  cultivo: string
  unidad: string
  lote: string
  sublote?: string
}

/** Persona que puede ser responsable de una actividad. */
export interface ActivityPerson {
  id: string
  name: string
}

/** Insumo que se puede reservar: «available» ya descuenta lo reservado por otras actividades. */
export interface ActivitySupplyOption {
  id: string
  name: string
  unit: string
  available: number
}

/** Herramienta que se puede ocupar: unidades libres ahora mismo. */
export interface ActivityToolOption {
  id: string
  name: string
  free: number
}

interface ReserveRow {
  id: number
  itemId: string
  amount: number
}

interface ResponsibleRow {
  id: number
  person: string
  hours: number
  hourlyPrice: number
}

interface ActivityFormModalProps {
  /** Con cultivo activo, unidad, lote, sublote y cultivo quedan predeterminados y no se pueden cambiar. */
  context?: ActivityCropContext | null
  crops: ActivityCropOption[]
  people: ActivityPerson[]
  supplyOptions: ActivitySupplyOption[]
  toolOptions: ActivityToolOption[]
  onClose: () => void
  /** Guarda la actividad; si falla debe lanzar el error para mostrarlo en el formulario. */
  onSubmit: (values: ActivityFormValues) => Promise<void>
}

const readonlyClass = `${compactInputClass} bg-slate-100 font-bold`
const sectionClass = 'mt-[22px] border-t border-slate-200 pt-5'
const sectionTitle = 'mb-3.5 mt-0 font-display text-sm font-bold text-slate-900'

export default function ActivityFormModal({ context = null, crops, people, supplyOptions, toolOptions, onClose, onSubmit }: ActivityFormModalProps) {
  const [form, setForm] = useState({
    name: '', type: 'Mantenimiento', subtype: '', status: 'pendiente' as ActividadEstado, cropId: context?.id ?? '',
    dateTime: '', plants: 0, description: '',
  })
  const [responsibles, setResponsibles] = useState<ResponsibleRow[]>([{ id: 1, person: people[0]?.id ?? '', hours: 0, hourlyPrice: 0 }])
  const [supplies, setSupplies] = useState<ReserveRow[]>([])
  const [tools, setTools] = useState<ReserveRow[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const chosen = crops.find(c => c.id === form.cropId)

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm(f => ({ ...f, [key]: value }))
  const updateResponsible = (id: number, patch: Partial<ResponsibleRow>) =>
    setResponsibles(rows => rows.map(r => (r.id === id ? { ...r, ...patch } : r)))
  const total = responsibles.reduce((sum, r) => sum + r.hours * r.hourlyPrice, 0)
  const patchRow = (setter: typeof setSupplies, id: number, patch: Partial<ReserveRow>) =>
    setter(rows => rows.map(r => (r.id === id ? { ...r, ...patch } : r)))
  // Un insumo o herramienta no se puede elegir dos veces en la misma actividad.
  const takenSupplies = new Set(supplies.map(r => r.itemId))
  const takenTools = new Set(tools.map(r => r.itemId))

  const submit = async () => {
    if (!form.name.trim() || !form.cropId || !form.dateTime) {
      setError('Completa el nombre, el cultivo y la fecha de la actividad.')
      return
    }
    for (const row of supplies) {
      const option = supplyOptions.find(o => o.id === row.itemId)
      if (!option || row.amount <= 0) return setError('Elige cada insumo reservado e indica una cantidad mayor a cero.')
      if (row.amount > option.available) return setError(`No hay suficiente «${option.name}» disponible: quedan ${option.available} ${option.unit}.`)
    }
    for (const row of tools) {
      if (!row.itemId || row.amount <= 0) return setError('Elige cada herramienta e indica las horas estimadas de uso.')
    }
    setError('')
    setBusy(true)
    try {
      await onSubmit({
        name: form.name, type: form.type, subtype: form.subtype, status: form.status, cropId: form.cropId,
        dateTime: form.dateTime, plants: form.plants, description: form.description,
        responsibles: responsibles.map(r => ({ personId: r.person, hours: r.hours, hourlyPrice: r.hourlyPrice })),
        supplies: supplies.map(r => ({ itemId: r.itemId, quantity: r.amount })),
        tools: tools.map(r => ({ itemId: r.itemId, hours: r.amount })),
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar la actividad.')
    }
    setBusy(false)
  }

  return (
    <Modal title="Registrar actividad" onClose={onClose}>
      <section>
        <h4 className={sectionTitle}>Datos generales</h4>
        <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
          <FormField label="Nombre" required className="col-span-full">
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nombre de la actividad" className={compactInputClass} />
          </FormField>
          <FormField label="Tipo" required>
            <select value={form.type} onChange={e => set('type', e.target.value)} className={`${compactInputClass} cursor-pointer`}>
              {TIPOS_ACTIVIDAD.map(t => <option key={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="Subtipo">
            <input value={form.subtype} onChange={e => set('subtype', e.target.value)} placeholder="Ej. poda, riego o trasplante" className={compactInputClass} />
          </FormField>
          <FormField label="Estado" required>
            <select value={form.status} onChange={e => set('status', e.target.value as ActividadEstado)} className={`${compactInputClass} cursor-pointer`}>
              <option value="pendiente">Pendiente</option>
              <option value="en_progreso">En progreso</option>
              <option value="completada">Completada</option>
            </select>
          </FormField>
          {context ? (
            <>
              <FormField label="Unidad productiva">
                <input readOnly value={context.unidad} className={readonlyClass} />
              </FormField>
              <FormField label="Lote">
                <input readOnly value={context.lote} className={readonlyClass} />
              </FormField>
              <FormField label="Sublote">
                <input readOnly value={context.sublote ?? 'Sin sublote'} className={readonlyClass} />
              </FormField>
              <FormField label="Cultivo">
                <input readOnly value={context.cultivo} className={readonlyClass} />
              </FormField>
              <p className="col-span-full m-0 -mt-1 text-[10.5px] text-slate-400">Datos del cultivo activo. Para registrar en otro cultivo, usa «Cambiar cultivo».</p>
            </>
          ) : (
            <>
              <FormField label="Cultivo" required className="col-span-full">
                <select value={form.cropId} onChange={e => set('cropId', e.target.value)} className={`${compactInputClass} cursor-pointer`}>
                  <option value="" disabled>{crops.length === 0 ? 'No hay cultivos activos' : 'Seleccionar cultivo'}</option>
                  {crops.map(c => <option key={c.id} value={c.id}>{c.cultivo} · {c.unidad} · {c.lote}</option>)}
                </select>
              </FormField>
              <FormField label="Unidad productiva"><input readOnly value={chosen?.unidad ?? '—'} className={readonlyClass} /></FormField>
              <FormField label="Lote"><input readOnly value={chosen?.lote ?? '—'} className={readonlyClass} /></FormField>
              <FormField label="Sublote"><input readOnly value={chosen ? chosen.sublote ?? 'Sin sublote' : '—'} className={readonlyClass} /></FormField>
            </>
          )}
          <FormField label="Fecha y hora" required>
            <input type="datetime-local" value={form.dateTime} onChange={e => set('dateTime', e.target.value)} className={compactInputClass} />
          </FormField>
          <FormField label="Cantidad de plantas">
            <input type="number" min="0" value={form.plants || ''} onChange={e => set('plants', Number(e.target.value))} placeholder="0" className={compactInputClass} />
          </FormField>
          <FormField label="Descripción" className="col-span-full">
            <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Descripción detallada de la actividad..." className={compactTextareaClass} />
          </FormField>
        </div>
      </section>

      <section className={sectionClass}>
        <div className="flex items-center justify-between gap-3">
          <h4 className="m-0 font-display text-sm font-bold text-slate-900">Responsables</h4>
          <strong className="text-xs text-deep">Total mano de obra: {currency(total)}</strong>
        </div>
        <div className="mt-3.5 grid gap-2.5">
          {responsibles.map((r, index) => (
            <div key={r.id} className="grid grid-cols-[minmax(150px,1.5fr)_minmax(70px,.6fr)_minmax(110px,1fr)_minmax(125px,1fr)_38px] items-end gap-2 max-sm:grid-cols-2">
              <FormField label="Personal" required>
                <select value={r.person} onChange={e => updateResponsible(r.id, { person: e.target.value })} className={`${compactInputClass} cursor-pointer`}>
                  {people.length === 0 && <option value="">Sin usuarios disponibles</option>}
                  {people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </FormField>
              <FormField label="Horas">
                <input type="number" min="0" step="0.5" value={r.hours || ''} onChange={e => updateResponsible(r.id, { hours: Number(e.target.value) })} placeholder="0" className={compactInputClass} />
              </FormField>
              <FormField label="Precio por hora">
                <input type="number" min="0" step="100" value={r.hourlyPrice || ''} onChange={e => updateResponsible(r.id, { hourlyPrice: Number(e.target.value) })} placeholder="$ 0" className={compactInputClass} />
              </FormField>
              <FormField label="Costo">
                <input readOnly value={currency(r.hours * r.hourlyPrice)} className={readonlyClass} />
              </FormField>
              <button
                type="button"
                onClick={() => setResponsibles(rows => rows.filter(x => x.id !== r.id))}
                disabled={responsibles.length === 1}
                aria-label={`Eliminar responsable ${index + 1}`}
                className="flex size-[38px] items-center justify-center self-end rounded-lg border border-slate-200 bg-white text-red-600 disabled:opacity-45"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setResponsibles(rows => [...rows, { id: Date.now(), person: people[0]?.id ?? '', hours: 0, hourlyPrice: 0 }])}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#bbd8c5] bg-brand-50 px-[11px] py-2 text-[11px] font-bold text-deep"
        >
          <Plus size={14} /> Agregar responsable
        </button>
      </section>

      <section className={sectionClass}>
        <h4 className="m-0 font-display text-sm font-bold text-slate-900">Reservas de inventario</h4>
        <p className="mb-0 mt-1 text-[11px] leading-normal text-slate-400">
          Lo que reserves queda apartado para esta actividad y baja de lo disponible, no del stock total. Las herramientas no se gastan: quedan ocupadas mientras la actividad esté pendiente o en progreso.
        </p>

        <h5 className="mb-2 mt-4 text-xs font-bold text-slate-600">Insumos</h5>
        <div className="grid gap-2.5">
          {supplies.map(row => {
            const option = supplyOptions.find(o => o.id === row.itemId)
            return (
              <div key={row.id} className="grid grid-cols-[minmax(200px,2fr)_minmax(120px,1fr)_38px] items-end gap-2 max-sm:grid-cols-2">
                <FormField label="Insumo">
                  <select value={row.itemId} onChange={e => patchRow(setSupplies, row.id, { itemId: e.target.value })} className={`${compactInputClass} cursor-pointer`}>
                    <option value="" disabled>Seleccionar insumo</option>
                    {supplyOptions.map(o => (
                      <option key={o.id} value={o.id} disabled={o.id !== row.itemId && takenSupplies.has(o.id)}>
                        {o.name} · disponible {o.available.toLocaleString('es-CO')} {o.unit}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label={option ? `Cantidad (${option.unit})` : 'Cantidad'}>
                  <input type="number" min="0" step="any" value={row.amount || ''} onChange={e => patchRow(setSupplies, row.id, { amount: Number(e.target.value) })} placeholder="0" className={compactInputClass} />
                </FormField>
                <button type="button" onClick={() => setSupplies(rows => rows.filter(r => r.id !== row.id))} aria-label="Quitar insumo" className="flex size-[38px] items-center justify-center self-end rounded-lg border border-slate-200 bg-white text-red-600">
                  <X size={14} />
                </button>
              </div>
            )
          })}
        </div>
        <button
          type="button"
          disabled={supplyOptions.length === 0 || supplies.length >= supplyOptions.length}
          onClick={() => setSupplies(rows => [...rows, { id: Date.now(), itemId: '', amount: 0 }])}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#bbd8c5] bg-brand-50 px-[11px] py-2 text-[11px] font-bold text-deep disabled:opacity-50"
        >
          <Plus size={14} /> Reservar insumo
        </button>
        {supplyOptions.length === 0 && <p className="mb-0 mt-1.5 text-[10.5px] text-slate-400">No hay insumos registrados en Inventario.</p>}

        <h5 className="mb-2 mt-5 text-xs font-bold text-slate-600">Herramientas</h5>
        <div className="grid gap-2.5">
          {tools.map(row => (
            <div key={row.id} className="grid grid-cols-[minmax(200px,2fr)_minmax(120px,1fr)_38px] items-end gap-2 max-sm:grid-cols-2">
              <FormField label="Herramienta">
                <select value={row.itemId} onChange={e => patchRow(setTools, row.id, { itemId: e.target.value })} className={`${compactInputClass} cursor-pointer`}>
                  <option value="" disabled>Seleccionar herramienta</option>
                  {toolOptions.map(o => (
                    <option key={o.id} value={o.id} disabled={o.free === 0 || (o.id !== row.itemId && takenTools.has(o.id))}>
                      {o.name} · {o.free} {o.free === 1 ? 'libre' : 'libres'}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Horas estimadas">
                <input type="number" min="0" step="0.5" value={row.amount || ''} onChange={e => patchRow(setTools, row.id, { amount: Number(e.target.value) })} placeholder="0" className={compactInputClass} />
              </FormField>
              <button type="button" onClick={() => setTools(rows => rows.filter(r => r.id !== row.id))} aria-label="Quitar herramienta" className="flex size-[38px] items-center justify-center self-end rounded-lg border border-slate-200 bg-white text-red-600">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={toolOptions.length === 0 || tools.length >= toolOptions.length}
          onClick={() => setTools(rows => [...rows, { id: Date.now(), itemId: '', amount: 0 }])}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#bbd8c5] bg-brand-50 px-[11px] py-2 text-[11px] font-bold text-deep disabled:opacity-50"
        >
          <Plus size={14} /> Asignar herramienta
        </button>
        {toolOptions.length === 0 && <p className="mb-0 mt-1.5 text-[10.5px] text-slate-400">No hay herramientas registradas en Inventario.</p>}
      </section>

      {error && <div role="alert" className="mt-[18px] rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}

      <div className="mt-5 flex gap-2.5">
        <button onClick={onClose} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
        <button onClick={submit} disabled={busy} className="flex-1 rounded-lg border-0 bg-deep py-2.5 text-[13px] font-bold text-white disabled:opacity-60">
          {busy ? 'Guardando...' : 'Registrar actividad'}
        </button>
      </div>
    </Modal>
  )
}
