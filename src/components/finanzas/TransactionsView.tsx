import { useState } from 'react'
import { Info, Plus, RefreshCw } from 'lucide-react'
import { DEFAULT_FROM, DEFAULT_TO, formatDate, formatDateTime, moneyShort, type Transaccion } from '../../data/finanzas'
import { Badge, DateFilterHeader, FinanceHeading, Kpi, SelectFilterHeader, card, infoBox, primaryBtn, secondaryBtn, td, th } from './parts'

interface TransactionsViewProps {
  transactions: Transaccion[]
  canCreate: boolean
  onNew: () => void
  /** Genera las transacciones de ventas, compras y actividades; devuelve el mensaje con el resultado. */
  onGenerate: () => Promise<string>
}

const ORIGIN_LABELS = { venta: 'Automática · venta', actividad: 'Automática · actividad', compra: 'Automática · compra', manual: 'Manual' }

export default function TransactionsView({ transactions, canCreate, onNew, onGenerate }: TransactionsViewProps) {
  const [notice, setNotice] = useState('')
  const [generating, setGenerating] = useState(false)
  const generate = async () => {
    setGenerating(true)
    try {
      setNotice(await onGenerate())
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'No se pudieron generar las transacciones.')
    }
    setGenerating(false)
  }
  const [type, setType] = useState('todos')
  const [category, setCategory] = useState('todas')
  const [from, setFrom] = useState(DEFAULT_FROM)
  const [to, setTo] = useState(DEFAULT_TO)
  const [user, setUser] = useState('todos')
  const [origin, setOrigin] = useState('todos')
  const [open, setOpen] = useState<string | null>(null)

  const categories = [...new Set(transactions.map(t => t.categoria))]
  const users = [...new Set(transactions.map(t => t.usuario))]
  const filtered = transactions.filter(t => {
    const date = t.fechaHora.slice(0, 10)
    return (
      (type === 'todos' || t.tipo === type) &&
      (category === 'todas' || t.categoria === category) &&
      (!from || date >= from) && (!to || date <= to) &&
      (user === 'todos' || t.usuario === user) &&
      (origin === 'todos' || (origin === 'automatica' ? t.origen !== 'manual' : t.origen === 'manual'))
    )
  })

  const income = filtered.filter(t => t.tipo === 'ingreso').reduce((s, t) => s + t.monto, 0)
  const expense = filtered.filter(t => t.tipo === 'egreso').reduce((s, t) => s + t.monto, 0)
  const automatic = filtered.filter(t => t.origen !== 'manual').length
  const hasFilters = type !== 'todos' || category !== 'todas' || from !== DEFAULT_FROM || to !== DEFAULT_TO || user !== 'todos' || origin !== 'todos'
  const clear = () => { setType('todos'); setCategory('todas'); setFrom(DEFAULT_FROM); setTo(DEFAULT_TO); setUser('todos'); setOrigin('todos'); setOpen(null) }

  const header = (key: string, label: string, value: string, onChange: (v: string) => void, options: { value: string; label: string }[]) => (
    <SelectFilterHeader label={label} value={value} options={options} open={open === key} onToggle={() => setOpen(o => (o === key ? null : key))} onClose={() => setOpen(null)} onChange={onChange} />
  )

  return (
    <>
      <FinanceHeading
        title="Finanzas"
        subtitle="Ingresos y egresos de la finca. Las ventas, las compras de insumos y la mano de obra de las actividades se generan con un botón; lo demás se agrega a mano."
        action={canCreate ? (
          <div className="flex flex-wrap gap-2">
            <button onClick={generate} disabled={generating} className={`${secondaryBtn} disabled:opacity-60`}><RefreshCw size={14} className={generating ? 'animate-spin' : ''} /> {generating ? 'Generando...' : 'Generar transacciones automáticas'}</button>
            <button onClick={onNew} className={primaryBtn}><Plus size={15} /> Registrar transacción</button>
          </div>
        ) : undefined}
      />

      {notice && <div role="status" className="mb-4 rounded-[9px] border border-sky-200 bg-sky-100 px-3.5 py-2.5 text-[11px] font-semibold text-sky-800">{notice}</div>}

      <div className="mb-4 grid grid-cols-4 gap-[13px] max-lg:grid-cols-2 max-sm:grid-cols-1">
        <Kpi label="Ingresos" value={moneyShort(income)} color="#15803d" />
        <Kpi label="Egresos" value={moneyShort(expense)} color="#b92f2f" />
        <Kpi label="Balance" value={moneyShort(income - expense)} />
        <Kpi label="Automáticas" value={`${automatic} de ${filtered.length} transacciones`} small />
      </div>

      <section className={`${card} relative`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] border-collapse text-[11px]">
            <thead>
              <tr>
                <DateFilterHeader from={from} to={to} open={open === 'date'} onToggle={() => setOpen(o => (o === 'date' ? null : 'date'))} onClose={() => setOpen(null)} onApply={(f, t) => { setFrom(f); setTo(t) }} />
                {header('type', 'Tipo', type, setType, [{ value: 'todos', label: 'Todos' }, { value: 'ingreso', label: 'Ingreso' }, { value: 'egreso', label: 'Egreso' }])}
                {header('category', 'Categoría', category, setCategory, [{ value: 'todas', label: 'Todas' }, ...categories.map(v => ({ value: v, label: v }))])}
                <th className={th}>Descripción</th>
                <th className={th}>Monto</th>
                {header('origin', 'Origen', origin, setOrigin, [{ value: 'todos', label: 'Todos' }, { value: 'automatica', label: 'Automática' }, { value: 'manual', label: 'Manual' }])}
                {header('user', 'Usuario', user, setUser, [{ value: 'todos', label: 'Todos' }, ...users.map(v => ({ value: v, label: v }))])}
                <th className={th}>Relacionado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className={td}>{formatDateTime(t.fechaHora)}</td>
                  <td className={td}>{t.tipo === 'ingreso' ? <Badge label="Ingreso" bg="#dcfce7" color="#166534" /> : <Badge label="Egreso" bg="#fee7e7" color="#b92f2f" />}</td>
                  <td className={td}>{t.categoria}</td>
                  <td className={`${td} min-w-[250px] font-semibold text-slate-700`}>{t.descripcion}</td>
                  <td className={`${td} whitespace-nowrap text-right font-extrabold ${t.tipo === 'ingreso' ? 'text-brand-700' : 'text-[#b92f2f]'}`}>
                    {t.tipo === 'ingreso' ? `+ ${moneyShort(t.monto)}` : `– ${moneyShort(t.monto)}`}
                  </td>
                  <td className={td}>
                    <Badge label={ORIGIN_LABELS[t.origen]} bg={t.origen === 'manual' ? '#f1f5f9' : '#e7f0f5'} color={t.origen === 'manual' ? '#64748b' : '#365f78'} />
                  </td>
                  <td className={`${td} whitespace-nowrap`}>{t.usuario}</td>
                  <td className={`${td} whitespace-nowrap`}>{t.relacionado}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={8} className="px-3 py-10 text-center text-xs text-slate-400">No hay transacciones con estos filtros.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap justify-between gap-4 border-t border-slate-200 px-3.5 py-3 text-[10.5px] text-slate-500">
          <span>Del {formatDate(from)} al {formatDate(to)} · {filtered.length} transacciones</span>
          <span className="inline-flex items-center gap-3.5">
            <span>Las ventas anuladas no generan transacción.</span>
            {hasFilters && <button type="button" onClick={clear} className="border-0 bg-transparent p-0 text-[10.5px] font-bold text-deep underline">Limpiar filtros</button>}
          </span>
        </div>
      </section>

      <div className={infoBox}>
        <Info size={15} className="shrink-0" />
        <span>Las transacciones automáticas no se editan aquí: se corrigen desde su venta, compra o actividad para que los saldos sigan cuadrando.</span>
      </div>
    </>
  )
}
