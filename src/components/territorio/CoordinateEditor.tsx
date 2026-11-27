import { Plus, Trash2 } from 'lucide-react'
import type { Point } from '../../lib/geo'
import { compactInputClass } from '../ui'
import { iconButtonClass, smallOutlineClass } from './parts'

interface CoordinateEditorProps {
  points: Point[]
  onChange: (points: Point[]) => void
}

export default function CoordinateEditor({ points, onChange }: CoordinateEditorProps) {
  const update = (index: number, field: keyof Point, value: string) =>
    onChange(points.map((p, i) => (i === index ? { ...p, [field]: value } : p)))

  return (
    <div className="mt-[18px] border-t border-slate-200 pt-[18px]">
      <label className="mb-[5px] block text-xs font-semibold text-slate-600">
        Coordenadas del polígono * <span className="font-normal text-slate-400">(WGS 84, grados decimales)</span>
      </label>
      <div className="flex flex-col gap-2">
        {points.map((point, index) => (
          <div key={index} className="grid grid-cols-[34px_1fr_1fr_30px] items-center gap-[7px]">
            <span className="text-[11px] font-bold text-slate-500">P{index + 1}</span>
            <input required type="number" step="any" value={point.latitud} onChange={e => update(index, 'latitud', e.target.value)} placeholder="Latitud *" aria-label={`Latitud P${index + 1}`} className={compactInputClass} />
            <input required type="number" step="any" value={point.longitud} onChange={e => update(index, 'longitud', e.target.value)} placeholder="Longitud *" aria-label={`Longitud P${index + 1}`} className={compactInputClass} />
            <button
              type="button"
              disabled={points.length <= 3}
              onClick={() => onChange(points.filter((_, i) => i !== index))}
              aria-label={`Eliminar punto P${index + 1}`}
              className={`${iconButtonClass} text-red-600 disabled:opacity-35`}
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...points, { latitud: '', longitud: '' }])} className={`${smallOutlineClass} mt-2.5 border-brand-200 text-brand-700`}>
        <Plus size={12} /> Agregar punto
      </button>
    </div>
  )
}
