import { CheckCircle2 } from 'lucide-react'
import { Badge, compactInputClass, primaryButtonClass, secondaryButtonClass } from '../ui'
import { APPROVAL, type ApprovalStatus, type TreatmentRecord } from '../../data/fitosanitario'

interface ApprovalsViewProps {
  /** Ya viene filtrado: sin los tratamientos del administrador y, para el encargado técnico, solo los suyos. */
  records: TreatmentRecord[]
  canApprove: boolean
  onView: (record: TreatmentRecord) => void
  onApproval: (id: string, status: Exclude<ApprovalStatus, 'pendiente'>) => void
  onObservations: (id: string, value: string) => void
}

export default function ApprovalsView({ records, canApprove, onView, onApproval, onObservations }: ApprovalsViewProps) {
  // El administrador decide los pendientes; el encargado técnico ve la respuesta a todas sus solicitudes.
  const shown = canApprove ? records.filter(r => r.approval === 'pendiente') : records

  return (
    <div className="grid gap-3.5">
      {!canApprove && (
        <p className="m-0 text-xs text-slate-500">
          Aquí ves si el administrador aprobó cada tratamiento que registraste. Aplícalo solo cuando esté <strong>aprobado</strong>.
        </p>
      )}

      {shown.map(record => (
        <article key={record.id} className="rounded-xl border border-slate-200 bg-white p-[18px] shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
          <div className="flex flex-wrap justify-between gap-3.5">
            <div>
              <h3 className="m-0 font-display text-[15px] font-bold text-slate-900">{record.name}</h3>
              <p className="mb-0 mt-[5px] text-[11px] text-slate-500">{record.applicationDate} · {record.unit} · {record.lot} · {record.crop}</p>
            </div>
            <Badge {...APPROVAL[record.approval]} />
          </div>

          <div className="my-[15px] grid grid-cols-4 gap-3 max-sm:grid-cols-2">
            {([
              ['Producto y dosis', `${record.product} · ${record.dose}`],
              ['Método', record.method],
              ['Responsable', record.responsible],
              ['Origen', record.origin],
            ] as const).map(([label, value]) => (
              <div key={label}>
                <small className="text-[9px] text-slate-400">{label}</small>
                <div className="mt-[3px] text-[11px] font-semibold text-slate-600">{value}</div>
              </div>
            ))}
          </div>

          {canApprove ? (
            <>
              <label className="mb-[5px] block text-[11px] font-bold text-slate-600">Observaciones del administrador</label>
              <textarea
                value={record.observations}
                onChange={e => onObservations(record.id, e.target.value)}
                placeholder="Escribe observaciones para aprobar o rechazar..."
                className={`${compactInputClass} h-[70px] resize-y py-[9px]`}
              />
            </>
          ) : (
            <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-[11.5px] text-slate-600">
              {record.approval === 'pendiente' && 'Esperando la decisión del administrador. Aún no lo apliques.'}
              {record.approval === 'aprobado' && <>Aprobado{record.approvedBy ? ` por ${record.approvedBy}` : ''}: ya puedes hacer el tratamiento.</>}
              {record.approval === 'rechazado' && <>Rechazado{record.approvedBy ? ` por ${record.approvedBy}` : ''}: no lo apliques. Corrígelo según las observaciones y vuelve a enviarlo.</>}
              {record.observations && <div className="mt-1.5"><b>Observaciones del administrador:</b> {record.observations}</div>}
            </div>
          )}

          <div className="mt-3 flex justify-end gap-2">
            <button onClick={() => onView(record)} className={secondaryButtonClass}>Ver detalle</button>
            {canApprove && (
              <>
                <button onClick={() => onApproval(record.id, 'rechazado')} className="inline-flex min-h-[39px] items-center justify-center rounded-lg border border-red-200 bg-[#fff5f5] px-4 text-xs font-bold text-red-700">Rechazar</button>
                <button onClick={() => onApproval(record.id, 'aprobado')} className={primaryButtonClass}>Aprobar</button>
              </>
            )}
          </div>
        </article>
      ))}

      {shown.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-[42px] text-center text-slate-400 shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
          <CheckCircle2 size={30} className="mx-auto mb-2" />
          {canApprove ? 'No hay tratamientos pendientes de aprobación.' : 'No tienes tratamientos enviados a aprobación.'}
        </div>
      )}
    </div>
  )
}
