import { api, setToken } from '../lib/api'
import type { Role, User } from '../data/mock'
import type { RegisterData } from '../pages/login/RegisterForm'

interface UsuarioApi {
  id: number | string
  nombre: string
  apellido: string
  correo: string
  telefono?: string | null
  identificacion?: string | null
  rol: 'ADMINISTRADOR' | 'ENCARGADO_TECNICO' | 'APRENDIZ' | null
  fotoPerfil?: string | null
}

const ROLE_FROM_API: Record<string, Role> = { ADMINISTRADOR: 'admin', ENCARGADO_TECNICO: 'productor', APRENDIZ: 'aprendiz' }
const ROLE_TO_API: Record<Role, string> = { admin: 'ADMINISTRADOR', productor: 'ENCARGADO_TECNICO', aprendiz: 'APRENDIZ' }
const PROGRAM_TO_API: Record<string, string> = { 'Análisis y desarrollo de software': 'ADSO', Agricultores: 'AGRICULTORES' }

const toUser = (u: UsuarioApi): User => ({
  id: String(u.id),
  nombre: u.nombre,
  apellido: u.apellido,
  correo: u.correo,
  rol: ROLE_FROM_API[u.rol ?? ''] ?? 'aprendiz',
  password: '',
  telefono: u.telefono ?? undefined,
  identificacion: u.identificacion ?? undefined,
  avatar: u.fotoPerfil ?? undefined,
})

export async function login(correo: string, password: string): Promise<User> {
  const res = await api.post<{ token: string; usuario: UsuarioApi }>('/auth/login', { email: correo, password })
  setToken(res.token)
  return toUser(res.usuario)
}

export async function register(data: RegisterData): Promise<void> {
  await api.post('/auth/register', {
    nombre: data.nombre,
    apellido: data.apellido,
    identificacion: data.identificacion,
    correo: data.correo,
    telefono: data.telefono || undefined,
    password: data.password,
    rol: ROLE_TO_API[data.rol as Role],
    programaFormacion: data.programaFormacion ? PROGRAM_TO_API[data.programaFormacion] : undefined,
    idFicha: data.idFicha ? Number(data.idFicha) : undefined,
    fotoPerfil: data.avatar,
  })
}

/** Confirma el correo con el código de 6 caracteres; la cuenta pasa a activa. */
export const verifyEmail = (correo: string, codigo: string) => api.post<{ mensaje: string }>('/auth/verificar-correo', { correo, codigo })
export const resendVerificationCode = (correo: string) => api.post<{ mensaje: string }>('/auth/reenviar-codigo', { correo })

export const forgotPassword = (email: string) => api.post<{ mensaje: string }>('/auth/forgot-password', { email })
export const resetPassword = (token: string, passwordNueva: string) => api.post('/auth/reset-password', { token, passwordNueva })
export const logout = () => setToken(null)
