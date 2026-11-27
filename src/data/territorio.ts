export type UnidadEstado = 'activa' | 'inactiva' | 'en_seguimiento' | 'en_riesgo'

export interface UnidadProductiva {
  id: string
  nombre: string
  descripcion: string
  responsable: string
  responsableId: string | null
  estado: UnidadEstado
  lotesCount: number
  sublotesCount: number
  cultivosActivos: number
  areaHa: number
}

export interface GeoJSONPolygon {
  type: 'Polygon'
  coordinates: number[][][]
}

export interface Lote {
  id: string
  unidadId: string
  nombre: string
  estado: 'activo' | 'inactivo'
  descripcion: string
  poligono: GeoJSONPolygon
  areaM2: number
  areaHa: number
  centroide: [number, number]
}

export interface Sublote {
  id: string
  loteId: string
  nombre: string
  estado: 'activo' | 'inactivo'
  descripcion: string
  poligono: GeoJSONPolygon
  areaM2: number
  areaHa: number
  centroide: [number, number]
}

export type CultivoEstado = 'activo' | 'en_desarrollo' | 'finalizado' | 'cancelado'

export interface CultivoUnidad {
  id: string
  unidadId: string
  loteId: string
  subloteId?: string
  nombre: string
  tipo: string
  fechaSiembra: string
  fechaFinalizacion?: string
  estado: CultivoEstado
  encargadoId?: string
  descripcion?: string
  imagen?: string
  costoTotal: number
}

/** Usuarios que pueden ser responsables de una unidad. */
export const RESPONSABLES = [
  { id: '1', nombre: 'Carlos', apellido: 'Mendoza' },
  { id: '2', nombre: 'Laura', apellido: 'Gómez' },
  { id: '3', nombre: 'Andrés', apellido: 'Torres' },
  { id: '4', nombre: 'Patricia', apellido: 'Ruiz' },
  { id: '5', nombre: 'Diego', apellido: 'Hernández' },
  { id: '8', nombre: 'Andrés', apellido: 'Ruiz' },
]

export const MOCK_UNIDADES: UnidadProductiva[] = [
  { id: '1', nombre: 'Pancoger', descripcion: 'Unidad destinada a cultivos de consumo familiar y rotación de granos.', responsable: 'Laura Gómez', responsableId: '2', estado: 'activa', lotesCount: 3, sublotesCount: 4, cultivosActivos: 2, areaHa: 1.82 },
  { id: '2', nombre: 'Frutales', descripcion: 'Área de producción de frutales permanentes y cultivos asociados.', responsable: 'Andrés Ruiz', responsableId: '8', estado: 'activa', lotesCount: 2, sublotesCount: 2, cultivosActivos: 3, areaHa: 2.4 },
  { id: '3', nombre: 'Hortalizas', descripcion: 'Producción intensiva de hortalizas con riego tecnificado.', responsable: 'Laura Gómez', responsableId: '2', estado: 'activa', lotesCount: 4, sublotesCount: 6, cultivosActivos: 5, areaHa: 0.95 },
  { id: '4', nombre: 'Café', descripcion: 'Lote histórico de café actualmente fuera de producción.', responsable: '', responsableId: null, estado: 'inactiva', lotesCount: 1, sublotesCount: 0, cultivosActivos: 0, areaHa: 0.6 },
]

export const MOCK_LOTES: Lote[] = [
  { id: 'lot-1', unidadId: '1', nombre: 'Lote 1', estado: 'activo', descripcion: 'Lote principal de Pancoger.', poligono: { type: 'Polygon', coordinates: [[[-75.28, 2.93], [-75.2791, 2.93], [-75.2791, 2.9306], [-75.28, 2.9306], [-75.28, 2.93]]] }, areaM2: 6240, areaHa: 0.624, centroide: [-75.27955, 2.9303] },
  { id: 'lot-2', unidadId: '1', nombre: 'Lote 2', estado: 'activo', descripcion: 'Lote de rotación semestral.', poligono: { type: 'Polygon', coordinates: [[[-75.2788, 2.93], [-75.2778, 2.93], [-75.2778, 2.9307], [-75.2788, 2.9307], [-75.2788, 2.93]]] }, areaM2: 7480, areaHa: 0.748, centroide: [-75.2783, 2.93035] },
  { id: 'lot-3', unidadId: '1', nombre: 'Lote 3', estado: 'inactivo', descripcion: 'Lote en descanso y recuperación.', poligono: { type: 'Polygon', coordinates: [[[-75.28, 2.9292], [-75.2793, 2.9292], [-75.2793, 2.9298], [-75.28, 2.9298], [-75.28, 2.9292]]] }, areaM2: 4480, areaHa: 0.448, centroide: [-75.27965, 2.9295] },
]

