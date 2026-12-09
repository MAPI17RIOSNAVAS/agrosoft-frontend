import { useEffect, useState } from 'react'
import { Edit2, Trash2, UserRound } from 'lucide-react'
import ConfirmDeleteModal from '../components/territorio/ConfirmDeleteModal'
import type { TerritorioKind } from '../services/territorio'
import { Modal, Toast, primaryButtonClass, secondaryButtonClass } from '../components/ui'
import { useBreadcrumbExtra, useBreadcrumbLabel, useUrlTab } from '../lib/breadcrumb'
import UnidadForm from '../components/territorio/UnidadForm'
import LotForm from '../components/territorio/LotForm'
import SublotForm from '../components/territorio/SublotForm'
import CropForm from '../components/territorio/CropForm'
import LotsTab from '../components/territorio/LotsTab'
import CropsTab from '../components/territorio/CropsTab'
import { MapTab, RotationTab } from '../components/territorio/MapAndRotationTabs'
import { Kpi, cardClass } from '../components/territorio/parts'
import { RESPONSABLES, type CultivoUnidad, type Lote, type Sublote, type UnidadProductiva } from '../data/territorio'

export type DetailTab = 'lotes' | 'cultivos' | 'mapa' | 'rotacion'
type Screen = 'detail' | 'unit-edit' | 'lot-form' | 'sublot-form' | 'crop-form'

const TABS: [DetailTab, string][] = [
  ['lotes', 'Lotes y sublotes'],
  ['cultivos', 'Cultivos'],
  ['mapa', 'Mapa'],
  ['rotacion', 'Rotación de cultivos'],
]

interface DetalleUnidadProps {
  unit: UnidadProductiva
  lotes: Lote[]
  sublotes: Sublote[]
  cultivos: CultivoUnidad[]
  canCreate: boolean
  canEdit: boolean
  /** Solo el administrador elimina unidades, lotes, sublotes y cultivos. */
  canDelete: boolean
  /** Elimina en el servidor; si falla lanza el motivo para mostrarlo en el aviso de confirmación. */
  onDelete: (kind: TerritorioKind, id: string) => Promise<void>
  onUnitChange: (unit: UnidadProductiva) => void
  onLotsChange: (lots: Lote[]) => void
  onSublotsChange: (sublots: Sublote[]) => void
  onCropsChange: (crops: CultivoUnidad[], motivo?: string) => void
  /** Finalizar un cultivo abre el registro de cosecha. */
  onFinishCrop: (crop: CultivoUnidad, lotName: string, sublotName: string) => void
  initialNotice?: string
  /** Se llama al guardar un cultivo creado desde «Sublote guardado»: abre Actividades con la opción de trabajar con ese cultivo. */
  onWorkOnCrop?: (crop: CultivoUnidad) => void
}

