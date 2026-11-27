import { useState } from 'react'
import { ArrowLeftRight, Pencil } from 'lucide-react'
import { formatDate, money, num, type InventoryItem } from '../../data/inventario'
import { Calc, DetailHeader, Field, FactList, Help, SimpleTable, card, inputClass, primaryBtn, secondaryBtn, sectionTitle, subcopy } from './parts'

interface DetailProps {
  item: InventoryItem
  canEdit: boolean
  onEdit: () => void
}

export function SupplyDetail({ item, canEdit, canCreate, onEdit, onMovement, onReservations }: DetailProps & { canCreate: boolean; onMovement: () => void; onReservations: () => void }) {
  const available = item.stockUse - item.reserved
  const inventoryValue = item.stockPresentations * item.presentationPrice
  const priceUse = item.presentationPrice / item.conversionFactor

  return (
    <div>
      <DetailHeader
        title={item.name}
        badges={['Activo', 'Insumo']}
        subtitle={`${item.category} · ${item.warehouse} · ${item.supplier}`}
        actions={<>
          {canEdit && <button onClick={onEdit} className={secondaryBtn}><Pencil size={13} /> Editar</button>}
          {canCreate && <button onClick={onMovement} className={primaryBtn}><ArrowLeftRight size={13} /> Registrar movimiento</button>}
        </>}
      />
      <div className="mb-[15px] grid grid-cols-4 gap-[11px] max-lg:grid-cols-2 max-sm:grid-cols-1">
        {([
          ['Stock', `${num(item.stockPresentations)} ${item.presentation.toLowerCase()}s · ${num(item.stockUse)} ${item.useUnit}`],
          ['Disponible', `${num(available)} ${item.useUnit}`],
          ['Precio de uso', money(priceUse)],
          ['Valor del inventario', money(inventoryValue)],
        ] as const).map(([label, value]) => (
          <div key={label} className={`${card} px-4 py-3.5`}>
            <div className="mb-[5px] text-[10.5px] text-slate-400">{label}</div>
            <strong className="font-display text-xl text-slate-900">{value}</strong>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(300px,0.65fr)] items-start gap-[15px] max-lg:grid-cols-1">
        <main className="flex flex-col gap-[15px]">
          <section className={`${card} p-[18px]`}>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <h2 className={`${sectionTitle} !mb-0`}>Movimientos (kárdex)</h2>
              <div className="flex gap-[7px]"><input type="date" className={`${inputClass} !h-[34px] !w-[130px] !text-[10px]`} /><input type="date" className={`${inputClass} !h-[34px] !w-[130px] !text-[10px]`} /></div>
            </div>
            <SimpleTable headers={['Fecha', 'Tipo', 'Detalle', 'Origen → destino']} rows={[
              ['08/11/2026', 'Entrada', '+ 4 bultos · Compra', 'Agroinsumos → Bodega principal'],
              ['05/11/2026', 'Salida', '- 2.500 g · Actividad de campo', 'Bodega principal → Pancoger'],
              ['02/11/2026', 'Ajuste', '+ 500 g · Conteo físico', 'Bodega principal'],
            ]} />
          </section>
          <section className={`${card} p-[18px]`}>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <h2 className={`${sectionTitle} !mb-0`}>Reservas activas</h2>
              <button onClick={onReservations} className={secondaryBtn}>Ver reservas</button>
            </div>
            <SimpleTable headers={['Actividad', 'Cantidad', 'Fecha', 'Estado']} rows={[
              ['Fertilización Lote 1', `1.500 ${item.useUnit}`, '12/11/2026', 'Activa'],
              ['Control preventivo', `1.000 ${item.useUnit}`, '14/11/2026', 'Activa'],
            ]} />
          </section>
        </main>

        <aside className="flex flex-col gap-[15px]">
          <section className={`${card} p-[18px]`}>
            <h2 className={sectionTitle}>Stock</h2>
            <div className="mb-[9px] mt-[18px] flex h-3 overflow-hidden rounded-full bg-slate-200">
              <span style={{ width: `${(available / item.stockUse) * 100}%` }} className="bg-brand-600" />
              <span className="flex-1 bg-amber-500" />
            </div>
            <div className={subcopy}>Disponible {num(available)} · Reservado {num(item.reserved)} · Mínimo {num(item.minimum)} {item.useUnit}</div>
          </section>
          <section className={`${card} p-[18px]`}>
            <h2 className={sectionTitle}>Presentación y conversión</h2>
            <FactList items={[
              ['Presentación', `${item.presentation} de ${num(item.presentationQuantity)} ${item.presentationUnit}`],
              ['Unidad de uso', item.useUnit],
              ['Factor', `1 ${item.presentation.toLowerCase()} = ${num(item.conversionFactor)} ${item.useUnit}`],
              ['Tipo de materia', item.materialType],
              ['Precio presentación', money(item.presentationPrice)],
              ['Stock mínimo', `${num(item.minimum)} ${item.useUnit}`],
            ]} />
          </section>
        </aside>
      </div>
    </div>
  )
}

export function ToolDetail({ item, canEdit, onEdit }: DetailProps) {
  const cost = item.unitAcquisitionCost ?? item.acquisitionCost ?? 0
  const residual = item.residualValue ?? 0
  const life = item.usefulLifeHours ?? 1
  const used = item.usedHours ?? 0
  const perHour = (cost - residual) / life
  const accumulated = perHour * used
  const book = Math.max(residual, cost - accumulated)
  const percent = (used / life) * 100

  const [maintenance, setMaintenance] = useState('2026-08-20')
  const [retired, setRetired] = useState(false)
  const [savedMaintenance, setSavedMaintenance] = useState('')

  return (
    <div>
      <DetailHeader
        title={item.name}
        badges={['Activo', 'Herramienta']}
        subtitle={`${item.category} · ${item.warehouse} · Adquirida el ${formatDate(item.acquisitionDate ?? '')}`}
        actions={canEdit ? <button onClick={onEdit} className={secondaryBtn}><Pencil size={13} /> Editar</button> : null}
      />
      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(300px,0.65fr)] items-start gap-[15px] max-lg:grid-cols-1">
        <main className="flex flex-col gap-[15px]">
          <section className={`${card} p-[18px]`}>
            <h2 className={sectionTitle}>Depreciación por horas de uso</h2>
            <div className="mb-[7px] mt-[18px] text-[11px] text-slate-600">Horas usadas <strong>{used} de {life} · {num(percent, 1)} %</strong></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-deep" style={{ width: `${percent}%` }} /></div>
            <div className="mt-[18px] grid grid-cols-3 gap-[11px] max-sm:grid-cols-1">
              <Calc label="Costo de adquisición" value={money(cost)} />
              <Calc label="Valor residual" value={money(residual)} />
              <Calc label="Depreciación por hora" value={money(perHour)} />
              <Calc label="Depreciación acumulada" value={money(accumulated)} />
              <Calc label="Valor en libros" value={money(book)} />
              <Calc label="Vida útil" value={`${life} horas`} />
            </div>
          </section>
          <section className={`${card} p-[18px]`}>
            <h2 className={`${sectionTitle} !mb-3.5`}>Usos en actividades</h2>
            <SimpleTable headers={['Fecha de uso', 'Actividad', 'Horas usadas', 'Depreciación', 'Valor en libros']} rows={[
              ['02/11/2026', 'Limpieza de Lote 1', '5 h', money(perHour * 5), money(book)],
              ['25/10/2026', 'Control de arvenses', '7,5 h', money(perHour * 7.5), money(book + perHour * 5)],
              ['18/10/2026', 'Mantenimiento de caminos', '4 h', money(perHour * 4), money(book + perHour * 12.5)],
            ]} />
          </section>
        </main>

        <aside className="flex flex-col gap-[15px]">
          <section className={`${card} p-[18px]`}>
            <h2 className={sectionTitle}>Mantenimiento y baja</h2>
            <div className="grid gap-3.5">
              <Field label="Fecha del último mantenimiento"><input type="date" value={maintenance} onChange={e => setMaintenance(e.target.value)} className={inputClass} /></Field>
              <Field label="Fecha de baja"><input type="date" value={retired ? new Date().toISOString().slice(0, 10) : ''} readOnly className={inputClass} /></Field>
              <div className="flex gap-[7px]">
                <button onClick={() => setRetired(true)} disabled={retired} className={`${secondaryBtn} border-red-200 text-red-600 disabled:opacity-60`}>{retired ? 'Dada de baja' : 'Dar de baja'}</button>
                <button onClick={() => setSavedMaintenance(maintenance)} className={primaryBtn}>Guardar mantenimiento</button>
              </div>
              {savedMaintenance && <Help color="#166534">Mantenimiento guardado: {formatDate(savedMaintenance)}</Help>}
            </div>
          </section>
          <section className={`${card} p-[18px]`}>
            <h2 className={sectionTitle}>Datos de compra</h2>
            <FactList items={[
              ['Fecha de adquisición', formatDate(item.acquisitionDate ?? '')],
              ['Proveedor', item.supplier],
              ['Categoría', item.category],
              ['Almacén', item.warehouse],
            ]} />
          </section>
        </aside>
      </div>
    </div>
  )
}
