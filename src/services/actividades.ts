import { api } from '../lib/api'
import {
  ACTIVITY_DETAIL, ACTIVITY_META,
  type Actividad, type ActividadEstado,
} from '../data/actividades'
import type { CultivoUnidad, Lote, UnidadProductiva } from '../data/territorio'
import { formatDate, num, type InventoryItem } from '../data/inventario'
import type { SupplyReservationRow, ToolReservationRow } from '../data/inventario'
import { resolveId } from './territorio'

interface ActividadApi {
  id: number
  nombre: string
  tipo: string
  subtipo: string | null
  loteId: number
  cultivoId: number
  fecha: string
  horasActividad: number | null
  descripcion: string | null
  estado: string
  cantidadPlantas: number | null
  responsables: { usuarioId: number; nombre: string; horas: number; precioHora: number; costo: number }[]
  reservasInsumos: { insumoId: number; cantidad: number }[]
  herramientas: { insumoId: number; horasEstimadas: number }[]
  usosInsumos: { insumoId: number; cantidad: number; costo: number }[]
  usosHerramientas: { insumoId: number; horas: number; depreciacion: number; valorLibrosAntes: number; valorLibrosDespues: number }[]
  historial: { id: number; fecha: string; usuario: string; motivo: string | null; cambios: Record<string, { antes: unknown; despues: unknown }> }[]
  costos: { manoObra: number; insumos: number; servicios: number; depreciacion: number; total: number }
  ultimoMotivo: string | null
}

/** Datos del territorio con los que se resuelven los nombres de unidad, lote y cultivo. */
export interface ActivityRefs {
  units: UnidadProductiva[]
  lotes: Lote[]
  cultivos: CultivoUnidad[]
  /** Inventario, para mostrar el nombre de lo reservado. */
  items: InventoryItem[]
}

const ESTADOS: ActividadEstado[] = ['pendiente', 'en_progreso', 'completada']
const two = (n: number) => String(n).padStart(2, '0')

/**
 * Convierte la respuesta del backend al modelo de la pantalla. Los datos que la interfaz lee por id
 * (ubicación, cultivo, costos, responsables) se guardan en ACTIVITY_META y ACTIVITY_DETAIL.
 */
function toActividad(a: ActividadApi, refs: ActivityRefs): Actividad {
  const id = String(a.id)
  const when = new Date(a.fecha)
  const lote = refs.lotes.find(l => l.id === String(a.loteId))
  const unidad = refs.units.find(u => u.id === lote?.unidadId)?.nombre ?? 'Sin asignar'
  const cultivo = refs.cultivos.find(c => c.id === String(a.cultivoId))?.nombre ?? 'Sin asignar'

  ACTIVITY_META[id] = {
    unidad, lote: lote?.nombre ?? 'Sin asignar', cultivo, tipo: a.tipo, subtipo: a.subtipo || 'General',
    costo: a.costos.total, cultivoId: String(a.cultivoId),
  }
  ACTIVITY_DETAIL[id] = {
    hours: a.horasActividad ?? 0,
    plants: a.cantidadPlantas ?? 0,
    changeReason: a.ultimoMotivo ?? 'Sin cambios registrados',
    responsibles: a.responsables.map((r, i) => ({
      personId: String(r.usuarioId), name: r.nombre, hours: r.horas, rate: r.precioHora, role: i === 0 ? 'Responsable principal' : 'Personal de apoyo',
    })),
    costs: { labor: a.costos.manoObra, supplies: a.costos.insumos, services: a.costos.servicios, depreciation: a.costos.depreciacion },
    supplies: a.reservasInsumos.map(r => {
      const item = refs.items.find(i => i.id === String(r.insumoId))
      return { itemId: String(r.insumoId), name: item?.name ?? `Insumo ${r.insumoId}`, quantity: r.cantidad, unit: item?.useUnit ?? '' }
    }),
    tools: a.herramientas.map(h => ({
      itemId: String(h.insumoId), name: refs.items.find(i => i.id === String(h.insumoId))?.name ?? `Herramienta ${h.insumoId}`, hours: h.horasEstimadas,
    })),
    usedSupplies: a.usosInsumos.map(u => {
      const item = refs.items.find(i => i.id === String(u.insumoId))
      return { itemId: String(u.insumoId), name: item?.name ?? `Insumo ${u.insumoId}`, quantity: u.cantidad, unit: item?.useUnit ?? '', cost: u.costo }
    }),
    usedTools: a.usosHerramientas.map(u => ({
      itemId: String(u.insumoId), name: refs.items.find(i => i.id === String(u.insumoId))?.name ?? `Herramienta ${u.insumoId}`,
      hours: u.horas, depreciation: u.depreciacion, bookBefore: u.valorLibrosAntes, bookAfter: u.valorLibrosDespues,
    })),
    history: a.historial.map(h => ({ id: String(h.id), date: h.fecha, user: h.usuario, reason: h.motivo, changes: h.cambios })),
  }

  return {
    id,
    nombre: a.nombre,
    unidad,
    fecha: `${when.getFullYear()}-${two(when.getMonth() + 1)}-${two(when.getDate())}`,
    hora: `${two(when.getHours())}:${two(when.getMinutes())}`,
    responsable: a.responsables[0]?.nombre ?? 'Sin asignar',
    descripcion: a.descripcion ?? '',
    estado: ESTADOS.includes(a.estado as ActividadEstado) ? (a.estado as ActividadEstado) : 'pendiente',
  }
}

