import { Link } from 'react-router-dom'
import type { Crumb } from '../../lib/breadcrumb'

interface BreadcrumbProps {
  items: Crumb[]
  /** Se llama al pulsar un nivel que apunta a la pantalla actual (para volver a su vista principal). */
  onSamePage?: () => void
  currentPath?: string
}

const LINK = 'border-0 bg-transparent p-0 font-[inherit] text-slate-400 no-underline transition-colors hover:text-slate-600 hover:underline'

/** Ruta de navegación: los niveles anteriores son enlaces; el último es el texto de la pantalla actual. */
export default function Breadcrumb({ items, onSamePage, currentPath }: BreadcrumbProps) {
  return (
    <nav aria-label="Ruta de navegación" className="min-w-0">
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-1.5 p-0 text-[11px] leading-snug text-slate-400">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-x-1.5">
              {index > 0 && <span aria-hidden="true">/</span>}
              {last ? (
                <span aria-current="page" className="truncate font-medium text-slate-600">{item.label}</span>
              ) : item.onClick ? (
                <button type="button" onClick={item.onClick} className={LINK}>{item.label}</button>
              ) : (
                <Link
                  to={item.to ?? '/'}
                  onClick={() => { if (item.to && currentPath && item.to.split('?')[0] === currentPath) onSamePage?.() }}
                  className={LINK}
                >
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
