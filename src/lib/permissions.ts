import type { Role } from '../data/mock'

/**
 * Los permisos NO se definen aquí: viven en la base de datos (tablas rol_permisos y usuario_permisos)
 * y el backend los entrega con GET /permisos/mios al iniciar sesión. Este archivo solo nombra las claves
 * que existen (para que un error de escritura no compile) y da el helper `can`.
 */
export type PermissionKey =
  | 'usuarios.ver' | 'usuarios.crear' | 'usuarios.editar' | 'usuarios.eliminar'
  | 'territorio.ver' | 'territorio.crear' | 'territorio.editar' | 'territorio.eliminar'
  | 'actividades.ver' | 'actividades.crear' | 'actividades.editar'
  | 'inventario.ver' | 'inventario.crear' | 'inventario.editar' | 'inventario.eliminar'
  | 'produccion.ver' | 'produccion.crear' | 'produccion.editar' | 'produccion.eliminar'
  | 'ventas.ver' | 'ventas.crear' | 'ventas.editar' | 'ventas.eliminar'
  | 'finanzas.ver' | 'finanzas.crear' | 'finanzas.definir_metas'
  | 'sensores.ver' | 'sensores.tipos' | 'sensores.gestionar'
  | 'wiki.ver' | 'wiki.crear' | 'wiki.editar' | 'wiki.eliminar'
  | 'fitosanitario.ver' | 'fitosanitario.crear' | 'fitosanitario.editar' | 'fitosanitario.eliminar' | 'fitosanitario.aprobar'
  | 'reportes.ver'

export type Can = (key: PermissionKey) => boolean

/** Sin permisos cargados todo está denegado (falla cerrado). */
export const NO_PERMISSIONS: Can = () => false

export const makeCan = (keys: Iterable<string>): Can => {
  const granted = new Set(keys)
  return key => granted.has(key)
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrador',
  aprendiz: 'Aprendiz',
  productor: 'Encargado técnico',
}
