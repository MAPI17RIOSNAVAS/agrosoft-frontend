import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import type { ActivityPerson } from './ActivityFormModal'
import { FormField, Modal, compactInputClass, compactTextareaClass, secondaryButtonClass } from '../ui'
import { TIPOS_ACTIVIDAD, currency, getMeta, type Actividad, type ActividadDetalle, type ActividadEstado } from '../../data/actividades'

export interface EditActivityValues {
  name: string
  type: string
  subtype: string
  dateTime: string
  plants: number
  description: string
  status: ActividadEstado
  /** Motivo del cambio: queda en el historial. */
  reason: string
  /** Horas de trabajo de cada responsable (se pueden corregir aunque la actividad ya esté completada). */
  responsibles: { personId: string; hours: number; hourlyPrice: number }[]
  /** Solo al pasar a «completada»: lo realmente usado. */
  supplies: { itemId: string; quantity: number }[]
  tools: { itemId: string; hours: number }[]
}

interface EditActivityModalProps {
  activity: Actividad
  detail?: ActividadDetalle
  people: ActivityPerson[]
  onClose: () => void
  /** Guarda los cambios; si falla debe lanzar el error para mostrarlo en el formulario. */
  onSave: (values: EditActivityValues) => Promise<void>
}

const ESTADOS: { value: ActividadEstado; label: string }[] = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_progreso', label: 'En progreso' },
  { value: 'completada', label: 'Completada' },
]

const readonlyClass = `${compactInputClass} bg-slate-100`
const sectionTitle = 'mb-2.5 mt-0 text-xs font-bold text-slate-700'

/**
 * Edición de una actividad. Cambiar el estado se hace aquí: al marcarla como completada el formulario
 * pide lo realmente usado (insumos y horas de herramienta) porque eso descuenta el inventario.
 */
