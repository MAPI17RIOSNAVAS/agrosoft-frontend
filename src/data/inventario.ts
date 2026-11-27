// Datos de demostración del inventario (extraídos del prototipo).

export type ItemType = 'insumo' | 'herramienta' | 'activo'
export type ItemStatus = 'Disponible' | 'Bajo stock' | 'Agotado' | 'Mantenimiento' | 'Activo' | 'Inactivo' | 'De baja'
export type MovementType = 'entrada' | 'salida' | 'ajuste' | 'traslado'

export interface InventoryItem {
  id: string; name: string; type: ItemType; category: string; supplier: string; warehouse: string
  materialType: 'Sólido' | 'Líquido' | 'Unidad' | 'No aplica'; status: ItemStatus; description: string
  presentation: string; presentationQuantity: number; presentationUnit: string; useUnit: string
  conversionFactor: number; stockPresentations: number; stockUse: number; reserved: number
  minimum: number; presentationPrice: number; acquisitionDate?: string; acquisitionCost?: number
  residualValue?: number; usefulLifeHours?: number; usedHours?: number
  unitAcquisitionCost?: number; depreciateByHours?: boolean
}

export const INITIAL_ITEMS: InventoryItem[] = [
  { id: 'in-1', name: 'Fungicida cúprico', type: 'insumo', category: 'Fungicidas', supplier: 'Agroinsumos del Huila', warehouse: 'Bodega principal', materialType: 'Sólido', status: 'Disponible', description: 'Fungicida preventivo a base de cobre.', presentation: 'Bolsa', presentationQuantity: 1, presentationUnit: 'kg', useUnit: 'g', conversionFactor: 1000, stockPresentations: 18, stockUse: 18000, reserved: 2500, minimum: 5000, presentationPrice: 42500 },
  { id: 'in-2', name: 'Abono orgánico compostado', type: 'insumo', category: 'Fertilizantes', supplier: 'Agroinsumos del Huila', warehouse: 'Bodega principal', materialType: 'Sólido', status: 'Disponible', description: 'Compost maduro para acondicionamiento del suelo.', presentation: 'Bulto', presentationQuantity: 50, presentationUnit: 'kg', useUnit: 'g', conversionFactor: 50000, stockPresentations: 24, stockUse: 1200000, reserved: 150000, minimum: 300000, presentationPrice: 38000 },
  { id: 'in-3', name: 'Herbicida orgánico', type: 'insumo', category: 'Herbicidas', supplier: 'Agroinsumos del Huila', warehouse: 'Cuarto frío', materialType: 'Líquido', status: 'Disponible', description: 'Control natural de arvenses.', presentation: 'Garrafa', presentationQuantity: 20, presentationUnit: 'L', useUnit: 'ml', conversionFactor: 20000, stockPresentations: 8, stockUse: 160000, reserved: 20000, minimum: 50000, presentationPrice: 126000 },
  { id: 'in-4', name: 'Semilla de frijol cargamento', type: 'insumo', category: 'Semillas', supplier: 'Agroinsumos del Huila', warehouse: 'Cuarto frío', materialType: 'Sólido', status: 'Bajo stock', description: 'Semilla seleccionada de frijol cargamento.', presentation: 'Bolsa', presentationQuantity: 5, presentationUnit: 'kg', useUnit: 'g', conversionFactor: 5000, stockPresentations: 3, stockUse: 15000, reserved: 5000, minimum: 12000, presentationPrice: 86000 },
  { id: 'in-5', name: 'Insecticida biológico', type: 'insumo', category: 'Insecticidas', supplier: 'Agroinsumos del Huila', warehouse: 'Cuarto frío', materialType: 'Líquido', status: 'Agotado', description: 'Control biológico de insectos chupadores.', presentation: 'Botella', presentationQuantity: 1, presentationUnit: 'L', useUnit: 'ml', conversionFactor: 1000, stockPresentations: 2, stockUse: 2000, reserved: 2000, minimum: 3000, presentationPrice: 74500 },
  { id: 'he-1', name: 'Guadaña a gasolina', type: 'herramienta', category: 'Herramienta motorizada', supplier: 'Ferretería La Granja', warehouse: 'Taller', materialType: 'No aplica', status: 'Disponible', description: 'Guadaña profesional para mantenimiento de lotes.', presentation: 'Unidad', presentationQuantity: 1, presentationUnit: 'und', useUnit: 'und', conversionFactor: 1, stockPresentations: 1, stockUse: 1, reserved: 0, minimum: 0, presentationPrice: 0, acquisitionDate: '2025-08-12', acquisitionCost: 2180000, residualValue: 220000, usefulLifeHours: 440, usedHours: 143 },
  { id: 'he-2', name: 'Bomba de espalda', type: 'herramienta', category: 'Herramientas de aplicación', supplier: 'Ferretería La Granja', warehouse: 'Taller', materialType: 'No aplica', status: 'Mantenimiento', description: 'Bomba manual de 20 litros.', presentation: 'Unidad', presentationQuantity: 1, presentationUnit: 'und', useUnit: 'und', conversionFactor: 1, stockPresentations: 2, stockUse: 2, reserved: 0, minimum: 0, presentationPrice: 0, acquisitionDate: '2026-01-20', acquisitionCost: 385000, residualValue: 38000, usefulLifeHours: 300, usedHours: 92 },
  { id: 'he-3', name: 'Tijera de poda profesional', type: 'herramienta', category: 'Herramientas manuales', supplier: 'Ferretería La Granja', warehouse: 'Bodega principal', materialType: 'No aplica', status: 'Disponible', description: 'Tijera de corte de precisión.', presentation: 'Unidad', presentationQuantity: 1, presentationUnit: 'und', useUnit: 'und', conversionFactor: 1, stockPresentations: 6, stockUse: 6, reserved: 0, minimum: 0, presentationPrice: 0, acquisitionDate: '2026-03-02', acquisitionCost: 165000, residualValue: 15000, usefulLifeHours: 500, usedHours: 68 },
]

