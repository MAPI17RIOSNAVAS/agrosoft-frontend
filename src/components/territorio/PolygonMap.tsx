import { MapPin } from 'lucide-react'
import type { Lote, Sublote } from '../../data/territorio'
import type { Point } from '../../lib/geo'

interface PolygonMapProps {
  points: Point[]
  reference?: Lote
  lots?: Lote[]
  sublots?: Sublote[]
}

/** Representación esquemática del terreno (no es un mapa real). */
export default function PolygonMap({ points, reference, lots = [], sublots = [] }: PolygonMapProps) {
  const hasData = points.some(p => p.latitud && p.longitud) || lots.length > 0 || reference
  return (
    <div
      className="relative min-h-[330px] overflow-hidden rounded-[10px] border border-slate-300"
      style={{ background: 'linear-gradient(135deg,#ecfdf5 0%,#e0f2fe 100%)' }}
    >
      <div
        className="absolute inset-0 opacity-45"
        style={{ backgroundImage: 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg,#cbd5e1 1px,transparent 1px)', backgroundSize: '32px 32px' }}
      />
      {reference && (
        <div className="absolute inset-x-[38px] inset-y-[45px] border-2 border-slate-400 bg-slate-400/10" style={{ borderRadius: '34% 22% 28% 18%' }} />
      )}
      {lots.map((lot, i) => (
        <div
          key={lot.id}
          className="absolute flex h-[35%] w-1/4 items-center justify-center border-2 border-brand-600 bg-green-500/15 text-[11px] font-bold text-brand-900"
          style={{ left: `${10 + i * 27}%`, top: `${18 + (i % 2) * 32}%`, borderRadius: '22% 35% 28% 18%' }}
        >
          {lot.nombre}
        </div>
      ))}
      {sublots.slice(0, 4).map((s, i) => (
        <div
          key={s.id}
          className="absolute rounded-[5px] bg-white px-[7px] py-[3px] text-[9px] text-slate-600 shadow-[0_2px_6px_rgba(0,0,0,0.12)]"
          style={{ left: `${15 + i * 18}%`, bottom: `${14 + (i % 2) * 12}%` }}
        >
          {s.nombre}
        </div>
      ))}
      {points.map((_, i) => (
        <span
          key={i}
          className="absolute flex size-[18px] items-center justify-center rounded-full border-[3px] border-white bg-brand-600 text-[8px] text-white shadow-[0_2px_5px_rgba(0,0,0,0.22)]"
          style={{ left: `${18 + (i % 3) * 27}%`, top: `${22 + Math.floor(i / 3) * 34}%` }}
        >
          {i + 1}
        </span>
      ))}
      {hasData && (
        <div className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand-900" />
      )}
      {lots.slice(0, 3).map((_, i) => (
        <MapPin key={`sensor-${i}`} size={17} className="absolute text-sky-600" style={{ right: `${16 + i * 18}%`, top: `${20 + i * 15}%` }} />
      ))}
    </div>
  )
}
