import { useState } from 'react'
import { Camera } from 'lucide-react'
import { FormField, compactInputClass, compactTextareaClass, secondaryButtonClass } from '../ui'
import { TIPOS_CONTINGENCIA, type Gravedad, type IncidenciaEstado } from '../../data/fitosanitario'
import type { CropScope } from '../../lib/cropScope'
import { compressImage } from '../../lib/image'
import type { NewContingencyInput } from '../../services/fitosanitario'

/** Cultivo afectado que se puede elegir. */
export interface CropOption {
  id: string
  cultivo: string
  unidad: string
  lote: string
  sublote?: string
}

interface ContingencyFormProps {
  registeredBy: string
  crops: CropOption[]
  epas: { id: string; nombre: string }[]
  /** Cultivo activo: la ubicación queda predeterminada y no se puede cambiar. */
  context?: CropScope | null
  onCancel: () => void
  /** Guarda la contingencia en el backend; si falla lanza el error. */
  onSubmit: (input: NewContingencyInput) => Promise<void>
}

const select = `${compactInputClass} cursor-pointer`
const readonly = `${compactInputClass} bg-slate-100 font-bold`

export default function ContingencyForm({ registeredBy, crops, epas, context = null, onCancel, onSubmit }: ContingencyFormProps) {
  const [form, setForm] = useState({
    nombre: '', tipo: TIPOS_CONTINGENCIA[0], cultivoId: context?.id ?? '', epaId: '', zona: '',
    fecha: new Date().toISOString().slice(0, 10), gravedad: 'media' as Gravedad, estado: 'activa' as IncidenciaEstado, descripcion: '',
  })
  const [photos, setPhotos] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm(f => ({ ...f, [key]: value }))
  const chosen = crops.find(c => c.id === form.cultivoId)

  const pickEpa = (epaId: string) => {
    // Si aún no hay nombre, se sugiere el de la EPA elegida
    setForm(f => ({ ...f, epaId, nombre: f.nombre || epas.find(e => e.id === epaId)?.nombre || '' }))
  }

  const pickPhotos = async (files: FileList | null) => {
    if (!files) return
    try {
      const compressed = await Promise.all([...files].slice(0, 6 - photos.length).map(f => compressImage(f)))
      setPhotos(current => [...current, ...compressed].slice(0, 6))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo procesar la imagen.')
    }
  }

  const submit = async () => {
    if (!form.nombre.trim() || !form.cultivoId || !form.descripcion.trim()) return setError('Completa el nombre, el cultivo afectado y la descripción.')
    setError('')
    setBusy(true)
    try {
      await onSubmit({ ...form, evidencias: photos })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar la contingencia.')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto w-[min(100%,920px)] pb-16">
      <div className="mb-[18px] flex items-start justify-between gap-5">
        <div>
          <h1 className="m-0 font-display text-2xl font-bold leading-[1.2] text-slate-900">Registrar Contingencia</h1>
          <p className="mb-0 mt-1.5 text-xs text-slate-500">Registra la ubicación, el cultivo afectado y los detalles de la contingencia.</p>
        </div>
        <button onClick={onCancel} className={secondaryButtonClass}>Volver</button>
      </div>

      <section className="rounded-[14px] border border-slate-200 bg-white p-[26px] shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
        <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
          <FormField label="Nombre" required>
            <input value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Ej.: Infestación de áfidos" className={compactInputClass} />
          </FormField>
          <FormField label="Tipo" required>
            <select value={form.tipo} onChange={e => set('tipo', e.target.value)} className={select}>{TIPOS_CONTINGENCIA.map(t => <option key={t}>{t}</option>)}</select>
          </FormField>

          {context ? (
            <>
              <FormField label="Cultivo afectado"><input readOnly value={context.cultivo} className={readonly} /></FormField>
              <FormField label="Unidad productiva"><input readOnly value={context.unidad} className={readonly} /></FormField>
              <FormField label="Lote"><input readOnly value={context.lote} className={readonly} /></FormField>
              <FormField label="Sublote"><input readOnly value={context.sublote ?? 'Sin sublote'} className={readonly} /></FormField>
            </>
          ) : (
            <>
              <FormField label="Cultivo afectado" required className="col-span-full">
                <select value={form.cultivoId} onChange={e => set('cultivoId', e.target.value)} className={select}>
                  <option value="" disabled>{crops.length === 0 ? 'No hay cultivos registrados' : 'Seleccionar cultivo'}</option>
                  {crops.map(c => <option key={c.id} value={c.id}>{c.cultivo} · {c.unidad} · {c.lote}</option>)}
                </select>
              </FormField>
              <FormField label="Unidad productiva"><input readOnly value={chosen?.unidad ?? '—'} className={readonly} /></FormField>
              <FormField label="Lote"><input readOnly value={chosen?.lote ?? '—'} className={readonly} /></FormField>
              <FormField label="Sublote"><input readOnly value={chosen ? chosen.sublote ?? 'Sin sublote' : '—'} className={readonly} /></FormField>
            </>
          )}

          <FormField label="Zona" >
            <input value={form.zona} onChange={e => set('zona', e.target.value)} placeholder="Ej.: hileras 3 y 4" className={compactInputClass} />
          </FormField>
          <FormField label="EPA relacionada">
            <select value={form.epaId} onChange={e => pickEpa(e.target.value)} className={select}>
              <option value="">Sin ficha de EPA</option>
              {epas.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </FormField>
          <FormField label="Fecha" required>
            <input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} className={compactInputClass} />
          </FormField>
          <FormField label="Gravedad" required>
            <select value={form.gravedad} onChange={e => set('gravedad', e.target.value as Gravedad)} className={select}><option value="baja">Baja</option><option value="media">Media</option><option value="alta">Alta</option><option value="critica">Crítica</option></select>
          </FormField>
          <FormField label="Estado" required>
            <select value={form.estado} onChange={e => set('estado', e.target.value as IncidenciaEstado)} className={select}><option value="activa">Activa</option><option value="en_seguimiento">En seguimiento</option><option value="resuelta">Resuelta</option></select>
          </FormField>
          <FormField label="Descripción" required className="col-span-full">
            <textarea value={form.descripcion} onChange={e => set('descripcion', e.target.value)} placeholder="Descripción detallada de la contingencia..." className={`${compactTextareaClass} h-24`} />
          </FormField>
          <FormField label={`Evidencias (${photos.length}/6)`} className="col-span-full">
            <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 p-5 text-center text-[13px] text-slate-400 ${photos.length >= 6 ? 'pointer-events-none opacity-50' : ''}`}>
              <Camera size={16} /> Cargar fotografías (JPG, PNG)
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={e => { void pickPhotos(e.target.files); e.target.value = '' }} />
            </label>
            {photos.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {photos.map((src, i) => (
                  <div key={i} className="relative">
                    <img src={src} alt={`Evidencia ${i + 1}`} className="size-[60px] rounded-lg object-cover" />
                    <button type="button" aria-label="Quitar foto" onClick={() => setPhotos(c => c.filter((_, n) => n !== i))} className="absolute -right-1.5 -top-1.5 flex size-[18px] items-center justify-center rounded-full border-0 bg-red-600 p-0 text-[11px] leading-none text-white">×</button>
                  </div>
                ))}
              </div>
            )}
          </FormField>
          <FormField label="Registrado por (asignado por el sistema)" className="col-span-full">
            <input readOnly value={registeredBy} className={`${compactInputClass} bg-slate-100 text-slate-500`} />
          </FormField>
        </div>
        {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
        <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-200 pt-[18px]">
          <button onClick={onCancel} className={`${secondaryButtonClass} px-5 py-2.5`}>Cancelar</button>
          <button onClick={submit} disabled={busy} className="rounded-lg border-0 bg-deep px-5 py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Guardando...' : 'Registrar Contingencia'}</button>
        </div>
      </section>
    </div>
  )
}
