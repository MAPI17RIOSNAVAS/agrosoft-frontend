import { api } from '../lib/api'
import type { CatalogItem, Epa } from '../data/wiki'

interface EpaApi {
  id: number
  nombre: string
  tipoEpa: string
  descripcion: string
  sintomas: string
  manejoYControl: string
  mesesProbables: number[]
  temporadas: string[]
  notasEstacionalidad: string
  tags: string[]
  tiposCultivo: { id: number; nombre: string }[]
  creadoPor: string | null
  createdAt: string
  totalFotos: number
  fotosSintomas?: string[]
  fotosGenerales?: string[]
}

const toEpa = (e: EpaApi): Epa => ({
  id: String(e.id),
  nombre: e.nombre,
  tipoEpa: e.tipoEpa,
  descripcion: e.descripcion,
  sintomas: e.sintomas,
  manejo: e.manejoYControl,
  meses: e.mesesProbables,
  temporadas: e.temporadas,
  notas: e.notasEstacionalidad,
  tags: e.tags,
  tiposCultivo: e.tiposCultivo.map(t => ({ id: String(t.id), nombre: t.nombre })),
  creadoPor: e.creadoPor ?? 'Sin registro',
  fecha: e.createdAt.slice(0, 10),
  totalFotos: e.totalFotos,
  fotosSintomas: e.fotosSintomas,
  fotosGenerales: e.fotosGenerales,
})

export interface EpaInput {
  nombre: string
  tipoEpa: string
  descripcion: string
  sintomas: string
  manejo: string
  meses: number[]
  temporadas: string[]
  notas: string
  tags: string[]
  tiposCultivoIds: string[]
  fotosSintomas: string[]
  fotosGenerales: string[]
}

const body = (i: EpaInput) => ({
  nombre: i.nombre.trim(),
  tipoEpa: i.tipoEpa,
  descripcion: i.descripcion.trim(),
  sintomas: i.sintomas.trim(),
  manejoYControl: i.manejo.trim(),
  mesesProbables: i.meses,
  temporadas: i.temporadas,
  notasEstacionalidad: i.notas.trim(),
  tags: i.tags,
  tiposCultivoIds: i.tiposCultivoIds.map(Number),
  fotosSintomas: i.fotosSintomas,
  fotosGenerales: i.fotosGenerales,
})

export async function loadEpas(): Promise<Epa[]> {
  return (await api.get<EpaApi[]>('/epas')).map(toEpa)
}

export async function loadEpa(id: string): Promise<Epa> {
  return toEpa(await api.get<EpaApi>(`/epas/${id}`))
}

export async function createEpa(input: EpaInput): Promise<Epa> {
  return toEpa(await api.post<EpaApi>('/epas', body(input)))
}

export async function updateEpa(id: string, input: EpaInput): Promise<Epa> {
  return toEpa(await api.patch<EpaApi>(`/epas/${id}`, body(input)))
}

export const deleteEpa = (id: string) => api.delete<void>(`/epas/${id}`)

/* ───────── Catálogos ───────── */

interface TipoApi { id: number; nombre: string }

export async function loadEpaTypes(): Promise<CatalogItem[]> {
  return (await api.get<TipoApi[]>('/wiki-tipo-epa')).map(t => ({ id: String(t.id), nombre: t.nombre }))
}

export async function createEpaType(nombre: string): Promise<void> {
  await api.post('/wiki-tipo-epa', { nombre: nombre.trim(), tipoEpaEnum: nombre.trim().toUpperCase().replace(/\s+/g, '_') })
}

export async function loadCropTypes(): Promise<CatalogItem[]> {
  return (await api.get<TipoApi[]>('/tipos-cultivos-wiki')).map(t => ({ id: String(t.id), nombre: t.nombre }))
}

export async function createCropType(nombre: string): Promise<void> {
  await api.post('/tipos-cultivos-wiki', { nombre: nombre.trim() })
}
