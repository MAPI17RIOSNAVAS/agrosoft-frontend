import { api } from '../lib/api'
import type { Calidad, Cosecha } from '../data/produccion'
import type { CultivoUnidad, Lote, UnidadProductiva } from '../data/territorio'
import { resolveId } from './territorio'

interface LoteProduccionApi {
  id: number
  cultivoId: number
  loteId: number
  calidad: string | null
  fechaCosecha: string | null
  responsable: string | null
  observaciones: string | null
  cantidadKg: number | string
  stockDisponibleKg: number | string
  costoUnitarioKg: number | string | null
  createdAt: string
}

/** Datos con los que se resuelven los nombres de unidad y cultivo de cada cosecha. */
export interface HarvestRefs {
  units: UnidadProductiva[]
  lotes: Lote[]
  cultivos: CultivoUnidad[]
}

const CALIDADES: Calidad[] = ['excelente', 'buena', 'regular', 'baja']

function toCosecha(row: LoteProduccionApi, refs: HarvestRefs): Cosecha {
  const lote = refs.lotes.find(l => l.id === String(row.loteId))
  const unit = refs.units.find(u => u.id === lote?.unidadId)
  const crop = refs.cultivos.find(c => c.id === String(row.cultivoId))
  return {
    id: String(row.id),
    unidadId: unit?.id ?? '',
    unidad: unit?.nombre ?? 'Sin asignar',
    cultivo: crop?.nombre ?? 'Sin asignar',
    cultivoId: String(row.cultivoId),
    cantidad: Number(row.cantidadKg),
    unidadMedida: 'kg',
    fecha: row.fechaCosecha?.slice(0, 10) ?? row.createdAt.slice(0, 10),
    responsable: row.responsable ?? '',
    calidad: CALIDADES.find(c => c === row.calidad) ?? 'buena',
    observaciones: row.observaciones ?? '',
    disponible: Number(row.stockDisponibleKg),
  }
}

export async function loadHarvests(refs: HarvestRefs): Promise<Cosecha[]> {
  const rows = await api.get<LoteProduccionApi[]>('/lotes-produccion')
  return rows.map(r => toCosecha(r, refs)).sort((a, b) => b.fecha.localeCompare(a.fecha) || Number(b.id) - Number(a.id))
}

export interface HarvestInput {
  cropId: string
  cantidad: number
  fecha: string
  responsable: string
  calidad: Calidad
  observaciones: string
}

export async function createHarvest(input: HarvestInput, refs: HarvestRefs): Promise<Cosecha> {
  const row = await api.post<LoteProduccionApi>('/lotes-produccion', {
    cultivoId: Number(await resolveId(input.cropId)),
    cantidadKg: input.cantidad,
    fechaCosecha: input.fecha,
    responsable: input.responsable.trim() || undefined,
    calidad: input.calidad,
    observaciones: input.observaciones.trim() || undefined,
  })
  return toCosecha(row, refs)
}

export async function updateHarvest(id: string, input: Omit<HarvestInput, 'cropId'>, refs: HarvestRefs): Promise<Cosecha> {
  const row = await api.patch<LoteProduccionApi>(`/lotes-produccion/${id}`, {
    cantidadKg: input.cantidad,
    fechaCosecha: input.fecha,
    responsable: input.responsable.trim(),
    calidad: input.calidad,
    observaciones: input.observaciones.trim(),
  })
  return toCosecha(row, refs)
}

export const deleteHarvest = (id: string) => api.delete<void>(`/lotes-produccion/${id}`)
