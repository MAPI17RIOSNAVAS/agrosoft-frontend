import { useState } from 'react'
import type { FormEvent } from 'react'
import { Image } from 'lucide-react'
import { FormField, compactInputClass, compactTextareaClass } from '../ui'
import { currency } from '../../data/actividades'
import {
  ESTADOS_CULTIVO, RESPONSABLES, TIPOS_CULTIVO,
  type CultivoEstado, type CultivoUnidad, type Lote, type Sublote, type UnidadProductiva,
} from '../../data/territorio'
import { FormActions, FormPageShell, Help, cardClass, sectionTitleClass, twoColumnFormClass } from './parts'

interface CropFormProps {
  unit: UnidadProductiva
  lots: Lote[]
  sublots: Sublote[]
  /** Lote y sublote preseleccionados (cuando se llega desde «Sublote guardado»). */
  initialLotId?: string
  initialSubloteId?: string
  /** Bloquea lote y sublote: el cultivo queda fijo en el sublote recién creado. */
  lockLocation?: boolean
  /** Cultivo que se edita: el lote y el sublote quedan fijos y se pide el motivo del cambio. */
  initial?: CultivoUnidad
  onCancel: () => void
  onSave: (crop: CultivoUnidad, motivo?: string) => void
}

const select = `${compactInputClass} cursor-pointer`

