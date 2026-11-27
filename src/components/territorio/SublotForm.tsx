import { useState } from 'react'
import type { FormEvent } from 'react'
import { AlertTriangle } from 'lucide-react'
import { FormField, compactInputClass, compactTextareaClass } from '../ui'
import type { Lote, Sublote, UnidadProductiva } from '../../data/territorio'
import { calculatePolygon, findOutsidePoint, type Point } from '../../lib/geo'
import CoordinateEditor from './CoordinateEditor'
import PolygonMap from './PolygonMap'
import { FormActions, FormPageShell, MapLegend, ReadonlyMeasures, cardClass, sectionTitleClass, twoColumnFormClass } from './parts'

interface SublotFormProps {
  unit: UnidadProductiva
  lots: Lote[]
  initialLotId: string
  onCancel: () => void
  onSave: (sublot: Sublote) => void
}

export default function SublotForm({ unit, lots, initialLotId, onCancel, onSave }: SublotFormProps) {
  const activeLots = lots.filter(l => l.estado === 'activo')
  const [lotId, setLotId] = useState(initialLotId || activeLots[0]?.id || '')
  const parent = activeLots.find(l => l.id === lotId)

  // Punto de partida: el contorno del lote reducido hacia su centroide.
  const parentCoords = parent?.poligono.coordinates[0] ?? []
  const defaultPoints: Point[] = parentCoords.slice(0, 4).map(([lng, lat]) => ({
    latitud: String(lat * 0.82 + (parent?.centroide[1] ?? lat) * 0.18),
    longitud: String(lng * 0.82 + (parent?.centroide[0] ?? lng) * 0.18),
  }))

  const [name, setName] = useState('')
  const [status, setStatus] = useState<Sublote['estado']>('activo')
  const [description, setDescription] = useState('')
  const [points, setPoints] = useState<Point[]>(
    defaultPoints.length >= 3 ? defaultPoints : Array.from({ length: 4 }, () => ({ latitud: '', longitud: '' })),
  )
  const measure = calculatePolygon(points)
  const outsideIndex = parent ? findOutsidePoint(points, parent) : -1

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!parent || outsideIndex >= 0 || !measure.valid) return
    onSave({
      id: `sub-${Date.now()}`,
      loteId: parent.id,
      nombre: name.trim(),
      estado: status,
      descripcion: description.trim(),
      poligono: { type: 'Polygon', coordinates: [[...measure.coords, measure.coords[0]]] },
      areaM2: measure.areaM2,
      areaHa: measure.areaM2 / 10000,
      centroide: measure.centroid,
    })
  }

  return (
    <FormPageShell unit={unit} current="Registrar sublote">
      <form onSubmit={submit}>
        <div className={twoColumnFormClass}>
          <div className={`${cardClass} p-[22px]`}>
            <h2 className={`${sectionTitleClass} mb-3.5`}>Datos del sublote</h2>
            <FormField label="Lote" required className="mb-3.5">
              <select required value={lotId} onChange={e => setLotId(e.target.value)} className={`${compactInputClass} cursor-pointer`}>
                {activeLots.map(l => <option key={l.id} value={l.id}>{l.nombre}</option>)}
              </select>
            </FormField>
            <FormField label="Nombre" required className="mb-3.5">
              <input required value={name} onChange={e => setName(e.target.value)} className={compactInputClass} />
            </FormField>
            <FormField label="Estado" required className="mb-3.5">
              <select value={status} onChange={e => setStatus(e.target.value as Sublote['estado'])} className={`${compactInputClass} cursor-pointer`}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </FormField>
            <FormField label="Descripción (opcional)">
              <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className={compactTextareaClass} />
            </FormField>
            <CoordinateEditor points={points} onChange={setPoints} />
            {outsideIndex >= 0 && (
              <div role="alert" className="mt-3 flex items-start gap-[7px] rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-[1.45] text-red-700">
                <AlertTriangle size={15} className="shrink-0" />
                El punto P{outsideIndex + 1} queda fuera del {parent?.nombre}. Ajusta su latitud o longitud para que el sublote quede dentro del lote.
              </div>
            )}
          </div>

          <div className={`${cardClass} p-[22px]`}>
            <h2 className={`${sectionTitleClass} mb-3.5`}>Ubicación dentro del lote</h2>
            <PolygonMap points={points} reference={parent} />
            <MapLegend items={[['#94a3b8', 'Lote (referencia)'], ['#16a34a', 'Sublote nuevo']]} />
            <ReadonlyMeasures areaM2={measure.areaM2} />
          </div>
        </div>
        <FormActions onCancel={onCancel} label="Guardar sublote" />
      </form>
    </FormPageShell>
  )
}
