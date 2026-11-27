export type ControlTab = 'incidencias' | 'tratamientos' | 'aprobaciones'

const TABS: { id: ControlTab; label: string }[] = [
  { id: 'incidencias', label: 'Contingencias' },
  { id: 'tratamientos', label: 'Tratamientos' },
  { id: 'aprobaciones', label: 'Aprobaciones' },
]

interface ControlTabsProps {
  active: ControlTab
  onChange: (tab: ControlTab) => void
}

/** Pestañas de la sección de control fitosanitario. */
export default function ControlTabs({ active, onChange }: ControlTabsProps) {
  return (
    <nav aria-label="Secciones de control fitosanitario" className="mb-[22px] flex gap-6 overflow-x-auto border-b border-slate-200">
      {TABS.map(tab => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          aria-current={active === tab.id ? 'page' : undefined}
          className={`whitespace-nowrap border-0 border-b-2 bg-transparent px-0.5 pb-[11px] text-xs ${active === tab.id ? 'border-deep font-bold text-deep' : 'border-transparent font-semibold text-slate-500'}`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