export async function loadActividades(refs: ActivityRefs): Promise<Actividad[]> {
  const rows = await api.get<ActividadApi[]>('/actividades')
  return rows.map(a => toActividad(a, refs))
}

export interface NewActivityInput {
  name: string
  type: string
  subtype: string
  status: ActividadEstado
  cropId: string
  dateTime: string
  plants: number
  description: string
  responsibles: { personId: string; hours: number; hourlyPrice: number }[]
  supplies: { itemId: string; quantity: number }[]
  tools: { itemId: string; hours: number }[]
}

export async function createActividad(input: NewActivityInput, refs: ActivityRefs): Promise<Actividad> {
  const created = await api.post<ActividadApi>('/actividades', {
    nombre: input.name.trim(),
    tipo: input.type,
    subtipo: input.subtype.trim() || undefined,
    cultivoId: Number(await resolveId(input.cropId)),
    fecha: input.dateTime,
    estado: input.status,
    cantidadPlantas: input.plants > 0 ? Math.round(input.plants) : undefined,
    descripcion: input.description.trim() || undefined,
    responsables: input.responsibles
      .filter(r => r.personId)
      .map(r => ({ usuarioId: Number(r.personId), horas: r.hours, precioHora: r.hourlyPrice })),
    insumos: await Promise.all(input.supplies.filter(s => s.itemId && s.quantity > 0)
      .map(async s => ({ insumoId: Number(await resolveId(s.itemId)), cantidad: s.quantity }))),
    herramientas: await Promise.all(input.tools.filter(t => t.itemId && t.hours > 0)
      .map(async t => ({ insumoId: Number(await resolveId(t.itemId)), horasEstimadas: t.hours }))),
  })
  return toActividad(created, refs)
}

/* ───────── Reservas de inventario (pestaña Reservas) ───────── */

export interface ReservationSummary {
  supplyRows: SupplyReservationRow[]
  toolRows: ToolReservationRow[]
  reservedValue: number
  inUse: number
  toolTypes: number
  toolUnits: number
}

/** Las reservas vigentes son las de actividades pendientes o en progreso. */
export function buildReservations(activities: Actividad[], items: InventoryItem[]): ReservationSummary {
  const active = activities.filter(a => a.estado !== 'completada')
  const supplyRows: SupplyReservationRow[] = []
  const toolRows: ToolReservationRow[] = []
  const occupied = new Map<string, number>()
  let reservedValue = 0

  for (const a of active) {
    for (const t of ACTIVITY_DETAIL[a.id]?.tools ?? []) occupied.set(t.itemId, (occupied.get(t.itemId) ?? 0) + 1)
  }

  for (const a of active) {
    const detail = ACTIVITY_DETAIL[a.id]
    const status = a.estado === 'en_progreso' ? 'En uso' : 'Reservado'
    const info = `${formatDate(a.fecha)} ${a.hora} · ${a.responsable}`
    for (const s of detail?.supplies ?? []) {
      const item = items.find(i => i.id === s.itemId)
      const totalReserved = item?.reserved ?? s.quantity
      const available = Math.max(0, (item?.stockUse ?? 0) - totalReserved)
      reservedValue += item && item.conversionFactor > 0 ? s.quantity * (item.presentationPrice / item.conversionFactor) : 0
      supplyRows.push({
        name: s.name, reserved: `${num(s.quantity, 2)} ${s.unit}`, stock: `${num(item?.stockUse ?? 0, 2)} ${s.unit}`,
        available: `${num(available, 2)} ${s.unit}`, availableValue: available,
        activity: a.nombre, detail: info, date: a.fecha, status, warehouse: item?.warehouse ?? '',
      })
    }
    for (const t of detail?.tools ?? []) {
      const item = items.find(i => i.id === t.itemId)
      toolRows.push({
        name: t.name, occupied: occupied.get(t.itemId) ?? 1, total: item?.stockPresentations ?? 1, hours: `${num(t.hours, 1)} h`,
        activity: a.nombre, detail: info, date: a.fecha, status, warehouse: item?.warehouse ?? '',
      })
    }
  }

  return {
    supplyRows, toolRows, reservedValue,
    inUse: active.filter(a => a.estado === 'en_progreso').length,
    toolTypes: occupied.size,
    toolUnits: [...occupied.values()].reduce((sum, n) => sum + n, 0),
  }
}

