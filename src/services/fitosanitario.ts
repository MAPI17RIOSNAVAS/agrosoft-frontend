import { api } from '../lib/api'
import type { ApprovalStatus, Gravedad, Incidencia, IncidenciaEstado, TreatmentRecord, TreatmentStatus } from '../data/fitosanitario'

interface ContingenciaApi {
  id: number
  nombre: string
  tipo: string
  epa: { id: number; nombre: string; manejoYControl: string } | null
  cultivoId: number | null
  cultivo: string | null
  lote: string | null
  sublote: string | null
  unidad: string | null
  zona: string | null
  fecha: string
  gravedad: Gravedad
  estado: IncidenciaEstado
  descripcion: string
  totalEvidencias: number
  registradoPor: string | null
  evidencias?: string[]
}

interface TratamientoApi {
  id: number
  nombre: string
  tipo: string
  cultivoId: number | null
  cultivo: string | null
  lote: string | null
  sublote: string | null
  unidad: string | null
  fechaAplicacion: string
  responsable: string
  producto: string
  dosis: string
  metodoAplicacion: string
  contingenciaId: number | null
  contingencia: string | null
  estado: TreatmentStatus
  aprobacion: ApprovalStatus
  aprobadoPor: string | null
  registradoPorId: number | null
  autoAprobado: boolean
  observaciones: string
  costo: number
}

const toIncidencia = (c: ContingenciaApi): Incidencia => ({
  id: String(c.id),
  nombre: c.nombre,
  unidad: c.unidad ?? 'Sin unidad',
  tipo: c.tipo,
  zona: c.zona || c.lote || 'Sin zona',
  fecha: c.fecha.slice(0, 10),
  descripcion: c.descripcion,
  gravedad: c.gravedad,
  estado: c.estado,
  responsable: c.registradoPor ?? 'Sin registro',
  evidencias: c.totalEvidencias,
  cultivoId: c.cultivoId != null ? String(c.cultivoId) : undefined,
  cultivo: c.cultivo ?? 'Sin cultivo',
  lote: c.lote ?? 'Sin lote',
  sublote: c.sublote ?? 'Sin sublote',
  epaId: c.epa ? String(c.epa.id) : undefined,
  epa: c.epa?.nombre,
  manejo: c.epa?.manejoYControl || undefined,
})

const toTratamiento = (t: TratamientoApi): TreatmentRecord => ({
  id: String(t.id),
  name: t.nombre,
  type: t.tipo,
  crop: t.cultivo ?? 'Sin cultivo',
  unit: t.unidad ?? 'Sin unidad',
  lot: t.lote ?? 'Sin lote',
  sublot: t.sublote ?? 'Sin sublote',
  applicationDate: t.fechaAplicacion.slice(0, 10),
  responsible: t.responsable,
  product: t.producto,
  dose: t.dosis,
  method: t.metodoAplicacion,
  origin: t.contingencia ?? 'Preventivo',
  originId: t.contingenciaId != null ? String(t.contingenciaId) : undefined,
  status: t.estado,
  approval: t.aprobacion,
  approvedBy: t.aprobadoPor ?? undefined,
  cost: t.costo,
  observations: t.observaciones,
  registeredById: t.registradoPorId != null ? String(t.registradoPorId) : undefined,
  autoApproved: t.autoAprobado,
  cultivoId: t.cultivoId != null ? String(t.cultivoId) : undefined,
})

/* ───────── Contingencias ───────── */

export async function loadContingencias(): Promise<Incidencia[]> {
  return (await api.get<ContingenciaApi[]>('/contingencias')).map(toIncidencia)
}

/** Detalle con las fotografías de las evidencias. */
export async function loadContingencia(id: string): Promise<{ incidence: Incidencia; photos: string[] }> {
  const c = await api.get<ContingenciaApi>(`/contingencias/${id}`)
  return { incidence: toIncidencia(c), photos: c.evidencias ?? [] }
}

export interface NewContingencyInput {
  nombre: string
  tipo: string
  cultivoId: string
  epaId: string
  zona: string
  fecha: string
  gravedad: Gravedad
  estado: IncidenciaEstado
  descripcion: string
  evidencias: string[]
}

export async function createContingencia(input: NewContingencyInput): Promise<Incidencia> {
  return toIncidencia(await api.post<ContingenciaApi>('/contingencias', {
    nombre: input.nombre.trim(),
    tipo: input.tipo,
    cultivoId: Number(input.cultivoId),
    epaId: input.epaId ? Number(input.epaId) : undefined,
    zona: input.zona.trim() || undefined,
    fecha: input.fecha,
    gravedad: input.gravedad,
    estado: input.estado,
    descripcion: input.descripcion.trim(),
    evidencias: input.evidencias,
  }))
}

export interface ContingencyPatch {
  nombre?: string
  tipo?: string
  zona?: string
  fecha?: string
  gravedad?: Gravedad
  estado?: IncidenciaEstado
  descripcion?: string
}

export async function updateContingencia(id: string, patch: ContingencyPatch): Promise<Incidencia> {
  return toIncidencia(await api.patch<ContingenciaApi>(`/contingencias/${id}`, patch))
}

export const deleteContingencia = (id: string) => api.delete<void>(`/contingencias/${id}`)

/* ───────── Tratamientos ───────── */

export async function loadTratamientos(): Promise<TreatmentRecord[]> {
  return (await api.get<TratamientoApi[]>('/tratamientos-fitosanitarios')).map(toTratamiento)
}

export interface NewTreatmentInput {
  nombre: string
  tipo: string
  cultivoId: string
  fechaAplicacion: string
  responsable: string
  producto: string
  dosis: string
  metodo: string
  contingenciaId: string
  estado: TreatmentStatus
  costo: number
}

export async function createTratamiento(input: NewTreatmentInput): Promise<TreatmentRecord> {
  return toTratamiento(await api.post<TratamientoApi>('/tratamientos-fitosanitarios', {
    nombre: input.nombre.trim(),
    tipo: input.tipo,
    cultivoId: Number(input.cultivoId),
    fechaAplicacion: input.fechaAplicacion,
    responsable: input.responsable,
    producto: input.producto.trim(),
    dosis: input.dosis.trim(),
    metodoAplicacion: input.metodo,
    contingenciaId: input.contingenciaId ? Number(input.contingenciaId) : undefined,
    estado: input.estado,
    costo: input.costo > 0 ? input.costo : undefined,
  }))
}

/** El administrador aprueba o rechaza; queda quién y cuándo. */
export async function decideApproval(id: string, decision: Exclude<ApprovalStatus, 'pendiente'>, observations: string): Promise<TreatmentRecord> {
  return toTratamiento(await api.post<TratamientoApi>(`/tratamientos-fitosanitarios/${id}/aprobacion`, {
    decision,
    observaciones: observations.trim() || undefined,
  }))
}
