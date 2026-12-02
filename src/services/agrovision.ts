import { api } from '../lib/api'

export interface FichaAgrovision {
  id: string
  nombreComun: string
  nombreCientifico: string | null
  tipo: 'enfermedad' | 'plaga' | 'deficiencia' | 'sano'
  descripcion: string
  sintomas: string
  organosAfectados: string[]
  fotoUrl: string | null
  avalada: boolean
  medidasContencion: string | null
  protocoloQuimico: string | null
}

export async function loadCatalogo(): Promise<FichaAgrovision[]> {
  const data = await api.get<{ total: number; fichas: FichaAgrovision[] }>('/agrovision/catalogo')
  return data.fichas
}
