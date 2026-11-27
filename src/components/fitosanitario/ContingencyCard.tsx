import { Pencil, Trash2 } from 'lucide-react'
import { ESTADO_INCIDENCIA, GRAVEDAD, type Incidencia } from '../../data/fitosanitario'

interface ContingencyCardProps {
  incidence: Incidencia
  canEdit: boolean
  canDelete: boolean
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
}

const iconBtn = 'inline-flex size-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white p-0 text-slate-600'

export default function ContingencyCard({ incidence: inc, canEdit, canDelete, onOpen, onEdit, onDelete }: ContingencyCardProps) {
  return (
    <article onClick={onOpen} className="cursor-pointer rounded-xl border border-slate-200 bg-white p-[18px] shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
      <div className="mb-3 min-w-0">
        <div className="mb-1 text-[11px] text-slate-400">{inc.tipo} · {inc.fecha}</div>
        <div className="font-display text-[15px] font-bold text-slate-800">{inc.nombre}</div>
      </div>
      <div className="mb-3.5 min-h-[38px] text-xs leading-[1.55] text-slate-500">
        {inc.descripcion.slice(0, 100)}{inc.descripcion.length > 100 ? '…' : ''}
      </div>
      <div className="mb-3 grid grid-cols-2 gap-2.5 border-y border-slate-100 py-2.5">
        <div>
          <div className="text-[10px] text-slate-400">UNIDAD</div>
          <div className="mt-0.5 text-xs font-semibold text-slate-600">{inc.unidad}</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">ZONA</div>
          <div className="mt-0.5 text-xs font-semibold text-slate-600">{inc.zona}</div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5 text-[10px] font-bold text-black">
          <span>Gravedad {GRAVEDAD[inc.gravedad].label}</span>
          <span>{ESTADO_INCIDENCIA[inc.estado].label}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {canEdit && (
            <button type="button" title="Editar contingencia" aria-label={`Editar ${inc.nombre}`} onClick={e => { e.stopPropagation(); onEdit() }} className={iconBtn}><Pencil size={14} /></button>
          )}
          {canDelete && (
            <button type="button" title="Eliminar contingencia" aria-label={`Eliminar ${inc.nombre}`} onClick={e => { e.stopPropagation(); onDelete() }} className={`${iconBtn} border-red-200 bg-[#fff7f7] text-red-700`}><Trash2 size={14} /></button>
          )}
          <button onClick={e => { e.stopPropagation(); onOpen() }} className="rounded-md border border-[#E5E6E6] bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">Ver detalle</button>
        </div>
      </div>
    </article>
  )
}
