import type { Role } from '../data/mock'

export type ModuleKey =
  | 'users' | 'territory' | 'activities' | 'inventory' | 'production'
  | 'sales' | 'finance' | 'sensors' | 'wiki' | 'phytosanitary' | 'reports'

const MODULES_BY_ROLE: Record<Role, ModuleKey[]> = {
  admin: ['users', 'territory', 'activities', 'inventory', 'production', 'sales', 'finance', 'sensors', 'wiki', 'phytosanitary', 'reports'],
  productor: ['territory', 'activities', 'inventory', 'production', 'sales', 'sensors', 'wiki', 'phytosanitary', 'reports'],
  aprendiz: ['territory', 'activities', 'inventory', 'production', 'sensors', 'wiki', 'phytosanitary'],
}

export const canView = (role: Role, module: ModuleKey) => MODULES_BY_ROLE[role].includes(module)

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrador',
  aprendiz: 'Aprendiz',
  productor: 'Encargado técnico',
}

const TECHNICAL_WRITABLE: ModuleKey[] = ['territory', 'activities', 'inventory', 'production', 'sales', 'wiki', 'phytosanitary', 'reports']

/** Crear/editar: administrador en todos sus módulos, encargado técnico en los editables, aprendiz nunca. */
export const canWrite = (role: Role, module: ModuleKey) => {
  if (role === 'admin') return canView(role, module)
  if (role === 'productor') return TECHNICAL_WRITABLE.includes(module)
  return false
}