/** Unidades libres de cada herramienta: las del inventario menos las ocupadas por actividades vigentes. */
export function freeToolUnits(activities: Actividad[], items: InventoryItem[]): Map<string, number> {
  const taken = new Map<string, number>()
  for (const a of activities.filter(x => x.estado !== 'completada')) {
    for (const t of ACTIVITY_DETAIL[a.id]?.tools ?? []) taken.set(t.itemId, (taken.get(t.itemId) ?? 0) + 1)
  }
  return new Map(items.filter(i => i.type !== 'insumo').map(i => [i.id, Math.max(0, i.stockPresentations - (taken.get(i.id) ?? 0))]))
}


/* ───────── Estado de la actividad ───────── */

export interface CompleteActivityInput {
  supplies: { itemId: string; quantity: number }[]
  tools: { itemId: string; hours: number }[]
  reason: string
}

/** Cierra la actividad: el backend descuenta lo usado, libera la reserva y genera costos. */
export async function completeActividad(id: string, input: CompleteActivityInput, refs: ActivityRefs): Promise<Actividad> {
  const updated = await api.post<ActividadApi>(`/actividades/${id}/completar`, {
    insumos: input.supplies.map(s => ({ insumoId: Number(s.itemId), cantidadUsada: s.quantity })),
    herramientas: input.tools.map(t => ({ insumoId: Number(t.itemId), horasUsadas: t.hours })),
    motivo: input.reason.trim() || undefined,
  })
  return toActividad(updated, refs)
}

export interface EditActivityPatch {
  name: string
  type: string
  subtype: string
  dateTime: string
  plants: number
  description: string
  /** No se envía al completar: el cierre se hace con completeActividad. */
  status?: ActividadEstado
  reason: string
  /** Horas de trabajo: reemplaza la lista de responsables con sus horas y precio por hora. */
  responsibles: { personId: string; hours: number; hourlyPrice: number }[]
}

/** Cambia los datos de la actividad (y su estado, salvo el cierre). Queda en el historial con el motivo. */
export async function updateActividad(id: string, patch: EditActivityPatch, refs: ActivityRefs): Promise<Actividad> {
  const updated = await api.patch<ActividadApi>(`/actividades/${id}`, {
    nombre: patch.name.trim(),
    tipo: patch.type,
    subtipo: patch.subtype.trim(),
    fecha: patch.dateTime,
    cantidadPlantas: Math.max(0, Math.round(patch.plants || 0)),
    descripcion: patch.description.trim(),
    estado: patch.status,
    motivo: patch.reason.trim() || undefined,
    responsables: patch.responsibles.filter(r => r.personId).map(r => ({ usuarioId: Number(r.personId), horas: r.hours, precioHora: r.hourlyPrice })),
  })
  return toActividad(updated, refs)
}

/* ───────── Evidencias ───────── */

export interface Evidence {
  id: string
  description: string
  images: string[]
  date: string
}

interface EvidenciaApi { id: number; descripcion: string; imagenes?: string[]; createdAt: string }

const toEvidence = (e: EvidenciaApi): Evidence => ({ id: String(e.id), description: e.descripcion, images: e.imagenes ?? [], date: e.createdAt })

export async function loadEvidencias(activityId: string): Promise<Evidence[]> {
  return (await api.get<EvidenciaApi[]>(`/actividades/${activityId}/evidencias`)).map(toEvidence)
}

export async function addEvidencia(activityId: string, description: string, images: string[]): Promise<Evidence> {
  return toEvidence(await api.post<EvidenciaApi>(`/actividades/${activityId}/evidencias`, { descripcion: description.trim(), imagenes: images }))
}
