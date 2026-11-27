import { UserRound } from 'lucide-react'
import { ESTADO_UNIDAD, type UnidadProductiva } from '../../data/territorio'

function CardStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mb-[3px] text-[10px] font-bold uppercase text-slate-400">{label}</div>
      <div className="text-[11px] font-semibold leading-[1.35] text-slate-700">{value}</div>
    </div>
  )
}

interface UnidadCardProps {
  unit: UnidadProductiva
  onOpen: () => void
}

export default function UnidadCard({ unit, onOpen }: UnidadCardProps) {
  const status = ESTADO_UNIDAD[unit.estado] ?? ESTADO_UNIDAD.inactiva
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
      <div className="mb-2.5 flex items-start justify-between gap-3">
        <div>
          <h2 className="m-0 font-display text-lg font-bold text-brand-900">{unit.nombre}</h2>
          <div className="mt-1.5 flex items-center gap-[5px] text-[11px] text-slate-500">
            <UserRound size={12} /> Responsable: {unit.responsable || 'Sin asignar'}
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${status.className}`}>{status.label}</span>
      </div>

      <p className="mb-4 mt-0 min-h-[42px] text-xs leading-[1.55] text-slate-500">{unit.descripcion}</p>

      <div className="grid grid-cols-3 gap-2 border-y border-slate-100 py-[13px]">
        <CardStat label="Lotes" value={`${unit.lotesCount} lotes · ${unit.sublotesCount} sublotes`} />
        <CardStat label="Cultivos" value={`${unit.cultivosActivos} cultivos activos`} />
        <CardStat label="Área" value={`${unit.areaHa.toLocaleString('es-CO', { minimumFractionDigits: 2 })} ha`} />
      </div>

      <button onClick={onOpen} className="mt-[15px] border-0 bg-transparent p-0 text-xs font-bold text-brand-700">
        Ver lotes y cultivos →
      </button>
    </article>
  )
}
