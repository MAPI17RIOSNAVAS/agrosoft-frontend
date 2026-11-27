import { useState } from 'react'
import { Modal, FormField, compactInputClass, compactTextareaClass, secondaryButtonClass } from '../ui'
import { TIPOS_CONTINGENCIA, type Gravedad, type Incidencia, type IncidenciaEstado } from '../../data/fitosanitario'
import type { ContingencyPatch } from '../../services/fitosanitario'

interface ContingencyEditModalProps {
  incidence: Incidencia
  onClose: () => void
  /** Guarda los cambios en el backend; si falla lanza el error. */
  onSave: (patch: ContingencyPatch) => Promise<void>
}

const select = `${compactInputClass} cursor-pointer`

export default function ContingencyEditModal({ incidence, onClose, onSave }: ContingencyEditModalProps) {
  const [form, setForm] = useState({
    nombre: incidence.nombre, tipo: incidence.tipo, fecha: incidence.fecha, zona: incidence.zona === incidence.lote ? '' : incidence.zona,
    gravedad: incidence.gravedad, estado: incidence.estado, descripcion: incidence.descripcion,
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm(f => ({ ...f, [key]: value }))

  const save = async () => {
    if (!form.nombre.trim() || !form.descripcion.trim()) return setError('El nombre y la descripción son obligatorios.')
    setError('')
    setBusy(true)
    try {
      await onSave(form)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la contingencia.')
      setBusy(false)
    }
  }

  return (
    <Modal title="Editar contingencia" width={560} onClose={onClose}>
      <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
        <FormField label="Nombre" required className="col-span-full"><input value={form.nombre} onChange={e => set('nombre', e.target.value)} className={compactInputClass} /></FormField>
        <FormField label="Tipo" required>
          <select value={form.tipo} onChange={e => set('tipo', e.target.value)} className={select}>{[...new Set([...TIPOS_CONTINGENCIA, form.tipo])].map(t => <option key={t}>{t}</option>)}</select>
        </FormField>
        <FormField label="Fecha" required><input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} className={compactInputClass} /></FormField>
        <FormField label="Ubicación"><input readOnly value={`${incidence.unidad} · ${incidence.lote} · ${incidence.cultivo}`} className={`${compactInputClass} bg-slate-100 text-slate-500`} /></FormField>
        <FormField label="Zona"><input value={form.zona} onChange={e => set('zona', e.target.value)} className={compactInputClass} /></FormField>
        <FormField label="Gravedad" required>
          <select value={form.gravedad} onChange={e => set('gravedad', e.target.value as Gravedad)} className={select}>
            <option value="baja">Baja</option><option value="media">Media</option><option value="alta">Alta</option><option value="critica">Crítica</option>
          </select>
        </FormField>
        <FormField label="Estado" required>
          <select value={form.estado} onChange={e => set('estado', e.target.value as IncidenciaEstado)} className={select}>
            <option value="activa">Activa</option><option value="en_seguimiento">En seguimiento</option><option value="resuelta">Resuelta</option><option value="cerrada">Cerrada</option>
          </select>
        </FormField>
        <FormField label="Descripción" required className="col-span-full"><textarea value={form.descripcion} onChange={e => set('descripcion', e.target.value)} className={compactTextareaClass} /></FormField>
      </div>
      {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
      <div className="mt-5 flex justify-end gap-2.5">
        <button onClick={onClose} className={`${secondaryButtonClass} px-[18px] py-2.5`}>Cancelar</button>
        <button onClick={save} disabled={busy} className="rounded-lg border-0 bg-deep px-[18px] py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Guardando...' : 'Guardar cambios'}</button>
      </div>
    </Modal>
  )
}
