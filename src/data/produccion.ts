// Datos y utilidades de producción (cosechas) y ventas, extraídos del prototipo.

export type Calidad = 'excelente' | 'buena' | 'regular' | 'baja'

export interface Cosecha {
  id: string
  unidad: string
  unidadId: string
  cultivo: string
  cantidad: number
  unidadMedida: string
  fecha: string
  responsable: string
  calidad: Calidad
  observaciones: string
  /** Cultivo al que pertenece la cosecha (registradas desde un cultivo). */
  cultivoId?: string
  /** Kg disponibles para vender según el backend (la cantidad menos lo ya vendido). */
  disponible?: number
}

export type EstadoVenta = 'pagada' | 'pago_parcial' | 'pendiente_pago' | 'anulada'

export interface LineaVenta {
  loteId: string
  producto: string
  loteProduccion: string
  cultivo: string
  ubicacion: string
  calidad: 'Primera' | 'Segunda' | 'Tercera'
  cantidad: number
  precioKg: number
  costoKg: number
}

export interface PagoVenta {
  id: string
  fecha: string
  metodo: 'Transferencia' | 'Consignación'
  monto: number
  moneda: 'COP'
  referencia: string
}

export interface Venta {
  id: string
  factura: string
  /** Código firmado que lleva el QR de la factura (abre la factura pública). */
  codigoFactura?: string
  cosechaId: string
  unidad: string
  producto: string
  cantidad: number
  unidadMedida: string
  precioUnitario: number
  total: number
  cliente: string
  clienteId: string
  fecha: string
  fechaHora: string
  vendedor: string
  estado: EstadoVenta
  lineas: LineaVenta[]
  subtotal: number
  descuento: number
  impuestos: number
  pagado: number
  costo: number
  pagos: PagoVenta[]
  anulacion?: { motivo: string; fecha: string; usuario: string }
}

export interface ClienteComercial {
  id: string
  nombre: string
  identificacion: string
  tipoId: 'NIT' | 'CC'
  telefono: string
  correo: string
  direccion: string
  notas: string
  compras: number
  saldoPendiente: number
}

export const MOCK_COSECHAS: Cosecha[] = [
  { id: '1', unidad: 'Cultivo de Tomate Norte', unidadId: '1', cultivo: 'Tomate Cherry', cantidad: 350, unidadMedida: 'kg', fecha: '2026-07-25', responsable: 'Andrés Torres', calidad: 'excelente', observaciones: 'Color uniforme, tamaño calibre 38-45mm. Sin defectos visibles.' },
  { id: '2', unidad: 'Invernadero Principal', unidadId: '2', cultivo: 'Pepino', cantidad: 480, unidadMedida: 'kg', fecha: '2026-07-28', responsable: 'Laura Gómez', calidad: 'buena', observaciones: 'Calibre estándar. 12% con marcas menores sin afectar calidad comercial.' },
  { id: '3', unidad: 'Cultivo de Lechuga Sur', unidadId: '5', cultivo: 'Lechuga Romana', cantidad: 620, unidadMedida: 'unidades', fecha: '2026-08-02', responsable: 'Diego Hernández', calidad: 'buena', observaciones: 'Peso promedio 380g por unidad. Buena compactación del cogollo.' },
  { id: '4', unidad: 'Vivero Agrosoft', unidadId: '4', cultivo: 'Plántulas Tomate', cantidad: 1800, unidadMedida: 'unidades', fecha: '2026-08-05', responsable: 'Patricia Ruiz', calidad: 'excelente', observaciones: 'Plántulas de 4 semanas, 15-18cm altura, vigorosas y sanas.' },
  { id: '5', unidad: 'Cultivo de Tomate Norte', unidadId: '1', cultivo: 'Tomate Chonto', cantidad: 210, unidadMedida: 'kg', fecha: '2026-08-08', responsable: 'Andrés Torres', calidad: 'regular', observaciones: 'Producción afectada por la incidencia de áfidos. Se recupera gradualmente.' },
]

