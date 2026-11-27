import { Fragment } from 'react'
import { ChevronDown, ChevronRight, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import type { Lote, Sublote } from '../../data/territorio'
import { StatusPill, TypePill, iconButtonClass, sectionSubtitleClass, sectionTitleClass, smallOutlineClass, tdClass, thClass } from './parts'

interface LotsTabProps {
  lots: Lote[]
  sublots: Sublote[]
  expanded: Record<string, boolean>
  canCreate: boolean
  canEdit: boolean
  /** Solo el administrador elimina. */
  canDelete?: boolean
  onDelete?: (kind: 'lote' | 'sublote', id: string, nombre: string) => void
  onToggle: (id: string) => void
  onAdd: () => void
  onEdit: (lot: Lote) => void
  onAddSublot: (lotId: string) => void
  onMap: () => void
}

export default function LotsTab({ lots, sublots, expanded, canCreate, canEdit, canDelete = false, onDelete, onToggle, onAdd, onEdit, onAddSublot, onMap }: LotsTabProps) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={sectionTitleClass}>Lotes y sublotes</h2>
          <p className={sectionSubtitleClass}>Organización jerárquica de la unidad productiva.</p>
        </div>
        {canCreate && (
          <button onClick={onAdd} className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] border-0 bg-deep px-[18px] text-xs font-bold text-white shadow-[0_4px_12px_rgba(21,115,62,0.16)]">
            <Plus size={13} /> Agregar lote
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-[10px] border border-slate-200">
        <table className="w-full min-w-[850px] border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50">
              {['Nombre', 'Tipo', 'Área (m²)', 'Área (ha)', 'Sublotes', 'Estado', 'Acciones'].map(h => <th key={h} className={thClass}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {lots.map(lot => {
              const children = sublots.filter(s => s.loteId === lot.id)
              return (
                <Fragment key={lot.id}>
                  <tr className="border-t border-slate-200">
                    <td className={`${tdClass} font-bold text-slate-800`}>
                      <button onClick={() => onToggle(lot.id)} aria-label={`${expanded[lot.id] ? 'Contraer' : 'Expandir'} ${lot.nombre}`} className={iconButtonClass}>
                        {expanded[lot.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                      <span className="ml-[7px]">{lot.nombre}</span>
                    </td>
                    <td className={tdClass}><TypePill>Lote</TypePill></td>
                    <td className={tdClass}>{lot.areaM2.toLocaleString('es-CO')}</td>
                    <td className={tdClass}>{lot.areaHa.toLocaleString('es-CO')}</td>
                    <td className={tdClass}>{children.length}</td>
                    <td className={tdClass}><StatusPill active={lot.estado === 'activo'} /></td>
                    <td className={tdClass}>
                      <div className="flex gap-[5px]">
                        {canEdit && <button onClick={() => onEdit(lot)} title="Editar" className={iconButtonClass}><Pencil size={13} /></button>}
                        <button onClick={onMap} title="Ver en mapa" className={iconButtonClass}><MapPin size={13} /></button>
                        {canDelete && <button onClick={() => onDelete?.('lote', lot.id, lot.nombre)} title="Eliminar lote" aria-label={`Eliminar ${lot.nombre}`} className={`${iconButtonClass} text-red-600`}><Trash2 size={13} /></button>}
                        {canCreate && (
                          <button onClick={() => onAddSublot(lot.id)} disabled={lot.estado !== 'activo'} className={smallOutlineClass}>
                            <Plus size={11} /> Sublote
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expanded[lot.id] && children.map(sub => (
                    <tr key={sub.id} className="border-t border-slate-100 bg-[#fbfdfb]">
                      <td className={`${tdClass} pl-[50px] font-semibold`}>{sub.nombre}</td>
                      <td className={tdClass}><TypePill>Sublote</TypePill></td>
                      <td className={tdClass}>{sub.areaM2.toLocaleString('es-CO')}</td>
                      <td className={tdClass}>{sub.areaHa.toLocaleString('es-CO')}</td>
                      <td className={tdClass}>—</td>
                      <td className={tdClass}><StatusPill active={sub.estado === 'activo'} /></td>
                      <td className={tdClass}>
                        <div className="flex gap-[5px]">
                          <button onClick={onMap} title="Ver en mapa" className={iconButtonClass}><MapPin size={13} /></button>
                          {canDelete && <button onClick={() => onDelete?.('sublote', sub.id, sub.nombre)} title="Eliminar sublote" aria-label={`Eliminar ${sub.nombre}`} className={`${iconButtonClass} text-red-600`}><Trash2 size={13} /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </Fragment>
              )
            })}
            {lots.length === 0 && (
              <tr><td colSpan={7} className="px-3 py-10 text-center text-xs text-slate-400">Esta unidad aún no tiene lotes registrados.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
