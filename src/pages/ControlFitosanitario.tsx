import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { usePermissions } from '../lib/PermissionsContext'
import { Toast } from '../components/ui'
import { useBreadcrumbExtra } from '../lib/breadcrumb'
import type { CropScope } from '../lib/cropScope'
import ControlTabs, { type ControlTab } from '../components/fitosanitario/ControlTabs'
import ContingencyCard from '../components/fitosanitario/ContingencyCard'
import ContingencyForm, { type CropOption } from '../components/fitosanitario/ContingencyForm'
import ContingencyDetailModal from '../components/fitosanitario/ContingencyDetailModal'
import ContingencyEditModal from '../components/fitosanitario/ContingencyEditModal'
import TreatmentTable from '../components/fitosanitario/TreatmentTable'
import TreatmentForm from '../components/fitosanitario/TreatmentForm'
import TreatmentDetailModal from '../components/fitosanitario/TreatmentDetailModal'
import ApprovalsView from '../components/fitosanitario/ApprovalsView'
import type { ApprovalStatus, Incidencia, IncidenciaEstado, TreatmentRecord } from '../data/fitosanitario'
import * as fitoService from '../services/fitosanitario'
import { loadEpas } from '../services/wiki'

interface ControlFitosanitarioProps {
  tab: ControlTab
  userName: string
  userId: string
  onTabChange: (tab: ControlTab) => void
  /** Cultivo activo: solo se muestran sus contingencias y tratamientos. */
  scope?: CropScope | null
  /** Cultivos entre los que elegir al registrar. */
  crops: CropOption[]
  people: { id: string; name: string }[]
}

const PRIMARY_BTN = 'inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border-0 bg-deep px-[13px] text-[11px] font-bold text-white'

