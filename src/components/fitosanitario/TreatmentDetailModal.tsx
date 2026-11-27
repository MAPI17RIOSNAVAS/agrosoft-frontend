import { X } from 'lucide-react'
import { APPROVAL, TREATMENT_STATUS, money, type TreatmentRecord } from '../../data/fitosanitario'

export default function TreatmentDetailModal({ record, onClose }: { record: TreatmentRecord; onClose: () => void }) {
  const rows: [string, string][] = [
    ['Fecha de aplicación', record.applicationDate],
    ['Tipo', record.type],
    ['Ubicación', `${record.unit} · ${record.lot} · ${record.sublot}`],
    ['Cultivo', record.crop],
    ['Producto y dosis', `${record.product} · ${record.dose}`],
    ['Método', record.method],
    ['Responsable', record.responsible],
    ['Origen', record.origin],
    ['Estado', TREATMENT_STATUS[record.status].label],
    ['Aprobación', APPROVAL[record.approval].label],
    ...(record.approvedBy ? [['Revisado por', record.approvedBy] as [string, string]] : []),
    ['Costo', money(record.cost)],
    ['Observaciones', record.observations || 'Sin observaciones'],
  ]
  return (
    <div className="fixed inset-0 z-[999] flex animate-fade-in items-center justify-center bg-slate-900/45 p-3.5" onClick={onClose}>
      <div role="dialog" aria-modal="true" onClick={e => e.stopPropagation()} className="w-[600px] max-w-[calc(100vw-28px)] rounded-[14px] bg-white p-[26px] shadow-[0_24px_70px_rgba(15,23,42,0.22)]">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="m-0 font-display text-lg font-bold text-deep">{record.name}</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="inline-flex size-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white text-slate-600"><X size={14} /></button>
        </div>
        <div className="grid grid-cols-2 gap-[13px] max-sm:grid-cols-1">
          {rows.map(([label, value]) => (
            <div key={label}>
              <small className="text-[10px] text-slate-400">{label}</small>
              <div className="mt-[3px] text-xs font-semibold text-slate-700">{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
