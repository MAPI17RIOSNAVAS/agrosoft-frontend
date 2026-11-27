import { api } from '../lib/api'
import type { Role } from '../data/mock'
import { DEFAULT_PROGRAM_OPTIONS, type Programa, type ProgramOption, type UserRecord } from '../data/usuarios'

const ROLE_FROM_API: Record<string, Role> = { ADMINISTRADOR: 'admin', ENCARGADO_TECNICO: 'productor', APRENDIZ: 'aprendiz' }
const ROLE_TO_API: Record<Role, string> = { admin: 'ADMINISTRADOR', productor: 'ENCARGADO_TECNICO', aprendiz: 'APRENDIZ' }

interface UsuarioApi {
  id: number
  nombre: string
  apellido: string
  correo: string
  telefono: string | null
  identificacion: string | null
  estado: string
  rol: string | null
  programaFormacion: string | null
  programaLabel: string | null
  idFicha: number | null
  ultimoIngreso: string | null
}

const formatDateTime = (iso: string | null) => {
  if (!iso) return 'Sin ingreso'
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

const toRecord = (u: UsuarioApi): UserRecord => ({
  id: String(u.id),
  nombre: u.nombre,
  apellido: u.apellido,
  correo: u.correo,
  identificacion: u.identificacion ?? '',
  telefono: u.telefono ?? '',
  rol: ROLE_FROM_API[u.rol ?? ''] ?? 'aprendiz',
  estado: u.estado === 'activo' ? 'activo' : 'inactivo',
  ultimoAcceso: formatDateTime(u.ultimoIngreso),
  programaFormacion: u.programaFormacion ?? undefined,
  programaLabel: u.programaLabel ?? undefined,
  idFicha: u.idFicha != null ? String(u.idFicha) : undefined,
})

export async function loadUsers(): Promise<UserRecord[]> {
  return (await api.get<UsuarioApi[]>('/usuarios')).map(toRecord)
}

export interface NewUserInput {
  nombre: string
  apellido: string
  correo: string
  identificacion: string
  telefono: string
  password: string
  rol: Role
  programaFormacion: string
  idFicha: string
}

/** El administrador crea la cuenta ya activa. El rol Administrador se asigna después, editando. */
export async function createUser(input: NewUserInput): Promise<void> {
  await api.post('/usuarios', {
    nombre: input.nombre.trim(),
    apellido: input.apellido.trim(),
    correo: input.correo.trim(),
    identificacion: input.identificacion.trim(),
    telefono: input.telefono.trim() || undefined,
    password: input.password,
    rol: ROLE_TO_API[input.rol],
    programaFormacion: input.programaFormacion || undefined,
    idFicha: input.idFicha ? Number(input.idFicha) : undefined,
  })
}

export async function updateUser(user: UserRecord): Promise<void> {
  await api.patch(`/usuarios/${user.id}`, {
    nombre: user.nombre.trim(),
    apellido: user.apellido.trim(),
    correo: user.correo.trim(),
    identificacion: user.identificacion.trim() || undefined,
    telefono: user.telefono.trim(),
    rol: ROLE_TO_API[user.rol],
    estado: user.estado,
    programaFormacion: user.programaFormacion || undefined,
    idFicha: user.idFicha ? Number(user.idFicha) : undefined,
  })
}

export const setUserState = (id: string, estado: 'activo' | 'inactivo') => api.patch(`/usuarios/${id}`, { estado })

/** Datos del propio perfil. El correo solo lo cambia el administrador, por eso se envía solo si cambió. */
export async function updateOwnProfile(id: string, values: { nombre: string; apellido: string; telefono: string }, correo?: string): Promise<void> {
  await api.patch(`/usuarios/${id}`, { nombre: values.nombre.trim(), apellido: values.apellido.trim(), telefono: values.telefono.trim(), ...(correo ? { correo } : {}) })
}

export const updateOwnPhoto = (id: string, photo: string) => api.patch(`/usuarios/${id}`, { fotoPerfil: photo })

export const changeOwnPassword = (passwordActual: string, passwordNueva: string) =>
  api.patch('/usuarios/me/password', { passwordActual, passwordNueva })

/* ───────── Programas de formación ───────── */

interface ProgramaApi {
  id: number
  numeroFicha: string
  nombre: string
  nombreLabel: string
  tipo: string | null
  fechaInicio: string | null
  fechaFin: string | null
  estado: string
  aprendices: number
}

const toProgram = (p: ProgramaApi): Programa => ({
  id: String(p.id),
  nombre: p.nombre,
  nombreLabel: p.nombreLabel,
  numeroFicha: p.numeroFicha,
  nivel: p.tipo ?? 'Técnico',
  estado: p.estado === 'finalizado' ? 'finalizado' : 'en_ejecucion',
  fechaInicio: (p.fechaInicio ?? '').slice(0, 10),
  fechaFin: (p.fechaFin ?? '').slice(0, 10),
  finalizado: p.estado === 'finalizado',
  aprendices: p.aprendices,
})

export async function loadProgramOptions(): Promise<ProgramOption[]> {
  return api.get<ProgramOption[]>('/programas-formacion/opciones').catch(() => DEFAULT_PROGRAM_OPTIONS)
}

export async function loadPrograms(): Promise<Programa[]> {
  return (await api.get<ProgramaApi[]>('/programas-formacion')).map(toProgram)
}

const programBody = (p: Omit<Programa, 'id' | 'nombreLabel'>) => ({
  numeroFicha: p.numeroFicha.trim(),
  nombre: p.nombre,
  tipo: p.nivel,
  estado: p.estado,
  fechaInicio: p.fechaInicio || undefined,
  fechaFin: p.fechaFin || undefined,
  cantidadAprendices: p.aprendices,
})

export async function createProgram(p: Omit<Programa, 'id' | 'nombreLabel'>): Promise<Programa> {
  return toProgram(await api.post<ProgramaApi>('/programas-formacion', programBody(p)))
}

export async function updateProgram(id: string, p: Omit<Programa, 'id' | 'nombreLabel'>): Promise<Programa> {
  return toProgram(await api.patch<ProgramaApi>(`/programas-formacion/${id}`, programBody(p)))
}

export const deleteProgram = (id: string) => api.delete<void>(`/programas-formacion/${id}`)
