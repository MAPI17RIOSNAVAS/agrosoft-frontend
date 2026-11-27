import { useState } from 'react'
import type { FormEvent } from 'react'
import { FormField, compactInputClass, primaryButtonClass, secondaryButtonClass } from '../ui'
import { METODOS_APLICACION, TIPOS_TRATAMIENTO, type TreatmentStatus } from '../../data/fitosanitario'
import type { CropScope } from '../../lib/cropScope'
import type { NewTreatmentInput } from '../../services/fitosanitario'
import type { CropOption } from './ContingencyForm'

interface TreatmentFormProps {
  /** Cultivo activo: unidad, lote, sublote y cultivo quedan predeterminados y no se pueden cambiar. */
  context?: CropScope | null
  crops: CropOption[]
  people: { id: string; name: string }[]
  /** Contingencias entre las que elegir la que origina el tratamiento. */
  contingencies: { id: string; nombre: string; cultivoId?: string }[]
  onCancel: () => void
  /** Guarda el tratamiento en el backend (queda pendiente de aprobación); si falla lanza el error. */
  onSubmit: (input: NewTreatmentInput) => Promise<void>
}

const select = `${compactInputClass} cursor-pointer`
const readonlyInput = `${compactInputClass} bg-slate-100 font-bold`

export default function TreatmentForm({ context = null, crops, people, contingencies, onCancel, onSubmit }: TreatmentFormProps) {
  const [form, setForm] = useState({
    nombre: '', tipo: TIPOS_TRATAMIENTO[0], cultivoId: context?.id ?? '', fechaAplicacion: new Date().toISOString().slice(0, 10),
    responsable: people[0]?.name ?? '', producto: '', dosis: '', metodo: METODOS_APLICACION[0], contingenciaId: '',
    estado: 'programado' as TreatmentStatus, costo: 0,
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm(f => ({ ...f, [key]: value }))
  const chosen = crops.find(c => c.id === form.cultivoId)
  // Se ofrecen las contingencias del mismo cultivo y las que no tienen cultivo asociado
  const origins = contingencies.filter(c => !form.cultivoId || !c.cultivoId || c.cultivoId === form.cultivoId)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.cultivoId) return setError('Elige el cultivo donde se aplica el tratamiento.')
    setError('')
    setBusy(true)
    try {
      await onSubmit(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el tratamiento.')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto w-[min(100%,920px)] pb-16">
      <div className="mb-[18px] flex items-start justify-between gap-5">
        <div>
          <h1 className="m-0 font-display text-2xl font-bold leading-[1.2] text-slate-900">Registrar tratamiento</h1>
          <p className="mb-0 mt-1.5 text-xs text-slate-500">Completa los datos de aplicación y envía el tratamiento para aprobación.</p>
        </div>
        <button type="button" onClick={onCancel} className={secondaryButtonClass}>Volver</button>
      </div>

      <form onSubmit={handleSubmit} className="rounded-[14px] border border-slate-200 bg-white p-[26px] shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
        <div className="grid grid-cols-2 gap-[13px] max-sm:grid-cols-1">
          <FormField label="Nombre" required><input required value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Nombre del tratamiento" className={compactInputClass} /></FormField>
          <FormField label="Tipo" required>
            <select value={form.tipo} onChange={e => set('tipo', e.target.value)} className={select}>{TIPOS_TRATAMIENTO.map(t => <option key={t}>{t}</option>)}</select>
          </FormField>
          {context ? (
            <>
              <FormField label="Cultivo"><input readOnly value={context.cultivo} className={readonlyInput} /></FormField>
              <FormField label="Lote"><input readOnly value={context.lote} className={readonlyInput} /></FormField>
              <FormField label="Sublote"><input readOnly value={context.sublote ?? 'Sin sublote'} className={readonlyInput} /></FormField>
              <FormField label="Unidad productiva"><input readOnly value={context.unidad} className={readonlyInput} /></FormField>
            </>
          ) : (
            <>
              <FormField label="Cultivo" required className="col-span-full">
                <select value={form.cultivoId} onChange={e => setForm(f => ({ ...f, cultivoId: e.target.value, contingenciaId: '' }))} className={select}>
                  <option value="" disabled>{crops.length === 0 ? 'No hay cultivos registrados' : 'Seleccionar cultivo'}</option>
                  {crops.map(c => <option key={c.id} value={c.id}>{c.cultivo} · {c.unidad} · {c.lote}</option>)}
                </select>
              </FormField>
              <FormField label="Unidad productiva"><input readOnly value={chosen?.unidad ?? '—'} className={readonlyInput} /></FormField>
              <FormField label="Lote"><input readOnly value={chosen?.lote ?? '—'} className={readonlyInput} /></FormField>
              <FormField label="Sublote"><input readOnly value={chosen ? chosen.sublote ?? 'Sin sublote' : '—'} className={readonlyInput} /></FormField>
            </>
          )}
          <FormField label="Fecha de aplicación" required><input required type="date" value={form.fechaAplicacion} onChange={e => set('fechaAplicacion', e.target.value)} className={compactInputClass} /></FormField>
          <FormField label="Responsable" required>
            <select value={form.responsable} onChange={e => set('responsable', e.target.value)} className={select}>
              {people.length === 0 && <option value="">Sin usuarios disponibles</option>}
              {people.map(p => <option key={p.id}>{p.name}</option>)}
            </select>
          </FormField>
          <FormField label="Producto" required><input required value={form.producto} onChange={e => set('producto', e.target.value)} placeholder="Producto aplicado" className={compactInputClass} /></FormField>
          <FormField label="Dosis" required><input required value={form.dosis} onChange={e => set('dosis', e.target.value)} placeholder="Ej.: 200 ml/100 L" className={compactInputClass} /></FormField>
          <FormField label="Método de aplicación" required>
            <select value={form.metodo} onChange={e => set('metodo', e.target.value)} className={select}>{METODOS_APLICACION.map(m => <option key={m}>{m}</option>)}</select>
          </FormField>
          <FormField label="Contingencia que lo origina">
            <select value={form.contingenciaId} onChange={e => set('contingenciaId', e.target.value)} className={select}>
              <option value="">Aplicación preventiva (sin contingencia)</option>
              {origins.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </FormField>
          <FormField label="Estado" required>
            <select value={form.estado} onChange={e => set('estado', e.target.value as TreatmentStatus)} className={select}>
              <option value="programado">Programado</option><option value="en_ejecucion">En ejecución</option><option value="seguimiento">Seguimiento</option><option value="finalizado">Finalizado</option>
            </select>
          </FormField>
          <FormField label="Costo estimado (opcional)">
            <input type="number" min="0" step="100" value={form.costo || ''} onChange={e => set('costo', Number(e.target.value))} placeholder="$ 0" className={compactInputClass} />
          </FormField>
        </div>
        {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
        <div className="mt-6 flex justify-end gap-[9px] border-t border-slate-200 pt-[18px]">
          <button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancelar</button>
          <button type="submit" disabled={busy} className={`${primaryButtonClass} disabled:opacity-60`}>{busy ? 'Guardando...' : 'Registrar tratamiento'}</button>
        </div>
      </form>
    </div>
  )
}
