import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { Modal, Toast } from '../components/ui'
import HarvestFormModal, { type HarvestCropOption, type HarvestFormValues } from '../components/produccion/HarvestFormModal'
import HarvestTable from '../components/produccion/HarvestTable'
import { inCropScope, type CropScope } from '../lib/cropScope'
import type { Cosecha, PendingHarvest, Venta } from '../data/produccion'

interface CosechasProps {
  harvests: Cosecha[]
  sales: Venta[]
  canEdit: boolean
  canDelete: boolean
  /** Si viene de finalizar un cultivo, el formulario se abre ya con sus datos. */
  pending: PendingHarvest | null
  /** Cultivos entre los que se puede elegir al registrar una cosecha. */
  crops: HarvestCropOption[]
  /** Nombre de quien registra: se sugiere como responsable. */
  defaultResponsible: string
  onCreate: (values: HarvestFormValues) => Promise<void>
  onUpdate: (id: string, values: HarvestFormValues) => Promise<void>
  onDelete: (id: string) => Promise<void>
  /** Se llama al registrar la cosecha de un cultivo pendiente. */
  onPendingDone: (pending: PendingHarvest) => void
  onPendingCancel: (pending: PendingHarvest) => void
  /** Cultivo activo: solo se muestran sus cosechas y las nuevas se registran en él. */
  scope?: CropScope | null
}

export default function Cosechas({ harvests, sales, canEdit, canDelete, pending, crops, defaultResponsible, onCreate, onUpdate, onDelete, onPendingDone, onPendingCancel, scope = null }: CosechasProps) {
  const [showForm, setShowForm] = useState(Boolean(pending))
  const [mode, setMode] = useState<'add' | 'edit'>('add')
  const [editing, setEditing] = useState<Cosecha | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [notes, setNotes] = useState<Cosecha | null>(null)
  const [toast, setToast] = useState('')

  const flash = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3000) }
  // Con un cultivo activo solo se ven sus cosechas (`harvests` sigue siendo la lista completa para editar o borrar).
  const visible = harvests.filter(c => inCropScope({ cultivoId: c.cultivoId, crop: c.cultivo }, scope))
  const totalKg = visible.reduce((sum, c) => sum + (c.unidadMedida === 'kg' ? c.cantidad : 0), 0)
  const thisMonth = new Date().toISOString().slice(0, 7)
  const [deleteError, setDeleteError] = useState('')

  const kpis = [
    { label: 'Total cosechas', value: visible.length, color: '#1e293b' },
    { label: 'Producción total (kg)', value: `${totalKg.toLocaleString()} kg`, color: '#15803d' },
    { label: 'Calidad excelente', value: visible.filter(c => c.calidad === 'excelente').length, color: '#15803d' },
    { label: 'Este mes', value: visible.filter(c => c.fecha.startsWith(thisMonth)).length, color: '#475569' },
  ]

  const closeForm = () => {
    setShowForm(false)
    if (pending) onPendingCancel(pending)
  }

  const submit = async (values: HarvestFormValues) => {
    if (mode === 'add') {
      await onCreate(values)
      if (pending) { onPendingDone(pending); return }
      flash('Cosecha registrada correctamente')
    } else if (editing) {
      await onUpdate(editing.id, values)
      flash('Cosecha actualizada correctamente')
    }
    setShowForm(false)
  }

  return (
    <div>
      <Toast message={toast} />

      <div className="mb-5 grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {kpis.map(s => (
          <div key={s.label} className="rounded-[10px] border border-slate-200 bg-white px-4 py-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
            <div className="font-display text-[22px] font-extrabold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-slate-400">{s.label}</div>
          </div>
        ))}
      </div>

      <HarvestTable
        harvests={visible}
        sales={sales}
        canEdit={canEdit}
        canDelete={canDelete}
        onNotes={setNotes}
        onEdit={c => { setEditing(c); setMode('edit'); setShowForm(true) }}
        onDelete={setDeleteId}
      />

      {showForm && (
        <HarvestFormModal
          mode={mode}
          initial={mode === 'edit' && editing ? { cropId: editing.cultivoId ?? '', cantidad: editing.cantidad, fecha: editing.fecha, responsable: editing.responsable, calidad: editing.calidad, observaciones: editing.observaciones } : undefined}
          editingLabel={mode === 'edit' && editing ? { cultivo: editing.cultivo, unidad: editing.unidad } : undefined}
          crops={crops}
          defaultResponsible={defaultResponsible}
          pending={mode === 'add' ? pending : null}
          context={mode === 'add' ? scope : null}
          onClose={closeForm}
          onSubmit={submit}
        />
      )}

      {notes && (
        <div className="fixed inset-0 z-[999] flex animate-fade-in items-center justify-center bg-black/40">
          <div role="dialog" aria-modal="true" className="w-[420px] max-w-[calc(100vw-28px)] rounded-[14px] bg-white p-7 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="font-display text-base font-bold text-slate-800">{notes.cultivo}</div>
                <div className="mt-0.5 text-xs text-slate-400">{notes.unidad} · {notes.fecha}</div>
              </div>
              <button onClick={() => setNotes(null)} aria-label="Cerrar" className="flex size-7 shrink-0 items-center justify-center rounded-md border-0 bg-slate-100"><X size={14} /></button>
            </div>
            <div className="min-h-[60px] rounded-lg border border-slate-200 bg-slate-50 px-4 py-3.5 text-[13px] leading-relaxed text-slate-600">
              {notes.observaciones || <span className="italic text-slate-400">Sin observaciones registradas.</span>}
            </div>
            <div className="mt-4 text-right">
              <button onClick={() => setNotes(null)} className="rounded-lg border border-slate-200 bg-white px-5 py-2 text-[13px] text-slate-600">Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <Modal title="" width={380} onClose={() => { setDeleteId(null); setDeleteError('') }}>
          <div className="mb-5 text-center">
            <AlertTriangle size={40} className="mx-auto mb-3 text-red-600" />
            <div className="mb-2 font-display text-[17px] font-bold text-slate-800">¿Eliminar cosecha?</div>
            <div className="text-[13px] text-slate-600">Esta acción no se puede deshacer.</div>
            {deleteError && <div role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{deleteError}</div>}
          </div>
          <div className="flex gap-2.5">
            <button onClick={() => setDeleteId(null)} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-600">Cancelar</button>
            <button onClick={async () => { setDeleteError(''); try { await onDelete(deleteId); setDeleteId(null); flash('Cosecha eliminada') } catch (e) { setDeleteError(e instanceof Error ? e.message : 'No se pudo eliminar la cosecha.') } }} className="flex-1 rounded-lg border-0 bg-red-600 py-2.5 text-[13px] font-bold text-white">Eliminar</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
