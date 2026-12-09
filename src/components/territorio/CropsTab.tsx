import { useState } from 'react'
import { Image, Plus } from 'lucide-react'
import { ESTADOS_CULTIVO, RESPONSABLES, formatDate, type CultivoUnidad, type Lote, type Sublote } from '../../data/territorio'
import { currency } from '../../data/actividades'
import { Info, cardClass, iconButtonClass, sectionSubtitleClass, sectionTitleClass, smallOutlineClass } from './parts'

interface CropsTabProps {
  crops: CultivoUnidad[]
  lots: Lote[]
  sublots: Sublote[]
  canCreate: boolean
  canEdit: boolean
  /** Solo el administrador elimina. */
  canDelete?: boolean
  onDelete?: (crop: CultivoUnidad) => void
  onAdd: () => void
  /** Abre el formulario para editar los datos del cultivo. */
  onEdit?: (crop: CultivoUnidad) => void
  /** Vuelve a dejar activo un cultivo finalizado, para seguir trabajando con él. */
  onReopen?: (crop: CultivoUnidad) => void
  onFinish: (crop: CultivoUnidad) => void
  /** Activa el cultivo y abre Actividades con el menú del cultivo. */
  onWork?: (crop: CultivoUnidad) => void
}

/** Solo se trabaja sobre cultivos vigentes. */
const canWorkOn = (crop: CultivoUnidad) => crop.estado === 'activo' || crop.estado === 'en_desarrollo'

export default function CropsTab({ crops, lots, sublots, canCreate, canEdit, canDelete = false, onDelete, onAdd, onEdit, onReopen, onFinish, onWork }: CropsTabProps) {
  const [selected, setSelected] = useState<CultivoUnidad | null>(null)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={sectionTitleClass}>Cultivos</h2>
          <p className={sectionSubtitleClass}>Cultivos registrados en lotes y sublotes de esta unidad.</p>
        </div>
        {canCreate && (
          <button onClick={onAdd} className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border-0 bg-brand-600 px-[15px] text-xs font-bold text-white">
            <Plus size={13} /> Agregar cultivo
          </button>
        )}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[15px]">
        {crops.map(crop => {
          const lot = lots.find(l => l.id === crop.loteId)
          const sublot = sublots.find(s => s.id === crop.subloteId)
          const owner = RESPONSABLES.find(u => u.id === crop.encargadoId)
          const status = ESTADOS_CULTIVO.find(s => s.value === crop.estado) ?? ESTADOS_CULTIVO[0]
          return (
            <article key={crop.id} className={`${cardClass} overflow-hidden`}>
              <div className="flex h-[118px] items-center justify-center bg-brand-50 text-[#86efac]">
                {crop.imagen ? <img src={crop.imagen} alt={crop.nombre} className="size-full object-cover" /> : <Image size={34} />}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="m-0 font-display text-base text-slate-800">{crop.nombre}</h3>
                  <span className={`rounded-full px-2 py-[3px] text-[10px] font-bold ${status.className}`}>{status.label}</span>
                </div>
                <span className="mt-1.5 inline-flex rounded-full bg-slate-100 px-2 py-[3px] text-[10px] font-semibold text-slate-600">{crop.tipo}</span>
                <div className="mt-3.5 grid grid-cols-2 gap-[9px]">
                  <Info label="Ubicación" value={`${lot?.nombre ?? '—'}${sublot ? ` · ${sublot.nombre}` : ''}`} />
                  <Info label="Siembra" value={formatDate(crop.fechaSiembra)} />
                  <Info label="Finalización" value={crop.fechaFinalizacion ? formatDate(crop.fechaFinalizacion) : 'Sin definir'} />
                  <Info label="Encargado" value={owner ? `${owner.nombre} ${owner.apellido}` : 'Sin asignar'} />
                  <Info label="Costo total" value={currency(crop.costoTotal)} />
                </div>
                <div className="mt-[15px] flex flex-wrap gap-2">
                  <button onClick={() => setSelected(crop)} className={smallOutlineClass}>Ver detalle</button>
                  {canEdit && onEdit && (
                    <button onClick={() => onEdit(crop)} className={smallOutlineClass}>Editar</button>
                  )}
                  {canEdit && crop.estado !== 'finalizado' && (
                    <button onClick={() => onFinish(crop)} className={`${smallOutlineClass} border-brand-200 text-brand-700`}>Finalizar</button>
                  )}
                  {canEdit && crop.estado === 'finalizado' && onReopen && (
                    <button onClick={() => onReopen(crop)} className={`${smallOutlineClass} border-brand-200 text-brand-700`}>Reabrir</button>
                  )}
                  {canDelete && (
                    <button onClick={() => onDelete?.(crop)} className={`${smallOutlineClass} border-red-200 text-red-600`}>Eliminar</button>
                  )}
                </div>
              </div>
            </article>
          )
        })}
        {canCreate && (
          <button onClick={onAdd} className="flex min-h-[300px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-200 bg-[#fafffb] text-[13px] font-bold text-brand-700">
            <Plus size={22} /> Agregar cultivo
          </button>
        )}
      </div>

      {selected && (
        <div onClick={() => setSelected(null)} className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/45 p-5">
          <div onClick={e => e.stopPropagation()} className={`${cardClass} w-[min(100%,480px)] p-6`}>
            <div className="mb-[18px] flex items-start justify-between gap-3">
              <div>
                <h3 className={`${sectionTitleClass} text-lg`}>{selected.nombre}</h3>
                <p className={sectionSubtitleClass}>{selected.tipo}</p>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Cerrar" className={iconButtonClass}>×</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Info label="Lote" value={lots.find(l => l.id === selected.loteId)?.nombre ?? '—'} />
              <Info label="Sublote" value={sublots.find(s => s.id === selected.subloteId)?.nombre ?? 'Sin sublote'} />
              <Info label="Fecha de siembra" value={formatDate(selected.fechaSiembra)} />
              <Info label="Finalización" value={selected.fechaFinalizacion ? formatDate(selected.fechaFinalizacion) : 'Sin definir'} />
              <Info label="Costo total" value={currency(selected.costoTotal)} />
              <Info label="Estado" value={ESTADOS_CULTIVO.find(s => s.value === selected.estado)?.label ?? selected.estado} />
            </div>
            {selected.descripcion && <p className="mb-0 mt-[18px] border-t border-slate-200 pt-3.5 text-xs leading-[1.55] text-slate-500">{selected.descripcion}</p>}
            {canEdit && onEdit && (
              <div className="mt-[18px] flex justify-end border-t border-slate-200 pt-3.5">
                <button onClick={() => { onEdit(selected); setSelected(null) }} className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600">Editar cultivo</button>
              </div>
            )}
            {canEdit && selected.estado === 'finalizado' && onReopen && (
              <div className="mt-[18px] flex flex-col items-end gap-1.5 border-t border-slate-200 pt-3.5">
                <p className="m-0 text-[11.5px] text-slate-500">Este cultivo está finalizado. Reábrelo para registrar actividades y seguir trabajando con él.</p>
                <button onClick={() => { onReopen(selected); setSelected(null) }} className="inline-flex min-h-[38px] items-center justify-center rounded-lg border-0 bg-brand-600 px-4 text-xs font-bold text-white">Reabrir cultivo</button>
              </div>
            )}
            {onWork && canWorkOn(selected) && (
              <div className="mt-[18px] flex justify-end border-t border-slate-200 pt-3.5">
                <button onClick={() => onWork(selected)} className="inline-flex min-h-[38px] items-center justify-center rounded-lg border-0 bg-brand-600 px-4 text-xs font-bold text-white">Trabajar con este cultivo</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
