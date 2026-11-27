import { FileText, Pencil, Trash2 } from 'lucide-react'
import { availableKgForHarvest, type Cosecha, type Venta } from '../../data/produccion'

interface HarvestTableProps {
  harvests: Cosecha[]
  sales: Venta[]
  canEdit: boolean
  canDelete: boolean
  onNotes: (harvest: Cosecha) => void
  onEdit: (harvest: Cosecha) => void
  onDelete: (id: string) => void
}

const HEADERS = ['Cultivo / Producto', 'Unidad Productiva', 'Cantidad', 'Disponible', 'Fecha de recolección', 'Responsable', '']
const ACTION = 'flex size-[30px] shrink-0 items-center justify-center rounded-md border'

export default function HarvestTable({ harvests, sales, canEdit, canDelete, onNotes, onEdit, onDelete }: HarvestTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <table className="w-full min-w-[900px] border-collapse text-[13px]">
        <thead>
          <tr className="border-b-2 border-slate-200 bg-slate-50">
            {HEADERS.map((h, i) => <th key={i} className="whitespace-nowrap px-3.5 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.04em] text-slate-400">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {harvests.map(c => {
            return (
              <tr key={c.id} className="border-b border-slate-200 bg-white hover:bg-slate-50">
                <td className="px-3.5 py-3 font-semibold text-slate-800">{c.cultivo}</td>
                <td className="px-3.5 py-3 text-xs text-slate-600">{c.unidad}</td>
                <td className="px-3.5 py-3 font-display font-bold text-brand-700">{c.cantidad.toLocaleString()} {c.unidadMedida}</td>
                <td className="px-3.5 py-3 text-xs font-extrabold text-brand-700">{availableKgForHarvest(c, sales).toLocaleString('es-CO')} kg</td>
                <td className="px-3.5 py-3 text-xs text-slate-400">{c.fecha}</td>
                <td className="px-3.5 py-3 text-slate-600">{c.responsable}</td>
                <td className="w-[110px] whitespace-nowrap px-3 py-2">
                  <div className="flex justify-center gap-1">
                    <button onClick={() => onNotes(c)} title="Ver observaciones" aria-label="Ver observaciones" className={`${ACTION} border-brand-200 bg-brand-50 text-brand-700`}><FileText size={13} /></button>
                    {canEdit && <button onClick={() => onEdit(c)} title="Editar" aria-label="Editar" className={`${ACTION} border-slate-200 bg-slate-50 text-slate-600`}><Pencil size={13} /></button>}
                    {canDelete && <button onClick={() => onDelete(c.id)} title="Eliminar" aria-label="Eliminar" className={`${ACTION} border-red-200 bg-[#fff5f5] text-red-600`}><Trash2 size={13} /></button>}
                  </div>
                </td>
              </tr>
            )
          })}
          {harvests.length === 0 && (
            <tr><td colSpan={7} className="p-10 text-center text-[13px] text-slate-400">No se encontraron cosechas</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
