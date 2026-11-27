import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Info } from 'lucide-react'
import { moneyShort, type MetaProduccion } from '../../data/finanzas'
import { Field, FinanceHeading, Kpi, card, control, infoBox, primaryBtn, td, th } from './parts'

interface GoalsViewProps {
  goals: MetaProduccion[]
  /** Unidades productivas entre las que se define una meta. */
  units: { id: string; nombre: string }[]
  canDefine: boolean
  /** Guarda la meta en el backend; si falla lanza el error. */
  onDefine: (unitId: string, year: number, amount: number) => Promise<void>
}

const pct = (n: number, digits = 1) => n.toLocaleString('es-CO', { minimumFractionDigits: digits, maximumFractionDigits: digits })
const compact = 'h-8 min-w-[165px] rounded-lg border border-[#dce5df] bg-slate-50 pl-[9px] pr-7 text-[10.5px] text-slate-700 outline-none'
const MONTHS_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export default function GoalsView({ goals, units, canDefine, onDefine }: GoalsViewProps) {
  const thisYear = new Date().getFullYear()
  const [unit, setUnit] = useState('')
  const [year, setYear] = useState(thisYear)
  const [goalUnit, setGoalUnit] = useState(units[0]?.id ?? '')
  const [goalYear, setGoalYear] = useState(String(thisYear))
  const [goalAmount, setGoalAmount] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const goalUnits = [...new Set(goals.map(g => g.unidadProductiva))]
  const years = [...new Set([...goals.map(g => g.anio), thisYear])].sort((a, b) => b - a)
  // Si lo elegido no tiene meta, se muestra la primera disponible
  const goal = useMemo(() => goals.find(g => g.unidadProductiva === unit && g.anio === year) ?? goals.find(g => g.anio === year) ?? goals[0], [goals, unit, year])

  useEffect(() => { if (!goalUnit && units[0]) setGoalUnit(units[0].id) }, [units, goalUnit])

  const accumulated = goal?.ventasMensuales[goal.ventasMensuales.length - 1]?.acumulado ?? 0
  const progress = goal?.metaAnual ? (accumulated / goal.metaAnual) * 100 : 0
  const remaining = goal ? Math.max(0, goal.metaAnual - accumulated) : 0
  const onTrack = goal ? progress >= goal.esperadoFecha : false
  const today = new Date()

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const amount = Number(goalAmount.replace(/\./g, '').replace(',', '.'))
    if (!goalUnit) return setError('Elige la unidad productiva.')
    if (!(amount > 0)) return setError('Ingresa una meta en pesos mayor a cero.')
    setError('')
    setBusy(true)
    try {
      await onDefine(goalUnit, Number(goalYear), amount)
      setUnit(units.find(u => u.id === goalUnit)?.nombre ?? '')
      setYear(Number(goalYear))
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2600)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la meta.')
    }
    setBusy(false)
  }

  return (
    <>
      <FinanceHeading title="Metas de producción" subtitle="Seguimiento de la meta anual en pesos de cada unidad productiva, con las ventas del mes y el acumulado. Reemplaza el control en Excel." />

      {saved && <div role="status" className="fixed right-6 top-[78px] z-[1000] rounded-[9px] bg-brand-700 px-[15px] py-2.5 text-[11px] font-bold text-white">Meta anual guardada correctamente.</div>}

      {goal && (
        <>
          <div className="mb-4 grid grid-cols-4 gap-[13px] max-lg:grid-cols-2 max-sm:grid-cols-1">
            <Kpi label={`Meta anual ${goal.anio}`} value={moneyShort(goal.metaAnual)} note={`Unidad ${goal.unidadProductiva}`} />
            <Kpi label="Ventas acumuladas" value={moneyShort(accumulated)} note={goal.anio === thisYear ? `Enero al ${today.getDate()} de ${MONTHS_ES[today.getMonth()]}` : `Año ${goal.anio}`} color="#15803d" />
            <Kpi label="Avance" value={`${pct(progress)} %`} note={`Esperado: ${goal.esperadoFecha.toLocaleString('es-CO')} %`} />
            <Kpi label="Falta por vender" value={moneyShort(remaining)} note={`Hasta el 31 de diciembre de ${goal.anio}`} />
          </div>

          <section className={`${card} mb-4 p-[18px]`}>
            <div className="mb-[9px] flex justify-between gap-3 text-[11px] text-slate-600">
              <strong>{pct(progress)} % de la meta anual</strong>
              <span>Esperado a la fecha: {goal.esperadoFecha.toLocaleString('es-CO')} %</span>
            </div>
            <div className="relative h-3 rounded-full bg-slate-200">
              <span className="absolute inset-y-0 left-0 rounded-full bg-brand-600" style={{ width: `${Math.min(100, progress)}%` }} />
              <span className="absolute -top-[5px] h-[22px] w-0.5 -translate-x-px bg-brand-900" style={{ left: `${Math.min(100, goal.esperadoFecha)}%` }} />
            </div>
            <div className={`mt-[13px] rounded-lg px-[11px] py-[9px] text-[10.5px] font-semibold ${onTrack ? 'bg-brand-50 text-brand-800' : 'bg-[#fee7e7] text-[#b92f2f]'}`}>
              {onTrack ? 'Va por buen camino: el avance supera lo esperado a la fecha.' : 'Atención: el avance está por debajo de lo esperado a la fecha.'}
            </div>
          </section>
        </>
      )}

      {!goal && (
        <div className={`${card} mb-4 p-8 text-center text-[13px] text-slate-500`}>
          Aún no hay metas definidas.{canDefine ? ' Define la primera con el formulario.' : ' El administrador define la meta anual de cada unidad productiva.'}
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1.65fr)_minmax(280px,.7fr)] items-start gap-[15px] max-lg:grid-cols-1">
        <section className={`${card} overflow-hidden`}>
          <div className="flex flex-wrap items-start justify-between gap-[18px] border-b border-slate-200 px-[17px] py-[15px]">
            <div>
              <h2 className="m-0 font-display text-sm font-bold text-slate-900">Detalle mensual</h2>
              <p className="mb-0 mt-[5px] text-[10.5px] leading-snug text-slate-500">De esta meta depende la evaluación del instructor de la unidad. Las ventas son las de las cosechas de la unidad.</p>
            </div>
            <div className="flex flex-wrap items-end gap-[9px]">
              <label className="grid gap-1 text-[9.5px] font-bold text-slate-500">Unidad productiva
                <select value={goal?.unidadProductiva ?? ''} onChange={e => setUnit(e.target.value)} className={compact}>
                  {goalUnits.length === 0 && <option value="">Sin metas</option>}
                  {goalUnits.map(u => <option key={u}>{u}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-[9.5px] font-bold text-slate-500">Año
                <select value={goal?.anio ?? year} onChange={e => setYear(Number(e.target.value))} className={`${compact} !min-w-[92px]`}>
                  {years.map(y => <option key={y}>{y}</option>)}
                </select>
              </label>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-[11px]">
              <thead><tr>{['Mes', 'Ventas del mes', 'Ventas acumuladas', 'Meta anual', '% de avance'].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
              <tbody>
                {goal?.ventasMensuales.map(row => (
                  <tr key={row.mes} className="border-b border-slate-100">
                    <td className={`${td} font-bold text-slate-700`}>{row.mes}</td>
                    <td className={td}>{moneyShort(row.ventas)}</td>
                    <td className={`${td} font-bold text-brand-700`}>{moneyShort(row.acumulado)}</td>
                    <td className={td}>{moneyShort(goal.metaAnual)}</td>
                    <td className={td}>{pct(row.avance)} %</td>
                  </tr>
                ))}
                {(!goal || goal.ventasMensuales.length === 0) && <tr><td colSpan={5} className="px-3 py-8 text-center text-xs text-slate-400">Sin ventas registradas en este período.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        {canDefine && (
          <form onSubmit={save} className={`${card} p-[18px]`}>
            <h2 className="m-0 font-display text-sm font-bold text-slate-900">Definir meta anual</h2>
            <div className="mt-[15px] grid gap-[13px]">
              <Field label="Unidad productiva *">
                <select value={goalUnit} onChange={e => setGoalUnit(e.target.value)} className={control}>
                  {units.length === 0 && <option value="">Crea una unidad en Territorio</option>}
                  {units.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                </select>
              </Field>
              <Field label="Año *" help="Número de 4 dígitos.">
                <input required pattern="\d{4}" value={goalYear} onChange={e => setGoalYear(e.target.value)} className={control} />
              </Field>
              <Field label="Meta en pesos *" help="Si ya existe una meta para esa unidad y año, se actualiza.">
                <input required value={goalAmount} onChange={e => setGoalAmount(e.target.value)} placeholder="Ej.: 14.500.000" className={control} />
              </Field>
            </div>
            <div className={infoBox}><Info size={15} className="shrink-0" /><span>Solo el administrador define las metas.</span></div>
            {error && <div role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</div>}
            <button type="submit" disabled={busy} className={`${primaryBtn} mt-3.5 w-full disabled:opacity-60`}>{busy ? 'Guardando...' : 'Guardar meta'}</button>
          </form>
        )}
      </div>
    </>
  )
}
