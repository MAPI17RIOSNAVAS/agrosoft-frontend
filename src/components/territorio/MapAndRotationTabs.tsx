import { ESTADOS_CULTIVO, formatDate, type CultivoUnidad, type Lote, type Sublote } from '../../data/territorio'
import PolygonMap from './PolygonMap'
import { StatusPill, sectionSubtitleClass, sectionTitleClass, tdClass, thClass } from './parts'

export function MapTab({ lots, sublots }: { lots: Lote[]; sublots: Sublote[] }) {
  return (
    <div>
      <h2 className={sectionTitleClass}>Mapa</h2>
      <p className={`${sectionSubtitleClass} mb-4`}>Lotes, sublotes y sensores.</p>
      <PolygonMap points={[]} lots={lots} sublots={sublots} />
    </div>
  )
}

export function RotationTab({ crops, lots }: { crops: CultivoUnidad[]; lots: Lote[] }) {
  const sorted = [...crops].sort((a, b) => b.fechaSiembra.localeCompare(a.fechaSiembra))
  return (
    <div>
      <h2 className={sectionTitleClass}>Rotación de cultivos</h2>
      <p className={`${sectionSubtitleClass} mb-4`}>Historial de lo sembrado en cada lote, del más reciente al más antiguo.</p>
      <div className="overflow-x-auto rounded-[10px] border border-slate-200">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50">
              {['Lote', 'Cultivo', 'Siembra', 'Finalización', 'Estado'].map(h => <th key={h} className={thClass}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {sorted.map(crop => (
              <tr key={crop.id} className="border-t border-slate-200">
                <td className={tdClass}>{lots.find(l => l.id === crop.loteId)?.nombre ?? '—'}</td>
                <td className={`${tdClass} font-bold`}>{crop.nombre}</td>
                <td className={tdClass}>{formatDate(crop.fechaSiembra)}</td>
                <td className={tdClass}>{crop.fechaFinalizacion ? formatDate(crop.fechaFinalizacion) : 'Sin definir'}</td>
                <td className={tdClass}>
                  <StatusPill active={crop.estado !== 'finalizado' && crop.estado !== 'cancelado'} label={ESTADOS_CULTIVO.find(s => s.value === crop.estado)?.label} />
                </td>
              </tr>
            ))}
            {sorted.length === 0 && <tr><td colSpan={5} className="px-3 py-10 text-center text-xs text-slate-400">Sin cultivos registrados.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
