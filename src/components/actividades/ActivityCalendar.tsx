import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ESTADO_ACTIVIDAD, type Actividad } from '../../data/actividades'

export type CalendarRange = 'mes' | 'semana'

interface ActivityCalendarProps {
  activities: Actividad[]
  range: CalendarRange
  offset: number
  onRangeChange: (range: CalendarRange) => void
  onOffsetChange: (offset: number) => void
  onSelect: (activity: Actividad) => void
}

const iconButton = 'flex size-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white text-slate-600'
const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export default function ActivityCalendar({ activities, range, offset, onRangeChange, onOffsetChange, onSelect }: ActivityCalendarProps) {
  // Parte del mes (o la semana) actual; `offset` desplaza el período hacia atrás o adelante.
  const today = new Date()
  const baseDate = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const monthName = baseDate.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
  const firstWeekday = (new Date(baseDate.getFullYear(), baseDate.getMonth(), 1).getDay() + 6) % 7
  const mondayOffset = (today.getDay() + 6) % 7
  const weekFirstDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset + offset * 7)
  const days = range === 'mes'
    ? Array.from({ length: 42 }, (_, i) => new Date(baseDate.getFullYear(), baseDate.getMonth(), i - firstWeekday + 1))
    : Array.from({ length: 7 }, (_, i) => new Date(weekFirstDay.getFullYear(), weekFirstDay.getMonth(), weekFirstDay.getDate() + i))
  const weekLastDay = days[6]
  const weekLabel = weekFirstDay.getMonth() === weekLastDay.getMonth()
    ? `Semana ${weekFirstDay.getDate()}–${weekLastDay.getDate()} de ${weekLastDay.toLocaleDateString('es-CO', { month: 'long' })}`
    : `Semana ${weekFirstDay.getDate()} de ${weekFirstDay.toLocaleDateString('es-CO', { month: 'long' })} – ${weekLastDay.getDate()} de ${weekLastDay.toLocaleDateString('es-CO', { month: 'long' })}`

  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <button onClick={() => onOffsetChange(offset - 1)} aria-label="Período anterior" className={iconButton}><ChevronLeft size={15} /></button>
          <button onClick={() => onOffsetChange(offset + 1)} aria-label="Período siguiente" className={iconButton}><ChevronRight size={15} /></button>
          <div className="min-w-[150px] font-display font-bold capitalize text-slate-800">
            {range === 'mes' ? monthName : weekLabel}
          </div>
        </div>
        <div className="flex overflow-hidden rounded-lg border border-slate-200">
          {(['mes', 'semana'] as CalendarRange[]).map(option => (
            <button
              key={option}
              onClick={() => { onRangeChange(option); onOffsetChange(0) }}
              className={`border-0 px-[13px] py-[7px] text-[11px] font-bold capitalize ${range === option ? 'bg-deep text-white' : 'bg-white text-slate-500'}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
        {WEEKDAYS.map(d => <div key={d} className="p-[9px] text-center text-[10px] font-bold uppercase text-slate-400">{d}</div>)}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
          const dayActivities = activities.filter(a => a.fecha === key)
          const outside = range === 'mes' && day.getMonth() !== baseDate.getMonth()
          return (
            <div
              key={key + index}
              className={`p-2 ${range === 'mes' ? 'min-h-[102px]' : 'min-h-[260px]'} ${(index + 1) % 7 === 0 ? '' : 'border-r border-slate-200'} ${range === 'mes' && index < 35 ? 'border-b border-slate-200' : ''} ${outside ? 'bg-[#fafafa]' : 'bg-white'}`}
            >
              <div className={`mb-1.5 text-[11px] font-bold ${outside ? 'text-slate-300' : 'text-slate-600'}`}>{day.getDate()}</div>
              {dayActivities.map(activity => {
                const status = ESTADO_ACTIVIDAD[activity.estado]
                return (
                  <button
                    key={activity.id}
                    onClick={() => onSelect(activity)}
                    className="mb-1 w-full rounded-[5px] border-0 border-l-[3px] px-1.5 py-[5px] text-left"
                    style={{ background: status.bg, color: status.color, borderLeftColor: status.color }}
                  >
                    <div className="truncate text-[10px] font-bold">{activity.nombre}</div>
                    <div className="mt-0.5 text-[9px] opacity-80">{activity.hora}</div>
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}
