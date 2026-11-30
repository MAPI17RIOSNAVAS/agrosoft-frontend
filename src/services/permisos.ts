import { api } from '../lib/api'

/** Claves de permiso del usuario autenticado (las de su rol más las propias), desde el backend. */
export const loadMyPermissions = async () => (await api.get<{ rol: string; permisos: string[] }>('/permisos/mios')).permisos

/* ───────── Administración de permisos (pantalla de casillas, solo administrador) ───────── */

export interface PermissionDef { id: number; modulo: string; accion: string; clave: string }
export interface RolePermissions { id: number; nombre: string; editable: boolean; permisos: string[] }
export interface PermissionMatrix { permisos: PermissionDef[]; roles: RolePermissions[] }
export interface UserPermissions {
  usuario: { id: number; nombre: string; apellido: string; rol: string | null }
  /** Los que tiene por su rol (no se quitan desde aquí). */
  delRol: string[]
  /** Los que se le dieron a él en particular. */
  propios: string[]
}

export const loadPermissionMatrix = () => api.get<PermissionMatrix>('/permisos/matriz')
export const saveRolePermissions = (rolId: number, claves: string[]) => api.put(`/permisos/roles/${rolId}`, { claves })
export const loadUserPermissions = (userId: string) => api.get<UserPermissions>(`/permisos/usuarios/${userId}`)
export const saveUserPermissions = (userId: string, claves: string[]) => api.put(`/permisos/usuarios/${userId}`, { claves })