export const MOCK_CLIENTES: ClienteComercial[] = [
  { id: 'cl-1', nombre: 'Restaurante El Fogón', identificacion: '900.123.456-7', tipoId: 'NIT', telefono: '310 555 0182', correo: 'compras@elfogon.co', direccion: 'Calle 8 # 12-40, Pitalito', notas: 'Entrega en la mañana.', compras: 5, saldoPendiente: 139000 },
  { id: 'cl-2', nombre: 'Tienda La Cosecha', identificacion: '901.445.221-3', tipoId: 'NIT', telefono: '312 420 1190', correo: 'pedidos@lacosecha.co', direccion: 'Carrera 4 # 9-18', notas: '', compras: 4, saldoPendiente: 0 },
  { id: 'cl-3', nombre: 'María Fernanda Ortiz', identificacion: '1.075.000.111', tipoId: 'CC', telefono: '315 883 2201', correo: 'maria.ortiz@email.co', direccion: 'Vereda El Carmen', notas: 'Compradora frecuente.', compras: 3, saldoPendiente: 52000 },
  { id: 'cl-4', nombre: 'Cafetería del centro de formación', identificacion: '891.180.001-7', tipoId: 'NIT', telefono: '608 836 2100', correo: 'cafeteria@sena.edu.co', direccion: 'Centro de formación SENA', notas: '', compras: 7, saldoPendiente: 80000 },
]

const venta = (v: Omit<Venta, 'unidadMedida' | 'precioUnitario' | 'fechaHora'> & { hora: string; precioUnitario: number }): Venta => {
  const { hora, ...rest } = v
  return { ...rest, unidadMedida: 'kg', fechaHora: `${v.fecha} ${hora}` }
}

export const MOCK_VENTAS: Venta[] = [
  venta({ id: 'v-124', factura: 'AGS-000124', cosechaId: 'LP-012', unidad: 'Pancoger · Lote 1', producto: 'Fríjol cargamento', cantidad: 35, precioUnitario: 6800, total: 238000, cliente: 'Cafetería del centro de formación', clienteId: 'cl-4', fecha: '2026-11-03', hora: '09:10', vendedor: 'Laura Gómez', estado: 'pagada', lineas: [{ loteId: 'LP-012', producto: 'Fríjol cargamento', loteProduccion: 'LP-012', cultivo: 'Fríjol', ubicacion: 'Pancoger · Lote 1', calidad: 'Primera', cantidad: 35, precioKg: 6800, costoKg: 4300 }], subtotal: 238000, descuento: 0, impuestos: 0, pagado: 238000, costo: 150500, pagos: [{ id: 'p-124', fecha: '2026-11-03', metodo: 'Consignación', monto: 238000, moneda: 'COP', referencia: 'CON-441290' }] }),
  venta({ id: 'v-125', factura: 'AGS-000125', cosechaId: 'LP-014', unidad: 'Pancoger · Lote 2', producto: 'Maíz amarillo', cantidad: 25, precioUnitario: 3600, total: 80000, cliente: 'Cafetería del centro de formación', clienteId: 'cl-4', fecha: '2026-11-05', hora: '10:20', vendedor: 'Laura Gómez', estado: 'pendiente_pago', lineas: [{ loteId: 'LP-014', producto: 'Maíz amarillo', loteProduccion: 'LP-014', cultivo: 'Maíz', ubicacion: 'Pancoger · Lote 2', calidad: 'Primera', cantidad: 25, precioKg: 3600, costoKg: 2100 }], subtotal: 90000, descuento: 10000, impuestos: 0, pagado: 0, costo: 52500, pagos: [] }),
  venta({ id: 'v-126', factura: 'AGS-000126', cosechaId: 'LP-016', unidad: 'Hortalizas · Lote 3', producto: 'Tomate chonto', cantidad: 20, precioUnitario: 2900, total: 52000, cliente: 'María Fernanda Ortiz', clienteId: 'cl-3', fecha: '2026-11-06', hora: '14:15', vendedor: 'Patricia Ruiz', estado: 'pendiente_pago', lineas: [{ loteId: 'LP-016', producto: 'Tomate chonto', loteProduccion: 'LP-016', cultivo: 'Tomate', ubicacion: 'Hortalizas · Lote 3', calidad: 'Segunda', cantidad: 20, precioKg: 2900, costoKg: 2350 }], subtotal: 58000, descuento: 6000, impuestos: 0, pagado: 0, costo: 47000, pagos: [] }),
  venta({ id: 'v-127', factura: 'AGS-000127', cosechaId: 'LP-014', unidad: 'Pancoger · Lote 2', producto: 'Maíz amarillo', cantidad: 60, precioUnitario: 3600, total: 216000, cliente: 'Tienda La Cosecha', clienteId: 'cl-2', fecha: '2026-11-08', hora: '15:05', vendedor: 'Laura Gómez', estado: 'pagada', lineas: [{ loteId: 'LP-014', producto: 'Maíz amarillo', loteProduccion: 'LP-014', cultivo: 'Maíz', ubicacion: 'Pancoger · Lote 2', calidad: 'Primera', cantidad: 60, precioKg: 3600, costoKg: 2100 }], subtotal: 216000, descuento: 0, impuestos: 0, pagado: 216000, costo: 126000, pagos: [{ id: 'p-127', fecha: '2026-11-08', metodo: 'Transferencia', monto: 216000, moneda: 'COP', referencia: 'TRF-772104' }] }),
  venta({ id: 'v-128', factura: 'AGS-000128', cosechaId: 'LP-015', unidad: 'Hortalizas · Lote 3', producto: 'Tomate chonto', cantidad: 70, precioUnitario: 4200, total: 289000, cliente: 'Restaurante El Fogón', clienteId: 'cl-1', fecha: '2026-11-09', hora: '16:42', vendedor: 'Laura Gómez', estado: 'pago_parcial', lineas: [{ loteId: 'LP-015', producto: 'Tomate chonto', loteProduccion: 'LP-015', cultivo: 'Tomate', ubicacion: 'Hortalizas · Lote 3', calidad: 'Primera', cantidad: 70, precioKg: 4200, costoKg: 2350 }], subtotal: 294000, descuento: 5000, impuestos: 0, pagado: 150000, costo: 164500, pagos: [{ id: 'p-128', fecha: '2026-11-09', metodo: 'Transferencia', monto: 150000, moneda: 'COP', referencia: 'TRF-884512' }] }),
]

