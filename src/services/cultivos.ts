import { api } from '../lib/api'
import type { CultivoEstado, CultivoUnidad, Lote } from '../data/territorio'
import { createRecord, resolveId, type IdMap } from './territorio'

interface CultivoApi {
  id: number
  nombreCultivo: string
  tipoCultivo: string
  descripcion: string | null
  loteId: number
  subloteId: number | null
  encargadoId: number | null
  imgCultivo: string | null
  fechaSiembra: string
  fechaFinalizacion: string | null
  costoTotal: number | string
  estado: CultivoEstado
}

/** El backend guarda lote y sublote; la unidad se deduce del lote. */
export const toCultivo = (c: CultivoApi, lotes: Lote[]): CultivoUnidad => ({
  id: String(c.id),
  unidadId: lotes.find(l => l.id === String(c.loteId))?.unidadId ?? '',
  loteId: String(c.loteId),
  subloteId: c.subloteId != null ? String(c.subloteId) : undefined,
  nombre: c.nombreCultivo,
  tipo: c.tipoCultivo,
  fechaSiembra: c.fechaSiembra?.slice(0, 10) ?? '',
  fechaFinalizacion: c.fechaFinalizacion?.slice(0, 10) ?? undefined,
  estado: c.estado,
  encargadoId: c.encargadoId != null ? String(c.encargadoId) : undefined,
  descripcion: c.descripcion ?? undefined,
  imagen: c.imgCultivo ?? undefined,
  costoTotal: Number(c.costoTotal),
})

export async function loadCultivos(lotes: Lote[]): Promise<CultivoUnidad[]> {
  const rows = await api.get<CultivoApi[]>('/cultivos')
  return rows.map(c => toCultivo(c, lotes))
}

/** Lo que el usuario puede cambiar de un cultivo ya creado. */
const editable = (c: CultivoUnidad) => ({
  nombre: c.nombre, tipo: c.tipo, descripcion: c.descripcion ?? '', estado: c.estado,
  fechaSiembra: c.fechaSiembra, fechaFinalizacion: c.fechaFinalizacion ?? '', encargadoId: c.encargadoId ?? '',
  imagen: c.imagen ?? '',
})

export async function syncCrops(prev: CultivoUnidad[], next: CultivoUnidad[], motivo = 'Actualización del cultivo'): Promise<IdMap> {
  const ids: IdMap = {}
  for (const crop of next) {
    const before = prev.find(p => p.id === crop.id)
    if (!before) {
      const loteId = Number(await resolveId(crop.loteId))
      const subloteId = crop.subloteId ? Number(await resolveId(crop.subloteId)) : undefined
      Object.assign(ids, await createRecord(crop, () => api.post<{ id: number }>('/cultivos', {
        nombreCultivo: crop.nombre,
        tipoCultivo: crop.tipo,
        descripcion: crop.descripcion || undefined,
        loteId,
        subloteId,
        encargadoId: crop.encargadoId ? Number(crop.encargadoId) : undefined,
        imgCultivo: crop.imagen,
        fechaSiembra: crop.fechaSiembra,
        fechaFinalizacion: crop.fechaFinalizacion,
        estado: crop.estado,
      })))
    } else if (JSON.stringify(editable(before)) !== JSON.stringify(editable(crop))) {
      await api.patch(`/cultivos/${await resolveId(crop.id)}`, {
        nombreCultivo: crop.nombre,
        tipoCultivo: crop.tipo,
        descripcion: crop.descripcion ?? '',
        estado: crop.estado,
        fechaSiembra: crop.fechaSiembra,
        // null borra la fecha (al reabrir un cultivo); undefined la dejaría como está
        fechaFinalizacion: crop.fechaFinalizacion ?? null,
        encargadoId: crop.encargadoId ? Number(crop.encargadoId) : undefined,
        // Solo se envía la imagen si cambió: no se vuelve a subir la que ya está guardada
        ...(before.imagen !== crop.imagen && crop.imagen ? { imgCultivo: crop.imagen } : {}),
        motivo,
      })
    }
  }
  return ids
}
