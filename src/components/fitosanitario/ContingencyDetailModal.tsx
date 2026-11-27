import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { ESTADO_INCIDENCIA, GRAVEDAD, type Incidencia, type IncidenciaEstado } from '../../data/fitosanitario'
import { loadContingencia } from '../../services/fitosanitario'

interface ContingencyDetailModalProps {
  incidence: Incidencia
  canEdit: boolean
  onClose: () => void
  /** Cambia el estado en el backend; si falla lanza el error. */
  onChangeStatus: (estado: IncidenciaEstado) => Promise<void>
}

export default function ContingencyDetailModal({ incidence, canEdit, onClose, onChangeStatus }: ContingencyDetailModalProps) {
  const [inc, setInc] = useState(incidence)
  const [photos, setPhotos] = useState<string[]>([])
  const [next, setNext] = useState<IncidenciaEstado | ''>('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Las fotografías y el manejo recomendado se traen al abrir el detalle
  useEffect(() => {
    loadContingencia(incidence.id).then(d => { setInc(d.incidence); setPhotos(d.photos) }).catch(() => undefined)
  }, [incidence.id])

  const apply = async () => {
    if (!next) return setError('Elige el nuevo estado.')
    setError('')
    setBusy(true)
    try {
      await onChangeStatus(next)
      setInc(i => ({ ...i, estado: next }))
      setNext('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cambiar el estado.')
    }
    setBusy(false)
  }

  const fields: [string, string][] = [
    ['Unidad', inc.unidad],
    ['Tipo', inc.tipo],
    ['Cultivo', `${inc.cultivo} · ${inc.lote}${inc.sublote !== 'Sin sublote' ? ` · ${inc.sublote}` : ''}`],
    ['Zona', inc.zona],
    ['Registrada por', inc.responsable],
    ['Fecha', inc.fecha],
    ['EPA relacionada', inc.epa ?? 'Sin ficha de EPA'],
    ['Evidencias', `${inc.evidencias} fotografías`],
  ]
  return (
    <div className="fixed inset-0 z-[999] flex animate-fade-in items-center justify-center bg-black/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" onClick={e => e.stopPropagation()} className="max-h-[92vh] w-[560px] max-w-[calc(100vw-28px)] overflow-y-auto rounded-[14px] bg-white p-7 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
        <div className="mb-[18px] flex items-start justify-between">
          <div>
            <div className="mb-1 text-[11px] text-slate-400">CONTINGENCIA #{inc.id}</div>
            <h3 className="m-0 font-display text-lg font-extrabold text-[#1D5500]">{inc.nombre}</h3>
          </div>
          <button onClick={onClose} aria-label="Cerrar" className="flex size-7 items-center justify-center rounded-md border-0 bg-slate-100 text-slate-500"><X size={14} /></button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3.5">
          {fields.map(([label, value]) => (
            <div key={label}>
              <div className="mb-0.5 text-[11px] text-slate-400">{label}</div>
              <div className="text-[13px] font-semibold text-slate-700">{value}</div>
            </div>
          ))}
        </div>

        <div className="mb-4 flex gap-2.5 text-xs font-bold text-black">
          <span>Gravedad: {GRAVEDAD[inc.gravedad].label}</span>
          <span>{ESTADO_INCIDENCIA[inc.estado].label}</span>
        </div>

        <div className="mb-4 rounded-lg bg-slate-50 p-3 text-[13px] leading-relaxed text-slate-600">{inc.descripcion}</div>

        {inc.manejo && (
          <div className="mb-4 rounded-lg border border-brand-200 bg-brand-50 p-3">
            <div className="mb-1 text-[11px] font-bold text-brand-700">MANEJO RECOMENDADO · Wiki EPA</div>
            <div className="whitespace-pre-line text-[12.5px] leading-relaxed text-slate-600">{inc.manejo}</div>
          </div>
        )}

        {photos.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {photos.map((src, i) => <img key={i} src={src} alt={`Evidencia ${i + 1}`} className="h-[90px] rounded-lg border border-slate-200 object-cover" />)}
          </div>
        )}

        {error && <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</div>}

        {canEdit && (
          <div className="flex gap-2.5">
            <button onClick={onClose} className="flex-1 rounded-lg border border-[#E5E6E6] bg-white py-2.5 text-[13px] font-medium text-slate-600">Cerrar</button>
            <select value={next} onChange={e => setNext(e.target.value as IncidenciaEstado | '')} className="h-[38px] flex-1 rounded-lg border border-[#E5E6E6] bg-[#FAFAFA] px-2.5 text-[13px]">
              <option value="">Cambiar estado...</option>
              {(Object.keys(ESTADO_INCIDENCIA) as IncidenciaEstado[]).filter(s => s !== inc.estado).map(s => <option key={s} value={s}>{ESTADO_INCIDENCIA[s].label}</option>)}
            </select>
            <button onClick={apply} disabled={busy} className="rounded-lg border-0 bg-deep px-4 text-xs font-bold text-white disabled:opacity-60">{busy ? '...' : 'Aplicar'}</button>
          </div>
        )}
      </div>
    </div>
  )
}
