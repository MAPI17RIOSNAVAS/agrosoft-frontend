import { useState } from 'react'
import type { FormEvent } from 'react'
import { FormField, PageHeading, compactInputClass, compactTextareaClass, primaryButtonClass, secondaryButtonClass } from '../ui'
import { RESPONSABLES } from '../../data/territorio'

export interface UnidadFormValues {
  nombre: string
  responsableId: string
  descripcion: string
  estado: 'activa' | 'inactiva'
}

interface UnidadFormProps {
  onCancel: () => void
  onSubmit: (values: UnidadFormValues) => void
  /** Si se pasa, el formulario edita una unidad existente. */
  initial?: UnidadFormValues
}

function SegmentedStatus({ value, onChange }: { value: 'activa' | 'inactiva'; onChange: (v: 'activa' | 'inactiva') => void }) {
  return (
    <div className="inline-flex gap-1 rounded-[9px] border border-slate-200 bg-slate-50 p-1">
      {([['activa', 'Activo'], ['inactiva', 'Inactivo']] as const).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`h-8 min-w-[90px] rounded-[7px] border-0 text-xs font-bold ${value === id ? 'bg-brand-700 text-white' : 'bg-transparent text-slate-500'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default function UnidadForm({ onCancel, onSubmit, initial }: UnidadFormProps) {
  const [values, setValues] = useState<UnidadFormValues>(initial ?? { nombre: '', responsableId: '', descripcion: '', estado: 'activa' })
  const set = <K extends keyof UnidadFormValues>(key: K, value: UnidadFormValues[K]) => setValues(v => ({ ...v, [key]: value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!values.responsableId) return
    onSubmit(values)
  }

  return (
    <div>
      <PageHeading
        title={initial ? 'Editar unidad' : 'Nueva unidad productiva'}
        subtitle={initial ? undefined : 'Registra la unidad principal que agrupará lotes, sublotes y cultivos.'}
      />

      <form onSubmit={handleSubmit} className="max-w-[760px] rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
        <div className="border-b border-slate-200 p-[22px]">
          <h2 className="mb-[18px] mt-0 font-display text-[17px] font-bold text-brand-700">Datos de la unidad</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4">
            <FormField label="Nombre" required>
              <input required value={values.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Ej. Pancoger" className={compactInputClass} />
            </FormField>
            <FormField label="Responsable" required help="Usuario encargado de la unidad.">
              <select required value={values.responsableId} onChange={e => set('responsableId', e.target.value)} className={`${compactInputClass} cursor-pointer`}>
                <option value="" disabled>Seleccionar usuario</option>
                {RESPONSABLES.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.apellido}</option>)}
              </select>
            </FormField>
            <FormField label="Descripción (opcional)" className="col-span-full">
              <textarea rows={3} value={values.descripcion} onChange={e => set('descripcion', e.target.value)} placeholder="Describe el propósito de esta unidad productiva" className={compactTextareaClass} />
            </FormField>
            <FormField label="Estado" required help="Una unidad inactiva no se borra: conserva su historial." className="col-span-full">
              <SegmentedStatus value={values.estado} onChange={v => set('estado', v)} />
            </FormField>
          </div>
        </div>

        <div className="m-[22px] rounded-[10px] border border-sky-200 bg-sky-100 px-3.5 py-3 text-xs leading-normal text-sky-800">
          Los campos marcados con * son obligatorios. Si falta alguno, el formulario indica el campo y la causa del error.
        </div>

        <div className="flex justify-end gap-2.5 px-[22px] pb-[22px]">
          <button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancelar</button>
          <button type="submit" className={primaryButtonClass}>{initial ? 'Guardar cambios' : 'Guardar unidad productiva'}</button>
        </div>
      </form>
    </div>
  )
}
