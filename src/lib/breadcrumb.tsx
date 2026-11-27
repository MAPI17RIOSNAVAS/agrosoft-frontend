import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Un nivel del breadcrumb. Sin `to` ni `onClick` se muestra como texto. */
export interface Crumb {
  label: string
  to?: string
  onClick?: () => void
}

interface BreadcrumbState {
  /** Texto del último nivel de la ruta (p. ej. el nombre de la unidad en lugar de «Detalle»). */
  dynamicLabel?: string
  /** Pestaña activa. */
  tab?: string
  /** Niveles internos de la pantalla (formularios, detalles) que no son rutas. */
  extra: Crumb[]
  /** Vuelve la pantalla a su vista principal. */
  reset?: () => void
}

interface BreadcrumbContextValue extends BreadcrumbState {
  setDynamicLabel: (label?: string) => void
  setTab: (label?: string) => void
  setExtra: (crumbs: Crumb[], reset?: () => void) => void
}

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null)

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BreadcrumbState>({ extra: [] })

  const value = useMemo<BreadcrumbContextValue>(() => ({
    ...state,
    setDynamicLabel: dynamicLabel => setState(s => (s.dynamicLabel === dynamicLabel ? s : { ...s, dynamicLabel })),
    setTab: tab => setState(s => (s.tab === tab ? s : { ...s, tab })),
    setExtra: (extra, reset) => setState(s => ({ ...s, extra, reset })),
  }), [state])

  return <BreadcrumbContext.Provider value={value}>{children}</BreadcrumbContext.Provider>
}

export function useBreadcrumbState() {
  const ctx = useContext(BreadcrumbContext)
  if (!ctx) throw new Error('useBreadcrumbState debe usarse dentro de <BreadcrumbProvider>')
  return ctx
}

/** Cambia el texto del último nivel de la ruta (rutas con parámetros dinámicos). */
export function useBreadcrumbLabel(label?: string) {
  const { setDynamicLabel } = useBreadcrumbState()
  useEffect(() => {
    setDynamicLabel(label)
    return () => setDynamicLabel(undefined)
  }, [label]) // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Registra niveles internos de una pantalla (formularios, detalles).
 * `reset` se llama cuando el usuario pulsa un nivel anterior que apunta a esta misma pantalla.
 */
export function useBreadcrumbExtra(crumbs: Crumb[], reset?: () => void) {
  const { setExtra } = useBreadcrumbState()
  const latest = useRef({ crumbs, reset })
  latest.current = { crumbs, reset }
  const key = crumbs.map(c => c.label).join('|')

  useEffect(() => {
    const { crumbs: current } = latest.current
    setExtra(current.map(c => ({ ...c, onClick: c.onClick && (() => latest.current.crumbs.find(x => x.label === c.label)?.onClick?.()) })), () => latest.current.reset?.())
    return () => setExtra([])
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Pestañas sincronizadas con la URL (`?tab=`): el botón «atrás» y los enlaces funcionan,
 * y la pestaña activa se agrega al breadcrumb.
 */
export function useUrlTab<T extends string>(tabs: readonly { id: T; label: string; crumb?: string }[], fallback: T) {
  const [params, setParams] = useSearchParams()
  const { setTab } = useBreadcrumbState()
  const requested = params.get('tab')
  const active = (tabs.find(t => t.id === requested)?.id ?? fallback) as T
  const found = tabs.find(t => t.id === active)
  const label = found?.crumb ?? found?.label

  useEffect(() => {
    setTab(label)
    return () => setTab(undefined)
  }, [label]) // eslint-disable-line react-hooks/exhaustive-deps

  const setActive = (id: T) => {
    const next = new URLSearchParams(params)
    next.set('tab', id)
    setParams(next)
  }
  return [active, setActive] as const
}