export default function DetalleUnidad({
  unit, lotes, sublotes, cultivos, canCreate, canEdit, canDelete, onDelete,
  onUnitChange, onLotsChange, onSublotsChange, onCropsChange, onFinishCrop, initialNotice = '', onWorkOnCrop,
}: DetalleUnidadProps) {
  const [screen, setScreen] = useState<Screen>('detail')
  const [tab, setTab] = useUrlTab(TABS.map(([id, label]) => ({ id, label })), 'lotes')
  useBreadcrumbLabel(unit.nombre)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ 'lot-1': true, 'lot-2': true, 'lot-3': true })
  const [editingLot, setEditingLot] = useState<Lote | undefined>()
  const [editingCrop, setEditingCrop] = useState<CultivoUnidad | undefined>()
  const [parentLotId, setParentLotId] = useState('')
  const [toast, setToast] = useState(initialNotice)
  // Sublote recién guardado por el que se ofrece registrar un cultivo, y lote/sublote que el formulario trae preseleccionados.
  const [cropPrompt, setCropPrompt] = useState<Sublote | null>(null)
  const [cropPreset, setCropPreset] = useState<{ loteId: string; subloteId: string } | null>(null)
  const [deleting, setDeleting] = useState<{ kind: TerritorioKind; id: string; nombre: string } | null>(null)
  const DELETE_TEXT: Record<TerritorioKind, { title: string; done: string; warning?: string }> = {
    unidad: { title: 'Eliminar unidad productiva', done: 'Unidad eliminada', warning: 'Solo se puede eliminar si no tiene lotes. También se borran sus metas de producción.' },
    lote: { title: 'Eliminar lote', done: 'Lote eliminado', warning: 'Solo se puede eliminar si no tiene sublotes, cultivos ni sensores.' },
    sublote: { title: 'Eliminar sublote', done: 'Sublote eliminado', warning: 'Solo se puede eliminar si no tiene cultivos ni sensores.' },
    cultivo: { title: 'Eliminar cultivo', done: 'Cultivo eliminado', warning: 'Solo se puede eliminar si no tiene actividades, cosechas, ventas ni registros fitosanitarios.' },
  }
  const confirmDelete = async () => {
    if (!deleting) return
    await onDelete(deleting.kind, deleting.id)
    setToast(DELETE_TEXT[deleting.kind].done)
    setDeleting(null)
  }

  const screenLabel =
    screen === 'lot-form' ? (editingLot ? 'Editar lote' : 'Registrar lote')
      : screen === 'sublot-form' ? 'Registrar sublote'
        : screen === 'crop-form' ? (editingCrop ? 'Editar cultivo' : 'Agregar cultivo')
          : screen === 'unit-edit' ? 'Editar unidad' : null
  useBreadcrumbExtra(screenLabel ? [{ label: screenLabel }] : [], () => setScreen('detail'))

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(t)
  }, [toast])

  const unitLots = lotes.filter(l => l.unidadId === unit.id)
  const unitSublots = sublotes.filter(s => unitLots.some(l => l.id === s.loteId))
  const unitCrops = cultivos.filter(c => c.unidadId === unit.id)

  const saveLot = (lot: Lote) => {
    onLotsChange(lotes.some(l => l.id === lot.id) ? lotes.map(l => (l.id === lot.id ? lot : l)) : [...lotes, lot])
    setScreen('detail'); setTab('lotes'); setToast('Lote guardado')
  }
  const saveSublot = (sublot: Sublote) => {
    onSublotsChange([...sublotes, sublot])
    setExpanded(e => ({ ...e, [sublot.loteId]: true }))
    setScreen('detail'); setTab('lotes'); setToast('Sublote guardado')
    // Los cultivos solo van en sublotes activos.
    if (sublot.estado === 'activo') setCropPrompt(sublot)
  }
  const startCropFromPrompt = () => {
    if (!cropPrompt) return
    setCropPreset({ loteId: cropPrompt.loteId, subloteId: cropPrompt.id })
    setCropPrompt(null)
    setScreen('crop-form')
  }
  const closeCropForm = () => { setCropPreset(null); setEditingCrop(undefined); setScreen('detail') }
  const saveCrop = (crop: CultivoUnidad, motivo?: string) => {
    if (editingCrop) {
      onCropsChange(cultivos.map(c => (c.id === crop.id ? crop : c)), motivo)
      setEditingCrop(undefined)
      setScreen('detail'); setTab('cultivos'); setToast('Cultivo actualizado')
      return
    }
    const fromSublotPrompt = Boolean(cropPreset)
    onCropsChange([crop, ...cultivos])
    setCropPreset(null)
    if (fromSublotPrompt && onWorkOnCrop) {
      onWorkOnCrop(crop)
      return
    }
    setScreen('detail'); setTab('cultivos'); setToast('Cultivo guardado')
  }
  const reopenCrop = (crop: CultivoUnidad) => {
    onCropsChange(cultivos.map(c => (c.id === crop.id ? { ...c, estado: 'activo', fechaFinalizacion: undefined } : c)), 'Cultivo reabierto')
    setToast('Cultivo reabierto: ya puedes trabajar con él')
  }
  const finishCrop = (crop: CultivoUnidad) => {
    const lot = unitLots.find(l => l.id === crop.loteId)
    const sublot = unitSublots.find(s => s.id === crop.subloteId)
    onFinishCrop(crop, lot?.nombre ?? 'Sin lote', sublot?.nombre ?? 'Sin sublote')
  }

  if (screen === 'lot-form') return <LotForm unit={unit} initial={editingLot} onCancel={() => setScreen('detail')} onSave={saveLot} />
  if (screen === 'sublot-form') return <SublotForm unit={unit} lots={unitLots} initialLotId={parentLotId} onCancel={() => setScreen('detail')} onSave={saveSublot} />
  if (screen === 'crop-form') {
    return <CropForm unit={unit} lots={unitLots} sublots={unitSublots} initial={editingCrop} initialLotId={cropPreset?.loteId} initialSubloteId={cropPreset?.subloteId} lockLocation={Boolean(cropPreset)} onCancel={closeCropForm} onSave={saveCrop} />
  }
  if (screen === 'unit-edit') {
    return (
      <UnidadForm
        initial={{ nombre: unit.nombre, responsableId: unit.responsableId ?? '', descripcion: unit.descripcion, estado: unit.estado === 'inactiva' ? 'inactiva' : 'activa' }}
        onCancel={() => setScreen('detail')}
        onSubmit={values => {
          const owner = RESPONSABLES.find(u => u.id === values.responsableId)
          if (!owner) return
          onUnitChange({ ...unit, nombre: values.nombre.trim(), descripcion: values.descripcion.trim(), estado: values.estado, responsableId: owner.id, responsable: `${owner.nombre} ${owner.apellido}` })
          setScreen('detail'); setToast('Unidad actualizada')
        }}
      />
    )
  }

  const areaTotal = unitLots.length > 0 ? unitLots.reduce((sum, l) => sum + l.areaHa, 0) : unit.areaHa
  const activeCrops = unitCrops.length > 0 ? unitCrops.filter(c => c.estado === 'activo' || c.estado === 'en_desarrollo').length : unit.cultivosActivos
  const status = unit.estado === 'inactiva' ? { label: 'Inactiva', className: 'bg-slate-100 text-slate-500' } : { label: 'Activa', className: 'bg-[#dcfce7] text-[#15803d]' }

  return (
    <div>
      <Toast message={toast} />
      {deleting && (
        <ConfirmDeleteModal
          title={DELETE_TEXT[deleting.kind].title}
          name={deleting.nombre}
          warning={DELETE_TEXT[deleting.kind].warning}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}
      {cropPrompt && (
        <Modal title="Sublote guardado" width={420} onClose={() => setCropPrompt(null)}>
          <p className="m-0 mb-5 text-[13px] leading-[1.55] text-slate-500">¿Quieres registrar un cultivo en este sublote?</p>
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setCropPrompt(null)} className={secondaryButtonClass}>Ahora no</button>
            {canCreate && <button type="button" onClick={startCropFromPrompt} className={primaryButtonClass}>Crear cultivo</button>}
          </div>
        </Modal>
      )}

      <section className={`${cardClass} mb-[18px] p-[22px]`}>
        <div className="flex flex-wrap items-start justify-between gap-[18px]">
          <div className="max-w-[720px]">
            <div className="mb-[7px] flex items-center gap-2.5">
              <h1 className="m-0 font-display text-[25px] font-extrabold tracking-[-0.02em] text-brand-900">{unit.nombre}</h1>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status.className}`}>{status.label}</span>
            </div>
            <p className="mb-[9px] mt-0 text-[13px] leading-[1.55] text-slate-500">{unit.descripcion}</p>
            <div className="flex items-center gap-[5px] text-xs text-slate-600">
              <UserRound size={13} /> Responsable: {unit.responsable || 'Sin asignar'}
            </div>
          </div>
          <div className="flex gap-2">
            {canEdit && (
              <button onClick={() => setScreen('unit-edit')} className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600">
                <Edit2 size={13} /> Editar unidad
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => onUnitChange({ ...unit, estado: unit.estado === 'inactiva' ? 'activa' : 'inactiva' })}
                className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-red-200 bg-white px-3.5 text-xs font-semibold text-red-600"
              >
                {unit.estado === 'inactiva' ? 'Activar' : 'Desactivar'}
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => setDeleting({ kind: 'unidad', id: unit.id, nombre: unit.nombre })}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-600"
              >
                <Trash2 size={13} /> Eliminar unidad
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mb-[18px] grid grid-cols-4 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <Kpi label="Lotes" value={unitLots.length > 0 ? unitLots.length : unit.lotesCount} />
        <Kpi label="Sublotes" value={unitSublots.length > 0 ? unitSublots.length : unit.sublotesCount} />
        <Kpi label="Cultivos activos" value={activeCrops} />
        <Kpi label="Área total (ha)" value={areaTotal.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} />
      </div>

      <section className={`${cardClass} overflow-hidden`}>
        <div className="flex overflow-x-auto border-b border-slate-200 px-4">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`whitespace-nowrap border-0 border-b-2 bg-transparent px-4 py-3.5 text-xs ${tab === id ? 'border-brand-600 font-bold text-brand-700' : 'border-transparent font-medium text-slate-500'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="p-[22px]">
          {tab === 'lotes' && (
            <LotsTab
              lots={unitLots} sublots={unitSublots} expanded={expanded} canCreate={canCreate} canEdit={canEdit}
              canDelete={canDelete} onDelete={(kind, id, nombre) => setDeleting({ kind, id, nombre })}
              onToggle={id => setExpanded(e => ({ ...e, [id]: !e[id] }))}
              onAdd={() => { setEditingLot(undefined); setScreen('lot-form') }}
              onEdit={lot => { setEditingLot(lot); setScreen('lot-form') }}
              onAddSublot={id => { setParentLotId(id); setScreen('sublot-form') }}
              onMap={() => setTab('mapa')}
            />
          )}
          {tab === 'cultivos' && <CropsTab crops={unitCrops} lots={unitLots} sublots={unitSublots} canCreate={canCreate} canEdit={canEdit} canDelete={canDelete} onDelete={crop => setDeleting({ kind: 'cultivo', id: crop.id, nombre: crop.nombre })} onAdd={() => { setEditingCrop(undefined); setScreen('crop-form') }} onEdit={crop => { setEditingCrop(crop); setScreen('crop-form') }} onReopen={reopenCrop} onFinish={finishCrop} onWork={onWorkOnCrop} />}
          {tab === 'mapa' && <MapTab lots={unitLots} sublots={unitSublots} />}
          {tab === 'rotacion' && <RotationTab crops={unitCrops} lots={unitLots} />}
        </div>
      </section>
    </div>
  )
}
