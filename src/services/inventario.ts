import { api } from '../lib/api'
import {
  SUPPLIERS, SUPPLY_FORM_CATEGORIES, TOOL_FORM_CATEGORIES, WAREHOUSES,
  type InventoryItem, type ItemStatus, type ItemType, type MovementType,
} from '../data/inventario'
import { createRecord, type IdMap } from './territorio'

/* ───────── Catálogos ───────── */

export interface CategoriaApi { id: number; nombre: string; descripcion: string; tipo: 'Insumo' | 'Herramienta' }
export interface ProveedorApi { id: number; nombre: string }
export interface AlmacenApi { id: number; nombre: string; descripcion: string | null; ubicacion: string }

interface Catalogos { categorias: CategoriaApi[]; proveedores: ProveedorApi[]; almacenes: AlmacenApi[] }
let catalogos: Catalogos = { categorias: [], proveedores: [], almacenes: [] }

const replace = (target: string[], values: string[]) => { target.splice(0, target.length, ...values) }

/** Los formularios leen estas listas de nombres: se actualizan en el sitio cada vez que cambian los catálogos. */
function publishCatalogos() {
  replace(SUPPLY_FORM_CATEGORIES, catalogos.categorias.filter(c => c.tipo === 'Insumo').map(c => c.nombre))
  replace(TOOL_FORM_CATEGORIES, catalogos.categorias.filter(c => c.tipo === 'Herramienta').map(c => c.nombre))
  replace(SUPPLIERS, catalogos.proveedores.map(p => p.nombre))
  replace(WAREHOUSES, catalogos.almacenes.map(a => a.nombre))
}

export async function loadCatalogos(): Promise<Catalogos> {
  const [categorias, proveedores, almacenes] = await Promise.all([
    api.get<CategoriaApi[]>('/categorias'),
    api.get<ProveedorApi[]>('/proveedores'),
    api.get<AlmacenApi[]>('/almacenes'),
  ])
  catalogos = { categorias, proveedores, almacenes }
  publishCatalogos()
  return catalogos
}

export const categoriasApi = {
  create: (body: { nombre: string; descripcion: string; tipo: string }) => api.post('/categorias', body),
  update: (id: number, body: { nombre: string; descripcion: string; tipo: string }) => api.patch(`/categorias/${id}`, body),
  remove: (id: number) => api.delete(`/categorias/${id}`),
}
export const proveedoresApi = {
  create: (body: { nombre: string }) => api.post('/proveedores', body),
  update: (id: number, body: { nombre: string }) => api.patch(`/proveedores/${id}`, body),
  remove: (id: number) => api.delete(`/proveedores/${id}`),
}
export const almacenesApi = {
  create: (body: { nombre: string; ubicacion: string; descripcion: string }) => api.post('/almacenes', body),
  update: (id: number, body: { nombre: string; ubicacion: string; descripcion: string }) => api.put(`/almacenes/${id}`, body),
  remove: (id: number) => api.delete(`/almacenes/${id}`),
}

/* ───────── Insumos y herramientas ───────── */

type TipoApi = 'FERTILIZANTE' | 'PESTICIDA' | 'HERBICIDA' | 'SEMILLA' | 'HERRAMIENTA' | 'MAQUINARIA' | 'OTRO'
type EstadoApi = 'ACTIVO' | 'INACTIVO' | 'AGOTADO' | 'DADO_DE_BAJA' | 'MANTENIMIENTO'

interface InsumoApi {
  id: number
  nombre: string
  descripcion: string
  presentacionTipo: string
  presentacionCantidad: number | string
  presentacionUnidad: string
  unidadUso: string
  tipoMateria: string
  factorConversionUso: number | string
  stockPresentacion: number | string
  stockUso: number | string
  stockReservado: number | string
  stockMinimo: number | string
  precioUnitarioPresentacion: number | string
  costoAdquisicion: number | string
  valorResidual: number | string
  vidaUtilHoras: number
  horasUsadas: number
  categoriaId: number
  almacenId: number
  proveedorId: number
  tipoInsumo: TipoApi
  estado: EstadoApi
  fechaAdquisicion: string | null
}