export default function EditActivityModal({ activity, detail, people, onClose, onSave }: EditActivityModalProps) {
  const meta = getMeta(activity)
  const [form, setForm] = useState({
    name: activity.nombre,
    type: meta.tipo,
    subtype: meta.subtipo === 'General' ? '' : meta.subtipo,
    dateTime: `${activity.fecha}T${activity.hora}`,
    plants: detail?.plants ?? 0,
    description: activity.descripcion,
    status: activity.estado,
    reason: '',
  })
  const [workers, setWorkers] = useState(() =>
    (detail?.responsibles ?? []).map((r, i) => ({ id: i + 1, person: r.personId ?? '', hours: r.hours, hourlyPrice: r.rate })),
  )
  const laborCost = workers.reduce((sum, w) => sum + w.hours * w.hourlyPrice, 0)
  const updateWorker = (id: number, patch: Partial<(typeof workers)[number]>) => setWorkers(rows => rows.map(w => (w.id === id ? { ...w, ...patch } : w)))
  const reservedSupplies = detail?.supplies ?? []
  const assignedTools = detail?.tools ?? []
  const [supplies, setSupplies] = useState<Record<string, number>>(() => Object.fromEntries(reservedSupplies.map(s => [s.itemId, s.quantity])))
  const [tools, setTools] = useState<Record<string, number>>(() => Object.fromEntries(assignedTools.map(t => [t.itemId, t.hours])))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const alreadyDone = activity.estado === 'completada'
  const completing = !alreadyDone && form.status === 'completada'
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm(f => ({ ...f, [key]: value }))

  const submit = async () => {
    if (!form.name.trim() || !form.dateTime) return setError('El nombre y la fecha de la actividad son obligatorios.')
    if (workers.some(w => !w.person)) return setError('Elige la persona de cada fila de horas de trabajo.')
    if (workers.some(w => w.hours < 0 || w.hourlyPrice < 0)) return setError('Las horas y el precio por hora no pueden ser negativos.')
    if (completing) {
      for (const s of reservedSupplies) {
        const used = supplies[s.itemId] ?? 0
        if (used < 0 || used > s.quantity) return setError(`«${s.name}»: lo usado debe estar entre 0 y lo reservado (${s.quantity} ${s.unit}).`)
      }
      for (const t of assignedTools) {
        if ((tools[t.itemId] ?? 0) < 0) return setError(`«${t.name}»: las horas de uso no pueden ser negativas.`)
      }
    }
    setError('')
    setBusy(true)
    try {
      await onSave({
        ...form,
        responsibles: workers.map(w => ({ personId: w.person, hours: w.hours, hourlyPrice: w.hourlyPrice })),
        supplies: reservedSupplies.map(s => ({ itemId: s.itemId, quantity: supplies[s.itemId] ?? 0 })),
        tools: assignedTools.map(t => ({ itemId: t.itemId, hours: tools[t.itemId] ?? 0 })),
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la actividad.')
    }
    setBusy(false)
  }

  return (
    <Modal title="Editar actividad" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
        <FormField label="Nombre" required className="col-span-full">
          <input value={form.name} onChange={e => set('name', e.target.value)} className={compactInputClass} />
        </FormField>
        <FormField label="Tipo" required>
          <select value={form.type} onChange={e => set('type', e.target.value)} className={`${compactInputClass} cursor-pointer`}>
            {[...new Set([...TIPOS_ACTIVIDAD, form.type])].map(t => <option key={t}>{t}</option>)}
          </select>
        </FormField>
        <FormField label="Subtipo">
          <input value={form.subtype} onChange={e => set('subtype', e.target.value)} className={compactInputClass} />
        </FormField>
        <FormField label="Estado" required>
          <select
            value={form.status}
            disabled={alreadyDone}
            onChange={e => set('status', e.target.value as ActividadEstado)}
            className={`${compactInputClass} cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-100`}
          >
            {ESTADOS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          {alreadyDone && <p className="mb-0 mt-1 text-[10.5px] text-slate-400">Una actividad completada ya descontó su inventario y no cambia de estado.</p>}
        </FormField>
        <FormField label="Fecha y hora" required>
          <input type="datetime-local" value={form.dateTime} onChange={e => set('dateTime', e.target.value)} className={compactInputClass} />
        </FormField>
        <FormField label="Cantidad de plantas">
          <input type="number" min="0" value={form.plants || ''} onChange={e => set('plants', Number(e.target.value))} placeholder="0" className={compactInputClass} />
        </FormField>
        <FormField label="Descripción" className="col-span-full">
          <textarea value={form.description} onChange={e => set('description', e.target.value)} className={compactTextareaClass} />
        </FormField>
      </div>

      <section className="mt-5 border-t border-slate-200 pt-4">
        <div className="flex items-center justify-between gap-3">
          <h4 className="m-0 text-xs font-bold text-slate-700">Horas de trabajo</h4>
          <strong className="text-xs text-deep">Mano de obra: {currency(laborCost)}</strong>
        </div>
        <div className="mt-3 grid gap-2.5">
          {workers.map((w, index) => (
            <div key={w.id} className="grid grid-cols-[minmax(140px,1.5fr)_minmax(70px,.6fr)_minmax(110px,1fr)_minmax(120px,1fr)_38px] items-end gap-2 max-sm:grid-cols-2">
              <FormField label="Personal">
                <select value={w.person} onChange={e => updateWorker(w.id, { person: e.target.value })} className={`${compactInputClass} cursor-pointer`}>
                  <option value="" disabled>Seleccionar persona</option>
                  {people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </FormField>
              <FormField label="Horas">
                <input type="number" min="0" step="0.5" value={w.hours || ''} onChange={e => updateWorker(w.id, { hours: Number(e.target.value) })} placeholder="0" className={compactInputClass} />
              </FormField>
              <FormField label="Precio por hora">
                <input type="number" min="0" step="100" value={w.hourlyPrice || ''} onChange={e => updateWorker(w.id, { hourlyPrice: Number(e.target.value) })} placeholder="$ 0" className={compactInputClass} />
              </FormField>
              <FormField label="Costo">
                <input readOnly value={currency(w.hours * w.hourlyPrice)} className={readonlyClass} />
              </FormField>
              <button type="button" onClick={() => setWorkers(rows => rows.filter(r => r.id !== w.id))} aria-label={`Quitar responsable ${index + 1}`} className="flex size-[38px] items-center justify-center self-end rounded-lg border border-slate-200 bg-white text-red-600">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setWorkers(rows => [...rows, { id: Date.now(), person: people[0]?.id ?? '', hours: 0, hourlyPrice: 0 }])}
          className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#bbd8c5] bg-brand-50 px-[11px] py-2 text-[11px] font-bold text-deep"
        >
          <Plus size={14} /> Agregar responsable
        </button>
        <p className="mb-0 mt-2 text-[10.5px] text-slate-400">Al cambiar las horas se corrige el costo de la actividad y el del cultivo.</p>
      </section>

      {completing && (
        <section className="mt-5 rounded-[10px] border border-brand-200 bg-brand-50 p-4">
          <p className="m-0 mb-3 text-xs leading-[1.55] text-brand-900">
            Al completar la actividad se descuenta del inventario lo que realmente se usó, se libera lo reservado que sobró y se suma su costo al cultivo.
          </p>

          {reservedSupplies.length > 0 && (
            <div className="mb-3.5">
              <h4 className={sectionTitle}>Insumos usados</h4>
              <div className="grid gap-2.5">
                {reservedSupplies.map(s => (
                  <div key={s.itemId} className="grid grid-cols-[minmax(0,1.6fr)_minmax(110px,1fr)] items-end gap-2.5">
                    <FormField label={s.name}>
                      <input readOnly value={`Reservado: ${s.quantity.toLocaleString('es-CO')} ${s.unit}`} className={readonlyClass} />
                    </FormField>
                    <FormField label={`Usado (${s.unit})`}>
                      <input
                        type="number" min="0" max={s.quantity} step="any" value={supplies[s.itemId] ?? ''}
                        onChange={e => setSupplies(v => ({ ...v, [s.itemId]: Number(e.target.value) }))} className={compactInputClass}
                      />
                    </FormField>
                  </div>
                ))}
              </div>
            </div>
          )}

          {assignedTools.length > 0 && (
            <div className="mb-1">
              <h4 className={sectionTitle}>Herramientas usadas</h4>
              <div className="grid gap-2.5">
                {assignedTools.map(t => (
                  <div key={t.itemId} className="grid grid-cols-[minmax(0,1.6fr)_minmax(110px,1fr)] items-end gap-2.5">
                    <FormField label={t.name}>
                      <input readOnly value={`Estimado: ${t.hours} h`} className={readonlyClass} />
                    </FormField>
                    <FormField label="Horas de uso">
                      <input
                        type="number" min="0" step="0.5" value={tools[t.itemId] ?? ''}
                        onChange={e => setTools(v => ({ ...v, [t.itemId]: Number(e.target.value) }))} className={compactInputClass}
                      />
                    </FormField>
                  </div>
                ))}
              </div>
              <p className="mb-0 mt-2 text-[10.5px] text-slate-500">Las horas de uso generan la depreciación de la herramienta.</p>
            </div>
          )}

          {reservedSupplies.length === 0 && assignedTools.length === 0 && (
            <p className="m-0 text-xs text-slate-500">Esta actividad no tiene insumos ni herramientas reservados: solo cambiará de estado.</p>
          )}
        </section>
      )}

      <FormField label="Motivo del cambio (opcional)" className="mt-4">
        <textarea value={form.reason} onChange={e => set('reason', e.target.value)} placeholder="Ej. Siembra terminada según lo programado" className={compactTextareaClass} />
      </FormField>

      {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}

      <div className="mt-5 flex gap-2.5">
        <button onClick={onClose} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
        <button onClick={submit} disabled={busy} className="flex-1 rounded-lg border-0 bg-deep py-2.5 text-[13px] font-bold text-white disabled:opacity-60">
          {busy ? 'Guardando...' : completing ? 'Guardar y completar' : 'Guardar cambios'}
        </button>
      </div>
    </Modal>
  )
}
