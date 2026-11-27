import { useState } from 'react'
import { Plus, Sprout } from 'lucide-react'
import { EmptyState, PageHeading, Toast } from '../components/ui'
import UnidadCard from '../components/territorio/UnidadCard'
import UnidadForm, { type UnidadFormValues } from '../components/territorio/UnidadForm'
import { RESPONSABLES, type UnidadProductiva } from '../data/territorio'

interface TerritorioProps {
  /** true cuando la URL es /unidades-productivas/nueva. */
  creating: boolean
  onNew: () => void
  onBackToList: () => void
  units: UnidadProductiva[]
  canCreate: boolean
  onUnitsChange: (units: UnidadProductiva[]) => void
  onOpenUnit: (unit: UnidadProductiva) => void
}

export default function Territorio({ creating, onNew, onBackToList, units, canCreate, onUnitsChange, onOpenUnit }: TerritorioProps) {
  const [toast, setToast] = useState('')

  const saveUnit = (values: UnidadFormValues) => {
    const owner = RESPONSABLES.find(u => u.id === values.responsableId)
    if (!owner) return
    const unit: UnidadProductiva = {
      id: `unit-${Date.now()}`,
      nombre: values.nombre.trim(),
      descripcion: values.descripcion.trim(),
      responsableId: owner.id,
      responsable: `${owner.nombre} ${owner.apellido}`,
      estado: values.estado,
      lotesCount: 0, sublotesCount: 0, cultivosActivos: 0, areaHa: 0,
    }
    onUnitsChange([...units, unit])
    onBackToList()
    setToast('Unidad guardada correctamente.')
    window.setTimeout(() => setToast(''), 3000)
  }

  if (creating) return <UnidadForm onCancel={onBackToList} onSubmit={saveUnit} />

  return (
    <div>
      <Toast message={toast} />
      <PageHeading
        title="Territorio y Cultivos"
        subtitle="Organiza la finca por unidades productivas. Dentro de cada unidad se registran sus lotes, sublotes y cultivos."
        action={canCreate && (
          <button onClick={onNew} className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] border-0 bg-deep px-[18px] text-[13px] font-bold text-white shadow-[0_4px_12px_rgba(21,115,62,0.16)]">
            <Plus size={15} /> Nueva unidad productiva
          </button>
        )}
      />

      <div className="grid grid-cols-[repeat(auto-fill,minmax(310px,1fr))] gap-[18px] max-sm:grid-cols-1">
        {units.map(unit => <UnidadCard key={unit.id} unit={unit} onOpen={() => onOpenUnit(unit)} />)}
        {units.length === 0 && (
          <div className="col-span-full">
            <EmptyState icon={<Sprout size={28} />} title="No se encontraron unidades productivas" />
          </div>
        )}
      </div>
    </div>
  )
}