export default function CropForm({ unit, lots, sublots, initialLotId, initialSubloteId, lockLocation = false, initial, onCancel, onSave }: CropFormProps) {
  const editing = Boolean(initial)
  const locked = lockLocation || editing
  // Al editar se muestra el lote aunque esté inactivo: el cultivo ya está en él.
  const activeLots = lots.filter(l => l.estado === 'activo' || l.id === initial?.loteId)
  const [motivo, setMotivo] = useState('')
  const [form, setForm] = useState({
    nombre: initial?.nombre ?? '',
    tipo: initial?.tipo ?? TIPOS_CULTIVO[0],
    loteId: initial?.loteId ?? initialLotId ?? activeLots[0]?.id ?? '',
    subloteId: initial?.subloteId ?? initialSubloteId ?? '',
    fechaSiembra: initial?.fechaSiembra ?? new Date().toISOString().slice(0, 10),
    fechaFinalizacion: initial?.fechaFinalizacion ?? '',
    estado: (initial?.estado ?? 'activo') as CultivoEstado,
    encargadoId: initial?.encargadoId ?? '',
    descripcion: initial?.descripcion ?? '',
    imagen: initial?.imagen ?? '',
  })
  const availableSublots = sublots.filter(s => s.loteId === form.loteId && (s.estado === 'activo' || s.id === initial?.subloteId))
  const set = (key: keyof typeof form, value: string) => setForm(f => ({ ...f, [key]: value }))
  // Un tipo guardado que ya no está en la lista se conserva como opción para no perderlo al editar.
  const tipos = TIPOS_CULTIVO.includes(form.tipo) ? TIPOS_CULTIVO : [form.tipo, ...TIPOS_CULTIVO]
  const motivoMissing = editing && !motivo.trim()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (motivoMissing) return
    onSave({
      id: initial?.id ?? `crop-${Date.now()}`,
      unidadId: unit.id,
      loteId: form.loteId,
      subloteId: form.subloteId || undefined,
      nombre: form.nombre.trim(),
      tipo: form.tipo,
      fechaSiembra: form.fechaSiembra,
      fechaFinalizacion: form.fechaFinalizacion || undefined,
      estado: form.estado,
      encargadoId: form.encargadoId || undefined,
      descripcion: form.descripcion.trim(),
      imagen: form.imagen || undefined,
      costoTotal: initial?.costoTotal ?? 0,
    }, editing ? motivo.trim() : undefined)
  }

  const onFile = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('imagen', String(reader.result))
    reader.readAsDataURL(file)
  }

  return (
    <FormPageShell unit={unit} current={editing ? 'Editar cultivo' : 'Agregar cultivo'}>
      <form onSubmit={submit}>
        <div className={twoColumnFormClass}>
          <div className={`${cardClass} p-[22px]`}>
            <h2 className={`${sectionTitleClass} mb-3.5`}>Datos del cultivo</h2>
            <FormField label="Nombre del cultivo" required className="mb-3.5">
              <input required value={form.nombre} onChange={e => set('nombre', e.target.value)} className={compactInputClass} />
            </FormField>
            <FormField label="Tipo de cultivo" required className="mb-3.5">
              <select required value={form.tipo} onChange={e => set('tipo', e.target.value)} className={select}>
                {tipos.map(t => <option key={t}>{t}</option>)}
              </select>
              <Help>Valores por confirmar con el cliente.</Help>
            </FormField>
            <FormField label="Lote" required className="mb-3.5">
              <select required disabled={locked} value={form.loteId} onChange={e => setForm(f => ({ ...f, loteId: e.target.value, subloteId: '' }))} className={`${select} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500`}>
                {activeLots.map(l => <option key={l.id} value={l.id}>{l.nombre}</option>)}
              </select>
              <Help>{editing ? 'La ubicación de un cultivo no se cambia.' : lockLocation ? 'Definido por el sublote que acabas de crear.' : `Lotes de la unidad ${unit.nombre}.`}</Help>
            </FormField>
            <FormField label={locked ? 'Sublote' : 'Sublote (opcional)'} className="mb-3.5">
              <select disabled={locked} value={form.subloteId} onChange={e => set('subloteId', e.target.value)} className={`${select} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500`}>
                {(!locked || !form.subloteId) && <option value="">Sin sublote</option>}
                {availableSublots.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
              </select>
            </FormField>
            <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
              <FormField label="Fecha de siembra" required className="mb-3.5">
                <input required type="date" value={form.fechaSiembra} onChange={e => set('fechaSiembra', e.target.value)} className={compactInputClass} />
              </FormField>
              <FormField label="Fecha de finalización (opcional)" className="mb-3.5">
                <input type="date" value={form.fechaFinalizacion} onChange={e => set('fechaFinalizacion', e.target.value)} className={compactInputClass} />
                <Help>Se completa al finalizar el cultivo.</Help>
              </FormField>
            </div>
            <FormField label="Estado" required className="mb-3.5">
              <select required value={form.estado} onChange={e => set('estado', e.target.value)} className={select}>
                {ESTADOS_CULTIVO.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </FormField>
            <FormField label="Encargado del cultivo (opcional)" className="mb-3.5">
              <select value={form.encargadoId} onChange={e => set('encargadoId', e.target.value)} className={select}>
                <option value="">Sin asignar</option>
                {RESPONSABLES.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>)}
              </select>
              <Help>Recibe las alertas del cultivo.</Help>
            </FormField>
            <FormField label="Descripción (opcional)">
              <textarea rows={3} value={form.descripcion} onChange={e => set('descripcion', e.target.value)} className={compactTextareaClass} />
            </FormField>
            {editing && (
              <FormField label="Motivo del cambio" required className="mt-3.5">
                <input required value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Ej.: Corrección de la fecha de siembra" className={compactInputClass} />
                <Help>Queda en el historial del cultivo con tu usuario y la fecha.</Help>
              </FormField>
            )}
          </div>

          <div className="flex flex-col gap-3.5">
            <div className={`${cardClass} p-[22px]`}>
              <h2 className={`${sectionTitleClass} mb-3.5`}>Imagen del cultivo (opcional)</h2>
              <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-[7px] rounded-[10px] border-2 border-dashed border-brand-200 bg-brand-50 text-xs text-brand-700">
                {form.imagen ? <img src={form.imagen} alt="Vista previa" className="max-h-[150px] rounded-lg object-cover" /> : <><Image size={27} />Arrastra y suelta o selecciona una imagen</>}
                <span className="text-[10px] text-slate-400">JPG / PNG · Se comprime antes de sincronizar.</span>
                <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
              </label>
            </div>
            <div className={`${cardClass} p-[22px]`}>
              <label className="mb-[5px] block text-xs font-semibold text-slate-600">Costo total</label>
              <div className={`${compactInputClass} flex items-center bg-slate-100 font-bold text-slate-500`}>{currency(initial?.costoTotal ?? 0)}</div>
              <Help>Se acumula con el costo de las actividades del cultivo (mano de obra e insumos).</Help>
            </div>
            <div className="rounded-[10px] border border-sky-200 bg-sky-100 p-3.5 text-xs leading-[1.55] text-sky-800">
              Cada edición posterior pedirá el motivo del cambio y quedará en el historial con usuario y fecha.
            </div>
          </div>
        </div>
        <FormActions onCancel={onCancel} label={editing ? 'Guardar cambios' : 'Guardar cultivo'} />
      </form>
    </FormPageShell>
  )
}
