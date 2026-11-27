import { useState } from 'react'
import type { FormEvent } from 'react'
import { FormField, compactInputClass, compactTextareaClass } from '../ui'
import type { Lote, UnidadProductiva } from '../../data/territorio'
import { calculatePolygon, type Point } from '../../lib/geo'
import CoordinateEditor from './CoordinateEditor'
import PolygonMap from './PolygonMap'
import { FormActions, FormPageShell, MapLegend, ReadonlyMeasures, cardClass, sectionTitleClass, twoColumnFormClass } from './parts'

interface LotFormProps {
  unit: UnidadProductiva
  initial?: Lote
  onCancel: () => void
  onSave: (lot: Lote) => void
}

const DEFAULT_POINTS: Point[] = [
  { latitud: '2.9300', longitud: '-75.2800' },
  { latitud: '2.9300', longitud: '-75.2791' },
  { latitud: '2.9306', longitud: '-75.2791' },
  { latitud: '2.9306', longitud: '-75.2800' },
]

export default function LotForm({ unit, initial, onCancel, onSave }: LotFormProps) {
  const [name, setName] = useState(initial?.nombre ?? '')
  const [status, setStatus] = useState<Lote['estado']>(initial?.estado ?? 'activo')
  const [description, setDescription] = useState(initial?.descripcion ?? '')
  const [points, setPoints] = useState<Point[]>(
    initial ? initial.poligono.coordinates[0].slice(0, -1).map(([lng, lat]) => ({ latitud: String(lat), longitud: String(lng) })) : DEFAULT_POINTS,
  )
  const measure = calculatePolygon(points)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (points.length < 3 || !measure.valid) return
    onSave({
      id: initial?.id ?? `lot-${Date.now()}`,
      unidadId: unit.id,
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
    <FormPageShell unit={unit} current={initial ? 'Editar lote' : 'Registrar lote'}>
      <form onSubmit={submit}>
        <div className={twoColumnFormClass}>
          <div className={`${cardClass} p-[22px]`}>
            <h2 className={`${sectionTitleClass} mb-3.5`}>Datos del lote</h2>
            <FormField label="Unidad productiva" required className="mb-3.5">
              <input readOnly value={unit.nombre} className={`${compactInputClass} bg-slate-100 text-slate-500`} />
            </FormField>
            <FormField label="Nombre" required className="mb-3.5">
              <input required value={name} onChange={e => setName(e.target.value)} className={compactInputClass} />
            </FormField>
            <FormField label="Estado" required className="mb-3.5">
              <select value={status} onChange={e => setStatus(e.target.value as Lote['estado'])} className={`${compactInputClass} cursor-pointer`}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </FormField>
            <FormField label="Descripción (opcional)">
              <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className={compactTextareaClass} />
            </FormField>
            <CoordinateEditor points={points} onChange={setPoints} />
          </div>

          <div className={`${cardClass} p-[22px]`}>
            <h2 className={`${sectionTitleClass} mb-3.5`}>Polígono en el mapa</h2>
            <PolygonMap points={points} />
            <MapLegend items={[['#16a34a', 'Lote'], ['#14532d', 'Centroide']]} />
            <ReadonlyMeasures areaM2={measure.areaM2} />
            <div className="mt-3.5 rounded-lg bg-brand-50 px-3 py-2.5 text-[10.5px] leading-normal text-brand-800">
              El área y el centroide se calculan automáticamente al cerrar el polígono. El polígono se guarda en formato GeoJSON.
            </div>
          </div>
        </div>
        <FormActions onCancel={onCancel} label="Guardar lote" />
      </form>
    </FormPageShell>
  )
}