export default function ControlFitosanitario({ tab, userName, userId, onTabChange, scope = null, crops, people }: ControlFitosanitarioProps) {
  const can = usePermissions()
  const canCreate = can('fitosanitario.crear')
  const canEdit = can('fitosanitario.editar')
  const canDelete = can('fitosanitario.eliminar')
  const canApprove = can('fitosanitario.aprobar')

  const [incidences, setIncidences] = useState<Incidencia[]>([])
  const [treatments, setTreatments] = useState<TreatmentRecord[]>([])
  const [epas, setEpas] = useState<{ id: string; nombre: string }[]>([])
  const [loaded, setLoaded] = useState(false)
  const [toast, setToast] = useState('')

  // Contingencias
  const [showIncidenceForm, setShowIncidenceForm] = useState(false)
  const [selectedIncidence, setSelectedIncidence] = useState<Incidencia | null>(null)
  const [editingIncidence, setEditingIncidence] = useState<Incidencia | null>(null)

  // Tratamientos
  const [showTreatmentForm, setShowTreatmentForm] = useState(false)
  const [selectedTreatment, setSelectedTreatment] = useState<TreatmentRecord | null>(null)
  const [filterMethod, setFilterMethod] = useState('todos')
  const [filterStatus, setFilterStatus] = useState('todos')
  const [filterApproval, setFilterApproval] = useState('todos')

  useBreadcrumbExtra(
    tab === 'incidencias' && showIncidenceForm ? [{ label: 'Registrar contingencia' }]
      : tab === 'tratamientos' && showTreatmentForm ? [{ label: 'Registrar tratamiento' }] : [],
    () => { setShowIncidenceForm(false); setShowTreatmentForm(false) },
  )

  const flash = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3000)
  }
  const fail = (e: unknown) => flash(e instanceof Error ? e.message : 'No se pudo completar la acción.')

  useEffect(() => {
    Promise.all([
      fitoService.loadContingencias().then(setIncidences),
      fitoService.loadTratamientos().then(setTreatments),
      loadEpas().then(list => setEpas(list.map(e => ({ id: e.id, nombre: e.nombre })))),
    ]).catch(fail).finally(() => setLoaded(true))
  }, [])

  const changeTab = (next: ControlTab) => {
    setShowIncidenceForm(false)
    setShowTreatmentForm(false)
    onTabChange(next)
  }

  // Con un cultivo activo solo se ve lo de ese cultivo.
  const scopedIncidences = scope ? incidences.filter(i => i.cultivoId === scope.id) : incidences
  const scopedTreatments = scope ? treatments.filter(t => t.cultivoId === scope.id) : treatments

  const summary = [
    { id: 'todas', label: 'Todas', count: scopedIncidences.length },
    { id: 'activa', label: 'Activas', count: scopedIncidences.filter(i => i.estado === 'activa').length },
    { id: 'en_seguimiento', label: 'En seguimiento', count: scopedIncidences.filter(i => i.estado === 'en_seguimiento').length },
    { id: 'resuelta', label: 'Resueltas', count: scopedIncidences.filter(i => i.estado === 'resuelta').length },
  ]

  const methods = [...new Set(scopedTreatments.map(t => t.method))]
  const filteredTreatments = scopedTreatments.filter(t =>
    (filterMethod === 'todos' || t.method === filterMethod) &&
    (filterStatus === 'todos' || t.status === filterStatus) &&
    (filterApproval === 'todos' || t.approval === filterApproval),
  )

  const registerIncidence = async (input: fitoService.NewContingencyInput) => {
    const created = await fitoService.createContingencia(input)
    setIncidences(current => [created, ...current])
    setShowIncidenceForm(false)
    flash('Contingencia registrada correctamente')
  }

  const saveIncidence = async (patch: fitoService.ContingencyPatch) => {
    if (!editingIncidence) return
    const updated = await fitoService.updateContingencia(editingIncidence.id, patch)
    setIncidences(current => current.map(i => (i.id === updated.id ? updated : i)))
    setEditingIncidence(null)
    flash('Contingencia actualizada correctamente')
  }

  const changeIncidenceStatus = async (incidence: Incidencia, estado: IncidenciaEstado) => {
    const updated = await fitoService.updateContingencia(incidence.id, { estado })
    setIncidences(current => current.map(i => (i.id === updated.id ? updated : i)))
    flash('Estado actualizado correctamente')
  }

  const removeIncidence = async (inc: Incidencia) => {
    if (!window.confirm(`¿Eliminar la contingencia “${inc.nombre}”?`)) return
    try {
      await fitoService.deleteContingencia(inc.id)
      setIncidences(current => current.filter(i => i.id !== inc.id))
      if (selectedIncidence?.id === inc.id) setSelectedIncidence(null)
      flash('Contingencia eliminada correctamente')
    } catch (e) { fail(e) }
  }

  const registerTreatment = async (input: fitoService.NewTreatmentInput) => {
    const created = await fitoService.createTratamiento(input)
    setTreatments(current => [created, ...current])
    setShowTreatmentForm(false)
    flash(created.approval === 'aprobado' ? 'Tratamiento registrado correctamente' : 'Tratamiento registrado y enviado a aprobación')
  }

  const decide = async (id: string, decision: Exclude<ApprovalStatus, 'pendiente'>) => {
    const record = treatments.find(t => t.id === id)
    try {
      const updated = await fitoService.decideApproval(id, decision, record?.observations ?? '')
      setTreatments(current => current.map(t => (t.id === id ? updated : t)))
      flash(decision === 'aprobado' ? 'Tratamiento aprobado' : 'Tratamiento rechazado')
    } catch (e) { fail(e) }
  }

  if (tab === 'incidencias' && showIncidenceForm) {
    return <ContingencyForm registeredBy={userName} crops={crops} epas={epas} context={scope} onCancel={() => setShowIncidenceForm(false)} onSubmit={registerIncidence} />
  }
  if (tab === 'tratamientos' && showTreatmentForm) {
    return <TreatmentForm context={scope} crops={crops} people={people} contingencies={incidences.map(i => ({ id: i.id, nombre: i.nombre, cultivoId: i.cultivoId }))} onCancel={() => setShowTreatmentForm(false)} onSubmit={registerTreatment} />
  }

  return (
    <div className="mx-auto max-w-[1440px]">
      <Toast message={toast} />
      <ControlTabs active={tab} onChange={changeTab} />

      {tab === 'incidencias' && (
        <>
          {canCreate && (
            <div className="mb-4 flex justify-end">
              <button onClick={() => setShowIncidenceForm(true)} className="flex items-center gap-1.5 rounded-lg border-0 bg-deep px-[18px] py-[9px] text-xs font-bold text-white">
                <Plus size={13} /> Registrar Contingencia
              </button>
            </div>
          )}

          <div aria-label="Resumen de contingencias por estado" className="mb-5 grid grid-cols-4 gap-[13px] max-sm:grid-cols-2">
            {summary.map(s => (
              <div key={s.id} className="min-h-[60px] rounded-[11px] border border-slate-200 bg-white px-3.5 py-[9px] text-left text-slate-500 shadow-[0_2px_8px_rgba(15,23,42,0.035)]">
                <span className="block text-[10.5px] font-semibold">{s.label}</span>
                <strong className="mt-[3px] block font-display text-xl font-extrabold leading-none text-slate-900">{s.count}</strong>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4 max-sm:grid-cols-1">
            {scopedIncidences.map(inc => (
              <ContingencyCard
                key={inc.id}
                incidence={inc}
                canEdit={canEdit}
                canDelete={canDelete}
                onOpen={() => setSelectedIncidence(inc)}
                onEdit={() => setEditingIncidence(inc)}
                onDelete={() => removeIncidence(inc)}
              />
            ))}
          </div>
          {loaded && scopedIncidences.length === 0 && <p className="mt-6 text-center text-xs text-slate-400">Aún no hay contingencias registradas.</p>}

          {selectedIncidence && (
            <ContingencyDetailModal
              incidence={selectedIncidence}
              canEdit={canEdit}
              onClose={() => setSelectedIncidence(null)}
              onChangeStatus={estado => changeIncidenceStatus(selectedIncidence, estado)}
            />
          )}
          {editingIncidence && <ContingencyEditModal incidence={editingIncidence} onClose={() => setEditingIncidence(null)} onSave={saveIncidence} />}
        </>
      )}

      {tab === 'tratamientos' && (
        <>
          {canCreate && (
            <div className="mb-4 flex justify-end">
              <button onClick={() => setShowTreatmentForm(true)} className={PRIMARY_BTN}><Plus size={14} /> Registrar tratamiento</button>
            </div>
          )}
          <TreatmentTable
            records={filteredTreatments}
            methods={methods}
            method={filterMethod}
            status={filterStatus}
            approval={filterApproval}
            onMethod={setFilterMethod}
            onStatus={setFilterStatus}
            onApproval={setFilterApproval}
            onView={setSelectedTreatment}
          />
        </>
      )}

      {tab === 'aprobaciones' && (
        <ApprovalsView
          // Los tratamientos que crea el administrador no se aprueban: no aparecen aquí.
          // El administrador revisa los pendientes; el encargado técnico ve la respuesta a los suyos.
          records={scopedTreatments.filter(t => !t.autoApproved && (canApprove || t.registeredById === userId))}
          canApprove={canApprove}
          onView={setSelectedTreatment}
          onApproval={decide}
          onObservations={(id, observations) => setTreatments(current => current.map(t => (t.id === id ? { ...t, observations } : t)))}
        />
      )}

      {selectedTreatment && <TreatmentDetailModal record={selectedTreatment} onClose={() => setSelectedTreatment(null)} />}
    </div>
  )
}