export const INSUMO_CATEGORIES = ['Fungicidas', 'Fertilizantes', 'Herbicidas', 'Semillas', 'Insecticidas']
export const TOOL_CATEGORIES = ['Herramienta manual', 'Herramienta motorizada', 'Herramientas de aplicación']
export const TOOL_FORM_CATEGORIES = ['Herramienta manual', 'Herramienta motorizada', 'Equipo de riego', 'Maquinaria']
export const SUPPLY_FORM_CATEGORIES = ['Fertilizante', 'Agroquímico', 'Semillas', 'Protección']
export const ASSET_CATEGORIES = ['Maquinaria agrícola', 'Equipo de riego', 'Infraestructura productiva']
export const CATEGORIES = [...INSUMO_CATEGORIES, ...TOOL_CATEGORIES, ...ASSET_CATEGORIES]
export const SUPPLIERS = ['Agroinsumos del Huila', 'Ferretería La Granja']
export const WAREHOUSES = ['Bodega principal', 'Cuarto frío', 'Taller']

export type InventoryTab = 'items' | 'movements' | 'reservations' | 'catalogs'

export const money = (value: number) =>
  value.toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 2 })

export const num = (value: number, digits = 0) => value.toLocaleString('es-CO', { maximumFractionDigits: digits })

export function formatDate(value: string) {
  if (!value) return 'Sin definir'
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

export function presentationPlural(value: string) {
  return ({ Bulto: 'bultos', Botella: 'botellas', Garrafa: 'garrafas', Caja: 'cajas', Bolsa: 'bolsas' } as Record<string, string>)[value] ?? value.toLowerCase()
}

/** Fecha de referencia del prototipo para los filtros de reservas. */
export const RESERVATION_REFERENCE_DATE = new Date().toISOString().slice(0, 10)

export function matchesReservationDate(date: string, filter: string) {
  if (filter === 'all') return true
  if (filter === 'today') return date === RESERVATION_REFERENCE_DATE
  if (filter === 'month') return date.slice(0, 7) === RESERVATION_REFERENCE_DATE.slice(0, 7)

  const reference = new Date(`${RESERVATION_REFERENCE_DATE}T00:00:00Z`)
  const rowDate = new Date(`${date}T00:00:00Z`)
  const day = reference.getUTCDay() || 7
  const start = new Date(reference)
  start.setUTCDate(reference.getUTCDate() - day + 1)
  const end = new Date(filter === 'week' ? start : reference)
  end.setUTCDate(end.getUTCDate() + (filter === 'week' ? 6 : 7))
  const rangeStart = filter === 'week' ? start : reference
  return rowDate >= rangeStart && rowDate <= end
}

export interface SupplyReservationRow {
  name: string; reserved: string; stock: string; available: string; availableValue: number
  activity: string; detail: string; date: string; status: string; warehouse: string
}

export interface ToolReservationRow {
  name: string; occupied: number; total: number; hours: string
  activity: string; detail: string; date: string; status: string; warehouse: string
}

export const SUPPLY_RESERVATIONS: SupplyReservationRow[] = [
  { name: 'Herbicida orgánico', reserved: '2.000 ml', stock: '18.000 ml', available: '16.000 ml', availableValue: 16000, activity: 'Desyerbe manual – Lote 1', detail: '08/11/2026 07:00 · Laura Gómez', date: '2026-11-08', status: 'En uso', warehouse: 'Bodega principal' },
  { name: 'Guantes de nitrilo', reserved: '4 und', stock: '40 und', available: '36 und', availableValue: 36, activity: 'Desyerbe manual – Lote 1', detail: '08/11/2026 07:00 · Laura Gómez', date: '2026-11-08', status: 'En uso', warehouse: 'Bodega principal' },
  { name: 'Insecticida biológico', reserved: '100 g', stock: '100 g', available: '0 g', availableValue: 0, activity: 'Control de cogollero – Lote 1B', detail: '09/11/2026 06:30 · Andrés Ruiz', date: '2026-11-09', status: 'Reservado', warehouse: 'Bodega principal' },
  { name: 'Fungicida cúprico', reserved: '250 ml', stock: '3.500 ml', available: '3.250 ml', availableValue: 3250, activity: 'Reaplicación – Lote 3', detail: '10/11/2026 07:00 · Laura Gómez', date: '2026-11-10', status: 'Reservado', warehouse: 'Bodega principal' },
]

export const TOOL_RESERVATIONS: ToolReservationRow[] = [
  { name: 'Guadaña a gasolina', occupied: 1, total: 1, hours: '3 h', activity: 'Desyerbe manual – Lote 1', detail: '08/11/2026 07:00 · Laura Gómez', date: '2026-11-08', status: 'En uso', warehouse: 'Taller' },
  { name: 'Bomba de espalda 20 L', occupied: 1, total: 2, hours: '2 h', activity: 'Reaplicación – Lote 3', detail: '10/11/2026 07:00 · Laura Gómez', date: '2026-11-10', status: 'Reservado', warehouse: 'Taller' },
  { name: 'Pala punta redonda', occupied: 4, total: 10, hours: '5 h', activity: 'Siembra de fríjol – Lote 2', detail: '13/11/2026 06:30 · Andrés Ruiz', date: '2026-11-13', status: 'Reservado', warehouse: 'Taller' },
  { name: 'Tijeras de podar', occupied: 2, total: 5, hours: '6 h', activity: 'Poda de formación – Frutales', detail: '14/11/2026 09:00 · Andrés Ruiz', date: '2026-11-14', status: 'Reservado', warehouse: 'Taller' },
]

export const CATALOG_CATEGORIES: string[][] = [
  ['Fungicidas', 'Insumo', 'Productos para control de enfermedades'],
  ['Fertilizantes', 'Insumo', 'Abonos y enmiendas'],
  ['Herramienta motorizada', 'Herramienta', 'Equipos con motor'],
  ['Herramienta manual', 'Herramienta', 'Palas, machetes y tijeras'],
]
export const CATALOG_WAREHOUSES: string[][] = [
  ['Bodega principal', 'Edificio administrativo', 'Almacén general de la finca'],
  ['Cuarto frío', 'Junto al invernadero', 'Conservación de semillas y biológicos'],
  ['Taller', 'Zona de maquinaria', 'Herramientas y mantenimiento'],
]
