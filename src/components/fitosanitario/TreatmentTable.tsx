import { Eye } from 'lucide-react'
import { Badge } from '../ui'
import FilterableTableHeader from '../actividades/FilterableTableHeader'
import { APPROVAL, TREATMENT_STATUS, money, type TreatmentRecord } from '../../data/fitosanitario'

interface TreatmentTableProps {
  records: TreatmentRecord[]
  methods: string[]
  method: string
  status: string
  approval: string
  onMethod: (value: string) => void
  onStatus: (value: string) => void
  onApproval: (value: string) => void
  onView: (record: TreatmentRecord) => void
}

const TH = 'whitespace-nowrap bg-slate-50 px-[11px] py-2.5 text-left text-[9px] font-bold uppercase tracking-[0.035em] text-slate-500'
const TD = 'min-w-[90px] px-[11px] py-[11px] align-middle text-slate-600'

export default function TreatmentTable({ records, methods, method, status, approval, onMethod, onStatus, onApproval, onView }: TreatmentTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
      <table className="w-full border-collapse text-[11px]">
        <thead>
          <tr>
            <th className={TH}>Fecha de aplicación</th>
            <th className={TH}>Tratamiento</th>
            <th className={TH}>Origen</th>
            <th className={TH}>Ubicación y cultivo</th>
            <th className={TH}>Producto y dosis</th>
            <FilterableTableHeader label="Método" value={method} allLabel="Todos" options={methods.map(m => ({ value: m, label: m }))} onChange={onMethod} />
            <th className={TH}>Responsable</th>
            <FilterableTableHeader label="Estado" value={status} allLabel="Todos" options={Object.entries(TREATMENT_STATUS).map(([value, c]) => ({ value, label: c.label }))} onChange={onStatus} />
            <FilterableTableHeader label="Aprobación" value={approval} allLabel="Todas" options={Object.entries(APPROVAL).map(([value, c]) => ({ value, label: c.label }))} onChange={onApproval} />
            <th className={TH}>Costo</th>
            <th className={TH} aria-label="Acciones" />
          </tr>
        </thead>
        <tbody>
          {records.map(r => (
            <tr key={r.id} className="border-b border-slate-100">
              <td className={TD}>{r.applicationDate}</td>
              <td className={`${TD} font-bold text-slate-900`}>{r.name}</td>
              <td className={TD}>{r.origin}</td>
              <td className={TD}>{r.unit} · {r.lot}<br /><small>{r.crop} · {r.sublot}</small></td>
              <td className={TD}>{r.product}<br /><small>{r.dose}</small></td>
              <td className={TD}>{r.method}</td>
              <td className={TD}>{r.responsible}</td>
              <td className={TD}><Badge {...TREATMENT_STATUS[r.status]} /></td>
              <td className={TD}><Badge {...APPROVAL[r.approval]} /></td>
              <td className={`${TD} font-bold`}>{money(r.cost)}</td>
              <td className={TD}>
                <button onClick={() => onView(r)} title="Ver detalle" aria-label={`Ver detalle de ${r.name}`} className="inline-flex size-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white p-0 text-slate-600">
                  <Eye size={14} />
                </button>
              </td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr><td colSpan={11} className="px-3 py-10 text-center text-xs text-slate-400">No hay tratamientos que coincidan con los filtros.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