export const MOCK_SUBLOTES: Sublote[] = [
  { id: 'sub-1a', loteId: 'lot-1', nombre: 'Sublote 1A', estado: 'activo', descripcion: 'Sector oriental.', poligono: { type: 'Polygon', coordinates: [[[-75.28, 2.93], [-75.27955, 2.93], [-75.27955, 2.9306], [-75.28, 2.9306], [-75.28, 2.93]]] }, areaM2: 3010, areaHa: 0.301, centroide: [-75.27978, 2.9303] },
  { id: 'sub-1b', loteId: 'lot-1', nombre: 'Sublote 1B', estado: 'activo', descripcion: 'Sector occidental.', poligono: { type: 'Polygon', coordinates: [[[-75.27955, 2.93], [-75.2791, 2.93], [-75.2791, 2.9306], [-75.27955, 2.9306], [-75.27955, 2.93]]] }, areaM2: 3230, areaHa: 0.323, centroide: [-75.27933, 2.9303] },
  { id: 'sub-2a', loteId: 'lot-2', nombre: 'Sublote 2A', estado: 'activo', descripcion: 'Franja productiva.', poligono: { type: 'Polygon', coordinates: [[[-75.2788, 2.93], [-75.2783, 2.93], [-75.2783, 2.9307], [-75.2788, 2.9307], [-75.2788, 2.93]]] }, areaM2: 3740, areaHa: 0.374, centroide: [-75.27855, 2.93035] },
  { id: 'sub-3a', loteId: 'lot-3', nombre: 'Sublote 3A', estado: 'inactivo', descripcion: 'Área en descanso.', poligono: { type: 'Polygon', coordinates: [[[-75.28, 2.9292], [-75.27965, 2.9292], [-75.27965, 2.9298], [-75.28, 2.9298], [-75.28, 2.9292]]] }, areaM2: 2240, areaHa: 0.224, centroide: [-75.27982, 2.9295] },
]

export const MOCK_CULTIVOS: CultivoUnidad[] = [
  { id: 'crop-1', unidadId: '1', loteId: 'lot-1', subloteId: 'sub-1a', nombre: 'Fríjol', tipo: 'Leguminosas', fechaSiembra: '2026-09-02', estado: 'activo', encargadoId: '2', descripcion: 'Fríjol arbustivo.', costoTotal: 412500 },
  { id: 'crop-2', unidadId: '1', loteId: 'lot-1', subloteId: 'sub-1b', nombre: 'Maíz', tipo: 'Granos', fechaSiembra: '2026-09-15', estado: 'activo', encargadoId: '8', descripcion: 'Maíz amarillo tradicional.', costoTotal: 286000 },
]

export const TIPOS_CULTIVO = ['Hortalizas', 'Frutales', 'Granos', 'Tubérculos', 'Leguminosas', 'Forrajes', 'Ornamentales', 'Otro']

export const ESTADOS_CULTIVO: { value: CultivoEstado; label: string; className: string }[] = [
  { value: 'activo', label: 'Activo', className: 'bg-[#dcfce7] text-[#15803d]' },
  { value: 'en_desarrollo', label: 'En desarrollo', className: 'bg-[#dbeafe] text-[#1d4ed8]' },
  { value: 'finalizado', label: 'Finalizado', className: 'bg-slate-100 text-slate-500' },
  { value: 'cancelado', label: 'Cancelado', className: 'bg-[#fee2e2] text-[#dc2626]' },
]

export const ESTADO_UNIDAD: Record<UnidadEstado, { label: string; className: string }> = {
  activa: { label: 'Activa', className: 'bg-[#dcfce7] text-[#15803d]' },
  inactiva: { label: 'Inactiva', className: 'bg-slate-100 text-slate-500' },
  en_seguimiento: { label: 'En seguimiento', className: 'bg-[#fef3c7] text-[#92400e]' },
  en_riesgo: { label: 'En riesgo', className: 'bg-[#fee2e2] text-[#dc2626]' },
}

export function formatDate(date: string) {
  if (!date) return 'Sin definir'
  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year}`
}
