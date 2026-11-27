// Tipos y constantes de la Wiki de EPA (enfermedades, plagas y arvenses). Los datos vienen del backend.
import { Bug, FlaskConical, Leaf, Sprout, type LucideIcon } from 'lucide-react'

/** Ficha de una EPA. Las fotografías solo vienen en el detalle (pesan). */
export interface Epa {
  id: string
  nombre: string
  tipoEpa: string
  descripcion: string
  sintomas: string
  manejo: string
  meses: number[]
  temporadas: string[]
  notas: string
  tags: string[]
  tiposCultivo: { id: string; nombre: string }[]
  creadoPor: string
  fecha: string
  totalFotos: number
  fotosSintomas?: string[]
  fotosGenerales?: string[]
}

export interface CatalogItem {
  id: string
  nombre: string
}

export const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
export const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const SEASONS = ['Temporada de lluvias', 'Temporada seca', 'Transición']

/** Ícono y colores según el tipo de EPA (por su nombre). */
export function epaMeta(tipo: string): { Icon: LucideIcon; color: string; bg: string } {
  const t = tipo.toLowerCase()
  if (t.includes('plaga')) return { Icon: Bug, color: '#dc2626', bg: '#fee2e2' }
  if (t.includes('enferm')) return { Icon: FlaskConical, color: '#9333ea', bg: '#f3e8ff' }
  if (t.includes('arvense') || t.includes('maleza')) return { Icon: Leaf, color: '#15803d', bg: '#dcfce7' }
  return { Icon: Sprout, color: '#0891b2', bg: '#e0f2fe' }
}

/** Búsqueda en Wikipedia para ampliar la información de una EPA. */
export const wikipediaUrl = (epa: Pick<Epa, 'nombre'>) =>
  `https://es.wikipedia.org/wiki/Especial:Buscar?search=${encodeURIComponent(epa.nombre)}`
