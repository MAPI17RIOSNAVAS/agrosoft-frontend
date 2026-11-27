import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { STATUS_VENTA, dateLabel, money, number2, type Venta } from '../../data/produccion'
import { Card, Kpi, SaleBadge, SalesDateFilterHeader, SalesFilterHeader, TD, TH, linkBtn } from './parts'

interface SalesListProps {
  sales: Venta[]
  admin: boolean
  onOpen: (sale: Venta) => void
}

export default function SalesList({ sales, admin, onOpen }: SalesListProps) {
  const [client, setClient] = useState('todos')
  const [product, setProduct] = useState('todos')
  const [status, setStatus] = useState('todos')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const filtered = sales.filter(v =>
    (client === 'todos' || v.cliente === client) &&
    (product === 'todos' || v.lineas.some(l => l.producto === product)) &&
    (status === 'todos' || v.estado === status) &&
    (!from || v.fecha >= from) &&
    (!to || v.fecha <= to),
  )

  const active = sales.filter(v => v.estado !== 'anulada')
  const total = active.reduce((s, v) => s + v.total, 0)
  const receivable = active.reduce((s, v) => s + v.total - v.pagado, 0)
  const profit = active.reduce((s, v) => s + v.total - v.costo, 0)
  const kg = active.reduce((s, v) => s + v.cantidad, 0)

  return (
    <>
      <div className="mb-[15px] grid grid-cols-[repeat(auto-fit,minmax(175px,1fr))] gap-[11px]">
        <Kpi label="Ventas del mes" value={money(total)} />
        <Kpi label="Por cobrar" value={money(receivable)} color="#d97706" />
        {admin && <Kpi label="Utilidad del mes" value={money(profit)} color="#15733e" />}
        <Kpi label="Kg vendidos" value={`${number2(kg)} kg`} />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-[11px]">
            <thead>
              <tr>
                <SalesDateFilterHeader from={from} to={to} onChange={(f, t) => { setFrom(f); setTo(t) }} />
                <th className={TH}>Factura</th>
                <SalesFilterHeader label="Cliente" value={client} options={[...new Set(sales.map(v => v.cliente))]} onChange={setClient} />
                <SalesFilterHeader label="Productos" value={product} options={[...new Set(sales.flatMap(v => v.lineas.map(l => l.producto)))]} onChange={setProduct} />
                <th className={TH}>Cantidad</th>
                <th className={TH}>Total</th>
                <SalesFilterHeader label="Estado" value={status} options={Object.entries(STATUS_VENTA).map(([value, c]) => ({ value, label: c.label }))} onChange={setStatus} />
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => (
                <tr key={v.id} onClick={() => onOpen(v)} className="cursor-pointer hover:bg-slate-50">
                  <td className={TD}>{dateLabel(v.fecha)}</td>
                  <td className={TD}><button className={linkBtn} onClick={e => { e.stopPropagation(); onOpen(v) }}>{v.factura}</button></td>
                  <td className={TD}><strong>{v.cliente}</strong></td>
                  <td className={TD}>{v.lineas.map(l => l.producto).join(', ')}</td>
                  <td className={`${TD} text-right`}>{number2(v.cantidad)} kg</td>
                  <td className={`${TD} text-right`}><strong>{money(v.total)}</strong></td>
                  <td className={TD}><SaleBadge status={v.estado} /></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="px-3 py-10 text-center text-xs text-slate-400">No hay ventas con estos filtros.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-[15px] flex items-center gap-2 rounded-[9px] border border-sky-200 bg-sky-100 p-3 text-[11px] text-sky-800">
        <CheckCircle2 size={15} /> La utilidad (precio de venta menos costo de producción) solo la ve el administrador.
      </div>
    </>
  )
}
