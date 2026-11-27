import { api } from '../lib/api'
import {
  RESPONSABLES,
  type GeoJSONPolygon, type Lote, type Sublote, type UnidadEstado, type UnidadProductiva,
} from '../data/territorio'

/* ───────── Forma de las respuestas del backend ───────── */

interface UnidadApi {
  id: number
  nombre: string
  descripcion: string | null
  responsable_id: number | null
  estado: UnidadEstado
}

interface AreaApi {
  id: number
  nombre: string
  descripcion: string | null
  estado: string
  geom: GeoJSONPolygon | null
  areaM2: number | string
  areaHa: number | string
  centroide: { type: 'Point'; coordinates: [number, number] } | null
}
interface LoteApi extends AreaApi { unidad_productiva_id: number | null }
interface SubloteApi extends AreaApi { lote_id: number }

interface UsuarioListadoApi { id: number; nombre: string; apellido: string; estado: string }

/* ───────── Conversión API → modelos del frontend ───────── */

const EMPTY_POLYGON: GeoJSONPolygon = { type: 'Polygon', coordinates: [[]] }

const toArea = (a: AreaApi) => ({
  id: String(a.id),
  nombre: a.nombre,
  estado: (a.estado === 'inactivo' ? 'inactivo' : 'activo') as 'activo' | 'inactivo',
  descripcion: a.descripcion ?? '',
  poligono: a.geom ?? EMPTY_POLYGON,
  areaM2: Number(a.areaM2),
  areaHa: Number(a.areaHa),
  centroide: (a.centroide?.coordinates ?? [0, 0]) as [number, number],
})

const toLote = (l: LoteApi): Lote => ({ ...toArea(l), unidadId: String(l.unidad_productiva_id ?? '') })
const toSublote = (s: SubloteApi): Sublote => ({ ...toArea(s), loteId: String(s.lote_id) })

const ownerName = (id: string | null) => {
  const owner = RESPONSABLES.find(u => u.id === id)
  return owner ? `${owner.nombre} ${owner.apellido}` : ''
}

const toUnidad = (u: UnidadApi): UnidadProductiva => ({
  id: String(u.id),
  nombre: u.nombre,
  descripcion: u.descripcion ?? '',
  responsableId: u.responsable_id != null ? String(u.responsable_id) : null,
  responsable: ownerName(u.responsable_id != null ? String(u.responsable_id) : null),
  estado: u.estado,
  lotesCount: 0, sublotesCount: 0, cultivosActivos: 0, areaHa: 0,
})

/** Completa los contadores y el área de cada unidad a partir de sus lotes y sublotes. */
export function withTotals(units: UnidadProductiva[], lotes: Lote[], sublotes: Sublote[]): UnidadProductiva[] {
  return units.map(unit => {
    const unitLots = lotes.filter(l => l.unidadId === unit.id)
    return {
      ...unit,
      lotesCount: unitLots.length,
      sublotesCount: sublotes.filter(s => unitLots.some(l => l.id === s.loteId)).length,
      areaHa: unitLots.reduce((sum, l) => sum + l.areaHa, 0),
    }
  })
}

/* ───────── Lectura ───────── */

/** Los responsables posibles son los usuarios activos del sistema. */
export async function loadResponsables(): Promise<void> {
  const users = await api.get<UsuarioListadoApi[]>('/usuarios')
  RESPONSABLES.splice(
    0, RESPONSABLES.length,
    ...users.filter(u => u.estado === 'activo').map(u => ({ id: String(u.id), nombre: u.nombre, apellido: u.apellido })),
  )
}

export async function loadTerritorio() {
  // Primero los usuarios: la unidad muestra el nombre de su responsable.
  await loadResponsables().catch(() => undefined)
  const [unidades, lotes, sublotes] = await Promise.all([
    api.get<UnidadApi[]>('/unidades-productivas'),
    api.get<LoteApi[]>('/lotes'),
    api.get<SubloteApi[]>('/sublotes'),
  ])
  const lots = lotes.map(toLote)
  const sublots = sublotes.map(toSublote)
  return { units: withTotals(unidades.map(toUnidad), lots, sublots), lots, sublots }
}

/* ───────── Escritura ───────── */

// Los registros nuevos nacen en el frontend con un id temporal («lot-1699…»);
// al guardarlos el backend entrega el id numérico real.
const isTemporary = (id: string) => !/^\d+$/.test(id)

/** Guarda cada id temporal con la promesa de su id real, para encadenar lote → sublote. */
const pendingIds = new Map<string, Promise<string>>()
/** Ids temporales ya guardados: un registro puede referirse a ellos mucho después de crearse. */
const resolvedIds = new Map<string, string>()
export const resolveId = async (id: string) =>
  isTemporary(id) ? (resolvedIds.get(id) ?? pendingIds.get(id) ?? Promise.resolve(id)) : id

