// Tipos y etiquetas de usuarios y programas de formación. Los datos vienen del backend (services/usuarios.ts).
import type { Role } from './mock'

export interface UserRecord {
  id: string
  nombre: string
  apellido: string
  correo: string
  identificacion: string
  telefono: string
  rol: Role
  estado: 'activo' | 'inactivo'
  ultimoAcceso: string
  /** Código del programa (ADSO, AGRICULTORES…). */
  programaFormacion?: string
  programaLabel?: string
  idFicha?: string
}

export interface Programa {
  id: string
  /** Código del programa (ADSO, AGRICULTORES…). */
  nombre: string
  nombreLabel: string
  numeroFicha: string
  nivel: string
  estado: 'en_ejecucion' | 'finalizado'
  fechaInicio: string
  fechaFin: string
  finalizado: boolean
  aprendices: number
}

export interface ProgramOption {
  value: string
  label: string
}

/** Programas que acepta el sistema (por si aún no se han cargado del servidor). */
export const DEFAULT_PROGRAM_OPTIONS: ProgramOption[] = [
  { value: 'ADSO', label: 'Análisis y Desarrollo de Software' },
  { value: 'AGRICULTORES', label: 'Agricultores' },
]

export const ROL_LABEL: Record<Role, string> = {
  admin: 'Administrador',
  aprendiz: 'Aprendiz',
  productor: 'Encargado Técnico',
}
