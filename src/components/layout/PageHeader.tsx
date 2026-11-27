import { useLocation } from 'react-router-dom'
import { useBreadcrumbState, type Crumb } from '../../lib/breadcrumb'
import { HOME, matchRoute, pathFor, routeChain } from '../../lib/routes'
import Breadcrumb from './Breadcrumb'

interface PageHeaderProps {
  /** Reemplaza el título calculado desde la configuración de rutas. */
  title?: string
  /** Reemplaza el breadcrumb generado automáticamente. */
  items?: Crumb[]
}

/**
 * Título de la pantalla con su breadcrumb debajo. Todo se genera desde la ruta actual (`lib/routes.ts`),
 * la pestaña activa (`useUrlTab`) y los niveles internos que registre cada pantalla.
 */
export default function PageHeader({ title, items }: PageHeaderProps) {
  const { pathname, search } = useLocation()
  const { dynamicLabel, tab, extra, reset } = useBreadcrumbState()
  const match = matchRoute(pathname)

  let crumbs: Crumb[] = items ?? []
  let heading = title ?? ''

  if (!items && match) {
    const chain = routeChain(match.route)
    crumbs = [
      { label: HOME.label, to: HOME.path },
      ...chain.map((r, i) => ({
        label: i === chain.length - 1 && dynamicLabel ? dynamicLabel : r.label,
        to: pathFor(r.key, match.params),
      })),
    ]
    if (tab) crumbs.push({ label: tab, to: pathname + search })
    crumbs.push(...extra)
    heading = title ?? match.route.title ?? match.route.label
  }

  return (
    <div className="min-w-0 flex-1">
      <div className="truncate font-display text-base font-bold leading-none text-slate-800">{heading}</div>
      <div className="mt-1"><Breadcrumb items={crumbs} onSamePage={reset} currentPath={pathname} /></div>
    </div>
  )
}
