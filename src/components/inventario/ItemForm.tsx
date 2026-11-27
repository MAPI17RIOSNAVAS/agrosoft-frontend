import { useState } from 'react'
import type { FormEvent } from 'react'
import { AlertTriangle, Minus, Plus } from 'lucide-react'
import {
  SUPPLIERS, SUPPLY_FORM_CATEGORIES, TOOL_FORM_CATEGORIES, WAREHOUSES, money, num, presentationPlural,
  type InventoryItem,
} from '../../data/inventario'
import {
  Calc, FactList, PageHeader, Readonly, ToolField, card, primaryBtn, secondaryBtn, sectionTitle,
  textareaClass, toolInputClass, toolSelectClass,
} from './parts'

interface ItemFormProps {
  items: InventoryItem[]
  editing?: InventoryItem
  onCancel: () => void
  onSave: (item: InventoryItem) => void
}

type FormState = {
  name: string; category: string; supplier: string; warehouse: string; status: 'Activo' | 'Inactivo' | 'De baja'
  description: string; materialType: string; presentation: string; presentationQuantity: string; presentationUnit: string
  useUnit: string; stockPresentations: string; presentationPrice: string; supplyUnitCost: string; minimum: string
  quantity: string; acquisitionDate: string; cost: string; residualValue: string; usefulLifeHours: string
}

const REQUIRED = 'Este campo es obligatorio.'
const unitGroup = (u: string) => (u === 'kg' || u === 'g' ? 'mass' : u === 'L' || u === 'ml' ? 'volume' : u === 'und' ? 'unit' : '')
const RATES: Record<string, number> = { 'kg>g': 1000, 'g>kg': 0.001, 'L>ml': 1000, 'ml>L': 0.001 }

const SUPPLY_DEFAULTS = { name: 'Abono orgánico compostado', materialType: 'Sólido', presentation: 'Bulto', presentationQuantity: '50', presentationUnit: 'kg', useUnit: 'g', stockPresentations: '6', presentationPrice: '42000', minimum: '50000' }
const TOOL_DEFAULTS = { name: 'Pala punta redonda', quantity: '10', cost: '350000', minimum: '2', residualValue: '0', usefulLifeHours: '0' }

