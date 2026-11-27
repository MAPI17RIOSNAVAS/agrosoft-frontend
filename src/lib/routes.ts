import { matchPath } from 'react-router-dom'

/**
 * Configuración central de rutas.
 *
 * - `label`: nombre visible en el breadcrumb.
 * - `title`: título de la pantalla en el encabezado (por defecto, `label`).
 * - `parent`: ruta de la que cuelga; el breadcrumb se arma recorriendo esta cadena.
 * - `redirectTo`: ruta "contenedora" que solo redirige a otra (p. ej. un grupo del menú).
 *
 * Para agregar una pantalla nueva, agrega una entrada aquí (ver README del breadcrumb en la respuesta).
 */
export interface RouteConfig {
  key: string
  path: string
  label: string
  title?: string
  parent?: string
  redirectTo?: string
}

export const HOME = { label: 'Inicio', path: '/' }

// El orden importa: las rutas más específicas (p. ej. «nueva») van antes que las dinámicas (:id).
export const ROUTES: RouteConfig[] = [
  { key: 'dashboard', path: '/dashboard', label: 'Dashboard' },

  { key: 'unidades', path: '/unidades-productivas', label: 'Unidades Productivas' },
  { key: 'unidades-nueva', path: '/unidades-productivas/nueva', label: 'Nueva unidad', title: 'Nueva unidad productiva', parent: 'unidades' },
  { key: 'detalle-unidad', path: '/unidades-productivas/:id', label: 'Detalle', title: 'Detalle de Unidad', parent: 'unidades' },

  { key: 'actividades', path: '/actividades', label: 'Actividades' },

  { key: 'control', path: '/control-fitosanitario', label: 'Control fitosanitario', redirectTo: '/control-fitosanitario/contingencias' },
  { key: 'incidencias', path: '/control-fitosanitario/contingencias', label: 'Contingencias', parent: 'control' },
  { key: 'tratamientos', path: '/control-fitosanitario/tratamientos', label: 'Tratamientos', parent: 'control' },
  { key: 'aprobaciones', path: '/control-fitosanitario/aprobaciones', label: 'Aprobaciones', parent: 'control' },

  { key: 'sensores', path: '/sensores', label: 'Sensores IoT' },
  { key: 'inventario', path: '/inventario', label: 'Inventario' },
  { key: 'cosechas', path: '/produccion', label: 'Producción y cosecha' },
  { key: 'ventas', path: '/ventas', label: 'Ventas' },
  { key: 'finanzas', path: '/finanzas', label: 'Finanzas' },
  { key: 'usuarios', path: '/usuarios', label: 'Usuarios' },
  { key: 'wiki', path: '/wiki-epa', label: 'Wiki EPA' },
  { key: 'reportes', path: '/reportes', label: 'Reportes' },

  { key: 'perfil', path: '/mi-perfil', label: 'Mi Perfil' },
  { key: 'configuracion', path: '/configuracion', label: 'Configuración' },
  { key: 'notificaciones', path: '/notificaciones', label: 'Notificaciones' },
]

export const DEFAULT_ROUTE_KEY = 'dashboard'

/** Opción del menú lateral que se resalta para cada pantalla interna. */
export const NAV_ALIAS: Record<string, string> = {
  incidencias: 'tratamientos',
  aprobaciones: 'tratamientos',
  'unidades-nueva': 'unidades',
  'detalle-unidad': 'unidades',
}

export const getRoute = (key: string) => ROUTES.find(r => r.key === key)

/** Construye la URL de una ruta reemplazando sus parámetros (`:id`). */
export function pathFor(key: string, params: Record<string, string> = {}) {
  const route = getRoute(key)
  if (!route) return '/' + DEFAULT_ROUTE_KEY
  return route.path.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(params[name] ?? ''))
}

export function matchRoute(pathname: string) {
  for (const route of ROUTES) {
    const match = matchPath({ path: route.path, end: true }, pathname)
    if (match) return { route, params: match.params as Record<string, string> }
  }
  return null
}

/** Cadena de rutas desde la raíz hasta la actual (para el breadcrumb). */
export function routeChain(route: RouteConfig): RouteConfig[] {
  const chain: RouteConfig[] = []
  let current: RouteConfig | undefined = route
  while (current) {
    chain.unshift(current)
    current = current.parent ? getRoute(current.parent) : undefined
  }
  return chain
}