const MATERIALS = ['Sólido', 'Líquido', 'Unidad', 'No aplica'] as const

const itemType = (tipo: TipoApi): ItemType => (tipo === 'HERRAMIENTA' ? 'herramienta' : tipo === 'MAQUINARIA' ? 'activo' : 'insumo')

/** El tipo del backend sale del tipo de ítem y, en los insumos, de la categoría elegida. */
function tipoApi(item: InventoryItem): TipoApi {
  if (item.type === 'herramienta') return 'HERRAMIENTA'
  if (item.type === 'activo') return 'MAQUINARIA'
  const category = item.category.toLowerCase()
  if (/fertiliz|abono/.test(category)) return 'FERTILIZANTE'
  if (/herbicid/.test(category)) return 'HERBICIDA'
  if (/semilla/.test(category)) return 'SEMILLA'
  if (/fungicid|insecticid|agroqu|pestic/.test(category)) return 'PESTICIDA'
  return 'OTRO'
}

function statusFrom(row: InsumoApi, type: ItemType): ItemStatus {
  if (row.estado === 'MANTENIMIENTO') return 'Mantenimiento'
  if (row.estado === 'INACTIVO') return 'Inactivo'
  if (row.estado === 'DADO_DE_BAJA') return 'De baja'
  if (type === 'activo') return 'Activo'
  if (type === 'insumo') {
    const stock = Number(row.stockUso)
    if (stock <= 0) return 'Agotado'
    if (stock <= Number(row.stockMinimo)) return 'Bajo stock'
  }
  return 'Disponible'
}

const estadoApi = (status: ItemStatus): EstadoApi =>
  status === 'Mantenimiento' ? 'MANTENIMIENTO' : status === 'Inactivo' ? 'INACTIVO' : status === 'De baja' ? 'DADO_DE_BAJA' : 'ACTIVO'

function toItem(row: InsumoApi): InventoryItem {
  const type = itemType(row.tipoInsumo)
  const material = MATERIALS.find(m => m === row.tipoMateria) ?? 'No aplica'
  return {
    id: String(row.id),
    name: row.nombre,
    type,
    category: catalogos.categorias.find(c => c.id === row.categoriaId)?.nombre ?? '',
    supplier: catalogos.proveedores.find(p => p.id === row.proveedorId)?.nombre ?? '',
    warehouse: catalogos.almacenes.find(a => a.id === row.almacenId)?.nombre ?? '',
    materialType: material,
    status: statusFrom(row, type),
    description: row.descripcion ?? '',
    presentation: row.presentacionTipo,
    presentationQuantity: Number(row.presentacionCantidad),
    presentationUnit: row.presentacionUnidad,
    useUnit: row.unidadUso,
    conversionFactor: Number(row.factorConversionUso),
    stockPresentations: Number(row.stockPresentacion),
    stockUse: Number(row.stockUso),
    reserved: Number(row.stockReservado),
    minimum: Number(row.stockMinimo),
    presentationPrice: Number(row.precioUnitarioPresentacion),
    acquisitionDate: row.fechaAdquisicion?.slice(0, 10) || undefined,
    acquisitionCost: type === 'insumo' ? undefined : Number(row.costoAdquisicion),
    residualValue: row.vidaUtilHoras > 0 ? Number(row.valorResidual) : undefined,
    usefulLifeHours: row.vidaUtilHoras > 0 ? row.vidaUtilHoras : undefined,
    usedHours: row.horasUsadas,
    depreciateByHours: type === 'insumo' ? undefined : row.vidaUtilHoras > 0,
  }
}

export async function loadItems(): Promise<InventoryItem[]> {
  const rows = await api.get<InsumoApi[]>('/insumos')
  return rows.map(toItem)
}

const NO_SUPPLIER = 'Sin proveedor'

