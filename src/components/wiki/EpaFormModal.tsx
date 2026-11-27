import { useState } from 'react'
import type { FormEvent } from 'react'
import { ImagePlus, Plus } from 'lucide-react'
import { FormField, Modal, compactInputClass, compactTextareaClass, secondaryButtonClass } from '../ui'
import { MONTHS, SEASONS, type CatalogItem, type Epa } from '../../data/wiki'
import type { EpaInput } from '../../services/wiki'
import { compressImage } from '../../lib/image'

interface EpaFormModalProps {
  /** Ficha que se edita (con sus fotos); sin ella el formulario crea una nueva. */
  initial?: Epa
  epaTypes: CatalogItem[]
  cropTypes: CatalogItem[]
  onClose: () => void
  /** Guarda la ficha; si falla lanza el error para mostrarlo aquí. */
  onSubmit: (values: EpaInput) => Promise<void>
  onCreateEpaType: (nombre: string) => Promise<void>
  onCreateCropType: (nombre: string) => Promise<void>
}

const select = `${compactInputClass} cursor-pointer`
const chip = (on: boolean) =>
  `cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold ${on ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`

function PhotoPicker({ label, photos, onChange, onError }: { label: string; photos: string[]; onChange: (next: string[]) => void; onError: (message: string) => void }) {
  const pick = async (files: FileList | null) => {
    if (!files) return
    try {
      const compressed = await Promise.all([...files].slice(0, 4 - photos.length).map(f => compressImage(f)))
      onChange([...photos, ...compressed].slice(0, 4))
    } catch (e) {
      onError(e instanceof Error ? e.message : 'No se pudo procesar la imagen.')
    }
  }
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-600">{label} ({photos.length}/4)</label>
      <div className="flex flex-wrap items-center gap-2.5">
        <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 ${photos.length >= 4 ? 'pointer-events-none opacity-50' : ''}`}>
          <ImagePlus size={14} /> Adjuntar
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={e => { void pick(e.target.files); e.target.value = '' }} />
        </label>
        {photos.map((src, i) => (
          <div key={i} className="relative">
            <img src={src} alt={`${label} ${i + 1}`} className="size-[54px] rounded-lg object-cover" />
            <button type="button" aria-label="Quitar foto" onClick={() => onChange(photos.filter((_, n) => n !== i))} className="absolute -right-1.5 -top-1.5 flex size-[18px] items-center justify-center rounded-full border-0 bg-red-600 p-0 text-[11px] leading-none text-white">×</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function AddInline({ placeholder, onAdd }: { placeholder: string; onAdd: (value: string) => Promise<void> }) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async () => {
    if (!value.trim()) return
    setBusy(true)
    try { await onAdd(value); setValue('') } finally { setBusy(false) }
  }
  return (
    <div className="mt-1.5 flex gap-1.5">
      <input value={value} onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void submit() } }} placeholder={placeholder} className={`${compactInputClass} !h-8 !text-[11px]`} />
      <button type="button" onClick={submit} disabled={busy || !value.trim()} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-brand-700 disabled:opacity-50"><Plus size={12} /> Agregar</button>
    </div>
  )
}

export default function EpaFormModal({ initial, epaTypes, cropTypes, onClose, onSubmit, onCreateEpaType, onCreateCropType }: EpaFormModalProps) {
  const [form, setForm] = useState<EpaInput>({
    nombre: initial?.nombre ?? '',
    tipoEpa: initial?.tipoEpa ?? epaTypes[0]?.nombre ?? '',
    descripcion: initial?.descripcion ?? '',
    sintomas: initial?.sintomas ?? '',
    manejo: initial?.manejo ?? '',
    meses: initial?.meses ?? [],
    temporadas: initial?.temporadas ?? [],
    notas: initial?.notas ?? '',
    tags: initial?.tags ?? [],
    tiposCultivoIds: initial?.tiposCultivo.map(t => t.id) ?? [],
    fotosSintomas: initial?.fotosSintomas ?? [],
    fotosGenerales: initial?.fotosGenerales ?? [],
  })
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(', '))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof EpaInput>(key: K, value: EpaInput[K]) => setForm(f => ({ ...f, [key]: value }))
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter(x => x !== item) : [...list, item])

  const guard = async (action: () => Promise<void>) => {
    try { await action() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo completar la acción.') }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.tipoEpa) return setError('Elige el tipo de EPA. Si no hay ninguno, agrégalo debajo del selector.')
    setError('')
    setBusy(true)
    try {
      await onSubmit({ ...form, tags: tagsText.split(',').map(t => t.trim().toLowerCase()).filter(Boolean) })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la ficha.')
      setBusy(false)
    }
  }

  return (
    <Modal title={initial ? 'Editar ficha de EPA' : 'Nueva ficha de EPA'} width={700} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="grid gap-3.5">
          <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
            <FormField label="Nombre"><input required value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Ej.: Áfidos o pulgones" className={compactInputClass} /></FormField>
            <FormField label="Tipo de EPA">
              <select value={form.tipoEpa} onChange={e => set('tipoEpa', e.target.value)} className={select}>
                {epaTypes.length === 0 && <option value="">Sin tipos registrados</option>}
                {epaTypes.map(t => <option key={t.id}>{t.nombre}</option>)}
              </select>
              <AddInline placeholder="Nuevo tipo (Plaga, Enfermedad…)" onAdd={v => guard(() => onCreateEpaType(v))} />
            </FormField>
          </div>

          <FormField label="Cultivos que afecta">
            <div className="flex flex-wrap gap-1.5">
              {cropTypes.length === 0 && <span className="text-xs italic text-slate-400">Aún no hay tipos de cultivo.</span>}
              {cropTypes.map(c => (
                <button type="button" key={c.id} onClick={() => set('tiposCultivoIds', toggle(form.tiposCultivoIds, c.id))} className={chip(form.tiposCultivoIds.includes(c.id))}>{c.nombre}</button>
              ))}
            </div>
            <AddInline placeholder="Nuevo tipo de cultivo (Hortalizas, Granos…)" onAdd={v => guard(() => onCreateCropType(v))} />
          </FormField>

          <FormField label="Descripción"><textarea rows={2} value={form.descripcion} onChange={e => set('descripcion', e.target.value)} className={`${compactTextareaClass} !min-h-0 resize-none`} /></FormField>
          <FormField label="Síntomas"><textarea rows={3} value={form.sintomas} onChange={e => set('sintomas', e.target.value)} placeholder="Cómo se reconoce en el cultivo..." className={`${compactTextareaClass} !min-h-0 resize-none`} /></FormField>
          <FormField label="Manejo y control"><textarea rows={4} value={form.manejo} onChange={e => set('manejo', e.target.value)} placeholder="Prácticas culturales, biológicas y químicas recomendadas..." className={`${compactTextareaClass} !min-h-0 resize-none`} /></FormField>

          <FormField label="Meses probables">
            <div className="flex flex-wrap gap-1.5">
              {MONTHS.map((m, i) => <button type="button" key={m} onClick={() => set('meses', toggle(form.meses, i + 1).sort((a, b) => a - b))} className={chip(form.meses.includes(i + 1))}>{m}</button>)}
            </div>
          </FormField>
          <FormField label="Temporadas">
            <div className="flex flex-wrap gap-1.5">
              {SEASONS.map(s => <button type="button" key={s} onClick={() => set('temporadas', toggle(form.temporadas, s))} className={chip(form.temporadas.includes(s))}>{s}</button>)}
            </div>
          </FormField>
          <FormField label="Notas de estacionalidad"><input value={form.notas} onChange={e => set('notas', e.target.value)} placeholder="Ej.: aumenta tras periodos largos de lluvia" className={compactInputClass} /></FormField>
          <FormField label="Etiquetas (separadas por coma)"><input value={tagsText} onChange={e => setTagsText(e.target.value)} placeholder="insecto, hojas, invernadero" className={compactInputClass} /></FormField>

          <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
            <PhotoPicker label="Fotos de síntomas" photos={form.fotosSintomas} onChange={v => set('fotosSintomas', v)} onError={setError} />
            <PhotoPicker label="Fotos generales" photos={form.fotosGenerales} onChange={v => set('fotosGenerales', v)} onError={setError} />
          </div>
        </div>
        {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
        <div className="mt-5 flex gap-2.5">
          <button type="button" onClick={onClose} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
          <button type="submit" disabled={busy} className="flex-1 rounded-lg border-0 bg-brand-600 py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Guardando...' : initial ? 'Guardar cambios' : 'Guardar ficha'}</button>
        </div>
      </form>
    </Modal>
  )
}