export const CALIDAD: Record<Calidad, { label: string; bg: string; color: string }> = {
  excelente: { label: 'Excelente', bg: '#dcfce7', color: '#15803d' },
  buena: { label: 'Buena', bg: '#eff6ff', color: '#1d4ed8' },
  regular: { label: 'Regular', bg: '#fffbeb', color: '#92400e' },
  baja: { label: 'Baja', bg: '#fff5f5', color: '#dc2626' },
}

export const STATUS_VENTA: Record<EstadoVenta, { label: string; bg: string; color: string }> = {
  pagada: { label: 'Pagada', bg: '#dcfce7', color: '#166534' },
  pago_parcial: { label: 'Pago parcial', bg: '#e0f2fe', color: '#0369a1' },
  pendiente_pago: { label: 'Pendiente de pago', bg: '#fef3c7', color: '#92400e' },
  anulada: { label: 'Anulada', bg: '#f1f5f9', color: '#94a3b8' },
}

export const UNIDADES_COSECHA = [
  { id: '1', label: 'Cultivo de Tomate Norte' },
  { id: '2', label: 'Invernadero Principal' },
  { id: '4', label: 'Vivero Agrosoft' },
  { id: '5', label: 'Cultivo de Lechuga Sur' },
]

export const normalizeHarvestName = (name: string) => name.replace(/cargamento/gi, 'cargamanto')

export function soldKgForHarvest(harvestId: string, sales: Venta[]) {
  return sales
    .filter(s => s.estado !== 'anulada')
    .flatMap(s => s.lineas)
    .filter(l => l.loteId === harvestId)
    .reduce((total, l) => total + l.cantidad, 0)
}

export function availableKgForHarvest(harvest: Cosecha, sales: Venta[]) {
  if (harvest.unidadMedida !== 'kg') return 0
  if (harvest.disponible !== undefined) return harvest.disponible
  return Math.max(0, harvest.cantidad - soldKgForHarvest(harvest.id, sales))
}

export const money = (value: number) => value.toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 2 })
export const number2 = (value: number) => value.toLocaleString('es-CO', { maximumFractionDigits: 2 })
export const dateLabel = (value: string) => { const [y, m, d] = value.split('-'); return `${d}/${m}/${y}` }
export function addDays(value: string, days: number) {
  const d = new Date(`${value}T12:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Cosecha pendiente de registrar al finalizar un cultivo. */
export interface PendingHarvest {
  cropId: string
  cropName: string
  unitId: string
  unitName: string
  lotName: string
  sublotName: string
}