export type IdMap = Record<string, string>

export async function createRecord<T extends { id: string }>(item: T, create: () => Promise<{ id: number }>): Promise<IdMap> {
  const promise = create().then(res => String(res.id))
  pendingIds.set(item.id, promise)
  try {
    const real = await promise
    resolvedIds.set(item.id, real)
    return { [item.id]: real }
  } finally {
    pendingIds.delete(item.id)
  }
}

const unitBody = (u: UnidadProductiva) => ({
  nombre: u.nombre,
  descripcion: u.descripcion,
  responsable_id: u.responsableId ? Number(u.responsableId) : null,
  estado: u.estado,
})

/** Puntos del polígono ([lng, lat]) sin el vértice de cierre, como los espera el backend. */
const toCoordenadas = (polygon: GeoJSONPolygon) => {
  const ring = polygon.coordinates[0]
  const closed = ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]
  return (closed ? ring.slice(0, -1) : ring).map(([lng, lat]) => ({ lat, lng }))
}

const samePolygon = (a: GeoJSONPolygon, b: GeoJSONPolygon) => JSON.stringify(a.coordinates) === JSON.stringify(b.coordinates)

export type TerritorioKind = 'unidad' | 'lote' | 'sublote' | 'cultivo'
const KIND_PATH: Record<TerritorioKind, string> = { unidad: 'unidades-productivas', lote: 'lotes', sublote: 'sublotes', cultivo: 'cultivos' }

/**
 * Elimina un elemento del territorio. Solo el administrador puede y el servidor rechaza
 * (con un mensaje claro) si todavía tiene registros que dependen de él.
 */
export async function deleteTerritorio(kind: TerritorioKind, id: string): Promise<void> {
  await api.delete(`/${KIND_PATH[kind]}/${await resolveId(id)}`)
}

/** Envía al backend lo que cambió entre dos versiones de la lista y devuelve los ids reales de lo creado. */
export async function syncUnits(prev: UnidadProductiva[], next: UnidadProductiva[]): Promise<IdMap> {
  const ids: IdMap = {}
  for (const unit of next) {
    const before = prev.find(p => p.id === unit.id)
    if (!before) {
      Object.assign(ids, await createRecord(unit, () => api.post<{ id: number }>('/unidades-productivas', unitBody(unit))))
    } else if (JSON.stringify(unitBody(before)) !== JSON.stringify(unitBody(unit))) {
      await api.patch(`/unidades-productivas/${await resolveId(unit.id)}`, unitBody(unit))
    }
  }
  return ids
}

export async function syncLots(prev: Lote[], next: Lote[]): Promise<IdMap> {
  const ids: IdMap = {}
  for (const lot of next) {
    const before = prev.find(p => p.id === lot.id)
    const common = { nombre: lot.nombre, descripcion: lot.descripcion, estado: lot.estado }
    if (!before) {
      const unidad = Number(await resolveId(lot.unidadId))
      Object.assign(ids, await createRecord(lot, () =>
        api.post<{ id: number }>('/lotes', { ...common, unidad_productiva_id: unidad, coordenadas: toCoordenadas(lot.poligono) })))
    } else if (before.nombre !== lot.nombre || before.descripcion !== lot.descripcion || before.estado !== lot.estado || !samePolygon(before.poligono, lot.poligono)) {
      await api.patch(`/lotes/${await resolveId(lot.id)}`, { ...common, coordenadas: toCoordenadas(lot.poligono) })
    }
  }
  return ids
}

export async function syncSublots(prev: Sublote[], next: Sublote[]): Promise<IdMap> {
  const ids: IdMap = {}
  for (const sublot of next) {
    const before = prev.find(p => p.id === sublot.id)
    const common = { nombre: sublot.nombre, descripcion: sublot.descripcion, estado: sublot.estado }
    if (!before) {
      const lote = Number(await resolveId(sublot.loteId))
      Object.assign(ids, await createRecord(sublot, () =>
        api.post<{ id: number }>('/sublotes', { ...common, lote_id: lote, coordenadas: toCoordenadas(sublot.poligono) })))
    } else if (before.nombre !== sublot.nombre || before.descripcion !== sublot.descripcion || before.estado !== sublot.estado || !samePolygon(before.poligono, sublot.poligono)) {
      await api.patch(`/sublotes/${await resolveId(sublot.id)}`, { ...common, coordenadas: toCoordenadas(sublot.poligono) })
    }
  }
  return ids
}
