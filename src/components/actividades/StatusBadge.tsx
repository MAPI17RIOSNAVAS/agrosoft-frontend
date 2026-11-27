import { ESTADO_ACTIVIDAD, type ActividadEstado } from '../../data/actividades'

export default function StatusBadge({ estado }: { estado: ActividadEstado }) {
  const { label, bg, color } = ESTADO_ACTIVIDAD[estado]
  return (
    <span className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-[9px] py-[5px] text-[10px] font-bold" style={{ background: bg, color }}>
      {label}
    </span>
  )
}
