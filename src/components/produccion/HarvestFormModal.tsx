import { useState } from 'react'
import type { FormEvent } from 'react'
import { FormField, Modal, compactInputClass, compactTextareaClass, secondaryButtonClass } from '../ui'
import type { CropScope } from '../../lib/cropScope'
import type { Calidad, PendingHarvest } from '../../data/produccion'

/** Cultivo en el que se puede registrar una cosecha. */
export interface HarvestCropOption {
  id: string
  cultivo: string
  unidad: string
  lote: string
}

export interface HarvestFormValues {
  cropId: string
  cantidad: number
  fecha: string
  responsable: string
  calidad: Calidad
  observaciones: string
}

interface HarvestFormModalProps {
  mode: 'add' | 'edit'
  initial?: HarvestFormValues
  /** Etiqueta del cultivo al editar (el cultivo de una cosecha no cambia). */
  editingLabel?: { cultivo: string; unidad: string }
  crops: HarvestCropOption[]
  pending: PendingHarvest | null
  /** Cultivo activo: unidad y cultivo quedan predeterminados y no se pueden cambiar. */
  context?: CropScope | null
  /** Nombre de quien registra: se sugiere como responsable. */
  defaultResponsible: string
  onClose: () => void
  /** Guarda la cosecha; si falla debe lanzar el error para mostrarlo en el formulario. */
  onSubmit: (values: HarvestFormValues) => Promise<void>
}

const select = `${compactInputClass} cursor-pointer`
const locked = 'cursor-not-allowed !bg-slate-100 !text-slate-500'

export default function HarvestFormModal({ mode, initial, editingLabel, crops, pending, context = null, defaultResponsible, onClose, onSubmit }: HarvestFormModalProps) {
  const [form, setForm] = useState<HarvestFormValues>(initial ?? {
    cropId: pending?.cropId ?? context?.id ?? '',
    cantidad: 0,
    fecha: new Date().toISOString().slice(0, 10),
    responsable: defaultResponsible,
    calidad: 'buena',
    observaciones: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // Unidad y cultivo fijos: vienen de un cultivo que se finaliza, del cultivo activo o de la cosecha que se edita.
  const fixed = Boolean(pending || context || mode === 'edit')
  const chosen = crops.find(c => c.id === form.cropId)
  const set = <K extends keyof HarvestFormValues>(key: K, value: HarvestFormValues[K]) => setForm(f => ({ ...f, [key]: value }))

  const unitLabel = mode === 'edit' ? editingLabel?.unidad : pending?.unitName ?? context?.unidad ?? chosen?.unidad
  const cropLabel = mode === 'edit' ? editingLabel?.cultivo : pending?.cropName ?? context?.cultivo ?? chosen?.cultivo

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.cropId) return setError('Elige el cultivo de la cosecha.')
    if (!(form.cantidad > 0)) return setError('La cantidad cosechada debe ser mayor a cero.')
    setError('')
    setBusy(true)
    try {
      await onSubmit(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la cosecha.')
    }
    setBusy(false)
  }

  return (
    <Modal title={mode === 'add' ? 'Registrar Cosecha' : 'Editar Cosecha'} width={520} onClose={onClose}>
      <form onSubmit={submit}>
        {pending && (
          <div className="mb-[15px] rounded-[9px] border border-[#bbd8c5] bg-brand-50 px-[13px] py-[11px] text-[11.5px] leading-normal text-brand-800">
            <strong>Al guardar la cosecha, el cultivo {pending.cropName} quedará finalizado.</strong>
            <div className="mt-[3px] text-[#477455]">{pending.unitName} · {pending.lotName} · {pending.sublotName}</div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
          {fixed ? (
            <>
              <FormField label="Unidad Productiva">
                <input readOnly value={unitLabel ?? ''} className={`${compactInputClass} ${locked}`} />
              </FormField>
              <FormField label="Cultivo / Producto">
                <input readOnly value={cropLabel ?? ''} className={`${compactInputClass} ${locked}`} />
              </FormField>
            </>
          ) : (
            <>
              <FormField label="Cultivo / Producto" className="col-span-full">
                <select required value={form.cropId} onChange={e => set('cropId', e.target.value)} className={select}>
                  <option value="" disabled>{crops.length === 0 ? 'No hay cultivos registrados' : 'Seleccionar cultivo'}</option>
                  {crops.map(c => <option key={c.id} value={c.id}>{c.cultivo} · {c.unidad} · {c.lote}</option>)}
                </select>
              </FormField>
              <FormField label="Unidad Productiva" className="col-span-full">
                <input readOnly value={chosen?.unidad ?? '—'} className={`${compactInputClass} ${locked}`} />
              </FormField>
            </>
          )}
          <FormField label="Cantidad (kg)">
            <input required type="number" min="0.01" step="any" value={form.cantidad || ''} onChange={e => set('cantidad', Number(e.target.value))} placeholder="0" className={compactInputClass} />
          </FormField>
          <FormField label="Fecha de recolección"><input required type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} className={compactInputClass} /></FormField>
          <FormField label="Responsable"><input required value={form.responsable} onChange={e => set('responsable', e.target.value)} placeholder="Nombre del responsable" className={compactInputClass} /></FormField>
          <FormField label="Calidad">
            <select value={form.calidad} onChange={e => set('calidad', e.target.value as Calidad)} className={select}>
              <option value="excelente">Excelente</option><option value="buena">Buena</option><option value="regular">Regular</option><option value="baja">Baja</option>
            </select>
          </FormField>
          <FormField label="Observaciones" className="col-span-full">
            <textarea value={form.observaciones} onChange={e => set('observaciones', e.target.value)} placeholder="Notas sobre la cosecha..." className={`${compactTextareaClass} !h-[70px] resize-none`} />
          </FormField>
        </div>
        <p className="mb-0 mt-3 text-[10.5px] leading-normal text-slate-400">
          El costo de la cosecha sale de lo acumulado por el cultivo (mano de obra, insumos y depreciación) y el costo por kg se calcula al guardar.
        </p>
        {error && <div role="alert" className="mt-3.5 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
        <div className="mt-[18px] flex gap-2.5">
          <button type="button" onClick={onClose} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
          <button type="submit" disabled={busy} className="flex-1 rounded-lg border-0 bg-brand-600 py-2.5 text-[13px] font-bold text-white disabled:opacity-60">
            {busy ? 'Guardando...' : mode === 'add' ? 'Registrar cosecha' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
