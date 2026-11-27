import { BookOpen, Camera, Pencil, Trash2 } from 'lucide-react'
import { MONTHS, epaMeta, wikipediaUrl, type Epa } from '../../data/wiki'

interface EpaTableProps {
  epas: Epa[]
  canEdit: boolean
  canDelete: boolean
  onOpen: (epa: Epa) => void
  onEdit: (epa: Epa) => void
  onDelete: (id: string) => void
}

const ACTION = 'inline-flex min-h-[30px] items-center justify-center gap-[5px] rounded-[7px] border border-slate-200 bg-white px-[9px] text-[10.5px] font-semibold text-slate-600'

export default function EpaTable({ epas, canEdit, canDelete, onOpen, onEdit, onDelete }: EpaTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {['EPA', 'Meses probables', 'Registrada por', 'Fecha', 'Acciones'].map(h => (
                <th key={h} className={`whitespace-nowrap px-3.5 py-[11px] text-[10px] font-bold uppercase tracking-[0.05em] text-slate-500 ${h === 'Acciones' ? 'text-right' : 'text-left'}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {epas.map(e => {
              const meta = epaMeta(e.tipoEpa)
              return (
                <tr key={e.id} className="border-b border-slate-100 bg-white hover:bg-[#fafafa]">
                  <td className="min-w-[300px] px-3.5 py-3">
                    <button onClick={() => onOpen(e)} className="flex items-center gap-2.5 border-0 bg-transparent p-0 text-left">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg" style={{ background: meta.bg, color: meta.color }}><meta.Icon size={16} /></span>
                      <span>
                        <span className="block text-xs font-bold text-slate-800">{e.nombre}</span>
                        <span className="mt-0.5 block text-[10px] text-slate-400">
                          {e.tipoEpa}{e.tiposCultivo.length > 0 ? ` · ${e.tiposCultivo.map(t => t.nombre).join(', ')}` : ''}
                          {e.totalFotos > 0 && <span className="ml-2 inline-flex items-center gap-0.5"><Camera size={10} /> {e.totalFotos}</span>}
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3.5 py-3 text-slate-600">
                    {e.meses.length > 0 ? e.meses.map(m => MONTHS[m - 1]).join(', ') : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-slate-600">{e.creadoPor}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-slate-500">{e.fecha}</td>
                  <td className="px-3.5 py-3">
                    <div className="flex justify-end gap-1.5 whitespace-nowrap">
                      <button onClick={() => window.open(wikipediaUrl(e), '_blank', 'noopener,noreferrer')} className={ACTION}>W Wikipedia</button>
                      {canEdit && <button onClick={() => onEdit(e)} className={ACTION}><Pencil size={12} /> Editar</button>}
                      {canDelete && <button onClick={() => onDelete(e.id)} className={`${ACTION} !border-red-200 !text-red-600`}><Trash2 size={12} /> Eliminar</button>}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {epas.length === 0 && (
        <div className="p-11 text-center text-slate-400">
          <BookOpen size={38} className="mx-auto mb-2.5 text-slate-300" />
          <div className="text-[13px]">No se encontraron fichas de EPA</div>
        </div>
      )}
    </div>
  )
}