/** El backend exige proveedor: si el ítem no tiene, se usa (y se crea una vez) «Sin proveedor». */
async function proveedorId(name: string): Promise<number> {
  const wanted = name || NO_SUPPLIER
  const found = catalogos.proveedores.find(p => p.nombre === wanted)
  if (found) return found.id
  const created = await api.post<ProveedorApi>('/proveedores', { nombre: wanted })
  catalogos.proveedores.push(created)
  publishCatalogos()
  return created.id
}

async function itemBody(item: InventoryItem, creating = false) {
  const categoriaId = catalogos.categorias.find(c => c.nombre === item.category)?.id
  const almacenId = catalogos.almacenes.find(a => a.nombre === item.warehouse)?.id
  if (!categoriaId) throw new Error('Selecciona una categoría registrada en Catálogos.')
  if (!almacenId) throw new Error('Selecciona un almacén registrado en Catálogos.')
  return {
    nombre: item.name,
    descripcion: item.description,
    presentacionTipo: item.presentation || undefined,
    presentacionCantidad: item.presentationQuantity > 0 ? item.presentationQuantity : undefined,
    presentacionUnidad: item.presentationUnit || undefined,
    unidadUso: item.useUnit || undefined,
    tipoMateria: item.materialType,
    factorConversionUso: item.conversionFactor > 0 ? item.conversionFactor : undefined,
    stockPresentacion: item.stockPresentations,
    stockMinimo: item.minimum,
    precioUnitarioPresentacion: item.presentationPrice,
    // Un insumo nuevo se compra con su stock inicial: ese valor es su costo de adquisición (Finanzas lo lee)
    costoAdquisicion: item.acquisitionCost ?? (creating ? item.stockPresentations * item.presentationPrice : undefined),
    valorResidual: item.residualValue ?? 0,
    vidaUtilHoras: item.usefulLifeHours ?? 0,
    horasUsadas: item.usedHours ?? 0,
    fechaAdquisicion: item.acquisitionDate || undefined,
    tipoInsumo: tipoApi(item),
    estado: estadoApi(item.status),
    categoriaId,
    almacenId,
    proveedorId: await proveedorId(item.supplier),
  }
}

const isTemporary = (id: string) => !/^\d+$/.test(id)
const comparable = (item: InventoryItem) => JSON.stringify({ ...item, id: '', reserved: 0 })

/** Crea, edita y elimina en el backend lo que cambió entre dos versiones de la lista. */
export async function syncItems(prev: InventoryItem[], next: InventoryItem[]): Promise<IdMap> {
  const ids: IdMap = {}
  for (const item of next) {
    const before = prev.find(p => p.id === item.id)
    if (!before) {
      Object.assign(ids, await createRecord(item, async () => api.post<{ id: number }>('/insumos', await itemBody(item, true))))
    } else if (comparable(before) !== comparable(item) && !isTemporary(item.id)) {
      await api.put(`/insumos/${item.id}`, await itemBody(item))
    }
  }
  for (const gone of prev.filter(p => !next.some(n => n.id === p.id) && !isTemporary(p.id))) {
    await api.delete(`/insumos/${gone.id}`)
  }
  return ids
}

/* ───────── Movimientos ───────── */

const TIPO_MOVIMIENTO: Record<MovementType, string> = { entrada: 'ENTRADA', salida: 'SALIDA', ajuste: 'AJUSTE', traslado: 'TRASLADO' }

export interface MovementInput {
  itemId: string
  type: MovementType
  presentations: number
  price: number
  originWarehouse?: string
  destinationWarehouse?: string
  description?: string
}

export async function registerMovement(input: MovementInput): Promise<void> {
  const warehouse = (name?: string) => catalogos.almacenes.find(a => a.nombre === name)?.id
  await api.post('/movimientos-insumos', {
    insumoId: Number(input.itemId),
    tipo: TIPO_MOVIMIENTO[input.type],
    cantidadPresentacion: input.presentations,
    costoUnitarioPresentacion: input.price,
    almacenOrigenId: warehouse(input.originWarehouse),
    almacenDestinoId: warehouse(input.destinationWarehouse),
    descripcion: input.description || undefined,
  })
}