export default function ItemForm({ editing, onCancel, onSave }: ItemFormProps) {
  const initialType: 'insumo' | 'herramienta' = editing && editing.type !== 'insumo' ? 'herramienta' : 'insumo'
  const [type, setType] = useState<'insumo' | 'herramienta'>(initialType)
  const [costMode, setCostMode] = useState<'total' | 'unit'>('total')
  const [depreciate, setDepreciate] = useState(editing?.depreciateByHours ?? Boolean(editing?.usefulLifeHours))
  const [attempted, setAttempted] = useState(false)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [form, setForm] = useState<FormState>({
    name: editing?.name ?? 'Abono orgánico compostado',
    category: editing?.category && (initialType === 'insumo' ? SUPPLY_FORM_CATEGORIES : TOOL_FORM_CATEGORIES).includes(editing.category) ? editing.category : (initialType === 'insumo' ? SUPPLY_FORM_CATEGORIES : TOOL_FORM_CATEGORIES)[0] ?? '',
    supplier: editing?.supplier ?? '',
    warehouse: editing?.warehouse || (WAREHOUSES[0] ?? ''),
    status: editing?.status === 'Inactivo' || editing?.status === 'De baja' ? editing.status : 'Activo',
    description: editing?.description ?? '',
    materialType: editing?.materialType === 'No aplica' ? 'Sólido' : editing?.materialType ?? 'Sólido',
    presentation: editing?.presentation ?? 'Bulto',
    presentationQuantity: String(editing?.presentationQuantity ?? 50),
    presentationUnit: editing?.presentationUnit ?? 'kg',
    useUnit: editing?.useUnit ?? 'g',
    stockPresentations: String(editing?.stockPresentations ?? 6),
    presentationPrice: String(editing?.presentationPrice || 42000),
    supplyUnitCost: String(editing?.unitAcquisitionCost ?? ''),
    minimum: String(editing?.minimum ?? 50000),
    quantity: String(editing && editing.type !== 'insumo' ? editing.stockPresentations : 10),
    acquisitionDate: editing?.acquisitionDate ?? '2026-11-09',
    cost: String(editing?.acquisitionCost ?? 350000),
    residualValue: String(editing?.residualValue ?? 0),
    usefulLifeHours: String(editing?.usefulLifeHours ?? 0),
  })

  // ── Cálculos de herramientas ──
  const quantity = Number(form.quantity)
  const enteredCost = Number(form.cost)
  const residualValue = Number(form.residualValue || 0)
  const usefulLifeHours = Number(form.usefulLifeHours)
  const quantityValid = /^\d+$/.test(form.quantity) && quantity >= 1
  const totalLotCost = quantityValid && enteredCost > 0 ? (costMode === 'total' ? enteredCost : enteredCost * quantity) : 0
  const unitPurchaseCost = quantityValid && quantity > 0 ? totalLotCost / quantity : 0
  const depreciationPerHour = depreciate && usefulLifeHours > 0 && residualValue <= unitPurchaseCost ? (unitPurchaseCost - residualValue) / usefulLifeHours : 0

  // ── Cálculos de insumos ──
  const unitsCompatible = unitGroup(form.presentationUnit) === unitGroup(form.useUnit)
  const conversionRate = !unitsCompatible ? 0 : form.presentationUnit === form.useUnit ? 1 : RATES[`${form.presentationUnit}>${form.useUnit}`] ?? 1
  const presentationQuantity = Number(form.presentationQuantity)
  const stockPresentations = Number(form.stockPresentations)
  const presentationPrice = Number(form.presentationPrice)
  const supplyFactor = presentationQuantity > 0 && unitsCompatible ? presentationQuantity * conversionRate : 0
  const supplyStock = stockPresentations > 0 ? stockPresentations * supplyFactor : 0
  const supplyPricePerUse = supplyFactor > 0 ? presentationPrice / supplyFactor : 0
  const supplyInventoryValue = stockPresentations > 0 && presentationPrice > 0 ? stockPresentations * presentationPrice : 0
  const stockAtMinimum = type === 'insumo' && supplyStock <= Number(form.minimum || 0)

  const isSupply = type === 'insumo'
  const errors = {
    name: !form.name.trim() ? REQUIRED : '',
    category: !form.category ? REQUIRED : '',
    warehouse: !form.warehouse ? REQUIRED : '',
    presentation: isSupply && !form.presentation ? REQUIRED : '',
    presentationQuantity: isSupply && (!form.presentationQuantity || presentationQuantity <= 0) ? REQUIRED : '',
    presentationUnit: isSupply && !form.presentationUnit ? REQUIRED : '',
    useUnit: isSupply && !form.useUnit ? REQUIRED : '',
    compatibility: isSupply && !unitsCompatible ? 'La unidad de uso no es compatible con la unidad de la presentación.' : '',
    stockPresentations: isSupply && (!form.stockPresentations || stockPresentations < 0) ? REQUIRED : '',
    presentationPrice: isSupply && (!form.presentationPrice || presentationPrice <= 0) ? 'Ingresa el costo de la compra.' : '',
    quantity: !isSupply && !quantityValid ? 'Ingresa cuántas unidades ingresan (número entero, mínimo 1).' : '',
    acquisitionDate: !isSupply && !form.acquisitionDate ? REQUIRED : '',
    cost: !isSupply && (!form.cost || enteredCost <= 0) ? 'Ingresa el costo de la compra.' : '',
    residualValue: !isSupply && depreciate && residualValue > unitPurchaseCost ? 'El valor residual no puede ser mayor que el costo por unidad.' : '',
    usefulLifeHours: !isSupply && depreciate && (!form.usefulLifeHours || usefulLifeHours <= 0) ? 'Ingresa la vida útil en horas.' : '',
  }
  type ErrorKey = keyof typeof errors
  const hasErrors = Object.values(errors).some(Boolean)
  const validationActive = hasErrors || attempted || Object.keys(touched).length > 0
  const err = (key: ErrorKey) => (errors[key] && validationActive ? errors[key] : '')
  const inputCls = (key: ErrorKey) => `${toolInputClass} ${err(key) ? '!border-red-600 !bg-[#fffafa]' : ''}`

  const set = (key: keyof FormState, value: string) => {
    setForm(f => ({ ...f, [key]: value }))
    setTouched(t => ({ ...t, [key]: true }))
  }

  const changeType = (next: 'insumo' | 'herramienta') => {
    setType(next)
    setTouched({})
    setAttempted(false)
    setDepreciate(false)
    if (next === 'herramienta') setCostMode('total')
    setForm(f => ({
      ...f,
      ...(next === 'insumo' ? SUPPLY_DEFAULTS : TOOL_DEFAULTS),
      // Categoría y almacén salen de los catálogos registrados
      category: (next === 'insumo' ? SUPPLY_FORM_CATEGORIES : TOOL_FORM_CATEGORIES)[0] ?? '',
      warehouse: WAREHOUSES[0] ?? '',
    }))
  }

  const changeCategory = (category: string) => {
    set('category', category)
    if (!isSupply && category === 'Herramienta motorizada' && form.name === 'Pala punta redonda') {
      setCostMode('unit')
      setDepreciate(true)
      setForm(f => ({ ...f, name: 'Guadaña a gasolina', category, quantity: '1', cost: '2500000', minimum: '0', residualValue: '300000', usefulLifeHours: '440' }))
    }
  }

  const changeCostMode = (mode: 'total' | 'unit') => {
    if (mode === costMode) return
    const converted = quantityValid && enteredCost > 0 ? (mode === 'unit' ? enteredCost / quantity : enteredCost * quantity) : enteredCost
    setCostMode(mode)
    setForm(f => ({ ...f, cost: converted ? String(converted) : '' }))
  }
  const adjustQuantity = (amount: number) => set('quantity', String(Math.max(1, (quantityValid ? quantity : 1) + amount)))

  const save = (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    if (hasErrors) return
    onSave({
      id: editing?.id ?? `${type}-${Date.now()}`,
      name: form.name.trim(),
      type,
      category: form.category,
      supplier: form.supplier,
      warehouse: form.warehouse,
      materialType: isSupply ? (form.materialType as 'Sólido' | 'Líquido' | 'Unidad') : 'No aplica',
      status: form.status,
      description: form.description,
      presentation: isSupply ? form.presentation : 'Unidad',
      presentationQuantity: isSupply ? presentationQuantity : 1,
      presentationUnit: isSupply ? form.presentationUnit : 'und',
      useUnit: isSupply ? form.useUnit : 'und',
      conversionFactor: isSupply ? supplyFactor : 1,
      stockPresentations: isSupply ? stockPresentations : quantity,
      stockUse: isSupply ? supplyStock : quantity,
      reserved: editing?.reserved ?? 0,
      minimum: Number(form.minimum || 0),
      presentationPrice: isSupply ? presentationPrice : 0,
      acquisitionDate: isSupply ? undefined : form.acquisitionDate,
      acquisitionCost: isSupply ? undefined : totalLotCost,
      unitAcquisitionCost: isSupply ? Number(form.supplyUnitCost || 0) || undefined : unitPurchaseCost,
      residualValue: !isSupply && depreciate ? residualValue : undefined,
      usefulLifeHours: !isSupply && depreciate ? usefulLifeHours : undefined,
      depreciateByHours: isSupply ? undefined : depreciate,
      usedHours: editing?.usedHours ?? 0,
    })
  }

  const summary: [string, string][] = isSupply
    ? [
        ['Nombre', form.name.trim() || 'Sin nombre'],
        ['Presentación', `${form.presentation} de ${num(presentationQuantity, 2)} ${form.presentationUnit}`],
        ['Stock', `${num(stockPresentations, 2)} ${presentationPlural(form.presentation)} · ${num(supplyStock, 2)} ${form.useUnit}`],
        ['Precio de uso', `${money(supplyPricePerUse)} / ${form.useUnit}`],
        ['Valor del inventario', money(supplyInventoryValue)],
      ]
    : [
        ['Nombre', form.name.trim() || 'Sin nombre'],
        ['Unidades', quantityValid ? `${quantity} und` : '—'],
        ['Costo por unidad', money(unitPurchaseCost)],
        ['Total de la compra', money(totalLotCost)],
        ['Depreciación', depreciate ? `${money(depreciationPerHour)} / hora` : 'No se deprecia'],
      ]

  const suffix = 'absolute right-[11px] top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500'
  const prefix = 'absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-bold text-slate-500'
  const costBtn = (active: boolean) => `min-h-12 rounded-lg border bg-white px-3 text-xs font-semibold ${active ? 'border-deep bg-brand-50 text-deep shadow-[0_0_0_2px_rgba(21,115,62,0.12)]' : 'border-slate-200 text-slate-600'}`
  const calcBlock = 'mt-[17px] border-t border-slate-200 pt-4'
  const calcGrid = 'grid grid-cols-2 gap-3 rounded-[9px] bg-slate-50 p-3.5 max-sm:grid-cols-1'

  return (
    <div className="pb-28">
      <PageHeader title="Registrar insumo o herramienta" subtitle="Crea el producto con sus datos de compra y, según el tipo, su presentación o sus unidades y depreciación." />
      <form onSubmit={save} noValidate>
        <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)] items-start gap-[15px] max-lg:grid-cols-1">
          <main className="flex flex-col gap-[15px]">
            <section className={`${card} p-5`}>
              <h2 className={sectionTitle}>Datos generales</h2>
              <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
                <ToolField label="Nombre *" error={err('name')}><input value={form.name} onChange={e => set('name', e.target.value)} className={inputCls('name')} /></ToolField>
                <ToolField label="Tipo *">
                  <select value={type} onChange={e => changeType(e.target.value as 'insumo' | 'herramienta')} className={toolSelectClass}>
                    <option value="insumo">Insumo</option><option value="herramienta">Herramienta</option>
                  </select>
                </ToolField>
                <ToolField label="Categoría *" error={err('category')}>
                  <select value={form.category} onChange={e => changeCategory(e.target.value)} className={`${toolSelectClass} ${err('category') ? '!border-red-600' : ''}`}>
                    {(isSupply ? SUPPLY_FORM_CATEGORIES : TOOL_FORM_CATEGORIES).length === 0 && <option value="">Crea una categoría en Catálogos</option>}
                    {(isSupply ? SUPPLY_FORM_CATEGORIES : TOOL_FORM_CATEGORIES).map(v => <option key={v}>{v}</option>)}
                  </select>
                </ToolField>
                <ToolField label="Proveedor (opcional)">
                  <select value={form.supplier} onChange={e => set('supplier', e.target.value)} className={toolSelectClass}>
                    <option value="">Sin asignar</option>{SUPPLIERS.map(v => <option key={v}>{v}</option>)}
                  </select>
                </ToolField>
                <ToolField label="Almacén *" error={err('warehouse')}>
                  <select value={form.warehouse} onChange={e => set('warehouse', e.target.value)} className={toolSelectClass}>
                    {WAREHOUSES.length === 0 && <option value="">Crea un almacén en Catálogos</option>}
                    {WAREHOUSES.map(v => <option key={v}>{v}</option>)}
                  </select>
                </ToolField>
                <ToolField label="Estado *">
                  <select value={form.status} onChange={e => set('status', e.target.value)} className={toolSelectClass}><option>Activo</option><option>Inactivo</option><option>De baja</option></select>
                </ToolField>
                <div className="col-span-full">
                  <ToolField label="Descripción (opcional)"><textarea value={form.description} onChange={e => set('description', e.target.value)} className={`${textareaClass} min-h-[88px]`} /></ToolField>
                </div>
              </div>
            </section>

            {isSupply ? (
              <>
                <section className={`${card} p-5`}>
                  <h2 className={`${sectionTitle} !mb-1`}>Presentación y conversión</h2>
                  <p className="mb-[17px] mt-0 text-[11px] leading-normal text-slate-500">El stock en unidad de uso se calcula con el factor de conversión de la presentación.</p>
                  <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
                    <ToolField label="Tipo de materia (opcional)">
                      <select value={form.materialType} onChange={e => set('materialType', e.target.value)} className={toolSelectClass}><option>Sólido</option><option>Líquido</option><option>Unidad</option></select>
                    </ToolField>
                    <ToolField label="Tipo de presentación *" error={err('presentation')}>
                      <select value={form.presentation} onChange={e => set('presentation', e.target.value)} className={toolSelectClass}>{['Bulto', 'Botella', 'Garrafa', 'Caja', 'Bolsa'].map(v => <option key={v}>{v}</option>)}</select>
                    </ToolField>
                    <ToolField label="Cantidad por presentación *" error={err('presentationQuantity')}>
                      <div className="relative"><input type="number" min="0" value={form.presentationQuantity} onChange={e => set('presentationQuantity', e.target.value)} className={`${inputCls('presentationQuantity')} !pr-11`} /><span className={suffix}>{form.presentationUnit}</span></div>
                    </ToolField>
                    <ToolField label="Unidad de la presentación *" error={err('presentationUnit')}>
                      <select value={form.presentationUnit} onChange={e => set('presentationUnit', e.target.value)} className={toolSelectClass}>{['kg', 'g', 'L', 'ml', 'und'].map(v => <option key={v}>{v}</option>)}</select>
                    </ToolField>
                    <ToolField label="Unidad de uso *" help="Unidad en que se consume en las actividades." error={err('useUnit') || err('compatibility')}>
                      <select value={form.useUnit} onChange={e => set('useUnit', e.target.value)} className={`${toolSelectClass} ${err('compatibility') ? '!border-red-600' : ''}`}>{['g', 'kg', 'ml', 'L', 'und'].map(v => <option key={v}>{v}</option>)}</select>
                    </ToolField>
                    <ToolField label="Factor de conversión a unidad de uso"><Readonly value={unitsCompatible ? `${num(supplyFactor, 3)} ${form.useUnit}` : '—'} /></ToolField>
                  </div>
                  {unitsCompatible && (
                    <div className="mt-4 rounded-[9px] bg-brand-50 px-[13px] py-[11px] text-xs font-semibold text-brand-800">
                      1 {form.presentation.toLowerCase()} = {num(presentationQuantity, 2)} {form.presentationUnit} = {num(supplyFactor, 3)} {form.useUnit}
                    </div>
                  )}
                </section>

                <section className={`${card} p-5`}>
                  <h2 className={sectionTitle}>Stock y precios</h2>
                  <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
                    <ToolField label="Stock en presentaciones *" error={err('stockPresentations')}>
                      <div className="relative"><input type="number" min="0" value={form.stockPresentations} onChange={e => set('stockPresentations', e.target.value)} className={`${inputCls('stockPresentations')} !pr-[68px]`} /><span className={suffix}>{presentationPlural(form.presentation)}</span></div>
                    </ToolField>
                    <ToolField label="Precio unitario de la presentación *" help="Precio de compra de 1 presentación." error={err('presentationPrice')}>
                      <div className="relative"><span className={prefix}>$</span><input type="number" min="0" value={form.presentationPrice} onChange={e => set('presentationPrice', e.target.value)} className={`${inputCls('presentationPrice')} !pl-[30px]`} /></div>
                    </ToolField>
                    <ToolField label="Stock mínimo (opcional)" help="Por debajo se genera una alerta.">
                      <div className="relative"><input type="number" min="0" value={form.minimum} onChange={e => set('minimum', e.target.value)} className={`${toolInputClass} !pr-11`} /><span className={suffix}>{form.useUnit}</span></div>
                    </ToolField>
                    <ToolField label="Costo unitario (opcional)" help="Costo de compra, si difiere del precio.">
                      <div className="relative"><span className={prefix}>$</span><input type="number" min="0" value={form.supplyUnitCost} onChange={e => set('supplyUnitCost', e.target.value)} className={`${toolInputClass} !pl-[30px]`} /></div>
                    </ToolField>
                  </div>
                  <div className={calcBlock}>
                    <h3 className="mb-3 mt-0 text-[11.5px] text-slate-600">Calculados por el sistema</h3>
                    <div className={calcGrid}>
                      <Calc label="Stock en unidad de uso" value={`${num(supplyStock, 2)} ${form.useUnit}`} />
                      <Calc label="Precio unitario de uso" value={`${money(supplyPricePerUse)} / ${form.useUnit}`} />
                      <Calc label="Valor del inventario" value={money(supplyInventoryValue)} />
                      <Calc label="Stock reservado" value={`0 ${form.useUnit}`} />
                    </div>
                  </div>
                  {stockAtMinimum && (
                    <div className="mt-3 flex gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800"><AlertTriangle size={14} /> Con este stock el insumo queda en o por debajo del mínimo y se generará una alerta.</div>
                  )}
                </section>
              </>
            ) : (
              <>
                <section className={`${card} p-5`}>
                  <h2 className={`${sectionTitle} !mb-1`}>Compra</h2>
                  <p className="mb-[17px] mt-0 text-[11px] leading-normal text-slate-500">Registra cuántas unidades ingresan y cuánto costaron.</p>
                  <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
                    <ToolField label="Cantidad de unidades que ingresan *" error={err('quantity')}>
                      <div className={`grid grid-cols-[44px_minmax(90px,1fr)_44px_42px] items-center overflow-hidden rounded-lg border ${err('quantity') ? 'border-red-600' : 'border-slate-200'}`}>
                        <button type="button" onClick={() => adjustQuantity(-1)} className="flex size-11 items-center justify-center border-0 bg-slate-50 text-slate-600"><Minus size={15} /></button>
                        <input inputMode="numeric" value={form.quantity} onChange={e => set('quantity', e.target.value)} className="h-11 w-full border-0 bg-white px-1.5 text-center text-sm font-bold text-slate-800 outline-none" />
                        <button type="button" onClick={() => adjustQuantity(1)} className="flex size-11 items-center justify-center border-0 bg-slate-50 text-slate-600"><Plus size={15} /></button>
                        <span className="text-center text-xs font-bold text-slate-500">und</span>
                      </div>
                    </ToolField>
                    <ToolField label="Fecha de adquisición *" error={err('acquisitionDate')}>
                      <input type="date" value={form.acquisitionDate} onChange={e => set('acquisitionDate', e.target.value)} className={inputCls('acquisitionDate')} />
                    </ToolField>
                    <div className="col-span-full">
                      <ToolField label="Forma de ingresar el costo *">
                        <div className="grid grid-cols-2 gap-[9px]">
                          <button type="button" onClick={() => changeCostMode('total')} className={costBtn(costMode === 'total')}>Costo total del lote</button>
                          <button type="button" onClick={() => changeCostMode('unit')} className={costBtn(costMode === 'unit')}>Costo por unidad</button>
                        </div>
                      </ToolField>
                    </div>
                    <ToolField label={costMode === 'total' ? 'Costo total del lote *' : 'Costo por unidad *'} error={err('cost')}>
                      <div className="relative"><span className={prefix}>$</span><input type="number" min="0" value={form.cost} onChange={e => set('cost', e.target.value)} className={`${inputCls('cost')} !pl-[30px]`} /></div>
                    </ToolField>
                    <ToolField label="Stock mínimo (opcional)">
                      <div className="relative"><input type="number" min="0" value={form.minimum} onChange={e => set('minimum', e.target.value)} className={`${toolInputClass} !pr-11`} /><span className={suffix}>und</span></div>
                    </ToolField>
                  </div>
                  <div className={calcBlock}>
                    <h3 className="mb-3 mt-0 text-[11.5px] text-slate-600">Calculados por el sistema</h3>
                    <div className={calcGrid}>
                      <Calc label="Costo por unidad" value={money(unitPurchaseCost)} />
                      <Calc label="Costo total del lote" value={money(totalLotCost)} />
                      <Calc label="Valor del inventario" value={money(totalLotCost)} />
                    </div>
                  </div>
                </section>

                <section className={`${card} p-5`}>
                  <h2 className={`${sectionTitle} !mb-1`}>Depreciación</h2>
                  <p className="mb-[17px] mt-0 text-[11px] leading-normal text-slate-500">Reparte el costo de cada unidad según las horas que se use en las actividades.</p>
                  <div className="flex items-center justify-between gap-[18px] pb-[17px] pt-1">
                    <div>
                      <strong className="text-xs text-slate-700">Depreciar por horas de uso</strong>
                      <div className="mt-[3px] text-[10px] leading-normal text-slate-400">Recomendado para herramientas motorizadas; no para palas, machetes o azadones.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setDepreciate(v => !v); if (!depreciate) setTouched(t => ({ ...t, usefulLifeHours: true })) }}
                      aria-pressed={depreciate}
                      className={`relative h-[21px] w-[38px] shrink-0 rounded-full border-0 p-0 ${depreciate ? 'bg-deep' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute left-[3px] top-[3px] size-[15px] rounded-full bg-white transition-transform ${depreciate ? 'translate-x-[17px]' : ''}`} />
                    </button>
                  </div>
                  {depreciate ? (
                    <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
                      <ToolField label="Valor residual por unidad (opcional)" help="Lo que valdría cada unidad al final de su vida útil (vendida usada o como chatarra). Si no vale nada, deja 0." error={err('residualValue')}>
                        <div className="relative"><span className={prefix}>$</span><input type="number" min="0" value={form.residualValue} onChange={e => set('residualValue', e.target.value)} className={`${inputCls('residualValue')} !pl-[30px]`} /></div>
                      </ToolField>
                      <ToolField label="Vida útil por unidad *" help="Si no la conoces: años que dura × semanas de uso al año × horas de uso por semana." error={err('usefulLifeHours')}>
                        <div className="relative"><input type="number" min="0" value={form.usefulLifeHours} onChange={e => set('usefulLifeHours', e.target.value)} className={`${inputCls('usefulLifeHours')} !pr-[52px]`} /><span className={suffix}>horas</span></div>
                      </ToolField>
                      <ToolField label="Depreciación por hora de uso"><Readonly value={`${money(depreciationPerHour)} / hora`} /></ToolField>
                    </div>
                  ) : (
                    <div className="rounded-[10px] border border-sky-200 bg-sky-100 p-[13px] text-xs text-sky-800">Esta herramienta no se depreciará por horas: su costo se registra una sola vez, en la compra.</div>
                  )}
                </section>
              </>
            )}
          </main>

          <aside className="flex flex-col gap-[15px]">
            <section className={`${card} p-5`}>
              <h2 className={sectionTitle}>Resumen</h2>
              <FactList items={summary} />
              <p className="mb-0 mt-[15px] border-t border-slate-100 pt-3.5 text-[10.5px] leading-[1.55] text-slate-500">Al guardar se registra el ingreso en el inventario y el egreso de la compra en Finanzas.</p>
            </section>
          </aside>
        </div>

        {validationActive && hasErrors && (
          <div className="mt-[17px] flex items-center justify-end gap-[7px] text-[11.5px] font-bold text-red-700"><AlertTriangle size={14} /> Revisa los campos marcados en rojo para poder guardar.</div>
        )}
        <div className="mt-[13px] flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={`${secondaryBtn} !min-h-11`}>Cancelar</button>
          <button type="submit" disabled={hasErrors} className={`${primaryBtn} !min-h-11 disabled:bg-slate-300 disabled:text-slate-500`}>Guardar</button>
        </div>
      </form>
    </div>
  )
}
